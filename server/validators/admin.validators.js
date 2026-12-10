const {z} = require('zod')
const {pagination} = require('./common.validators')

const dateRangeQuerySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
}).strict().refine((range) => !range.from || !range.to || range.from <= range.to, {
  path: ['to'],
  message: 'The end date must be on or after the start date.',
})

const auditQuerySchema = z.object({
  ...pagination,
  resourceType: z.string().trim().max(80).optional(),
  action: z.string().trim().max(120).optional(),
}).strict()

const publicationSchema = z.object({isPublished: z.boolean()}).strict()

module.exports = {dateRangeQuerySchema, auditQuerySchema, publicationSchema}
