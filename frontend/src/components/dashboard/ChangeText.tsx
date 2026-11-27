import { cx } from '../../lib/cx'
import { formatSignedCurrency, formatSignedPercent } from '../../lib/format'
import { trendClass, trendOf } from '../../lib/series'

interface ChangeTextProps {
  amount?: number
  percent: number
  caption?: string
  size?: 'regular' | 'small'
}

export function ChangeText({ amount, percent, caption, size = 'regular' }: ChangeTextProps) {
  const trend = trendOf(amount ?? percent)
  const percentText = formatSignedPercent(percent)

  return (
    <span
      className={cx(
        'inline-flex flex-wrap items-baseline gap-x-2 tabular-nums',
        size === 'regular' ? 'text-[15px]' : 'text-[13px]',
      )}
    >
      <span className={cx('inline-flex items-baseline gap-1 font-semibold text-(--trend-text)', trendClass(trend))}>
        <span className="text-[0.7em]" aria-hidden="true">
          {trend === 'up' ? '▲' : '▼'}
        </span>
        {amount === undefined ? percentText : `${formatSignedCurrency(amount)} (${percentText})`}
      </span>
      {caption && <span className="text-ink-secondary">{caption}</span>}
    </span>
  )
}
