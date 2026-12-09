import {useMemo, useState} from 'react'
import {Link, useNavigate, useParams} from 'react-router-dom'
import {AppIcon} from '../components/WorkspaceLayout'
import {careerPaths, communityPosts, courses, previewStats, projects, roadmapSteps} from '../data/previewContent'

function PreviewNotice({children = 'Preview content only. This interface is not connected to an account or API yet.'}) {
  return (
    <div className="sb-preview-notice">
      <span className="sb-notice-mark">i</span>
      <span>{children}</span>
    </div>
  )
}

function PageHeading({eyebrow, title, description, action}) {
  return (
    <div className="sb-page-heading">
      <div>
        {eyebrow && <p className="sb-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="sb-page-description">{description}</p>}
      </div>
      {action && <div className="sb-heading-action">{action}</div>}
    </div>
  )
}

function SectionHeading({title, link, to}) {
  return (
    <div className="sb-section-heading">
      <h2>{title}</h2>
      {link && <Link to={to}>{link}<AppIcon name="arrow" size={15}/></Link>}
    </div>
  )
}

function SearchBox({value, onChange, placeholder = 'Search...'}) {
  return (
    <label className="sb-search">
      <span className="sb-search-icon"><AppIcon name="compass" size={17}/></span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder}/>
      {value && <button type="button" onClick={() => onChange('')} aria-label="Clear search">×</button>}
    </label>
  )
}

