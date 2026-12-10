const jwt = require('jsonwebtoken')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')
const asyncHandler = require('../utils/asyncHandler')
const config = require('../config/env')

const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[config.authCookieName]
  if (!token) throw new ApiError(401, 'Authentication is required.')

  let payload
  try {
    payload = jwt.verify(token, config.jwtSecret)
  } catch {
    throw new ApiError(401, 'Authentication is required.')
  }

  if (!payload || typeof payload.sub !== 'string') {
    throw new ApiError(401, 'Authentication is required.')
  }

  const user = await User.findById(payload.sub).select('_id name email role isActive +tokenVersion')
  if (!user || !user.isActive || (payload.ver || 0) !== (user.tokenVersion || 0)) {
    throw new ApiError(401, 'Authentication is required.')
  }

  req.user = user
  return next()
})

module.exports = {requireAuth}
