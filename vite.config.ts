/// <reference types="vitest" />

import legacy from '@vitejs/plugin-legacy'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { defineConfig } from 'vite'
import { applyFsEnvAliases } from './scripts/applyFsEnvAliases.mjs'

// Cursor Cloud Secrets refuse `VITE_*` names — copy `FIREBASE_*` (primary) and
// optional `FS_*` → `VITE_*` early so `import.meta.env.VITE_*` resolves.
applyFsEnvAliases()

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    legacy(),
    {
      name: 'inject-app-build-meta',
      transformIndexHtml(html) {
        const buildId = process.env.VITE_APP_BUILD_ID ?? Date.now().toString(36);
        return html.replace(
          '<meta http-equiv="Cache-Control" content="no-cache" />',
          `<meta http-equiv="Cache-Control" content="no-cache" />\n    <meta name="app-build" content="${buildId}" />`,
        );
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    // Prefer localhost over 127.0.0.1 — staging CORS allows localhost:5173 only.
    host: 'localhost',
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    // Node 22+/26: jsdom localStorage throws on opaque origins unless a URL is set.
    environmentOptions: {
      jsdom: {
        url: 'http://localhost/',
      },
    },
  },
})
