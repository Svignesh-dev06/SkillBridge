import {Navigate, Outlet, useLocation} from 'react-router-dom'
import {useAuth} from '../hooks/useAuth'

function SessionMessage({title, message, action}) {
  return (
    <main className="sb-auth-gate">
      <section className="sb-panel">
        <p className="sb-eyebrow">SKILLBRIDGE ACCOUNT</p>
        <h1>{title}</h1>
        <p>{message}</p>
        {action}
      </section>
    </main>
  )
}

function RouteGate({role}) {
  const {user, loading, error, refreshSession} = useAuth()
  const location = useLocation()

  if (loading) {
    return <SessionMessage title="Checking your session" message="Please wait while we securely restore your account."/>
  }
  if (error) {
    return (
      <SessionMessage
        title="We couldn’t verify your session"
        message={error}
        action={<button className="sb-button sb-button-primary" type="button" onClick={() => refreshSession().catch(() => {})}>Try again</button>}
      />
    )
  }
  if (!user) {
    return <Navigate to="/sign-in" state={{from: location}} replace/>
  }
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace/>
  }
  return <Outlet/>
}

export function RequireStudent() {
  return <RouteGate role="student"/>
}

export function RequireAdmin() {
  return <RouteGate role="admin"/>
}
