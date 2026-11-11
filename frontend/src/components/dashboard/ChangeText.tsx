import { cx } from '../../lib/cx'
import { formatSignedCurrency, formatSignedPercent } from '../../lib/format'
import { trendOf } from '../../lib/series'
import styles from './ChangeText.module.css'

interface ChangeTextProps {
  amount?: number
  percent: number // fraction
  caption?: string
  size?: 'regular' | 'small'
}

// "▲ +$12.34 (+1.23%) Today" — the sign and arrow mean it never relies on color alone
export function ChangeText({ amount, percent, caption, size = 'regular' }: ChangeTextProps) {
  const trend = trendOf(amount ?? percent)
  const percentText = formatSignedPercent(percent)

  return (
    <span className={cx(styles.wrapper, styles[size])}>
      <span className={cx(styles.change, `trend-${trend}`)}>
        <span className={styles.arrow} aria-hidden="true">
          {trend === 'up' ? '▲' : '▼'}
        </span>
        {amount === undefined ? percentText : `${formatSignedCurrency(amount)} (${percentText})`}
      </span>
      {caption && <span className={styles.caption}>{caption}</span>}
    </span>
  )
}
