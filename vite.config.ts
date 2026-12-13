import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        id: '/',
        name: 'LLM-инженер',
        short_name: 'LLM-инженер',
        description: 'Персональный курс LLM-инженера: от основ ML до эксплуатации LLM-системы.',
        lang: 'ru',
        start_url: '/course',
        scope: '/',
        display: 'standalone',
        background_color: '#F5F5F5',
        theme_color: '#F5F5F5',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,md,jsonl,txt,py}'],
        globIgnores: ['**/modules/0[2-9]/**', '**/modules/1[0-9]/**', '**/modules/20/**'],
        runtimeCaching: [
          {
            urlPattern: /\/content\/modules\//,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'modules',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 90 },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          dexie: ['dexie', 'dexie-react-hooks'],
          katex: ['katex'],
          zod: ['zod'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});

