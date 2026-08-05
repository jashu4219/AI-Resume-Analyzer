import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { extractBearerToken, verifyAccessToken } from '../utils/token.js';

/**
 * Resolves the caller from the Authorization header.
 *
 * Returns null only when no credentials were presented at all. A token that is
 * present but expired, forged or orphaned always throws — silently downgrading
 * a bad token to "anonymous" would hide real bugs and quietly show a signed-in
 * user someone else's (anonymous) data.
 *
 * DESIGN NOTE: this re-reads the user on every authenticated request. That
 * costs one indexed lookup, and buys immediate revocation — a deleted or
 * disabled account loses access at once instead of staying valid until its
 * token expires. Pure stateless verification cannot do that. If this ever shows
 * up in profiling, cache it rather than removing it.
 */
async function resolveUser(req) {
  const token = extractBearerToken(req.headers.authorization);

  if (!token) return null;

  let payload;

  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Your session has expired. Please sign in again.', 401, {
        code: 'TOKEN_EXPIRED',
      });
    }

    throw new AppError('Invalid authentication token.', 401, { code: 'TOKEN_INVALID' });
  }

  const user = await User.findById(payload.sub);

  if (!user) {
    throw new AppError('That account no longer exists. Please sign in again.', 401, {
      code: 'USER_NOT_FOUND',
    });
  }

  return user;
}

/** Rejects the request unless a valid token is present. */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const user = await resolveUser(req);

  if (!user) {
    throw new AppError('You must be signed in to do that.', 401, { code: 'AUTH_REQUIRED' });
  }

  req.user = user;
  next();
});

/**
 * Attaches `req.user` when credentials are supplied, and allows the request
 * through when they are not. Used by routes that serve both signed-in and
 * anonymous visitors.
 */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  req.user = await resolveUser(req);
  next();
});

/**
 * Role gate. Must run after requireAuth.
 *
 * Not used by any route yet — it is the hook the future admin dashboard and
 * recruiter views will attach to.
 */
export const requireRole = (...roles) =>
  asyncHandler(async (req, _res, next) => {
    if (!req.user) {
      throw new AppError('You must be signed in to do that.', 401, { code: 'AUTH_REQUIRED' });
    }

    if (!roles.includes(req.user.role)) {
      throw new AppError('You do not have permission to do that.', 403, { code: 'FORBIDDEN' });
    }

    next();
  });
