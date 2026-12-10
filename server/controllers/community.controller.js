const CommunityPost = require('../models/CommunityPost')
const Comment = require('../models/Comment')
const Notification = require('../models/Notification')
const ApiError = require('../utils/ApiError')
const asyncHandler = require('../utils/asyncHandler')
const {sendSuccess} = require('../utils/response')
const {getPagination, makePagination} = require('../utils/pagination')
const writeAuditLog = require('../utils/audit')

function isOwnerOrAdmin(req, ownerId) {
  return ownerId.toString() === req.user.id || req.user.role === 'admin'
}

const listPosts = asyncHandler(async (req, res) => {
  const query = req.validated.query
  const {page, limit, skip} = getPagination(query)
  const filter = {status: 'published'}
  if (query.category) filter.category = query.category
  if (query.tag) filter.tags = query.tag
  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    filter.$or = [
      {title: new RegExp(escaped, 'i')},
      {content: new RegExp(escaped, 'i')},
    ]
  }
  const [posts, total] = await Promise.all([
    CommunityPost.find(filter).populate('author', 'name avatar').sort({createdAt: -1}).skip(skip).limit(limit),
    CommunityPost.countDocuments(filter),
  ])
  return sendSuccess(res, {
    message: 'Community posts loaded.',
    data: {posts},
    pagination: makePagination(page, limit, total),
  })
})

const getPost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findOne({_id: req.validated.params.postId, status: 'published'})
    .populate('author', 'name avatar')
  if (!post) throw new ApiError(404, 'Community post not found.')
  return sendSuccess(res, {message: 'Community post loaded.', data: {post}})
})

const createPost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.create({...req.validated.body, author: req.user.id})
  return sendSuccess(res, {message: 'Community post created.', data: {post}, statusCode: 201})
})

const updatePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.validated.params.postId)
  if (!post || post.status === 'hidden') throw new ApiError(404, 'Community post not found.')
  if (!isOwnerOrAdmin(req, post.author)) throw new ApiError(403, 'You cannot edit this post.')
  post.set(req.validated.body)
  await post.save()
  return sendSuccess(res, {message: 'Community post updated.', data: {post}})
})

const deletePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.validated.params.postId)
  if (!post || post.status === 'hidden') throw new ApiError(404, 'Community post not found.')
  if (!isOwnerOrAdmin(req, post.author)) throw new ApiError(403, 'You cannot remove this post.')
  post.status = 'hidden'
  await post.save()
  return sendSuccess(res, {message: 'Community post removed.', data: null})
})

const likePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findOneAndUpdate(
    {_id: req.validated.params.postId, status: 'published', likes: {$ne: req.user.id}},
    {$addToSet: {likes: req.user.id}, $inc: {likeCount: 1}},
    {new: true},
  )
  if (!post) {
    const existing = await CommunityPost.exists({_id: req.validated.params.postId, status: 'published'})
    if (!existing) throw new ApiError(404, 'Community post not found.')
    return sendSuccess(res, {message: 'Post already liked.', data: {liked: true}})
  }
  return sendSuccess(res, {message: 'Post liked.', data: {liked: true, likeCount: post.likeCount}})
})

const unlikePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findOneAndUpdate(
    {_id: req.validated.params.postId, status: 'published', likes: req.user.id},
    {$pull: {likes: req.user.id}, $inc: {likeCount: -1}},
    {new: true},
  )
  if (!post) {
    const existing = await CommunityPost.exists({_id: req.validated.params.postId, status: 'published'})
    if (!existing) throw new ApiError(404, 'Community post not found.')
    return sendSuccess(res, {message: 'Post was not liked.', data: {liked: false}})
  }
  return sendSuccess(res, {message: 'Post unliked.', data: {liked: false, likeCount: post.likeCount}})
})

const listComments = asyncHandler(async (req, res) => {
  const {page, limit, skip} = getPagination(req.validated.query)
  const postId = req.validated.params.postId
  const postExists = await CommunityPost.exists({_id: postId, status: 'published'})
  if (!postExists) throw new ApiError(404, 'Community post not found.')
  const parentComment = req.validated.query.parentComment || null
  const filter = {post: postId, parentComment, status: 'published'}
  const [comments, total] = await Promise.all([
    Comment.find(filter).populate('author', 'name avatar').sort({createdAt: 1}).skip(skip).limit(limit),
    Comment.countDocuments(filter),
  ])
  return sendSuccess(res, {
    message: 'Comments loaded.',
    data: {comments},
    pagination: makePagination(page, limit, total),
  })
})

