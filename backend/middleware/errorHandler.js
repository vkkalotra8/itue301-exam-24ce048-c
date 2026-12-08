module.exports = function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.name === 'ValidationError') return res.status(400).json({ success: false, message: 'Validation failed.', errors: Object.values(err.errors).map(error => error.message) });
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid identifier.' });
  if (err.code === 11000) return res.status(409).json({ success: false, message: `${Object.keys(err.keyPattern || {})[0] || 'Value'} already exists.` });
  console.error('[ERROR]', err);
  res.status(500).json({ success: false, message: 'An unexpected server error occurred.' });
};
