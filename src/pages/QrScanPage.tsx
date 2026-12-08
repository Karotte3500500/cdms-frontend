import { useCallback, useEffect, useRef, useState } from 'react'
import { ScreenLayout } from '../components/layout/ScreenLayout'
import { AppHeader, Button } from '../components/ui'
import { GarmentIdSearchDialog } from '../components/ui/WorkflowDialogs'
import { navigate, paths } from '../navigation'
import { useQrScanner } from '../features/qr/useQrScanner'

function cameraErrorMessage(error: unknown) {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    return 'カメラを使うにはHTTPSでこのページを開いてください。'
  }
  if (error instanceof DOMException) {
    if (error.name === 'NotAllowedError' || error.name === 'SecurityError') return 'カメラの使用が許可されていません。ブラウザーの設定を確認してください。'
    if (error.name === 'NotFoundError' || error.name === 'OverconstrainedError') return '利用できるカメラが見つかりません。'
    if (error.name === 'NotReadableError' || error.name === 'AbortError') return 'カメラを起動できませんでした。ほかのアプリが使用中でないか確認してください。'
  }
  return 'カメラを起動できませんでした。もう一度お試しください。'
}

export function QrScanPage() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [scanError, setScanError] = useState('')
  const [scannedId, setScannedId] = useState('')
  const handledRef = useRef(false)
  const onDetected = useCallback((payload: string) => {
    if (handledRef.current) return
    if (!/^G\d{3}$/.test(payload.trim())) {
      setScanError('衣類のQRコードを読み取ってください。')
      return
    }
    handledRef.current = true
    setScanError('')
    setScannedId(payload.trim())
  }, [])
  const { videoRef, videoReady, status, error, start, stop } = useQrScanner(onDetected)

  useEffect(() => {
    if (!scannedId) return
    stop()
    navigate(paths.garment(scannedId))
  }, [scannedId, stop])

  useEffect(() => {
    if (status !== 'starting' || videoReady) return
    const timeout = window.setTimeout(() => {
      setScanError('カメラから映像が届きません。カメラを停止して、もう一度お試しください。')
    }, 8000)
    return () => window.clearTimeout(timeout)
  }, [status, videoReady])

  async function beginScan() {
    handledRef.current = false
    setScanError('')
    await start()
  }

  function openManualSearch() {
    stop()
    setSearchOpen(true)
  }

  return (
    <ScreenLayout
      header={<AppHeader title="衣類管理" />}
      footer={(
        <Button size="large" onClick={() => status === 'scanning' || status === 'starting' ? stop() : void beginScan()}>
          {status === 'starting' && !videoReady ? 'カメラを起動中…' : status === 'scanning' || status === 'starting' ? 'スキャンを停止' : 'スキャンを開始'}
        </Button>
      )}
    >
      <section className="qr-scan-page" aria-labelledby="qr-scan-heading">
        <h1 id="qr-scan-heading">QRコードをスキャン</h1>
        <p className="qr-scan-page__hint">衣類のQRコードを枠内に映してください。</p>
        <div className={`qr-camera${videoReady ? ' is-active' : ''}`}>
          <video ref={videoRef} className="qr-camera__video" muted playsInline aria-label="カメラ映像" />
          {!videoReady && (
            <div className="qr-camera__placeholder" aria-hidden="true">
              <span>カメラ映像がここに表示されます</span>
            </div>
          )}
          <div className="qr-camera__frame" aria-hidden="true" />
        </div>
        {status === 'starting' && !videoReady && !scanError && <p className="qr-scan-page__status" role="status">カメラを起動しています…</p>}
        {(error || scanError) && <p className="workflow-error qr-scan-page__error" role="alert">{scanError || cameraErrorMessage(error)}</p>}
        <section className="qr-scan-page__other" aria-labelledby="qr-other-heading">
          <h2 id="qr-other-heading">その他の操作</h2>
          <Button variant="secondary" onClick={() => { stop(); navigate(paths.residents) }}>入居者一覧へ</Button>
          <Button variant="secondary" onClick={openManualSearch}>衣類IDを手入力して検索</Button>
        </section>
      </section>
      <GarmentIdSearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </ScreenLayout>
  )
}
