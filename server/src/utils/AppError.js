/**
 * An error we intentionally surface to the client.
 *
 * Anything thrown that is *not* an AppError is treated as a bug by the error
 * handler and reported generically, so internal details never leak.
 */
export class AppError extends Error {
  constructor(message, statusCode = 400, { code = undefined, details = undefined } = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace?.(this, AppError);
  }
}
