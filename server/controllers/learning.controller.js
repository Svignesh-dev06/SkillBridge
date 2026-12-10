const CareerPath = require('../models/CareerPath')
const Course = require('../models/Course')
const Roadmap = require('../models/Roadmap')
const Project = require('../models/Project')
const Enrollment = require('../models/Enrollment')
const UserProgress = require('../models/UserProgress')
const Bookmark = require('../models/Bookmark')
const Notification = require('../models/Notification')
const ApiError = require('../utils/ApiError')
const asyncHandler = require('../utils/asyncHandler')
const {sendSuccess} = require('../utils/response')
const {getPagination, makePagination} = require('../utils/pagination')
const {getCourseLessons, calculateCourseProgress, applyCourseProgress} = require('../utils/courseProgress')

const itemModels = {
  career: CareerPath,
  course: Course,
  roadmap: Roadmap,
  project: Project,
}

async function assertPublishedItem(itemType, itemId) {
  const Model = itemModels[itemType]
  const item = await Model.findOne({_id: itemId, isPublished: true}).select('_id')
  if (!item) throw new ApiError(404, 'Published item not found.')
}

const createEnrollment = asyncHandler(async (req, res) => {
  const {itemType, item} = req.validated.body
  await assertPublishedItem(itemType, item)
  const enrollment = await Enrollment.create({user: req.user.id, itemType, item})
  return sendSuccess(res, {message: 'Learning item added to your dashboard.', data: {enrollment}, statusCode: 201})
})

const listEnrollments = asyncHandler(async (req, res) => {
  const query = req.validated.query
  const {page, limit, skip} = getPagination(query)
  const filter = {user: req.user.id}
  if (query.itemType) filter.itemType = query.itemType
  if (query.item) filter.item = query.item
  if (query.status) filter.status = query.status
  const [enrollments, total] = await Promise.all([
    Enrollment.find(filter).populate('item').sort({updatedAt: -1}).skip(skip).limit(limit),
    Enrollment.countDocuments(filter),
  ])
  for (const enrollment of enrollments) {
    if (enrollment.itemType === 'course' && enrollment.item) {
      applyCourseProgress(enrollment, enrollment.item)
    }
  }
  return sendSuccess(res, {
    message: 'Learning items loaded.',
    data: {enrollments},
    pagination: makePagination(page, limit, total),
  })
})

const updateEnrollment = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({_id: req.validated.params.id, user: req.user.id})
  if (!enrollment) throw new ApiError(404, 'Learning item not found.')
  const {status, progressPercentage} = req.validated.body
  if (enrollment.itemType === 'course') {
    if (progressPercentage !== undefined || (status !== undefined && status !== 'dropped')) {
      throw new ApiError(400, 'Course progress is calculated from completed lessons. Only an active course can be dropped.')
    }
    if (enrollment.status === 'completed') {
      throw new ApiError(400, 'A completed course cannot be dropped.')
    }
    enrollment.status = 'dropped'
    enrollment.lastAccessedAt = new Date()
    await enrollment.save()
    return sendSuccess(res, {message: 'Course enrollment dropped.', data: {enrollment}})
  }
  if (status) enrollment.status = status
  if (progressPercentage !== undefined) enrollment.progressPercentage = progressPercentage
  if (enrollment.progressPercentage === 100) enrollment.status = 'completed'
  else if (enrollment.progressPercentage > 0 && enrollment.status === 'enrolled') enrollment.status = 'in_progress'
  if (enrollment.status === 'completed') enrollment.progressPercentage = 100
  if (enrollment.status === 'enrolled' && enrollment.progressPercentage > 0) {
    throw new ApiError(400, 'An enrolled item cannot have progress. Use in_progress instead.')
  }
  enrollment.lastAccessedAt = new Date()
  await enrollment.save()
  return sendSuccess(res, {message: 'Learning progress updated.', data: {enrollment}})
})

const getCourseProgress = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({
    _id: req.validated.params.id,
    user: req.user.id,
    itemType: 'course',
  }).populate('item')
  if (!enrollment || !enrollment.item || !enrollment.item.isPublished) {
    throw new ApiError(404, 'Course enrollment not found.')
  }

  const progress = applyCourseProgress(enrollment, enrollment.item)
  return sendSuccess(res, {
    message: 'Course progress loaded.',
    data: {enrollment, progress},
  })
})

