const mongoose = require('mongoose')
const config = require('./env')

async function connectDB() {
  mongoose.set('autoIndex', config.nodeEnv !== 'production')

  try {
    await mongoose.connect(config.mongodbUri, {
      dbName: config.mongodbDbName,
      serverSelectionTimeoutMS: 10000,
    })
  } catch (error) {
    throw new Error(`MongoDB connection failed (${error.name || 'connection error'}).`)
  }

  mongoose.connection.on('disconnected', () => {
    console.error('MongoDB disconnected.')
  })

  mongoose.connection.on('error', (error) => {
    console.error(`MongoDB connection error (${error.name || 'connection error'}).`)
  })

  console.info('MongoDB connected.')
  return mongoose.connection
}

module.exports = connectDB
