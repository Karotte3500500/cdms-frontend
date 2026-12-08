import { useState } from 'react'
import { ScreenLayout } from '../components/layout/ScreenLayout'
import { AppHeader, ResidentListItem, ResourceFeedback, TextField } from '../components/ui'
import { residentRepository } from '../data'
import { useApiResource } from '../hooks/useApiResource'
import { navigate, paths } from '../navigation'
import { resourceError } from './resource-error'

export function ResidentsPage() {
  const [query, setQuery] = useState('')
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
        <TextField
          label="入居者を検索"
          placeholder="名前を入力してください"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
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
    </ScreenLayout>
  )
}
