export function errorHandler(err, _req, res, _next) {
  console.error(err);
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'Each file must be 5MB or smaller.' });
  }
  if (err?.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ message: 'Unexpected file field.' });
  }
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
}
