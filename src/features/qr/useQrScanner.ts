import { useCallback, useEffect, useRef, useState } from 'react'
import QrScanner from 'qr-scanner'

export type QrScannerStatus = 'idle' | 'starting' | 'scanning' | 'error'

export function useQrScanner(onDetected: (payload: string) => void) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const scannerRef = useRef<QrScanner | null>(null)
  const onDetectedRef = useRef(onDetected)
  const [status, setStatus] = useState<QrScannerStatus>('idle')
  const [error, setError] = useState<unknown>(null)
  const [videoReady, setVideoReady] = useState(false)

  useEffect(() => {
    onDetectedRef.current = onDetected
  }, [onDetected])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const markReady = () => {
      if (video.videoWidth > 0 && video.videoHeight > 0) setVideoReady(true)
    }
    const markNotReady = () => setVideoReady(false)
    video.addEventListener('loadedmetadata', markReady)
    video.addEventListener('loadeddata', markReady)
    video.addEventListener('playing', markReady)
    video.addEventListener('emptied', markNotReady)
    return () => {
      video.removeEventListener('loadedmetadata', markReady)
      video.removeEventListener('loadeddata', markReady)
      video.removeEventListener('playing', markReady)
      video.removeEventListener('emptied', markNotReady)
    }
  }, [])

  const stop = useCallback(() => {
    const scanner = scannerRef.current
    scannerRef.current = null
    scanner?.destroy()
    setVideoReady(false)
    setStatus('idle')
  }, [])

  const start = useCallback(async () => {
    if (!videoRef.current || scannerRef.current) return

    setError(null)
    setVideoReady(false)
    setStatus('starting')
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    const scanner = new QrScanner(
      videoRef.current,
      (result) => onDetectedRef.current(result.data),
      { preferredCamera: isMobile ? 'environment' : 'user', maxScansPerSecond: 8, returnDetailedScanResult: true },
    )
    scannerRef.current = scanner

    try {
      await scanner.start()
      if (scannerRef.current === scanner) setStatus('scanning')
    } catch (reason) {
      scanner.destroy()
      if (scannerRef.current === scanner) {
        scannerRef.current = null
        setError(reason)
        setStatus('error')
      }
    }
  }, [])

  useEffect(() => () => {
    scannerRef.current?.destroy()
    scannerRef.current = null
  }, [])

  return { videoRef, videoReady, status, error, start, stop }
}
