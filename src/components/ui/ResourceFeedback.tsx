import { Button } from './Button'
import './ui.css'

interface ResourceFeedbackProps {
  message?: string
  onRetry?: () => void
}

export function ResourceFeedback({ message, onRetry }: ResourceFeedbackProps) {
  if (!message) return <p className="ui-resource-feedback" role="status">読み込み中...</p>

  return (
    <div className="ui-resource-feedback" role="alert">
      <p>{message}</p>
      {onRetry && <Button variant="secondary" onClick={onRetry}>再試行</Button>}
    </div>
  )
}
