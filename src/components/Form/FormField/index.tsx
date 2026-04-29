import { ReactNode } from 'react'

type FormFieldProps = {
  label: string
  htmlFor?: string
  required?: boolean
  error?: string
  hint?: string
  children: ReactNode
}

export function FormField({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="text-sm font-medium tracking-tight text-slate-800"
        >
          {label}
          {required && <span className="ml-1 text-rose-500">*</span>}
        </label>

        {error && (
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-medium text-rose-600 ring-1 ring-rose-200">
            Error
          </span>
        )}
      </div>

      {children}

      {error ? (
        <p
          className="flex items-center gap-2 text-sm text-rose-600"
          role="alert"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
          {error}
        </p>
      ) : hint ? (
        <p className="text-sm text-slate-500">{hint}</p>
      ) : null}
    </div>
  )
}