const completeCourseLesson = asyncHandler(async (req, res) => {
  const {id: enrollmentId, lessonId} = req.validated.params
  const enrollment = await Enrollment.findOne({
    _id: enrollmentId,
    user: req.user.id,
    itemType: 'course',
  })
  if (!enrollment) throw new ApiError(404, 'Course enrollment not found.')
  if (enrollment.status === 'dropped') throw new ApiError(409, 'This course enrollment is no longer active.')

  const course = await Course.findOne({_id: enrollment.item, isPublished: true})
  if (!course) throw new ApiError(404, 'Published course not found.')
  const courseLessons = getCourseLessons(course)
  if (!courseLessons.length) throw new ApiError(400, 'This course has no trackable lessons.')
  const lesson = courseLessons.find((item) => String(item._id) === lessonId)
  if (!lesson) throw new ApiError(404, 'Course lesson not found.')

  const now = new Date()
  await Enrollment.updateOne(
    {_id: enrollmentId, user: req.user.id, itemType: 'course', status: {$ne: 'dropped'}},
    {$addToSet: {completedLessonIds: lessonId}, $set: {lastAccessedAt: now}},
  )

  const updatedEnrollment = await Enrollment.findOne({
    _id: enrollmentId,
    user: req.user.id,
    itemType: 'course',
  })
  if (!updatedEnrollment) throw new ApiError(404, 'Course enrollment not found.')
  if (updatedEnrollment.status === 'dropped') {
    throw new ApiError(409, 'This course enrollment is no longer active.')
  }

  const progress = calculateCourseProgress(updatedEnrollment.completedLessonIds, course)
  if (progress.status === 'completed') {
    await Enrollment.updateOne(
      {_id: enrollmentId, user: req.user.id, itemType: 'course', status: {$ne: 'dropped'}},
      {$set: {
        status: 'completed',
        progressPercentage: 100,
        completedAt: now,
        isActive: false,
        lastAccessedAt: now,
      }},
    )
  } else {
    await Enrollment.updateOne(
      {
        _id: enrollmentId,
        user: req.user.id,
        itemType: 'course',
        status: {$ne: 'dropped'},
        progressPercentage: {$lte: progress.progressPercentage},
      },
      {$set: {
        status: progress.status,
        progressPercentage: progress.progressPercentage,
        completedAt: null,
        isActive: true,
        lastAccessedAt: now,
      }},
    )
  }

  const finalEnrollment = await Enrollment.findOne({
    _id: enrollmentId,
    user: req.user.id,
    itemType: 'course',
  })
  if (!finalEnrollment) throw new ApiError(404, 'Course enrollment not found.')
  applyCourseProgress(finalEnrollment, course)
  return sendSuccess(res, {
    message: 'Lesson completion saved.',
    data: {enrollment: finalEnrollment, progress},
  })
})

async function syncRoadmapEnrollment(userId, roadmap) {
  const stages = roadmap.stages.filter((stage) => !stage.isOptional)
  const requiredStages = stages.length ? stages : roadmap.stages
  const stageIds = requiredStages.map((stage) => stage._id)
  const completed = await UserProgress.countDocuments({
    user: userId,
    roadmap: roadmap._id,
    stageId: {$in: stageIds},
    status: 'completed',
  })
  const progressPercentage = requiredStages.length
    ? Math.round((completed / requiredStages.length) * 100)
    : 0
  let enrollment = await Enrollment.findOne({
    user: userId,
    itemType: 'roadmap',
    item: roadmap._id,
    isActive: true,
  })
  if (!enrollment) {
    enrollment = new Enrollment({user: userId, itemType: 'roadmap', item: roadmap._id})
  }
  enrollment.progressPercentage = progressPercentage
  enrollment.status = progressPercentage === 100
    ? 'completed'
    : progressPercentage > 0 ? 'in_progress' : 'enrolled'
  enrollment.lastAccessedAt = new Date()
  await enrollment.save()
  return enrollment
}

const createProgress = asyncHandler(async (req, res) => {
  const {roadmap: roadmapId, stageId, status, notes} = req.validated.body
  const roadmap = await Roadmap.findOne({_id: roadmapId, isPublished: true})
  if (!roadmap) throw new ApiError(404, 'Published roadmap not found.')
  const stage = roadmap.stages.id(stageId)
  if (!stage) throw new ApiError(404, 'Roadmap stage not found.')

  let progress = await UserProgress.findOne({user: req.user.id, roadmap: roadmapId, stageId})
  const isNew = !progress
  if (!progress) {
    progress = new UserProgress({user: req.user.id, roadmap: roadmapId, stageId})
  }
  progress.status = status
  if (notes !== undefined) progress.notes = notes
  progress.stageTitle = stage.title
  await progress.save()
  const enrollment = await syncRoadmapEnrollment(req.user.id, roadmap)
  return sendSuccess(res, {
    message: 'Roadmap progress saved.',
    data: {progress, enrollment},
    statusCode: isNew ? 201 : 200,
  })
})

