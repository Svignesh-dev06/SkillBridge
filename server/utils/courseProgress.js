function getCourseLessons(course) {
  return (course.modules || []).flatMap((module) => module.lessons || [])
}

function calculateCourseProgress(completedLessonIds, course) {
  const requiredLessonIds = getCourseLessons(course)
    .map((lesson) => String(lesson._id))
  const required = new Set(requiredLessonIds)
  const completed = new Set(
    (completedLessonIds || [])
      .map(String)
      .filter((lessonId) => required.has(lessonId)),
  )
  const completedLessonIdsForCourse = [...completed]
  const completedCount = completedLessonIdsForCourse.length
  const totalLessons = requiredLessonIds.length
  const progressPercentage = totalLessons
    ? Math.round((completedCount / totalLessons) * 100)
    : 0

  return {
    completedLessonIds: completedLessonIdsForCourse,
    completedCount,
    totalLessons,
    progressPercentage,
    status: totalLessons > 0 && completedCount === totalLessons
      ? 'completed'
      : completedCount > 0 ? 'in_progress' : 'enrolled',
  }
}

function applyCourseProgress(enrollment, course) {
  const progress = calculateCourseProgress(enrollment.completedLessonIds, course)
  enrollment.completedLessonIds = progress.completedLessonIds
  enrollment.progressPercentage = progress.progressPercentage
  enrollment.status = enrollment.status === 'dropped' ? 'dropped' : progress.status
  enrollment.completedAt = enrollment.status === 'completed'
    ? enrollment.completedAt || new Date()
    : null
  enrollment.isActive = !['completed', 'dropped'].includes(enrollment.status)
  return progress
}

module.exports = {getCourseLessons, calculateCourseProgress, applyCourseProgress}
