export class ApiError extends Error {
  readonly status: number | null
  readonly fieldErrors: Record<string, string[]>

  constructor(message: string, status: number | null, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

const csrfHeader = 'X-CSRF-TOKEN'
let csrfToken: string | null = null

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readFieldErrors(value: unknown): Record<string, string[]> {
  if (!isRecord(value)) return {}

  const errors: Record<string, string[]> = {}
  for (const [key, messages] of Object.entries(value)) {
    if (!Array.isArray(messages)) continue
    const strings = messages.filter((message): message is string => typeof message === 'string')
    if (strings.length > 0) {
      // ASP.NET Core の自動バインド時は Name のようなキーもあり得る。
      errors[key.charAt(0).toLowerCase() + key.slice(1)] = strings
    }
  }
  return errors
}

async function responseError(response: Response): Promise<ApiError> {
  let body: unknown
  try {
    body = await response.json()
  } catch {
    // JSON 以外のエラー応答でも HTTP ステータスは保持する。
  }

  const problem = isRecord(body) ? body : {}
  const detail = typeof problem.detail === 'string' ? problem.detail : null
  const title = typeof problem.title === 'string' ? problem.title : null
  return new ApiError(
    detail ?? title ?? `HTTP ${response.status}`,
    response.status,
    readFieldErrors(problem.errors),
  )
}

async function requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, { ...options, credentials: 'same-origin' })
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error
    throw new ApiError('サーバーに接続できません。', null)
  }

  if (!response.ok) throw await responseError(response)

  const receivedToken = response.headers.get(csrfHeader)
  if (receivedToken) csrfToken = receivedToken

  return response.json() as Promise<T>
}

async function ensureCsrfToken(signal?: AbortSignal): Promise<string> {
  if (csrfToken) return csrfToken

  // 現行バックエンドでは GET /api/residents がトークンを発行する。
  await requestJson<unknown>('/api/residents', { cache: 'no-store', signal })
  if (!csrfToken) {
    throw new ApiError('フォーム送信用のCSRFトークンを取得できません。', null)
  }
  return csrfToken
}

export const apiClient = {
  get<T>(path: string, signal?: AbortSignal): Promise<T> {
    return requestJson<T>(path, { signal })
  },

  postJson<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
    return requestJson<T>(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  },

  async sendForm<T>(
    path: string,
    method: 'POST' | 'PATCH',
    body: FormData,
    signal?: AbortSignal,
  ): Promise<T> {
    const token = await ensureCsrfToken(signal)
    // multipart の Content-Type と boundary はブラウザに生成させる。
    return requestJson<T>(path, {
      method,
      headers: { [csrfHeader]: token },
      body,
      signal,
    })
  },
}
