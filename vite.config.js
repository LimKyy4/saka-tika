import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: false,
      workbox: {
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,webmanifest,png,jpg}'],
        globIgnores: [
          '**/*.jfif',
          'assets/bintang-emas.png',
          'assets/balok-kayu-3d.png',
          'assets/saka-maskot-utama2.png',
          'assets/tika-maskot-utama*.png',
          'assets/tika-maskot-1-cutout.png',
        ],
        additionalManifestEntries: [
          { url: 'audio/lagu-abc.mp3', revision: 'v1' },
          { url: 'audio/bgm/light-step-8021.mp3', revision: 'v1' },
          { url: 'audio/bgm/ukulele.mp3', revision: 'v1' },
        ],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              url.pathname.startsWith('/assets/') ||
              url.pathname.startsWith('/audio/') ||
              url.pathname.startsWith('/video/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'saka-tika-media-cache',
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'saka-tika-google-fonts',
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 3000,
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
              return 'react-vendor';
            }
            if (id.includes('framer-motion')) {
              return 'motion-vendor';
            }
            if (id.includes('howler') || id.includes('canvas-confetti') || id.includes('lucide-react')) {
              return 'media-vendor';
            }
          }
        },
      },
    },
  },
});