function PathCard({path}) {
  return (
    <article className="sb-card sb-path-card">
      <div className={`sb-card-icon tint-${path.tint}`}><AppIcon name={path.icon}/></div>
      <span className="sb-card-category">{path.category}</span>
      <h3>{path.title}</h3>
      <p>{path.description}</p>
      <div className="sb-tag-row">{path.skills.slice(0, 3).map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div>
      <div className="sb-card-foot"><span>{path.duration}</span><Link to={`/careers/${path.slug}`} aria-label={`View ${path.title}`}><AppIcon name="arrow"/></Link></div>
    </article>
  )
}

function CourseCard({course}) {
  return (
    <article className="sb-card sb-course-card">
      <div className="sb-course-top">
        <span className="sb-provider-mark"><AppIcon name="book" size={19}/></span>
        <span className="sb-status-pill">Verify details</span>
      </div>
      <span className="sb-card-category">{course.category} · {course.level}</span>
      <h3>{course.title}</h3>
      <p>{course.description}</p>
      <div className="sb-tag-row">{course.skills.map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div>
      <div className="sb-course-meta"><span>{course.duration}</span><span>{course.price}</span></div>
      <Link to={`/courses/${course.slug}`} className="sb-text-link">View course details <AppIcon name="arrow" size={15}/></Link>
    </article>
  )
}

function ProjectCard({project}) {
  return (
    <article className="sb-card sb-project-card">
      <div className={`sb-project-art tint-${project.tint}`} aria-hidden="true"><AppIcon name="layers" size={28}/></div>
      <div className="sb-project-content">
        <div className="sb-inline-meta"><span>{project.category}</span><span>{project.level}</span></div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="sb-tag-row">{project.skills.map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div>
        <div className="sb-card-foot"><span>{project.duration}</span><Link to={`/projects/${project.slug}`} aria-label={`View ${project.title}`}><AppIcon name="arrow"/></Link></div>
      </div>
    </article>
  )
}

function FilterChips({options, selected, onSelect}) {
  return (
    <div className="sb-filter-row" aria-label="Filter results">
      {options.map((option) => (
        <button type="button" key={option} className={`sb-filter-chip${selected === option ? ' is-selected' : ''}`} onClick={() => onSelect(option)}>
          {option}
        </button>
      ))}
    </div>
  )
}

function EmptyState({title, description}) {
  return (
    <div className="sb-empty-state">
      <span className="sb-empty-icon"><AppIcon name="compass" size={22}/></span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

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
        <SectionHeading title="Find your next project" link="Explore projects" to="/projects"/>
        <div className="sb-card-grid sb-card-grid-2">{projects.slice(0, 2).map((project) => <ProjectCard key={project.slug} project={project}/>)}</div>
      </section>
    </>
  )
}

export function CareerExplorerPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All paths')
  const categories = ['All paths', 'Development', 'Data', 'Security', 'Infrastructure']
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
      <FilterChips options={categories} selected={category} onSelect={setCategory}/>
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
        <div className="sb-detail-actions"><Link className="sb-button sb-button-primary" to={`/roadmaps/${path.slug}`}>View learning roadmap <AppIcon name="arrow" size={16}/></Link><Link className="sb-button sb-button-secondary" to="/courses">Browse related courses</Link></div>
      </section>
      <div className="sb-detail-columns">
        <section className="sb-panel"><SectionHeading title="Skills to explore"/><div className="sb-skill-list">{path.skills.map((skill, index) => <div className="sb-skill-row" key={skill}><span className="sb-skill-index">{String(index + 1).padStart(2, '0')}</span><span>{skill}</span><span className="sb-skill-status">In this path</span></div>)}</div></section>
        <aside className="sb-panel sb-path-summary"><span className="sb-card-category">PATH OVERVIEW</span><h2>A flexible learning journey</h2><p>Build knowledge one concept at a time, apply it in small projects, and keep a record of what you learn.</p><div className="sb-summary-line"><span>Suggested timeline</span><strong>{path.duration}</strong></div><div className="sb-summary-line"><span>Path status</span><strong>Preview draft</strong></div></aside>
      </div>
      <section className="sb-section-block"><SectionHeading title="Start with a roadmap"/><article className="sb-continue-card"><div className="sb-continue-symbol"><AppIcon name="map" size={25}/></div><div className="sb-continue-copy"><h3>{path.title} roadmap</h3><p>A step-by-step sequence from fundamentals to a portfolio-ready project.</p></div><Link className="sb-button sb-button-secondary" to={`/roadmaps/${path.slug}`}>Open roadmap <AppIcon name="arrow" size={15}/></Link></article></section>
    </>
  )
}

export function RoadmapPage() {
  const {slug} = useParams()
  const path = careerPaths.find((item) => item.slug === slug) || careerPaths[0]
  const [completed, setCompleted] = useState([])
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
          <div className="sb-roadmap-step-copy"><span className="sb-card-category">STEP {String(index + 1).padStart(2, '0')}</span><h3>{step.title}</h3><p>{step.description}</p></div>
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
  const categories = ['All courses', 'Development', 'Data']
  const filteredCourses = useMemo(() => courses.filter((course) => {
    const matchesCategory = category === 'All courses' || course.category === category
    const searchable = `${course.title} ${course.description} ${course.skills.join(' ')}`.toLowerCase()
    return matchesCategory && searchable.includes(query.toLowerCase())
  }), [category, query])
  return (
    <>
      <PreviewNotice>Course listings are examples for the UI. Provider, price, certificate, and availability details must be verified before publication.</PreviewNotice>
      <PageHeading eyebrow="COURSE LIBRARY" title="Learn from curated resources" description="Browse learning resources by topic and level. Always verify current details on the provider’s page."/>
      <div className="sb-toolbar"><SearchBox value={query} onChange={setQuery} placeholder="Search courses or skills"/><span className="sb-result-count">{filteredCourses.length} resources</span></div>
      <FilterChips options={categories} selected={category} onSelect={setCategory}/>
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
        <div className="sb-detail-actions"><a className="sb-button sb-button-disabled" href="#provider" aria-disabled="true" onClick={(event) => event.preventDefault()}>Provider link not verified</a><Link className="sb-button sb-button-secondary" to={`/careers/${course.path}`}>Related career path <AppIcon name="arrow" size={15}/></Link></div>
      </section>
      <section className="sb-panel sb-course-facts"><SectionHeading title="Course information"/><div className="sb-fact-grid"><div><span>Provider</span><strong>{course.provider}</strong></div><div><span>Estimated duration</span><strong>{course.duration}</strong></div><div><span>Price</span><strong>{course.price}</strong></div><div><span>Certificate</span><strong>{course.certificate}</strong></div><div><span>Availability</span><strong>Verification needed</strong></div><div><span>Last verified</span><strong>Not verified yet</strong></div></div></section>
    </>
  )
}

export function ProjectsPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All projects')
  const categories = ['All projects', 'Frontend', 'Backend', 'Full stack', 'Data']
  const filteredProjects = useMemo(() => projects.filter((project) => {
    const matchesCategory = category === 'All projects' || project.category === category
    const searchable = `${project.title} ${project.description} ${project.skills.join(' ')}`.toLowerCase()
    return matchesCategory && searchable.includes(query.toLowerCase())
  }), [category, query])
  return (
    <>
      <PreviewNotice/>
      <PageHeading eyebrow="PROJECT HUB" title="Make your learning tangible" description="Choose a project, practice your skills, and build work you can explain. Project tracking will be connected in a later phase."/>
      <div className="sb-toolbar"><SearchBox value={query} onChange={setQuery} placeholder="Search projects or skills"/><span className="sb-result-count">{filteredProjects.length} projects</span></div>
      <FilterChips options={categories} selected={category} onSelect={setCategory}/>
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
      <div className="sb-detail-columns"><section className="sb-panel"><SectionHeading title="Skills you’ll practice"/><div className="sb-tag-row sb-tag-row-large">{project.skills.map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div></section><aside className="sb-panel"><span className="sb-card-category">A GOOD FIRST MILESTONE</span><h2>Plan before you build</h2><p>Write down the user problem, sketch your main screen, and break the project into small tasks before choosing implementation details.</p></aside></div>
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
  const savedPaths = [careerPaths[0], careerPaths[4], careerPaths[7]]
  return (
    <>
      <PreviewNotice>These are sample saved items for the interface preview. Bookmarks will be stored per account after integration.</PreviewNotice>
      <PageHeading eyebrow="SAVED FOR LATER" title="Your bookmarks" description="Keep useful career paths close while you decide what to explore next."/>
      <SectionHeading title="Saved career paths"/>
      <div className="sb-card-grid sb-card-grid-3">{savedPaths.map((path) => <PathCard key={path.slug} path={path}/>)}</div>
      <section className="sb-section-block"><SectionHeading title="A few more resources" link="Browse courses" to="/courses"/><div className="sb-card-grid sb-card-grid-2">{courses.slice(0, 2).map((course) => <CourseCard key={course.slug} course={course}/>)}</div></section>
    </>
  )
}

export function CommunityPage() {
  return (
    <>
      <PreviewNotice>Community posts are sample content. Posting and moderation require connected community APIs.</PreviewNotice>
      <PageHeading eyebrow="COMMUNITY" title="Learn better, together" description="Ask thoughtful questions, share what you’re building, and learn from other people’s journeys." action={<button type="button" className="sb-button sb-button-primary" disabled title="Available after community API integration">Create a post <span>+</span></button>}/>
      <div className="sb-community-layout">
        <div className="sb-community-feed">{communityPosts.map((post) => <article className="sb-panel sb-post-card" key={post.slug}><div className="sb-post-author"><span className={`sb-avatar tint-${post.tint}`}>{post.initials}</span><div><strong>{post.author}</strong><small>{post.time}</small></div><span className="sb-post-category">{post.category}</span></div><Link className="sb-post-title" to={`/community/${post.slug}`}>{post.title}</Link><p>{post.body}</p><div className="sb-post-foot"><span><AppIcon name="users" size={15}/>{post.replies} replies</span><span>♡ {post.likes} helpful</span><Link to={`/community/${post.slug}`}>Join discussion <AppIcon name="arrow" size={14}/></Link></div></article>)}</div>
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
      <section className="sb-section-block"><SectionHeading title="Discussion replies"/><EmptyState title="Replies will appear here" description="Community responses will be available when the discussion API is connected."/></section>
      <form className="sb-panel sb-reply-form" onSubmit={submitReply}><label htmlFor="reply">Add a thoughtful reply</label><textarea id="reply" value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Share an idea or ask a follow-up..." rows="4"/><div><button className="sb-button sb-button-primary" type="submit" disabled={!reply.trim()}>Submit preview reply</button>{message && <small className="sb-form-message">{message}</small>}</div></form>
    </>
  )
}

export function NotificationsPage() {
  const [readAll, setReadAll] = useState(false)
  const items = [
    {title: 'Your learning workspace is ready', body: 'Explore career paths, projects, and course previews.', time: 'Just now', icon: 'spark'},
    {title: 'A new discussion is waiting', body: 'Learners are sharing project feedback in the community.', time: 'Earlier', icon: 'users'},
    {title: 'Keep your next step small', body: 'Choose one roadmap step and give yourself time to practice.', time: 'Earlier', icon: 'map'},
  ]
  return (
    <>
      <PreviewNotice>These notifications are UI examples, not account events.</PreviewNotice>
      <PageHeading eyebrow="UPDATES" title="Notifications" description="Stay up to date with learning activity and community conversations." action={<button type="button" className="sb-button sb-button-secondary" onClick={() => setReadAll(true)}>{readAll ? 'All caught up' : 'Mark all as read'}</button>}/>
      <div className="sb-notification-list">{items.map((item, index) => <article className={`sb-panel sb-notification${readAll ? ' is-read' : ''}`} key={item.title}><span className="sb-notification-icon"><AppIcon name={item.icon}/></span><div><h3>{item.title}</h3><p>{item.body}</p><small>{item.time}</small></div>{!readAll && index === 0 && <span className="sb-unread-dot" aria-label="Unread"/>}</article>)}</div>
    </>
  )
}

export function ProfilePage({settings = false}) {
  const [saved, setSaved] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const submit = (event) => {
    event.preventDefault()
    setSaved(true)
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
        <div className="sb-form-actions"><button className="sb-button sb-button-primary" type="submit">Preview save</button>{saved && <span className="sb-form-message">Preview only: no account data was saved.</span>}</div>
      </form>
    </>
  )
}

const adminRecords = {
  Overview: {description: 'An at-a-glance view of content and platform activity.', columns: ['Area', 'Preview status', 'Next step'], rows: [['Users', 'Not connected', 'Connect user API'], ['Courses', 'Needs verification', 'Add verified listings'], ['Career paths', 'Preview content', 'Review learning tracks'], ['Reports', 'Not connected', 'Define reporting API']]},
  Users: {description: 'Review account roles and account status when an admin API is available.', columns: ['User', 'Role', 'Status'], rows: [['Preview learner', 'Student', 'Sample'], ['Admin preview', 'Admin', 'Sample']]},
  Courses: {description: 'Manage course listings and their verification details.', columns: ['Course', 'Provider status', 'Availability'], rows: [['Web Development Foundations', 'Unverified', 'Review required'], ['JavaScript Core Concepts', 'Unverified', 'Review required']]},
  'Career paths': {description: 'Review learning paths before publishing them to students.', columns: ['Career path', 'Category', 'Status'], rows: careerPaths.slice(0, 4).map((path) => [path.title, path.category, 'Draft preview'])},
  Roadmaps: {description: 'Organize learning steps and connect them to career paths.', columns: ['Roadmap', 'Steps', 'Status'], rows: [['Full-Stack Developer roadmap', String(roadmapSteps.length), 'Draft preview'], ['Frontend Developer roadmap', 'Not configured', 'Draft preview']]},
  Projects: {description: 'Curate practical projects and the skills they reinforce.', columns: ['Project', 'Level', 'Status'], rows: projects.map((project) => [project.title, project.level, 'Draft preview'])},
  Reports: {description: 'Reporting views will use aggregated data from the backend.', columns: ['Report', 'Availability', 'Notes'], rows: [['Learner progress', 'Not connected', 'Requires API'], ['Course engagement', 'Not connected', 'Requires API']]},
}

export function AdminPage({section}) {
  const record = adminRecords[section] || adminRecords.Overview
  return (
    <>
      <PreviewNotice>Admin workspace preview. These screens do not manage real accounts or content. Backend role checks and admin APIs are required before launch.</PreviewNotice>
      <PageHeading eyebrow="ADMIN WORKSPACE" title={section} description={record.description} action={<button className="sb-button sb-button-disabled" type="button" disabled title="Management actions are not connected">Create new <span>+</span></button>}/>
      {section === 'Overview' && <div className="sb-card-grid sb-card-grid-3 sb-admin-metrics">{['Users', 'Published content', 'Reports'].map((item) => <article className="sb-stat-card" key={item}><span className="sb-stat-icon tint-blue"><AppIcon name="chart"/></span><span className="sb-stat-label">{item}</span><strong>Preview</strong><small>Waiting for backend data</small></article>)}</div>}
      <section className="sb-panel sb-admin-table-panel"><div className="sb-table-heading"><div><span className="sb-card-category">CONTENT OVERVIEW</span><h2>{section} records</h2></div><span className="sb-status-pill">Read-only preview</span></div><div className="sb-table-scroll"><table className="sb-table"><thead><tr>{record.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{record.rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={`${row[0]}-${index}`}>{index === row.length - 1 ? <span className="sb-table-status">{cell}</span> : cell}</td>)}</tr>)}</tbody></table></div></section>
    </>
  )
}

