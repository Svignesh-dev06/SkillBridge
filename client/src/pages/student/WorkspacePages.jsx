import {useState} from 'react'
import {Link, useNavigate, useParams} from 'react-router-dom'
import {AppIcon} from '../../components/WorkspaceLayout'
import {EmptyState, PageHeading, SectionHeading} from '../../components/ui/WorkspaceUI'
import {useAuth} from '../../hooks/useAuth'
import {useApiQuery} from '../../hooks/useApiQuery'
import {api, getApiErrorMessage} from '../../lib/api'
import {useTheme} from '../../hooks/useTheme'

function Feedback({loading, error, retry}) {
  if (loading) return <p className="sb-page-state" role="status">Loading your account data…</p>
  if (error) return <div className="sb-page-state sb-page-state-error" role="alert"><p>{error}</p>{retry && <button className="sb-button sb-button-secondary" type="button" onClick={retry}>Try again</button>}</div>
  return null
}

function useMutationMessage() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const run = async (action, successMessage) => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const value = await action()
      setNotice(successMessage)
      return value
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
      return null
    } finally {
      setBusy(false)
    }
  }
  return {busy, error, notice, run}
}

export function BookmarksPage() {
  const {data, loading, error, retry} = useApiQuery('/bookmarks', {limit: 50})
  const mutation = useMutationMessage()
  const bookmarks = data?.bookmarks || []
  const remove = async (bookmark) => {
    const result = await mutation.run(() => api.delete(`/bookmarks/${bookmark._id}`), 'Bookmark removed.')
    if (result) retry()
  }
  return <>
    <PageHeading eyebrow="SAVED FOR LATER" title="Your bookmarks" description="Return to the published resources you saved." action={<Link className="sb-button sb-button-primary" to="/courses">Explore learning <AppIcon name="arrow" size={15}/></Link>}/>
    <Feedback loading={loading} error={error} retry={retry}/>
    {(mutation.error || mutation.notice) && <p className={`sb-form-message${mutation.error ? ' is-error' : ''}`} role={mutation.error ? 'alert' : 'status'}>{mutation.error || mutation.notice}</p>}
    {!loading && !error && (bookmarks.length ? <div className="sb-learning-list">{bookmarks.filter((bookmark) => bookmark.item).map((bookmark) => <article className="sb-panel sb-learning-row" key={bookmark._id}>
      <span className="sb-provider-mark"><AppIcon name={bookmark.itemType === 'career' ? 'compass' : bookmark.itemType === 'project' ? 'layers' : 'book'}/></span>
      <div className="sb-learning-row-main"><span className="sb-card-category">{bookmark.itemType}</span><h2>{bookmark.item.title}</h2><p>{bookmark.item.shortDescription || bookmark.item.description}</p></div>
      <div className="sb-detail-actions"><Link className="sb-button sb-button-secondary" to={`/${bookmark.itemType === 'career' ? 'careers' : `${bookmark.itemType}s`}/${bookmark.item.slug}`}>Open <AppIcon name="arrow" size={15}/></Link><button className="sb-button sb-button-secondary" type="button" disabled={mutation.busy} onClick={() => remove(bookmark)}>Remove</button></div>
    </article>)}</div> : <EmptyState title="No bookmarks yet" description="Save published careers, courses, or projects to find them here."/>)}
  </>
}