const listProgress = asyncHandler(async (req, res) => {
  const query = req.validated.query
  const {page, limit, skip} = getPagination(query)
  const filter = {user: req.user.id}
  if (query.roadmap) filter.roadmap = query.roadmap
  if (query.status) filter.status = query.status
  const [progress, total] = await Promise.all([
    UserProgress.find(filter).populate('roadmap', 'title slug').sort({updatedAt: -1}).skip(skip).limit(limit),
    UserProgress.countDocuments(filter),
  ])
  return sendSuccess(res, {
    message: 'Roadmap progress loaded.',
    data: {progress},
    pagination: makePagination(page, limit, total),
  })
})

const updateProgress = asyncHandler(async (req, res) => {
  const progress = await UserProgress.findOne({_id: req.validated.params.id, user: req.user.id})
  if (!progress) throw new ApiError(404, 'Roadmap progress not found.')
  progress.set(req.validated.body)
  await progress.save()
  const roadmap = await Roadmap.findById(progress.roadmap)
  if (!roadmap) throw new ApiError(404, 'Roadmap not found.')
  const enrollment = await syncRoadmapEnrollment(req.user.id, roadmap)
  return sendSuccess(res, {message: 'Roadmap progress updated.', data: {progress, enrollment}})
})

const createBookmark = asyncHandler(async (req, res) => {
  const {itemType, item} = req.validated.body
  await assertPublishedItem(itemType, item)
  const bookmark = await Bookmark.create({user: req.user.id, itemType, item})
  return sendSuccess(res, {message: 'Bookmark added.', data: {bookmark}, statusCode: 201})
})

const listBookmarks = asyncHandler(async (req, res) => {
  const query = req.validated.query
  const {page, limit, skip} = getPagination(query)
  const filter = {user: req.user.id}
  if (query.itemType) filter.itemType = query.itemType
  if (query.item) filter.item = query.item
  const [bookmarks, total] = await Promise.all([
    Bookmark.find(filter).populate('item').sort({createdAt: -1}).skip(skip).limit(limit),
    Bookmark.countDocuments(filter),
  ])
  return sendSuccess(res, {
    message: 'Bookmarks loaded.',
    data: {bookmarks},
    pagination: makePagination(page, limit, total),
  })
})

const deleteBookmark = asyncHandler(async (req, res) => {
  const bookmark = await Bookmark.findOneAndDelete({_id: req.validated.params.id, user: req.user.id})
  if (!bookmark) throw new ApiError(404, 'Bookmark not found.')
  return sendSuccess(res, {message: 'Bookmark removed.', data: null})
})

const listNotifications = asyncHandler(async (req, res) => {
  const {page, limit, skip} = getPagination(req.validated.query)
  const filter = {recipient: req.user.id}
  const [notifications, total] = await Promise.all([
    Notification.find(filter).sort({createdAt: -1}).skip(skip).limit(limit),
    Notification.countDocuments(filter),
  ])
  return sendSuccess(res, {
    message: 'Notifications loaded.',
    data: {notifications},
    pagination: makePagination(page, limit, total),
  })
})

const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    {_id: req.validated.params.id, recipient: req.user.id},
    {$set: {isRead: true, readAt: new Date()}},
    {new: true, runValidators: true},
  )
  if (!notification) throw new ApiError(404, 'Notification not found.')
  return sendSuccess(res, {message: 'Notification marked as read.', data: {notification}})
})

const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    {recipient: req.user.id, isRead: false},
    {$set: {isRead: true, readAt: new Date()}},
  )
  return sendSuccess(res, {
    message: 'Notifications marked as read.',
    data: {updatedCount: result.modifiedCount},
  })
})

module.exports = {
  createEnrollment,
  listEnrollments,
  updateEnrollment,
  getCourseProgress,
  completeCourseLesson,
  createProgress,
  listProgress,
  updateProgress,
  createBookmark,
  listBookmarks,
  deleteBookmark,
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
}
