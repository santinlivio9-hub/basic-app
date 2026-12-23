import { createServer, type Server } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { expect, test } from '@playwright/test'

// Un vrai service worker et une vraie nouvelle version : le serveur change sw.js en cours de route.
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }
let serveur: Server, url = '', suffixe = ''
test.beforeAll(async () => {
  serveur = createServer((q, r) => {
    const f = new URL(q.url!, 'http://x').pathname.replace(/\/$/, '/index.html')
    readFile(join('dist', f)).then((b) => { r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }); r.end(f === '/sw.js' ? b + suffixe : b) }, () => { r.writeHead(404); r.end() })
  })
  await new Promise<void>((ok) => { serveur.listen(0, ok) })
  url = `http://localhost:${(serveur.address() as { port: number }).port}/`
})
test.afterAll(() => { serveur.closeAllConnections(); serveur.close() })

test('une nouvelle version se voit sans fermer l’appli, puis s’installe', async ({ page }) => {
  test.slow()
  await page.addInitScript(() => { localStorage.setItem('fonte-accueil', 'vu') })
  await page.goto(url)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await expect(page.getByRole('button', { name: 'Mettre à jour' })).toHaveCount(0)
  await page.goto(`${url}#/moi`)
  await page.getByRole('button', { name: 'Vérifier les mises à jour' }).click()
  await expect(page.getByText('Tu as la dernière version')).toBeVisible()
  await expect(page.getByText(/^Version du /)).toBeVisible()

  suffixe = '\n// nouvelle version'
  await page.reload()
  const bandeau = page.getByRole('status').filter({ hasText: 'Nouvelle version' }).first()
  await expect(bandeau).toBeVisible()
  await expect(page.getByRole('button', { name: 'Plus tard' })).toBeVisible({ timeout: 20_000 })
  await page.getByRole('button', { name: 'Plus tard' }).click()
  await expect(page.getByRole('button', { name: 'Plus tard' })).toHaveCount(0)
  // Repoussée, elle reste proposée dans les réglages.
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Mettre à jour' }).click()])
  await expect(page.getByText('Tu as la dernière version')).toBeVisible({ timeout: 15_000 })
  await expect(page.getByRole('button', { name: 'Mettre à jour' })).toHaveCount(0)
})
