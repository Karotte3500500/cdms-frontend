import { ApiError } from '../data'

export function resourceError(error: unknown, notFoundMessage: string) {
  if (error instanceof ApiError) {
    if (error.status === 404) return { message: notFoundMessage, retryable: false }
    if (error.status === 400) {
      return {
        message: error.fieldErrors.id?.[0] ?? '指定されたIDを確認してください。',
        retryable: false,
      }
    }
    return { message: error.message, retryable: true }
  }

  return { message: '読み込みに失敗しました。', retryable: true }
}
