function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  if (error instanceof SyntaxError && Object.prototype.hasOwnProperty.call(error, 'body')) {
    return res.status(400).json({ success: false, message: 'Request body must contain valid JSON.' })
  }
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((item) => item.message)
    return res.status(400).json({ success: false, message: 'Validation failed.', errors })
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value'
    return res.status(409).json({ success: false, message: `${field} already exists.` })
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier.' })
  }

  console.error('Request failed:', error.message)
  return res.status(500).json({ success: false, message: 'An unexpected server error occurred.' })
}

module.exports = errorHandler
