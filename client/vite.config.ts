import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      // Anything under /api is forwarded to the ASP.NET Core server,
      // so client code can use relative URLs and never think about ports or CORS.
      '/api': 'http://localhost:5170',
    },
  },
})
