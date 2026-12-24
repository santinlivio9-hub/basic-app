import { execSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Sur GitHub Pages le site vit sous /<nom-du-depot>/ : le workflow fournit BASE_PATH.
// Renommer le dépôt ne demande donc aucune modification ici.
const base = process.env.BASE_PATH ?? '/'

/** L'appli de test : même code, son nom, ses icônes, son stockage (src/essai.ts). */
const ESSAI = process.env.ESSAI === '1'

/**
 * Version lisible : date et commit du code. Jamais la date de construction : reconstruire le même commit doit donner
 * les mêmes fichiers, sinon publier l'appli de test proposerait une mise à jour à tout le monde (scripts/assembler.mjs).
 */
const [commit, date] = (() => { try { return execSync('git show -s --format=%H,%cI HEAD', { encoding: 'utf8' }).trim().split(',') as [string, string] } catch { return ['local', new Date().toISOString()] as const } })()
const version = `${new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date(date)).replace(' à ', ', ')} · ${commit.slice(0, 7)}`

/** Pose l'animation d'ouverture dans la page de l'appli, son image comprise : rien à attendre pour la voir. */
const ouverture = (): Plugin => ({
  name: 'ouverture',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<!--ouverture-->', () => readFileSync('src/ui/ouverture.html', 'utf8').replace(/^<!--[\s\S]*?-->\n/, '').replace('%TETE%', `data:image/webp;base64,${readFileSync('src/ui/ouverture.webp', 'base64')}`)) },
})

/** `version.txt` dit au monde extérieur (scripts de publication) quel commit est en ligne. */
const versionLisible = (): Plugin => ({ name: 'version-lisible', generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.txt', source: `${commit.slice(0, 7)}\n` }) } })

/**
 * Fichiers publics de l'appli de test : ceux de l'appli, avec ses icônes et son nom par-dessus. À faire avant la construction :
 * une icône changée après aurait deux empreintes dans le service worker, qui ne garderait alors plus rien hors ligne.
 */
function publicEssai(): string {
  const d = mkdtempSync(join(tmpdir(), 'rato-public-')), m = join(d, 'admin/admin.webmanifest')
  process.on('exit', () => { rmSync(d, { recursive: true, force: true }) })
  cpSync('public', d, { recursive: true })
  cpSync('essai/icones', join(d, 'icones'), { recursive: true })
  writeFileSync(m, readFileSync(m, 'utf8').replace('"Rato Track, administration"', '"Rato Track, administration de test"').replace('"Rato Admin"', '"Admin Test"'))
  return d
}

/** Pose le nom et les clés de stockage de l'appli de test dans ses pages. */
const habillerEssai = (): Plugin => ({
  name: 'appli-de-test',
  enforce: 'post',
  transformIndexHtml: (html) => html.replaceAll('content="Rato Track"', 'content="Rato Test"').replaceAll('content="Rato Admin"', 'content="Admin Test"')
    .replace('<title>', '<title>Test · ').replaceAll(/'(fonte-theme|fonte-encours)'/g, "'$1-essai'"),
})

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
  ...(ESSAI && { publicDir: publicEssai() }),
  define: { __VERSION__: JSON.stringify(version), __ESSAI__: JSON.stringify(ESSAI) },
  plugins: [
    react(),
    ouverture(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      // L'appli l'enregistre elle-même : src/ui/nouveaute.ts.
      injectRegister: false,
      includeAssets: ['icones/apple-touch-icon.png', 'icones/favicon.png'],
      manifest: {
        id: base,
        name: ESSAI ? 'Rato Track, appli de test' : 'Rato Track, carnet de musculation',
        short_name: ESSAI ? 'Rato Test' : 'Rato Track',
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
        navigateFallbackDenylist: [new RegExp(`^${base}admin(/|$)`)],
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,bin}'],
        maximumFileSizeToCacheInBytes: 5_000_000,
        cleanupOutdatedCaches: true,
      },
    }),
    manifesteAdmin(),
    versionLisible(),
    ...(ESSAI ? [habillerEssai()] : []),
  ],
  // Three.js pèse 1 Mo (265 ko compressé) : il n'est chargé qu'à l'ouverture d'une vue 3D.
  build: { target: 'es2022', chunkSizeWarningLimit: 1100, rolldownOptions: { input: { index: 'index.html', admin: 'admin/index.html' } } },
  // Les machines de GitHub sont deux à trois fois plus lentes : un test long ne doit pas bloquer la publication.
  test: { include: ['src/**/*.test.ts'], environment: 'node', setupFiles: ['src/test-config.ts'], testTimeout: 30_000,
    // Les fonctions en ligne se testent sans réseau, devant une fausse base.
    alias: { 'jsr:@supabase/supabase-js@2': fileURLToPath(new URL('./src/domaine/fausseBase.ts', import.meta.url)) } },
})
