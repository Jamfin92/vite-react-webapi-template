import { useEffect, useState } from 'react'

export type ApiState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T }

/**
 * The one data-fetching effect in this template.
 *
 * Fetching in an effect is legitimate — the network is an external system —
 * but it must handle the race where the component re-renders (or unmounts)
 * before the response lands. AbortController does that: the cleanup function
 * cancels the in-flight request, so a stale response can never overwrite a
 * newer one. Every page in this app fetches through this hook rather than
 * writing its own effect.
 */
export function useApi<T>(url: string): ApiState<T> {
  const [state, setState] = useState<ApiState<T>>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    setState({ status: 'loading' })

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
        return res.json() as Promise<T>
      })
      .then((data) => setState({ status: 'success', data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({ status: 'error', error: String(error) })
      })

    return () => controller.abort()
  }, [url])

  return state
}
