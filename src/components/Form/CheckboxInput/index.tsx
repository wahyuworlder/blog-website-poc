import { forwardRef, InputHTMLAttributes } from 'react'
import clsx from 'clsx'

type CheckboxInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: boolean
}

export const CheckboxInput = forwardRef<HTMLInputElement, CheckboxInputProps>(
  ({ label, className, error, ...props }, ref) => {
    return (
      <label
        className={clsx(
          'flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm shadow-sm transition',
          error ? 'border-red-300 bg-red-50' : 'border-slate-300 bg-white',
          className
        )}
      >
        <input
          ref={ref}
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
          {...props}
        />
        <span className="text-slate-700">{label}</span>
      </label>
    )
  }
)

CheckboxInput.displayName = 'CheckboxInput'
