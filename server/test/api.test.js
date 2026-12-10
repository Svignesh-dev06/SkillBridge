const assert = require('node:assert/strict')
const {test} = require('node:test')

process.env.NODE_ENV = 'test'
if (!process.env.MONGODB_URI) process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/skillbridge-test'
if (!process.env.JWT_SECRET) process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough'
if (!process.env.CLIENT_URL) process.env.CLIENT_URL = 'http://localhost:5173'

const request = require('supertest')
const app = require('../app')
const {courseSchema} = require('../validators/resource.validators')
const {registerSchema} = require('../validators/auth.validators')
const {userProfileSchema} = require('../validators/user.validators')

test('health endpoint reports API and database state without exposing configuration', async () => {
  const response = await request(app).get('/api/v1/health')
  assert.equal(response.status, 200)
  assert.equal(response.body.success, true)
  assert.equal(response.body.data.status, 'ok')
  assert.equal(JSON.stringify(response.body).includes('mongodb://'), false)
})

test('unsafe auth requests require a CSRF token', async () => {
  const response = await request(app)
    .post('/api/v1/auth/register')
    .send({name: 'Student', email: 'student@example.com', password: 'a-safe-password'})
  assert.equal(response.status, 403)
})

test('malformed JSON receives a client error', async () => {
  const response = await request(app)
    .post('/api/v1/auth/register')
    .set('content-type', 'application/json')
    .send('{"name":')
  assert.equal(response.status, 400)
  assert.equal(response.body.message, 'Request body contains invalid JSON.')
})

test('public registration rejects attempts to assign a privileged role', async () => {
  const agent = request.agent(app)
  const csrfResponse = await agent.get('/api/v1/auth/csrf')
  assert.equal(csrfResponse.status, 200)

  const response = await agent
    .post('/api/v1/auth/register')
    .set('x-csrf-token', csrfResponse.body.data.csrfToken)
    .send({
      name: 'Student',
      email: 'student@example.com',
      password: 'a-safe-password',
      role: 'admin',
    })
  assert.equal(response.status, 400)
  assert.equal(response.body.success, false)
})

test('malformed public resource identifiers are rejected', async () => {
  const response = await request(app).get('/api/v1/careers/not-a-valid-slug!')
  assert.equal(response.status, 400)
})

test('course pricing claims require verification metadata', () => {
  const course = {
    title: 'Verified Course',
    description: 'A sufficiently detailed course description.',
    shortDescription: 'A useful short course description.',
    provider: 'Example Provider',
    courseUrl: 'https://example.com/course',
    priceType: 'free',
  }
  assert.equal(courseSchema.safeParse(course).success, false)
  assert.equal(courseSchema.safeParse({...course, lastVerifiedAt: '2025-01-01'}).success, true)
  assert.equal(courseSchema.safeParse({...course, priceType: 'unverified', price: 99}).success, false)
})

test('password byte limits and profile URL protocols are validated', () => {
  const registration = {name: 'Student', email: 'student@example.com', password: '😀'.repeat(20)}
  assert.equal(registerSchema.safeParse(registration).success, false)
  assert.equal(userProfileSchema.safeParse({avatar: 'javascript:alert(1)'}).success, false)
  assert.equal(userProfileSchema.safeParse({linkedinProfile: 'not-a-url'}).success, false)
})
