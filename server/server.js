const http = require('node:http')
const mongoose = require('mongoose')
const app = require('./app')
const config = require('./config/env')
const connectDB = require('./config/db')

async function startServer() {
  await connectDB()

  const server = http.createServer(app)
  await new Promise((resolve, reject) => {
    const onError = (error) => reject(error)
    server.once('error', onError)
    server.listen(config.port, () => {
      server.off('error', onError)
      console.info(`SkillBridge API listening on http://localhost:${config.port}/api/v1.`)
      resolve()
    })
  })

  let shutdownPromise
  const shutdown = (signal) => {
    if (shutdownPromise) return shutdownPromise
    console.info(`${signal} received. Shutting down gracefully.`)
    shutdownPromise = new Promise((resolve) => {
      const forceClose = setTimeout(() => {
        server.closeAllConnections?.()
        mongoose.disconnect().finally(() => {
          process.exitCode = 1
          resolve()
        })
      }, 10000)
      forceClose.unref()
      server.close(async (error) => {
        clearTimeout(forceClose)
        try {
          await mongoose.disconnect()
          if (error) process.exitCode = 1
        } catch (disconnectError) {
          console.error(`MongoDB shutdown failed (${disconnectError.name || 'error'}).`)
          process.exitCode = 1
        }
        resolve()
      })
    })
    return shutdownPromise
  }

  process.once('SIGINT', () => shutdown('SIGINT'))
  process.once('SIGTERM', () => shutdown('SIGTERM'))
  return server
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}

module.exports = {startServer}
