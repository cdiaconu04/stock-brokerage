import { formatCurrency } from '../../lib/format'
import styles from './BuyingPower.module.css'

export function BuyingPower({ amount }: { amount: number }) {
  return (
    <div className={styles.row}>
      <span className={styles.label}>Buying power</span>
      <span className={styles.value}>{formatCurrency(amount)}</span>
    </div>
  )
}
