const CareerPath = require('../models/CareerPath')
const Roadmap = require('../models/Roadmap')
const Course = require('../models/Course')
const Project = require('../models/Project')
const ApiError = require('../utils/ApiError')
const asyncHandler = require('../utils/asyncHandler')
const {sendSuccess} = require('../utils/response')
const {getPagination, makePagination} = require('../utils/pagination')
const writeAuditLog = require('../utils/audit')

async function assertReferences(resource, item) {
  const requiredReferences = []
  if (resource === 'roadmaps' && item.careerPath) {
    requiredReferences.push({Model: CareerPath, ids: [item.careerPath], field: 'careerPath'})
  }
  if (['courses', 'projects'].includes(resource) && item.careerPaths?.length) {
    requiredReferences.push({Model: CareerPath, ids: item.careerPaths, field: 'careerPaths'})
  }
  if (resource === 'roadmaps') {
    const projectIds = item.stages.flatMap((stage) => stage.projectReferences || [])
    if (projectIds.length) requiredReferences.push({Model: Project, ids: projectIds, field: 'stages.projectReferences'})
  }
  for (const reference of requiredReferences) {
    const uniqueIds = [...new Set(reference.ids.map((id) => id.toString()))]
    const found = await reference.Model.countDocuments({_id: {$in: uniqueIds}})
    if (found !== uniqueIds.length) {
      throw new ApiError(400, `One or more ${reference.field} references do not exist.`)
    }
  }
}

const resourceConfig = {
  careers: {Model: CareerPath, label: 'career path'},
  roadmaps: {Model: Roadmap, label: 'roadmap'},
  courses: {Model: Course, label: 'course'},
  projects: {Model: Project, label: 'project'},
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function makeFilter(query, publishedOnly, resource) {
  const filter = publishedOnly ? {isPublished: true} : {}
  if (query.search) {
    const search = new RegExp(escapeRegex(query.search), 'i')
    filter.$or = [{title: search}, {shortDescription: search}, {description: search}]
  }
  if (query.difficulty) filter.difficulty = query.difficulty
  if (query.category) filter.category = new RegExp(`^${escapeRegex(query.category)}$`, 'i')
  if (query.careerPath) filter[resource === 'roadmaps' ? 'careerPath' : 'careerPaths'] = query.careerPath
  if (query.priceType) filter.priceType = query.priceType
  if (query.availabilityStatus) filter.availabilityStatus = query.availabilityStatus
  return filter
}

function getSort(sort) {
  if (sort === 'oldest') return {createdAt: 1}
  if (sort === 'title') return {title: 1}
  return {createdAt: -1}
}

function createListHandler(resource, {admin = false} = {}) {
  const {Model, label} = resourceConfig[resource]
  return asyncHandler(async (req, res) => {
    const query = req.validated.query
    const {page, limit, skip} = getPagination(query)
    const filter = makeFilter(query, !admin, resource)
    const [items, total] = await Promise.all([
      Model.find(filter).sort(getSort(query.sort)).skip(skip).limit(limit).lean(),
      Model.countDocuments(filter),
    ])
    return sendSuccess(res, {
      message: `${label[0].toUpperCase()}${label.slice(1)}s loaded.`,
      data: {items},
      pagination: makePagination(page, limit, total),
    })
  })
}

function createGetHandler(resource) {
  const {Model, label} = resourceConfig[resource]
  return asyncHandler(async (req, res) => {
    const item = await Model.findOne({slug: req.validated.params.slug, isPublished: true}).lean()
    if (!item) throw new ApiError(404, `${label[0].toUpperCase()}${label.slice(1)} not found.`)
    return sendSuccess(res, {message: `${label[0].toUpperCase()}${label.slice(1)} loaded.`, data: {item}})
  })
}

function createAdminCreateHandler(resource) {
  const {Model, label} = resourceConfig[resource]
  return asyncHandler(async (req, res) => {
    const item = new Model({...req.validated.body, createdBy: req.user.id})
    await assertReferences(resource, item)
    await item.save()
    await writeAuditLog(req, {
      action: `${resource}.created`,
      resourceType: resource,
      resourceId: item._id,
    })
    return sendSuccess(res, {
      message: `${label[0].toUpperCase()}${label.slice(1)} created.`,
      data: {item},
      statusCode: 201,
    })
  })
}

function createAdminUpdateHandler(resource) {
  const {Model, label} = resourceConfig[resource]
  return asyncHandler(async (req, res) => {
    const item = await Model.findById(req.validated.params.id)
    if (!item) throw new ApiError(404, `${label[0].toUpperCase()}${label.slice(1)} not found.`)
    item.set(req.validated.body)
    await assertReferences(resource, item)
    await item.save()
    await writeAuditLog(req, {
      action: `${resource}.updated`,
      resourceType: resource,
      resourceId: item._id,
      details: {changedFields: Object.keys(req.validated.body)},
    })
    return sendSuccess(res, {message: `${label[0].toUpperCase()}${label.slice(1)} updated.`, data: {item}})
  })
}

function createAdminDeleteHandler(resource) {
  const {Model, label} = resourceConfig[resource]
  return asyncHandler(async (req, res) => {
    const item = await Model.findById(req.validated.params.id)
    if (!item) throw new ApiError(404, `${label[0].toUpperCase()}${label.slice(1)} not found.`)
    item.isPublished = false
    await item.save()
    await writeAuditLog(req, {
      action: `${resource}.unpublished`,
      resourceType: resource,
      resourceId: item._id,
    })
    return sendSuccess(res, {message: `${label[0].toUpperCase()}${label.slice(1)} unpublished.`, data: {item}})
  })
}

const handlers = {}
for (const resource of Object.keys(resourceConfig)) {
  const prefix = resource === 'careers' ? 'Career' : resource.slice(0, -1)[0].toUpperCase() + resource.slice(1, -1)
  handlers[`list${prefix}`] = createListHandler(resource)
  handlers[`get${prefix}`] = createGetHandler(resource)
  handlers[`adminList${prefix}`] = createListHandler(resource, {admin: true})
  handlers[`adminCreate${prefix}`] = createAdminCreateHandler(resource)
  handlers[`adminUpdate${prefix}`] = createAdminUpdateHandler(resource)
  handlers[`adminDelete${prefix}`] = createAdminDeleteHandler(resource)
}

module.exports = handlers
