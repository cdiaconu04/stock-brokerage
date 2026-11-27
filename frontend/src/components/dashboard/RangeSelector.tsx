import { cx } from '../../lib/cx'
import { RANGE_LABELS } from '../../lib/format'
import { trendClass } from '../../lib/series'
import { TIME_RANGES, type TimeRange, type Trend } from '../../types/market'

interface RangeSelectorProps {
  value: TimeRange
  onChange: (range: TimeRange) => void
  trend: Trend
}

export function RangeSelector({ value, onChange, trend }: RangeSelectorProps) {
  return (
    <div
      className={cx('mt-2 flex gap-1 border-b border-line', trendClass(trend))}
      role="group"
      aria-label="Chart time range"
    >
      {TIME_RANGES.map((range) => (
        <button
          key={range}
          type="button"
          className={cx(
            '-mb-px min-w-11 cursor-pointer border-b-2 bg-transparent px-2 py-3 text-[13px] font-bold hover:text-(--trend-text)',
            range === value ? 'border-(--trend) text-(--trend-text)' : 'border-transparent text-ink',
          )}
          aria-pressed={range === value}
          title={RANGE_LABELS[range]}
          onClick={() => onChange(range)}
        >
          {range}
        </button>
      ))}
    </div>
  )
}
