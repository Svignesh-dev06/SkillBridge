import {Link} from 'react-router-dom'
import {learningPathCatalog} from '../data/learningPathCatalog'

export function AboutPage() {
  return (
    <div className="sb-public-page-inner">
      <p className="sb-eyebrow">ABOUT SKILLBRIDGE</p>
      <h1>Make the next step in your tech journey clearer.</h1>
      <p className="sb-public-lead">SkillBridge brings career exploration, structured learning, practical projects, and progress into one approachable learning experience.</p>
      <div className="sb-public-values">
        <article><span>01</span><h2>Learn with direction</h2><p>Explore career paths and learning roadmaps that help turn a broad goal into manageable steps.</p></article>
        <article><span>02</span><h2>Build through practice</h2><p>Use practical project ideas to apply concepts and develop a portfolio of work.</p></article>
        <article><span>03</span><h2>Grow at your pace</h2><p>Track progress, save useful resources, and return to your learning journey when it suits you.</p></article>
      </div>
      <section className="sb-public-cta"><div><p className="sb-eyebrow">YOUR NEXT STEP</p><h2>Find a career path to explore.</h2></div><Link className="sb-button sb-button-primary" to="/careers">Explore careers <span aria-hidden="true">→</span></Link></section>
    </div>
  )
}

const helpTopics = [
  {title: 'Getting started', body: 'Create a student account, sign in, browse published career paths, and start a roadmap or course from its detail page.', links: [{text: 'Career explorer', to: '/careers'}, {text: 'Sign in', to: '/sign-in'}]},
  {title: 'Courses and projects', body: 'Review provider details and course lessons before enrolling. Only completed in-platform lessons count toward SkillBridge course progress.', links: [{text: 'Course library', to: '/courses'}, {text: 'Project hub', to: '/projects'}]},
  {title: 'Account and privacy', body: 'Your account and learning progress use authenticated API requests. You can update your profile, change your password, and sign out from your workspace.', links: [{text: 'Sign in', to: '/sign-in'}, {text: 'Profile', to: '/profile'}]},
  {title: 'Community', body: 'Signed-in students can publish discussions, reply, and like posts. Be respectful, protect personal information, and give constructive feedback.', links: [{text: 'Community', to: '/community'}]},
]

export function HelpCenterPage() {
  return (
    <div className="sb-public-page-inner">
      <p className="sb-eyebrow">HELP CENTER</p>
      <h1>Answers for your learning journey.</h1>
      <p className="sb-public-lead">A quick guide to your account, courses, and learning tools.</p>
      <div className="sb-help-grid">{helpTopics.map((topic) => <article className="sb-public-help-card" key={topic.title}><span className="sb-card-category">SKILLBRIDGE GUIDE</span><h2>{topic.title}</h2><p>{topic.body}</p><div>{topic.links.map((link) => <Link to={link.to} key={link.to}>{link.text} <span aria-hidden="true">→</span></Link>)}</div></article>)}</div>
      <div className="sb-public-path-preview"><div><p className="sb-eyebrow">POPULAR PATHS</p><h2>Not sure where to begin?</h2></div><div>{learningPathCatalog.slice(0, 3).map((path) => <Link key={path.slug} to={`/careers/${path.slug}`}>{path.title}<span aria-hidden="true">→</span></Link>)}</div></div>
    </div>
  )
}
