import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import dns from 'node:dns'

// Node 18+ defaults to IPv6 (::1). This ensures localhost resolves to IPv4 (127.0.0.1) first
// which avoids ECONNREFUSED when Kestrel binds to 127.0.0.1
dns.setDefaultResultOrder('ipv4first')

// Trust ASP.NET Core self-signed development certificates in local proxy
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendTarget = env.VITE_BACKEND_URL || 'https://localhost:7121'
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
        '/hubs': {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
          ws: true,
        },
        '/uploads': {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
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
