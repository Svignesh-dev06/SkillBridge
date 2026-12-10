import {useMemo, useState} from 'react'
import {Link, useParams} from 'react-router-dom'
import {AppIcon} from '../../components/WorkspaceLayout'
import {usePreviewBookmarks} from '../../hooks/usePreviewBookmarks'
import {useTheme} from '../../hooks/useTheme'
import {careerPaths, communityPosts, courses, previewStats, projects, roadmapSteps} from '../../data/previewContent'
import {CourseCard, EmptyState, FilterChips, PageHeading, PathCard, PreviewNotice, ProjectCard, SearchBox, SectionHeading} from '../../components/ui/WorkspaceUI'
import {NotFoundPage} from '../errors/NotFoundPage'

export function DashboardPage() {
  return (
    <>
      <PreviewNotice>Sample interface preview. Personal learning metrics and activity will appear after account and API integration.</PreviewNotice>
      <PageHeading eyebrow="YOUR WORKSPACE" title="Welcome to SkillBridge" description="A clear next step makes a big goal feel achievable. Pick up where you left off or explore a new path." action={<Link className="sb-button sb-button-primary" to="/careers">Explore career paths <AppIcon name="arrow" size={16}/></Link>}/>
      <section className="sb-stat-grid">
        {previewStats.map((stat) => <article className="sb-stat-card" key={stat.label}><span className={`sb-stat-icon tint-${stat.tint}`}><AppIcon name={stat.icon}/></span><span className="sb-stat-label">{stat.label}</span><strong>{stat.value}</strong><small>{stat.note}</small></article>)}
      </section>
      <section className="sb-section-block">
        <SectionHeading title="Continue your learning" link="Browse career paths" to="/careers"/>
        <article className="sb-continue-card">
          <div className="sb-continue-symbol"><AppIcon name="code" size={25}/></div>
          <div className="sb-continue-copy"><span className="sb-card-category">SUGGESTED STARTING POINT</span><h3>Full-Stack Developer roadmap</h3><p>Start with web foundations, then grow your skills through hands-on projects.</p></div>
          <Link className="sb-button sb-button-secondary" to="/roadmaps/full-stack">View roadmap <AppIcon name="arrow" size={15}/></Link>
        </article>
      </section>
      <section className="sb-section-block">
        <SectionHeading title="Explore popular paths" link="See all paths" to="/careers"/>
        <div className="sb-card-grid sb-card-grid-3">{careerPaths.slice(0, 3).map((path) => <PathCard key={path.slug} path={path}/>)}</div>
      </section>
      <section className="sb-section-block">
        <SectionHeading title="Recommended courses" link="Browse courses" to="/courses"/>
        <div className="sb-card-grid sb-card-grid-2">{courses.slice(0, 2).map((course) => <CourseCard key={course.slug} course={course}/>)}</div>
      </section>
      <section className="sb-section-block">
        <SectionHeading title="Find your next project" link="Explore projects" to="/projects"/>
        <div className="sb-card-grid sb-card-grid-2">{projects.slice(0, 2).map((project) => <ProjectCard key={project.slug} project={project}/>)}</div>
      </section>
      <div className="sb-dashboard-bottom">
        <section className="sb-panel sb-weekly-chart">
          <div className="sb-section-heading"><h2>Weekly learning activity</h2><span className="sb-status-pill">Waiting for your data</span></div>
          <div className="sb-chart-placeholder"><AppIcon name="chart" size={22}/><p>Your activity chart will appear after progress is connected.</p></div>
        </section>
        <section className="sb-panel sb-recent-activity"><div className="sb-section-heading"><h2>Recent activity</h2></div><EmptyState title="Your activity will appear here" description="Complete roadmap steps or projects to see learning activity in your account."/><Link className="sb-text-link" to="/progress">View progress <AppIcon name="arrow" size={15}/></Link></section>
      </div>
    </>
  )
}

