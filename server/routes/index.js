const express = require('express')
const mongoose = require('mongoose')
const {rateLimit} = require('express-rate-limit')
const {requireAuth} = require('../middleware/auth.middleware')
const {requireRole} = require('../middleware/role.middleware')
const validate = require('../middleware/validate.middleware')
const auth = require('../controllers/auth.controller')
const catalog = require('../controllers/catalog.controller')
const users = require('../controllers/user.controller')
const learning = require('../controllers/learning.controller')
const community = require('../controllers/community.controller')
const reports = require('../controllers/report.controller')
const admin = require('../controllers/admin.controller')
const {
  idParams,
  slugParams,
  postParams,
  paginationQuerySchema,
} = require('../validators/common.validators')
const {registerSchema, loginSchema, googleLoginSchema, firebaseSessionSchema} = require('../validators/auth.validators')
const {
  careerSchema,
  careerUpdateSchema,
  roadmapSchema,
  roadmapUpdateSchema,
  courseSchema,
  courseUpdateSchema,
  projectSchema,
  projectUpdateSchema,
  publicListQuery,
} = require('../validators/resource.validators')
const {userProfileSchema, passwordUpdateSchema, adminUsersQuerySchema, adminUserUpdateSchema} = require('../validators/user.validators')
const {
  enrollmentCreateSchema,
  enrollmentUpdateSchema,
  enrollmentQuerySchema,
  courseLessonParamsSchema,
  progressCreateSchema,
  progressUpdateSchema,
  progressQuerySchema,
  bookmarkCreateSchema,
  bookmarkQuerySchema,
} = require('../validators/learning.validators')
const {
  communityListQuerySchema,
  postCreateSchema,
  postUpdateSchema,
  commentCreateSchema,
  commentsQuerySchema,
  moderationSchema,
  adminModerationQuerySchema,
} = require('../validators/community.validators')
const {reportCreateSchema, reportListQuerySchema, reportUpdateSchema} = require('../validators/report.validators')
const {dateRangeQuerySchema, auditQuerySchema, publicationSchema} = require('../validators/admin.validators')

const router = express.Router()
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {success: false, message: 'Too many authentication attempts. Try again later.', errors: []},
})

router.get('/health', (_req, res) => {
  return res.status(200).json({
    success: true,
    message: 'SkillBridge API is available.',
    data: {
      status: 'ok',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    },
  })
})

router.get('/ready', (_req, res) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1
  return res.status(isDatabaseConnected ? 200 : 503).json({
    success: isDatabaseConnected,
    message: isDatabaseConnected ? 'SkillBridge API is ready.' : 'SkillBridge API is not ready.',
    data: {
      status: isDatabaseConnected ? 'ready' : 'not_ready',
      database: isDatabaseConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    },
  })
})

router.get('/auth/csrf', auth.issueCsrfToken)
router.post('/auth/register', authLimiter, validate(registerSchema), auth.register)
router.post('/auth/login', authLimiter, validate(loginSchema), auth.login)
router.post('/auth/google', authLimiter, validate(googleLoginSchema), auth.googleLogin)
router.post('/auth/firebase', authLimiter, validate(firebaseSessionSchema), auth.firebaseSession)
router.post('/auth/logout', auth.logout)
router.get('/auth/me', requireAuth, auth.getCurrentUser)

router.patch('/users/me', requireAuth, validate(userProfileSchema), users.updateProfile)
router.patch('/users/me/password', requireAuth, validate(passwordUpdateSchema), users.updatePassword)

router.get('/careers', validate(publicListQuery, 'query'), catalog.listCareer)
router.get('/careers/:slug', validate(slugParams, 'params'), catalog.getCareer)
router.get('/roadmaps', validate(publicListQuery, 'query'), catalog.listRoadmap)
router.get('/roadmaps/:slug', validate(slugParams, 'params'), catalog.getRoadmap)
router.get('/courses', validate(publicListQuery, 'query'), catalog.listCourse)
router.get('/courses/:slug', validate(slugParams, 'params'), catalog.getCourse)
router.get('/projects', validate(publicListQuery, 'query'), catalog.listProject)
router.get('/projects/:slug', validate(slugParams, 'params'), catalog.getProject)

router.get('/community/posts', validate(communityListQuerySchema, 'query'), community.listPosts)
router.get('/community/posts/:postId', validate(postParams, 'params'), community.getPost)
router.get('/community/posts/:postId/comments', validate(postParams, 'params'), validate(commentsQuerySchema, 'query'), community.listComments)
router.post('/community/posts', requireAuth, validate(postCreateSchema), community.createPost)
router.patch('/community/posts/:postId', requireAuth, validate(postParams, 'params'), validate(postUpdateSchema), community.updatePost)
router.delete('/community/posts/:postId', requireAuth, validate(postParams, 'params'), community.deletePost)
router.post('/community/posts/:postId/like', requireAuth, validate(postParams, 'params'), community.likePost)
router.delete('/community/posts/:postId/like', requireAuth, validate(postParams, 'params'), community.unlikePost)
router.post('/community/posts/:postId/comments', requireAuth, validate(postParams, 'params'), validate(commentCreateSchema), community.createComment)
router.delete('/community/comments/:id', requireAuth, validate(idParams, 'params'), community.deleteComment)

