const crypto = require('node:crypto')
const jwt = require('jsonwebtoken')
const {OAuth2Client} = require('google-auth-library')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')
const asyncHandler = require('../utils/asyncHandler')
const {sendSuccess} = require('../utils/response')
const config = require('../config/env')

const googleClient = new OAuth2Client()
const cookieOptions = {
  httpOnly: true,
  secure: config.cookieSecure,
  sameSite: config.cookieSameSite,
  domain: config.cookieDomain,
  path: '/',
}

function issueAuthCookie(res, user) {
  const token = jwt.sign({sub: user.id, ver: user.tokenVersion || 0}, config.jwtSecret, {expiresIn: config.jwtExpiresIn})
  res.cookie(config.authCookieName, token, cookieOptions)
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar || '',
    isEmailVerified: user.isEmailVerified,
  }
}

const issueCsrfToken = asyncHandler(async (_req, res) => {
  const csrfToken = crypto.randomBytes(32).toString('hex')
  res.cookie(config.csrfCookieName, csrfToken, {
    httpOnly: false,
    secure: config.cookieSecure,
    sameSite: config.cookieSameSite,
    domain: config.cookieDomain,
    path: '/',
    maxAge: 2 * 60 * 60 * 1000,
  })
  return sendSuccess(res, {message: 'CSRF token issued.', data: {csrfToken}})
})

const register = asyncHandler(async (req, res) => {
  const {name, email, password} = req.validated.body
  const user = await User.create({name, email, password})
  issueAuthCookie(res, user)
  return sendSuccess(res, {
    message: 'Your account has been created.',
    data: {user: publicUser(user)},
    statusCode: 201,
  })
})

const login = asyncHandler(async (req, res) => {
  const {email, password} = req.validated.body
  const user = await User.findOne({email}).select('+password +tokenVersion')
  if (!user || !user.isActive || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Email or password is incorrect.')
  }

  user.lastLogin = new Date()
  await user.save()
  issueAuthCookie(res, user)
  return sendSuccess(res, {message: 'You are signed in.', data: {user: publicUser(user)}})
})

const googleLogin = asyncHandler(async (req, res) => {
  if (!config.googleClientId) throw new ApiError(503, 'Google sign-in is not configured.')

  let ticket
  try {
    ticket = await googleClient.verifyIdToken({
      idToken: req.validated.body.credential,
      audience: config.googleClientId,
    })
  } catch {
    throw new ApiError(401, 'Google could not verify this account.')
  }
  const payload = ticket.getPayload()
  if (!payload || !payload.sub || !payload.email || payload.email_verified !== true) {
    throw new ApiError(401, 'Google could not verify this account.')
  }

  let user = await User.findOne({googleId: payload.sub}).select('+googleId +tokenVersion')
  if (!user) {
    const existingAccount = await User.exists({email: payload.email.toLowerCase()})
    if (existingAccount) {
      throw new ApiError(409, 'Sign in with your existing method before linking Google.')
    }

    user = await User.create({
      name: (payload.name || payload.email.split('@')[0]).slice(0, 80),
      email: payload.email.toLowerCase(),
      googleId: payload.sub,
      avatar: payload.picture,
      isEmailVerified: true,
    })
  }

  if (!user.isActive) throw new ApiError(401, 'This account is unavailable.')
  user.lastLogin = new Date()
  await user.save()
  issueAuthCookie(res, user)
  return sendSuccess(res, {message: 'You are signed in with Google.', data: {user: publicUser(user)}})
})

const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
  if (!user) throw new ApiError(401, 'Authentication is required.')
  return sendSuccess(res, {message: 'Current user loaded.', data: {user}})
})

const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[config.authCookieName]
  let payload
  if (token) {
    try {
      payload = jwt.verify(token, config.jwtSecret)
    } catch {
      // Invalid or expired cookies are cleared below; there is no active session to revoke.
    }
  }
  if (typeof payload?.sub === 'string') {
    await User.updateOne({_id: payload.sub}, {$inc: {tokenVersion: 1}})
  }
  res.clearCookie(config.authCookieName, cookieOptions)
  res.clearCookie(config.csrfCookieName, {
    ...cookieOptions,
    httpOnly: false,
  })
  return sendSuccess(res, {message: 'You are signed out.', data: null})
})

module.exports = {issueCsrfToken, register, login, googleLogin, getCurrentUser, logout}
