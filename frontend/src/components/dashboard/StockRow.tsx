import { formatCurrency, formatShares } from '../../lib/format'
import { trendOf } from '../../lib/series'
import type { StockQuote } from '../../types/market'
import { ChangeText } from './ChangeText'
import { Sparkline } from './Sparkline'

export function StockRow({ stock }: { stock: StockQuote }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto_minmax(84px,auto)] items-center gap-3 px-5 py-3">
      <div className="flex min-w-0 flex-col">
        <span className="text-[15px] font-bold">{stock.symbol}</span>
        <span className="truncate text-[13px] text-ink-secondary">
          {stock.shares > 0 ? formatShares(stock.shares) : stock.name}
        </span>
      </div>
      {stock.dayHistory.length > 1 ? (
        <Sparkline points={stock.dayHistory} trend={trendOf(stock.dayChange)} baseline={stock.dayHistory[0].value} />
      ) : (
        <span className="w-16" aria-hidden="true" />
      )}
      <div className="flex flex-col items-end">
        <span className="text-[15px] font-semibold tabular-nums">{formatCurrency(stock.price)}</span>
        <ChangeText percent={stock.dayChangePercent} size="small" />
      </div>
    </li>
  )
}
