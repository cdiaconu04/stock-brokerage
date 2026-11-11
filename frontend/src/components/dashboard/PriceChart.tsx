import type { KeyboardEvent, PointerEvent } from 'react'
import { useElementWidth } from '../../hooks/useElementWidth'
import { createChartScale } from '../../lib/chartScale'
import { cx } from '../../lib/cx'
import type { PricePoint, Trend } from '../../types/market'
import styles from './PriceChart.module.css'

interface PriceChartProps {
  points: PricePoint[]
  trend: Trend
  // Point the user is scrubbing to, or null when not hovering
  activeIndex: number | null
  onActiveIndexChange: (index: number | null) => void
  // Dotted reference line, e.g. the previous close on the 1D chart
  baseline?: number
  label: string
  formatTime: (time: number) => string
  formatValue: (value: number) => string
  height?: number
}

const PADDING_TOP = 32 // room for the time label above the crosshair
const PADDING_BOTTOM = 12
const TIME_LABEL_HALF_WIDTH = 64
const SHIFT_STEP = 10

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

// Robinhood-style line chart: hover or arrow keys scrub through points, the parent shows the value
export function PriceChart({
  points,
  trend,
  activeIndex,
  onActiveIndexChange,
  baseline,
  label,
  formatTime,
  formatValue,
  height = 300,
}: PriceChartProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const lastIndex = points.length - 1
  const active = activeIndex !== null && activeIndex <= lastIndex ? activeIndex : null
  const current = points[active ?? lastIndex]

  const scale = createChartScale(points, {
    width,
    height,
    paddingTop: PADDING_TOP,
    paddingBottom: PADDING_BOTTOM,
    include: baseline,
  })

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const fraction = clamp((event.clientX - rect.left) / rect.width, 0, 1)
    onActiveIndexChange(Math.round(fraction * lastIndex))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const from = active ?? lastIndex
    const step = event.shiftKey ? SHIFT_STEP : 1
    let next: number
    switch (event.key) {
      case 'ArrowLeft':
        next = from - step
        break
      case 'ArrowRight':
        next = from + step
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = lastIndex
        break
      case 'Escape':
        onActiveIndexChange(null)
        return
      default:
        return
    }
    event.preventDefault()
    onActiveIndexChange(clamp(next, 0, lastIndex))
  }

  const activeX = active === null ? 0 : scale.x(active)

  return (
    <div
      ref={ref}
      className={cx(styles.chart, `trend-${trend}`)}
      style={{ height }}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={lastIndex}
      aria-valuenow={active ?? lastIndex}
      aria-valuetext={`${formatTime(current.time)}: ${formatValue(current.value)}`}
      onKeyDown={handleKeyDown}
      onBlur={() => onActiveIndexChange(null)}
    >
      {width > 0 && (
        <svg
          width={width}
          height={height}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => onActiveIndexChange(null)}
          aria-hidden="true"
        >
          {baseline !== undefined && (
            <line className={styles.baseline} x1={0} x2={width} y1={scale.y(baseline)} y2={scale.y(baseline)} />
          )}

          {/* While scrubbing, the part after the cursor fades out */}
          <path className={cx(styles.line, active !== null && styles.lineFaded)} d={scale.path()} />

          {active !== null && (
            <>
              <path className={styles.line} d={scale.path(active)} />
              <line className={styles.crosshair} x1={activeX} x2={activeX} y1={PADDING_TOP - 8} y2={height} />
              <circle className={styles.marker} cx={activeX} cy={scale.y(points[active].value)} r={5} />
              <text
                className={styles.timeLabel}
                x={clamp(activeX, TIME_LABEL_HALF_WIDTH, width - TIME_LABEL_HALF_WIDTH)}
                y={14}
                textAnchor="middle"
              >
                {formatTime(points[active].time)}
              </text>
            </>
          )}
        </svg>
      )}
    </div>
  )
}
