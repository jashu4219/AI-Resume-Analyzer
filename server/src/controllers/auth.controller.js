import bcrypt from 'bcryptjs';

import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signAccessToken } from '../utils/token.js';

const MIN_PASSWORD_LENGTH = 8;

/**
 * A real bcrypt hash of a value nobody knows, compared against when the email
 * does not exist.
 *
 * Without it, a miss returns immediately while a hit spends ~250ms hashing, and
 * that timing difference is a reliable oracle for enumerating which emails have
 * accounts. Burning the same CPU on both paths removes the signal.
 */
const DUMMY_HASH = bcrypt.hashSync('a-password-that-is-never-valid', 12);

/** POST /api/auth/register */
export const register = asyncHandler(async (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '')
    .trim()
    .toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!name || !email || !password) {
    throw new AppError('Name, email and password are all required.', 400, {
      code: 'MISSING_FIELDS',
    });
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AppError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`, 400, {
      code: 'PASSWORD_TOO_SHORT',
    });
  }

  // Model validation covers email format; the unique index covers duplicates.
  // Both surface through the error middleware as 422 and 409 respectively.
  const user = await User.create({ name, email, password });

  res.status(201).json({
    success: true,
    data: { user: user.toJSON(), token: signAccessToken(user) },
  });
});

/** POST /api/auth/login */
export const login = asyncHandler(async (req, res) => {
  const email = String(req.body?.email ?? '')
    .trim()
    .toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!email || !password) {
    throw new AppError('Email and password are required.', 400, { code: 'MISSING_FIELDS' });
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    await bcrypt.compare(password, DUMMY_HASH);
    // Identical message and status to a wrong password: never confirm which
    // emails are registered.
    throw new AppError('Invalid email or password.', 401, { code: 'INVALID_CREDENTIALS' });
  }

  if (!(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401, { code: 'INVALID_CREDENTIALS' });
  }

  // updateOne rather than save(): it cannot accidentally re-run the password
  // hashing hook, and it is a single write.
  await User.updateOne({ _id: user._id }, { lastLoginAt: new Date() });

  res.json({
    success: true,
    data: { user: user.toJSON(), token: signAccessToken(user) },
  });
});

/** GET /api/auth/me — requires a valid token. */
export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toJSON() } });
});
