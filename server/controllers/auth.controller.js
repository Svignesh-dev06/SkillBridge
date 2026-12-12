const crypto = require('node:crypto')
const jwt = require('jsonwebtoken')
const {OAuth2Client} = require('google-auth-library')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')
const asyncHandler = require('../utils/asyncHandler')
const {sendSuccess} = require('../utils/response')
const config = require('../config/env')

const googleClient = new OAuth2Client()
let firebaseSigningCerts = null
let firebaseSigningCertsExpireAt = 0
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

const firebaseSession = asyncHandler(async (req, res) => {
  if (!config.firebaseProjectId) {
    throw new ApiError(503, 'Firebase Authentication is not configured on the server.')
  }

  let identity
  try {
    if (!firebaseSigningCerts || Date.now() >= firebaseSigningCertsExpireAt) {
      let certResponse
      try {
        certResponse = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com', {signal: AbortSignal.timeout(8000)})
      } catch {
        throw new ApiError(503, 'Firebase Authentication could not be reached. Please try again.')
      }
      if (!certResponse.ok) throw new Error('Firebase signing keys are unavailable.')
      firebaseSigningCerts = await certResponse.json()
      const cacheControl = certResponse.headers.get('cache-control') || ''
      const maxAge = Number(cacheControl.match(/max-age=(\d+)/i)?.[1] || 3600)
      firebaseSigningCertsExpireAt = Date.now() + Math.max(60, maxAge) * 1000
    }
    const ticket = await googleClient.verifySignedJwtWithCertsAsync(
      req.validated.body.idToken,
      firebaseSigningCerts,
      config.firebaseProjectId,
      [`https://securetoken.google.com/${config.firebaseProjectId}`],
    )
    identity = ticket.getPayload()
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error.message?.includes('signing keys are unavailable')) {
      throw new ApiError(503, 'Firebase Authentication could not be reached. Please try again.')
    }
    throw new ApiError(401, 'Firebase could not verify this session. Please sign in again.')
  }

  const firebaseUid = identity?.user_id || identity?.sub
  if (!firebaseUid || !identity.email) throw new ApiError(401, 'Firebase could not verify this session.')

  const email = identity.email.trim().toLowerCase()
  const requestedName = req.validated.body.name
  let user = await User.findOne({firebaseUid}).select('+tokenVersion')
  if (!user) {
    user = await User.findOne({email}).select('+firebaseUid +tokenVersion')
    if (user) {
      if (!user.isEmailVerified && !identity.email_verified) {
        throw new ApiError(409, 'Verify your email in Firebase before connecting this account.')
      }
      user.firebaseUid = firebaseUid
      if (requestedName) user.name = requestedName
      user.isEmailVerified = user.isEmailVerified || Boolean(identity.email_verified)
      if (!user.avatar && identity.picture) user.avatar = identity.picture
    } else {
      user = new User({
        name: (requestedName || identity.name || email.split('@')[0]).slice(0, 80),
        email,
        firebaseUid,
        avatar: identity.picture || '',
        isEmailVerified: Boolean(identity.email_verified),
      })
    }
  }

  if (!user.isActive) throw new ApiError(401, 'This account is unavailable.')
  user.lastLogin = new Date()
  await user.save()
  issueAuthCookie(res, user)
  return sendSuccess(res, {message: 'You are signed in with Firebase.', data: {user: publicUser(user)}})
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

module.exports = {issueCsrfToken, register, login, googleLogin, firebaseSession, getCurrentUser, logout}
