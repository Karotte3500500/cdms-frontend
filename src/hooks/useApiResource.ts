import { useEffect, useReducer, useState } from 'react'

export type ResourceState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: unknown }

export function useApiResource<T>(key: string, load: (signal: AbortSignal) => Promise<T>) {
  const [attempt, retry] = useReducer((count: number) => count + 1, 0)
  const requestKey = `${key}:${attempt}`
  const [result, setResult] = useState<{ key: string; state: ResourceState<T> }>(() => ({
    key: requestKey,
    state: { status: 'loading' },
  }))

  useEffect(() => {
    const controller = new AbortController()

    void load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, state: { status: 'success', data } })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, state: { status: 'error', error } })
        }
      },
    )

    return () => controller.abort()
  }, [load, requestKey])

  const state: ResourceState<T> = result.key === requestKey ? result.state : { status: 'loading' }
  return { state, retry }
}
