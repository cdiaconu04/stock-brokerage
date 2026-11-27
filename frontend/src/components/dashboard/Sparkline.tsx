import { createChartScale } from '../../lib/chartScale'
import { cx } from '../../lib/cx'
import { trendClass } from '../../lib/series'
import type { PricePoint, Trend } from '../../types/market'

interface SparklineProps {
  points: PricePoint[]
  trend: Trend
  baseline?: number
  width?: number
  height?: number
}

export function Sparkline({ points, trend, baseline, width = 64, height = 28 }: SparklineProps) {
  const scale = createChartScale(points, { width, height, paddingTop: 2, paddingBottom: 2, include: baseline })

  return (
    <svg
      className={cx('block shrink-0 overflow-visible', trendClass(trend))}
      width={width}
      height={height}
      aria-hidden="true"
    >
      {baseline !== undefined && (
        <line
          className="stroke-ink-muted stroke-1 [stroke-dasharray:0.5_3] [stroke-linecap:round]"
          x1={0}
          x2={width}
          y1={scale.y(baseline)}
          y2={scale.y(baseline)}
        />
      )}
      <path
        className="fill-none stroke-(--trend) stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round]"
        d={scale.path()}
      />
    </svg>
  )
}
