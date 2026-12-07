import storedDot from '../../assets/status-stored.svg'
import washingDot from '../../assets/status-washing.svg'
import readyDot from '../../assets/status-ready.svg'
import missingDot from '../../assets/status-missing.svg'
import './ui.css'

export type StatusBadgeStatus = 'stored' | 'washing' | 'ready' | 'missing'

const statusPresentation: Record<StatusBadgeStatus, { label: string; dot: string }> = {
  stored: { label: '保管中', dot: storedDot },
  washing: { label: '洗濯中', dot: washingDot },
  ready: { label: '返却待ち', dot: readyDot },
  missing: { label: '所在不明', dot: missingDot },
}

interface StatusBadgeProps {
  status: StatusBadgeStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, dot } = statusPresentation[status]

  return (
    <span className="ui-status-badge">
      <img src={dot} alt="" width="9" height="9" />
      {label}
    </span>
  )
}
