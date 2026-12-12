const path = require('node:path')
const dotenv = require('dotenv')

dotenv.config({path: path.resolve(__dirname, '..', '.env')})

const nodeEnv = process.env.NODE_ENV || 'development'
const port = Number(process.env.PORT || 5000)
const mongodbUri = process.env.MONGODB_URI
const mongodbDbName = process.env.MONGODB_DB_NAME || (nodeEnv === 'production' ? 'skillbridge' : 'skillbridge_test')
const jwtSecret = process.env.JWT_SECRET
const clientUrlValue = process.env.CLIENT_URL || (nodeEnv === 'development' ? 'http://localhost:5173' : '')
const cookieSameSite = (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase()
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '15m'
const cookieSecure = nodeEnv === 'production' || process.env.COOKIE_SECURE === 'true'
const firebaseProjectId = process.env.FIREBASE_PROJECT_ID || ''

const missing = []
if (!mongodbUri) missing.push('MONGODB_URI')
if (!/^[A-Za-z0-9_-]{1,63}$/.test(mongodbDbName)) {
  missing.push('MONGODB_DB_NAME (use 1–63 letters, numbers, underscores, or hyphens)')
}
if (!jwtSecret) missing.push('JWT_SECRET')
if (jwtSecret && (jwtSecret.length < 32 || /^(replace_with|change_me|your_)/i.test(jwtSecret))) {
  missing.push('JWT_SECRET (use a private random value of at least 32 characters)')
}
let clientUrl = ''
if (!clientUrlValue) {
  missing.push('CLIENT_URL')
} else {
  try {
    const parsedClientUrl = new URL(clientUrlValue)
    if (
      !['http:', 'https:'].includes(parsedClientUrl.protocol)
      || parsedClientUrl.username
      || parsedClientUrl.password
      || parsedClientUrl.pathname !== '/'
      || parsedClientUrl.search
      || parsedClientUrl.hash
    ) {
      missing.push('CLIENT_URL (must be an HTTP(S) origin)')
    } else {
      clientUrl = parsedClientUrl.origin
      if (nodeEnv === 'production' && parsedClientUrl.protocol !== 'https:') {
        missing.push('CLIENT_URL (must use HTTPS in production)')
      }
    }
  } catch {
    missing.push('CLIENT_URL (must be a valid HTTP(S) origin)')
  }
}
if (!Number.isInteger(port) || port < 1 || port > 65535) missing.push('PORT (must be an integer from 1 to 65535)')
if (!['lax', 'strict', 'none'].includes(cookieSameSite)) missing.push('COOKIE_SAME_SITE (lax, strict, or none)')
if (!/^[1-9]\d*(s|m|h|d)$/.test(jwtExpiresIn)) missing.push('JWT_EXPIRES_IN (use a positive duration such as 15m or 1d)')
if (process.env.COOKIE_SECURE && !['true', 'false'].includes(process.env.COOKIE_SECURE)) {
  missing.push('COOKIE_SECURE (true or false)')
}
if (cookieSameSite === 'none' && !cookieSecure) {
  missing.push('COOKIE_SECURE=true is required when COOKIE_SAME_SITE=none.')
}

if (missing.length) {
  throw new Error(`Invalid server configuration. Set valid values for: ${missing.join(', ')}.`)
}

const config = Object.freeze({
  nodeEnv,
  port,
  mongodbUri,
  mongodbDbName,
  jwtSecret,
  jwtExpiresIn,
  clientUrl,
  cookieSameSite,
  cookieSecure,
  cookieDomain: process.env.COOKIE_DOMAIN || undefined,
  authCookieName: 'skillbridge_access',
  csrfCookieName: 'skillbridge_csrf',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  firebaseProjectId,
})

module.exports = config
