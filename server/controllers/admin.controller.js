const User = require('../models/User')
const CareerPath = require('../models/CareerPath')
const Roadmap = require('../models/Roadmap')
const Course = require('../models/Course')
const Project = require('../models/Project')
const Report = require('../models/Report')
const AuditLog = require('../models/AuditLog')
const asyncHandler = require('../utils/asyncHandler')
const {sendSuccess} = require('../utils/response')
const {getPagination, makePagination} = require('../utils/pagination')
const writeAuditLog = require('../utils/audit')

const getDashboard = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    activeUsers,
    publishedCareerPaths,
    publishedRoadmaps,
    publishedCourses,
    publishedProjects,
    pendingReports,
    recentUsers,
    recentReports,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({isActive: true}),
    CareerPath.countDocuments({isPublished: true}),
    Roadmap.countDocuments({isPublished: true}),
    Course.countDocuments({isPublished: true}),
    Project.countDocuments({isPublished: true}),
    Report.countDocuments({status: 'pending'}),
    User.find().select('name email role isActive createdAt').sort({createdAt: -1}).limit(5).lean(),
    Report.find().populate('reporter', 'name email').sort({createdAt: -1}).limit(5).lean(),
  ])
  return sendSuccess(res, {
    message: 'Admin dashboard loaded.',
    data: {
      totals: {
        users: totalUsers,
        activeUsers,
        careerPaths: publishedCareerPaths,
        roadmaps: publishedRoadmaps,
        courses: publishedCourses,
        projects: publishedProjects,
        pendingReports,
      },
      recentUsers,
      recentReports,
    },
  })
})

const getAnalytics = asyncHandler(async (req, res) => {
  const {from, to} = req.validated.query
  const dateFilter = {}
  if (from || to) {
    dateFilter.createdAt = {}
    if (from) dateFilter.createdAt.$gte = from
    if (to) dateFilter.createdAt.$lte = to
  }
  const [registrations, reportCounts, contentCounts] = await Promise.all([
    User.aggregate([
      {$match: dateFilter},
      {$group: {_id: {$dateToString: {format: '%Y-%m', date: '$createdAt'}}, count: {$sum: 1}}},
      {$sort: {_id: 1}},
    ]),
    Report.aggregate([
      {$match: dateFilter},
      {$group: {_id: '$status', count: {$sum: 1}}},
      {$sort: {_id: 1}},
    ]),
    Promise.all([
      CareerPath.countDocuments(dateFilter),
      Roadmap.countDocuments(dateFilter),
      Course.countDocuments(dateFilter),
      Project.countDocuments(dateFilter),
    ]),
  ])
  return sendSuccess(res, {
    message: 'Analytics loaded.',
    data: {
      registrations,
      reportsByStatus: reportCounts,
      contentCreated: {
        careerPaths: contentCounts[0],
        roadmaps: contentCounts[1],
        courses: contentCounts[2],
        projects: contentCounts[3],
      },
    },
  })
})

const listAuditLogs = asyncHandler(async (req, res) => {
  const query = req.validated.query
  const {page, limit, skip} = getPagination(query)
  const filter = {}
  if (query.resourceType) filter.resourceType = query.resourceType
  if (query.action) filter.action = query.action
  const [logs, total] = await Promise.all([
    AuditLog.find(filter).populate('actor', 'name email').sort({createdAt: -1}).skip(skip).limit(limit).lean(),
    AuditLog.countDocuments(filter),
  ])
  return sendSuccess(res, {
    message: 'Audit logs loaded.',
    data: {logs},
    pagination: makePagination(page, limit, total),
  })
})

const moderateResource = (Model, label) => asyncHandler(async (req, res) => {
  const item = await Model.findById(req.validated.params.id)
  if (!item) {
    const ApiError = require('../utils/ApiError')
    throw new ApiError(404, `${label} not found.`)
  }
  item.isPublished = req.validated.body.isPublished
  await item.save()
  await writeAuditLog(req, {
    action: `${label}.publication_updated`,
    resourceType: label,
    resourceId: item._id,
    details: {isPublished: item.isPublished},
  })
  return sendSuccess(res, {message: `${label} publication updated.`, data: {item}})
})

module.exports = {
  getDashboard,
  getAnalytics,
  listAuditLogs,
  moderateCareer: moderateResource(CareerPath, 'career'),
  moderateRoadmap: moderateResource(Roadmap, 'roadmap'),
  moderateCourse: moderateResource(Course, 'course'),
  moderateProject: moderateResource(Project, 'project'),
}
