import {useState} from 'react'
import {Link, NavLink, Outlet, useLocation, useNavigate} from 'react-router-dom'
import {AppIcon} from '../components/WorkspaceLayout'
import {useTheme} from '../hooks/useTheme'
import {useAuth} from '../hooks/useAuth'
import {getApiErrorMessage} from '../lib/api'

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
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const {theme, setPreference} = useTheme()
  const {user, signOut} = useAuth()
  const navigate = useNavigate()
  const initials = user?.name?.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'AD'
  const logout = async () => {
    setLogoutError('')
    try { await signOut(); navigate('/sign-in', {replace: true}) }
    catch (error) { setLogoutError(getApiErrorMessage(error)) }
  }

  return (
    <div className={`sb-workspace sb-admin-workspace${sidebarCollapsed ? ' is-sidebar-collapsed' : ''}`}>
      <aside id="admin-sidebar" className={`sb-sidebar${menuOpen ? ' is-open' : ''}`}>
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
              aria-label={item.label}
              title={item.label}
              onClick={() => setMenuOpen(false)}
              className={({isActive}) => `sb-nav-link${isActive ? ' is-active' : ''}`}
            >
              <AppIcon name={item.icon} size={17}/><span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sb-sidebar-bottom">
          <Link className="sb-nav-link" to="/dashboard"><AppIcon name="arrow" size={17}/><span>Student workspace</span></Link>
          <div className="sb-account"><span className="sb-avatar sb-avatar-small">{initials}</span><span className="sb-account-copy"><strong>{user?.name || 'Administrator'}</strong><small>{user?.email || 'Admin account'}</small></span></div>
        </div>
      </aside>
      <div className="sb-main">
        <header className="sb-topbar">
          <button className="sb-icon-button sb-menu-button" type="button" aria-label={menuOpen ? 'Close admin navigation' : 'Open admin navigation'} aria-controls="admin-sidebar" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><AppIcon name="menu" size={20}/></button>
          <button className="sb-icon-button sb-collapse-button" type="button" aria-label={sidebarCollapsed ? 'Expand admin navigation' : 'Collapse admin navigation'} title={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'} aria-controls="admin-sidebar" aria-expanded={!sidebarCollapsed} onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}><AppIcon name="menu" size={20}/></button>
          <div className="sb-topbar-context"><span className="sb-topbar-kicker">SKILLBRIDGE ADMIN</span><span className="sb-topbar-title">Platform management preview</span></div>
          <div className="sb-topbar-actions">
            <span className="sb-preview-pill"><span/> Admin console</span>
            <button className="sb-icon-button" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setPreference(theme === 'dark' ? 'light' : 'dark')}><AppIcon name={theme === 'dark' ? 'sun' : 'moon'}/></button>
            <Link className="sb-topbar-avatar" to="/profile" aria-label="Profile">{initials}</Link>
            <button className="sb-topbar-signout" type="button" onClick={logout}>Sign out</button>
          </div>
        </header>
        {logoutError && <p className="sb-workspace-error" role="alert">{logoutError}</p>}
        <main key={location.pathname} className="sb-content"><Outlet/></main>
        <footer className="sb-footer"><span>SkillBridge · Admin console</span><span>Protected platform management</span></footer>
      </div>
    </div>
  )
}
