const mongoose = require('mongoose')

const itemModels = {
  course: 'Course',
  roadmap: 'Roadmap',
  project: 'Project',
}

const enrollmentSchema = new mongoose.Schema({
  user: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true},
  itemType: {type: String, enum: Object.keys(itemModels), required: true},
  itemModel: {type: String, enum: Object.values(itemModels), required: true},
  item: {type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'itemModel'},
  status: {type: String, enum: ['enrolled', 'in_progress', 'completed', 'dropped'], default: 'enrolled'},
  progressPercentage: {type: Number, min: 0, max: 100, default: 0},
  completedLessonIds: [{type: mongoose.Schema.Types.ObjectId}],
  startedAt: {type: Date, default: Date.now},
  completedAt: {type: Date, default: null},
  lastAccessedAt: {type: Date, default: Date.now},
  isActive: {type: Boolean, default: true},
}, {timestamps: true})

enrollmentSchema.pre('validate', function setItemModel() {
  if (this.itemType) this.itemModel = itemModels[this.itemType]
  this.isActive = !['completed', 'dropped'].includes(this.status)
  if (this.status === 'completed') {
    this.progressPercentage = 100
    this.completedAt = this.completedAt || new Date()
  } else if (this.status !== 'completed') {
    this.completedAt = null
  }
})

enrollmentSchema.index(
  {user: 1, itemType: 1, item: 1},
  {unique: true, partialFilterExpression: {isActive: true}},
)
enrollmentSchema.index({user: 1, status: 1, updatedAt: -1})

module.exports = mongoose.models.Enrollment || mongoose.model('Enrollment', enrollmentSchema)
