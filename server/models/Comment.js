const mongoose = require('mongoose')

const commentSchema = new mongoose.Schema({
  post: {type: mongoose.Schema.Types.ObjectId, ref: 'CommunityPost', required: true, index: true},
  author: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true},
  content: {type: String, required: true, trim: true, minlength: 1, maxlength: 5000},
  parentComment: {type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null},
  status: {type: String, enum: ['published', 'hidden', 'flagged'], default: 'published'},
}, {timestamps: true})

commentSchema.index({post: 1, status: 1, createdAt: 1})

module.exports = mongoose.models.Comment || mongoose.model('Comment', commentSchema)
