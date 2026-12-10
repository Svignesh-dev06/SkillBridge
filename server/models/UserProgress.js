const mongoose = require('mongoose')

const userProgressSchema = new mongoose.Schema({
  user: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
  roadmap: {type: mongoose.Schema.Types.ObjectId, ref: 'Roadmap', required: true},
  stageId: {type: mongoose.Schema.Types.ObjectId, required: true},
  stageTitle: {type: String, required: true, trim: true, maxlength: 120},
  status: {type: String, enum: ['not_started', 'in_progress', 'completed'], default: 'not_started'},
  completedAt: {type: Date, default: null},
  notes: {type: String, trim: true, maxlength: 1000, default: ''},
}, {timestamps: true})

userProgressSchema.pre('validate', function setCompletionDate() {
  this.completedAt = this.status === 'completed' ? (this.completedAt || new Date()) : null
})

userProgressSchema.index({user: 1, roadmap: 1, stageId: 1}, {unique: true})
userProgressSchema.index({user: 1, roadmap: 1, status: 1})

module.exports = mongoose.models.UserProgress || mongoose.model('UserProgress', userProgressSchema)
