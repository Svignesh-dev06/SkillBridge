const {z} = require('zod')
const {objectId, pagination} = require('./common.validators')

const enrollmentCreateSchema = z.object({
  itemType: z.enum(['course', 'roadmap', 'project']),
  item: objectId,
}).strict()

const enrollmentUpdateSchema = z.object({
  status: z.enum(['enrolled', 'in_progress', 'completed', 'dropped']).optional(),
  progressPercentage: z.number().min(0).max(100).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'At least one field must be provided.')

const enrollmentQuerySchema = z.object({
  ...pagination,
  itemType: z.enum(['course', 'roadmap', 'project']).optional(),
  item: objectId.optional(),
  status: z.enum(['enrolled', 'in_progress', 'completed', 'dropped']).optional(),
}).strict()

const courseLessonParamsSchema = z.object({
  id: objectId,
  lessonId: objectId,
}).strict()

const progressCreateSchema = z.object({
  roadmap: objectId,
  stageId: objectId,
  status: z.enum(['not_started', 'in_progress', 'completed']).default('in_progress'),
  notes: z.string().trim().max(1000).optional(),
}).strict()

const progressUpdateSchema = z.object({
  status: z.enum(['not_started', 'in_progress', 'completed']).optional(),
  notes: z.string().trim().max(1000).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'At least one field must be provided.')

const progressQuerySchema = z.object({
  ...pagination,
  roadmap: objectId.optional(),
  status: z.enum(['not_started', 'in_progress', 'completed']).optional(),
}).strict()

const bookmarkCreateSchema = z.object({
  itemType: z.enum(['career', 'course', 'project']),
  item: objectId,
}).strict()

const bookmarkQuerySchema = z.object({
  ...pagination,
  itemType: z.enum(['career', 'course', 'project']).optional(),
  item: objectId.optional(),
}).strict()

module.exports = {
  enrollmentCreateSchema,
  enrollmentUpdateSchema,
  enrollmentQuerySchema,
  courseLessonParamsSchema,
  progressCreateSchema,
  progressUpdateSchema,
  progressQuerySchema,
  bookmarkCreateSchema,
  bookmarkQuerySchema,
}
