import { useApi } from '@/lib/useApi'

type Hello = { message: string }

export function GuidePage() {
  const hello = useApi<Hello>('/api/hello')

  return (
    <section className="space-y-2 text-center">
      <h1 className="text-3xl font-bold tracking-tight">vite-react-webapi-template</h1>
      {hello.status === 'loading' && <p className="text-muted-foreground">Contacting server…</p>}
      {hello.status === 'error' && <p className="text-destructive">Server unreachable: {hello.error}</p>}
      {hello.status === 'success' && <p className="text-muted-foreground">{hello.data.message}</p>}
    </section>
  )
}
