const connectDB = require('../config/db')
const User = require('../models/User')

async function seedAdmin() {
  const name = process.env.SEED_ADMIN_NAME
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (!name || !email || !password) {
    throw new Error('Set SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, and SEED_ADMIN_PASSWORD before seeding.')
  }
  if (password.length < 12) {
    throw new Error('SEED_ADMIN_PASSWORD must contain at least 12 characters.')
  }
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('SEED_ADMIN_PASSWORD must be 72 bytes or fewer.')
  }

  await connectDB()
  const normalizedEmail = email.trim().toLowerCase()
  const existingUser = await User.findOne({email: normalizedEmail})
  if (existingUser) {
    if (existingUser.role !== 'admin' || !existingUser.isActive) {
      throw new Error('The configured admin email already belongs to a non-admin or inactive account.')
    }
    console.info('The configured admin account already exists; no changes were made.')
    return
  }

  await User.create({name, email: normalizedEmail, password, role: 'admin', isEmailVerified: true})
  console.info('Admin account created from the configured seed environment variables.')
}

seedAdmin()
  .catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    const mongoose = require('mongoose')
    await mongoose.disconnect()
  })
