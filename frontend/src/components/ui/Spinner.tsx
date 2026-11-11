import { cx } from '../../lib/cx'
import styles from './Spinner.module.css'

interface SpinnerProps {
  size?: 'small' | 'large'
  label?: string
}

export function Spinner({ size = 'small', label = 'Loading' }: SpinnerProps) {
  return <span className={cx(styles.spinner, styles[size])} role="status" aria-label={label} />
}
