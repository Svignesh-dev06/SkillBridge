import {Link} from 'react-router-dom'
import {AppIcon} from '../../components/WorkspaceLayout'
import {careerPaths, courses} from '../../data/previewContent'

function LearningNotice() {
  return <div className="sb-preview-notice"><span className="sb-notice-mark">i</span><span>Sample learning list for the UI preview. Enrollments and learning progress are not saved to an account.</span></div>
}

function LearningHeading({eyebrow, title, description}) {
  return <div className="sb-page-heading"><div><p className="sb-eyebrow">{eyebrow}</p><h1>{title}</h1><p className="sb-page-description">{description}</p></div></div>
}

export function MyRoadmapsPage() {
  const myRoadmaps = [careerPaths[0], careerPaths[4], careerPaths[8]]
  return (
    <>
      <LearningNotice/>
      <LearningHeading eyebrow="MY LEARNING" title="My roadmaps" description="Keep your selected learning paths together and continue from the next step."/>
      <div className="sb-learning-list">
        {myRoadmaps.map((path, index) => {
          const progress = [40, 20, 0][index]
          return <article className="sb-panel sb-learning-row" key={path.slug}>
            <span className={`sb-card-icon tint-${path.tint}`}><AppIcon name={path.icon}/></span>
            <div className="sb-learning-row-main"><span className="sb-card-category">{path.category} · {path.duration}</span><h2>{path.title}</h2><p>{path.description}</p><div className="sb-progress-track"><span style={{width: `${progress}%`}}/></div><small>{progress}% preview progress</small></div>
            <Link className="sb-button sb-button-secondary" to={`/roadmaps/${path.slug}`}>Continue <AppIcon name="arrow" size={15}/></Link>
          </article>
        })}
      </div>
    </>
  )
}

export function MyCoursesPage() {
  return (
    <>
      <LearningNotice/>
      <LearningHeading eyebrow="MY LEARNING" title="My courses" description="Return to your selected course resources and review their current details with the provider."/>
      <div className="sb-learning-list">
        {courses.slice(0, 3).map((course, index) => <article className="sb-panel sb-learning-row" key={course.slug}>
          <span className="sb-provider-mark"><AppIcon name="book"/></span>
          <div className="sb-learning-row-main"><span className="sb-card-category">{course.level} · {course.duration}</span><h2>{course.title}</h2><p>{course.description}</p><div className="sb-progress-track"><span style={{width: `${[25, 0, 0][index]}%`}}/></div><small>{index === 0 ? 'Preview progress · not saved' : 'Not started in preview'}</small></div>
          <Link className="sb-button sb-button-secondary" to={`/courses/${course.slug}`}>View course <AppIcon name="arrow" size={15}/></Link>
        </article>)}
      </div>
    </>
  )
}
