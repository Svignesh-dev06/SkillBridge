import {useState} from 'react'
import {Link, NavLink, Outlet} from 'react-router-dom'
import {AppIcon} from '../components/WorkspaceLayout'
import {useTheme} from '../hooks/useTheme'

const adminSections = [
  {label: 'Overview', to: '/admin', icon: 'grid', end: true},
  {label: 'Users', to: '/admin/users', icon: 'users'},
  {label: 'Career paths', to: '/admin/career-paths', icon: 'compass'},
  {label: 'Roadmaps', to: '/admin/roadmaps', icon: 'map'},
  {label: 'Courses', to: '/admin/courses', icon: 'book'},
  {label: 'Projects', to: '/admin/projects', icon: 'layers'},
  {label: 'Community moderation', to: '/admin/community', icon: 'message'},
  {label: 'Reports', to: '/admin/reports', icon: 'chart'},
  {label: 'Analytics', to: '/admin/analytics', icon: 'activity'},
  {label: 'Settings', to: '/admin/settings', icon: 'settings'},
]

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const {theme, setPreference} = useTheme()

  return (
    <div className="sb-workspace sb-admin-workspace">
      <aside className={`sb-sidebar${menuOpen ? ' is-open' : ''}`}>
        <Link className="sb-brand" to="/" aria-label="SkillBridge home">
          <span className="sb-brand-mark">S</span>
          <span>SkillBridge</span>
        </Link>
        <div className="sb-admin-context"><span className="sb-admin-context-mark">A</span><span><strong>Admin console</strong><small>Content & platform</small></span></div>
        <nav className="sb-sidebar-scroll" aria-label="Admin navigation">
          <p className="sb-nav-label">Administration</p>
          {adminSections.map((item) => (
            <NavLink
              end={item.end}
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={({isActive}) => `sb-nav-link${isActive ? ' is-active' : ''}`}
            >
              <AppIcon name={item.icon} size={17}/><span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sb-sidebar-bottom">
          <Link className="sb-nav-link" to="/dashboard"><AppIcon name="arrow" size={17}/><span>Student workspace</span></Link>
          <div className="sb-account"><span className="sb-avatar sb-avatar-small">AD</span><span className="sb-account-copy"><strong>Admin preview</strong><small>Preview role only</small></span></div>
        </div>
      </aside>
      <div className="sb-main">
        <header className="sb-topbar">
          <button className="sb-icon-button sb-menu-button" type="button" aria-label="Toggle admin navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><AppIcon name="menu" size={20}/></button>
          <div className="sb-topbar-context"><span className="sb-topbar-kicker">SKILLBRIDGE ADMIN</span><span className="sb-topbar-title">Platform management preview</span></div>
          <div className="sb-topbar-actions">
            <span className="sb-preview-pill"><span/> UI preview</span>
            <button className="sb-icon-button" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setPreference(theme === 'dark' ? 'light' : 'dark')}><AppIcon name={theme === 'dark' ? 'sun' : 'moon'}/></button>
            <Link className="sb-topbar-avatar" to="/profile" aria-label="Profile">AD</Link>
          </div>
        </header>
        <main className="sb-content"><Outlet/></main>
        <footer className="sb-footer"><span>SkillBridge · Admin preview</span><span>Demo data only · no admin APIs connected</span></footer>
      </div>
    </div>
  )
}
