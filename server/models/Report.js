const mongoose = require('mongoose')

const reportSchema = new mongoose.Schema({
  reporter: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true},
  targetType: {type: String, enum: ['career', 'roadmap', 'course', 'project', 'post', 'comment', 'user'], required: true},
  targetId: {type: mongoose.Schema.Types.ObjectId, required: true},
  reason: {type: String, required: true, trim: true, maxlength: 120},
  description: {type: String, trim: true, maxlength: 2000, default: ''},
  status: {type: String, enum: ['pending', 'reviewed', 'resolved', 'dismissed'], default: 'pending', index: true},
  reviewedBy: {type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null},
  reviewedAt: {type: Date, default: null},
}, {timestamps: true})

reportSchema.index({status: 1, createdAt: 1})

module.exports = mongoose.models.Report || mongoose.model('Report', reportSchema)
