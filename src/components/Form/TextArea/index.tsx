import { forwardRef, TextareaHTMLAttributes } from 'react'
import clsx from 'clsx'

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  error?: boolean
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={clsx(
          'min-h-[120px] w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition',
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

TextArea.displayName = 'TextArea'
