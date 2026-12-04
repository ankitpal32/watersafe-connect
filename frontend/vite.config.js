import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      manifest: false, // Using public/manifest.webmanifest
      includeAssets: ['favicon.svg', 'offline.html', 'icons/*.svg'],
      workbox: {
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          // Security: NEVER cache auth, admin, private reports, or community/testing submissions
          {
            urlPattern: ({ url }) =>
              url.pathname.startsWith('/api/v1/auth') ||
              url.pathname.startsWith('/api/v1/admin') ||
              url.pathname.startsWith('/api/v1/reports') ||
              url.pathname.startsWith('/api/v1/public/community-reports') ||
              url.pathname.startsWith('/api/v1/public/testing-requests'),
            handler: 'NetworkOnly',
          },
          // Approved public source metadata & standards: NetworkFirst with bounded expiry
          {
            urlPattern: ({ url, request }) =>
              request.method === 'GET' &&
              (url.pathname.startsWith('/api/v1/sources') ||
                url.pathname.startsWith('/api/v1/standards') ||
                url.pathname.startsWith('/api/v1/public/sources')),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'watersafe-public-api-v1',
              networkTimeoutSeconds: 4,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24,
              },
            },
          },
        ],
      },
    }),
  ],
});
