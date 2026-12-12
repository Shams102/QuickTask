/**
 * Handle requests to undefined routes with a 404 JSON response.
 */
export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

/**
 * Centralized Express error handler mapping Mongoose and application errors to HTTP status codes.
 */
export function errorHandler(err, _req, res, _next) {
  if (res.headersSent) {
    return _next(err);
  }

  if (err.name === 'ValidationError') {
    const errors = Object.fromEntries(
      Object.entries(err.errors).map(([field, detail]) => [field, detail.message])
    );
    const firstMessage = Object.values(errors)[0] || 'Validation failed.';
    return res.status(400).json({ message: firstMessage, errors });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier.' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Malformed JSON in request body.' });
  }

  const statusCode = err.statusCode && err.statusCode >= 400 ? err.statusCode : 500;
  if (statusCode >= 500) {
    console.error('Unhandled server error:', err);
  }

  return res.status(statusCode).json({
    message: statusCode >= 500 ? 'Internal server error.' : err.message,
  });
}