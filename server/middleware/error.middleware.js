function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  let statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500
  let message = error.isOperational ? error.message : 'An unexpected server error occurred.'
  let errors = Array.isArray(error.errors) ? error.errors : []

  if (error.name === 'ZodError') {
    statusCode = 400
    message = 'Validation failed.'
    errors = error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }))
  } else if (error.name === 'CastError') {
    statusCode = 400
    message = 'Invalid resource identifier.'
  } else if (error.code === 11000) {
    statusCode = 409
    message = 'A record with the provided unique value already exists.'
  } else if (error.name === 'ValidationError') {
    statusCode = 400
    message = 'Validation failed.'
    errors = Object.keys(error.errors).map((field) => ({field, message: 'Invalid value.'}))
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Request body contains invalid JSON.'
  } else if (error.type === 'entity.too.large') {
    statusCode = 413
    message = 'Request body is too large.'
  }

  if (statusCode >= 500) {
    console.error(`Request failed (${error.name || 'Error'}).`)
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  })
}

module.exports = errorHandler
