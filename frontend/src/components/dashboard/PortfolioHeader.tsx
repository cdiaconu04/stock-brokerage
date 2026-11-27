import { formatCurrency } from '../../lib/format'
import { ChangeText } from './ChangeText'

interface PortfolioHeaderProps {
  title: string
  value: number
  change: number
  changePercent: number
  caption: string
}

export function PortfolioHeader({ title, value, change, changePercent, caption }: PortfolioHeaderProps) {
  return (
    <header className="mb-4 flex flex-col gap-1">
      <h1 className="text-[15px] font-semibold text-ink-secondary">{title}</h1>
      <p className="text-[clamp(32px,5vw,40px)] leading-[1.1] font-semibold tracking-[-0.02em] tabular-nums">
        {formatCurrency(value)}
      </p>
      <ChangeText amount={change} percent={changePercent} caption={caption} />
    </header>
  )
}
