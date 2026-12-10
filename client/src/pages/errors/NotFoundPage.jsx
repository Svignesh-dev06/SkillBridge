import {Link} from 'react-router-dom'
import {AppIcon} from '../../components/WorkspaceLayout'

export function NotFoundPage({inline = false}) {
  return (
    <div className={inline ? 'sb-not-found sb-not-found-inline' : 'sb-not-found'}>
      <span className="sb-not-found-code">404</span><h1>This page isn’t here</h1><p>The page may have moved, or the link may be incorrect.</p><Link className="sb-button sb-button-primary" to="/">Back to SkillBridge <AppIcon name="arrow" size={15}/></Link>
    </div>
  )
}
