/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // GitHub Pages 子路径；本地 `vite` / `preview` 也走同一 base
  base: '/Salary-Manage/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'pwa-192.png', 'pwa-512.png'],
      manifest: {
        name: '工资洞察',
        short_name: '工资洞察',
        description: '本地查看工资涨跌与构成',
        theme_color: '#F4F5F2',
        background_color: '#F4F5F2',
        display: 'standalone',
        lang: 'zh-CN',
        start_url: '/Salary-Manage/',
        scope: '/Salary-Manage/',
        icons: [
          {
            src: 'pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
})

