import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Sur GitHub Pages le site vit sous /<nom-du-depot>/ : le workflow fournit BASE_PATH.
// Renommer le dépôt ne demande donc aucune modification ici.
const base = process.env.BASE_PATH ?? '/'

export default defineConfig({
  base,
  define: { __VERSION__: JSON.stringify(process.env.npm_package_version ?? '0') },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icones/apple-touch-icon.png', 'icones/favicon.svg'],
      manifest: {
        id: base,
        name: 'FONTE, carnet de musculation',
        short_name: 'FONTE',
        description: 'Carnet de musculation hors ligne : machines, séances, progression.',
        lang: 'fr',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0e0a0d',
        theme_color: '#0e0a0d',
        icons: [
          { src: 'icones/icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icones/icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icones/icone-masque-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // La page d'administration n'est pas dans l'appli : ni gardée hors ligne, ni remplacée par elle.
        globIgnores: ['admin/**', 'assets/admin-*'],
        navigateFallbackDenylist: [/\/admin(\/|$)/],
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,bin}'],
        maximumFileSizeToCacheInBytes: 5_000_000,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  // Three.js pèse 1 Mo (265 ko compressé) : il n'est chargé qu'à l'ouverture d'une vue 3D.
  build: { target: 'es2022', chunkSizeWarningLimit: 1100, rolldownOptions: { input: { index: 'index.html', admin: 'admin/index.html' } } },
  // Les machines de GitHub sont deux à trois fois plus lentes : un test long ne doit pas bloquer la publication.
  test: { include: ['src/**/*.test.ts'], environment: 'node', setupFiles: ['src/test-config.ts'], testTimeout: 30_000 },
})
