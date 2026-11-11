import { formatCurrency, formatShares } from '../../lib/format'
import { trendOf } from '../../lib/series'
import type { StockQuote } from '../../types/market'
import { ChangeText } from './ChangeText'
import { Sparkline } from './Sparkline'
import styles from './StockRow.module.css'

export function StockRow({ stock }: { stock: StockQuote }) {
  return (
    <li className={styles.row}>
      <div className={styles.identity}>
        <span className={styles.symbol}>{stock.symbol}</span>
        <span className={styles.meta}>{stock.shares > 0 ? formatShares(stock.shares) : stock.name}</span>
      </div>
      <Sparkline points={stock.dayHistory} trend={trendOf(stock.dayChange)} baseline={stock.dayHistory[0].value} />
      <div className={styles.quote}>
        <span className={styles.price}>{formatCurrency(stock.price)}</span>
        <ChangeText percent={stock.dayChangePercent} size="small" />
      </div>
    </li>
  )
}
