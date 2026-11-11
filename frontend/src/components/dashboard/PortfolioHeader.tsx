import { formatCurrency } from '../../lib/format'
import { ChangeText } from './ChangeText'
import styles from './PortfolioHeader.module.css'

interface PortfolioHeaderProps {
  title: string
  value: number
  change: number
  changePercent: number
  caption: string
}

export function PortfolioHeader({ title, value, change, changePercent, caption }: PortfolioHeaderProps) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.value}>{formatCurrency(value)}</p>
      <ChangeText amount={change} percent={changePercent} caption={caption} />
    </header>
  )
}
