const {z} = require('zod')
const {objectId, pagination} = require('./common.validators')

const externalUrl = z.string().trim().url().max(2048).refine((value) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}, 'URL must use HTTP or HTTPS.')

const tagList = z.array(z.string().trim().min(1).max(60)).max(40).default([])
const bulletList = z.array(z.string().trim().min(1).max(300)).max(40).default([])
const baseResourceFields = {
  title: z.string().trim().min(3).max(120),
  slug: z.string().trim().min(1).max(140).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
}

const careerSchema = z.object({
  ...baseResourceFields,
  shortDescription: z.string().trim().min(10).max(240),
  description: z.string().trim().min(20).max(5000),
  category: z.string().trim().min(2).max(80),
  thumbnail: externalUrl.optional(),
  icon: z.string().trim().max(50).optional(),
  skills: tagList,
  technologies: tagList,
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  estimatedDuration: z.string().trim().max(80).optional(),
  prerequisites: z.array(z.string().trim().min(1).max(240)).max(40).default([]),
  learningOutcomes: bulletList,
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
}).strict()

const roadmapStage = z.object({
  _id: objectId.optional(),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(2000),
  order: z.number().int().min(1),
  estimatedDuration: z.string().trim().max(80).optional(),
  skills: tagList,
  topics: z.array(z.string().trim().min(1).max(100)).max(60).default([]),
  resources: z.array(z.object({
    title: z.string().trim().min(2).max(160),
    url: externalUrl,
    type: z.enum(['article', 'video', 'documentation', 'course', 'other']).default('other'),
  }).strict()).max(40).default([]),
  projectReferences: z.array(objectId).max(20).default([]),
  isOptional: z.boolean().default(false),
}).strict()

const roadmapSchema = z.object({
  ...baseResourceFields,
  description: z.string().trim().min(10).max(5000),
  careerPath: objectId,
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  estimatedDuration: z.string().trim().max(80).optional(),
  stages: z.array(roadmapStage).min(1).max(80).refine((stages) => new Set(stages.map((stage) => stage.order)).size === stages.length, 'Stage order values must be unique.'),
  isPublished: z.boolean().default(false),
}).strict()

const courseLessonSchema = z.object({
  _id: objectId.optional(),
  title: z.string().trim().min(2).max(160),
  content: z.string().trim().min(1).max(15000),
  duration: z.string().trim().max(80).optional(),
  resourceUrl: externalUrl.optional(),
}).strict()

const courseModuleSchema = z.object({
  _id: objectId.optional(),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional(),
  lessons: z.array(courseLessonSchema).min(1).max(30),
}).strict()

const courseBaseSchema = z.object({
  ...baseResourceFields,
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().min(1).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  description: z.string().trim().min(10).max(5000),
  shortDescription: z.string().trim().min(10).max(240),
  provider: z.string().trim().min(2).max(120),
  providerUrl: externalUrl.optional(),
  thumbnail: externalUrl.optional(),
  careerPaths: z.array(objectId).max(20).default([]),
  skills: tagList,
  technologies: tagList,
  learningOutcomes: bulletList,
  modules: z.array(courseModuleSchema).max(50).default([]),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  duration: z.string().trim().max(80).optional(),
  language: z.string().trim().max(50).default('English'),
  priceType: z.enum(['free', 'paid', 'unverified']).default('unverified'),
  price: z.number().min(0).nullable().optional(),
  currency: z.string().trim().length(3).toUpperCase().optional(),
  hasCertificate: z.boolean().nullable().optional(),
  certificateCost: z.number().min(0).nullable().optional(),
  courseUrl: externalUrl,
  lastVerifiedAt: z.coerce.date().nullable().optional().refine(
    (value) => !value || value <= new Date(),
    'Verification date cannot be in the future.',
  ),
  availabilityStatus: z.enum(['available', 'unavailable', 'unknown']).default('unknown'),
  isPublished: z.boolean().default(false),
}).strict()

function validateCourseClaims(course, context) {
  const hasPriceClaims = ['price', 'currency', 'hasCertificate', 'certificateCost']
    .some((field) => course[field] !== undefined && course[field] !== null)
  if (hasPriceClaims && !['free', 'paid'].includes(course.priceType)) {
    context.addIssue({code: 'custom', path: ['priceType'], message: 'Price and certificate claims require provider verification.'})
  }
  if (course.priceType === 'free' && course.price > 0) {
    context.addIssue({code: 'custom', path: ['price'], message: 'A course marked free cannot have a positive price.'})
  }
  if (course.hasCertificate === false && course.certificateCost != null) {
    context.addIssue({code: 'custom', path: ['certificateCost'], message: 'A certificate cost requires certificate availability.'})
  }
  if (course.priceType && course.priceType !== 'unverified' && !course.lastVerifiedAt) {
    context.addIssue({code: 'custom', path: ['lastVerifiedAt'], message: 'A verification date is required for a stated price.'})
  }
  if (course.priceType === 'paid' && course.price == null) {
    context.addIssue({code: 'custom', path: ['price'], message: 'A verified paid course must include a price.'})
  }
}

const courseSchema = courseBaseSchema.superRefine(validateCourseClaims)

const projectSchema = z.object({
  ...baseResourceFields,
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().min(1).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  shortDescription: z.string().trim().min(10).max(240),
  description: z.string().trim().min(10).max(5000),
  problemStatement: z.string().trim().min(10).max(3000),
  thumbnail: externalUrl.optional(),
  careerPaths: z.array(objectId).max(20).default([]),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  technologies: tagList,
  skills: tagList,
  estimatedDuration: z.string().trim().max(80).optional(),
  features: bulletList,
  requirements: bulletList,
  learningOutcomes: bulletList,
  milestones: bulletList,
  githubUrl: externalUrl.optional(),
  demoUrl: externalUrl.optional(),
  isPublished: z.boolean().default(false),
}).strict()

function partial(schema) {
  return schema.partial().strict().refine((value) => Object.keys(value).length > 0, 'At least one field must be provided.')
}

const publicListQuery = z.object({
  ...pagination,
  category: z.string().trim().max(80).optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  careerPath: objectId.optional(),
  priceType: z.enum(['free', 'paid', 'unverified']).optional(),
  availabilityStatus: z.enum(['available', 'unavailable', 'unknown']).optional(),
}).strict()

module.exports = {
  careerSchema,
  careerUpdateSchema: partial(careerSchema),
  roadmapSchema,
  roadmapUpdateSchema: partial(roadmapSchema),
  courseSchema,
  courseUpdateSchema: courseBaseSchema.partial().strict()
    .refine((value) => Object.keys(value).length > 0, 'At least one field must be provided.')
    .superRefine(validateCourseClaims),
  projectSchema,
  projectUpdateSchema: partial(projectSchema),
  publicListQuery,
  externalUrl,
}
