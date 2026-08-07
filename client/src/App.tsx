import { useApi } from './lib/useApi'

type Hello = { message: string }

function App() {
  const hello = useApi<Hello>('/api/hello')

  return (
    <main className="p-16 text-center font-sans">
      <h1 className="text-3xl font-bold tracking-tight">vite-react-webapi-template</h1>
      {hello.status === 'loading' && <p>Contacting server…</p>}
      {hello.status === 'error' && <p>Server unreachable: {hello.error}</p>}
      {hello.status === 'success' && <p>{hello.data.message}</p>}
    </main>
  )
}

export default App
