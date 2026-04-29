import { forwardRef, InputHTMLAttributes } from 'react'
import clsx from 'clsx'

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: boolean
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={clsx(
          'w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition',
          'placeholder:text-slate-400',
          'focus:ring-4',
          error
            ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-100'
            : 'border-slate-300 focus:border-slate-500 focus:ring-slate-100',
          className
        )}
        {...props}
      />
    )
  }
)

TextInput.displayName = 'TextInput'
