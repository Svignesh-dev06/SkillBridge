import {useCallback, useEffect, useMemo, useState} from 'react'
import {AuthContext} from './auth-context'
import {authApi, getApiErrorMessage} from '../lib/api'

export function AuthProvider({children}) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshSession = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const currentUser = await authApi.currentUser()
      setUser(currentUser)
      return currentUser
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setUser(null)
        return null
      }
      setUser(null)
      setError(getApiErrorMessage(requestError))
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    authApi.currentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((requestError) => {
        if (!active) return
        if (requestError.response?.status !== 401) {
          setError(getApiErrorMessage(requestError))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const register = useCallback(async (credentials) => {
    setError('')
    const registeredUser = await authApi.register(credentials)
    setUser(registeredUser)
    return registeredUser
  }, [])

  const signIn = useCallback(async (credentials) => {
    setError('')
    const signedInUser = await authApi.signIn(credentials)
    setUser(signedInUser)
    return signedInUser
  }, [])

  const signInWithGoogle = useCallback(async (credential) => {
    setError('')
    const signedInUser = await authApi.signInWithGoogle(credential)
    setUser(signedInUser)
    return signedInUser
  }, [])

  const signOut = useCallback(async () => {
    setError('')
    await authApi.signOut()
    setUser(null)
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    error,
    refreshSession,
    register,
    signIn,
    signInWithGoogle,
    signOut,
  }), [user, loading, error, refreshSession, register, signIn, signInWithGoogle, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
