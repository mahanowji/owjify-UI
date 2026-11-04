
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/account/create': {
        target: 'https://localhost:7121',
        changeOrigin: true,
        secure: false,
        rewrite: () => '/api/v1/Auth/register',
      },

      '/api/account/confirm-email': {
        target: 'https://localhost:7121',
        changeOrigin: true,
        secure: false,
        rewrite: () => '/api/v1/Auth/confirm-email',
      },
    },
  },
})
