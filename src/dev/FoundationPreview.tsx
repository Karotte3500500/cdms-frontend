import { useState } from 'react'
import { ScreenLayout } from '../components/layout/ScreenLayout'
import { AppHeader, Button, Dialog, SelectField, StatusBadge, TextField } from '../components/ui'
import './foundation-preview.css'

export function FoundationPreview() {
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <ScreenLayout
      header={<AppHeader title="衣類管理" onBack={() => window.history.back()} />}
      toolbar={<p className="foundation-preview__caption">共通UI部品の表示確認</p>}
      footer={<Button size="large" onClick={() => setDialogOpen(true)}>ダイアログを開く</Button>}
    >
      <div className="foundation-preview">
        <h2>ボタン</h2>
        <Button>登録する</Button>
        <Button variant="secondary">入居者一覧へ</Button>
        <Button size="large">スキャンを開始</Button>
        <Button variant="secondary" size="large">次の衣類をスキャン</Button>

        <h2>入力欄</h2>
        <TextField label="衣類名" placeholder="入力してください" />
        <SelectField label="種類" defaultValue="outer">
          <option value="outer">上着</option>
          <option value="shirt">シャツ</option>
        </SelectField>

        <h2>状態</h2>
        <div className="foundation-preview__badges">
          <StatusBadge status="stored" />
          <StatusBadge status="washing" />
          <StatusBadge status="ready" />
          <StatusBadge status="missing" />
        </div>
      </div>

      <Dialog
        open={dialogOpen}
        title="入居者を追加"
        description="入居者の基本情報を登録します"
        onClose={() => setDialogOpen(false)}
      >
        <TextField label="氏名" placeholder="名前を入力" />
        <TextField label="備考（任意）" placeholder="必要な場合のみ入力" />
        <Button onClick={() => setDialogOpen(false)}>登録する</Button>
      </Dialog>
    </ScreenLayout>
  )
}
