const {z} = require('zod')
const {objectId, pagination} = require('./common.validators')
const {passwordSchema} = require('./auth.validators')

const httpUrl = z.string().trim().url().max(2048).refine((value) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}, 'URL must use HTTP or HTTPS.')

function hasHostname(value, hostnames) {
  try {
    return hostnames.includes(new URL(value).hostname)
  } catch {
    return false
  }
}

const userProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  avatar: httpUrl.optional(),
  bio: z.string().trim().max(500).optional(),
  skills: z.array(z.string().trim().min(1).max(60)).max(40).optional(),
  interests: z.array(z.string().trim().min(1).max(60)).max(40).optional(),
  education: z.object({
    institution: z.string().trim().max(120).optional(),
    degree: z.string().trim().max(100).optional(),
    fieldOfStudy: z.string().trim().max(100).optional(),
    startYear: z.number().int().min(1950).max(2100).optional(),
    endYear: z.number().int().min(1950).max(2100).optional(),
  }).strict().optional(),
  githubProfile: z.union([
    z.literal(''),
    httpUrl.refine((value) => hasHostname(value, ['github.com', 'www.github.com']), 'Enter a GitHub profile URL.'),
  ]).optional(),
  linkedinProfile: z.union([
    z.literal(''),
    httpUrl.refine((value) => hasHostname(value, ['linkedin.com', 'www.linkedin.com']), 'Enter a LinkedIn profile URL.'),
  ]).optional(),
}).strict().refine((profile) => Object.keys(profile).length > 0, 'At least one profile field must be provided.')

const passwordUpdateSchema = z.object({
  currentPassword: z.string().min(1).max(128).refine(
    (value) => Buffer.byteLength(value, 'utf8') <= 72,
    'Password must be 72 bytes or fewer.',
  ),
  newPassword: passwordSchema,
}).strict().refine((value) => value.currentPassword !== value.newPassword, {
  path: ['newPassword'],
  message: 'New password must differ from the current password.',
})

const adminUsersQuerySchema = z.object({
  ...pagination,
  role: z.enum(['student', 'admin']).optional(),
  isActive: z.enum(['true', 'false']).optional(),
}).strict()

const adminUserUpdateSchema = z.object({
  role: z.enum(['student', 'admin']).optional(),
  isActive: z.boolean().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'At least one field must be provided.')

const userIdParams = z.object({id: objectId}).strict()

module.exports = {
  userProfileSchema,
  passwordUpdateSchema,
  adminUsersQuerySchema,
  adminUserUpdateSchema,
  userIdParams,
}
