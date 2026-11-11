import { useState, type FormEvent } from 'react'
import { getAuthErrorMessage } from '../../api/auth'
import { useAuth } from '../../auth/useAuth'
import { useFormFields } from '../../hooks/useFormFields'
import { PASSWORD_MIN_LENGTH, validateSignup } from '../../lib/validation'
import type { SignupRequest } from '../../types/auth'
import { Button } from '../ui/Button'
import { FormAlert } from '../ui/FormAlert'
import { PasswordField } from '../ui/PasswordField'
import { TextField } from '../ui/TextField'
import styles from './AuthForm.module.css'

const INITIAL_VALUES: SignupRequest = { name: '', email: '', password: '' }

export function SignupForm() {
  const { signup } = useAuth()
  const { values, fieldProps, validateAll } = useFormFields(INITIAL_VALUES, validateSignup)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validateAll()) return

    setFormError(null)
    setSubmitting(true)
    try {
      // Signup returns a token, so the user is logged in and redirected straight away
      await signup(values)
    } catch (error) {
      setFormError(getAuthErrorMessage(error, 'signup'))
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {formError && <FormAlert>{formError}</FormAlert>}
      <TextField label="Full name" autoComplete="name" autoFocus {...fieldProps('name')} />
      <TextField label="Email" type="email" autoComplete="email" {...fieldProps('email')} />
      <PasswordField
        label="Password"
        autoComplete="new-password"
        hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
        {...fieldProps('password')}
      />
      <Button type="submit" fullWidth loading={submitting} className={styles.submit}>
        Create account
      </Button>
    </form>
  )
}
