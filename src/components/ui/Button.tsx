import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './ui.css'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children: ReactNode
  variant?: 'primary' | 'secondary'
  size?: 'default' | 'large'
}

export function Button({
  children,
  variant = 'primary',
  size = 'default',
  className = '',
  type = 'button',
  ...buttonProps
}: ButtonProps) {
  return (
    <button
      {...buttonProps}
      type={type}
      className={`ui-button ui-button--${variant} ui-button--${size} ${className}`.trim()}
    >
      {children}
    </button>
  )
}
