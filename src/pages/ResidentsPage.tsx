import { useState } from 'react'
import { ScreenLayout } from '../components/layout/ScreenLayout'
import { AppHeader, Button, ResidentListItem, ResourceFeedback, TextField } from '../components/ui'
import { GarmentIdSearchDialog, ResidentCreateDialog } from '../components/ui/WorkflowDialogs'
import { residentRepository } from '../data'
import { useApiResource } from '../hooks/useApiResource'
import { navigate, paths } from '../navigation'
import { resourceError } from './resource-error'

export function ResidentsPage() {
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { state, retry } = useApiResource('residents', residentRepository.list)
  const failure = state.status === 'error'
    ? resourceError(state.error, '入居者一覧が見つかりません。')
    : null
  const normalizedQuery = query.trim().toLocaleLowerCase('ja-JP')
  const residents = state.status === 'success'
    ? state.data.filter((resident) =>
        resident.name.toLocaleLowerCase('ja-JP').includes(normalizedQuery))
    : []

  return (
    <ScreenLayout
      header={<AppHeader title="入居者一覧" />}
      toolbar={
        <div className="residents-toolbar">
          <TextField
            label="入居者を検索"
            placeholder="名前を入力してください"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <Button onClick={() => setAddOpen(true)}>＋ 入居者を追加</Button>
          <Button variant="secondary" onClick={() => setSearchOpen(true)}>衣類IDを手入力して検索</Button>
        </div>
      }
    >
      {state.status === 'loading' && <ResourceFeedback />}
      {failure && <ResourceFeedback message={failure.message} onRetry={failure.retryable ? retry : undefined} />}
      {state.status === 'success' && (
        <section aria-labelledby="residents-heading">
          <div className="screen-section-heading">
            <h2 id="residents-heading">登録済みの入居者</h2>
            <span>{residents.length}名</span>
          </div>
          {residents.length > 0 ? (
            <div className="screen-item-list">
              {residents.map((resident) => (
                <ResidentListItem
                  key={resident.id}
                  name={resident.name}
                  garmentCount={resident.garmentCount}
                  onSelect={() => navigate(paths.resident(resident.id))}
                />
              ))}
            </div>
          ) : (
            <p className="screen-empty-state">
              {normalizedQuery ? '一致する入居者がいません。' : '入居者はまだ登録されていません。'}
            </p>
          )}
        </section>
      )}
      <ResidentCreateDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={() => { setAddOpen(false); retry() }}
      />
      <GarmentIdSearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </ScreenLayout>
  )
}
