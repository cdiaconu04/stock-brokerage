import type { AuthResponse, LoginRequest, SignupRequest, User } from '../types/auth'
import { ApiError, apiRequest } from './client'

export const authApi = {
  login: (request: LoginRequest) =>
    apiRequest<AuthResponse>('/api/auth/login', { method: 'POST', body: request }),

  signup: (request: SignupRequest) =>
    apiRequest<AuthResponse>('/api/auth/signup', { method: 'POST', body: request }),

  me: (token: string, signal?: AbortSignal) =>
    apiRequest<User>('/api/auth/me', { token, signal }),
}

// The backend hides error messages by default, so map status codes to friendly text
export function getAuthErrorMessage(error: unknown, action: 'login' | 'signup'): string {
  if (error instanceof ApiError) {
    if (error.status === 0) return error.message
    if (action === 'login' && error.status === 401) return 'Incorrect email or password.'
    if (action === 'signup' && error.status === 409) return 'An account with this email already exists.'
    if (error.status === 400) return 'Some of your details are invalid. Check them and try again.'
  }
  return 'Something went wrong. Please try again.'
}
