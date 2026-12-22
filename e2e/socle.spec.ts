import { expect, test } from '@playwright/test'

test('les quatre onglets s’ouvrent, sans erreur', async ({ page }) => {
  const erreurs: string[] = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()) })
  await page.goto('./')
  for (const nom of ['Machines', 'Progrès', 'Moi', 'Séance']) {
    await page.getByRole('navigation').getByRole('link', { name: nom }).click()
    await expect(page.getByRole('heading', { level: 1, name: nom })).toBeAttached()
  }
  expect(erreurs).toEqual([])
})

test('s’ouvre et fonctionne sans réseau', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(() => navigator.serviceWorker.ready)
  // Attend que tout soit en cache avant de couper.
  await expect.poll(() => page.evaluate(async () => { let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n })).toBeGreaterThan(8)
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('navigation').getByRole('link', { name: 'Machines' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Machines' })).toBeVisible()
  await page.getByRole('navigation').getByRole('link', { name: 'Moi' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Moi' })).toBeVisible()
})

test('le thème choisi reste après rechargement', async ({ page }) => {
  await page.goto('./#/moi')
  await page.getByRole('radio', { name: 'Clair' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'clair')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'clair')
})

test('le manifeste permet l’installation', async ({ page, request }) => {
  await page.goto('./')
  const href = await page.locator('link[rel=manifest]').getAttribute('href')
  const m = await (await request.get(new URL(href!, page.url()).href)).json()
  expect(m).toMatchObject({ short_name: 'FONTE', display: 'standalone', lang: 'fr' })
  for (const i of m.icons) expect((await request.get(new URL(i.src, new URL(href!, page.url())).href)).status()).toBe(200)
})
