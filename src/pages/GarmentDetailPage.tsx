import { useCallback, useState } from 'react'
import type { GarmentStatus } from '../data'
import { ScreenLayout } from '../components/layout/ScreenLayout'
import { AppHeader, Button, GarmentPhoto, ResourceFeedback, StatusBadge, StatusHistoryItem } from '../components/ui'
import { GarmentQrDialog } from '../components/ui/WorkflowDialogs'
import { garmentRepository } from '../data'
import { useApiResource } from '../hooks/useApiResource'
import { navigate, paths, useLocationKey } from '../navigation'
import { resourceError } from './resource-error'

interface GarmentDetailPageProps { garmentId: string }

function historyDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('ja-JP', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(date)
}

const statuses: { value: GarmentStatus; label: string }[] = [
  { value: 'stored', label: '保管中' }, { value: 'washing', label: '洗濯中' },
  { value: 'ready', label: '返却待ち' }, { value: 'missing', label: '所在不明' },
]

export function GarmentDetailPage({ garmentId }: GarmentDetailPageProps) {
  const load = useCallback((signal: AbortSignal) => garmentRepository.get(garmentId, signal), [garmentId])
  const { state, retry } = useApiResource(garmentId, load)
  const locationKey = useLocationKey()
  const [selectedStatus, setSelectedStatus] = useState<GarmentStatus | null>(null)
  const [savingStatus, setSavingStatus] = useState(false)
  const [statusError, setStatusError] = useState('')
  const [qrOpen, setQrOpen] = useState(new URLSearchParams(locationKey.split('?')[1] ?? '').get('showQr') === '1')
  const [savedQrGarment, setSavedQrGarment] = useState<{ id: string; name: string } | null>(null)

  const failure = state.status === 'error' ? resourceError(state.error, '衣類が見つかりません。') : null
  const residentPath = state.status === 'success' ? paths.resident(state.data.resident.id) : paths.residents
  const activeStatus = selectedStatus ?? (state.status === 'success' ? state.data.status : null)

  async function saveStatus() {
    if (state.status !== 'success' || !selectedStatus || selectedStatus === state.data.status || savingStatus) return
    setSavingStatus(true)
    setStatusError('')
    try {
      const updated = await garmentRepository.changeStatus(garmentId, selectedStatus)
      setSelectedStatus(updated.status)
      retry()
    } catch (reason) {
      setStatusError(reason instanceof Error ? reason.message : '状態を更新できませんでした。')
    } finally {
      setSavingStatus(false)
    }
  }

  function openQr() {
    if (state.status !== 'success') return
    setSavedQrGarment({ id: state.data.id, name: state.data.name })
    setQrOpen(true)
  }

  function closeQr() {
    setQrOpen(false)
    if (locationKey.includes('?showQr=1')) navigate(paths.garment(garmentId), { replace: true })
  }

  return (
    <ScreenLayout
      header={<AppHeader title="衣類詳細" onBack={() => navigate(residentPath)} />}
      footer={state.status === 'success' ? <>
        <Button disabled={savingStatus || activeStatus === state.data.status} onClick={() => void saveStatus()}>{savingStatus ? '更新中…' : '状態を更新'}</Button>
        <Button variant="secondary" onClick={() => navigate(paths.scan)}>次の衣類をスキャン</Button>
      </> : undefined}
    >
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
          <div className="garment-current-state"><span>現在の状態</span><StatusBadge status={state.data.status} /></div>
          <section className="screen-section" aria-labelledby="status-select-heading">
            <div className="screen-section-heading"><h2 id="status-select-heading">状態を変更</h2></div>
            <div className="garment-status-options" role="group" aria-label="変更後の状態">
              {statuses.map(({ value, label }) => <button key={value} type="button" className={`garment-status-option${activeStatus === value ? ' is-selected' : ''}`} aria-pressed={activeStatus === value} onClick={() => setSelectedStatus(value)}>{label}</button>)}
            </div>
            {statusError && <p className="workflow-error" role="alert">{statusError}</p>}
            <div className="garment-secondary-actions">
              <Button variant="secondary" onClick={openQr}>QRコードを表示</Button>
              <Button variant="secondary" onClick={() => navigate(paths.editGarment(garmentId))}>衣類情報を編集</Button>
            </div>
          </section>
          <section className="screen-section garment-note" aria-label="衣類メモ"><span>メモ</span><p>{state.data.note || 'なし'}</p></section>
          <section className="screen-section" aria-labelledby="history-heading">
            <div className="screen-section-heading"><h2 id="history-heading">状態変更履歴</h2></div>
            {state.data.history.length > 0 ? (
              <ol className="garment-history-list">{state.data.history.map((event, index) => <StatusHistoryItem key={`${event.changedAtUtc}-${index}`} dateTime={event.changedAtUtc} dateLabel={historyDate(event.changedAtUtc)} status={event.toStatus} />)}</ol>
            ) : <p className="screen-empty-state">状態変更履歴はありません。</p>}
          </section>
        </>
      )}
      <GarmentQrDialog open={qrOpen} garment={savedQrGarment ?? (state.status === 'success' ? state.data : null)} onClose={closeQr} />
    </ScreenLayout>
  )
}
