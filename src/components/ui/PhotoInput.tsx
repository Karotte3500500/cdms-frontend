import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { photoValidation } from '../../data/photo-constraints'
import './ui.css'

interface PhotoInputProps {
  existingPhotoUrl?: string | null
  error?: string
  onChange: (file: File | null) => void
}

export function PhotoInput({ existingPhotoUrl, error, onChange }: PhotoInputProps) {
  const id = useId()
  const errorId = `${id}-error`
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null)
  const objectUrl = useRef<string | null>(null)
  const previewUrl = filePreviewUrl ?? existingPhotoUrl

  useEffect(() => {
    return () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current) }
  }, [])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current = selected ? URL.createObjectURL(selected) : null
    setFilePreviewUrl(objectUrl.current)
    onChange(selected)
  }

  return (
    <div className="ui-photo-input">
      <label className="ui-field__label" htmlFor={id}>衣類の写真</label>
      <label className="ui-photo-input__drop" htmlFor={id}>
        {previewUrl ? <img src={previewUrl} alt="選択した衣類写真" /> : <span>＋ 写真を撮影・選択</span>}
        <input
          id={id}
          type="file"
          accept={photoValidation.allowedTypes.join(',')}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={handleChange}
        />
      </label>
      <p className="ui-photo-input__hint">JPEG・PNG・WebP、5MBまで</p>
      {error && <p className="ui-field__error" id={errorId}>{error}</p>}
    </div>
  )
}
