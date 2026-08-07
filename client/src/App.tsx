import { useApi } from './lib/useApi'

type Hello = { message: string }

function App() {
  const hello = useApi<Hello>('/api/hello')

  return (
    <main style={{ fontFamily: 'system-ui', padding: '4rem', textAlign: 'center' }}>
      <h1>vite-react-webapi-template</h1>
      {hello.status === 'loading' && <p>Contacting server…</p>}
      {hello.status === 'error' && <p>Server unreachable: {hello.error}</p>}
      {hello.status === 'success' && <p>{hello.data.message}</p>}
    </main>
  )
}

export default App
