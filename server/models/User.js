const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')

const educationSchema = new mongoose.Schema({
  institution: {type: String, trim: true, maxlength: 120},
  degree: {type: String, trim: true, maxlength: 100},
  fieldOfStudy: {type: String, trim: true, maxlength: 100},
  startYear: {type: Number, min: 1950, max: 2100},
  endYear: {type: Number, min: 1950, max: 2100},
}, {_id: false})

const userSchema = new mongoose.Schema({
  name: {type: String, required: true, trim: true, minlength: 2, maxlength: 80},
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  password: {
    type: String,
    select: false,
    required() {
      return !this.googleId && !this.firebaseUid
    },
    minlength: 8,
  },
  googleId: {type: String, select: false, unique: true, sparse: true},
  firebaseUid: {type: String, select: false, unique: true, sparse: true},
  avatar: {type: String, trim: true, maxlength: 2048},
  bio: {type: String, trim: true, maxlength: 500, default: ''},
  role: {type: String, enum: ['student', 'admin'], default: 'student', required: true},
  skills: [{type: String, trim: true, maxlength: 60}],
  interests: [{type: String, trim: true, maxlength: 60}],
  education: {type: educationSchema, default: () => ({})},
  githubProfile: {type: String, trim: true, maxlength: 2048},
  linkedinProfile: {type: String, trim: true, maxlength: 2048},
  isActive: {type: Boolean, default: true},
  isEmailVerified: {type: Boolean, default: false},
  lastLogin: {type: Date, default: null},
  tokenVersion: {type: Number, default: 0, select: false},
}, {
  timestamps: true,
  toJSON: {
    transform(_doc, ret) {
      ret.id = ret._id?.toString()
      delete ret.password
      delete ret.googleId
      delete ret.firebaseUid
      delete ret.tokenVersion
      delete ret.__v
      return ret
    },
  },
  toObject: {
    transform(_doc, ret) {
      ret.id = ret._id?.toString()
      delete ret.password
      delete ret.googleId
      delete ret.firebaseUid
      delete ret.tokenVersion
      delete ret.__v
      return ret
    },
  },
})

userSchema.index({role: 1, isActive: 1})

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password') || !this.password) return
  this.password = await bcrypt.hash(this.password, 12)
})

userSchema.methods.comparePassword = function comparePassword(candidate) {
  if (!this.password) return Promise.resolve(false)
  return bcrypt.compare(candidate, this.password)
}

module.exports = mongoose.models.User || mongoose.model('User', userSchema)
