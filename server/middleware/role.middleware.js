const ApiError = require('../utils/ApiError')

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You are not authorized to perform this action.'))
    }
    return next()
  }
}

module.exports = {requireRole}
