import {useContext} from 'react'
import {PreviewStateContext} from '../contexts/PreviewStateContext'

export function usePreviewBookmarks() {
  const value = useContext(PreviewStateContext)
  if (!value) {
    throw new Error('usePreviewBookmarks must be used within PreviewStateProvider.')
  }
  return value
}
