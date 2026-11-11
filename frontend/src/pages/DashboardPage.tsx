import { useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { BuyingPower } from '../components/dashboard/BuyingPower'
import { PortfolioHeader } from '../components/dashboard/PortfolioHeader'
import { PriceChart } from '../components/dashboard/PriceChart'
import { RangeSelector } from '../components/dashboard/RangeSelector'
import { StockSidebar } from '../components/dashboard/StockSidebar'
import { TopNav } from '../components/dashboard/TopNav'
import { BUYING_POWER, getHoldings, getPortfolioHistory, getWatchlist } from '../data/mockMarket'
import { formatCurrency, formatPointTime, RANGE_LABELS } from '../lib/format'
import { changeBetween, trendOf } from '../lib/series'
import type { TimeRange } from '../types/market'
import styles from './DashboardPage.module.css'

export function DashboardPage() {
  const { user, logout } = useAuth()
  const [range, setRange] = useState<TimeRange>('1D')
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  // RequireAuth guarantees a user; this keeps TypeScript happy
  if (!user) return null

  const history = getPortfolioHistory(range)
  const first = history[0]
  const last = history[history.length - 1]

  // While scrubbing the chart, the header shows the hovered point instead of the latest value
  const shown = activeIndex === null ? last : history[activeIndex]
  const { change, changePercent } = changeBetween(first.value, shown.value)
  const trend = trendOf(last.value - first.value)

  const handleRangeChange = (next: TimeRange) => {
    setRange(next)
    setActiveIndex(null)
  }

  return (
    <div className={styles.page}>
      <TopNav userName={user.name} onLogout={logout} />

      <div className={styles.layout}>
        <main className={styles.main}>
          <PortfolioHeader
            title="Investing"
            value={shown.value}
            change={change}
            changePercent={changePercent}
            caption={activeIndex === null ? RANGE_LABELS[range] : formatPointTime(shown.time, range)}
          />
          <PriceChart
            points={history}
            trend={trend}
            activeIndex={activeIndex}
            onActiveIndexChange={setActiveIndex}
            baseline={range === '1D' ? first.value : undefined}
            label={`Portfolio value, ${RANGE_LABELS[range].toLowerCase()}. Use arrow keys to explore.`}
            formatTime={(time) => formatPointTime(time, range)}
            formatValue={formatCurrency}
          />
          <RangeSelector value={range} onChange={handleRangeChange} trend={trend} />
          <BuyingPower amount={BUYING_POWER} />
        </main>

        <StockSidebar holdings={getHoldings()} watchlist={getWatchlist()} />
      </div>
    </div>
  )
}
