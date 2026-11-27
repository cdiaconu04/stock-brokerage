import { Link } from 'react-router'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'

interface TopNavProps {
  userName: string
  onLogout: () => void
}

export function TopNav({ userName, onLogout }: TopNavProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-page">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-6 max-[600px]:px-4">
        <Link to="/" className="rounded-sm no-underline">
          <Logo />
        </Link>
        <div className="flex min-w-0 items-center gap-4">
          <span className="truncate text-[14px] font-semibold text-ink-secondary max-[600px]:hidden">{userName}</span>
          <Button variant="secondary" onClick={onLogout}>
            Log out
          </Button>
        </div>
      </div>
    </header>
  )
}
