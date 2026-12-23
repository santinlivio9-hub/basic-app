// Ouvre l'atelier 3D dans Chromium et rend une fonction `rendre(demande)` qui donne une image WebP.
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

export async function ouvrirAtelier(page3d = 'index') {
  const serveur = await createServer({ server: { port: 4199, strictPort: false }, logLevel: 'error' })
  await serveur.listen()
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const page = await nav.newPage({ viewport: { width: 1400, height: 1200 } })
  page.on('pageerror', (e) => { console.error('ERREUR', e.message); process.exitCode = 1 })
  page.on('console', (m) => { if (m.type() === 'error' || m.text().includes('THREE')) console.log('CONSOLE', m.text().slice(0, 600)) })
  await page.goto(`${serveur.resolvedUrls.local[0]}scripts/atelier/${page3d}.html`)
  await page.waitForFunction(() => window.pret, null, { timeout: 20_000 })
  return {
    async rendre(q) {
      const u = await page.evaluate((x) => window.rendre(x), q)
      return Buffer.from(u.split(',')[1], 'base64')
    },
    modeles: () => page.evaluate(() => window.modeles),
    infos: () => page.title().then(JSON.parse),
    async fermer() { await nav.close(); await serveur.close() },
  }
}
