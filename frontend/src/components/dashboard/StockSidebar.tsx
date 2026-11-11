import type { StockQuote } from '../../types/market'
import { StockRow } from './StockRow'
import styles from './StockSidebar.module.css'

interface StockSidebarProps {
  holdings: StockQuote[]
  watchlist: StockQuote[]
}

export function StockSidebar({ holdings, watchlist }: StockSidebarProps) {
  return (
    <aside className={styles.sidebar} aria-label="Your stocks">
      <StockListSection title="Stocks" stocks={holdings} />
      <StockListSection title="Watchlist" stocks={watchlist} />
      <p className={styles.disclaimer}>Prices are simulated demo data.</p>
    </aside>
  )
}

function StockListSection({ title, stocks }: { title: string; stocks: StockQuote[] }) {
  if (stocks.length === 0) return null

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{title}</h2>
      <ul className={styles.list}>
        {stocks.map((stock) => (
          <StockRow key={stock.symbol} stock={stock} />
        ))}
      </ul>
    </section>
  )
}
