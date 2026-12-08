import { AppHeader, Button } from './components/ui'
import { ScreenLayout } from './components/layout/ScreenLayout'
import { navigate, paths, usePathname } from './navigation'
import { GarmentDetailPage } from './pages/GarmentDetailPage'
import { ResidentDetailPage } from './pages/ResidentDetailPage'
import { ResidentsPage } from './pages/ResidentsPage'
import { GarmentFormPage } from './pages/GarmentFormPage'
import { QrScanPage } from './pages/QrScanPage'
import './pages/screens.css'

function routeId(pathname: string, prefix: string): string | null {
  const match = pathname.match(new RegExp(`^/${prefix}/([^/]+)/?$`))
  if (!match) return null

  try {
    return decodeURIComponent(match[1])
  } catch {
    return null
  }
}

function decodedRoutePart(value: string): string | null {
  try { return decodeURIComponent(value) } catch { return null }
}

function NotFoundPage() {
  return (
    <ScreenLayout header={<AppHeader title="ページが見つかりません" />}>
      <p>指定されたページが見つかりません。</p>
      <Button variant="secondary" onClick={() => navigate(paths.residents)}>
        入居者一覧へ戻る
      </Button>
    </ScreenLayout>
  )
}

function App() {
  const pathname = usePathname()

  if (pathname === '/' || pathname === paths.scan || pathname === `${paths.scan}/`) {
    return <QrScanPage />
  }

  if (pathname === paths.residents || pathname === `${paths.residents}/`) {
    return <ResidentsPage />
  }

  const residentId = routeId(pathname, 'residents')
  if (residentId) return <ResidentDetailPage key={residentId} residentId={residentId} />

  const newGarmentMatch = pathname.match(/^\/residents\/([^/]+)\/garments\/new\/?$/)
  if (newGarmentMatch) {
    const id = decodedRoutePart(newGarmentMatch[1])
    return id ? <GarmentFormPage key={id} residentId={id} /> : <NotFoundPage />
  }

  const editGarmentMatch = pathname.match(/^\/garments\/([^/]+)\/edit\/?$/)
  if (editGarmentMatch) {
    const id = decodedRoutePart(editGarmentMatch[1])
    return id ? <GarmentFormPage key={id} garmentId={id} /> : <NotFoundPage />
  }

  const garmentId = routeId(pathname, 'garments')
  if (garmentId) return <GarmentDetailPage key={garmentId} garmentId={garmentId} />

  return <NotFoundPage />
}

export default App
