import { StatusBadge } from './StatusBadge'
import type { StatusBadgeStatus } from './StatusBadge'
import './ui.css'

interface StatusHistoryItemProps {
  dateTime: string
  dateLabel: string
  status: StatusBadgeStatus
}

export function StatusHistoryItem({ dateTime, dateLabel, status }: StatusHistoryItemProps) {
  return (
    <li className="ui-history-item">
      <time className="ui-history-item__date" dateTime={dateTime}>{dateLabel}</time>
      <StatusBadge status={status} />
    </li>
  )
}
