const {z} = require('zod')
const {objectId, pagination} = require('./common.validators')

const communityListQuerySchema = z.object({
  ...pagination,
  category: z.string().trim().max(80).optional(),
  tag: z.string().trim().max(40).optional(),
}).strict()

const postCreateSchema = z.object({
  title: z.string().trim().min(5).max(180),
  content: z.string().trim().min(1).max(10000),
  category: z.string().trim().min(2).max(80),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
}).strict()

const postUpdateSchema = postCreateSchema.partial().strict()
  .refine((value) => Object.keys(value).length > 0, 'At least one field must be provided.')

const commentCreateSchema = z.object({
  content: z.string().trim().min(1).max(5000),
  parentComment: objectId.nullable().optional(),
}).strict()

const commentsQuerySchema = z.object({
  ...pagination,
  parentComment: objectId.nullable().optional(),
}).strict()

const moderationSchema = z.object({
  status: z.enum(['published', 'hidden', 'flagged']),
}).strict()

const adminModerationQuerySchema = z.object({
  ...pagination,
  status: z.enum(['published', 'hidden', 'flagged']).optional(),
  postId: objectId.optional(),
}).strict()

module.exports = {
  communityListQuerySchema,
  postCreateSchema,
  postUpdateSchema,
  commentCreateSchema,
  commentsQuerySchema,
  moderationSchema,
  adminModerationQuerySchema,
}
