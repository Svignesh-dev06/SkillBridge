const {z} = require('zod')

const objectId = z.string().regex(/^[0-9a-f]{24}$/i, 'Enter a valid identifier.')
const pagination = {
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
  search: z.string().trim().max(120).optional(),
  sort: z.enum(['newest', 'oldest', 'title']).optional(),
}

const idParams = z.object({id: objectId}).strict()
const slugParams = z.object({slug: z.string().trim().min(1).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)}).strict()
const postParams = z.object({postId: objectId}).strict()
const paginationQuerySchema = z.object(pagination).strict()

module.exports = {objectId, pagination, paginationQuerySchema, idParams, slugParams, postParams}
