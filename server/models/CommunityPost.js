const mongoose = require('mongoose')

const communityPostSchema = new mongoose.Schema({
  author: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true},
  title: {type: String, required: true, trim: true, minlength: 5, maxlength: 180},
  content: {type: String, required: true, trim: true, minlength: 1, maxlength: 10000},
  category: {type: String, required: true, trim: true, maxlength: 80, index: true},
  tags: [{type: String, trim: true, maxlength: 40}],
  likes: [{type: mongoose.Schema.Types.ObjectId, ref: 'User'}],
  likeCount: {type: Number, min: 0, default: 0},
  commentCount: {type: Number, min: 0, default: 0},
  status: {type: String, enum: ['published', 'hidden', 'flagged'], default: 'published', index: true},
}, {timestamps: true})

communityPostSchema.index({status: 1, createdAt: -1})
communityPostSchema.index({title: 'text', content: 'text', category: 'text', tags: 'text'})

module.exports = mongoose.models.CommunityPost || mongoose.model('CommunityPost', communityPostSchema)
