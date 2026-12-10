import {useMemo, useState} from 'react'
import {Link} from 'react-router-dom'
import {AppIcon} from '../../components/WorkspaceLayout'
import {EmptyState, SectionHeading} from '../../components/ui/WorkspaceUI'
import {useTheme} from '../../hooks/useTheme'
import {careerPaths, communityPosts, courses, projects, roadmapSteps} from '../../data/previewContent'
import {api, getApiErrorMessage} from '../../lib/api'
import {useApiQuery} from '../../hooks/useApiQuery'

const previewUsers = [
  {name: 'Preview learner', email: 'learner@example.test', role: 'Student', status: 'Sample'},
  {name: 'Preview moderator', email: 'moderator@example.test', role: 'Admin', status: 'Sample'},
]

function AdminNotice() {
  return <div className="sb-preview-notice"><span className="sb-notice-mark">i</span><span>Admin UI preview only. No user or platform records are loaded, changed, or saved.</span></div>
}

function AdminHeading({title, description, action}) {
  return <div className="sb-page-heading"><div><p className="sb-eyebrow">ADMIN CONSOLE</p><h1>{title}</h1><p className="sb-page-description">{description}</p></div>{action && <div className="sb-heading-action">{action}</div>}</div>
}

function MetricCard({label, icon, tint, value, note}) {
  return <article className="sb-stat-card"><span className={`sb-stat-icon tint-${tint}`}><AppIcon name={icon}/></span><span className="sb-stat-label">{label}</span><strong>{value ?? '—'}</strong><small>{note || 'Live platform total'}</small></article>
}

export function AdminOverviewPage() {
  const {data, loading, error, retry} = useApiQuery('/admin/dashboard')
  const totals = data?.totals || {}
  return (
    <>
      <AdminHeading title="Platform overview" description="Live account, catalog, and moderation totals from SkillBridge."/>
      {loading && <p className="sb-page-state" role="status">Loading admin dashboard…</p>}
      {error && <div className="sb-page-state sb-page-state-error" role="alert"><p>{error}</p><button className="sb-button sb-button-secondary" type="button" onClick={retry}>Try again</button></div>}
      <div className="sb-card-grid sb-card-grid-3 sb-admin-metrics">
        <MetricCard label="Total users" icon="users" tint="blue" value={totals.users}/>
        <MetricCard label="Active learners" icon="activity" tint="mint" value={totals.activeUsers}/>
        <MetricCard label="Courses" icon="book" tint="violet" value={totals.courses}/>
        <MetricCard label="Career paths" icon="compass" tint="amber" value={totals.careerPaths}/>
        <MetricCard label="Projects" icon="layers" tint="blue" value={totals.projects}/>
        <MetricCard label="Pending reports" icon="chart" tint="mint" value={totals.pendingReports}/>
      </div>
      <div className="sb-admin-overview-grid">
        <section className="sb-panel sb-admin-chart">
          <div className="sb-table-heading"><div><span className="sb-card-category">RECENT ACCOUNTS</span><h2>Latest sign-ups</h2></div><span className="sb-status-pill">Live data</span></div>
          {data?.recentUsers?.length ? data.recentUsers.map((person) => <p className="sb-admin-shortcut" key={person._id}><span><strong>{person.name}</strong><small>{person.email} · {person.role}</small></span><small>{new Date(person.createdAt).toLocaleDateString()}</small></p>) : !loading && !error && <div className="sb-admin-chart-empty"><p>No accounts have signed up yet.</p></div>}
        </section>
        <section className="sb-panel sb-admin-shortcuts"><span className="sb-card-category">QUICK ACCESS</span><h2>Manage platform content</h2>{[
          ['Users', '/admin/users', 'Review account roles and status'],
          ['Courses', '/admin/courses', 'Maintain verified course information'],
          ['Career paths', '/admin/career-paths', 'Organize learning destinations'],
          ['Community moderation', '/admin/community', 'Review community submissions'],
        ].map(([label, to, detail]) => <Link className="sb-admin-shortcut" to={to} key={to}><span><strong>{label}</strong><small>{detail}</small></span><AppIcon name="arrow" size={16}/></Link>)}</section>
      </div>
    </>
  )
}

