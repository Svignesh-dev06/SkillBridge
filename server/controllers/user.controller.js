const User = require('../models/User')
const ApiError = require('../utils/ApiError')
const asyncHandler = require('../utils/asyncHandler')
const {sendSuccess} = require('../utils/response')
const {getPagination, makePagination} = require('../utils/pagination')
const writeAuditLog = require('../utils/audit')

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
  if (!user) throw new ApiError(404, 'User not found.')
  user.set(req.validated.body)
  await user.save()
  return sendSuccess(res, {message: 'Profile updated.', data: {user}})
})

const updatePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('+password +tokenVersion')
  if (!user) throw new ApiError(404, 'User not found.')
  const {currentPassword, newPassword} = req.validated.body
  if (!user.password || !(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect.')
  }
  user.password = newPassword
  user.tokenVersion = (user.tokenVersion || 0) + 1
  await user.save()
  return sendSuccess(res, {message: 'Password updated.', data: null})
})

const listUsers = asyncHandler(async (req, res) => {
  const query = req.validated.query
  const {page, limit, skip} = getPagination(query)
  const filter = {}
  if (query.role) filter.role = query.role
  if (query.isActive) filter.isActive = query.isActive === 'true'
  if (query.search) {
    const search = new RegExp(escapeRegex(query.search), 'i')
    filter.$or = [{name: search}, {email: search}]
  }
  const [users, total] = await Promise.all([
    User.find(filter).select('-__v').sort({createdAt: -1}).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ])
  return sendSuccess(res, {
    message: 'Users loaded.',
    data: {users},
    pagination: makePagination(page, limit, total),
  })
})

const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.validated.params.id)
  if (!user) throw new ApiError(404, 'User not found.')
  const updates = req.validated.body
  const removingSelfAccess = user.id === req.user.id
    && ((updates.role && updates.role !== 'admin') || updates.isActive === false)
  if (removingSelfAccess) throw new ApiError(400, 'You cannot remove your own administrator access.')

  const removingActiveAdmin = user.role === 'admin'
    && user.isActive
    && ((updates.role && updates.role !== 'admin') || updates.isActive === false)
  if (removingActiveAdmin && await User.countDocuments({role: 'admin', isActive: true}) <= 1) {
    throw new ApiError(409, 'At least one active administrator must remain.')
  }

  user.set(updates)
  await user.save()
  await writeAuditLog(req, {
    action: 'user.updated',
    resourceType: 'user',
    resourceId: user._id,
    details: {changedFields: Object.keys(updates)},
  })
  return sendSuccess(res, {message: 'User updated.', data: {user}})
})

module.exports = {updateProfile, updatePassword, listUsers, updateUser}
