import { expect, test } from '@playwright/test'

test('les cinq onglets s’ouvrent, sans erreur', async ({ page }) => {
  const erreurs: string[] = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()) })
  await page.goto('./')
  for (const [nom, titre] of [['Routines', 'Routines'], ['Manger', 'Aujourd’hui'], ['Progrès', 'Progrès'], ['Accueil', 'Aujourd’hui']] as const) {
    await page.getByRole('navigation').getByRole('link', { name: nom }).click()
    await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible()
  }
  await page.getByRole('navigation').getByRole('button', { name: 'Séance' }).click()
  await expect(page.getByRole('dialog', { name: 'Démarrer une séance' })).toBeVisible()
  await page.getByRole('button', { name: 'Fermer' }).click()
  await page.getByRole('button', { name: 'Réglages' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Réglages' })).toBeVisible()
  expect(erreurs).toEqual([])
})

test('s’ouvre et fonctionne sans réseau', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(() => navigator.serviceWorker.ready)
  // Attend que tout soit en cache avant de couper.
  await expect.poll(() => page.evaluate(async () => { let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n })).toBeGreaterThan(8)
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('navigation').getByRole('link', { name: 'Manger' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Aujourd’hui' })).toBeVisible()
  await page.getByRole('navigation').getByRole('link', { name: 'Routines' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Routines' })).toBeVisible()
})

test('le thème choisi reste après rechargement', async ({ page }) => {
  await page.goto('./#/moi')
  await page.getByRole('radio', { name: 'Clair' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'clair')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'clair')
})

test('l’administration s’installe à part : son icône ouvre l’administration, pas l’appli', async ({ page, request }) => {
  await page.goto('./admin/')
  const liens = page.locator('link[rel=manifest]')
  await expect(liens).toHaveCount(1)
  const url = new URL((await liens.getAttribute('href'))!, page.url()).href
  const m = await (await request.get(url)).json()
  expect(m).toMatchObject({ short_name: 'Rato Admin', display: 'standalone' })
  expect(new URL(m.start_url, url).href).toBe(new URL('./', page.url()).href)
  for (const i of m.icons) expect((await request.get(new URL(i.src, url).href)).status()).toBe(200)
})

test('le manifeste permet l’installation', async ({ page, request }) => {
  await page.goto('./')
  const href = await page.locator('link[rel=manifest]').getAttribute('href')
  const m = await (await request.get(new URL(href!, page.url()).href)).json()
  expect(m).toMatchObject({ short_name: 'Rato Track', display: 'standalone', lang: 'fr' })
  for (const i of m.icons) expect((await request.get(new URL(i.src, new URL(href!, page.url())).href)).status()).toBe(200)
})
