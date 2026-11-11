import { Link, useLocation } from 'react-router'
import { AuthLayout } from '../components/auth/AuthLayout'
import { SignupForm } from '../components/auth/SignupForm'

export function SignupPage() {
  const location = useLocation()

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start investing in minutes."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={location.state}>
            Log in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthLayout>
  )
}
