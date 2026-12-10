const crypto = require('node:crypto')
const ApiError = require('../utils/ApiError')
const config = require('../config/env')

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

function csrfProtection(req, res, next) {
  if (SAFE_METHODS.has(req.method) || req.path === '/auth/csrf') return next()

  const cookieToken = req.cookies?.[config.csrfCookieName]
  const headerToken = req.get('x-csrf-token')

  if (
    typeof cookieToken !== 'string'
    || typeof headerToken !== 'string'
    || cookieToken.length !== headerToken.length
    || !crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken))
  ) {
    return next(new ApiError(403, 'A valid CSRF token is required.'))
  }

  return next()
}

module.exports = csrfProtection