function AdminFeedback({loading, error, retry}) {
  if (loading) return <p className="sb-page-state" role="status">Loading live admin data…</p>
  if (error) return <div className="sb-page-state sb-page-state-error" role="alert"><p>{error}</p><button className="sb-button sb-button-secondary" type="button" onClick={retry}>Try again</button></div>
  return null
}

export function AdminUsersPage() {
  const [search, setSearch] = useState('')
  const {data, loading, error, retry} = useApiQuery('/admin/users', {limit: 50, search: search.trim() || undefined})
  const [busyId, setBusyId] = useState('')
  const [actionError, setActionError] = useState('')
  const users = data?.users || []
  const update = async (person, updateData) => {
    setBusyId(person._id)
    setActionError('')
    try { await api.patch(`/admin/users/${person._id}`, updateData); retry() }
    catch (requestError) { setActionError(getApiErrorMessage(requestError)) }
    finally { setBusyId('') }
  }
  return <>
    <AdminHeading title="User management" description="Search accounts and manage student/admin roles and active status."/>
    <label className="sb-admin-search"><span className="sb-sr-only">Search users</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or email"/></label>
    <AdminFeedback loading={loading} error={error} retry={retry}/>{actionError && <p className="sb-form-message is-error" role="alert">{actionError}</p>}
    {!loading && !error && (users.length ? <div className="sb-panel sb-admin-table-panel sb-table-scroll"><table className="sb-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead><tbody>{users.map((person) => <tr key={person._id}><td>{person.name}</td><td>{person.email}</td><td><select aria-label={`Role for ${person.name}`} value={person.role} disabled={busyId === person._id} onChange={(event) => update(person, {role: event.target.value})}><option value="student">Student</option><option value="admin">Admin</option></select></td><td>{person.isActive ? 'Active' : 'Inactive'}</td><td><button className="sb-table-action" type="button" disabled={busyId === person._id} onClick={() => update(person, {isActive: !person.isActive})}>{person.isActive ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table></div> : !loading && <EmptyState title="No users found" description="Try another search or wait for accounts to register."/>) }
  </>
}

export function AdminReportsPage() {
  const [status, setStatus] = useState('')
  const {data, loading, error, retry} = useApiQuery('/admin/reports', {limit: 50, status: status || undefined})
  const [actionError, setActionError] = useState('')
  const update = async (report, nextStatus) => {
    setActionError('')
    try { await api.patch(`/admin/reports/${report._id}`, {status: nextStatus}); retry() }
    catch (requestError) { setActionError(getApiErrorMessage(requestError)) }
  }
  const reports = data?.reports || []
  return <>
    <AdminHeading title="Reports" description="Review reports submitted by SkillBridge members."/>
    <label className="sb-filter-control"><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="pending">Pending</option><option value="reviewed">Reviewed</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option></select></label>
    <AdminFeedback loading={loading} error={error} retry={retry}/>{actionError && <p className="sb-form-message is-error" role="alert">{actionError}</p>}
    {!loading && !error && (reports.length ? <div className="sb-learning-list">{reports.map((report) => <article className="sb-panel sb-admin-report-card" key={report._id}><span className="sb-card-category">{report.targetType} · {report.status}</span><h2>{report.reason}</h2><p>{report.description || 'No additional details supplied.'}</p><small>Reported by {report.reporter?.name || 'Unknown'} · {new Date(report.createdAt).toLocaleDateString()}</small><div className="sb-detail-actions"><select aria-label={`Update report ${report._id}`} defaultValue="" onChange={(event) => event.target.value && update(report, event.target.value)}><option value="" disabled>Update status…</option><option value="reviewed">Reviewed</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option></select></div></article>)}</div> : !loading && <EmptyState title="No reports found" description="There are no reports matching this status."/>) }
  </>
}

export function AdminCatalogPage({resource, title}) {
  const {data, loading, error, retry} = useApiQuery(`/admin/${resource}`, {limit: 50, sort: 'newest'})
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState('')
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [json, setJson] = useState('')
  const items = data?.items || []
  const openEditor = (item = null) => {
    const content = item ? Object.fromEntries(Object.entries(item).filter(([key]) => !['_id', '__v', 'createdBy', 'createdAt', 'updatedAt'].includes(key))) : {}
    setEditing(item || {newRecord: true})
    setJson(JSON.stringify(content, null, 2))
    setActionError('')
  }
  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setActionError('')
    try {
      const payload = JSON.parse(json)
      if (!payload || Array.isArray(payload) || typeof payload !== 'object') throw new Error('Content must be one JSON object.')
      if (editing?._id) await api.patch(`/admin/${resource}/${editing._id}`, payload)
      else await api.post(`/admin/${resource}`, payload)
      setEditing(null)
      retry()
    } catch (requestError) {
      setActionError(requestError.response ? getApiErrorMessage(requestError) : requestError.message)
    } finally {
      setSaving(false)
    }
  }
  const toggle = async (item) => {
    setBusyId(item._id)
    setActionError('')
    try { await api.patch(`/admin/${resource}/${item._id}/publication`, {isPublished: !item.isPublished}); retry() }
    catch (requestError) { setActionError(getApiErrorMessage(requestError)) }
    finally { setBusyId('') }
  }
  return <>
    <AdminHeading title={title} description={`Create, update, and publish live ${title.toLowerCase()} records.`} action={<button className="sb-button sb-button-primary" type="button" onClick={() => openEditor()}>Create {title.slice(0, -1).toLowerCase()} <AppIcon name="arrow" size={15}/></button>}/>
    <AdminFeedback loading={loading} error={error} retry={retry}/>{actionError && <p className="sb-form-message is-error" role="alert">{actionError}</p>}
    {editing && <form className="sb-panel sb-admin-create-form" onSubmit={save}><div><span className="sb-card-category">CONTENT RECORD</span><h2>{editing._id ? `Edit ${editing.title}` : `Create ${title.slice(0, -1).toLowerCase()}`}</h2><p>Enter a JSON object matching the {title.toLowerCase()} fields. Existing roadmap stage IDs are retained when editing so saved student progress stays attached.</p></div><label className="sb-admin-form-fields sb-admin-json-label">Record JSON<textarea className="sb-course-json-input" rows="16" required value={json} onChange={(event) => setJson(event.target.value)}/></label><div className="sb-detail-actions"><button className="sb-button sb-button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save draft'}</button><button className="sb-button sb-button-secondary" type="button" onClick={() => setEditing(null)}>Cancel</button></div></form>}
    {!loading && !error && (items.length ? <div className="sb-panel sb-admin-table-panel sb-table-scroll"><table className="sb-table"><thead><tr><th>Title</th><th>Difficulty</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map((item) => <tr key={item._id}><td>{item.title}</td><td>{item.difficulty || '—'}</td><td>{item.isPublished ? 'Published' : 'Draft'}</td><td><button className="sb-table-action" type="button" onClick={() => openEditor(item)}>Edit</button><button className="sb-table-action" type="button" disabled={busyId === item._id} onClick={() => toggle(item)}>{item.isPublished ? 'Unpublish' : 'Publish'}</button></td></tr>)}</tbody></table></div> : !loading && <EmptyState title={`No ${title.toLowerCase()} found`} description="Create a record and it will appear here for publication management."/>) }
  </>
}

export function AdminCommunityPage() {
  const [status, setStatus] = useState('flagged')
  const postsQuery = useApiQuery('/admin/community/posts', {limit: 50, status: status || undefined})
  const commentsQuery = useApiQuery('/admin/community/comments', {limit: 50, status: status || undefined})
  const [actionError, setActionError] = useState('')
  const update = async (kind, item, nextStatus) => {
    setActionError('')
    try { await api.patch(`/admin/community/${kind}/${item._id}`, {status: nextStatus}); postsQuery.retry(); commentsQuery.retry() }
    catch (requestError) { setActionError(getApiErrorMessage(requestError)) }
  }
  return <>
    <AdminHeading title="Community moderation" description="Review published, flagged, or hidden community posts and comments."/>
    <label className="sb-filter-control"><span>Content status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="flagged">Flagged</option><option value="published">Published</option><option value="hidden">Hidden</option></select></label>
    {actionError && <p className="sb-form-message is-error" role="alert">{actionError}</p>}
    <AdminFeedback loading={postsQuery.loading || commentsQuery.loading} error={postsQuery.error || commentsQuery.error} retry={() => {postsQuery.retry(); commentsQuery.retry()}}/>
    <section className="sb-section-block"><SectionHeading title="Posts"/>{(postsQuery.data?.posts || []).map((post) => <article className="sb-panel sb-admin-report-card" key={post._id}><span className="sb-card-category">{post.category} · {post.status} · {post.author?.name}</span><h2>{post.title}</h2><p>{post.content}</p><label>Moderation status<select value={post.status} onChange={(event) => update('posts', post, event.target.value)}><option value="published">Published</option><option value="flagged">Flagged</option><option value="hidden">Hidden</option></select></label></article>)}</section>
    <section className="sb-section-block"><SectionHeading title="Comments"/>{(commentsQuery.data?.comments || []).map((comment) => <article className="sb-panel sb-admin-report-card" key={comment._id}><span className="sb-card-category">{comment.post?.title || 'Post'} · {comment.status} · {comment.author?.name}</span><p>{comment.content}</p><label>Moderation status<select value={comment.status} onChange={(event) => update('comments', comment, event.target.value)}><option value="published">Published</option><option value="flagged">Flagged</option><option value="hidden">Hidden</option></select></label></article>)}</section>
  </>
}

const adminSections = {
  users: {
    title: 'User management',
    description: 'Review user roles and account states once the protected administration API is connected.',
    columns: ['Name', 'Email', 'Role', 'Status'],
    rows: () => previewUsers.map((user) => [user.name, user.email, user.role, user.status]),
    fields: ['Name', 'Email', 'Role'],
    searchPlaceholder: 'Search users by name or email',
  },
  'career-paths': {
    title: 'Career path management',
    description: 'Review learning path categories, skills, and publication status.',
    columns: ['Career path', 'Category', 'Core skills', 'Status'],
    rows: () => careerPaths.map((path) => [path.title, path.category, path.skills.slice(0, 3).join(', '), 'Draft preview']),
    fields: ['Career path title', 'Category', 'Core skills'],
    searchPlaceholder: 'Search career paths',
  },
  roadmaps: {
    title: 'Roadmap management',
    description: 'Review roadmap structure and the learning steps that need editorial verification.',
    columns: ['Roadmap', 'Steps', 'Estimated duration', 'Status'],
    rows: () => careerPaths.slice(0, 5).map((path) => [`${path.title} roadmap`, String(roadmapSteps.length), path.duration, 'Draft preview']),
    fields: ['Roadmap title', 'Steps', 'Estimated duration'],
    searchPlaceholder: 'Search roadmaps',
  },
  courses: {
    title: 'Course management',
    description: 'Keep provider, price, certificate, and availability claims verifiable before publication.',
    columns: ['Course', 'Provider', 'Difficulty', 'Verification'],
    rows: () => courses.map((course) => [course.title, course.provider, course.level, 'Not verified']),
    fields: ['Course title', 'Provider', 'Difficulty'],
    searchPlaceholder: 'Search courses',
  },
  projects: {
    title: 'Project management',
    description: 'Review project briefs, difficulty, and the skills each project is designed to practice.',
    columns: ['Project', 'Category', 'Difficulty', 'Skills'],
    rows: () => projects.map((project) => [project.title, project.category, project.level, project.skills.slice(0, 3).join(', ')]),
    fields: ['Project title', 'Category', 'Difficulty'],
    searchPlaceholder: 'Search projects',
  },
  community: {
    title: 'Community moderation',
    description: 'Review the sample post queue. Moderation actions require a protected API and audit trail.',
    columns: ['Post', 'Author', 'Category', 'Review status'],
    rows: () => communityPosts.map((post) => [post.title, post.author, post.category, 'Sample only']),
    fields: ['Post title', 'Author', 'Category'],
    searchPlaceholder: 'Search discussion posts',
  },
}

function AdminCreateForm({fields, initialValues, onSave, editing}) {
  const [values, setValues] = useState(() => initialValues || fields.map(() => ''))
  const submit = (event) => {
    event.preventDefault()
    if (values.every((value) => value.trim())) {
      onSave(values)
    }
  }
  return (
    <form className="sb-panel sb-admin-create-form" onSubmit={submit}>
      <div><span className="sb-card-category">LOCAL PREVIEW ONLY</span><h2>{editing ? 'Edit preview record' : 'Add a sample record'}</h2><p>This change exists only in this page state and will not be sent to a server.</p></div>
      <div className="sb-admin-form-fields">{fields.map((field, index) => <label key={field}>{field}<input required value={values[index]} onChange={(event) => setValues((current) => current.map((value, valueIndex) => valueIndex === index ? event.target.value : value))}/></label>)}</div>
      <button className="sb-button sb-button-primary" type="submit">{editing ? 'Save preview changes' : 'Add preview row'}</button>
    </form>
  )
}

export function AdminManagementPage({section}) {
  const config = adminSections[section]
  const [query, setQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [recordsState, setRecordsState] = useState(() => ({section, rows: config.rows()}))
  const [editingRecord, setEditingRecord] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [roleFilter, setRoleFilter] = useState('All roles')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [reviewedRows, setReviewedRows] = useState([])
  const records = recordsState.section === section ? recordsState.rows : config.rows()
  const filteredRows = useMemo(() => records.map((row, index) => ({row, index})).filter(({row}) => {
    const matchesSearch = row.join(' ').toLowerCase().includes(query.toLowerCase())
    const matchesRole = section !== 'users' || roleFilter === 'All roles' || row[2] === roleFilter
    const matchesStatus = section !== 'users' || statusFilter === 'All statuses' || row[row.length - 1] === statusFilter
    return matchesSearch && matchesRole && matchesStatus
  }), [records, query, roleFilter, section, statusFilter])

  const saveRecord = (values) => {
    const currentRows = records
    const rows = editingRecord
      ? currentRows.map((row, index) => index === editingRecord.index ? [...values, ...row.slice(config.fields.length)] : row)
      : [[...values, section === 'courses' ? 'Not verified' : 'Preview draft'], ...currentRows]
    setRecordsState({section, rows})
    setEditingRecord(null)
    setShowForm(false)
  }

  const editRecord = (index, row) => {
    setEditingRecord({index, values: row.slice(0, config.fields.length)})
    setShowForm(true)
  }

  return (
    <>
      <AdminNotice/>
      <AdminHeading title={config.title} description={config.description} action={<button className="sb-button sb-button-primary" type="button" aria-expanded={showForm} onClick={() => {setEditingRecord(null); setShowForm((open) => !open)}}>{showForm ? 'Close form' : 'Add preview record'} <span aria-hidden="true">{showForm ? '−' : '+'}</span></button>}/>
      {showForm && <AdminCreateForm key={editingRecord ? `edit-${editingRecord.index}` : 'create'} fields={config.fields} initialValues={editingRecord?.values} editing={Boolean(editingRecord)} onSave={saveRecord}/>}
      {section === 'users' && <div className="sb-admin-filters"><label>Role<select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option>All roles</option><option>Student</option><option>Admin</option></select></label><label>Status<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Sample</option><option>Preview draft</option></select></label></div>}
      <section className="sb-panel sb-admin-table-panel">
        <div className="sb-table-heading"><div><span className="sb-card-category">SAMPLE CONTENT</span><h2>{filteredRows.length} records shown</h2></div><label className="sb-admin-search"><span className="sb-sr-only">Search records</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={config.searchPlaceholder}/></label></div>
        <div className="sb-table-scroll"><table className="sb-table"><thead><tr>{config.columns.map((column) => <th key={column}>{column}</th>)}<th>Preview actions</th></tr></thead><tbody>{filteredRows.map(({row, index}) => {
          const displayRow = section === 'community' && reviewedRows.includes(index) ? [...row.slice(0, -1), 'Reviewed preview'] : row
          return <tr key={`${row[0]}-${index}`}>{displayRow.map((cell, cellIndex) => <td key={`${index}-${cellIndex}`}>{cellIndex === row.length - 1 && section === 'community' ? <button className="sb-table-action" type="button" onClick={() => setReviewedRows((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index])}>{cell === 'Reviewed preview' ? 'Mark pending' : 'Mark reviewed'}</button> : cellIndex === row.length - 1 ? <span className="sb-table-status">{cell}</span> : cell}</td>)}<td><button className="sb-table-action" type="button" onClick={() => editRecord(index, row)}>Edit preview</button>{section === 'users' && <button className="sb-table-action" type="button" onClick={() => setSelectedUser(row)}>View details</button>}</td></tr>
        })}</tbody></table>
          {!filteredRows.length && <div className="sb-admin-table-empty">No matching records in this preview.</div>}
        </div>
        <div className="sb-table-pagination"><span>Preview page 1 · {filteredRows.length} records</span><div><button type="button" disabled>Previous</button><button type="button" disabled>Next</button></div></div>
      </section>
      {selectedUser && <section className="sb-panel sb-user-details"><div><span className="sb-card-category">USER DETAIL PREVIEW</span><h2>{selectedUser[0]}</h2><p>{selectedUser[1]}</p></div><span className="sb-status-pill">{selectedUser[2]} · {selectedUser[3]}</span><button className="sb-icon-button" type="button" aria-label="Close user details" onClick={() => setSelectedUser(null)}>×</button></section>}
    </>
  )
}

const emptyCourse = {
  title: '',
  description: '',
  shortDescription: '',
  provider: '',
  courseUrl: '',
  providerUrl: '',
  difficulty: 'beginner',
  duration: '',
  skillsText: '',
  outcomesText: '',
  modulesText: '[]',
}

function courseFormValues(course) {
  return {
    title: course.title || '',
    description: course.description || '',
    shortDescription: course.shortDescription || '',
    provider: course.provider || '',
    courseUrl: course.courseUrl || '',
    providerUrl: course.providerUrl || '',
    difficulty: course.difficulty || 'beginner',
    duration: course.duration || '',
    skillsText: (course.skills || []).join('\n'),
    outcomesText: (course.learningOutcomes || []).join('\n'),
    modulesText: JSON.stringify((course.modules || []).map(({_id, title, description, lessons = []}) => ({
      ...(_id ? {_id} : {}),
      title,
      ...(description ? {description} : {}),
      lessons: lessons.map(({_id: lessonId, title: lessonTitle, content, duration, resourceUrl}) => ({
        ...(lessonId ? {_id: lessonId} : {}),
        title: lessonTitle,
        content,
        ...(duration ? {duration} : {}),
        ...(resourceUrl ? {resourceUrl} : {}),
      })),
    })), null, 2),
  }
}

function coursePayload(values) {
  let modules
  try {
    modules = JSON.parse(values.modulesText)
  } catch {
    throw new Error('Modules must be valid JSON. Check the curriculum format and try again.')
  }
  if (!Array.isArray(modules)) throw new Error('Modules must be a JSON array.')
  if (!modules.length || modules.some((module) => !Array.isArray(module.lessons) || !module.lessons.length)) {
    throw new Error('Add at least one module and one lesson to each module before saving this course.')
  }
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    shortDescription: values.shortDescription.trim(),
    provider: values.provider.trim(),
    courseUrl: values.courseUrl.trim(),
    ...(values.providerUrl.trim() ? {providerUrl: values.providerUrl.trim()} : {}),
    difficulty: values.difficulty,
    ...(values.duration.trim() ? {duration: values.duration.trim()} : {}),
    skills: values.skillsText.split('\n').map((value) => value.trim()).filter(Boolean),
    learningOutcomes: values.outcomesText.split('\n').map((value) => value.trim()).filter(Boolean),
    modules,
  }
}

function CourseEditor({course, onClose, onSaved}) {
  const [values, setValues] = useState(() => course ? courseFormValues(course) : emptyCourse)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const update = (field) => (event) => setValues((current) => ({...current, [field]: event.target.value}))
  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const payload = coursePayload(values)
      if (course) await api.patch(`/admin/courses/${course._id}`, payload)
      else await api.post('/admin/courses', payload)
      setNotice(course ? 'Course and curriculum saved.' : 'Course draft created.')
      await onSaved()
      if (!course) setValues(emptyCourse)
    } catch (requestError) {
      setError(requestError.response ? getApiErrorMessage(requestError) : requestError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="sb-panel sb-admin-create-form" onSubmit={submit}>
      <div><span className="sb-card-category">COURSE CONTENT</span><h2>{course ? `Edit ${course.title}` : 'Create course draft'}</h2><p>Add real course information. Lessons entered here become the in-platform learning content students can complete.</p></div>
      <div className="sb-admin-form-fields">
        <label>Course title<input required minLength="3" maxLength="180" value={values.title} onChange={update('title')}/></label>
        <label>Provider<input required minLength="2" maxLength="120" value={values.provider} onChange={update('provider')}/></label>
        <label>Course URL<input required type="url" value={values.courseUrl} onChange={update('courseUrl')}/></label>
        <label>Provider website<input type="url" value={values.providerUrl} onChange={update('providerUrl')}/></label>
        <label>Difficulty<select value={values.difficulty} onChange={update('difficulty')}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
        <label>Estimated duration<input maxLength="80" value={values.duration} onChange={update('duration')} placeholder="e.g. 3 hours"/></label>
        <label className="sb-admin-field-wide">Short description<input required minLength="10" maxLength="240" value={values.shortDescription} onChange={update('shortDescription')}/></label>
        <label className="sb-admin-field-wide">Description<textarea required minLength="10" maxLength="5000" rows="4" value={values.description} onChange={update('description')}/></label>
        <label>Skills covered <small>One per line</small><textarea rows="4" value={values.skillsText} onChange={update('skillsText')}/></label>
        <label>Learning outcomes <small>One per line</small><textarea rows="4" value={values.outcomesText} onChange={update('outcomesText')}/></label>
        <label className="sb-admin-field-wide">Modules and lessons (JSON)<small>Each module needs lessons; each lesson needs a title and plain-text content.</small><textarea className="sb-course-json-input" required rows="12" value={values.modulesText} onChange={update('modulesText')}/></label>
      </div>
      {(error || notice) && <p className={`sb-form-message${error ? ' is-error' : ''}`} role={error ? 'alert' : 'status'}>{error || notice}</p>}
      <div className="sb-detail-actions"><button className="sb-button sb-button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : course ? 'Save course draft' : 'Create course draft'}</button><button className="sb-button sb-button-secondary" type="button" onClick={onClose}>Close</button></div>
    </form>
  )
}

export function AdminCourseManagementPage() {
  const query = useApiQuery('/admin/courses', {limit: 50, sort: 'newest'})
  const coursesData = query.data?.items || []
  const [editor, setEditor] = useState(null)
  const [actionId, setActionId] = useState('')
  const [actionError, setActionError] = useState('')

  const togglePublication = async (course) => {
    setActionId(course._id)
    setActionError('')
    try {
      await api.patch(`/admin/courses/${course._id}/publication`, {isPublished: !course.isPublished})
      query.retry()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setActionId('')
    }
  }

  const lessonCount = (course) => (course.modules || []).reduce((total, module) => total + (module.lessons || []).length, 0)

  return (
    <>
      <AdminHeading title="Course management" description="Manage published course details and the in-platform lessons students use to learn and track completion." action={<button className="sb-button sb-button-primary" type="button" onClick={() => setEditor({course: null})}>Create course <AppIcon name="arrow" size={15}/></button>}/>
      <AdminFeedback loading={query.loading} error={query.error} retry={query.retry}/>
      {actionError && <p className="sb-form-message is-error" role="alert">{actionError}</p>}
      {editor && <CourseEditor key={editor.course?._id || 'new-course'} course={editor.course} onClose={() => setEditor(null)} onSaved={() => {query.retry(); if (editor.course) setEditor(null)}}/>}
      <section className="sb-panel sb-admin-table-panel">
        <div className="sb-table-heading"><div><span className="sb-card-category">LIVE COURSE RECORDS</span><h2>{query.loading ? 'Loading courses…' : `${coursesData.length} courses`}</h2></div><button className="sb-button sb-button-secondary" type="button" onClick={query.retry} disabled={query.loading}>Refresh</button></div>
        {!query.loading && !query.error && (coursesData.length ? <div className="sb-table-scroll"><table className="sb-table"><thead><tr><th>Course</th><th>Provider</th><th>Lessons</th><th>Publication</th><th>Actions</th></tr></thead><tbody>{coursesData.map((course) => <tr key={course._id}><td>{course.title}</td><td>{course.provider}</td><td>{lessonCount(course)}</td><td>{course.isPublished ? 'Published' : 'Draft'}</td><td><button className="sb-table-action" type="button" onClick={() => setEditor({course})}>Edit</button><button className="sb-table-action" type="button" disabled={actionId === course._id} onClick={() => togglePublication(course)}>{actionId === course._id ? 'Saving…' : course.isPublished ? 'Unpublish' : 'Publish'}</button></td></tr>)}</tbody></table></div> : !query.error && <EmptyCourses/>) }
      </section>
    </>
  )
}

function EmptyCourses() {
  return <div className="sb-admin-table-empty">No course records found. Create a draft and add its lessons before publishing.</div>
}

export function AdminAnalyticsPage() {
  const {data, loading, error, retry} = useApiQuery('/admin/analytics')
  const totalRegistrations = (data?.registrations || []).reduce((total, item) => total + item.count, 0)
  const totalReports = (data?.reportsByStatus || []).reduce((total, item) => total + item.count, 0)
  const content = data?.contentCreated || {}
  return (
    <>
      <AdminHeading title="Reports & analytics" description="Account registrations, moderation reports, and catalog additions from the live platform."/>
      <AdminFeedback loading={loading} error={error} retry={retry}/>
      {!loading && !error && <>
        <div className="sb-card-grid sb-card-grid-3 sb-admin-metrics"><MetricCard label="Registrations" icon="users" tint="blue" value={totalRegistrations}/><MetricCard label="Reports" icon="chart" tint="violet" value={totalReports}/><MetricCard label="Courses created" icon="book" tint="mint" value={content.courses}/></div>
        <div className="sb-card-grid sb-card-grid-2 sb-admin-report-cards">
          <section className="sb-panel sb-admin-report-card"><span className="sb-card-category">MONTHLY REGISTRATIONS</span>{data.registrations?.length ? data.registrations.map((item) => <p key={item.month || item._id}>{item.month || item._id}: <strong>{item.count}</strong></p>) : <p>No registrations are available yet.</p>}</section>
          <section className="sb-panel sb-admin-report-card"><span className="sb-card-category">CONTENT CREATED</span><p>Career paths: <strong>{content.careerPaths ?? 0}</strong></p><p>Roadmaps: <strong>{content.roadmaps ?? 0}</strong></p><p>Projects: <strong>{content.projects ?? 0}</strong></p></section>
        </div>
      </>}
    </>
  )
}

export function AdminSettingsPage() {
  const {preference, setPreference} = useTheme()
  const [notice, setNotice] = useState('')
  return (
    <>
      <AdminNotice/>
      <AdminHeading title="Admin settings" description="Set appearance preferences for this browser. Platform-level options require an admin API."/>
      <section className="sb-panel sb-profile-form sb-admin-settings">
        <div><span className="sb-card-category">APPEARANCE</span><h2>Theme preference</h2><p>Choose light, dark, or follow your device. This preference is stored in this browser.</p></div>
        <label>Color theme<select value={preference} onChange={(event) => {setPreference(event.target.value); setNotice('Theme preference updated on this device.')}}><option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option></select></label>
        {notice && <span className="sb-form-message">{notice}</span>}
        <div className="sb-admin-settings-separator"/>
        <div><span className="sb-card-category">PLATFORM SETTINGS</span><h2>Server-managed controls</h2><p>User roles, privacy controls, and notification policies are not changed from this preview.</p></div>
      </section>
    </>
  )
}
