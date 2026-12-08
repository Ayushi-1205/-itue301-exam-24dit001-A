// Global error handler middleware (must be registered last in server.js)
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Handle invalid JSON request bodies
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload.',
    });
  }

  // Map Mongoose ValidationError to HTTP 400
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages.join(', ') || 'Validation failed.',
    });
  }

  // Map MongoDB duplicate key error (code 11000) to HTTP 409
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${duplicateField}. Please use a different value.`,
    });
  }

  // Map Mongoose invalid ObjectId / CastError to HTTP 400
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'ID'} format.`,
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500
      ? 'Internal server error.'
      : err.message || 'Request failed.';

  // Never expose stack traces to the client
  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
