import './ui.css'

interface ResidentListItemProps {
  name: string
  garmentCount: number
  onSelect: () => void
}

export function ResidentListItem({ name, garmentCount, onSelect }: ResidentListItemProps) {
  return (
    <button className="ui-list-item ui-resident-item" type="button" onClick={onSelect}>
      <span className="ui-resident-item__text">
        <span className="ui-list-item__title">{name}</span>
        <span className="ui-list-item__caption">衣類{garmentCount}着</span>
      </span>
      <span className="ui-list-item__chevron" aria-hidden="true">›</span>
    </button>
  )
}