export function CommunityPage() {
  const [page, setPage] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Questions')
  const [content, setContent] = useState('')
  const query = useApiQuery('/community/posts', {page, limit: 10, sort: 'newest'})
  const mutation = useMutationMessage()
  const submit = async (event) => {
    event.preventDefault()
    const created = await mutation.run(() => api.post('/community/posts', {title, category, content, tags: []}), 'Your post was published.')
    if (created) {
      setTitle('')
      setContent('')
      setShowForm(false)
      setPage(1)
      query.retry()
    }
  }
  const posts = query.data?.posts || []
  return <>
    <PageHeading eyebrow="LEARN TOGETHER" title="Community" description="Ask questions, share progress, and learn with other SkillBridge students." action={<button className="sb-button sb-button-primary" type="button" onClick={() => setShowForm((open) => !open)}>{showForm ? 'Close' : 'Start a discussion'} <AppIcon name="arrow" size={15}/></button>}/>
    {showForm && <form className="sb-panel sb-reply-form" onSubmit={submit}><label htmlFor="post-title">Discussion title<input id="post-title" value={title} maxLength={180} required onChange={(event) => setTitle(event.target.value)}/></label><label htmlFor="post-category">Category<input id="post-category" value={category} maxLength={80} required onChange={(event) => setCategory(event.target.value)}/></label><label htmlFor="post-content">Your post<textarea id="post-content" value={content} maxLength={10000} rows={5} required onChange={(event) => setContent(event.target.value)}/></label><button className="sb-button sb-button-primary" type="submit" disabled={mutation.busy}>{mutation.busy ? 'Publishing…' : 'Publish discussion'}</button></form>}
    {(mutation.error || mutation.notice) && <p className={`sb-form-message${mutation.error ? ' is-error' : ''}`} role={mutation.error ? 'alert' : 'status'}>{mutation.error || mutation.notice}</p>}
    <Feedback loading={query.loading} error={query.error} retry={query.retry}/>
    {!query.loading && !query.error && (posts.length ? <div className="sb-community-layout"><div className="sb-community-feed">{posts.map((post) => <article className="sb-panel sb-community-post" key={post._id}><div className="sb-post-author"><span className="sb-avatar">{post.author?.name?.slice(0, 2).toUpperCase() || 'SB'}</span><div><strong>{post.author?.name || 'SkillBridge learner'}</strong><small>{post.category} · {new Date(post.createdAt).toLocaleDateString()}</small></div></div><h2>{post.title}</h2><p>{post.content}</p><div className="sb-post-foot"><span>{post.commentCount || 0} replies</span><span>{post.likeCount || 0} likes</span><Link className="sb-text-link" to={`/community/${post._id}`}>Open discussion <AppIcon name="arrow" size={15}/></Link></div></article>)}
      {query.data?.pagination?.totalPages > 1 && <nav className="sb-pagination" aria-label="Community pages"><button className="sb-button sb-button-secondary" type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {query.data.pagination.totalPages}</span><button className="sb-button sb-button-secondary" type="button" disabled={page >= query.data.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</button></nav>}</div><aside className="sb-panel sb-community-aside"><span className="sb-card-category">COMMUNITY GUIDELINES</span><h3>Make this a welcoming space</h3><ul><li>Be kind and constructive.</li><li>Share context when asking for help.</li><li>Respect privacy and intellectual property.</li></ul></aside></div> : <EmptyState title="No published discussions yet" description="Start a discussion to help build the SkillBridge community."/>)}
  </>
}

export function DiscussionPage() {
  const {slug: postId} = useParams()
  const postQuery = useApiQuery(`/community/posts/${postId}`)
  const commentsQuery = useApiQuery(`/community/posts/${postId}/comments`, {limit: 50})
  const {user} = useAuth()
  const [reply, setReply] = useState('')
  const mutation = useMutationMessage()
  const post = postQuery.data?.post
  const comments = commentsQuery.data?.comments || []
  const liked = Boolean(user && post?.likes?.some((id) => String(id) === String(user.id)))
  const submitReply = async (event) => {
    event.preventDefault()
    const result = await mutation.run(() => api.post(`/community/posts/${postId}/comments`, {content: reply}), 'Your reply was added.')
    if (result) { setReply(''); commentsQuery.retry(); postQuery.retry() }
  }
  const toggleLike = () => mutation.run(() => api({method: liked ? 'delete' : 'post', url: `/community/posts/${postId}/like`}), liked ? 'Like removed.' : 'Post liked.').then((result) => result && postQuery.retry())
  return <>
    <div className="sb-breadcrumb"><Link to="/community">Community</Link><span>/</span><span>Discussion</span></div>
    <Feedback loading={postQuery.loading} error={postQuery.error} retry={postQuery.retry}/>
    {!postQuery.loading && !postQuery.error && post && <article className="sb-panel sb-discussion"><div className="sb-post-author"><span className="sb-avatar">{post.author?.name?.slice(0, 2).toUpperCase() || 'SB'}</span><div><strong>{post.author?.name || 'SkillBridge learner'}</strong><small>{post.category} · {new Date(post.createdAt).toLocaleDateString()}</small></div></div><h1>{post.title}</h1><p>{post.content}</p><div className="sb-post-foot"><span>{post.commentCount || 0} replies</span><span>{post.likeCount || 0} likes</span>{user && <button className="sb-table-action" type="button" disabled={mutation.busy} onClick={toggleLike}>{liked ? 'Unlike' : 'Like'}</button>}</div></article>}
    {(mutation.error || mutation.notice) && <p className={`sb-form-message${mutation.error ? ' is-error' : ''}`} role={mutation.error ? 'alert' : 'status'}>{mutation.error || mutation.notice}</p>}
    <section className="sb-section-block"><SectionHeading title="Discussion replies"/><Feedback loading={commentsQuery.loading} error={commentsQuery.error} retry={commentsQuery.retry}/><div className="sb-discussion-comments">{!commentsQuery.loading && !commentsQuery.error && (comments.length ? comments.map((comment) => <article className="sb-panel sb-comment" key={comment._id}><div className="sb-post-author"><span className="sb-avatar">{comment.author?.name?.slice(0, 2).toUpperCase() || 'SB'}</span><div><strong>{comment.author?.name || 'SkillBridge learner'}</strong><small>{new Date(comment.createdAt).toLocaleDateString()}</small></div></div><p>{comment.content}</p></article>) : <EmptyState title="No replies yet" description="Be the first to add a helpful response."/>)}</div></section>
    {user && <form className="sb-panel sb-reply-form" onSubmit={submitReply}><label htmlFor="reply">Add a thoughtful reply</label><textarea id="reply" value={reply} maxLength={5000} onChange={(event) => setReply(event.target.value)} placeholder="Share an idea or ask a follow-up…" rows="4" required/><button className="sb-button sb-button-primary" type="submit" disabled={!reply.trim() || mutation.busy}>{mutation.busy ? 'Sending…' : 'Submit reply'}</button></form>}
  </>
}

export function NotificationsPage() {
  const {data, loading, error, retry} = useApiQuery('/notifications', {limit: 50})
  const mutation = useMutationMessage()
  const items = data?.notifications || []
  const markRead = async (id) => {
    const result = await mutation.run(() => api.patch(`/notifications/${id}/read`), 'Notification marked as read.')
    if (result) retry()
  }
  const markAllRead = async () => {
    const result = await mutation.run(() => api.patch('/notifications/read-all'), 'All notifications marked as read.')
    if (result) retry()
  }
  return <>
    <PageHeading eyebrow="UPDATES" title="Notifications" description="Updates about your learning and community activity." action={items.some((item) => !item.isRead) && <button type="button" className="sb-button sb-button-secondary" disabled={mutation.busy} onClick={markAllRead}>Mark all as read</button>}/>
    <Feedback loading={loading} error={error} retry={retry}/>
    {(mutation.error || mutation.notice) && <p className={`sb-form-message${mutation.error ? ' is-error' : ''}`} role={mutation.error ? 'alert' : 'status'}>{mutation.error || mutation.notice}</p>}
    {!loading && !error && (items.length ? <div className="sb-notification-list">{items.map((item) => <article className={`sb-panel sb-notification${item.isRead ? ' is-read' : ''}`} key={item._id}><span className="sb-notification-icon"><AppIcon name="bell"/></span><div><h3>{item.title}</h3><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleString()}</small></div>{!item.isRead && <button className="sb-read-toggle" type="button" disabled={mutation.busy} onClick={() => markRead(item._id)}>Mark read</button>}{!item.isRead && <span className="sb-unread-dot" aria-label="Unread"/>}</article>)}</div> : <EmptyState title="You’re all caught up" description="New account and learning updates will appear here."/>)}
  </>
}

