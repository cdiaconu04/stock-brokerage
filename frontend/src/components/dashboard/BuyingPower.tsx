import { formatCurrency } from '../../lib/format'

export function BuyingPower({ amount }: { amount: number }) {
  return (
    <div className="flex items-center justify-between border-b border-line py-5">
      <span className="font-semibold">Buying power</span>
      <span className="font-semibold tabular-nums">{formatCurrency(amount)}</span>
    </div>
  )
}