export function CareerExplorerPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All paths')
  const categories = ['All paths', ...careerPaths.map((path) => path.category)]
  const uniqueCategories = [...new Set(categories)]
  const filteredPaths = useMemo(() => careerPaths.filter((path) => {
    const matchesCategory = category === 'All paths' || path.category === category
    const searchable = `${path.title} ${path.description} ${path.skills.join(' ')}`.toLowerCase()
    return matchesCategory && searchable.includes(query.toLowerCase())
  }), [category, query])

  return (
    <>
      <PreviewNotice/>
      <PageHeading eyebrow="CAREER EXPLORER" title="Find a path that fits you" description="Explore practical learning paths across modern technology careers. Each path gives you a place to begin and skills to build."/>
      <div className="sb-toolbar"><SearchBox value={query} onChange={setQuery} placeholder="Search careers or skills"/><span className="sb-result-count">{filteredPaths.length} paths</span></div>
      <FilterChips options={uniqueCategories} selected={category} onSelect={setCategory}/>
      {filteredPaths.length ? <div className="sb-card-grid sb-card-grid-3">{filteredPaths.map((path) => <PathCard key={path.slug} path={path}/>)}</div> : <EmptyState title="No paths found" description="Try another search or choose a different category."/>}
    </>
  )
}

export function CareerDetailPage() {
  const {slug} = useParams()
  const path = careerPaths.find((item) => item.slug === slug)
  if (!path) return <NotFoundPage inline/>
  return (
    <>
      <div className="sb-breadcrumb"><Link to="/careers">Career explorer</Link><span>/</span><span>{path.title}</span></div>
      <PreviewNotice/>
      <section className="sb-detail-hero">
        <div className={`sb-card-icon sb-card-icon-large tint-${path.tint}`}><AppIcon name={path.icon} size={24}/></div>
        <span className="sb-card-category">{path.category} · Career path preview</span>
        <h1>{path.title}</h1>
        <p>{path.description}</p>
        <div className="sb-detail-actions"><Link className="sb-button sb-button-primary" to={`/roadmaps/${path.slug}`}>Start learning <AppIcon name="arrow" size={16}/></Link><Link className="sb-button sb-button-secondary" to="/courses">Browse related courses</Link></div>
      </section>
      <div className="sb-detail-columns">
        <section className="sb-panel"><SectionHeading title="Skills to explore"/><div className="sb-skill-list">{path.skills.map((skill, index) => <div className="sb-skill-row" key={skill}><span className="sb-skill-index">{String(index + 1).padStart(2, '0')}</span><span>{skill}</span><span className="sb-skill-status">In this path</span></div>)}</div></section>
        <aside className="sb-panel sb-path-summary"><span className="sb-card-category">PATH OVERVIEW</span><h2>Learning outcomes</h2><ul className="sb-outcome-list">{path.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul><div className="sb-summary-line"><span>Suggested timeline</span><strong>{path.duration}</strong></div><div className="sb-summary-line"><span>Tools and technologies</span><strong>{path.tools.slice(0, 2).join(', ')}</strong></div></aside>
      </div>
      <section className="sb-section-block"><SectionHeading title="Tools and technologies"/><div className="sb-tag-row sb-tag-row-large">{path.tools.map((tool) => <span className="sb-tag" key={tool}>{tool}</span>)}</div></section>
      <section className="sb-section-block"><SectionHeading title="Start with a roadmap"/><article className="sb-continue-card"><div className="sb-continue-symbol"><AppIcon name="map" size={25}/></div><div className="sb-continue-copy"><h3>{path.title} roadmap</h3><p>A step-by-step sequence from fundamentals to a portfolio-ready project.</p></div><Link className="sb-button sb-button-secondary" to={`/roadmaps/${path.slug}`}>Open roadmap <AppIcon name="arrow" size={15}/></Link></article></section>
      <section className="sb-section-block"><SectionHeading title="Related practical projects" link="Browse project hub" to="/projects"/><div className="sb-card-grid sb-card-grid-2">{projects.slice(0, 2).map((project) => <ProjectCard key={project.slug} project={project}/>)}</div></section>
    </>
  )
}

export function RoadmapPage() {
  const {slug} = useParams()
  const path = careerPaths.find((item) => item.slug === slug)
  const [completed, setCompleted] = useState([])
  if (!path) return <NotFoundPage inline/>
  const toggleStep = (index) => setCompleted((current) => current.includes(index) ? current.filter((step) => step !== index) : [...current, index])
  const percent = Math.round((completed.length / roadmapSteps.length) * 100)

  return (
    <>
      <div className="sb-breadcrumb"><Link to={`/careers/${path.slug}`}>{path.title}</Link><span>/</span><span>Roadmap</span></div>
      <PreviewNotice>Roadmap checklist state is local to this browser preview and is not saved to an account.</PreviewNotice>
      <PageHeading eyebrow="LEARNING ROADMAP" title={`${path.title} roadmap`} description="Follow the steps in order or adapt the pace to your schedule. Marking a step here is a local preview only."/>
      <section className="sb-panel sb-roadmap-summary"><div><span className="sb-card-category">YOUR ROADMAP</span><h2>{completed.length} of {roadmapSteps.length} steps explored</h2><p>Progress in this preview: {percent}%</p></div><div className="sb-progress-track"><span style={{width: `${percent}%`}}/></div></section>
      <div className="sb-roadmap-list">{roadmapSteps.map((step, index) => {
        const isComplete = completed.includes(index)
        return <article className={`sb-roadmap-step${isComplete ? ' is-complete' : ''}`} key={step.title}>
          <button type="button" className="sb-step-check" aria-label={`${isComplete ? 'Unmark' : 'Mark'} ${step.title} complete`} aria-pressed={isComplete} onClick={() => toggleStep(index)}>{isComplete ? '✓' : String(index + 1).padStart(2, '0')}</button>
          <div className="sb-roadmap-step-copy"><span className="sb-card-category">STEP {String(index + 1).padStart(2, '0')}</span><h3>{step.title}</h3><p>{step.description}</p><div className="sb-roadmap-step-skills">{step.skills.map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div><details className="sb-roadmap-resources"><summary>Learning resources</summary><ul>{step.resources.map((resource) => <li key={resource}>{resource}</li>)}</ul></details></div>
          <span className="sb-step-duration">{step.duration}</span>
        </article>
      })}</div>
      <div className="sb-inline-cta"><p>Want to practice what you’ve learned?</p><Link className="sb-text-link" to="/projects">Explore hands-on projects <AppIcon name="arrow" size={15}/></Link></div>
    </>
  )
}

export function CoursesPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All courses')
  const [difficulty, setDifficulty] = useState('All levels')
  const [priceStatus, setPriceStatus] = useState('All price details')
  const categories = ['All courses', 'Development', 'Data']
  const difficulties = ['All levels', 'Beginner', 'Intermediate']
  const priceOptions = ['All price details', 'Free', 'Paid']
  const filteredCourses = useMemo(() => courses.filter((course) => {
    const matchesCategory = category === 'All courses' || course.category === category
    const matchesDifficulty = difficulty === 'All levels' || course.level === difficulty
    const matchesPrice = priceStatus === 'All price details' || course.priceStatus === priceStatus.toLowerCase()
    const searchable = `${course.title} ${course.description} ${course.skills.join(' ')}`.toLowerCase()
    return matchesCategory && matchesDifficulty && matchesPrice && searchable.includes(query.toLowerCase())
  }), [category, difficulty, priceStatus, query])
  return (
    <>
      <PreviewNotice>Course listings are examples for the UI. Provider, price, certificate, and availability details must be verified before publication.</PreviewNotice>
      <PageHeading eyebrow="COURSE LIBRARY" title="Learn from curated resources" description="Browse learning resources by topic and level. Always verify current details on the provider’s page."/>
      <div className="sb-toolbar"><SearchBox value={query} onChange={setQuery} placeholder="Search courses or skills"/><span className="sb-result-count">{filteredCourses.length} resources</span></div>
      <FilterChips options={categories} selected={category} onSelect={setCategory}/>
      <div className="sb-filter-groups"><div><span>Difficulty</span><FilterChips options={difficulties} selected={difficulty} onSelect={setDifficulty}/></div><div><span>Price status</span><FilterChips options={priceOptions} selected={priceStatus} onSelect={setPriceStatus}/></div></div>
      {filteredCourses.length ? <div className="sb-card-grid sb-card-grid-3">{filteredCourses.map((course) => <CourseCard key={course.slug} course={course}/>)}</div> : <EmptyState title="No courses found" description="Try another keyword or select a different subject."/>}
    </>
  )
}

export function CourseDetailPage() {
  const {slug} = useParams()
  const course = courses.find((item) => item.slug === slug)
  if (!course) return <NotFoundPage inline/>
  return (
    <>
      <div className="sb-breadcrumb"><Link to="/courses">Course library</Link><span>/</span><span>{course.title}</span></div>
      <PreviewNotice>Course provider details have not been verified. This preview does not claim price or certificate availability.</PreviewNotice>
      <section className="sb-detail-hero sb-course-detail">
        <span className="sb-provider-mark sb-provider-mark-large"><AppIcon name="book" size={24}/></span>
        <span className="sb-card-category">{course.category} · {course.level}</span>
        <h1>{course.title}</h1><p>{course.description}</p>
        <div className="sb-detail-actions"><button className="sb-button sb-button-disabled" type="button" disabled title="External provider URL is not verified">Provider link not verified</button><Link className="sb-button sb-button-secondary" to={`/careers/${course.path}`}>Related career path <AppIcon name="arrow" size={15}/></Link></div>
      </section>
      <section className="sb-panel sb-course-facts"><SectionHeading title="Course information"/><div className="sb-fact-grid"><div><span>Provider</span><strong>{course.provider}</strong></div><div><span>Estimated duration</span><strong>{course.duration}</strong></div><div><span>Price</span><strong>{course.price}</strong></div><div><span>Certificate</span><strong>{course.certificate}</strong></div><div><span>Availability</span><strong>Verification needed</strong></div><div><span>Last verified</span><strong>Not verified yet</strong></div></div><div className="sb-course-learning"><div><h2>Skills covered</h2><div className="sb-tag-row">{course.skills.map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div></div><div><h2>Learning outcomes</h2><p>Learning outcomes will be added after the provider and course syllabus have been verified.</p></div></div></section>
    </>
  )
}

export function ProjectsPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All projects')
  const [difficulty, setDifficulty] = useState('All levels')
  const categories = ['All projects', 'Frontend', 'Backend', 'Full stack', 'Data']
  const difficulties = ['All levels', 'Beginner', 'Intermediate']
  const filteredProjects = useMemo(() => projects.filter((project) => {
    const matchesCategory = category === 'All projects' || project.category === category
    const matchesDifficulty = difficulty === 'All levels' || project.level === difficulty
    const searchable = `${project.title} ${project.description} ${project.skills.join(' ')}`.toLowerCase()
    return matchesCategory && matchesDifficulty && searchable.includes(query.toLowerCase())
  }), [category, difficulty, query])
  return (
    <>
      <PreviewNotice/>
      <PageHeading eyebrow="PROJECT HUB" title="Make your learning tangible" description="Choose a project, practice your skills, and build work you can explain. Project tracking will be connected in a later phase."/>
      <div className="sb-toolbar"><SearchBox value={query} onChange={setQuery} placeholder="Search projects or skills"/><span className="sb-result-count">{filteredProjects.length} projects</span></div>
      <FilterChips options={categories} selected={category} onSelect={setCategory}/>
      <div className="sb-filter-groups"><div><span>Difficulty</span><FilterChips options={difficulties} selected={difficulty} onSelect={setDifficulty}/></div></div>
      {filteredProjects.length ? <div className="sb-card-grid sb-card-grid-2">{filteredProjects.map((project) => <ProjectCard key={project.slug} project={project}/>)}</div> : <EmptyState title="No projects found" description="Try another search or choose a different project category."/>}
    </>
  )
}

export function ProjectDetailPage() {
  const {slug} = useParams()
  const project = projects.find((item) => item.slug === slug)
  const [started, setStarted] = useState(false)
  if (!project) return <NotFoundPage inline/>
  return (
    <>
      <div className="sb-breadcrumb"><Link to="/projects">Project hub</Link><span>/</span><span>{project.title}</span></div>
      <PreviewNotice>Project status is not saved. Starting a project here only changes this page preview.</PreviewNotice>
      <section className="sb-detail-hero">
        <div className={`sb-project-art sb-project-art-large tint-${project.tint}`}><AppIcon name="layers" size={34}/></div>
        <span className="sb-card-category">{project.category} · {project.level}</span>
        <h1>{project.title}</h1><p>{project.description}</p>
        <div className="sb-detail-actions"><button type="button" className={`sb-button ${started ? 'sb-button-secondary' : 'sb-button-primary'}`} onClick={() => setStarted((value) => !value)}>{started ? 'Added to your preview' : 'Start this project'} <AppIcon name={started ? 'bookmark' : 'arrow'} size={16}/></button><span className="sb-inline-meta">Estimated: {project.duration}</span></div>
      </section>
      <div className="sb-detail-columns"><section className="sb-panel"><SectionHeading title="Problem statement"/><p className="sb-detail-body">{project.problem}</p><div className="sb-project-detail-section"><h2>Features to build</h2><ul className="sb-outcome-list">{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></div></section><aside className="sb-panel"><span className="sb-card-category">EXPECTED OUTCOME</span><h2>What you’ll practice</h2><p className="sb-detail-body">{project.outcome}</p><div className="sb-tag-row sb-tag-row-large">{project.skills.map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div></aside></div>
      <section className="sb-section-block"><SectionHeading title="Project milestones"/><div className="sb-project-milestones">{project.milestones.map((milestone, index) => <article className="sb-project-milestone" key={milestone}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{milestone}</h3><p>Milestone preview · progress is not saved</p></div></article>)}</div></section>
    </>
  )
}

export function ProgressPage() {
  return (
    <>
      <PreviewNotice>Progress is not connected to a user account yet. Interactions on the roadmap page are temporary preview state.</PreviewNotice>
      <PageHeading eyebrow="YOUR LEARNING" title="Progress that reflects your journey" description="Once connected, this space will bring your roadmaps, courses, and projects together."/>
      <div className="sb-card-grid sb-card-grid-3">{previewStats.map((stat) => <article className="sb-stat-card" key={stat.label}><span className={`sb-stat-icon tint-${stat.tint}`}><AppIcon name={stat.icon}/></span><span className="sb-stat-label">{stat.label}</span><strong>{stat.value}</strong><small>{stat.note}</small></article>)}</div>
      <section className="sb-section-block"><SectionHeading title="Learning roadmap"/><article className="sb-continue-card"><div className="sb-continue-symbol"><AppIcon name="map" size={25}/></div><div className="sb-continue-copy"><span className="sb-card-category">SUGGESTED STARTING POINT</span><h3>Full-Stack Developer roadmap</h3><p>Explore a sample step-by-step path. Your actual progress will be saved after API integration.</p></div><Link className="sb-button sb-button-secondary" to="/roadmaps/full-stack">Open roadmap <AppIcon name="arrow" size={15}/></Link></article></section>
    </>
  )
}

export function BookmarksPage() {
  const {bookmarks} = usePreviewBookmarks()
  const savedPaths = careerPaths.filter((path) => bookmarks.some((item) => item.type === 'career' && item.slug === path.slug))
  const savedCourses = courses.filter((course) => bookmarks.some((item) => item.type === 'course' && item.slug === course.slug))
  const savedProjects = projects.filter((project) => bookmarks.some((item) => item.type === 'project' && item.slug === project.slug))
  const hasBookmarks = savedPaths.length + savedCourses.length + savedProjects.length > 0
  return (
    <>
      <PreviewNotice>Sample bookmarks are held only in this page session. They are not stored in an account or database.</PreviewNotice>
      <PageHeading eyebrow="SAVED FOR LATER" title="Your bookmarks" description="Keep useful career paths close while you decide what to explore next."/>
      {!hasBookmarks && <EmptyState title="No bookmarks yet" description="Save a career path, course, or project and it will appear here for this session."/>}
      {savedPaths.length > 0 && <section className="sb-section-block"><SectionHeading title="Saved career paths"/><div className="sb-card-grid sb-card-grid-3">{savedPaths.map((path) => <PathCard key={path.slug} path={path}/>)}</div></section>}
      {savedCourses.length > 0 && <section className="sb-section-block"><SectionHeading title="Saved courses"/><div className="sb-card-grid sb-card-grid-3">{savedCourses.map((course) => <CourseCard key={course.slug} course={course}/>)}</div></section>}
      {savedProjects.length > 0 && <section className="sb-section-block"><SectionHeading title="Saved projects"/><div className="sb-card-grid sb-card-grid-2">{savedProjects.map((project) => <ProjectCard key={project.slug} project={project}/>)}</div></section>}
    </>
  )
}

export function CommunityPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All discussions')
  const [likedPosts, setLikedPosts] = useState([])
  const categories = ['All discussions', ...new Set(communityPosts.map((post) => post.category))]
  const visiblePosts = communityPosts.filter((post) => {
    const matchesCategory = category === 'All discussions' || post.category === category
    const searchable = `${post.title} ${post.body} ${post.author}`.toLowerCase()
    return matchesCategory && searchable.includes(query.toLowerCase())
  })
  return (
    <>
      <PreviewNotice>Community posts are sample content. Posting and moderation require connected community APIs.</PreviewNotice>
      <PageHeading eyebrow="COMMUNITY" title="Learn better, together" description="Ask thoughtful questions, share what you’re building, and learn from other people’s journeys." action={<button type="button" className="sb-button sb-button-disabled" disabled title="Posting requires community API integration">Create a post <span>+</span></button>}/>
      <div className="sb-toolbar"><SearchBox value={query} onChange={setQuery} placeholder="Search community discussions"/><span className="sb-result-count">{visiblePosts.length} discussions</span></div>
      <FilterChips options={categories} selected={category} onSelect={setCategory}/>
      <div className="sb-community-layout">
        <div className="sb-community-feed">{visiblePosts.length ? visiblePosts.map((post) => {
          const liked = likedPosts.includes(post.slug)
          return <article className="sb-panel sb-post-card" key={post.slug}><div className="sb-post-author"><span className={`sb-avatar tint-${post.tint}`}>{post.initials}</span><div><strong>{post.author}</strong><small>{post.time}</small></div><span className="sb-post-category">{post.category}</span></div><Link className="sb-post-title" to={`/community/${post.slug}`}>{post.title}</Link><p>{post.body}</p><div className="sb-post-foot"><Link to={`/community/${post.slug}`}><AppIcon name="users" size={15}/>{post.replies} replies</Link><button className={`sb-like-button${liked ? ' is-liked' : ''}`} type="button" aria-pressed={liked} onClick={() => setLikedPosts((current) => liked ? current.filter((slug) => slug !== post.slug) : [...current, post.slug])}>{liked ? '♥' : '♡'} {post.likes + (liked ? 1 : 0)} helpful</button><Link to={`/community/${post.slug}`}>Join discussion <AppIcon name="arrow" size={14}/></Link></div></article>
        }) : <EmptyState title="No discussions found" description="Try a different search or discussion category."/>}</div>
        <aside className="sb-panel sb-community-aside"><span className="sb-card-category">COMMUNITY GUIDELINES</span><h3>Make this a welcoming space</h3><ul><li>Be kind and constructive.</li><li>Share context when asking for help.</li><li>Respect privacy and intellectual property.</li></ul></aside>
      </div>
    </>
  )
}

export function DiscussionPage() {
  const {slug} = useParams()
  const post = communityPosts.find((item) => item.slug === slug)
  const [reply, setReply] = useState('')
  const [message, setMessage] = useState('')
  if (!post) return <NotFoundPage inline/>
  const submitReply = (event) => {
    event.preventDefault()
    setMessage('Replies are not connected yet. Your text was not sent or saved.')
    setReply('')
  }
  return (
    <>
      <div className="sb-breadcrumb"><Link to="/community">Community</Link><span>/</span><span>Discussion</span></div>
      <PreviewNotice>Discussion content is illustrative. No replies or reactions are sent to a server.</PreviewNotice>
      <article className="sb-panel sb-discussion"><div className="sb-post-author"><span className={`sb-avatar tint-${post.tint}`}>{post.initials}</span><div><strong>{post.author}</strong><small>{post.time} · {post.category}</small></div></div><h1>{post.title}</h1><p>{post.body}</p><div className="sb-post-foot"><span>{post.replies} replies</span><span>{post.likes} found this helpful</span></div></article>
      <section className="sb-section-block"><SectionHeading title="Discussion replies"/><div className="sb-discussion-comments">{post.comments?.length ? post.comments.map((comment) => <article className="sb-panel sb-comment" key={comment.author}><div className="sb-post-author"><span className="sb-avatar">{comment.initials}</span><div><strong>{comment.author}</strong><small>{comment.time} · sample comment</small></div></div><p>{comment.body}</p></article>) : <EmptyState title="Replies will appear here" description="Community responses will be available when the discussion API is connected."/>}</div></section>
      <form className="sb-panel sb-reply-form" onSubmit={submitReply}><label htmlFor="reply">Add a thoughtful reply</label><textarea id="reply" value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Share an idea or ask a follow-up..." rows="4"/><div><button className="sb-button sb-button-primary" type="submit" disabled={!reply.trim()}>Submit preview reply</button>{message && <small className="sb-form-message">{message}</small>}</div></form>
    </>
  )
}

export function NotificationsPage() {
  const [readIds, setReadIds] = useState([])
  const items = [
    {id: 'welcome', title: 'Your learning workspace is ready', body: 'Explore career paths, projects, and course previews.', time: 'Just now', icon: 'spark'},
    {id: 'community', title: 'A new discussion is waiting', body: 'Learners are sharing project feedback in the community.', time: 'Earlier', icon: 'users'},
    {id: 'next-step', title: 'Keep your next step small', body: 'Choose one roadmap step and give yourself time to practice.', time: 'Earlier', icon: 'map'},
  ]
  const allRead = readIds.length === items.length
  const toggleRead = (id) => setReadIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  return (
    <>
      <PreviewNotice>These notifications are UI examples, not account events.</PreviewNotice>
      <PageHeading eyebrow="UPDATES" title="Notifications" description="Stay up to date with learning activity and community conversations." action={<button type="button" className="sb-button sb-button-secondary" onClick={() => setReadIds(allRead ? [] : items.map((item) => item.id))}>{allRead ? 'Mark all as unread' : 'Mark all as read'}</button>}/>
      <div className="sb-notification-list">{items.map((item) => {
        const isRead = readIds.includes(item.id)
        return <article className={`sb-panel sb-notification${isRead ? ' is-read' : ''}`} key={item.id}><span className="sb-notification-icon"><AppIcon name={item.icon}/></span><div><h3>{item.title}</h3><p>{item.body}</p><small>{item.time}</small></div><button className="sb-read-toggle" type="button" aria-pressed={isRead} onClick={() => toggleRead(item.id)}>{isRead ? 'Read' : 'Mark read'}</button>{!isRead && <span className="sb-unread-dot" aria-label="Unread"/>}</article>
      })}</div>
    </>
  )
}

export function ProfilePage({settings = false}) {
  const [saved, setSaved] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [preferences, setPreferences] = useState({learning: true, community: false, publicProfile: false})
  const [settingsNotice, setSettingsNotice] = useState('')
  const {preference, setPreference} = useTheme()
  const submit = (event) => {
    event.preventDefault()
    setSaved(true)
  }
  const updatePreference = (key, value) => {
    setPreferences((current) => ({...current, [key]: value}))
  }
  return (
    <>
      <PreviewNotice>Profile details are not loaded from or saved to an account. Form submission only demonstrates the UI.</PreviewNotice>
      <PageHeading eyebrow={settings ? 'PREFERENCES' : 'YOUR ACCOUNT'} title={settings ? 'Settings' : 'Profile'} description={settings ? 'Choose how your learning workspace should feel.' : 'Keep your learning identity and preferences in one place.'}/>
      <form className="sb-panel sb-profile-form" onSubmit={submit}>
        {!settings && <div className="sb-profile-intro"><span className="sb-avatar sb-avatar-large">SB</span><div><h2>Preview learner</h2><p>Student profile preview · account not connected</p></div></div>}
        <div className="sb-form-grid">
          <label>Display name<input value={name} onChange={(event) => {setName(event.target.value); setSaved(false)}} placeholder="Your name"/></label>
          <label>Email address<input type="email" value={email} onChange={(event) => {setEmail(event.target.value); setSaved(false)}} placeholder="you@example.com"/></label>
          {settings && <label>Learning goal<select defaultValue=""><option value="" disabled>Choose a focus area</option><option>Explore a career path</option><option>Build project skills</option><option>Prepare for a role</option></select></label>}
          {settings && <label>Weekly study time<select defaultValue=""><option value="" disabled>Choose a schedule</option><option>1–3 hours</option><option>4–6 hours</option><option>7+ hours</option></select></label>}
        </div>
        {!settings && <section className="sb-profile-extra"><div><h2>Skills and interests</h2><p>Choose skills to highlight on your preview profile.</p></div><div className="sb-tag-row sb-tag-row-large">{careerPaths[0].skills.slice(0, 4).map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div></section>}
        {settings && (
          <section className="sb-profile-extra">
            <div><h2>Appearance</h2><p>Choose the theme used across public and workspace pages.</p></div>
            <label className="sb-settings-select">
              Color theme
              <select value={preference} onChange={(event) => {setPreference(event.target.value); setSettingsNotice('Theme preference updated for this browser.')}}>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System preference</option>
              </select>
            </label>
            <div className="sb-preference-list">
              {[['learning', 'Learning reminders'], ['community', 'Community updates'], ['publicProfile', 'Show profile publicly']].map(([key, label]) => (
                <label className="sb-preference-toggle" key={key}>
                  <span>{label}</span>
                  <input type="checkbox" checked={preferences[key]} onChange={(event) => updatePreference(key, event.target.checked)}/>
                </label>
              ))}
            </div>
            {settingsNotice && <span className="sb-form-message">{settingsNotice} Other preferences remain local preview settings.</span>}
          </section>
        )}
        <div className="sb-form-actions"><button className="sb-button sb-button-primary" type="submit">Preview save</button>{saved && <span className="sb-form-message">Preview only: no account data was saved.</span>}</div>
      </form>
    </>
  )
}
