const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema({
  recipient: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
  type: {type: String, required: true, trim: true, maxlength: 60},
  title: {type: String, required: true, trim: true, maxlength: 160},
  message: {type: String, required: true, trim: true, maxlength: 1000},
  relatedEntityType: {type: String, enum: ['career', 'roadmap', 'course', 'project', 'post', 'comment', 'report', 'user'], default: null},
  relatedEntityId: {type: mongoose.Schema.Types.ObjectId, default: null},
  isRead: {type: Boolean, default: false},
  readAt: {type: Date, default: null},
}, {timestamps: true})

notificationSchema.index({recipient: 1, isRead: 1, createdAt: -1})

module.exports = mongoose.models.Notification || mongoose.model('Notification', notificationSchema)
