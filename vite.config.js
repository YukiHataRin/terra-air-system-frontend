import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/devices': {
        target: 'https://api.terra.fclinlab.com',
        changeOrigin: true
      },
      '/readings': {
        target: 'https://api.terra.fclinlab.com',
        changeOrigin: true
      },
      '/api': {
        target: 'https://api.terra.fclinlab.com',
        changeOrigin: true
      }
    }
  }
})
