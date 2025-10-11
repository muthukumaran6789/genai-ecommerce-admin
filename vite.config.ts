import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default ({ mode }) => {
  // load .env files
  const cwd = (globalThis as any).process?.cwd?.() ?? '.'
  const env = loadEnv(mode, cwd, '')
  const proxyTarget = env.VITE_API_BASE_URL || 'http://localhost:3000'

  return defineConfig({
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        }
      }
    }
  })
}
