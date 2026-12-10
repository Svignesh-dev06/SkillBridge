import {useEffect, useMemo, useState} from 'react'
import {ThemeContext} from '../contexts/ThemeContext'
const THEME_STORAGE_KEY = 'skillbridge-theme'

function getInitialPreference() {
  try {
    const storedPreference = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (storedPreference === 'light' || storedPreference === 'dark' || storedPreference === 'system') {
      return storedPreference
    }
  } catch (error) {
    console.warn('SkillBridge could not read the saved theme preference.', error)
  }
  return 'light'
}

export function ThemeProvider({children}) {
  const [preference, setPreference] = useState(getInitialPreference)
  const [systemTheme, setSystemTheme] = useState(() => (
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  ))
  const theme = preference === 'system' ? systemTheme : preference

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const updateSystemTheme = (event) => setSystemTheme(event.matches ? 'dark' : 'light')
    media.addEventListener('change', updateSystemTheme)
    return () => media.removeEventListener('change', updateSystemTheme)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, preference)
    } catch (error) {
      console.warn('SkillBridge could not save the theme preference.', error)
    }
  }, [preference, theme])

  const value = useMemo(() => ({preference, setPreference, theme}), [preference, theme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
