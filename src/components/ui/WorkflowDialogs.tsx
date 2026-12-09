import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import QRCode from 'qrcode'
import { ApiError, garmentRepository, residentRepository } from '../../data'
import type { GarmentDetail, ResidentDetail } from '../../data'
import { navigate, paths } from '../../navigation'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { TextField } from './TextField'

interface ResidentCreateDialogProps {
  open: boolean
  onClose: () => void
  onCreated: (resident: ResidentDetail) => void
}

export function ResidentCreateDialog({ open, onClose, onCreated }: ResidentCreateDialogProps) {
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setFieldErrors({})
    setSending(true)
    try {
      const resident = await residentRepository.create({ name: name.trim(), note: note.trim() || null })
      onCreated(resident)
      setName('')
      setNote('')
    } catch (reason) {
      if (reason instanceof ApiError && Object.keys(reason.fieldErrors).length) {
        setFieldErrors(Object.fromEntries(Object.entries(reason.fieldErrors).map(([key, values]) => [key, values[0]])))
      } else setError(reason instanceof Error ? reason.message : '入居者を登録できませんでした。')
    } finally {
      setSending(false)
    }
  }

  return (
    <Dialog open={open} title="入居者を追加" description="入居者の基本情報を登録します" onClose={onClose}>
      <form className="workflow-form" onSubmit={submit}>
        <TextField label="氏名" placeholder="名前を入力" autoComplete="name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} error={fieldErrors.name} />
        <TextField label="備考（任意）" placeholder="必要な場合のみ入力" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} error={fieldErrors.note} />
        {error && <p className="workflow-error" role="alert">{error}</p>}
        <Button type="submit" disabled={sending}>{sending ? '登録中…' : '登録する'}</Button>
      </form>
    </Dialog>
  )
}

interface GarmentIdSearchDialogProps {
  open: boolean
  onClose: () => void
}

export function GarmentIdSearchDialog({ open, onClose }: GarmentIdSearchDialogProps) {
  const [id, setId] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalizedId = id.trim().toUpperCase()
    if (!/^G\d{3}$/.test(normalizedId)) {
      setError('G001形式の衣類IDを入力してください。')
      return
    }
    setError('')
    setSending(true)
    try {
      await garmentRepository.get(normalizedId)
      onClose()
      navigate(paths.garment(normalizedId))
    } catch (reason) {
      setError(reason instanceof ApiError && reason.status === 404 ? '衣類が見つかりません。' : reason instanceof Error ? reason.message : '衣類を検索できませんでした。')
    } finally {
      setSending(false)
    }
  }

  return (
    <Dialog open={open} title="衣類IDで検索" description="QRが読み取れない場合に利用します" onClose={onClose}>
      <form className="workflow-form" onSubmit={submit}>
        <TextField label="衣類ID" placeholder="例：G001" autoCapitalize="characters" maxLength={4} value={id} onChange={(e) => setId(e.target.value)} error={error || undefined} />
        <Button type="submit" disabled={sending}>{sending ? '検索中…' : '検索する'}</Button>
      </form>
    </Dialog>
  )
}

interface GarmentQrDialogProps {
  open: boolean
  garment: Pick<GarmentDetail, 'id' | 'name'> | null
  onClose: () => void
}

export function GarmentQrDialog({ open, garment, onClose }: GarmentQrDialogProps) {
  return (
    <Dialog open={open && garment !== null} title="衣類のQRコード" description={garment ? `${garment.name} / ${garment.id}` : undefined} onClose={onClose}>
      {garment && (
        <GarmentQrCode key={garment.id} id={garment.id} />
      )}
      <Button variant="secondary" onClick={onClose}>閉じる</Button>
    </Dialog>
  )
}

function GarmentQrCode({ id }: { id: string }) {
  const [imageUrl, setImageUrl] = useState('')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    void QRCode.toDataURL(id, { width: 560, margin: 2, errorCorrectionLevel: 'M' })
      .then((url) => { if (active) setImageUrl(url) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [id])

  return (
    <div className="workflow-qr-code-container">
      {imageUrl ? <img className="workflow-qr-code" src={imageUrl} alt={`${id} のQRコード`} />
        : failed ? <p className="workflow-error" role="alert">QRコードを生成できませんでした。</p>
          : <p role="status">QRコードを生成しています…</p>}
      <strong>{id}</strong>
      <p>このQRコードを衣類に貼り付けてください。</p>
    </div>
  )
}
