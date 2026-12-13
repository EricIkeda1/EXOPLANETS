import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const nasaProxy = {
  target: 'https://exoplanetarchive.ipac.caltech.edu',
  changeOrigin: true,
  secure: true,
  rewrite: (path: string) => path.replace(/^\/api\/exoplanets/, '/TAP/sync'),
}

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/exoplanets': nasaProxy,
    },
  },
  preview: {
    proxy: {
      '/api/exoplanets': nasaProxy,
    },
  },
})