router.post('/reports', requireAuth, validate(reportCreateSchema), reports.createReport)
router.get('/reports/me', requireAuth, validate(reportListQuerySchema, 'query'), reports.listMyReports)

router.post('/enrollments', requireAuth, validate(enrollmentCreateSchema), learning.createEnrollment)
router.get('/enrollments', requireAuth, validate(enrollmentQuerySchema, 'query'), learning.listEnrollments)
router.patch('/enrollments/:id', requireAuth, validate(idParams, 'params'), validate(enrollmentUpdateSchema), learning.updateEnrollment)
router.get('/enrollments/:id/course-progress', requireAuth, validate(idParams, 'params'), learning.getCourseProgress)
router.post('/enrollments/:id/lessons/:lessonId/complete', requireAuth, validate(courseLessonParamsSchema, 'params'), learning.completeCourseLesson)
router.post('/progress', requireAuth, validate(progressCreateSchema), learning.createProgress)
router.get('/progress', requireAuth, validate(progressQuerySchema, 'query'), learning.listProgress)
router.patch('/progress/:id', requireAuth, validate(idParams, 'params'), validate(progressUpdateSchema), learning.updateProgress)
router.post('/bookmarks', requireAuth, validate(bookmarkCreateSchema), learning.createBookmark)
router.get('/bookmarks', requireAuth, validate(bookmarkQuerySchema, 'query'), learning.listBookmarks)
router.delete('/bookmarks/:id', requireAuth, validate(idParams, 'params'), learning.deleteBookmark)
router.get('/notifications', requireAuth, validate(paginationQuerySchema, 'query'), learning.listNotifications)
router.patch('/notifications/read-all', requireAuth, learning.markAllNotificationsRead)
router.patch('/notifications/:id/read', requireAuth, validate(idParams, 'params'), learning.markNotificationRead)

router.use('/admin', requireAuth, requireRole('admin'))
router.get('/admin/dashboard', admin.getDashboard)
router.get('/admin/analytics', validate(dateRangeQuerySchema, 'query'), admin.getAnalytics)
router.get('/admin/audit-logs', validate(auditQuerySchema, 'query'), admin.listAuditLogs)
router.get('/admin/users', validate(adminUsersQuerySchema, 'query'), users.listUsers)
router.patch('/admin/users/:id', validate(idParams, 'params'), validate(adminUserUpdateSchema), users.updateUser)
router.get('/admin/reports', validate(reportListQuerySchema, 'query'), reports.listReports)
router.patch('/admin/reports/:id', validate(idParams, 'params'), validate(reportUpdateSchema), reports.updateReport)
router.get('/admin/community/posts', validate(adminModerationQuerySchema, 'query'), community.listAdminPosts)
router.get('/admin/community/comments', validate(adminModerationQuerySchema, 'query'), community.listAdminComments)

function registerResourceAdminRoutes(path, createSchema, updateSchema, listHandler, createHandler, updateHandler, deleteHandler, moderateHandler) {
  router.get(`/admin/${path}`, validate(publicListQuery, 'query'), listHandler)
  router.post(`/admin/${path}`, validate(createSchema), createHandler)
  router.patch(`/admin/${path}/:id`, validate(idParams, 'params'), validate(updateSchema), updateHandler)
  router.delete(`/admin/${path}/:id`, validate(idParams, 'params'), deleteHandler)
  router.patch(`/admin/${path}/:id/publication`, validate(idParams, 'params'), validate(publicationSchema), moderateHandler)
}

registerResourceAdminRoutes('careers', careerSchema, careerUpdateSchema, catalog.adminListCareer, catalog.adminCreateCareer, catalog.adminUpdateCareer, catalog.adminDeleteCareer, admin.moderateCareer)
registerResourceAdminRoutes('roadmaps', roadmapSchema, roadmapUpdateSchema, catalog.adminListRoadmap, catalog.adminCreateRoadmap, catalog.adminUpdateRoadmap, catalog.adminDeleteRoadmap, admin.moderateRoadmap)
registerResourceAdminRoutes('courses', courseSchema, courseUpdateSchema, catalog.adminListCourse, catalog.adminCreateCourse, catalog.adminUpdateCourse, catalog.adminDeleteCourse, admin.moderateCourse)
registerResourceAdminRoutes('projects', projectSchema, projectUpdateSchema, catalog.adminListProject, catalog.adminCreateProject, catalog.adminUpdateProject, catalog.adminDeleteProject, admin.moderateProject)

router.patch('/admin/community/posts/:postId', validate(postParams, 'params'), validate(moderationSchema), community.moderatePost)
router.patch('/admin/community/comments/:id', validate(idParams, 'params'), validate(moderationSchema), community.moderateComment)

module.exports = router
