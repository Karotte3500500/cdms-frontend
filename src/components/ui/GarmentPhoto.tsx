import { useState } from 'react'
import './ui.css'

interface GarmentPhotoProps {
  photoUrl: string | null
  size: 'list' | 'detail'
}

export function GarmentPhoto({ photoUrl, size }: GarmentPhotoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = photoUrl !== null && photoUrl !== failedUrl

  return (
    <span className={`ui-garment-photo ui-garment-photo--${size}`}>
      {showImage ? (
        <img src={photoUrl} alt="" loading="lazy" onError={() => setFailedUrl(photoUrl)} />
      ) : size === 'detail' ? (
        <span>衣類写真</span>
      ) : null}
    </span>
  )
}
