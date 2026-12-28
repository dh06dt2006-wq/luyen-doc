import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Đặt BASE=/luyen-doc/ khi đăng lên GitHub Pages.
  base: process.env.BASE ?? '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Luyện Đọc',
        short_name: 'Luyện Đọc',
        description: 'Bé tập đọc: nhận mặt chữ, ghép vần, trò chơi trí nhớ',
        lang: 'vi',
        display: 'standalone',
        orientation: 'any',
        background_color: '#fff8ec',
        theme_color: '#fff8ec',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        // Học offline: cache toàn bộ dữ liệu, hình, âm thanh.
        globPatterns: ['**/*.{js,css,html,svg,png,webp,json,mp3,m4a,ogg,woff2,bin}'],
        // Kho ảnh Nhìn hình đoán chữ nặng: không tải hết lúc cài, mở chủ đề nào thì giữ lại chủ đề đó.
        // Bộ giọng (giong/) app tự tải vào IndexedDB, xem src/logic/giong-kem.ts.
        globIgnores: ['**/node_modules/**/*', 'anh/**', 'giong/**'],
        navigateFallbackDenylist: [/\/data\//],
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.includes('/anh/'),
          handler: 'CacheFirst',
          options: { cacheName: 'anh-nhin-hinh', expiration: { maxEntries: 800 } },
        }],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