export function AuthPage({mode}) {
  const navigate = useNavigate()
  const isRegister = mode === 'register'
  const isRecovery = mode === 'recovery'
  const title = isRecovery ? 'Reset your password' : isRegister ? 'Create your account' : 'Welcome back'
  const [notice, setNotice] = useState('')
  const submit = (event) => {
    event.preventDefault()
    setNotice('Authentication is not connected yet. No account request was sent.')
  }
  return (
    <main className="sb-auth-page">
      <Link className="sb-brand sb-auth-brand" to="/"><span className="sb-brand-mark">S</span><span>SkillBridge</span></Link>
      <section className="sb-auth-card">
        <Link className="sb-auth-back" to="/">← Back to SkillBridge</Link>
        <p className="sb-eyebrow">LEARN. BUILD. GROW.</p>
        <h1>{title}</h1>
        <p className="sb-auth-intro">{isRecovery ? 'Enter your email and we’ll show you where password recovery will connect.' : isRegister ? 'Create a space for your learning journey.' : 'Sign in to continue your learning journey.'}</p>
        <form className="sb-auth-form" onSubmit={submit}>
          {isRegister && <label>Full name<input autoComplete="name" required placeholder="Your name"/></label>}
          <label>Email address<input type="email" autoComplete="email" required placeholder="you@example.com"/></label>
          {!isRecovery && <label>Password<input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength="8" placeholder="At least 8 characters"/></label>}
          {!isRecovery && !isRegister && <div className="sb-auth-inline"><label className="sb-checkbox-label"><input type="checkbox"/> Remember me</label><Link to="/forgot-password">Forgot password?</Link></div>}
          <button className="sb-button sb-button-primary sb-button-full" type="submit">{isRecovery ? 'Continue' : isRegister ? 'Create account' : 'Sign in'} <AppIcon name="arrow" size={16}/></button>
          {notice && <p className="sb-form-message">{notice}</p>}
        </form>
        <div className="sb-auth-switch">{isRecovery ? <button type="button" onClick={() => navigate('/sign-in')}>Return to sign in</button> : isRegister ? <span>Already have an account? <Link to="/sign-in">Sign in</Link></span> : <span>New to SkillBridge? <Link to="/register">Create an account</Link></span>}</div>
        <PreviewNotice>Authentication UI preview · no credentials are sent</PreviewNotice>
      </section>
      <p className="sb-auth-foot">Build skills with a clear next step.</p>
    </main>
  )
}

export function NotFoundPage({inline = false}) {
  return (
    <div className={inline ? 'sb-not-found sb-not-found-inline' : 'sb-not-found'}>
      <span className="sb-not-found-code">404</span><h1>This page isn’t here</h1><p>The page may have moved, or the link may be incorrect.</p><Link className="sb-button sb-button-primary" to="/dashboard">Back to workspace <AppIcon name="arrow" size={15}/></Link>
    </div>
  )
}
