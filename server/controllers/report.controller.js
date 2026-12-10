const CareerPath = require('../models/CareerPath')
const Roadmap = require('../models/Roadmap')
const Course = require('../models/Course')
const Project = require('../models/Project')
const CommunityPost = require('../models/CommunityPost')
const Comment = require('../models/Comment')
const User = require('../models/User')
const Report = require('../models/Report')
const ApiError = require('../utils/ApiError')
const asyncHandler = require('../utils/asyncHandler')
const {sendSuccess} = require('../utils/response')
const {getPagination, makePagination} = require('../utils/pagination')
const writeAuditLog = require('../utils/audit')

const targetModels = {
  career: CareerPath,
  roadmap: Roadmap,
  course: Course,
  project: Project,
  post: CommunityPost,
  comment: Comment,
  user: User,
}

const createReport = asyncHandler(async (req, res) => {
  const {targetType, targetId} = req.validated.body
  const target = await targetModels[targetType].exists({_id: targetId})
  if (!target) throw new ApiError(404, 'Report target not found.')
  const report = await Report.create({...req.validated.body, reporter: req.user.id})
  return sendSuccess(res, {message: 'Report submitted for review.', data: {report}, statusCode: 201})
})

const listMyReports = asyncHandler(async (req, res) => {
  const {page, limit, skip} = getPagination(req.validated.query)
  const filter = {reporter: req.user.id}
  if (req.validated.query.status) filter.status = req.validated.query.status
  const [reports, total] = await Promise.all([
    Report.find(filter).sort({createdAt: -1}).skip(skip).limit(limit),
    Report.countDocuments(filter),
  ])
  return sendSuccess(res, {
    message: 'Your reports loaded.',
    data: {reports},
    pagination: makePagination(page, limit, total),
  })
})

const listReports = asyncHandler(async (req, res) => {
  const query = req.validated.query
  const {page, limit, skip} = getPagination(query)
  const filter = {}
  if (query.status) filter.status = query.status
  const [reports, total] = await Promise.all([
    Report.find(filter).populate('reporter', 'name email').populate('reviewedBy', 'name').sort({createdAt: -1}).skip(skip).limit(limit),
    Report.countDocuments(filter),
  ])
  return sendSuccess(res, {
    message: 'Reports loaded.',
    data: {reports},
    pagination: makePagination(page, limit, total),
  })
})

const updateReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.validated.params.id)
  if (!report) throw new ApiError(404, 'Report not found.')
  report.status = req.validated.body.status
  report.reviewedBy = req.user.id
  report.reviewedAt = new Date()
  await report.save()
  await writeAuditLog(req, {
    action: 'report.status_updated',
    resourceType: 'report',
    resourceId: report._id,
    details: {status: report.status},
  })
  return sendSuccess(res, {message: 'Report status updated.', data: {report}})
})

module.exports = {createReport, listMyReports, listReports, updateReport}
