const http = require('node:http')
const mongoose = require('mongoose')
const app = require('./app')
const config = require('./config/env')
const connectDB = require('./config/db')

async function startServer() {
  await connectDB()

  const server = http.createServer(app)
  server.listen(config.port, () => {
    console.info(`SkillBridge API listening on port https://localhost:${config.port}.`)
  })

  const shutdown = (signal) => {
    console.info(`${signal} received. Shutting down gracefully.`)
    server.close(async () => {
      await mongoose.disconnect()
      process.exit(0)
    })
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
