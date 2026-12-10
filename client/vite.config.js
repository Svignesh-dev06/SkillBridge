import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', 'VITE_')
  return {
    base: globalThis.process?.env?.VITE_BASE_PATH || env.VITE_BASE_PATH || '/',
    devtools: {
      apply: 'serve',
    },
    plugins: [react()],
  }
})
