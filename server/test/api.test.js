const assert = require('node:assert/strict')
const {test} = require('node:test')

process.env.NODE_ENV = 'test'
if (!process.env.MONGODB_URI) process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/skillbridge-test'
if (!process.env.JWT_SECRET) process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough'
if (!process.env.CLIENT_URL) process.env.CLIENT_URL = 'http://localhost:5173'

const request = require('supertest')
const mongoose = require('mongoose')
const app = require('../app')
const {courseSchema} = require('../validators/resource.validators')
const {registerSchema, firebaseSessionSchema} = require('../validators/auth.validators')
const {userProfileSchema} = require('../validators/user.validators')

test('health endpoint reports API and database state without exposing configuration', async () => {
  const response = await request(app).get('/api/v1/health')
  assert.equal(response.status, 200)
  assert.equal(response.body.success, true)
  assert.equal(response.body.data.status, 'ok')
  assert.equal(JSON.stringify(response.body).includes('mongodb://'), false)
})

test('health remains live while readiness reflects database connectivity', async () => {
  const originalReadyState = mongoose.connection.readyState
  try {
    mongoose.connection.readyState = 0
    const healthResponse = await request(app).get('/api/v1/health')
    const disconnectedResponse = await request(app).get('/api/v1/ready')

    assert.equal(healthResponse.status, 200)
    assert.equal(healthResponse.body.data.status, 'ok')
    assert.equal(disconnectedResponse.status, 503)
    assert.equal(disconnectedResponse.body.success, false)
    assert.equal(disconnectedResponse.body.data.status, 'not_ready')

    mongoose.connection.readyState = 1
    const connectedResponse = await request(app).get('/api/v1/ready')
    assert.equal(connectedResponse.status, 200)
    assert.equal(connectedResponse.body.data.status, 'ready')
  } finally {
    mongoose.connection.readyState = originalReadyState
  }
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

test('course progress reads require an authenticated owner', async () => {
  const response = await request(app)
    .get('/api/v1/enrollments/aaaaaaaaaaaaaaaaaaaaaaaa/course-progress')
  assert.equal(response.status, 401)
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

test('trackable lessons require content and accept only safe resource URLs', () => {
  const course = {
    title: 'Verified Course',
    description: 'A sufficiently detailed course description.',
    shortDescription: 'A useful short course description.',
    provider: 'Example Provider',
    courseUrl: 'https://example.com/course',
    modules: [{
      title: 'Foundations',
      lessons: [{title: 'Getting started', content: 'Read this lesson before completing it.'}],
    }],
  }
  assert.equal(courseSchema.safeParse(course).success, true)
  assert.equal(courseSchema.safeParse({
    ...course,
    modules: [{title: 'Foundations', lessons: [{title: 'Getting started', content: ''}]}],
  }).success, false)
  assert.equal(courseSchema.safeParse({
    ...course,
    modules: [{
      title: 'Foundations',
      lessons: [{title: 'Getting started', content: 'Lesson content.', resourceUrl: 'javascript:alert(1)'}],
    }],
  }).success, false)
})

const User = require('../models/User')

test('password byte limits and profile URL protocols are validated', () => {
  const registration = {name: 'Student', email: 'student@example.com', password: '😀'.repeat(20)}
  assert.equal(registerSchema.safeParse(registration).success, false)
  assert.equal(userProfileSchema.safeParse({avatar: 'javascript:alert(1)'}).success, false)
  assert.equal(userProfileSchema.safeParse({linkedinProfile: 'not-a-url'}).success, false)
  assert.equal(userProfileSchema.safeParse({githubProfile: 'https://www.github.com/skillbridge'}).success, true)
  assert.equal(userProfileSchema.safeParse({githubProfile: '', linkedinProfile: ''}).success, true)
})

test('Firebase sessions accept a validated registration name', () => {
  assert.equal(firebaseSessionSchema.safeParse({idToken: 'a'.repeat(20)}).success, true)
  assert.equal(firebaseSessionSchema.safeParse({idToken: 'a'.repeat(20), name: 'New Student'}).success, true)
  assert.equal(firebaseSessionSchema.safeParse({idToken: 'a'.repeat(20), name: 'x'}).success, false)
  assert.equal(firebaseSessionSchema.safeParse({idToken: 'a'.repeat(20), role: 'admin'}).success, false)
})

test('user serialization exposes id without leaking tokenVersion or password', () => {
  const user = new User({
    name: 'Student',
    email: 'student@example.com',
    password: 'a-safe-password',
  })
  const json = user.toJSON()
  assert.equal(typeof json.id, 'string')
  assert.equal(json.id, String(user._id))
  assert.equal('tokenVersion' in json, false)
  assert.equal('password' in json, false)
})
