const assert = require('node:assert/strict')
const {test} = require('node:test')
const {calculateCourseProgress} = require('../utils/courseProgress')

const course = {
  modules: [
    {lessons: [{_id: 'aaaaaaaaaaaaaaaaaaaaaaaa'}, {_id: 'bbbbbbbbbbbbbbbbbbbbbbbb'}]},
  ],
}

test('course progress counts only unique completed lessons in the current curriculum', () => {
  assert.deepEqual(calculateCourseProgress([], course), {
    completedLessonIds: [],
    completedCount: 0,
    totalLessons: 2,
    progressPercentage: 0,
    status: 'enrolled',
  })

  const partial = calculateCourseProgress([
    'aaaaaaaaaaaaaaaaaaaaaaaa',
    'aaaaaaaaaaaaaaaaaaaaaaaa',
    'cccccccccccccccccccccccc',
  ], course)
  assert.equal(partial.completedCount, 1)
  assert.equal(partial.progressPercentage, 50)
  assert.equal(partial.status, 'in_progress')

  const complete = calculateCourseProgress([
    'aaaaaaaaaaaaaaaaaaaaaaaa',
    'bbbbbbbbbbbbbbbbbbbbbbbb',
  ], course)
  assert.equal(complete.progressPercentage, 100)
  assert.equal(complete.status, 'completed')
})

test('a course without required lessons cannot be reported complete', () => {
  const progress = calculateCourseProgress(['aaaaaaaaaaaaaaaaaaaaaaaa'], {modules: []})
  assert.equal(progress.totalLessons, 0)
  assert.equal(progress.progressPercentage, 0)
  assert.equal(progress.status, 'enrolled')
})
