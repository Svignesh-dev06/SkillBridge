import { useState } from 'react'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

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
          <a href="#courses">COURSES</a>
          <a href="#about">ABOUT US</a>
          <a href="#help">HELP CENTER</a>
        </nav>

        <a href="#get-started" className="btn-signin">
          SIGN IN
        </a>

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
          <a href="#get-started" className="mobile-signin" onClick={() => setMenuOpen(false)}>
            SIGN IN
          </a>
        </div>
      )}
    </header>
  )
}

export default Navbar
