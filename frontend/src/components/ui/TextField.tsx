import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  error?: string
  hint?: string
  trailing?: ReactNode
}

export function TextField({ label, error, hint, trailing, className, ...inputProps }: TextFieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint

  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[14px] font-semibold">
        {label}
      </label>
      <div
        className={cx(
          'flex items-center rounded-sm border bg-surface transition-colors duration-150',
          'focus-within:border-ink focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-focus-ring',
          error ? 'border-loss-text' : 'border-line hover:border-ink-muted',
        )}
      >
        <input
          id={id}
          className="h-11 min-w-0 flex-1 bg-transparent px-3 text-[15px] focus:outline-none"
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          {...inputProps}
        />
        {trailing && <div className="pr-1">{trailing}</div>}
      </div>
      {message && (
        <p id={messageId} className={cx('text-[13px]', error ? 'text-loss-text' : 'text-ink-secondary')}>
          {message}
        </p>
      )}
    </div>
  )
}
