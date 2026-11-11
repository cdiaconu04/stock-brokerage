// Mirrors the backend's auth DTOs (com.example.backend.model)

export type Role = 'USER' | 'TRADER' | 'ADMIN'

// UserResponse
export interface User {
  id: number
  name: string
  email: string
  role: Role
  createdAt: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface SignupRequest {
  name: string
  email: string
  password: string
}

export interface AuthResponse {
  token: string
}

// 'loading' while a saved token is being checked on page load
export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'
