import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import {
  clearStoredUser,
  getStoredUser,
  login as loginRequest,
  updateStoredUser,
} from '@/services/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser())
  const [loggingIn, setLoggingIn] = useState(false)

  const login = useCallback(async (values) => {
    setLoggingIn(true)
    try {
      const nextUser = await loginRequest(values)
      setUser(nextUser)
      return nextUser
    } finally {
      setLoggingIn(false)
    }
  }, [])

  const logout = useCallback(() => {
    clearStoredUser()
    setUser(null)
  }, [])

  const updateProfile = useCallback((patch) => {
    const next = updateStoredUser(patch)
    if (next) setUser(next)
    return next
  }, [])

  const value = useMemo(
    () => ({ user, loggingIn, login, logout, updateProfile, isAdmin: user?.role === 'admin' }),
    [user, loggingIn, login, logout, updateProfile]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth 必须在 AuthProvider 内使用')
  return ctx
}
