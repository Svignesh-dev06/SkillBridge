const mongoose = require('mongoose')
const slugify = require('../utils/slugify')

const resourceSchema = new mongoose.Schema({
  title: {type: String, required: true, trim: true, maxlength: 160},
  url: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2048,
    validate: {
      validator(value) {
        try {
          return ['http:', 'https:'].includes(new URL(value).protocol)
        } catch {
          return false
        }
      },
      message: 'Resource URLs must use HTTP or HTTPS.',
    },
  },
  type: {type: String, enum: ['article', 'video', 'documentation', 'course', 'other'], default: 'other'},
}, {_id: false})

const stageSchema = new mongoose.Schema({
  title: {type: String, required: true, trim: true, maxlength: 120},
  description: {type: String, required: true, trim: true, maxlength: 2000},
  order: {type: Number, required: true, min: 1},
  estimatedDuration: {type: String, trim: true, maxlength: 80},
  skills: [{type: String, trim: true, maxlength: 60}],
  topics: [{type: String, trim: true, maxlength: 100}],
  resources: {type: [resourceSchema], default: []},
  projectReferences: [{type: mongoose.Schema.Types.ObjectId, ref: 'Project'}],
  isOptional: {type: Boolean, default: false},
})

const roadmapSchema = new mongoose.Schema({
  title: {type: String, required: true, trim: true, minlength: 3, maxlength: 120},
  slug: {type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 140},
  description: {type: String, required: true, trim: true, maxlength: 5000},
  careerPath: {type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath', required: true, index: true},
  difficulty: {type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner'},
  estimatedDuration: {type: String, trim: true, maxlength: 80},
  totalStages: {type: Number, min: 1, default: 1},
  stages: {
    type: [stageSchema],
    required: true,
    validate: [{
      validator(stages) {
        return stages.length > 0
      },
      message: 'A roadmap must contain at least one stage.',
    }, {
      validator(stages) {
        const orders = stages.map((stage) => stage.order)
        return new Set(orders).size === orders.length
      },
      message: 'Roadmap stage order values must be unique.',
    }],
  },
  isPublished: {type: Boolean, default: false, index: true},
  createdBy: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
}, {timestamps: true})

roadmapSchema.pre('validate', function setRoadmapFields() {
  if (!this.slug && this.title) this.slug = slugify(this.title)
  if (this.stages) this.totalStages = this.stages.length
})

roadmapSchema.index({careerPath: 1, isPublished: 1})

module.exports = mongoose.models.Roadmap || mongoose.model('Roadmap', roadmapSchema)
