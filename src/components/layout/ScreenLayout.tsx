import type { ReactNode } from 'react'
import './screen-layout.css'

interface ScreenLayoutProps {
  header: ReactNode
  toolbar?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

export function ScreenLayout({ header, toolbar, footer, children }: ScreenLayoutProps) {
  return (
    <div className="screen-layout">
      {header}
      {toolbar && <div className="screen-layout__toolbar">{toolbar}</div>}
      <main className="screen-layout__content">{children}</main>
      {footer && <footer className="screen-layout__footer">{footer}</footer>}
    </div>
  )
}
