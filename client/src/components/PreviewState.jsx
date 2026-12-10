import {useMemo, useState} from 'react'
import {PreviewStateContext} from '../contexts/PreviewStateContext'
const initialBookmarks = [
  {type: 'career', slug: 'full-stack'},
  {type: 'course', slug: 'web-foundations'},
  {type: 'project', slug: 'developer-portfolio'},
]

export function PreviewStateProvider({children}) {
  const [bookmarks, setBookmarks] = useState(initialBookmarks)
  const toggleBookmark = (type, slug) => {
    setBookmarks((current) => current.some((item) => item.type === type && item.slug === slug)
      ? current.filter((item) => item.type !== type || item.slug !== slug)
      : [...current, {type, slug}])
  }
  const value = useMemo(() => ({bookmarks, setBookmarks, toggleBookmark}), [bookmarks])
  return <PreviewStateContext.Provider value={value}>{children}</PreviewStateContext.Provider>
}
