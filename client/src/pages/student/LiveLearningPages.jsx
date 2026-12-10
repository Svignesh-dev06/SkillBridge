import {useEffect, useMemo, useState} from 'react'
import {Link, useLocation, useNavigate, useParams} from 'react-router-dom'
import {AppIcon} from '../../components/WorkspaceLayout'
import {EmptyState, PageHeading, SectionHeading} from '../../components/ui/WorkspaceUI'
import {useAuth} from '../../hooks/useAuth'
import {useApiQuery} from '../../hooks/useApiQuery'
import {api, getApiErrorMessage, learningApi} from '../../lib/api'
import {learningPathCatalog, toPreviewCourse} from '../../data/learningPathCatalog'

function PageFeedback({loading, error, retry}) {
  if (loading) {
    return <div className="sb-page-state" role="status" aria-live="polite"><span className="sb-loading-mark" aria-hidden="true"/>Loading published SkillBridge data…</div>
  }
  if (error) {
    return <div className="sb-page-state sb-page-state-error" role="alert"><p>{error}</p><button className="sb-button sb-button-secondary" type="button" onClick={retry}>Try again</button></div>
  }
  return null
}

function useDebouncedValue(value, delay = 250) {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay)
    return () => window.clearTimeout(timer)
  }, [delay, value])
  return debouncedValue
}

function difficultyLabel(value) {
  if (!value) return 'Difficulty not specified'
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function coursePrice(course) {
  if (!course.lastVerifiedAt || !['free', 'paid'].includes(course.priceType)) return 'Price not verified'
  if (course.priceType === 'free') return 'Free · verified'
  if (course.price == null) return 'Price not verified'
  if (!course.currency) return `${course.price} · currency not specified`
  try {
    return new Intl.NumberFormat(undefined, {style: 'currency', currency: course.currency}).format(course.price)
  } catch {
    return `${course.price} ${course.currency}`
  }
}

function availabilityLabel(value, lastVerifiedAt) {
  if (!lastVerifiedAt || !['available', 'unavailable'].includes(value)) return 'Availability unverified'
  if (value === 'available') return 'Available'
  return 'Unavailable'
}

function Pagination({pagination, onPageChange}) {
  if (!pagination || pagination.totalPages < 2) return null
  return (
    <nav className="sb-pagination" aria-label="Catalog pages">
      <button className="sb-button sb-button-secondary" type="button" disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)}>Previous</button>
      <span>Page {pagination.page} of {pagination.totalPages}</span>
      <button className="sb-button sb-button-secondary" type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => onPageChange(pagination.page + 1)}>Next</button>
    </nav>
  )
}

