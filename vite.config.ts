import { execSync } from 'node:child_process'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Sur GitHub Pages le site vit sous /<nom-du-depot>/ : le workflow fournit BASE_PATH.
// Renommer le dépôt ne demande donc aucune modification ici.
const base = process.env.BASE_PATH ?? '/'

/** Version lisible, la même que celle annoncée à la publication : date de construction et commit. */
const commit = () => { try { return (process.env.GITHUB_SHA ?? execSync('git rev-parse HEAD', { encoding: 'utf8' })).slice(0, 7) } catch { return 'local' } }
const version = `${new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date()).replace(' à ', ', ')} · ${commit()}`

/**
 * Le plugin PWA pose le manifeste de l'appli sur toutes les pages. Sur l'administration, l'iPhone suivrait ce manifeste
 * et son icône ouvrirait l'appli : on ne garde que `admin/admin.webmanifest`.
 */
const manifesteAdmin = (): Plugin => ({
  name: 'manifeste-admin',
  enforce: 'post',
  transformIndexHtml: { order: 'post', handler: (html, { path }) => (path.includes('/admin/') ? html.replace(/<link rel="manifest" href="[^"]*\/manifest\.webmanifest">/, '') : html) },
})

export default defineConfig({
  base,
  define: { __VERSION__: JSON.stringify(version) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      // L'appli l'enregistre elle-même : src/ui/nouveaute.ts.
      injectRegister: false,
      includeAssets: ['icones/apple-touch-icon.png', 'icones/favicon.png'],
      manifest: {
        id: base,
        name: 'Rato Track, carnet de musculation',
        short_name: 'Rato Track',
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
        globIgnores: ['admin/**', 'assets/admin-*', 'icones/admin-*'],
        navigateFallbackDenylist: [/\/admin(\/|$)/],
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,bin}'],
        maximumFileSizeToCacheInBytes: 5_000_000,
        cleanupOutdatedCaches: true,
      },
    }),
    manifesteAdmin(),
  ],
  // Three.js pèse 1 Mo (265 ko compressé) : il n'est chargé qu'à l'ouverture d'une vue 3D.
  build: { target: 'es2022', chunkSizeWarningLimit: 1100, rolldownOptions: { input: { index: 'index.html', admin: 'admin/index.html' } } },
  // Les machines de GitHub sont deux à trois fois plus lentes : un test long ne doit pas bloquer la publication.
  test: { include: ['src/**/*.test.ts'], environment: 'node', setupFiles: ['src/test-config.ts'], testTimeout: 30_000 },
})
