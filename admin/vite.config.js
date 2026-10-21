import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, existsSync } from 'node:fs'
import path from 'node:path'

/** Render serves 404.html for unknown paths. Copy the SPA shell so reloads keep working. */
function spa404Fallback() {
  return {
    name: 'spa-404-fallback',
    closeBundle() {
      // Built SPA index.html that becomes the 404 fallback shell.
      const index = path.resolve(process.cwd(), 'dist/index.html')
      // Destination path Render uses for unknown routes.
      const fallback = path.resolve(process.cwd(), 'dist/404.html')
      if (existsSync(index)) {
        copyFileSync(index, fallback)
      }
    },
  }
}

// https://vite.dev/config/
// Vite config for the admin SPA: React plugin, optional API proxy, and SPA 404 fallback.
export default defineConfig(({ mode }) => {
  // Env vars loaded for the current Vite mode (no VITE_ prefix filter).
  const env = loadEnv(mode, process.cwd(), '')
  // Backend origin used by the dev-server /api proxy.
  const proxyTarget = env.VITE_API_PROXY_TARGET || env.VITE_API_URL || 'http://localhost:4000'
  // Whether the Vite dev server should proxy /api to the backend.
  const shouldProxy = env.VITE_DISABLE_DEV_PROXY !== 'true'
  // Port for the Vite development server.
  const devPort = Number(env.VITE_DEV_SERVER_PORT || 5175)
  // Port for the Vite production-preview server.
  const previewPort = Number(env.VITE_PREVIEW_PORT || 4175)

  // Dev-server options, with proxy attached when enabled.
  const serverConfig = {
    port: devPort,
  }

  if (shouldProxy) {
    serverConfig.proxy = {
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
        secure: false,
      },
    }
  }

  return {
    plugins: [react(), spa404Fallback()],
    server: serverConfig,
    preview: {
      port: previewPort,
    },
  }
})
