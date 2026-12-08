import { useCallback } from 'react'
import { ScreenLayout } from '../components/layout/ScreenLayout'
import { AppHeader, GarmentPhoto, ResourceFeedback, StatusBadge, StatusHistoryItem } from '../components/ui'
import { garmentRepository } from '../data'
import { useApiResource } from '../hooks/useApiResource'
import { navigate, paths } from '../navigation'
import { resourceError } from './resource-error'

interface GarmentDetailPageProps {
  garmentId: string
}

function historyDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat('ja-JP', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

export function GarmentDetailPage({ garmentId }: GarmentDetailPageProps) {
  const load = useCallback((signal: AbortSignal) => garmentRepository.get(garmentId, signal), [garmentId])
  const { state, retry } = useApiResource(garmentId, load)
  const failure = state.status === 'error'
    ? resourceError(state.error, '衣類が見つかりません。')
    : null
  const residentPath = state.status === 'success'
    ? paths.resident(state.data.resident.id)
    : paths.residents

  return (
    <ScreenLayout header={<AppHeader title="衣類詳細" onBack={() => navigate(residentPath)} />}>
      {state.status === 'loading' && <ResourceFeedback />}
      {failure && <ResourceFeedback message={failure.message} onRetry={failure.retryable ? retry : undefined} />}
      {state.status === 'success' && (
        <>
          <section className="garment-summary" aria-label="衣類情報">
            <GarmentPhoto photoUrl={state.data.photoUrl} size="detail" />
            <div className="garment-summary__identity">
              <h2>{state.data.name}</h2>
              <p>所有者：{state.data.resident.name}</p>
              <p className="garment-summary__meta">種類：{state.data.category} / {state.data.id}</p>
            </div>
          </section>
          <div className="garment-current-state">
            <span>現在の状態</span>
            <StatusBadge status={state.data.status} />
          </div>
          <section className="screen-section" aria-labelledby="history-heading">
            <div className="screen-section-heading">
              <h2 id="history-heading">状態変更履歴</h2>
            </div>
            {state.data.history.length > 0 ? (
              <ol className="garment-history-list">
                {state.data.history.map((event, index) => (
                  <StatusHistoryItem
                    key={`${event.changedAtUtc}-${index}`}
                    dateTime={event.changedAtUtc}
                    dateLabel={historyDate(event.changedAtUtc)}
                    status={event.toStatus}
                  />
                ))}
              </ol>
            ) : (
              <p className="screen-empty-state">状態変更履歴はありません。</p>
            )}
          </section>
        </>
      )}
    </ScreenLayout>
  )
}
