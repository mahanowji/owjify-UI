import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendTarget = env.VITE_BACKEND_URL || 'https://localhost:7172'
  const enableHttps = env.VITE_ENABLE_HTTPS === 'true' || mode === 'https'

  return {
    plugins: [
      react(),
      enableHttps ? basicSsl() : undefined,
    ].filter(Boolean),
    server: {
      host: true,
      port: 5173,
      allowedHosts: true,
      proxy: {
        '/api/v1': {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
          ws: true,
          configure: (proxy) => {
            proxy.on('error', (err, req) => {
              console.error(`[Vite Proxy Error] ${req.method} ${req.url} ->`, err.message)
            })
            proxy.on('proxyReq', (_proxyReq, req) => {
              console.log(`[Vite Proxy -> Backend] ${req.method} ${req.url}`)
            })
            proxy.on('proxyRes', (proxyRes, req) => {
              console.log(`[Vite Proxy <- Backend] ${req.method} ${req.url} -> Status ${proxyRes.statusCode}`)
            })
          },
        },
        '/api': {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
          ws: true,
          rewrite: (path) => (path.startsWith('/api/v1') ? path : path.replace(/^\/api/, '/api/v1')),
          configure: (proxy) => {
            proxy.on('error', (err, req) => {
              console.error(`[Vite Proxy Error] ${req.method} ${req.url} ->`, err.message)
            })
            proxy.on('proxyReq', (_proxyReq, req) => {
              console.log(`[Vite Proxy -> Backend] ${req.method} ${req.url}`)
            })
            proxy.on('proxyRes', (proxyRes, req) => {
              console.log(`[Vite Proxy <- Backend] ${req.method} ${req.url} -> Status ${proxyRes.statusCode}`)
            })
          },
        },
        '/swagger': {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
