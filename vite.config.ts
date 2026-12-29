/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

import { serviceWorker } from './plugins/serviceWorker.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const readToken = env.TMDB_READ_TOKEN?.trim()
  const apiKey = env.TMDB_API_KEY?.trim()

  return {
    plugins: [react(), serviceWorker(path.resolve(import.meta.dirname, 'src/service-worker.js'))],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      proxy: {
        '/api/tmdb': {
          target: 'https://api.themoviedb.org',
          changeOrigin: true,
          rewrite: (requestPath) => {
            const url = new URL(requestPath.replace(/^\/api\/tmdb/, '/3'), 'http://localhost')
            if (!readToken && apiKey) url.searchParams.set('api_key', apiKey)
            return url.pathname + url.search
          },
          headers: readToken ? { Authorization: `Bearer ${readToken}` } : {},
        },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (!id.includes('node_modules')) return undefined
            if (id.includes('/react/') || id.includes('/react-dom/')) return 'react'
            if (id.includes('/react-router')) return 'router'
            if (id.includes('/@tanstack/react-query/')) return 'query'
            if (id.includes('/framer-motion/')) return 'motion'
            if (
              id.includes('/lucide-react/') ||
              id.includes('/class-variance-authority/') ||
              id.includes('/clsx/') ||
              id.includes('/tailwind-merge/')
            ) {
              return 'ui'
            }
            return 'vendor'
          },
        },
      },
    },
    test: {
      include: ['src/**/*.test.{ts,tsx}', 'test/**/*.test.ts'],
      restoreMocks: true,
      unstubGlobals: true,
      unstubEnvs: true,
      env: { TZ: 'America/Sao_Paulo' },
    },
  }
})
