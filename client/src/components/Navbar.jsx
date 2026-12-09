import { useState } from 'react'
import {Link} from 'react-router-dom'

const WORKSPACE_GROUPS = [
  {
    title: 'Start learning',
    links: [
      {label: 'Dashboard', to: '/dashboard'},
      {label: 'Career explorer', to: '/careers'},
      {label: 'Course library', to: '/courses'},
      {label: 'Project hub', to: '/projects'},
    ],
  },
  {
    title: 'Your learning',
    links: [
      {label: 'Progress', to: '/progress'},
      {label: 'Bookmarks', to: '/bookmarks'},
      {label: 'Community', to: '/community'},
      {label: 'Notifications', to: '/notifications'},
      {label: 'Profile', to: '/profile'},
      {label: 'Settings', to: '/settings'},
    ],
  },
  {
    title: 'Admin preview',
    links: [
      {label: 'Admin overview', to: '/admin'},
      {label: 'Users', to: '/admin/users'},
      {label: 'Course management', to: '/admin/courses'},
      {label: 'Path management', to: '/admin/career-paths'},
      {label: 'Roadmap management', to: '/admin/roadmaps'},
      {label: 'Project management', to: '/admin/projects'},
      {label: 'Reports', to: '/admin/reports'},
    ],
  },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [exploreOpen, setExploreOpen] = useState(false)

  const closeExploreMenu = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setExploreOpen(false)
    }
  }

  return (
    <header className="navbar">
      <a href="#home" className="brand" aria-label="SkillBridge Home">
        <span className="brand-dot" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3 16H21M6 7V17M18 7V17M6 8C9 12.5 15 12.5 18 8"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="brand-name">SKILLBRIDGE</span>
      </a>

      <div className="nav-right">
        <nav className="nav-links" aria-label="Primary Navigation">
          <a href="#home">HOME</a>
          <div className="sb-home-nav-explore" onBlur={closeExploreMenu}>
            <button
              type="button"
              className="sb-home-nav-trigger"
              aria-expanded={exploreOpen}
              aria-controls="sb-home-workspace-menu"
              onClick={() => setExploreOpen((open) => !open)}
            >
              EXPLORE <span aria-hidden="true">⌄</span>
            </button>
            {exploreOpen && (
              <div className="sb-home-nav-dropdown" id="sb-home-workspace-menu">
                <a className="sb-home-section-link" href="#courses" onClick={() => setExploreOpen(false)}>
                  Learning paths on this page
                </a>
                <div className="sb-home-nav-groups">
                  {WORKSPACE_GROUPS.map((group) => (
                    <div className="sb-home-nav-group" key={group.title}>
                      <p>{group.title}</p>
                      {group.links.map((link) => (
                        <Link to={link.to} key={link.to} onClick={() => setExploreOpen(false)}>
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <a href="#about">ABOUT US</a>
          <a href="#help">HELP CENTER</a>
        </nav>

        <Link to="/sign-in" className="btn-signin">
          SIGN IN
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className={menuOpen ? 'bar bar-top open' : 'bar bar-top'} />
          <span className={menuOpen ? 'bar bar-bottom open' : 'bar bar-bottom'} />
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          <a href="#home" onClick={() => setMenuOpen(false)}>HOME</a>
          <a href="#courses" onClick={() => setMenuOpen(false)}>COURSES</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>ABOUT US</a>
          <a href="#help" onClick={() => setMenuOpen(false)}>HELP CENTER</a>
          <div className="sb-home-mobile-pages">
            {WORKSPACE_GROUPS.map((group) => (
              <div className="sb-home-mobile-group" key={group.title}>
                <p>{group.title}</p>
                {group.links.map((link) => (
                  <Link to={link.to} key={link.to} onClick={() => setMenuOpen(false)}>
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <Link to="/sign-in" className="mobile-signin" onClick={() => setMenuOpen(false)}>
            SIGN IN
          </Link>
        </div>
      )}
    </header>
  )
}

export default Navbar
