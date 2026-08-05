import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

/**
 * Cost factor for bcrypt. 12 is the current sensible default: roughly 250ms per
 * hash on commodity hardware, which is negligible for a login and expensive
 * enough to make offline cracking of a leaked table impractical.
 */
const SALT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      maxlength: 80,
    },

    email: {
      type: String,
      required: [true, 'Email is required.'],
      // `unique` builds a unique index; it is not a validator. A duplicate
      // signup surfaces as a Mongo E11000 error, translated to 409 in the
      // error middleware.
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address.'],
    },

    /**
     * Bcrypt hash — never the plaintext.
     *
     * `select: false` means the hash is excluded from every query by default,
     * so it cannot leak through a careless `res.json(user)`. Login explicitly
     * opts back in with `.select('+password')`.
     */
    password: {
      type: String,
      required: [true, 'Password is required.'],
      minlength: [8, 'Password must be at least 8 characters.'],
      select: false,
    },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.password;
        return ret;
      },
    },
  },
);

/**
 * Hash on the way in.
 *
 * Living in the model rather than the controller means *no* code path can
 * persist a plaintext password — including future admin tools, seeds or
 * password-reset flows.
 *
 * Mongoose runs built-in validation before this hook, so the 8-character
 * minimum is checked against the plaintext, not the 60-character hash.
 *
 * NOTE: this is an async (promise-returning) hook, so it takes no `next`
 * callback — Mongoose awaits it and forwards any thrown error automatically.
 */
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

/**
 * Constant-time comparison via bcrypt. Requires the document to have been
 * loaded with `.select('+password')`.
 */
userSchema.methods.comparePassword = function comparePassword(candidate) {
  if (!this.password) {
    throw new Error('comparePassword called on a user loaded without +password');
  }
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model('User', userSchema);
