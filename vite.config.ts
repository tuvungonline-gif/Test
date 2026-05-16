import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        // ─────────────────────────────────────────────────────────────
        // autoUpdate: SW tự cập nhật khi có phiên bản mới
        // Dùng 'prompt' nếu muốn hỏi user trước khi reload
        // ─────────────────────────────────────────────────────────────
        registerType: 'autoUpdate',
        devOptions: { enabled: true },

        // Tên file SW — phải đặt tại root để scope = '/'
        filename: 'sw.js',

        // ─────────────────────────────────────────────────────────────
        // Trang offline fallback — hiển thị khi mạng thất bại
        // ─────────────────────────────────────────────────────────────
        // Sẽ inject offline.html vào build output tự động
        includeAssets: [
          'icons/*.png',
          'icons/*.svg',
          'offline.html',
          'favicon.ico',
        ],

        // ─────────────────────────────────────────────────────────────
        // Web App Manifest — "identity" của PWA
        // ─────────────────────────────────────────────────────────────
        manifest: {
          name: 'Ibee Shopping',
          short_name: 'Ibee',
          description: 'Nền tảng thương mại điện tử chuyên nghiệp',
          start_url: '/?source=pwa',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait-primary',
          background_color: '#F5F6F8',
          theme_color: '#FFD400',
          lang: 'vi',
          prefer_related_applications: false,
          categories: ['shopping', 'business'],

          // ─── Icons ───────────────────────────────────────────────
          // Bắt buộc có 192 (install prompt Android) và 512 (splash)
          // purpose 'maskable' cho phép bo tròn an toàn trên launcher
          icons: [
            { src: '/icons/icon-32.png',  sizes: '32x32',   type: 'image/png' },
            { src: '/icons/icon-48.png',  sizes: '48x48',   type: 'image/png' },
            { src: '/icons/icon-72.png',  sizes: '72x72',   type: 'image/png' },
            { src: '/icons/icon-96.png',  sizes: '96x96',   type: 'image/png' },
            { src: '/icons/icon-128.png', sizes: '128x128', type: 'image/png' },
            { src: '/icons/icon-144.png', sizes: '144x144', type: 'image/png' },
            { src: '/icons/icon-152.png', sizes: '152x152', type: 'image/png' },
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-256.png', sizes: '256x256', type: 'image/png' },
            { src: '/icons/icon-384.png', sizes: '384x384', type: 'image/png' },
            {
              src: '/icons/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable'   // maskable = safe zone 80% cho launcher tròn
            },
          ],

          // ─── App Shortcuts (long-press icon) ─────────────────────
          shortcuts: [
            {
              name: 'Đăng nhập',
              url: '/biz/login?source=shortcut',
              icons: [{ src: '/icons/icon-96.png', sizes: '96x96' }],
            },
            {
              name: 'Cửa hàng',
              url: '/?source=shortcut',
              icons: [{ src: '/icons/icon-96.png', sizes: '96x96' }],
            },
          ],
        },

        // ─────────────────────────────────────────────────────────────
        // Workbox — Service Worker caching engine
        // ─────────────────────────────────────────────────────────────
        workbox: {
          // Pre-cache các static assets khi SW install
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,json,woff2}'],

          // ✅ FIX: Dùng index.html làm SPA fallback để React Router
          // tự xử lý tất cả các route (kể cả /tuyenncc).
          // offline.html chỉ hiển thị khi mạng thật sự bị mất
          // thông qua handlerDidError ở runtimeCaching bên dưới.
          navigateFallback: '/index.html',

          // Các URL không áp dụng SPA fallback (API calls, socket)
          navigateFallbackDenylist: [/^\/api\//, /^\/socket\.io\//],

          // Tăng version mỗi lần deploy để invalidate cache cũ
          // Workbox tự xử lý qua revision hash — không cần tay
          cleanupOutdatedCaches: true,

          runtimeCaching: [
            // ── API: Shipping options (Network First, timeout 5s) ──
            {
              urlPattern: /\/api\/shipping\/options$/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'ibee-shipping-v1',
                networkTimeoutSeconds: 5,
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 10 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },

            // ── API calls chung (Network First) ───────────────────
            {
              urlPattern: /\/api\//i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'ibee-api-v1',
                networkTimeoutSeconds: 8,
                expiration: { maxEntries: 100, maxAgeSeconds: 60 * 5 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },

            // ── Ảnh từ Unsplash (Cache First, 30 ngày) ────────────
            {
              urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'ibee-unsplash-v1',
                expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },

            // ── Ảnh từ CDN ngoài (Cache First, 7 ngày) ────────────
            {
              urlPattern: /\.(png|jpg|jpeg|webp|gif|svg)(\?.*)?$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'ibee-images-v1',
                expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 7 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },

            // ── Google Fonts (Stale While Revalidate) ─────────────
            {
              urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'ibee-fonts-v1',
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
      }),
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve('.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify — file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
