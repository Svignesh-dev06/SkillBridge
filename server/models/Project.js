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

const projectSchema = new mongoose.Schema({
  title: {type: String, required: true, trim: true, minlength: 3, maxlength: 180},
  slug: {type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 200},
  shortDescription: {type: String, required: true, trim: true, maxlength: 240},
  description: {type: String, required: true, trim: true, maxlength: 5000},
  problemStatement: {type: String, required: true, trim: true, maxlength: 3000},
  thumbnail: {type: String, trim: true, maxlength: 2048, default: ''},
  careerPaths: [{type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath'}],
  difficulty: {type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner'},
  technologies: [{type: String, trim: true, maxlength: 60}],
  skills: [{type: String, trim: true, maxlength: 60}],
  estimatedDuration: {type: String, trim: true, maxlength: 80},
  features: [{type: String, trim: true, maxlength: 300}],
  requirements: [{type: String, trim: true, maxlength: 300}],
  learningOutcomes: [{type: String, trim: true, maxlength: 300}],
  milestones: [{type: String, trim: true, maxlength: 300}],
  githubUrl: {type: String, trim: true, maxlength: 2048, validate: [isHttpUrl, 'GitHub URL must use HTTP or HTTPS.']},
  demoUrl: {type: String, trim: true, maxlength: 2048, validate: [isHttpUrl, 'Demo URL must use HTTP or HTTPS.']},
  isPublished: {type: Boolean, default: false, index: true},
  createdBy: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
}, {timestamps: true})

projectSchema.pre('validate', function setSlug() {
  if (!this.slug && this.title) this.slug = slugify(this.title)
})

projectSchema.index({careerPaths: 1, isPublished: 1, difficulty: 1})
projectSchema.index({title: 'text', shortDescription: 'text', description: 'text', skills: 'text', technologies: 'text'})

module.exports = mongoose.models.Project || mongoose.model('Project', projectSchema)
