const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const cookieParser = require('cookie-parser')
const {rateLimit} = require('express-rate-limit')
const config = require('./config/env')
const csrfProtection = require('./middleware/csrf.middleware')
const errorHandler = require('./middleware/error.middleware')
const notFound = require('./middleware/notFound.middleware')
const ApiError = require('./utils/ApiError')
const apiRoutes = require('./routes')

const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, false)
    if (origin === config.clientUrl) return callback(null, true)
    return callback(new ApiError(403, 'Origin is not allowed.'))
  },
  credentials: true,
  methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  maxAge: 600,
}))
app.use(express.json({limit: '100kb'}))
app.use(express.urlencoded({extended: false, limit: '100kb'}))
app.use(cookieParser())

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: (req) => req.path === '/health' || req.path === '/ready',
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
    errors: [],
  },
})

app.use('/api/v1', apiLimiter, csrfProtection, apiRoutes)
app.use(notFound)
app.use(errorHandler)

module.exports = app
