import { useEffect } from 'react'
import Navbar from '../components/Navbar'

const LEARNING_PATHS = [
  {
    id: 'fullstack',
    title: 'Full-Stack Web Development',
    description:
      'Master modern frontend interfaces, scalable backend APIs, and relational databases through production builds.',
    tags: ['React', 'Node.js', 'SQL'],
    duration: '16 Weeks',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="2.5" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <path d="M8 15l2 2 4-4" />
      </svg>
    ),
  },
  {
    id: 'datascience',
    title: 'Data Science & AI',
    description:
      'Learn statistical modeling, machine learning workflows, and Python data pipelines on real datasets.',
    tags: ['Python', 'ML', 'Pandas'],
    duration: '18 Weeks',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      </svg>
    ),
  },
  {
    id: 'devops',
    title: 'DevOps & Cloud Engineering',
    description:
      'Architect, containerize, and automate resilient cloud infrastructure with industry-standard deployment tools.',
    tags: ['AWS', 'Docker', 'CI/CD'],
    duration: '14 Weeks',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
      </svg>
    ),
  },
  {
    id: 'marketing',
    title: 'Digital Marketing & Growth',
    description:
      'Drive measurable user acquisition using technical SEO, performance campaigns, and conversion analytics.',
    tags: ['SEO', 'Analytics', 'Growth'],
    duration: '12 Weeks',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        <polyline points="16 7 22 7 22 13" />
      </svg>
    ),
  },
]

const WHY_CARDS = [
  {
    metric: '12+',
    label: 'Portfolio Projects',
    title: 'Project-Based Learning',
    description:
      'Ship real-world applications and architecture reviews that prove your engineering depth to hiring teams.',
  },
  {
    metric: '1:1',
    label: 'Weekly Live Mentoring',
    title: 'Direct Industry Mentorship',
    description:
      'Get code reviews, debugging guidance, and career strategy directly from senior engineers and leads.',
  },
  {
    metric: '94%',
    label: 'Career Placement Rate',
    title: 'Dedicated Career Launch',
    description:
      'Structured mock interviews, portfolio polish, and direct referrals to our partner hiring network.',
  },
]

const STEPS = [
  {
    num: '01',
    title: 'Choose Your Path',
    description:
      'Select a structured career track tailored to your background and target engineering or growth role.',
  },
  {
    num: '02',
    title: 'Build Real Projects',
    description:
      'Collaborate on real-world developer briefs with weekly mentor feedback and production standards.',
  },
  {
    num: '03',
    title: 'Launch Your Career',
    description:
      'Graduate with a verified portfolio, technical interview readiness, and direct hiring introductions.',
  },
]

const ALUMNI_COMPANIES = [
  'Google',
  'Amazon',
  'Microsoft',
  'Meta',
  'Stripe',
  'Netflix',
  'Zoho',
  'Cognizant',
  'NVIDIA',
  'Adobe',
]

function AlumniLogo({ company }) {
  const logoContent = {
    Google: (
      <span className="google-logo">
        <span aria-hidden="true">
          <span className="google-blue">G</span>
          <span className="google-red">o</span>
          <span className="google-yellow">o</span>
          <span className="google-blue">g</span>
          <span className="google-green">l</span>
          <span className="google-red">e</span>
        </span>
      </span>
    ),
    Amazon: (
      <span className="amazon-logo">
        <span className="amazon-wordmark" aria-hidden="true">amazon</span>
        <svg aria-hidden="true" viewBox="0 0 64 12">
          <path d="M5 3c15 8 38 8 53 0M51 2l7 1-3 6" />
        </svg>
      </span>
    ),
    Microsoft: (
      <span className="microsoft-logo">
        <span className="microsoft-mark" aria-hidden="true">
          <i /><i /><i /><i />
        </span>
        <span>Microsoft</span>
      </span>
    ),
    Meta: (
      <span className="meta-logo">
        <span aria-hidden="true">&infin;</span>
        <span>Meta</span>
      </span>
    ),
    Stripe: <span className="stripe-logo">stripe</span>,
    Netflix: <span className="netflix-logo">NETFLIX</span>,
    Zoho: (
      <span className="zoho-logo" aria-hidden="true">
        <span className="zoho-red">Z</span>
        <span className="zoho-blue">O</span>
        <span className="zoho-green">H</span>
        <span className="zoho-orange">O</span>
      </span>
    ),
    Cognizant: (
      <span className="cognizant-logo">
        <span className="cognizant-mark" aria-hidden="true" />
        <span>cognizant</span>
      </span>
    ),
    NVIDIA: (
      <span className="nvidia-logo">
        <svg className="nvidia-mark" aria-hidden="true" viewBox="0 0 24 24">
          <path d="M3 12c4.5-6 13.5-6 18 0-4.5 6-13.5 6-18 0Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <span>NVIDIA</span>
      </span>
    ),
    Adobe: (
      <span className="adobe-logo">
        <svg className="adobe-mark" aria-hidden="true" viewBox="0 0 24 24">
          <path d="M2 21 9.5 3h5L22 21h-5l-5-12-5 12H2Z" />
          <path d="M9 17h6" />
        </svg>
        <span>Adobe</span>
      </span>
    ),
  }[company]

  return (
    <span
      className="company-logo"
      role="img"
      aria-label={company}
    >
      {logoContent}
    </span>
  )
}

