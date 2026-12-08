import { useCallback } from 'react'
import { ScreenLayout } from '../components/layout/ScreenLayout'
import { AppHeader, Button, GarmentListItem, ResourceFeedback } from '../components/ui'
import { residentRepository } from '../data'
import { useApiResource } from '../hooks/useApiResource'
import { navigate, paths } from '../navigation'
import { resourceError } from './resource-error'

interface ResidentDetailPageProps {
  residentId: string
}

export function ResidentDetailPage({ residentId }: ResidentDetailPageProps) {
  const load = useCallback((signal: AbortSignal) => residentRepository.get(residentId, signal), [residentId])
  const { state, retry } = useApiResource(residentId, load)
  const failure = state.status === 'error'
    ? resourceError(state.error, '入居者が見つかりません。')
    : null

  return (
    <ScreenLayout header={<AppHeader title="入居者詳細" onBack={() => navigate(paths.residents)} />} footer={state.status === 'success' ? <Button size="large" onClick={() => navigate(paths.newGarment(residentId))}>＋ この入居者の衣類を登録</Button> : undefined}>
      {state.status === 'loading' && <ResourceFeedback />}
      {failure && <ResourceFeedback message={failure.message} onRetry={failure.retryable ? retry : undefined} />}
      {state.status === 'success' && (
        <>
          <section className="resident-profile" aria-label="入居者情報">
            <h2>{state.data.name}</h2>
            <div className="resident-profile__row">
              <span>入居者ID</span>
              <span>{state.data.id}</span>
            </div>
            <div className="resident-profile__row">
              <span>備考</span>
              <span>{state.data.note || 'なし'}</span>
            </div>
          </section>
          <section className="screen-section" aria-labelledby="garments-heading">
            <div className="screen-section-heading">
              <h2 id="garments-heading">所有衣類</h2>
              <span>{state.data.garments.length}着</span>
            </div>
            {state.data.garments.length > 0 ? (
              <div className="screen-item-list">
                {state.data.garments.map((garment) => (
                  <GarmentListItem
                    key={garment.id}
                    name={garment.name}
                    status={garment.status}
                    photoUrl={garment.photoUrl}
                    onSelect={() => navigate(paths.garment(garment.id))}
                  />
                ))}
              </div>
            ) : (
              <p className="screen-empty-state">登録された衣類はありません。</p>
            )}
          </section>
        </>
      )}
    </ScreenLayout>
  )
}
