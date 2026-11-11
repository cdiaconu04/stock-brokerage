import { APP_NAME } from '../../config'
import { cx } from '../../lib/cx'
import styles from './Logo.module.css'

interface LogoProps {
  showName?: boolean
  // For use on the green brand background
  inverted?: boolean
}

export function Logo({ showName = true, inverted = false }: LogoProps) {
  return (
    <span className={cx(styles.logo, inverted && styles.inverted)}>
      <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="16" />
        <path d="M7 21l6-6 4 4 8-9" />
      </svg>
      {showName ? <span className={styles.name}>{APP_NAME}</span> : <span className="visually-hidden">{APP_NAME}</span>}
    </span>
  )
}
