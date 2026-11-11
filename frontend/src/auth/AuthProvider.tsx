import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from '../api/auth'
import { ApiError } from '../api/client'
import { getTokenExpiry } from '../lib/jwt'
import type { AuthStatus, LoginRequest, SignupRequest, User } from '../types/auth'
import { AuthContext, type AuthContextValue } from './AuthContext'
import { TOKEN_STORAGE_KEY, tokenStorage } from './tokenStorage'

interface Session {
  token: string
  user: User
}

// setTimeout can't wait longer than ~24.8 days
const MAX_TIMEOUT_MS = 2_147_483_647

export function AuthProvider({ children }: { children: ReactNode }) {
  const [storedToken] = useState(() => tokenStorage.get())
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatus] = useState<AuthStatus>(storedToken ? 'loading' : 'unauthenticated')

  const logout = useCallback(() => {
    tokenStorage.clear()
    setSession(null)
    setStatus('unauthenticated')
  }, [])

  // Login/signup only return a token, so fetch the user it belongs to
  const startSession = useCallback(async (token: string) => {
    const user = await authApi.me(token)
    tokenStorage.set(token)
    setSession({ token, user })
    setStatus('authenticated')
  }, [])

  const login = useCallback(
    async (request: LoginRequest) => {
      const { token } = await authApi.login(request)
      await startSession(token)
    },
    [startSession],
  )

  const signup = useCallback(
    async (request: SignupRequest) => {
      const { token } = await authApi.signup(request)
      await startSession(token)
    },
    [startSession],
  )

  // Stay logged in across reloads: check the saved token with GET /api/auth/me
  useEffect(() => {
    if (!storedToken) return
    const controller = new AbortController()

    authApi
      .me(storedToken, controller.signal)
      .then((user) => {
        setSession({ token: storedToken, user })
        setStatus('authenticated')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        // Forget the token only if the server rejected it (expired/invalid), not if it was unreachable
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) tokenStorage.clear()
        setStatus('unauthenticated')
      })

    return () => controller.abort()
  }, [storedToken])

  // Log out the moment the token expires instead of waiting for a request to fail
  useEffect(() => {
    if (!session) return
    const expiresAt = getTokenExpiry(session.token)
    if (expiresAt === null) return

    const timer = window.setTimeout(logout, Math.min(Math.max(expiresAt - Date.now(), 0), MAX_TIMEOUT_MS))
    return () => window.clearTimeout(timer)
  }, [session, logout])

  // Logging out in one tab logs out the others
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if ((event.key === TOKEN_STORAGE_KEY || event.key === null) && !tokenStorage.get()) logout()
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [logout])

  const value = useMemo<AuthContextValue>(
    () => ({ status, user: session?.user ?? null, login, signup, logout }),
    [status, session, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
