import { GarmentPhoto } from './GarmentPhoto'
import { StatusBadge } from './StatusBadge'
import type { StatusBadgeStatus } from './StatusBadge'
import './ui.css'

interface GarmentListItemProps {
  name: string
  status: StatusBadgeStatus
  photoUrl: string | null
  onSelect: () => void
}

export function GarmentListItem({ name, status, photoUrl, onSelect }: GarmentListItemProps) {
  return (
    <button className="ui-list-item ui-garment-item" type="button" onClick={onSelect}>
      <GarmentPhoto photoUrl={photoUrl} size="list" />
      <span className="ui-garment-item__text">
        <span className="ui-list-item__title">{name}</span>
        <StatusBadge status={status} />
      </span>
      <span className="ui-list-item__chevron" aria-hidden="true">›</span>
    </button>
  )
}
