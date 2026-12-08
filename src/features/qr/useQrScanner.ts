import { useCallback, useEffect, useRef, useState } from 'react'
import QrScanner from 'qr-scanner'

export type QrScannerStatus = 'idle' | 'starting' | 'scanning' | 'error'

export function useQrScanner(onDetected: (payload: string) => void) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const scannerRef = useRef<QrScanner | null>(null)
  const onDetectedRef = useRef(onDetected)
  const [status, setStatus] = useState<QrScannerStatus>('idle')
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    onDetectedRef.current = onDetected
  }, [onDetected])

  const stop = useCallback(() => {
    const scanner = scannerRef.current
    scannerRef.current = null
    scanner?.destroy()
    setStatus('idle')
  }, [])

  const start = useCallback(async () => {
    if (!videoRef.current || scannerRef.current) return

    setError(null)
    setStatus('starting')
    const scanner = new QrScanner(
      videoRef.current,
      (result) => onDetectedRef.current(result.data),
      { preferredCamera: 'environment', maxScansPerSecond: 8, returnDetailedScanResult: true },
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

  return { videoRef, status, error, start, stop }
}
