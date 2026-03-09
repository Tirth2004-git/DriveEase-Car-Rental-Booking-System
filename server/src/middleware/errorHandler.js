import ApiError from '../utils/ApiError.js';

export const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
};

export const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;

  let message = err.message || 'Something went wrong';
  try {
    const parsed = JSON.parse(message);
    if (Array.isArray(parsed)) {
      message = parsed;
    }
  } catch (_error) {
    // ignore parsing errors
  }

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};