function BookmarkButton({itemType, item}) {
  const {user} = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const query = useApiQuery('/bookmarks', {itemType, item: item?._id, limit: 1}, Boolean(user && item?._id))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const bookmark = (query.data?.bookmarks || []).find((saved) => String(saved.item?._id || saved.item) === String(item?._id))
  const toggle = async () => {
    if (!user) {
      navigate('/sign-in', {state: {from: location}})
      return
    }
    if (user.role !== 'student' || !item?._id) return
    setBusy(true)
    setError('')
    try {
      if (bookmark) await api.delete(`/bookmarks/${bookmark._id}`)
      else await api.post('/bookmarks', {itemType, item: item._id})
      query.retry()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }
  return <span className="sb-bookmark-action"><button className="sb-button sb-button-secondary" type="button" disabled={busy || query.loading || Boolean(query.error) || Boolean(user && user.role !== 'student')} onClick={toggle}>{busy ? 'Saving…' : bookmark ? 'Remove bookmark' : user ? 'Save bookmark' : 'Sign in to save'}</button>{error && <small role="alert">{error}</small>}</span>
}

function CatalogCard({resource, item}) {
  const title = item.title
  const description = item.shortDescription || item.description
  const category = item.category || item.careerPath?.title
  const link = `/${resource}/${item.slug}`
  const skills = item.skills || item.technologies || []

  if (resource === 'courses') {
    return (
      <article className="sb-card sb-course-card sb-live-card">
        {item.image && <div className="sb-catalog-art-wrap"><img className="sb-catalog-art" src={item.image} onError={(event) => {event.currentTarget.src = item.imageFallback}} alt={`${title} course photo`} loading="lazy"/>{item.imageCreditUrl && <a className="sb-image-credit" href={item.imageCreditUrl} target="_blank" rel="noreferrer">Photo: {item.imageCredit} / Unsplash</a>}</div>}
        <div className="sb-course-top">
          <span className="sb-provider-mark"><AppIcon name="book" size={19}/></span>
          <span className={`sb-status-pill${item.availabilityStatus === 'available' && item.lastVerifiedAt ? ' is-available' : ''}`}>{item.isLocalPreview ? 'Curriculum preview' : availabilityLabel(item.availabilityStatus, item.lastVerifiedAt)}</span>
        </div>
        <span className="sb-card-category">{item.provider} · {difficultyLabel(item.difficulty)}</span>
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="sb-tag-row">{skills.slice(0, 3).map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div>
        <div className="sb-course-meta"><span>{item.duration || 'Duration not provided'}</span><span>{item.isLocalPreview ? 'SkillBridge path' : coursePrice(item)}</span></div>
        <Link to={link} className="sb-text-link">View course details <AppIcon name="arrow" size={15}/></Link>
      </article>
    )
  }

  const icon = resource === 'careers' ? item.icon || 'compass' : resource === 'roadmaps' ? 'map' : 'layers'
  return (
    <article className={`sb-card ${resource === 'projects' ? 'sb-project-card' : 'sb-path-card'} sb-live-card`}>
      {item.image && <div className="sb-catalog-art-wrap"><img className="sb-catalog-art" src={item.image} onError={(event) => {event.currentTarget.src = item.imageFallback}} alt={`${title} learning path photo`} loading="lazy"/>{item.imageCreditUrl && <a className="sb-image-credit" href={item.imageCreditUrl} target="_blank" rel="noreferrer">Photo: {item.imageCredit} / Unsplash</a>}</div>}
      <div className={resource === 'projects' ? 'sb-project-art' : `sb-card-icon tint-${item.tint || 'blue'}`} aria-hidden="true">
        <AppIcon name={icon} size={resource === 'projects' ? 26 : 20}/>
      </div>
      <div className={resource === 'projects' ? 'sb-project-content' : ''}>
        <span className="sb-card-category">{category || resource.slice(0, -1)} · {difficultyLabel(item.difficulty)}</span>
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="sb-tag-row">{skills.slice(0, 3).map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div>
        <div className="sb-card-foot"><span>{item.estimatedDuration || item.duration || 'Self-paced'}</span><Link to={link} aria-label={`View ${title}`}><AppIcon name="arrow"/></Link></div>
      </div>
    </article>
  )
}

function ResourceLibraryPage({resource, title, eyebrow, description}) {
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [priceType, setPriceType] = useState('')
  const [availabilityStatus, setAvailabilityStatus] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search)
  const params = useMemo(() => ({
    page,
    limit: 12,
    search: debouncedSearch.trim() || undefined,
    difficulty: difficulty || undefined,
    priceType: resource === 'courses' ? priceType || undefined : undefined,
    availabilityStatus: resource === 'courses' ? availabilityStatus || undefined : undefined,
    sort,
  }), [availabilityStatus, debouncedSearch, difficulty, page, priceType, resource, sort])
  const {data, loading, error, retry} = useApiQuery(`/${resource}`, params)
  const items = data?.items || []
  const hasPathPreviews = (resource === 'careers' || resource === 'courses') && !loading && items.length === 0
  const previewItems = resource === 'courses' ? learningPathCatalog.map(toPreviewCourse) : learningPathCatalog
  const visibleItems = hasPathPreviews
    ? previewItems.filter((item) => {
      const searchValue = debouncedSearch.trim().toLowerCase()
      const matchesSearch = !searchValue || [item.title, item.category, item.description, ...(item.skills || [])].join(' ').toLowerCase().includes(searchValue)
      const matchesDifficulty = !difficulty || item.difficulty === difficulty
      const matchesPrice = resource !== 'courses' || !priceType || priceType === 'unverified'
      const matchesAvailability = resource !== 'courses' || !availabilityStatus || availabilityStatus === 'unknown'
      return matchesSearch && matchesDifficulty && matchesPrice && matchesAvailability
    }).sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) : sort === 'oldest' ? b.slug.localeCompare(a.slug) : 0)
    : items
  const total = hasPathPreviews ? visibleItems.length : data?.pagination?.total ?? items.length

  const updateFilter = (setter) => (event) => {
    setter(event.target.value)
    setPage(1)
  }

  return (
    <>
      <PageHeading eyebrow={eyebrow} title={title} description={description}/>
      {resource === 'courses' && <section className="sb-course-library-hero">
        <div className="sb-course-library-mark"><AppIcon name="book" size={26}/></div>
        <div className="sb-course-library-copy">
          <span className="sb-card-category">YOUR NEXT LEARNING STEP</span>
          <h2>Choose a course. Build a skill.</h2>
          <p>Compare the provider, difficulty, and in-platform lessons before you enroll. Your completed lessons stay connected to your learning progress.</p>
          <Link className="sb-button sb-button-secondary" to="/my-courses">View my courses <AppIcon name="arrow" size={15}/></Link>
        </div>
        <ol className="sb-course-library-steps">
          <li><span>01</span><strong>Explore</strong><small>Find a course for your goal</small></li>
          <li><span>02</span><strong>Review</strong><small>Check lessons and details</small></li>
          <li><span>03</span><strong>Track</strong><small>Save progress as you learn</small></li>
        </ol>
      </section>}
      <div className="sb-library-toolbar">
        <label className="sb-search sb-library-search">
          <span className="sb-search-icon"><AppIcon name="compass" size={17}/></span>
          <span className="sb-visually-hidden">Search {title.toLowerCase()}</span>
          <input value={search} onChange={(event) => {setSearch(event.target.value); setPage(1)}} placeholder={`Search ${resource} or skills`} type="search"/>
          {search && <button type="button" onClick={() => {setSearch(''); setPage(1)}} aria-label="Clear search">×</button>}
        </label>
        <label className="sb-filter-control"><span>Difficulty</span><select value={difficulty} onChange={updateFilter(setDifficulty)}><option value="">All levels</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
        {resource === 'courses' && <>
          <label className="sb-filter-control"><span>Price</span><select value={priceType} onChange={updateFilter(setPriceType)}><option value="">All price details</option><option value="free">Free</option><option value="paid">Paid</option><option value="unverified">Unverified</option></select></label>
          <label className="sb-filter-control"><span>Availability</span><select value={availabilityStatus} onChange={updateFilter(setAvailabilityStatus)}><option value="">All availability</option><option value="available">Available status</option><option value="unavailable">Unavailable status</option><option value="unknown">Unverified</option></select></label>
        </>}
        <label className="sb-filter-control"><span>Sort by</span><select value={sort} onChange={updateFilter(setSort)}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="title">Title</option></select></label>
      </div>
      {!loading && <p className="sb-result-count" aria-live="polite">{hasPathPreviews ? `${total} learning path previews` : `${total} published ${resource}`}</p>}
      <PageFeedback loading={loading} error={hasPathPreviews ? null : error} retry={retry}/>
      {hasPathPreviews && <p className="sb-catalog-preview-note" role="status">Explore these learning path previews without signing in. A published administrator course is required for account enrollment and saved course progress.</p>}
      {!loading && (!error || hasPathPreviews) && (visibleItems.length
        ? <>
          <div className={`sb-card-grid ${resource === 'courses' || resource === 'projects' ? 'sb-card-grid-2' : 'sb-card-grid-3'}`}>
            {visibleItems.map((item) => <CatalogCard key={item._id || item.slug} resource={resource} item={item}/>)}
          </div>
          <Pagination pagination={data?.pagination} onPageChange={setPage}/>
        </>
        : <EmptyState title={hasPathPreviews ? 'No paths match those filters' : `No published ${resource} found`} description={hasPathPreviews ? 'Clear a filter or try another search term to see the available learning paths.' : 'Try a different search or filter, or check back when more learning resources are published.'}/>)}
    </>
  )
}

export function CareerExplorerPage() {
  return <ResourceLibraryPage resource="careers" eyebrow="CAREER EXPLORER" title="Find a path that fits you" description="Explore published career paths, the skills they cover, and related learning resources."/>
}

export function RoadmapsPage() {
  return <ResourceLibraryPage resource="roadmaps" eyebrow="ROADMAP LIBRARY" title="Choose your next learning step" description="Browse published roadmaps and review their required stages before starting."/>
}

export function CoursesPage() {
  return <ResourceLibraryPage resource="courses" eyebrow="COURSE LIBRARY" title="Learn from curated resources" description="Compare published courses and verify their provider details, price, availability, and in-platform lessons."/>
}

