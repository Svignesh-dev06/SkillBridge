const {z} = require('zod')
const {objectId, pagination} = require('./common.validators')

const reportCreateSchema = z.object({
  targetType: z.enum(['career', 'roadmap', 'course', 'project', 'post', 'comment', 'user']),
  targetId: objectId,
  reason: z.string().trim().min(3).max(120),
  description: z.string().trim().max(2000).optional(),
}).strict()

const reportListQuerySchema = z.object({
  ...pagination,
  status: z.enum(['pending', 'reviewed', 'resolved', 'dismissed']).optional(),
}).strict()

const reportUpdateSchema = z.object({
  status: z.enum(['reviewed', 'resolved', 'dismissed']),
}).strict()

module.exports = {reportCreateSchema, reportListQuerySchema, reportUpdateSchema}
