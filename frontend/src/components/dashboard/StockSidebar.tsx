import type { StockQuote } from '../../types/market'
import { StockRow } from './StockRow'

interface StockSidebarProps {
  holdings: StockQuote[]
  watchlist: StockQuote[]
}

export function StockSidebar({ holdings, watchlist }: StockSidebarProps) {
  return (
    <aside
      className="sticky top-[88px] self-start overflow-hidden rounded-md border border-line bg-surface max-[960px]:static"
      aria-label="Your stocks"
    >
      <StockListSection title="Stocks" stocks={holdings} emptyText="You don't own any stocks yet." />
      <StockListSection title="Watchlist" stocks={watchlist} />
      <p className="border-t border-line px-5 py-3 text-[12px] text-ink-muted">Watchlist prices are simulated demo data.</p>
    </aside>
  )
}

interface StockListSectionProps {
  title: string
  stocks: StockQuote[]
  emptyText?: string
}

function StockListSection({ title, stocks, emptyText }: StockListSectionProps) {
  if (stocks.length === 0 && !emptyText) return null

  return (
    <section className="border-line not-first:border-t">
      <h2 className="px-5 pt-4 pb-1 text-[16px] font-bold">{title}</h2>
      {stocks.length === 0 ? (
        <p className="px-5 pt-2 pb-4 text-[14px] text-ink-secondary">{emptyText}</p>
      ) : (
        <ul className="pb-2">
          {stocks.map((stock) => (
            <StockRow key={stock.symbol} stock={stock} />
          ))}
        </ul>
      )}
    </section>
  )
}
