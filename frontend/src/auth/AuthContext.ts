import { createContext } from 'react'
import type { AuthStatus, LoginRequest, SignupRequest, User } from '../types/auth'

export interface AuthContextValue {
  status: AuthStatus
  user: User | null
  token: string | null
  login: (request: LoginRequest) => Promise<void>
  signup: (request: SignupRequest) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