const listAdminPosts = asyncHandler(async (req, res) => {
  const {page, limit, skip} = getPagination(req.validated.query)
  const filter = {}
  if (req.validated.query.status) filter.status = req.validated.query.status
  const [posts, total] = await Promise.all([
    CommunityPost.find(filter).populate('author', 'name email').sort({updatedAt: -1}).skip(skip).limit(limit),
    CommunityPost.countDocuments(filter),
  ])
  return sendSuccess(res, {message: 'Community moderation queue loaded.', data: {posts}, pagination: makePagination(page, limit, total)})
})

const listAdminComments = asyncHandler(async (req, res) => {
  const {page, limit, skip} = getPagination(req.validated.query)
  const filter = {}
  if (req.validated.query.status) filter.status = req.validated.query.status
  if (req.validated.query.postId) filter.post = req.validated.query.postId
  const [comments, total] = await Promise.all([
    Comment.find(filter).populate('author', 'name email').populate('post', 'title').sort({updatedAt: -1}).skip(skip).limit(limit),
    Comment.countDocuments(filter),
  ])
  return sendSuccess(res, {message: 'Community comments loaded.', data: {comments}, pagination: makePagination(page, limit, total)})
})

const createComment = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findOne({_id: req.validated.params.postId, status: 'published'})
  if (!post) throw new ApiError(404, 'Community post not found.')
  const {parentComment, content} = req.validated.body
  if (parentComment) {
    const parent = await Comment.exists({
      _id: parentComment,
      post: post._id,
      status: 'published',
    })
    if (!parent) throw new ApiError(404, 'Parent comment not found.')
  }
  const comment = await Comment.create({
    post: post._id,
    author: req.user.id,
    content,
    parentComment: parentComment || null,
  })
  await CommunityPost.updateOne({_id: post._id}, {$inc: {commentCount: 1}})
  if (post.author.toString() !== req.user.id) {
    await Notification.create({
      recipient: post.author,
      type: 'new_comment',
      title: 'New comment on your post',
      message: `${req.user.name} commented on "${post.title}".`,
      relatedEntityType: 'comment',
      relatedEntityId: comment._id,
    })
  }
  return sendSuccess(res, {message: 'Comment added.', data: {comment}, statusCode: 201})
})

const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.validated.params.id)
  if (!comment || comment.status === 'hidden') throw new ApiError(404, 'Comment not found.')
  if (!isOwnerOrAdmin(req, comment.author)) throw new ApiError(403, 'You cannot remove this comment.')
  comment.status = 'hidden'
  await comment.save()
  await CommunityPost.updateOne(
    {_id: comment.post, commentCount: {$gt: 0}},
    {$inc: {commentCount: -1}},
  )
  return sendSuccess(res, {message: 'Comment removed.', data: null})
})

const moderatePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.validated.params.postId)
  if (!post) throw new ApiError(404, 'Community post not found.')
  post.status = req.validated.body.status
  await post.save()
  await writeAuditLog(req, {
    action: 'community_post.moderated',
    resourceType: 'community_post',
    resourceId: post._id,
    details: {status: post.status},
  })
  return sendSuccess(res, {message: 'Community post moderation updated.', data: {post}})
})

const moderateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.validated.params.id)
  if (!comment) throw new ApiError(404, 'Comment not found.')
  const previousStatus = comment.status
  comment.status = req.validated.body.status
  await comment.save()
  if (previousStatus === 'published' && comment.status !== 'published') {
    await CommunityPost.updateOne({_id: comment.post, commentCount: {$gt: 0}}, {$inc: {commentCount: -1}})
  } else if (previousStatus !== 'published' && comment.status === 'published') {
    await CommunityPost.updateOne({_id: comment.post}, {$inc: {commentCount: 1}})
  }
  await writeAuditLog(req, {
    action: 'community_comment.moderated',
    resourceType: 'community_comment',
    resourceId: comment._id,
    details: {status: comment.status},
  })
  return sendSuccess(res, {message: 'Comment moderation updated.', data: {comment}})
})

module.exports = {
  listPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
  listComments,
  listAdminPosts,
  listAdminComments,
  createComment,
  deleteComment,
  moderatePost,
  moderateComment,
}
