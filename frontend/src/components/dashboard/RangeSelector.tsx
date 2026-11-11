import { cx } from '../../lib/cx'
import { RANGE_LABELS } from '../../lib/format'
import { TIME_RANGES, type TimeRange, type Trend } from '../../types/market'
import styles from './RangeSelector.module.css'

interface RangeSelectorProps {
  value: TimeRange
  onChange: (range: TimeRange) => void
  trend: Trend
}

export function RangeSelector({ value, onChange, trend }: RangeSelectorProps) {
  return (
    <div className={cx(styles.selector, `trend-${trend}`)} role="group" aria-label="Chart time range">
      {TIME_RANGES.map((range) => (
        <button
          key={range}
          type="button"
          className={cx(styles.option, range === value && styles.active)}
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
