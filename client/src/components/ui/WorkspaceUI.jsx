import {Link} from 'react-router-dom'
import {AppIcon} from '../WorkspaceLayout'
import {usePreviewBookmarks} from '../../hooks/usePreviewBookmarks'

export function PreviewNotice({children = 'Preview content only. This interface is not connected to an account or API yet.'}) {
  return (
    <div className="sb-preview-notice">
      <span className="sb-notice-mark">i</span>
      <span>{children}</span>
    </div>
  )
}

export function PageHeading({eyebrow, title, description, action}) {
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

export function SectionHeading({title, link, to}) {
  return (
    <div className="sb-section-heading">
      <h2>{title}</h2>
      {link && <Link to={to}>{link}<AppIcon name="arrow" size={15}/></Link>}
    </div>
  )
}

export function SearchBox({value, onChange, placeholder = 'Search...'}) {
  return (
    <label className="sb-search">
      <span className="sb-search-icon"><AppIcon name="compass" size={17}/></span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder}/>
      {value && <button type="button" onClick={() => onChange('')} aria-label="Clear search">×</button>}
    </label>
  )
}

export function PathCard({path}) {
  const {bookmarks, toggleBookmark} = usePreviewBookmarks()
  const isBookmarked = bookmarks.some((item) => item.type === 'career' && item.slug === path.slug)
  return (
    <article className="sb-card sb-path-card">
      <div className="sb-path-card-top"><div className={`sb-card-icon tint-${path.tint}`}><AppIcon name={path.icon}/></div><button className={`sb-bookmark-toggle${isBookmarked ? ' is-saved' : ''}`} type="button" aria-label={`${isBookmarked ? 'Remove' : 'Save'} ${path.title} bookmark`} aria-pressed={isBookmarked} onClick={() => toggleBookmark('career', path.slug)}><AppIcon name="bookmark" size={16}/></button></div>
      <span className="sb-card-category">{path.category}</span>
      <h3>{path.title}</h3>
      <p>{path.description}</p>
      <div className="sb-tag-row">{path.skills.slice(0, 3).map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div>
      <div className="sb-card-foot"><span>{path.duration}</span><Link to={`/careers/${path.slug}`} aria-label={`View ${path.title}`}><AppIcon name="arrow"/></Link></div>
    </article>
  )
}

export function CourseCard({course}) {
  const {bookmarks, toggleBookmark} = usePreviewBookmarks()
  const isBookmarked = bookmarks.some((item) => item.type === 'course' && item.slug === course.slug)
  return (
    <article className="sb-card sb-course-card">
      <div className="sb-course-top">
        <span className="sb-provider-mark"><AppIcon name="book" size={19}/></span>
        <div className="sb-course-card-actions"><span className="sb-status-pill">Verify details</span><button className={`sb-bookmark-toggle${isBookmarked ? ' is-saved' : ''}`} type="button" aria-label={`${isBookmarked ? 'Remove' : 'Save'} ${course.title} bookmark`} aria-pressed={isBookmarked} onClick={() => toggleBookmark('course', course.slug)}><AppIcon name="bookmark" size={16}/></button></div>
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

export function ProjectCard({project}) {
  const {bookmarks, toggleBookmark} = usePreviewBookmarks()
  const isBookmarked = bookmarks.some((item) => item.type === 'project' && item.slug === project.slug)
  return (
    <article className="sb-card sb-project-card">
      <div className={`sb-project-art tint-${project.tint}`} aria-hidden="true"><AppIcon name="layers" size={28}/></div>
      <div className="sb-project-content">
        <div className="sb-project-meta"><div className="sb-inline-meta"><span>{project.category}</span><span>{project.level}</span></div><button className={`sb-bookmark-toggle${isBookmarked ? ' is-saved' : ''}`} type="button" aria-label={`${isBookmarked ? 'Remove' : 'Save'} ${project.title} bookmark`} aria-pressed={isBookmarked} onClick={() => toggleBookmark('project', project.slug)}><AppIcon name="bookmark" size={16}/></button></div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="sb-tag-row">{project.skills.map((skill) => <span className="sb-tag" key={skill}>{skill}</span>)}</div>
        <div className="sb-card-foot"><span>{project.duration}</span><Link to={`/projects/${project.slug}`} aria-label={`View ${project.title}`}><AppIcon name="arrow"/></Link></div>
      </div>
    </article>
  )
}

export function FilterChips({options, selected, onSelect}) {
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

export function EmptyState({title, description}) {
  return (
    <div className="sb-empty-state">
      <span className="sb-empty-icon"><AppIcon name="compass" size={22}/></span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}
