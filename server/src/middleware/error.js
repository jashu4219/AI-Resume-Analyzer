import multer from 'multer';
import mongoose from 'mongoose';

import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function notFound(req, res) {
  res.status(404).json({
    success: false,
    error: { message: `Route not found: ${req.method} ${req.originalUrl}`, code: 'NOT_FOUND' },
  });
}

/**
 * Single exit point for every error in the API.
 *
 * Known error types are translated into actionable client messages; everything
 * else is logged in full server-side and returned as a generic 500 so stack
 * traces and connection strings never reach the browser.
 */
// eslint-disable-next-line no-unused-vars -- Express identifies error handlers by arity.
export function errorHandler(error, req, res, next) {
  let statusCode = 500;
  let message = 'Something went wrong. Please try again.';
  let code = 'INTERNAL_ERROR';
  let details;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    code = error.code ?? 'APP_ERROR';
    details = error.details;
  } else if (error instanceof multer.MulterError) {
    statusCode = 400;
    code = error.code;
    message =
      error.code === 'LIMIT_FILE_SIZE'
        ? `That file is too large. Maximum size is ${Math.round(env.maxUploadBytes / 1024 / 1024)}MB.`
        : 'Upload failed. Please attach a single PDF file.';
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 422;
    code = 'VALIDATION_ERROR';
    message = 'The analysis could not be saved because it failed validation.';
    details = Object.fromEntries(
      Object.entries(error.errors).map(([field, err]) => [field, err.message]),
    );
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    code = 'INVALID_ID';
    message = 'That record id is not valid.';
  } else if (error?.code === 11000) {
    // Unique index violation. In practice this is always a duplicate signup,
    // and it is a race the application layer cannot prevent on its own: two
    // concurrent registrations both pass an existence check, and only the
    // index stops the second one.
    statusCode = 409;
    code = 'DUPLICATE_KEY';
    message = Object.keys(error.keyPattern ?? {}).includes('email')
      ? 'An account with that email already exists.'
      : 'That record already exists.';
  }

  if (statusCode >= 500) {
    console.error(`[error] ${req.method} ${req.originalUrl}`, error);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      code,
      ...(details ? { details } : {}),
      ...(env.isProduction ? {} : { stack: error.stack }),
    },
  });
}
