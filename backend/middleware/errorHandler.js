// Global error handler middleware (must be registered last in server.js)
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Handle invalid JSON request bodies cleanly
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500
      ? 'Internal server error.'
      : err.message || 'Request failed.';

  // Never expose stack traces to the client
  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
