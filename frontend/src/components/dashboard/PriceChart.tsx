import type { KeyboardEvent, PointerEvent } from 'react'
import { useElementWidth } from '../../hooks/useElementWidth'
import { createChartScale } from '../../lib/chartScale'
import { cx } from '../../lib/cx'
import { trendClass } from '../../lib/series'
import type { PricePoint, Trend } from '../../types/market'

const LINE = 'fill-none stroke-2 [stroke-linecap:round] [stroke-linejoin:round]'

interface PriceChartProps {
  points: PricePoint[]
  trend: Trend
  activeIndex: number | null
  onActiveIndexChange: (index: number | null) => void
  baseline?: number
  label: string
  formatTime: (time: number) => string
  formatValue: (value: number) => string
  height?: number
}

const PADDING_TOP = 32
const PADDING_BOTTOM = 12
const TIME_LABEL_HALF_WIDTH = 64
const SHIFT_STEP = 10

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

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
      className={cx('relative w-full cursor-crosshair touch-pan-y rounded-sm', trendClass(trend))}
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
          className="block overflow-visible"
          width={width}
          height={height}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => onActiveIndexChange(null)}
          aria-hidden="true"
        >
          {baseline !== undefined && (
            <line
              className="stroke-ink-muted stroke-[1.5] [stroke-dasharray:0.5_5] [stroke-linecap:round]"
              x1={0} x2={width} y1={scale.y(baseline)} y2={scale.y(baseline)} />
          )}

          <path
            className={cx(LINE, active === null ? 'stroke-(--trend)' : 'stroke-ink-muted opacity-40')}
            d={scale.path()}
          />

          {active !== null && (
            <>
              <path className={cx(LINE, 'stroke-(--trend)')} d={scale.path(active)} />
              <line className="stroke-ink-muted stroke-1" x1={activeX} x2={activeX} y1={PADDING_TOP - 8} y2={height} />
              <circle
                className="fill-(--trend) stroke-page stroke-2"
                cx={activeX}
                cy={scale.y(points[active].value)}
                r={5}
              />
              <text
                className="fill-ink-secondary text-[12px] font-medium"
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
