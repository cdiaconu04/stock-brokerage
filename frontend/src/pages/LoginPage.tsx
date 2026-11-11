import { Link, useLocation } from 'react-router'
import { LoginForm } from '../components/auth/LoginForm'
import { AuthLayout } from '../components/auth/AuthLayout'
import { APP_NAME } from '../config'

export function LoginPage() {
  const location = useLocation()

  return (
    <AuthLayout
      title={`Log in to ${APP_NAME}`}
      footer={
        <>
          New here?{' '}
          {/* Keep the redirect target so signing up also returns the user to where they were */}
          <Link to="/signup" state={location.state}>
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  )
}
