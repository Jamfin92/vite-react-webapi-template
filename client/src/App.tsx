import { BrowserRouter, Route, Routes } from 'react-router'
import { Layout } from '@/components/layout'
import { routes } from '@/routes'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {routes.map(({ path, Component }) => (
            <Route key={path} path={path} element={<Component />} />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
