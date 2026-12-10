const mongoose = require('mongoose')
const slugify = require('../utils/slugify')

const careerPathSchema = new mongoose.Schema({
  title: {type: String, required: true, trim: true, minlength: 3, maxlength: 120},
  slug: {type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 140},
  shortDescription: {type: String, required: true, trim: true, maxlength: 240},
  description: {type: String, required: true, trim: true, maxlength: 5000},
  category: {type: String, required: true, trim: true, maxlength: 80, index: true},
  thumbnail: {type: String, trim: true, maxlength: 2048, default: ''},
  icon: {type: String, trim: true, maxlength: 50, default: ''},
  skills: [{type: String, trim: true, maxlength: 60}],
  technologies: [{type: String, trim: true, maxlength: 60}],
  difficulty: {type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner'},
  estimatedDuration: {type: String, trim: true, maxlength: 80},
  prerequisites: [{type: String, trim: true, maxlength: 240}],
  learningOutcomes: [{type: String, trim: true, maxlength: 300}],
  isFeatured: {type: Boolean, default: false},
  isPublished: {type: Boolean, default: false, index: true},
  createdBy: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
}, {timestamps: true})

careerPathSchema.pre('validate', function setSlug() {
  if (!this.slug && this.title) this.slug = slugify(this.title)
})

careerPathSchema.index({isPublished: 1, category: 1, difficulty: 1})
careerPathSchema.index({title: 'text', shortDescription: 'text', description: 'text', skills: 'text', technologies: 'text'})

module.exports = mongoose.models.CareerPath || mongoose.model('CareerPath', careerPathSchema)
