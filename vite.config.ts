import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/ecmo-helper/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'ECMO Perfuzionistický Asistent',
        short_name: 'ECMO Calc',
        description: 'Offline ECMO kalkulačka, léky, taháky a hlídání expirací',
        theme_color: '#0f172a',
        background_color: '#020617',
        display: 'standalone',
        start_url: '/ecmo-helper/',
        scope: '/ecmo-helper/',
        icons: [
          {
            src: 'https://placehold.co/192x192/e11d48/ffffff.png?text=ECMO',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'https://placehold.co/512x512/e11d48/ffffff.png?text=ECMO',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json}'],
      },
    }),
  ],
});
