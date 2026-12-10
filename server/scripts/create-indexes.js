const connectDB = require('../config/db')
const models = [
  require('../models/User'),
  require('../models/CareerPath'),
  require('../models/Roadmap'),
  require('../models/Course'),
  require('../models/Project'),
  require('../models/Enrollment'),
  require('../models/UserProgress'),
  require('../models/Bookmark'),
  require('../models/CommunityPost'),
  require('../models/Comment'),
  require('../models/Notification'),
  require('../models/Report'),
  require('../models/AuditLog'),
]

async function createIndexes() {
  await connectDB()
  for (const Model of models) {
    await Model.createIndexes()
    console.info(`Indexes ensured for ${Model.modelName}.`)
  }
}

createIndexes()
  .catch((error) => {
    console.error(`Index creation failed (${error.name || 'error'}).`)
    process.exitCode = 1
  })
  .finally(async () => {
    const mongoose = require('mongoose')
    await mongoose.disconnect()
  })
