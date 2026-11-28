import { useCallback, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { BuyingPower } from '../components/dashboard/BuyingPower'
import { OrderHistory } from '../components/dashboard/OrderHistory'
import { OrderPanel } from '../components/dashboard/OrderPanel'
import { PortfolioHeader } from '../components/dashboard/PortfolioHeader'
import { StockSidebar } from '../components/dashboard/StockSidebar'
import { TopNav } from '../components/dashboard/TopNav'
import { Button } from '../components/ui/Button'
import { FormAlert } from '../components/ui/FormAlert'
import { Spinner } from '../components/ui/Spinner'
import { getWatchlist } from '../data/mockMarket'
import { usePortfolio, type PortfolioHolding } from '../hooks/usePortfolio'
import type { StockQuote } from '../types/market'

const STATUS = 'flex flex-col items-start gap-4 py-8'

export function DashboardPage() {
  const { user, token, logout } = useAuth()
  const portfolio = usePortfolio(token)
  const [historyKey, setHistoryKey] = useState(0)
  const { refresh } = portfolio

  // After an order settles, reload both the balances and the history
  const handleOrderSettled = useCallback(() => {
    refresh()
    setHistoryKey((key) => key + 1)
  }, [refresh])

  if (!user) return null

  const holdings = portfolio.status === 'ready' ? portfolio.portfolio.holdings.map(toStockQuote) : []

  return (
    <div className="min-h-svh">
      <TopNav userName={user.name} onLogout={logout} />

      <div className="mx-auto grid max-w-[1120px] grid-cols-[minmax(0,1fr)_340px] gap-12 px-6 pt-8 pb-16 max-[960px]:grid-cols-1 max-[960px]:gap-8 max-[960px]:px-4 max-[960px]:pt-6 max-[960px]:pb-12">
        <main className="min-w-0">
          {portfolio.status === 'loading' && (
            <div className={STATUS}>
              <Spinner size="large" label="Loading your portfolio" />
            </div>
          )}

          {portfolio.status === 'error' && (
            <div className={STATUS}>
              <FormAlert>{portfolio.message}</FormAlert>
              <Button variant="secondary" onClick={portfolio.refresh}>
                Try again
              </Button>
            </div>
          )}

          {portfolio.status === 'ready' && (
            <>
              <PortfolioHeader
                title="Investing"
                value={portfolio.portfolio.totalValue}
                change={portfolio.portfolio.dayChange}
                changePercent={portfolio.portfolio.dayChangePercent}
                caption="Today"
              />
              {portfolio.portfolio.pricesUnavailable && (
                <FormAlert>Live prices are unavailable right now, so holdings are shown at their average cost.</FormAlert>
              )}
              <BuyingPower amount={portfolio.portfolio.cash} />
              <OrderPanel
                token={token}
                cash={portfolio.portfolio.cash}
                holdings={portfolio.portfolio.holdings}
                onOrderSettled={handleOrderSettled}
              />
              <OrderHistory token={token} reloadKey={historyKey} />
            </>
          )}
        </main>

        <StockSidebar holdings={holdings} watchlist={getWatchlist()} />
      </div>
    </div>
  )
}

function toStockQuote(holding: PortfolioHolding): StockQuote {
  return {
    symbol: holding.ticker,
    name: holding.ticker,
    shares: holding.shares,
    price: holding.price,
    dayHistory: [],
    dayChange: holding.dayChange,
    dayChangePercent: holding.dayChangePercent,
  }
}
