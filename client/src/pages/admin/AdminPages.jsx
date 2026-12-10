import {useMemo, useState} from 'react'
import {Link} from 'react-router-dom'
import {AppIcon} from '../../components/WorkspaceLayout'
import {useTheme} from '../../hooks/useTheme'
import {careerPaths, communityPosts, courses, projects, roadmapSteps} from '../../data/previewContent'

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

function MetricCard({label, icon, tint}) {
  return <article className="sb-stat-card"><span className={`sb-stat-icon tint-${tint}`}><AppIcon name={icon}/></span><span className="sb-stat-label">{label}</span><strong>Preview</strong><small>Waiting for connected platform data</small></article>
}

export function AdminOverviewPage() {
  return (
    <>
      <AdminNotice/>
      <AdminHeading title="Platform overview" description="Review the administration areas and their integration status. Metrics are intentionally not fabricated."/>
      <div className="sb-card-grid sb-card-grid-3 sb-admin-metrics">
        <MetricCard label="Total users" icon="users" tint="blue"/>
        <MetricCard label="Active learners" icon="activity" tint="mint"/>
        <MetricCard label="Courses" icon="book" tint="violet"/>
        <MetricCard label="Career paths" icon="compass" tint="amber"/>
        <MetricCard label="Projects" icon="layers" tint="blue"/>
        <MetricCard label="Reports" icon="chart" tint="mint"/>
      </div>
      <div className="sb-admin-overview-grid">
        <section className="sb-panel sb-admin-chart">
          <div className="sb-table-heading"><div><span className="sb-card-category">PLATFORM ACTIVITY</span><h2>Activity chart preview</h2></div><span className="sb-status-pill">No live data</span></div>
          <div className="sb-admin-chart-empty"><AppIcon name="chart" size={23}/><p>Activity chart will appear when analytics data is connected.</p></div>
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

export function AdminAnalyticsPage() {
  return (
    <>
      <AdminNotice/>
      <AdminHeading title="Reports & analytics" description="Analytics views will be powered by aggregated service data. No sample values are presented as actual platform metrics."/>
      <div className="sb-card-grid sb-card-grid-3"><MetricCard label="Learner activity" icon="activity" tint="blue"/><MetricCard label="Course engagement" icon="book" tint="violet"/><MetricCard label="Project completion" icon="layers" tint="mint"/></div>
      <div className="sb-card-grid sb-card-grid-2 sb-admin-report-cards">
        <section className="sb-panel sb-admin-report-card"><span className="sb-stat-icon tint-blue"><AppIcon name="chart"/></span><h2>Learning activity</h2><p>Daily and weekly active learners will appear after analytics API integration.</p><span className="sb-status-pill">Awaiting connected data</span></section>
        <section className="sb-panel sb-admin-report-card"><span className="sb-stat-icon tint-violet"><AppIcon name="book"/></span><h2>Course engagement</h2><p>Enrollment and completion trends will be calculated from verified learning events.</p><span className="sb-status-pill">Awaiting connected data</span></section>
      </div>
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
