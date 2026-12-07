// API の公開 ID は R001 / G001 形式。採番と形式の最終検証はサーバーが行う。
export type ResidentId = string
export type GarmentId = string

export type GarmentStatus = 'stored' | 'washing' | 'ready' | 'missing'

export interface ResidentListItem {
  id: ResidentId
  name: string
  garmentCount: number
}

export interface ResidentSummary {
  id: ResidentId
  name: string
}

export interface GarmentSummary {
  id: GarmentId
  name: string
  category: string
  status: GarmentStatus
  photoUrl: string | null
}

export interface ResidentDetail {
  id: ResidentId
  name: string
  note: string | null
  garments: GarmentSummary[]
}

export interface GarmentHistory {
  fromStatus: GarmentStatus | null
  toStatus: GarmentStatus
  // API の UTC ISO 8601 文字列。表示時に画面側で日時に変換する。
  changedAtUtc: string
}

export interface GarmentDetail {
  id: GarmentId
  name: string
  category: string
  note: string | null
  status: GarmentStatus
  photoUrl: string | null
  createdAtUtc: string
  resident: ResidentSummary
  history: GarmentHistory[]
}

export interface CreateResidentInput {
  name: string
  note?: string | null
}

export interface CreateGarmentInput {
  name: string
  category: string
  note?: string | null
  // 省略した場合、サーバーで stored になる。
  status?: GarmentStatus
  photo?: File | null
}

export interface EditGarmentInput {
  name: string
  category: string
  // 省略・空文字・null はメモの削除。編集時は name/category を必ず送る。
  note?: string | null
  // 省略・null は現在の写真を保持する。
  photo?: File | null
}
