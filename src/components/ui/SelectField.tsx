import { useId } from 'react'
import type { ReactNode, SelectHTMLAttributes } from 'react'
import './ui.css'

export interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label: string
  children: ReactNode
  error?: string
}

export function SelectField({
  label,
  children,
  error,
  id,
  className = '',
  ...selectProps
}: SelectFieldProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const errorId = `${selectId}-error`
  const describedBy = [selectProps['aria-describedby'], error ? errorId : undefined]
    .filter(Boolean)
    .join(' ') || undefined

  return (
    <div className={`ui-field ${className}`.trim()}>
      <label className="ui-field__label" htmlFor={selectId}>
        {label}
      </label>
      <div className="ui-field__select-wrap">
        <select
          {...selectProps}
          id={selectId}
          className="ui-field__control ui-field__select"
          aria-invalid={error ? true : selectProps['aria-invalid']}
          aria-describedby={describedBy}
        >
          {children}
        </select>
      </div>
      {error && <p className="ui-field__error" id={errorId}>{error}</p>}
    </div>
  )
}
