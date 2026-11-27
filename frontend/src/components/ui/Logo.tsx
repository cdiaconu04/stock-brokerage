import { APP_NAME } from '../../config'
import { cx } from '../../lib/cx'

interface LogoProps {
  showName?: boolean
  inverted?: boolean
}

export function Logo({ showName = true, inverted = false }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg className="size-8 shrink-0" viewBox="0 0 32 32" aria-hidden="true">
        <circle className={inverted ? 'fill-on-accent' : 'fill-accent'} cx="16" cy="16" r="16" />
        <path
          className={cx(
            'fill-none stroke-[2.5] [stroke-linecap:round] [stroke-linejoin:round]',
            inverted ? 'stroke-accent' : 'stroke-on-accent',
          )}
          d="M7 21l6-6 4 4 8-9"
        />
      </svg>
      {showName ? (
        <span className="text-[20px] font-bold tracking-[-0.02em]">{APP_NAME}</span>
      ) : (
        <span className="sr-only">{APP_NAME}</span>
      )}
    </span>
  )
}