function ProfileContent({user, settings}) {
  const navigate = useNavigate()
  const {refreshSession} = useAuth()
  const [form, setForm] = useState(() => ({name: user.name || '', bio: user.bio || '', skills: (user.skills || []).join(', '), interests: (user.interests || []).join(', '), githubProfile: user.githubProfile || '', linkedinProfile: user.linkedinProfile || ''}))
  const [passwords, setPasswords] = useState({currentPassword: '', newPassword: ''})
  const profileMutation = useMutationMessage()
  const passwordMutation = useMutationMessage()
  const {preference, setPreference} = useTheme()

  const saveProfile = async (event) => {
    event.preventDefault()
    const payload = {name: form.name, bio: form.bio, skills: form.skills.split(',').map((item) => item.trim()).filter(Boolean), interests: form.interests.split(',').map((item) => item.trim()).filter(Boolean), ...(form.githubProfile ? {githubProfile: form.githubProfile} : {}), ...(form.linkedinProfile ? {linkedinProfile: form.linkedinProfile} : {})}
    const result = await profileMutation.run(() => api.patch('/users/me', payload), 'Profile saved to your account.')
    if (result) await refreshSession().catch(() => {})
  }

  const updatePassword = async (event) => {
    event.preventDefault()
    const result = await passwordMutation.run(() => api.patch('/users/me/password', passwords), 'Password updated.')
    if (result) {
      setPasswords({currentPassword: '', newPassword: ''})
      await refreshSession().catch(() => {})
      navigate('/sign-in', {replace: true})
    }
  }

  return <>
    {!settings && <form className="sb-panel sb-profile-form" onSubmit={saveProfile}><div className="sb-profile-intro"><span className="sb-avatar sb-avatar-large">{user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><div><h2>{user.name}</h2><p>{user.email} · {user.role}</p></div></div><div className="sb-form-grid">
        <label>Display name<input required minLength={2} maxLength={80} value={form.name} onChange={(event) => setForm({...form, name: event.target.value})}/></label>
        <label>Email address<input type="email" value={user.email} readOnly/></label>
        <label className="sb-profile-field-wide">About you<textarea maxLength={500} rows={4} value={form.bio} onChange={(event) => setForm({...form, bio: event.target.value})}/></label>
        <label>Skills <small>Separate with commas</small><input value={form.skills} onChange={(event) => setForm({...form, skills: event.target.value})}/></label>
        <label>Interests <small>Separate with commas</small><input value={form.interests} onChange={(event) => setForm({...form, interests: event.target.value})}/></label>
        <label>GitHub profile<input type="url" value={form.githubProfile} onChange={(event) => setForm({...form, githubProfile: event.target.value})}/></label>
        <label>LinkedIn profile<input type="url" value={form.linkedinProfile} onChange={(event) => setForm({...form, linkedinProfile: event.target.value})}/></label>
      </div>{(profileMutation.error || profileMutation.notice) && <p className={`sb-form-message${profileMutation.error ? ' is-error' : ''}`} role={profileMutation.error ? 'alert' : 'status'}>{profileMutation.error || profileMutation.notice}</p>}<button className="sb-button sb-button-primary" type="submit" disabled={profileMutation.busy}>{profileMutation.busy ? 'Saving…' : 'Save profile'}</button></form>}
      {settings && <><form className="sb-panel sb-profile-form" onSubmit={updatePassword}><h2>Change password</h2><div className="sb-form-grid"><label>Current password<input type="password" autoComplete="current-password" required value={passwords.currentPassword} onChange={(event) => setPasswords({...passwords, currentPassword: event.target.value})}/></label><label>New password<input type="password" autoComplete="new-password" minLength={8} maxLength={72} required value={passwords.newPassword} onChange={(event) => setPasswords({...passwords, newPassword: event.target.value})}/></label></div>{(passwordMutation.error || passwordMutation.notice) && <p className={`sb-form-message${passwordMutation.error ? ' is-error' : ''}`} role={passwordMutation.error ? 'alert' : 'status'}>{passwordMutation.error || passwordMutation.notice}</p>}<button className="sb-button sb-button-primary" type="submit" disabled={passwordMutation.busy}>{passwordMutation.busy ? 'Updating…' : 'Update password'}</button></form><section className="sb-panel sb-profile-form"><h2>Appearance</h2><label className="sb-settings-select">Color theme<select value={preference} onChange={(event) => setPreference(event.target.value)}><option value="light">Light</option><option value="dark">Dark</option><option value="system">System preference</option></select></label></section></>}
  </>
}

export function ProfilePage({settings = false}) {
  const {data, loading, error, retry} = useApiQuery('/auth/me')
  return <>
    <PageHeading eyebrow={settings ? 'PREFERENCES' : 'YOUR ACCOUNT'} title={settings ? 'Settings' : 'Profile'} description={settings ? 'Manage your password and appearance preferences.' : 'Manage the profile information saved to your SkillBridge account.'}/>
    <Feedback loading={loading} error={error} retry={retry}/>
    {!loading && !error && data?.user && <ProfileContent key={data.user.id} user={data.user} settings={settings}/>}
  </>
}
