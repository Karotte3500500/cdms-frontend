import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ScreenLayout } from '../components/layout/ScreenLayout'
import { AppHeader, Button, PhotoInput, ResourceFeedback, SelectField, TextField } from '../components/ui'
import { ApiError, garmentRepository, photoValidation, residentRepository } from '../data'
import type { GarmentDetail, GarmentStatus, ResidentDetail } from '../data'
import { useApiResource } from '../hooks/useApiResource'
import { navigate, paths } from '../navigation'
import { resourceError } from './resource-error'

const categories = ['上着', 'シャツ', 'ズボン', 'スカート', 'ワンピース', 'その他']
const statuses: { value: GarmentStatus; label: string }[] = [
  { value: 'stored', label: '保管中' },
  { value: 'washing', label: '洗濯中' },
  { value: 'ready', label: '返却待ち' },
  { value: 'missing', label: '所在不明' },
]

interface GarmentFormPageProps {
  residentId?: string
  garmentId?: string
}

export function GarmentFormPage({ residentId, garmentId }: GarmentFormPageProps) {
  const editing = garmentId !== undefined
  const loadGarment = useCallback((signal: AbortSignal) => garmentId ? garmentRepository.get(garmentId, signal) : Promise.resolve(null), [garmentId])
  const loadResident = useCallback((signal: AbortSignal) => residentId ? residentRepository.get(residentId, signal) : Promise.resolve(null), [residentId])
  const garmentResource = useApiResource<GarmentDetail | null>(garmentId ?? 'no-garment', loadGarment)
  const residentResource = useApiResource<ResidentDetail | null>(residentId ?? 'no-resident', loadResident)
  const garment = editing && garmentResource.state.status === 'success' ? garmentResource.state.data : null
  const owner = editing ? garment?.resident : residentResource.state.status === 'success' ? residentResource.state.data : null
  const loadState = editing ? garmentResource.state : residentResource.state
  const loadError = loadState.status === 'error' ? resourceError(loadState.error, editing ? '衣類が見つかりません。' : '入居者が見つかりません。') : null

  const [values, setValues] = useState<{ name: string; category: string; note: string; status: GarmentStatus; photo: File | null }>({
    name: '', category: '', note: '', status: 'stored', photo: null,
  })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [sending, setSending] = useState(false)
  const [initializedFor, setInitializedFor] = useState<string | null>(null)

  useEffect(() => {
    if (editing && garment && initializedFor !== garment.id) {
      // Load the API record into the controlled editor once for this garment.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValues({ name: garment.name, category: garment.category, note: garment.note ?? '', status: garment.status, photo: null })
      setInitializedFor(garment.id)
    } else if (!editing && owner && initializedFor !== owner.id) {
      setInitializedFor(owner.id)
    }
  }, [editing, garment, initializedFor, owner])

  function change<K extends keyof typeof values>(key: K, value: (typeof values)[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    setFieldErrors((current) => ({ ...current, [key]: '' }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setFieldErrors({})
    if (values.photo && !photoValidation.allowedTypes.includes(values.photo.type)) {
      setFieldErrors({ photo: 'JPEG・PNG・WebP形式の写真を選択してください。' })
      return
    }
    if (values.photo && values.photo.size > photoValidation.maxSize) {
      setFieldErrors({ photo: '写真は5MB以下にしてください。' })
      return
    }
    setSending(true)
    try {
      let saved: GarmentDetail
      if (editing && garmentId) {
        saved = await garmentRepository.update(garmentId, { name: values.name.trim(), category: values.category, note: values.note.trim() || null, photo: values.photo })
        navigate(paths.garment(saved.id))
      } else if (residentId) {
        saved = await garmentRepository.create(residentId, { name: values.name.trim(), category: values.category, note: values.note.trim() || null, status: values.status, photo: values.photo })
        navigate(`${paths.garment(saved.id)}?showQr=1`)
      }
    } catch (reason) {
      if (reason instanceof ApiError && Object.keys(reason.fieldErrors).length) {
        setFieldErrors(Object.fromEntries(Object.entries(reason.fieldErrors).map(([key, messages]) => [key, messages[0]])))
      } else setError(reason instanceof Error ? reason.message : '衣類を保存できませんでした。')
    } finally {
      setSending(false)
    }
  }

  if (loadState.status === 'loading') return <ScreenLayout header={<AppHeader title={editing ? '衣類情報を編集' : '衣類を登録'} onBack={() => navigate(editing && garmentId ? paths.garment(garmentId) : paths.resident(residentId ?? ''))} />}><ResourceFeedback /></ScreenLayout>
  if (loadError) return <ScreenLayout header={<AppHeader title={editing ? '衣類情報を編集' : '衣類を登録'} onBack={() => navigate(paths.residents)} />}><ResourceFeedback message={loadError.message} onRetry={loadError.retryable ? (editing ? garmentResource.retry : residentResource.retry) : undefined} /></ScreenLayout>
  if (!owner) return null

  const showFieldError = (key: string) => fieldErrors[key]
  return (
    <ScreenLayout
      header={<AppHeader title={editing ? '衣類情報を編集' : '衣類を登録'} onBack={() => navigate(editing && garmentId ? paths.garment(garmentId) : paths.resident(residentId ?? ''))} />}
      footer={<Button type="submit" form="garment-form" size="large" disabled={sending}>{sending ? '保存中…' : editing ? '変更を保存' : '登録してQRを発行'}</Button>}
    >
      <form id="garment-form" className="workflow-form workflow-form--page" onSubmit={submit}>
        <div className="garment-owner"><span>所有者</span><strong>{owner.name}</strong></div>
        <PhotoInput existingPhotoUrl={garment?.photoUrl} onChange={(file) => change('photo', file)} error={showFieldError('photo')} />
        <TextField label="衣類名" placeholder="衣類の名称を入力" required maxLength={100} value={values.name} onChange={(event) => change('name', event.target.value)} error={fieldErrors.name} />
        <SelectField label="種類" required value={values.category} onChange={(event) => change('category', event.target.value)} error={fieldErrors.category}>
          <option value="" disabled>選択してください</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </SelectField>
        <TextField label="メモ（任意）" placeholder="必要な場合のみ入力" maxLength={500} value={values.note} onChange={(event) => change('note', event.target.value)} error={fieldErrors.note} />
        {!editing && <SelectField label="初期状態" value={values.status} onChange={(event) => change('status', event.target.value as GarmentStatus)} error={fieldErrors.status}>
          {statuses.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </SelectField>}
        {editing && garment && <p className="workflow-readonly">現在の状態：{statuses.find(({ value }) => value === garment.status)?.label}（状態は衣類詳細から変更できます）</p>}
        {error && <p className="workflow-error" role="alert">{error}</p>}
      </form>
    </ScreenLayout>
  )
}