export function ProjectsPage() {
  return <ResourceLibraryPage resource="projects" eyebrow="PROJECT HUB" title="Make your learning tangible" description="Browse published projects, review their requirements, and explore expected learning outcomes."/>
}

function DetailFeedback({loading, error, retry}) {
  if (loading || error) return <PageFeedback loading={loading} error={error} retry={retry}/>
  return null
}

function CoursePriceDetails({course}) {
  if (!course.lastVerifiedAt || !['free', 'paid'].includes(course.priceType)) return <span>Not verified</span>
  if (course.priceType === 'free') return <span>Free · verified</span>
  return <span>{coursePrice(course)} · verified {new Date(course.lastVerifiedAt).toLocaleDateString()}</span>
}

function ResourceLinks({resources}) {
  if (!resources?.length) return <p className="sb-detail-body">No external resources are listed for this stage.</p>
  return (
    <ul className="sb-resource-list">
      {resources.map((resource, index) => <li key={`${resource.url}-${index}`}><a href={resource.url} target="_blank" rel="noreferrer">{resource.title} <span>· {resource.type}</span></a></li>)}
    </ul>
  )
}

export function CareerDetailPage() {
  const {slug} = useParams()
  const {data, error, loading, retry} = useApiQuery(`/careers/${slug}`)
  const publishedCareer = data?.item
  const previewCareer = learningPathCatalog.find((path) => path.slug === slug)
  const career = publishedCareer || previewCareer
  const isBuiltInPreview = !publishedCareer && Boolean(previewCareer)
  const roadmapsQuery = useApiQuery('/roadmaps', {careerPath: publishedCareer?._id, limit: 6}, Boolean(publishedCareer))
  const roadmaps = roadmapsQuery.data?.items || []

  return (
    <>
      <div className="sb-breadcrumb"><Link to="/careers">Career explorer</Link><span>/</span><span>{career?.title || 'Career path'}</span></div>
      <DetailFeedback loading={!isBuiltInPreview && loading} error={!isBuiltInPreview && error} retry={retry}/>
      {(isBuiltInPreview || (!loading && !error)) && career && <>
        <section className="sb-detail-hero">
          {career.image && <><img className="sb-path-detail-image" src={career.image} onError={(event) => {event.currentTarget.src = career.imageFallback}} alt={`${career.title} learning path photo`}/>{career.imageCreditUrl && <a className="sb-detail-image-credit" href={career.imageCreditUrl} target="_blank" rel="noreferrer">Photo by {career.imageCredit} on Unsplash</a>}</>}
          <div className="sb-card-icon sb-card-icon-large tint-blue"><AppIcon name={career.icon || 'compass'} size={24}/></div>
          <span className="sb-card-category">{isBuiltInPreview ? 'SkillBridge starter path preview' : career.category || 'Published career path'}</span>
          <h1>{career.title}</h1>
          <p>{career.description}</p>
          {isBuiltInPreview && <p className="sb-catalog-preview-note">Browse this curriculum without signing in. Dashboard access and saved course progress require a student account and a course published by an administrator.</p>}
          <div className="sb-detail-actions">{isBuiltInPreview ? <><Link className="sb-button sb-button-primary" to={`/courses/${career.slug}`}>View course curriculum <AppIcon name="arrow" size={16}/></Link><Link className="sb-button sb-button-secondary" to="/register">Create student account</Link></> : <><Link className="sb-button sb-button-primary" to="/roadmaps">Explore roadmaps <AppIcon name="arrow" size={16}/></Link><Link className="sb-button sb-button-secondary" to="/courses">Browse courses</Link><BookmarkButton itemType="career" item={career}/></>}</div>
        </section>
        <div className="sb-detail-columns">
          <section className="sb-panel"><SectionHeading title="Skills to explore"/>{career.skills?.length ? <div className="sb-tag-row sb-tag-row-large">{career.skills.map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div> : <p className="sb-detail-body">No skills have been listed for this career path yet.</p>}</section>
          <aside className="sb-panel sb-path-summary"><span className="sb-card-category">PATH OVERVIEW</span><h2>Learning outcomes</h2>{career.learningOutcomes?.length ? <ul className="sb-outcome-list">{career.learningOutcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul> : <p className="sb-detail-body">Learning outcomes have not been added yet.</p>}<div className="sb-summary-line"><span>Estimated duration</span><strong>{career.estimatedDuration || 'Not specified'}</strong></div></aside>
        </div>
        {isBuiltInPreview
          ? <><section className="sb-section-block"><SectionHeading title="Learning sequence"/><div className="sb-path-module-grid">{career.modules.map((module, index) => <article className="sb-panel sb-path-module" key={module.title}><span className="sb-path-module-number">STEP {String(index + 1).padStart(2, '0')}</span><h2>{module.title}</h2><p>{module.description}</p><ul>{module.lessons.map((lesson) => <li key={lesson.title}><span>{lesson.title}</span><small>{lesson.duration}</small></li>)}</ul></article>)}</div></section><section className="sb-panel sb-path-project"><span className="sb-card-category">PORTFOLIO PROJECT</span><h2>Put the path into practice</h2><p>{career.projectBrief}</p><Link className="sb-button sb-button-secondary" to="/courses">Browse all learning paths <AppIcon name="arrow" size={15}/></Link></section></>
          : <section className="sb-section-block"><SectionHeading title="Related published roadmaps"/><PageFeedback loading={roadmapsQuery.loading} error={roadmapsQuery.error} retry={roadmapsQuery.retry}/>{!roadmapsQuery.loading && !roadmapsQuery.error && (roadmaps.length ? <div className="sb-card-grid sb-card-grid-2">{roadmaps.map((roadmap) => <CatalogCard key={roadmap._id} resource="roadmaps" item={roadmap}/>)}</div> : <EmptyState title="No roadmaps published yet" description="There are no published roadmaps linked to this career path yet."/>)}</section>}
      </>}
    </>
  )
}

export function ProjectDetailPage() {
  const {slug} = useParams()
  const {data, error, loading, retry} = useApiQuery(`/projects/${slug}`)
  const project = data?.item
  return (
    <>
      <div className="sb-breadcrumb"><Link to="/projects">Project hub</Link><span>/</span><span>{project?.title || 'Project'}</span></div>
      <DetailFeedback loading={loading} error={error} retry={retry}/>
      {!loading && !error && project && <>
        <section className="sb-detail-hero">
          <div className="sb-project-art sb-project-art-large"><AppIcon name="layers" size={34}/></div>
          <span className="sb-card-category">{difficultyLabel(project.difficulty)} · Published project</span>
          <h1>{project.title}</h1><p>{project.description}</p>
          <div className="sb-detail-actions">{project.demoUrl && <a className="sb-button sb-button-primary" href={project.demoUrl} target="_blank" rel="noreferrer">Open project demo <AppIcon name="arrow" size={16}/></a>}{project.githubUrl && <a className="sb-button sb-button-secondary" href={project.githubUrl} target="_blank" rel="noreferrer">View source</a>}<BookmarkButton itemType="project" item={project}/></div>
        </section>
        <div className="sb-detail-columns">
          <section className="sb-panel"><SectionHeading title="Problem statement"/><p className="sb-detail-body">{project.problemStatement || project.shortDescription}</p>{project.features?.length > 0 && <div className="sb-project-detail-section"><h2>Features to build</h2><ul className="sb-outcome-list">{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>}</section>
          <aside className="sb-panel"><span className="sb-card-category">EXPECTED OUTCOMES</span><h2>What you’ll practice</h2>{project.learningOutcomes?.length ? <ul className="sb-outcome-list">{project.learningOutcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul> : <p className="sb-detail-body">No learning outcomes have been listed yet.</p>}<div className="sb-tag-row sb-tag-row-large">{(project.skills || []).map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div></aside>
        </div>
      </>}
    </>
  )
}

export function CourseDetailPage() {
  const {slug} = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const {user, loading: authLoading} = useAuth()
  const {data, error, loading, retry} = useApiQuery(`/courses/${slug}`)
  const previewPath = learningPathCatalog.find((path) => path.slug === slug)
  const isLocalPreview = !data?.item && Boolean(previewPath)
  const course = data?.item || (previewPath ? toPreviewCourse(previewPath) : undefined)
  const enrollmentQuery = useApiQuery('/enrollments', {
    itemType: 'course',
    item: course?._id,
    limit: 50,
  }, Boolean(course?._id && user && !authLoading))
  const [createdEnrollment, setCreatedEnrollment] = useState(null)
  const [enrolling, setEnrolling] = useState(false)
  const [enrollmentError, setEnrollmentError] = useState('')
  const [enrollmentSuccess, setEnrollmentSuccess] = useState('')
  const enrolledItems = enrollmentQuery.data?.enrollments || []
  const enrollment = createdEnrollment || enrolledItems.find((item) => item.status !== 'dropped') || null

  const startEnrollment = async () => {
    if (!user) {
      navigate('/sign-in', {state: {from: location}, replace: false})
      return
    }
    setEnrolling(true)
    setEnrollmentError('')
    setEnrollmentSuccess('')
    try {
      const newEnrollment = await learningApi.enroll('course', course._id)
      setCreatedEnrollment(newEnrollment)
      setEnrollmentSuccess('Course added to My Courses.')
      enrollmentQuery.retry()
    } catch (requestError) {
      setEnrollmentError(getApiErrorMessage(requestError))
    } finally {
      setEnrolling(false)
    }
  }

  return (
    <>
      <div className="sb-breadcrumb"><Link to="/courses">Course library</Link><span>/</span><span>{course?.title || 'Course'}</span></div>
      <DetailFeedback loading={!isLocalPreview && loading} error={!isLocalPreview && error} retry={retry}/>
      {(isLocalPreview || (!loading && !error)) && course && <>
        <section className="sb-detail-hero sb-course-detail">
          {course.image && <><img className="sb-path-detail-image" src={course.image} onError={(event) => {event.currentTarget.src = course.imageFallback}} alt={`${course.title} curriculum photo`}/>{course.imageCreditUrl && <a className="sb-detail-image-credit" href={course.imageCreditUrl} target="_blank" rel="noreferrer">Photo by {course.imageCredit} on Unsplash</a>}</>}
          <span className="sb-provider-mark sb-provider-mark-large"><AppIcon name="book" size={24}/></span>
          <span className="sb-card-category">{isLocalPreview ? 'SkillBridge starter curriculum preview' : `${course.provider} · ${difficultyLabel(course.difficulty)}`}</span>
          <h1>{course.title}</h1><p>{course.shortDescription}</p>
          <div className="sb-detail-actions">
            {!isLocalPreview && <BookmarkButton itemType="course" item={course}/>}
            {isLocalPreview
              ? user ? <Link className="sb-button sb-button-primary" to="/dashboard">Open student dashboard <AppIcon name="arrow" size={16}/></Link> : <Link className="sb-button sb-button-primary" to="/register">Create student account <AppIcon name="arrow" size={16}/></Link>
              : enrollment
              ? <Link className="sb-button sb-button-primary" to={`/courses/${course.slug}/learn`}>{enrollment.status === 'completed' ? 'Review course' : 'Continue learning'} <AppIcon name="arrow" size={16}/></Link>
              : <button className="sb-button sb-button-primary" type="button" disabled={authLoading || enrollmentQuery.loading || enrolling || (course.availabilityStatus === 'unavailable' && Boolean(course.lastVerifiedAt)) || Boolean(enrollmentQuery.error) || Boolean(user && user.role !== 'student')} onClick={startEnrollment}>{authLoading ? 'Checking account…' : enrollmentQuery.loading ? 'Checking enrollment…' : enrolling ? 'Adding course…' : user?.role && user.role !== 'student' ? 'Student account required' : user ? 'Enroll in this course' : 'Sign in to enroll'} <AppIcon name="arrow" size={16}/></button>}
            {!isLocalPreview && course.courseUrl && <a className="sb-button sb-button-secondary" href={course.courseUrl} target="_blank" rel="noreferrer">Open on {course.provider} <AppIcon name="arrow" size={15}/></a>}
          </div>
          {isLocalPreview && <p className="sb-catalog-preview-note">This page shows the full starter curriculum. Enrollment and saved lesson progress become available when an administrator publishes it as a live course.</p>}
          {!isLocalPreview && course.courseUrl && <p className="sb-external-course-note">External provider content is not verified by SkillBridge. Only the in-platform lessons below count toward SkillBridge progress.</p>}
          {!isLocalPreview && enrollment && <p className="sb-form-message" role="status">{enrollment.status === 'completed' ? 'All required in-platform lessons are complete.' : `${enrollment.progressPercentage || 0}% of required in-platform lessons complete.`}</p>}
          {enrollmentError && <p className="sb-form-message is-error" role="alert">{enrollmentError}</p>}
          {enrollmentSuccess && <p className="sb-form-message" role="status">{enrollmentSuccess}</p>}
          {enrollmentQuery.error && <p className="sb-form-message is-error" role="alert">{enrollmentQuery.error}</p>}
        </section>
        <section className="sb-panel sb-course-facts">
          <SectionHeading title="Course information"/>
          <div className="sb-fact-grid">
            <div><span>Provider</span><strong>{course.provider}</strong></div>
            <div><span>Price</span><strong>{isLocalPreview ? 'Not applicable to curriculum preview' : <CoursePriceDetails course={course}/>}</strong></div>
            <div><span>Availability</span><strong>{isLocalPreview ? 'Learning path preview' : availabilityLabel(course.availabilityStatus, course.lastVerifiedAt)}</strong></div>
            <div><span>Estimated duration</span><strong>{course.duration || 'Not specified'}</strong></div>
            <div><span>Language</span><strong>{course.language || 'Not specified'}</strong></div>
            <div><span>Certificate</span><strong>{isLocalPreview ? 'Not specified' : course.hasCertificate == null || !course.lastVerifiedAt ? 'Not verified' : course.hasCertificate ? course.certificateCost == null ? 'Available' : `Available · ${course.certificateCost} ${course.currency || ''}` : 'Not offered'}</strong></div>
          </div>
          <p className="sb-course-verified-date">{isLocalPreview ? 'This is a SkillBridge curriculum outline, not an external provider course listing.' : course.lastVerifiedAt ? `Provider claims last verified ${new Date(course.lastVerifiedAt).toLocaleDateString()}.` : 'Provider, price, and certificate claims have not been verified.'}</p>
          <div className="sb-course-learning">
            <div><h2>Skills covered</h2>{course.skills?.length ? <div className="sb-tag-row">{course.skills.map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div> : <p className="sb-detail-body">Skills have not been listed.</p>}</div>
            <div><h2>Learning outcomes</h2>{course.learningOutcomes?.length ? <ul className="sb-outcome-list">{course.learningOutcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul> : <p className="sb-detail-body">No learning outcomes have been provided.</p>}</div>
          </div>
        </section>
        <section className="sb-section-block sb-curriculum">
          <SectionHeading title="In-platform curriculum"/>
          {course.modules?.length ? <div className="sb-curriculum-list">{course.modules.map((module, index) => (
            <details className={`sb-panel sb-curriculum-module${isLocalPreview ? ' sb-curriculum-preview' : ''}`} key={module._id || module.title} open={index === 0}>
              <summary><span><strong>{module.title}</strong><small>{module.lessons?.length || 0} required lessons</small></span><AppIcon name="arrow" size={18}/></summary>
              {module.description && <p>{module.description}</p>}
              <ol>{module.lessons?.map((lesson, lessonIndex) => <li key={lesson._id || lesson.title}><span>{lesson.title}</span><small>{lesson.duration || `Lesson ${lessonIndex + 1}`}</small>{isLocalPreview && <p>{lesson.content}</p>}</li>)}</ol>
            </details>
          ))}</div> : <EmptyState title="No in-platform lessons yet" description="This published course has no SkillBridge-hosted lessons. External provider activity is not counted as course completion."/>}
        </section>
      </>}
    </>
  )
}

export function CourseLearningPage() {
  const {slug} = useParams()
  const {data: courseData, error: courseError, loading: courseLoading, retry: retryCourse} = useApiQuery(`/courses/${slug}`)
  const course = courseData?.item
  const enrollmentQuery = useApiQuery('/enrollments', {itemType: 'course', item: course?._id, limit: 50}, Boolean(course))
  const enrollment = (enrollmentQuery.data?.enrollments || []).find((item) => item.status !== 'dropped')
  const progressQuery = useApiQuery(
    enrollment ? `/enrollments/${enrollment._id}/course-progress` : '/enrollments',
    {},
    Boolean(enrollment),
  )
  const [activeLessonId, setActiveLessonId] = useState('')
  const [savingLessonId, setSavingLessonId] = useState('')
  const [completionError, setCompletionError] = useState('')
  const [completionNotice, setCompletionNotice] = useState('')
  const lessons = useMemo(() => course?.modules?.flatMap((module) => module.lessons.map((lesson) => ({...lesson, moduleTitle: module.title}))) || [], [course])
  const completedLessonIds = progressQuery.data?.progress?.completedLessonIds || enrollment?.completedLessonIds || []
  const completedIdsKey = completedLessonIds.join(',')
  const completedIds = useMemo(() => new Set(completedIdsKey ? completedIdsKey.split(',') : []), [completedIdsKey])
  const selectedLesson = lessons.find((lesson) => String(lesson._id) === activeLessonId)
  const activeLesson = selectedLesson || lessons.find((lesson) => !completedIds.has(String(lesson._id))) || lessons[0] || null

  const markLessonComplete = async () => {
    if (!enrollment || !activeLesson) return
    setSavingLessonId(String(activeLesson._id))
    setCompletionError('')
    setCompletionNotice('')
    try {
      const result = await learningApi.completeLesson(enrollment._id, activeLesson._id)
      setCompletionNotice('Lesson completion saved to your account.')
      const completedAfterSave = new Set(result.progress.completedLessonIds)
      const currentIndex = lessons.findIndex((lesson) => String(lesson._id) === String(activeLesson._id))
      const nextLesson = lessons.slice(currentIndex + 1).find((lesson) => !completedAfterSave.has(String(lesson._id)))
        || lessons.find((lesson) => !completedAfterSave.has(String(lesson._id)))
      if (nextLesson) setActiveLessonId(String(nextLesson._id))
      progressQuery.retry()
      enrollmentQuery.retry()
    } catch (requestError) {
      setCompletionError(getApiErrorMessage(requestError))
    } finally {
      setSavingLessonId('')
    }
  }

  if (courseLoading || courseError) {
    return <><PageFeedback loading={courseLoading} error={courseError} retry={retryCourse}/></>
  }
  if (enrollmentQuery.loading) return <PageFeedback loading error=""/>
  if (enrollmentQuery.error) return <PageFeedback error={enrollmentQuery.error} retry={enrollmentQuery.retry}/>
  if (!course || !enrollment) {
    return <section className="sb-panel"><EmptyState title="Enroll to open this course" description="Course lessons are available to enrolled students. Visit the course details to review the provider information and enroll."/><Link className="sb-button sb-button-primary" to={`/courses/${slug}`}>View course details</Link></section>
  }

  const progress = progressQuery.data?.progress
  const progressPercent = progress?.progressPercentage ?? enrollment.progressPercentage ?? 0
  return (
    <>
      <div className="sb-breadcrumb"><Link to={`/courses/${slug}`}>{course.title}</Link><span>/</span><span>Learning</span></div>
      <PageHeading eyebrow="COURSE LEARNING" title={course.title} description={`Provider: ${course.provider}. Every in-platform lesson is required for SkillBridge course completion.`} action={<Link className="sb-button sb-button-secondary" to="/my-courses">My courses</Link>}/>
      <section className="sb-panel sb-learning-progress">
        <div><span className="sb-card-category">YOUR IN-PLATFORM PROGRESS</span><strong>{progressPercent}%</strong></div>
        <div className="sb-progress-track" role="progressbar" aria-label="Course progress" aria-valuenow={progressPercent} aria-valuemin="0" aria-valuemax="100"><span style={{width: `${progressPercent}%`}}/></div>
        <p>{progress?.completedCount ?? completedIds.size} of {progress?.totalLessons ?? lessons.length} required lessons complete</p>
      </section>
      {progressQuery.error && <PageFeedback error={progressQuery.error} retry={progressQuery.retry}/>}
      {(completionError || completionNotice) && <p className={`sb-form-message${completionError ? ' is-error' : ''}`} role={completionError ? 'alert' : 'status'}>{completionError || completionNotice}</p>}
      {!lessons.length
        ? <section className="sb-panel"><EmptyState title="No trackable lessons for this course" description="External course activity cannot be verified by SkillBridge, so no course completion state is shown."/>{course.courseUrl && <a className="sb-button sb-button-primary" href={course.courseUrl} target="_blank" rel="noreferrer">Continue with {course.provider} <AppIcon name="arrow" size={15}/></a>}</section>
        : <div className="sb-lesson-layout">
          <nav className="sb-panel sb-lesson-outline" aria-label="Course lessons">
            <SectionHeading title="Course lessons"/>
            {course.modules.map((module) => <section key={module._id || module.title}><h2>{module.title}</h2><ol>{module.lessons.map((lesson) => {
              const isComplete = completedIds.has(String(lesson._id))
              const isCurrent = String(lesson._id) === activeLessonId
              return <li key={lesson._id}><button type="button" className={`sb-lesson-link${isCurrent ? ' is-current' : ''}${isComplete ? ' is-complete' : ''}`} aria-current={isCurrent ? 'step' : undefined} onClick={() => setActiveLessonId(String(lesson._id))}><span aria-hidden="true">{isComplete ? '✓' : '○'}</span><span>{lesson.title}</span></button></li>
            })}</ol></section>)}
          </nav>
          <article className="sb-panel sb-lesson-content">
            {activeLesson ? <>
              <span className="sb-card-category">{activeLesson.moduleTitle}{activeLesson.duration ? ` · ${activeLesson.duration}` : ''}</span>
              <h2>{activeLesson.title}</h2>
              <div className="sb-lesson-body">{activeLesson.content}</div>
              {activeLesson.resourceUrl && <p className="sb-external-course-note">Supplementary material from outside SkillBridge. Opening it does not mark the lesson complete. <a href={activeLesson.resourceUrl} target="_blank" rel="noreferrer">Open resource</a></p>}
              <div className="sb-lesson-actions">
                <button className="sb-button sb-button-primary" type="button" disabled={completedIds.has(String(activeLesson._id)) || savingLessonId === String(activeLesson._id) || progressQuery.loading || Boolean(progressQuery.error)} onClick={markLessonComplete}>{completedIds.has(String(activeLesson._id)) ? 'Lesson completed' : savingLessonId ? 'Saving…' : 'Mark lesson complete'} <AppIcon name="arrow" size={15}/></button>
                {progress?.status === 'completed' && <span className="sb-status-pill is-complete">Course complete</span>}
              </div>
            </> : <EmptyState title="Select a lesson" description="Choose a lesson from the course outline to begin."/>}
          </article>
        </div>}
    </>
  )
}

export function MyCoursesPage() {
  const {data, loading, error, retry} = useApiQuery('/enrollments', {itemType: 'course', limit: 50})
  const enrollments = (data?.enrollments || []).filter((enrollment) => enrollment.item)
  return (
    <>
      <PageHeading eyebrow="MY LEARNING" title="My courses" description="Return to an enrolled course and continue from your next required in-platform lesson." action={<Link className="sb-button sb-button-primary" to="/courses">Browse courses <AppIcon name="arrow" size={15}/></Link>}/>
      <PageFeedback loading={loading} error={error} retry={retry}/>
      {!loading && !error && (enrollments.length ? <div className="sb-learning-list">
        {enrollments.map((enrollment) => {
          const course = enrollment.item
          const link = `/courses/${course.slug}${enrollment.status === 'dropped' ? '' : '/learn'}`
          return <article className="sb-panel sb-learning-row" key={enrollment._id}>
            <span className="sb-provider-mark"><AppIcon name="book"/></span>
            <div className="sb-learning-row-main"><span className="sb-card-category">{course.provider} · {difficultyLabel(course.difficulty)}</span><h2>{course.title}</h2><p>{course.shortDescription}</p><div className="sb-progress-track" role="progressbar" aria-label={`${course.title} progress`} aria-valuenow={enrollment.progressPercentage} aria-valuemin="0" aria-valuemax="100"><span style={{width: `${enrollment.progressPercentage}%`}}/></div><small>{enrollment.progressPercentage}% · {enrollment.status.replace('_', ' ')}</small></div>
            <Link className="sb-button sb-button-secondary" to={link}>{enrollment.status === 'completed' ? 'Review course' : enrollment.status === 'dropped' ? 'View course' : 'Resume course'} <AppIcon name="arrow" size={15}/></Link>
          </article>
        })}
      </div> : <EmptyState title="No enrolled courses yet" description="Browse published courses and enroll to keep your learning in one place."/>)}
    </>
  )
}

export function MyRoadmapsPage() {
  const {data, loading, error, retry} = useApiQuery('/enrollments', {itemType: 'roadmap', limit: 50})
  const enrollments = (data?.enrollments || []).filter((enrollment) => enrollment.item)
  return (
    <>
      <PageHeading eyebrow="MY LEARNING" title="My roadmaps" description="Continue a saved roadmap and track its required stages." action={<Link className="sb-button sb-button-primary" to="/roadmaps">Browse roadmaps <AppIcon name="arrow" size={15}/></Link>}/>
      <PageFeedback loading={loading} error={error} retry={retry}/>
      {!loading && !error && (enrollments.length ? <div className="sb-learning-list">{enrollments.map((enrollment) => {
        const roadmap = enrollment.item
        return <article className="sb-panel sb-learning-row" key={enrollment._id}>
          <span className="sb-card-icon tint-blue"><AppIcon name="map"/></span>
          <div className="sb-learning-row-main"><span className="sb-card-category">{difficultyLabel(roadmap.difficulty)} · {roadmap.estimatedDuration || 'Self-paced'}</span><h2>{roadmap.title}</h2><p>{roadmap.description}</p><div className="sb-progress-track" role="progressbar" aria-label={`${roadmap.title} progress`} aria-valuenow={enrollment.progressPercentage} aria-valuemin="0" aria-valuemax="100"><span style={{width: `${enrollment.progressPercentage}%`}}/></div><small>{enrollment.progressPercentage}% · {enrollment.status.replace('_', ' ')}</small></div>
          <Link className="sb-button sb-button-secondary" to={`/roadmaps/${roadmap.slug}`}>Continue roadmap <AppIcon name="arrow" size={15}/></Link>
        </article>
      })}</div> : <EmptyState title="No roadmaps started yet" description="Explore published roadmaps and complete their required stages to track your progress."/>)}
    </>
  )
}

export function RoadmapPage() {
  const {slug} = useParams()
  const {data, error, loading, retry} = useApiQuery(`/roadmaps/${slug}`)
  const roadmap = data?.item
  const progressQuery = useApiQuery('/progress', {roadmap: roadmap?._id, limit: 50}, Boolean(roadmap))
  const [savingStage, setSavingStage] = useState('')
  const [progressError, setProgressError] = useState('')
  const [progressNotice, setProgressNotice] = useState('')
  const stageProgress = progressQuery.data?.progress || []
  const completedStages = new Set(stageProgress.filter((item) => item.status === 'completed').map((item) => String(item.stageId)))
  const requiredStages = roadmap?.stages?.filter((stage) => !stage.isOptional) || []
  const countedStages = requiredStages.length ? requiredStages : roadmap?.stages || []
  const completedCount = countedStages.filter((stage) => completedStages.has(String(stage._id))).length
  const percentage = countedStages.length ? Math.round((completedCount / countedStages.length) * 100) : 0

  const toggleStage = async (stage) => {
    setSavingStage(String(stage._id))
    setProgressError('')
    setProgressNotice('')
    try {
      await learningApi.updateRoadmapProgress(roadmap._id, stage._id, completedStages.has(String(stage._id)) ? 'in_progress' : 'completed')
      setProgressNotice('Roadmap progress saved to your account.')
      progressQuery.retry()
    } catch (requestError) {
      setProgressError(getApiErrorMessage(requestError))
    } finally {
      setSavingStage('')
    }
  }

  return (
    <>
      <div className="sb-breadcrumb"><Link to="/roadmaps">Roadmap library</Link><span>/</span><span>{roadmap?.title || 'Roadmap'}</span></div>
      <DetailFeedback loading={loading} error={error} retry={retry}/>
      {!loading && !error && roadmap && <>
        <PageHeading eyebrow="LEARNING ROADMAP" title={roadmap.title} description={roadmap.description} action={<Link className="sb-button sb-button-secondary" to="/my-roadmaps">My roadmaps</Link>}/>
        <section className="sb-panel sb-roadmap-summary">
          <div><span className="sb-card-category">YOUR ROADMAP</span><h2>{completedCount} of {countedStages.length} required stages complete</h2><p>{percentage}% complete</p></div>
          <div className="sb-progress-track" role="progressbar" aria-label="Roadmap progress" aria-valuenow={percentage} aria-valuemin="0" aria-valuemax="100"><span style={{width: `${percentage}%`}}/></div>
        </section>
        <PageFeedback loading={progressQuery.loading} error={progressQuery.error} retry={progressQuery.retry}/>
        {(progressError || progressNotice) && <p className={`sb-form-message${progressError ? ' is-error' : ''}`} role={progressError ? 'alert' : 'status'}>{progressError || progressNotice}</p>}
        <div className="sb-roadmap-list">{roadmap.stages.slice().sort((a, b) => a.order - b.order).map((stage) => {
          const isComplete = completedStages.has(String(stage._id))
          return <article className={`sb-roadmap-step${isComplete ? ' is-complete' : ''}`} key={stage._id}>
            <button type="button" className="sb-step-check" aria-label={`${isComplete ? 'Reopen' : 'Complete'} ${stage.title}`} aria-pressed={isComplete} disabled={savingStage === String(stage._id) || progressQuery.loading} onClick={() => toggleStage(stage)}>{savingStage === String(stage._id) ? '…' : isComplete ? '✓' : String(stage.order).padStart(2, '0')}</button>
            <div className="sb-roadmap-step-copy"><span className="sb-card-category">STAGE {String(stage.order).padStart(2, '0')}{stage.isOptional ? ' · OPTIONAL' : ''}</span><h3>{stage.title}</h3><p>{stage.description}</p>{stage.topics?.length > 0 && <div className="sb-roadmap-step-skills">{stage.topics.map((topic) => <span className="sb-tag" key={topic}>{topic}</span>)}</div>}<details className="sb-roadmap-resources"><summary>Learning resources</summary><ResourceLinks resources={stage.resources}/></details></div>
            <span className="sb-step-duration">{stage.estimatedDuration || ''}</span>
          </article>
        })}</div>
      </>}
    </>
  )
}

export function DashboardPage() {
  const {user} = useAuth()
  const {data, loading, error, retry} = useApiQuery('/enrollments', {limit: 50})
  const enrollments = (data?.enrollments || []).filter((item) => item.item)
  const trackedEnrollments = enrollments.filter((item) => ['course', 'roadmap'].includes(item.itemType))
  const courseEnrollments = trackedEnrollments.filter((item) => item.itemType === 'course')
  const roadmapCount = trackedEnrollments.filter((item) => item.itemType === 'roadmap').length
  const completedCount = trackedEnrollments.filter((item) => item.status === 'completed').length
  const inProgressCount = trackedEnrollments.filter((item) => item.status === 'in_progress').length
  const nextCourse = courseEnrollments.find((item) => item.status !== 'completed' && item.status !== 'dropped')

  return (
    <>
      <PageHeading eyebrow="YOUR WORKSPACE" title={`Welcome${user?.name ? `, ${user.name.split(' ')[0]}` : ' to SkillBridge'}`} description="Pick up where you left off or explore published learning resources." action={<Link className="sb-button sb-button-primary" to="/courses">Explore courses <AppIcon name="arrow" size={16}/></Link>}/>
      <PageFeedback loading={loading} error={error} retry={retry}/>
      {!loading && !error && <>
        <section className="sb-stat-grid">
          <article className="sb-stat-card"><span className="sb-stat-icon tint-blue"><AppIcon name="book"/></span><span className="sb-stat-label">Courses enrolled</span><strong>{courseEnrollments.length}</strong><small>Published course enrollments</small></article>
          <article className="sb-stat-card"><span className="sb-stat-icon tint-mint"><AppIcon name="activity"/></span><span className="sb-stat-label">In progress</span><strong>{inProgressCount}</strong><small>Learning activities underway</small></article>
          <article className="sb-stat-card"><span className="sb-stat-icon tint-violet"><AppIcon name="chart"/></span><span className="sb-stat-label">Completed</span><strong>{completedCount}</strong><small>Courses and roadmaps with required activities complete</small></article>
          <article className="sb-stat-card"><span className="sb-stat-icon tint-amber"><AppIcon name="map"/></span><span className="sb-stat-label">Roadmaps started</span><strong>{roadmapCount}</strong><small>Published roadmap enrollments</small></article>
        </section>
        <section className="sb-section-block">
          <SectionHeading title="Continue your learning" link="View all courses" to="/my-courses"/>
          {nextCourse
            ? <article className="sb-continue-card"><div className="sb-continue-symbol"><AppIcon name="book" size={25}/></div><div className="sb-continue-copy"><span className="sb-card-category">{nextCourse.item.provider} · {nextCourse.progressPercentage}% complete</span><h3>{nextCourse.item.title}</h3><p>{nextCourse.item.shortDescription}</p></div><Link className="sb-button sb-button-secondary" to={`/courses/${nextCourse.item.slug}/learn`}>Resume course <AppIcon name="arrow" size={15}/></Link></article>
            : <EmptyState title="Your next step starts here" description="Enroll in a published course or start a roadmap to see your progress on this dashboard."/>}
        </section>
        <section className="sb-section-block"><SectionHeading title="Recent learning" link="View progress" to="/progress"/>
          {trackedEnrollments.length ? <div className="sb-learning-list">{trackedEnrollments.slice(0, 4).map((enrollment) => <article className="sb-panel sb-learning-row" key={enrollment._id}><span className={`sb-card-icon tint-${enrollment.itemType === 'course' ? 'blue' : 'mint'}`}><AppIcon name={enrollment.itemType === 'roadmap' ? 'map' : 'book'}/></span><div className="sb-learning-row-main"><span className="sb-card-category">{enrollment.itemType} · {enrollment.status.replace('_', ' ')}</span><h2>{enrollment.item.title}</h2><div className="sb-progress-track" role="progressbar" aria-label={`${enrollment.item.title} progress`} aria-valuenow={enrollment.progressPercentage} aria-valuemin="0" aria-valuemax="100"><span style={{width: `${enrollment.progressPercentage}%`}}/></div><small>{enrollment.progressPercentage}% complete</small></div><Link className="sb-button sb-button-secondary" to={enrollment.itemType === 'course' ? `/courses/${enrollment.item.slug}/learn` : `/roadmaps/${enrollment.item.slug}`}>Open <AppIcon name="arrow" size={15}/></Link></article>)}</div> : <EmptyState title="No learning activity yet" description="Your enrolled courses and started roadmaps will appear here."/>}
        </section>
      </>}
    </>
  )
}

export function ProgressPage() {
  const {data, loading, error, retry} = useApiQuery('/enrollments', {limit: 50})
  const enrollments = (data?.enrollments || []).filter((item) => item.item && ['course', 'roadmap'].includes(item.itemType))
  const courseCount = enrollments.filter((item) => item.itemType === 'course').length
  const completedCount = enrollments.filter((item) => item.status === 'completed').length
  const totalPercent = enrollments.length
    ? Math.round(enrollments.reduce((sum, item) => sum + item.progressPercentage, 0) / enrollments.length)
    : 0
  return (
    <>
      <PageHeading eyebrow="YOUR LEARNING" title="Progress that reflects your journey" description="Course progress comes from saved in-platform lessons; roadmap progress comes from required stages. External provider activity is not counted."/>
      <PageFeedback loading={loading} error={error} retry={retry}/>
      {!loading && !error && <>
        <section className="sb-stat-grid sb-progress-stats">
          <article className="sb-stat-card"><span className="sb-stat-label">Courses enrolled</span><strong>{courseCount}</strong><small>Current and completed course records</small></article>
          <article className="sb-stat-card"><span className="sb-stat-label">Learning items complete</span><strong>{completedCount}</strong><small>Required in-platform activities complete</small></article>
          <article className="sb-stat-card"><span className="sb-stat-label">Average item progress</span><strong>{totalPercent}%</strong><small>Across your learning items</small></article>
        </section>
        <section className="sb-section-block"><SectionHeading title="Your learning activity"/>
          {enrollments.length ? <div className="sb-learning-list">{enrollments.map((enrollment) => {
            const item = enrollment.item
            const href = enrollment.itemType === 'course'
              ? `/courses/${item.slug}${enrollment.status === 'dropped' ? '' : '/learn'}`
              : `/roadmaps/${item.slug}`
            return <article className="sb-panel sb-learning-row" key={enrollment._id}><span className="sb-card-icon tint-blue"><AppIcon name={enrollment.itemType === 'roadmap' ? 'map' : enrollment.itemType === 'project' ? 'layers' : 'book'}/></span><div className="sb-learning-row-main"><span className="sb-card-category">{enrollment.itemType} · {enrollment.status.replace('_', ' ')}</span><h2>{item.title}</h2><p>{item.shortDescription || item.description}</p><div className="sb-progress-track" role="progressbar" aria-label={`${item.title} progress`} aria-valuenow={enrollment.progressPercentage} aria-valuemin="0" aria-valuemax="100"><span style={{width: `${enrollment.progressPercentage}%`}}/></div><small>{enrollment.progressPercentage}% complete</small></div><Link className="sb-button sb-button-secondary" to={href}>{enrollment.status === 'completed' ? 'Review' : 'Continue'} <AppIcon name="arrow" size={15}/></Link></article>
          })}</div> : <EmptyState title="Nothing to measure yet" description="Enroll in a course or start a roadmap. Progress will appear when you complete an in-platform learning activity."/>}
        </section>
      </>}
    </>
  )
}
