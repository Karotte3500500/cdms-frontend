import './ui.css'

interface AppHeaderProps {
  title: string
  onBack?: () => void
}

export function AppHeader({ title, onBack }: AppHeaderProps) {
  return (
    <header className="ui-app-header">
      {onBack && (
        <button className="ui-app-header__back" type="button" onClick={onBack} aria-label="戻る">
          ←
        </button>
      )}
      <h1 className="ui-app-header__title">{title}</h1>
    </header>
  )
}
