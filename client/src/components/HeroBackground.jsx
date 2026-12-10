export default function HeroBackground() {
  return (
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
  )
}
