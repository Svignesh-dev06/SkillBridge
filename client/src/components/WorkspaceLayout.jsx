import {useState} from 'react'
import {Link, NavLink, Outlet, useLocation, useNavigate} from 'react-router-dom'
import {useTheme} from '../hooks/useTheme'
import {useAuth} from '../hooks/useAuth'
import {getApiErrorMessage} from '../lib/api'

const mainLinks = [
  {to: '/dashboard', label: 'Overview', icon: 'grid'},
  {to: '/careers', label: 'Explore careers', icon: 'compass'},
  {to: '/roadmaps', label: 'Roadmap library', icon: 'map'},
  {to: '/courses', label: 'Course library', icon: 'book'},
  {to: '/projects', label: 'Project hub', icon: 'layers'},
]

const learningLinks = [
  {to: '/progress', label: 'My progress', icon: 'chart'},
  {to: '/my-roadmaps', label: 'My roadmaps', icon: 'map'},
  {to: '/my-courses', label: 'My courses', icon: 'book'},
  {to: '/bookmarks', label: 'Bookmarks', icon: 'bookmark'},
]

const communityLinks = [
  {to: '/community', label: 'Community', icon: 'users'},
  {to: '/notifications', label: 'Notifications', icon: 'bell'},
]

const accountLinks = [
  {to: '/profile', label: 'Profile', icon: 'users'},
  {to: '/settings', label: 'Settings', icon: 'settings'},
]

const iconPaths = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1 5.1-2.1Z"/></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z"/><path d="M4 17a2.5 2.5 0 0 1 2.5-2.5H20"/></>,
  code: <><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-10-2 12"/></>,
  window: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 6.5h.01M11 6.5h.01"/></>,
  server: <><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/></>,
  terminal: <><path d="m5 7 5 5-5 5m7 0h7"/></>,
  mobile: <><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/></>,
  brain: <><path d="M12 18V5a3 3 0 0 0-5.8-1A4 4 0 0 0 4 11a4 4 0 0 0 2 7.5A3 3 0 0 0 12 18Zm0 0V5a3 3 0 0 1 5.8-1A4 4 0 0 1 20 11a4 4 0 0 1-2 7.5A3 3 0 0 1 12 18Z"/></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
  cloud: <><path d="M20 16.2A4.5 4.5 0 0 0 18 7.5a6.5 6.5 0 0 0-12.4 1A4 4 0 0 0 6 16.5h12"/></>,
  spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/></>,
  flame: <><path d="M12 22a7 7 0 0 0 7-7c0-4-3-6-4-10-2 2-3 4-3 6-2-1-3-3-3-5-3 3-4 6-4 9a7 7 0 0 0 7 7Z"/><path d="M12 22a3 3 0 0 0 3-3c0-2-2-3-3-5-1 2-3 3-3 5a3 3 0 0 0 3 3Z"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
  chart: <><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/></>,
  activity: <><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></>,
  message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/></>,
  moon: <><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,
  bookmark: <><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
  map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15m6-12v15"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z"/></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
  arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
}

export function AppIcon({name, size = 18}) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name] || iconPaths.grid}
    </svg>
  )
}

function NavigationGroup({title, links, onNavigate}) {
  return (
    <div className="sb-nav-group">
      <p className="sb-nav-label">{title}</p>
      {links.map((link) => (
        <NavLink
          end={link.to === '/admin' || link.to === '/dashboard'}
          key={link.to}
          to={link.to}
          aria-label={link.label}
          title={link.label}
          className={({isActive}) => `sb-nav-link${isActive ? ' is-active' : ''}`}
          onClick={onNavigate}
        >
          <AppIcon name={link.icon} size={17} />
          <span>{link.label}</span>
        </NavLink>
      ))}
    </div>
  )
}

function WorkspaceLayout() {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const {theme, setPreference} = useTheme()
  const {user, signOut} = useAuth()
  const navigate = useNavigate()
  const initials = user?.name?.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'SB'

  const handleSignOut = async () => {
    setLogoutError('')
    setLoggingOut(true)
    try {
      await signOut()
      navigate('/sign-in', {replace: true})
    } catch (error) {
      setLogoutError(getApiErrorMessage(error))
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className={`sb-workspace${sidebarCollapsed ? ' is-sidebar-collapsed' : ''}`}>
      <aside id="student-sidebar" className={`sb-sidebar${menuOpen ? ' is-open' : ''}`}>
        <Link className="sb-brand" to="/" aria-label="SkillBridge home">
          <span className="sb-brand-mark">S</span>
          <span>SkillBridge</span>
        </Link>
        <div className="sb-sidebar-scroll">
          <NavigationGroup title="Main" links={mainLinks} onNavigate={() => setMenuOpen(false)} />
          <NavigationGroup title="My learning" links={learningLinks} onNavigate={() => setMenuOpen(false)} />
          <NavigationGroup title="Community" links={communityLinks} onNavigate={() => setMenuOpen(false)} />
          <NavigationGroup title="Account" links={accountLinks} onNavigate={() => setMenuOpen(false)} />
        </div>
        <div className="sb-sidebar-bottom">
          <div className="sb-account">
            <span className="sb-avatar sb-avatar-small">{initials}</span>
            <span className="sb-account-copy"><strong>{user?.name || 'Guest learner'}</strong><small>{user?.email || 'Browse the catalog'}</small></span>
          </div>
        </div>
      </aside>

      <div className="sb-main">
        <header className="sb-topbar">
          <button className="sb-icon-button sb-menu-button" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-controls="student-sidebar" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            <AppIcon name="menu" size={20}/>
          </button>
          <button className="sb-icon-button sb-collapse-button" type="button" aria-label={sidebarCollapsed ? 'Expand dashboard navigation' : 'Collapse dashboard navigation'} title={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'} aria-controls="student-sidebar" aria-expanded={!sidebarCollapsed} onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}>
            <AppIcon name="menu" size={20}/>
          </button>
          <div className="sb-topbar-context">
            <span className="sb-topbar-kicker">LEARN. BUILD. GROW.</span>
            <span className="sb-topbar-title">Your learning workspace</span>
          </div>
          <div className="sb-topbar-actions">
            {user
              ? <span className="sb-preview-pill"><span/> Student workspace</span>
              : <Link className="sb-button sb-button-secondary sb-workspace-signin" to="/sign-in">Sign in</Link>}
            <button className="sb-icon-button" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setPreference(theme === 'dark' ? 'light' : 'dark')}>
              <AppIcon name={theme === 'dark' ? 'sun' : 'moon'}/>
            </button>
            {user && <Link className="sb-icon-button" to="/notifications" aria-label="Notifications"><AppIcon name="bell"/></Link>}
            {user
              ? <Link className="sb-topbar-avatar" to="/profile" aria-label={`Profile for ${user.name}`}>{initials}</Link>
              : <Link className="sb-topbar-avatar" to="/sign-in" aria-label="Sign in">?</Link>}
            {user && <button className="sb-topbar-signout" type="button" disabled={loggingOut} onClick={handleSignOut}>{loggingOut ? 'Signing out…' : 'Sign out'}</button>}
          </div>
        </header>
        {logoutError && <p className="sb-workspace-error" role="alert">{logoutError}</p>}
        <main key={location.pathname} className="sb-content"><Outlet /></main>
        <footer className="sb-footer"><span>SkillBridge · Learn. Build. Grow.</span><span>{user ? 'Your learning workspace' : 'Browse published learning resources'}</span></footer>
      </div>
    </div>
  )
}

export {WorkspaceLayout}
