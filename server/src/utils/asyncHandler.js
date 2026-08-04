/**
 * Wraps an async route handler so rejected promises reach the error middleware.
 *
 * Express 5 forwards rejections automatically, but wrapping explicitly keeps
 * the controllers portable and makes the intent obvious at the call site.
 */
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
