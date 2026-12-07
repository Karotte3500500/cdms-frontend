import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'
import './ui.css'

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'children'> {
  label: string
  error?: string
}

export function TextField({ label, error, id, className = '', ...inputProps }: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const describedBy = [inputProps['aria-describedby'], error ? errorId : undefined]
    .filter(Boolean)
    .join(' ') || undefined

  return (
    <div className={`ui-field ${className}`.trim()}>
      <label className="ui-field__label" htmlFor={inputId}>
        {label}
      </label>
      <input
        {...inputProps}
        id={inputId}
        className="ui-field__control"
        aria-invalid={error ? true : inputProps['aria-invalid']}
        aria-describedby={describedBy}
      />
      {error && <p className="ui-field__error" id={errorId}>{error}</p>}
    </div>
  )
}
