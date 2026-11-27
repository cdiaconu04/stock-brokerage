import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../../lib/cx'
import { Spinner } from './Spinner'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  fullWidth?: boolean
  loading?: boolean
}

const BASE =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'min-h-11 px-6 text-[15px] border-transparent bg-accent text-on-accent enabled:hover:bg-accent-hover',
  secondary: 'min-h-11 px-6 text-[15px] border-line bg-transparent text-ink enabled:hover:border-ink-muted',
  ghost: 'min-h-8 px-2 text-[13px] border-transparent bg-transparent text-ink-secondary enabled:hover:text-ink',
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(BASE, VARIANTS[variant], fullWidth && 'w-full', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner /> : children}
    </button>
  )
}