function Home() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return

    const sections = document.querySelectorAll('.main-container > section, .main-container > footer')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )

    sections.forEach((section) => {
      section.classList.add('scroll-reveal')
      observer.observe(section)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <div className="page-wrapper">
      <div className="main-container">
        {/* Full-Viewport First Fold: Zip-Exact Abstract Blurred Gradient Wave Hero + Navbar */}
        <div className="first-fold">
          {/* Abstract Blurred Gradient Waves (Dual Cobalt-to-Cyan Moving Color Ribbons) */}
          <div className="wave-bg" aria-hidden="true">
            <div className="hero-glow-orb orb-left" />
            <div className="hero-glow-orb orb-right" />
            <div className="hero-glow-orb orb-center" />
            <svg
              className="blurred-wave-svg"
              viewBox="0 0 1440 900"
              preserveAspectRatio="xMidYMid slice"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="leftWaveGrad" x1="0%" y1="15%" x2="85%" y2="100%">
                  <stop offset="0%" stopColor="#0052FF" />
                  <stop offset="35%" stopColor="#0A7BFF" />
                  <stop offset="68%" stopColor="#35D4FF" />
                  <stop offset="100%" stopColor="#1496FF" />
                </linearGradient>

                <linearGradient id="rightWaveGrad" x1="20%" y1="0%" x2="100%" y2="85%">
                  <stop offset="0%" stopColor="#199EFF" />
                  <stop offset="42%" stopColor="#45DDFF" />
                  <stop offset="76%" stopColor="#0564FF" />
                  <stop offset="100%" stopColor="#0052FF" />
                </linearGradient>

                <filter id="waveAuraBlur" x="-40%" y="-40%" width="180%" height="180%" filterUnits="userSpaceOnUse">
                  <feGaussianBlur stdDeviation="32" />
                </filter>

                <filter id="waveCoreBlur" x="-40%" y="-40%" width="180%" height="180%" filterUnits="userSpaceOnUse">
                  <feGaussianBlur stdDeviation="18" />
                </filter>
              </defs>

              {/* Left-to-Bottom-Center Blurred Wave */}
              <g className="wave-group wave-left">
                <path
                  d="M -120,255 C 120,245 280,270 305,455 C 325,605 495,540 585,705 C 655,830 715,910 770,985"
                  fill="none"
                  stroke="url(#leftWaveGrad)"
                  strokeWidth="175"
                  strokeLinecap="round"
                  opacity="0.76"
                  filter="url(#waveAuraBlur)"
                />
                <path
                  d="M -110,255 C 125,245 278,275 305,455 C 328,605 492,542 585,705 C 655,828 712,908 765,980"
                  fill="none"
                  stroke="url(#leftWaveGrad)"
                  strokeWidth="92"
                  strokeLinecap="round"
                  opacity="0.94"
                  filter="url(#waveCoreBlur)"
                />
              </g>

              {/* Top-Right-to-Right-Edge Blurred Wave (flows softly behind top nav links) */}
              <g className="wave-group wave-right">
                <path
                  d="M 755,-75 C 835,100 845,255 1015,275 C 1175,295 1030,490 1185,595 C 1295,670 1410,675 1560,675"
                  fill="none"
                  stroke="url(#rightWaveGrad)"
                  strokeWidth="180"
                  strokeLinecap="round"
                  opacity="0.76"
                  filter="url(#waveAuraBlur)"
                />
                <path
                  d="M 760,-70 C 838,100 848,255 1015,275 C 1172,295 1032,490 1185,595 C 1295,668 1408,674 1555,675"
                  fill="none"
                  stroke="url(#rightWaveGrad)"
                  strokeWidth="95"
                  strokeLinecap="round"
                  opacity="0.94"
                  filter="url(#waveCoreBlur)"
                />
              </g>
            </svg>
          </div>

          <Navbar />

          {/* Centered Minimalist Hero Typography */}
          <section id="home" className="hero-section">
            <div className="hero-content">
              <h1 className="hero-title">SkillBridge</h1>
              <p className="hero-kicker">LEARN &bull; BUILD &bull; BRIDGE THE GAP</p>
              <p className="hero-subtitle">
                Empowering students to master Full-Stack Development, Data Science,
                DevOps, and Digital Marketing through real-world project-based learning.
              </p>
              <div className="hero-actions">
                <a href="#courses" className="btn-primary">
                  Explore Paths
                </a>
                <a href="#about" className="btn-secondary">
                  Learn More
                </a>
              </div>
            </div>

            <a href="#domains" className="scroll-indicator" aria-label="Scroll to explore">
              <span>SCROLL</span>
              <span className="scroll-line" />
            </a>
          </section>
        </div>

        {/* Domain Focus Strip */}
        <section id="domains" className="badges-strip">
          <div className="domain-pills">
            <a href="#courses" className="pill">
              <span className="dot" /> Full-Stack Development
            </a>
            <a href="#courses" className="pill">
              <span className="dot" /> Data Science &amp; AI
            </a>
            <a href="#courses" className="pill">
              <span className="dot" /> DevOps &amp; Cloud
            </a>
            <a href="#courses" className="pill">
              <span className="dot" /> Digital Marketing
            </a>
          </div>
          <div className="tagline-pill">
            Project-Based Tech Learning for Students &bull; Your Bridge From Education to Career
          </div>
        </section>

        {/* Explore Learning Paths */}
        <section id="courses" className="paths-section">
          <div className="section-ambient-glow glow-top-left" aria-hidden="true" />
          <div className="section-inner">
            <p className="section-eyebrow">LEARNING PATHS</p>
            <h2 className="section-title">Explore Our Career Tracks</h2>
            <p className="section-subtitle">
              Structured, hands-on programs designed around modern industry stacks.
            </p>

            <div className="paths-grid">
              {LEARNING_PATHS.map((path) => (
                <article key={path.id} id={path.id} className="path-card">
                  <div>
                    <div className="card-top-row">
                      <div className="card-icon">{path.icon}</div>
                      <span className="card-duration">{path.duration}</span>
                    </div>
                    <h3>{path.title}</h3>
                    <p>{path.description}</p>
                  </div>

                  <div>
                    <div className="tech-tags">
                      {path.tags.map((tag) => (
                        <span key={tag} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <a href="#get-started" className="card-link">
                      Explore Path <span aria-hidden="true">&rarr;</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Why SkillBridge Section */}
        <section id="about" className="why-section">
          <div className="section-inner">
            <p className="section-eyebrow">WHY SKILLBRIDGE</p>
            <h2 className="section-title">Built for Next-Gen Tech Talent</h2>
            <p className="section-subtitle">
              Every track pairs real production work with senior mentorship and placement support.
            </p>

            <div className="why-grid">
              {WHY_CARDS.map((card) => (
                <article key={card.title} className="why-card">
                  <div className="why-metric-row">
                    <span className="why-metric">{card.metric}</span>
                    <span className="why-label">{card.label}</span>
                  </div>
                  <h4>{card.title}</h4>
                  <p>{card.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="how-section">
          <div className="section-inner">
            <p className="section-eyebrow">HOW IT WORKS</p>
            <h2 className="section-title">Your 3-Step Journey</h2>
            <p className="section-subtitle">
              A focused path from foundational concepts to your first tech role.
            </p>

            <div className="steps-grid">
              {STEPS.map((step) => (
                <div key={step.num} className="step-item">
                  <div className="step-header">
                    <span className="step-num">{step.num}</span>
                    <span className="step-divider" />
                  </div>
                  <h4>{step.title}</h4>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Trusted By Section */}
        <section className="trusted-section">
          <div className="section-inner">
            <p className="section-eyebrow">TRUSTED BY ALUMNI AT LEADING TEAMS</p>
            <div className="logos-row" role="group" aria-label="Companies employing SkillBridge alumni">
              <div className="logos-track">
                {[false, true].map((isDuplicate) => (
                  <div
                    className="logos-set"
                    aria-hidden={isDuplicate ? 'true' : undefined}
                    key={isDuplicate ? 'duplicate' : 'primary'}
                  >
                    {ALUMNI_COMPANIES.map((company) => (
                      <AlumniLogo company={company} key={company} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Closing Blurred Gradient CTA Banner */}
        <section id="get-started" className="cta-section">
          <div className="cta-wave-bg" aria-hidden="true">
            <svg viewBox="0 0 1200 360" preserveAspectRatio="none">
              <defs>
                <linearGradient id="ctaWaveGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#0052FF" />
                  <stop offset="50%" stopColor="#35D4FF" />
                  <stop offset="100%" stopColor="#0A7BFF" />
                </linearGradient>
                <filter id="ctaBlur" x="-30%" y="-40%" width="160%" height="180%" filterUnits="userSpaceOnUse">
                  <feGaussianBlur stdDeviation="44" />
                </filter>
              </defs>
              <path
                d="M -60,260 C 220,90 420,310 640,170 C 860,30 1020,250 1260,120"
                fill="none"
                stroke="url(#ctaWaveGrad)"
                strokeWidth="115"
                strokeLinecap="round"
                opacity="0.45"
                filter="url(#ctaBlur)"
              />
            </svg>
          </div>

          <div className="cta-content">
            <p className="section-eyebrow">START YOUR JOURNEY</p>
            <h2 className="cta-title">Ready to Bridge the Gap?</h2>
            <p className="cta-subtitle">
              Join thousands of students building real-world projects and launching modern tech careers.
            </p>
            <div className="hero-actions">
              <a href="#courses" className="btn-primary">
                Get Started Free
              </a>
              <a href="#help" className="btn-secondary">
                Explore Syllabus
              </a>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer id="help" className="footer">
          <div className="footer-top">
            <div className="footer-brand">
              <a href="#home" className="brand">
                <span className="brand-dot" aria-hidden="true">
                  <svg
                    width="14"
                    height="14"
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
              <p>
                Bridging the gap between university education and modern tech careers.
              </p>
            </div>

            <div className="footer-links-grid">
              <div className="footer-col">
                <h5>Programs</h5>
                <a href="#fullstack">Full-Stack</a>
                <a href="#datascience">Data Science</a>
                <a href="#devops">DevOps &amp; Cloud</a>
                <a href="#marketing">Marketing</a>
              </div>
              <div className="footer-col">
                <h5>Resources</h5>
                <a href="#courses">Syllabus</a>
                <a href="#courses">Projects</a>
                <a href="#about">Mentorship</a>
                <a href="#get-started">Community</a>
              </div>
              <div className="footer-col">
                <h5>Company</h5>
                <a href="#about">About Us</a>
                <a href="#get-started">Careers</a>
                <a href="#help">Contact</a>
              </div>
              <div className="footer-col">
                <h5>Legal</h5>
                <a href="#help">Privacy Policy</a>
                <a href="#help">Terms of Service</a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>&copy; 2026 SkillBridge. All rights reserved.</span>
            <div className="social-icons">
              <a href="#home" aria-label="X / Twitter">X</a>
              <a href="#home" aria-label="LinkedIn">in</a>
              <a href="#home" aria-label="GitHub">gh</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default Home
