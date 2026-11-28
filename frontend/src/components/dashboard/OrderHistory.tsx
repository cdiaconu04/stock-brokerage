import { useOrderHistory } from '../../hooks/useOrderHistory'
import { cx } from '../../lib/cx'
import { formatCurrency, formatDateTime, formatShares } from '../../lib/format'
import type { Order } from '../../types/trading'
import { Button } from '../ui/Button'
import { FormAlert } from '../ui/FormAlert'
import { Spinner } from '../ui/Spinner'

interface OrderHistoryProps {
  token: string | null
  reloadKey: number
}

export function OrderHistory({ token, reloadKey }: OrderHistoryProps) {
  const { state, loadMore, loadingMore, loadMoreError } = useOrderHistory(token, reloadKey)

  return (
    <section className="mt-10" aria-labelledby="order-history-heading">
      <h2 id="order-history-heading" className="border-b border-line pb-3 text-[20px] font-bold">
        History
      </h2>

      {state.status === 'loading' && (
        <div className="py-6">
          <Spinner label="Loading order history" />
        </div>
      )}

      {state.status === 'error' && (
        <div className="py-4">
          <FormAlert>{state.message}</FormAlert>
        </div>
      )}

      {state.status === 'ready' && state.orders.length === 0 && (
        <p className="py-4 text-[14px] text-ink-secondary">No orders yet. Deposit some cash to get started.</p>
      )}

      {state.status === 'ready' && state.orders.length > 0 && (
        <>
          <ul>
            {state.orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
          {loadMoreError && (
            <div className="pt-4">
              <FormAlert>{loadMoreError}</FormAlert>
            </div>
          )}
          {state.hasMore && (
            <Button variant="secondary" loading={loadingMore} onClick={loadMore} className="mt-4">
              Show more
            </Button>
          )}
        </>
      )}
    </section>
  )
}

const TITLES: Record<Order['type'], string> = {
  BUY: 'Buy',
  SELL: 'Sell',
  DEPOSIT: 'Deposit',
  WITHDRAW: 'Withdrawal',
}

function OrderRow({ order }: { order: Order }) {
  const isTrade = order.type === 'BUY' || order.type === 'SELL'
  const title = isTrade ? `${TITLES[order.type]} ${order.ticker}` : TITLES[order.type]

  let shareDetails: string | null = null
  if (isTrade && order.shares !== null) {
    shareDetails =
      order.fillPrice !== null
        ? `${formatShares(order.shares)} at ${formatCurrency(order.fillPrice)}`
        : formatShares(order.shares)
  }
  const details = [formatDateTime(order.filledAt ?? order.createdAt), shareDetails].filter(Boolean).join(' · ')

  return (
    <li className="flex items-start justify-between gap-4 border-b border-line py-4">
      <div className="flex min-w-0 flex-col">
        <span className="text-[15px] font-semibold">{title}</span>
        <span className="text-[13px] text-ink-secondary">{details}</span>
        {order.status === 'REJECTED' && order.rejectReason && (
          <span className="text-[13px] text-danger-text">{order.rejectReason}</span>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end">
        <span
          className={cx(
            'text-[15px] font-semibold tabular-nums',
            order.status === 'REJECTED' && 'text-ink-muted line-through',
          )}
        >
          {formatTotal(order)}
        </span>
        {order.status !== 'FILLED' && <StatusBadge status={order.status} />}
      </div>
    </li>
  )
}

function StatusBadge({ status }: { status: 'PENDING' | 'REJECTED' }) {
  return (
    <span
      className={cx(
        'mt-1 rounded-full px-2 py-0.5 text-[12px] font-semibold',
        status === 'PENDING' ? 'bg-surface-subtle text-ink-secondary' : 'bg-danger-bg text-danger-text',
      )}
    >
      {status === 'PENDING' ? 'Pending' : 'Rejected'}
    </span>
  )
}

// Money in is +, money out is −. Unfilled buys/sells have no price yet
function formatTotal(order: Order): string {
  const sign = order.type === 'DEPOSIT' || order.type === 'SELL' ? '+' : '−'

  if (order.type === 'DEPOSIT' || order.type === 'WITHDRAW') {
    return `${sign}${formatCurrency(order.amount ?? 0)}`
  }
  if (order.fillPrice === null || order.shares === null) return '—'
  return `${sign}${formatCurrency(order.shares * order.fillPrice)}`
}
