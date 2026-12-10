const mongoose = require('mongoose')
const slugify = require('../utils/slugify')

function isHttpUrl(value) {
  if (!value) return true
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

const courseLessonSchema = new mongoose.Schema({
  title: {type: String, required: true, trim: true, maxlength: 160},
  content: {type: String, required: true, trim: true, maxlength: 15000},
  duration: {type: String, trim: true, maxlength: 80},
  resourceUrl: {type: String, trim: true, maxlength: 2048, validate: [isHttpUrl, 'Lesson resource URLs must use HTTP or HTTPS.']},
})

const courseModuleSchema = new mongoose.Schema({
  title: {type: String, required: true, trim: true, maxlength: 120},
  description: {type: String, trim: true, maxlength: 1000},
  lessons: {
    type: [courseLessonSchema],
    required: true,
    validate: [(lessons) => lessons.length > 0, 'A course module must contain at least one lesson.'],
  },
})

const courseSchema = new mongoose.Schema({
  title: {type: String, required: true, trim: true, minlength: 3, maxlength: 180},
  slug: {type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 200},
  description: {type: String, required: true, trim: true, maxlength: 5000},
  shortDescription: {type: String, required: true, trim: true, maxlength: 240},
  provider: {type: String, required: true, trim: true, maxlength: 120},
  providerUrl: {type: String, trim: true, maxlength: 2048, validate: [isHttpUrl, 'Provider URL must use HTTP or HTTPS.']},
  thumbnail: {type: String, trim: true, maxlength: 2048, default: ''},
  careerPaths: [{type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath'}],
  skills: [{type: String, trim: true, maxlength: 60}],
  technologies: [{type: String, trim: true, maxlength: 60}],
  learningOutcomes: [{type: String, trim: true, maxlength: 300}],
  modules: {type: [courseModuleSchema], default: []},
  difficulty: {type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner'},
  duration: {type: String, trim: true, maxlength: 80},
  language: {type: String, trim: true, maxlength: 50, default: 'English'},
  priceType: {type: String, enum: ['free', 'paid', 'unverified'], default: 'unverified'},
  price: {type: Number, min: 0, default: null},
  currency: {type: String, uppercase: true, trim: true, minlength: 3, maxlength: 3},
  hasCertificate: {type: Boolean, default: null},
  certificateCost: {type: Number, min: 0, default: null},
  courseUrl: {type: String, required: true, trim: true, maxlength: 2048, validate: [isHttpUrl, 'Course URL must use HTTP or HTTPS.']},
  lastVerifiedAt: {type: Date, default: null},
  availabilityStatus: {type: String, enum: ['available', 'unavailable', 'unknown'], default: 'unknown'},
  isPublished: {type: Boolean, default: false, index: true},
  createdBy: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
}, {timestamps: true})

courseSchema.pre('validate', function setSlug() {
  if (!this.slug && this.title) this.slug = slugify(this.title)
  if (this.priceType === 'unverified') {
    this.price = null
    this.currency = undefined
    this.hasCertificate = null
    this.certificateCost = null
    this.lastVerifiedAt = null
  }
})

courseSchema.index({careerPaths: 1, isPublished: 1, difficulty: 1})
courseSchema.index({title: 'text', shortDescription: 'text', description: 'text', skills: 'text', technologies: 'text'})

module.exports = mongoose.models.Course || mongoose.model('Course', courseSchema)
