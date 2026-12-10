import {useEffect, useState} from 'react'
import {Link, useLocation, useNavigate} from 'react-router-dom'
import HeroBackground from '../../components/HeroBackground'
import {AppIcon} from '../../components/WorkspaceLayout'
import {useAuth} from '../../hooks/useAuth'
import {getApiErrorMessage} from '../../lib/api'

export function AuthPage({mode}) {
  const navigate = useNavigate()
  const location = useLocation()
  const {user, loading, register, signIn} = useAuth()
  const isRegister = mode === 'register'
  const isRecovery = mode === 'recovery'
  const isReset = mode === 'reset'
  const isSignIn = !isRegister && !isRecovery && !isReset
  const [showPassword, setShowPassword] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const title = isRecovery ? 'Forgot your password?' : isReset ? 'Choose a new password' : isRegister ? 'Create your account' : 'Welcome back'
  const [notice, setNotice] = useState(null)
  const [googleNotice, setGoogleNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedAuth, setSubmittedAuth] = useState(false)

  useEffect(() => {
    if (!loading && user && !submittedAuth && (isSignIn || isRegister)) {
      navigate(user.role === 'admin' ? '/admin' : '/dashboard', {replace: true})
    }
  }, [isRegister, isSignIn, loading, navigate, submittedAuth, user])

  const submit = async (event) => {
    event.preventDefault()
    setNotice(null)
    if (isReset && password !== confirmPassword) {
      setNotice({type: 'error', message: 'The passwords do not match. Please check both fields.'})
      return
    }
    if (!isSignIn && !isRegister) {
      setNotice({type: 'error', message: 'Password recovery is not available yet. No reset request was sent.'})
      return
    }

    const formData = new FormData(event.currentTarget)
    const credentials = {
      email: String(formData.get('email') || '').trim(),
      password: String(formData.get('password') || ''),
    }
    if (isRegister) credentials.name = String(formData.get('name') || '').trim()

    setSubmitting(true)
    setSubmittedAuth(true)
    try {
      const signedInUser = isRegister ? await register(credentials) : await signIn(credentials)
      const requestedPath = location.state?.from?.pathname
      const defaultPath = signedInUser.role === 'admin' ? '/admin' : '/dashboard'
      const canReturnToPath = requestedPath
        && requestedPath !== '/sign-in'
        && requestedPath !== '/register'
        && (signedInUser.role === 'admin' ? requestedPath.startsWith('/admin') : !requestedPath.startsWith('/admin'))
      navigate(canReturnToPath ? requestedPath : defaultPath, {replace: true})
    } catch (requestError) {
      setSubmittedAuth(false)
      setNotice({type: 'error', message: getApiErrorMessage(requestError)})
    } finally {
      setSubmitting(false)
    }
  }

  const authForm = (
    <form className="sb-auth-form" onSubmit={submit}>
      {isRegister && <label>Full name<input name="name" autoComplete="name" required minLength="2" maxLength="80" placeholder="Your name"/></label>}
      {!isReset && <label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="you@example.com"/></label>}
      {!isRecovery && <label>{isReset ? 'New password' : 'Password'}<span className="sb-password-field"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={isRegister || isReset ? 'new-password' : 'current-password'} required minLength="8" maxLength="72" placeholder="At least 8 characters" value={isReset ? password : undefined} onChange={isReset ? (event) => setPassword(event.target.value) : undefined}/><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? 'Hide' : 'Show'}</button></span></label>}
      {isReset && <label>Confirm new password<input type={showPassword ? 'text' : 'password'} required minLength="8" placeholder="Enter your new password again" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)}/></label>}
      {isSignIn && <div className="sb-auth-inline"><label className="sb-checkbox-label"><input type="checkbox"/> Remember me</label><Link to="/forgot-password">Forgot password?</Link></div>}
      <button className="sb-button sb-button-primary sb-button-full" type="submit" disabled={submitting}>{submitting ? 'Please wait…' : isRecovery ? 'Continue' : isReset ? 'Update password' : isRegister ? 'Create account' : 'Sign in'} <AppIcon name="arrow" size={16}/></button>
      {notice && <p className={`sb-form-message${notice.type === 'error' ? ' is-error' : ''}`} role={notice.type === 'error' ? 'alert' : 'status'}>{notice.message}</p>}
    </form>
  )

  const authSwitch = isRecovery || isReset
    ? <button type="button" onClick={() => navigate('/sign-in')}>Return to sign in</button>
    : isRegister
      ? <span>Already have an account? <Link to="/sign-in">Sign in</Link></span>
      : <span>New to SkillBridge? <Link to="/register">Create an account</Link></span>

  return (
    <main key={location.pathname} className={`sb-auth-page${isSignIn ? ' sb-auth-signin-page' : ''}`}>
      <HeroBackground/>
      {isSignIn ? (
        <>
        <div className="sb-auth-signin-layout">
          <section className="sb-auth-visual">
            <Link className="sb-brand sb-auth-brand" to="/" aria-label="SkillBridge Home">
              <span className="sb-brand-mark" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 16H21M6 7V17M18 7V17M6 8C9 12.5 15 12.5 18 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span>SKILLBRIDGE</span>
            </Link>
            <div className="sb-auth-visual-copy">
              <p className="sb-auth-visual-kicker">LEARN. BUILD. GROW.</p>
              <h2>Hello,<br/><span>welcome!</span></h2>
              <p>Pick up where you left off. Your next skill, project, and opportunity are waiting.</p>
              <div className="sb-auth-visual-tags"><span>LEARN</span><i/><span>BUILD</span><i/><span>GROW</span></div>
            </div>
            <div className="sb-auth-visual-footer"><span>YOUR LEARNING JOURNEY</span><span>One step at a time</span></div>
          </section>
          <section className="sb-auth-card sb-auth-signin-card">
            <Link className="sb-auth-back" to="/">← Back to SkillBridge</Link>
            <div className="sb-auth-signin-heading">
              <p className="sb-eyebrow">STUDENT ACCESS</p>
              <h1>Welcome back</h1>
              <p className="sb-auth-intro">Sign in to continue your learning journey.</p>
            </div>
            {authForm}
            <div className="sb-auth-divider"><span>OR</span></div>
            <button className="sb-google-signin" type="button" onClick={() => setGoogleNotice('Google sign-in is not configured here. Use your email and password.')}>
              <svg aria-hidden="true" viewBox="0 0 48 48">
                <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.9-.4-4.3H24v8.1h11c-.5 2.6-2 4.8-4.3 6.3l7 5.4c4.1-3.8 6.5-9.3 6.5-15.5z"/>
                <path fill="#34A853" d="M24 44c5.9 0 10.8-2 14.4-5.3l-7-5.4c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-8.9l-7.2 5.6C8.2 39.2 15.5 44 24 44z"/>
                <path fill="#FBBC05" d="M11.8 26.5c-.5-1.4-.8-2.9-.8-4.5s.3-3.1.8-4.5l-7.2-5.6C3.2 15 2.4 18.4 2.4 22s.8 7 2.2 10.1l7.2-5.6z"/>
                <path fill="#EA4335" d="M24 8.6c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.8 2 29.9 0 24 0 15.5 0 8.2 4.8 4.6 11.9l7.2 5.6C13.5 12.4 18.3 8.6 24 8.6z"/>
              </svg>
              <span>Continue with Google</span>
            </button>
            {googleNotice && <p className="sb-google-signin-notice" role="status">{googleNotice}</p>}
            <div className="sb-auth-switch">{authSwitch}</div>
          </section>
        </div>
        </>
      ) : (
        <>
          <Link className="sb-brand sb-auth-brand" to="/"><span className="sb-brand-mark">S</span><span>SkillBridge</span></Link>
          <section className="sb-auth-card">
            <Link className="sb-auth-back" to="/">← Back to SkillBridge</Link>
            <p className="sb-eyebrow">LEARN. BUILD. GROW.</p>
            <h1>{title}</h1>
            <p className="sb-auth-intro">{isRecovery ? 'Enter your email to preview the password recovery flow.' : isReset ? 'Create a new password. Reset links will be available after authentication is connected.' : 'Create a space for your learning journey.'}</p>
            {authForm}
            <div className="sb-auth-switch">{authSwitch}</div>
            {(isRecovery || isReset) && <p className="sb-auth-intro" role="status">Recovery is not connected. No reset email or password update will be sent.</p>}
          </section>
          <p className="sb-auth-foot">Build skills with a clear next step.</p>
        </>
      )}
    </main>
  )
}
