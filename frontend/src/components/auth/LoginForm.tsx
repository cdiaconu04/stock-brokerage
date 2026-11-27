import { useState, type FormEvent } from 'react'
import { getAuthErrorMessage } from '../../api/auth'
import { useAuth } from '../../auth/useAuth'
import { useFormFields } from '../../hooks/useFormFields'
import { validateLogin } from '../../lib/validation'
import type { LoginRequest } from '../../types/auth'
import { Button } from '../ui/Button'
import { FormAlert } from '../ui/FormAlert'
import { PasswordField } from '../ui/PasswordField'
import { TextField } from '../ui/TextField'

const INITIAL_VALUES: LoginRequest = { email: '', password: '' }

export function LoginForm() {
  const { login } = useAuth()
  const { values, fieldProps, validateAll } = useFormFields(INITIAL_VALUES, validateLogin)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validateAll()) return

    setFormError(null)
    setSubmitting(true)
    try {
      await login(values)
    } catch (error) {
      setFormError(getAuthErrorMessage(error, 'login'))
      setSubmitting(false)
    }
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
      {formError && <FormAlert>{formError}</FormAlert>}
      <TextField label="Email" type="email" autoComplete="email" autoFocus {...fieldProps('email')} />
      <PasswordField label="Password" autoComplete="current-password" {...fieldProps('password')} />
      <Button type="submit" fullWidth loading={submitting} className="mt-2">
        Log in
      </Button>
    </form>
  )
}
