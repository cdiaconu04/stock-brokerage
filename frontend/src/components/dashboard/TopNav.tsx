import { Link } from 'react-router'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'
import styles from './TopNav.module.css'

interface TopNavProps {
  userName: string
  onLogout: () => void
}

export function TopNav({ userName, onLogout }: TopNavProps) {
  return (
    <header className={styles.nav}>
      <div className={styles.inner}>
        <Link to="/" className={styles.home}>
          <Logo />
        </Link>
        <div className={styles.account}>
          <span className={styles.userName}>{userName}</span>
          <Button variant="secondary" onClick={onLogout}>
            Log out
          </Button>
        </div>
      </div>
    </header>
  )
}
