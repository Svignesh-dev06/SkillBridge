import {Link, Outlet, useLocation} from 'react-router-dom'
import Navbar from '../components/Navbar'

export default function PublicLayout() {
  const location = useLocation()
  return (
    <div className="sb-public-page">
      <header className="sb-public-header"><Navbar/></header>
      <main key={location.pathname} className="sb-public-content"><Outlet/></main>
      <footer className="sb-public-footer">
        <Link to="/" className="sb-brand"><span className="sb-brand-mark">S</span><span>SkillBridge</span></Link>
        <span>Learn. Build. Grow.</span>
        <Link to="/help">Help center</Link>
      </footer>
    </div>
  )
}
