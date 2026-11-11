import type { LoginRequest, SignupRequest } from '../types/auth'

export type FieldErrors<T> = Partial<Record<keyof T, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Same limits as the backend's SignupRequest
export const PASSWORD_MIN_LENGTH = 8
const PASSWORD_MAX_LENGTH = 72
const NAME_MAX_LENGTH = 100

export const hasErrors = (errors: object) => Object.values(errors).some(Boolean)

export function validateLogin(values: LoginRequest): FieldErrors<LoginRequest> {
  const errors: FieldErrors<LoginRequest> = {}
  if (!values.email.trim()) errors.email = 'Enter your email.'
  if (!values.password) errors.password = 'Enter your password.'
  return errors
}

export function validateSignup(values: SignupRequest): FieldErrors<SignupRequest> {
  const errors: FieldErrors<SignupRequest> = {}

  if (!values.name.trim()) errors.name = 'Enter your name.'
  else if (values.name.trim().length > NAME_MAX_LENGTH) errors.name = `Use ${NAME_MAX_LENGTH} characters or fewer.`

  if (!values.email.trim()) errors.email = 'Enter your email.'
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Enter a valid email address.'

  if (values.password.length < PASSWORD_MIN_LENGTH) errors.password = `Use at least ${PASSWORD_MIN_LENGTH} characters.`
  else if (values.password.length > PASSWORD_MAX_LENGTH) errors.password = `Use ${PASSWORD_MAX_LENGTH} characters or fewer.`

  return errors
}
