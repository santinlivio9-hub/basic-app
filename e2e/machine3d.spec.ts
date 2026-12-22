import { expect, test } from '@playwright/test'

// Rendu 3D sans carte graphique : sur les machines de GitHub, une seule image peut bloquer un clic plusieurs secondes.
test.setTimeout(120_000)
test.use({ actionTimeout: 40_000, launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } })

test('la 3D ne se charge qu’à la demande et disparaît en quittant la fiche', async ({ page }) => {
  const erreurs: string[] = [], scripts: string[] = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()) })
  page.on('request', (r) => { if (!r.serviceWorker() && r.url().includes('Visionneuse')) scripts.push(r.url()) })
  await page.goto('./#/machines')
  await page.getByRole('link', { name: /Développé assis convergent/ }).click()
  const image = page.getByRole('img', { name: /position de départ/ })
  await expect(image).toBeVisible()
  expect(await image.evaluate((i: HTMLImageElement) => i.decode().then(() => i.naturalWidth))).toBe(640)
  await expect(page.locator('canvas')).toHaveCount(0)
  expect(scripts).toEqual([])

  await page.getByRole('button', { name: 'Voir le mouvement en 3D' }).click()
  await expect(page.locator('[data-pret=true] canvas')).toHaveCount(1, { timeout: 20_000 })
  await page.getByRole('radio', { name: 'Profil' }).click()
  await expect(page.getByRole('radio', { name: 'Profil' })).toBeChecked()
  await page.getByRole('button', { name: 'Réglages', exact: true }).click()
  await expect(page.getByText(/à régler avant de commencer : siège, départ/)).toBeVisible()
  await page.getByRole('button', { name: 'Pause' }).click()
  await expect(page.getByRole('button', { name: 'Lecture' })).toBeVisible()

  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Machines' })).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  expect(erreurs).toEqual([])
})

test('avec « réduire les animations », le mouvement attend', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#/machines/presse-cuisses')
  await page.getByRole('button', { name: 'Voir le mouvement en 3D' }).click()
  await expect(page.locator('[data-pret=true] canvas')).toHaveCount(1, { timeout: 20_000 })
  await expect(page.getByRole('button', { name: 'Lecture' })).toBeVisible()
  // Une autre fiche repart de son image, sans garder la 3D de la précédente.
  await page.goto('./#/machines/tirage-vertical')
  await expect(page.getByRole('button', { name: 'Voir le mouvement en 3D' })).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('sans WebGL, l’image reste et un message l’explique', async ({ page }) => {
  await page.addInitScript(() => {
    const d = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: Parameters<typeof d>) { return a[0].startsWith('webgl') ? null : d.apply(this, a) } as typeof d
  })
  await page.goto('./#/machines/tirage-vertical')
  await page.getByRole('button', { name: 'Voir le mouvement en 3D' }).click()
  await expect(page.getByText('La 3D ne s’ouvre pas sur cet appareil', { exact: false })).toBeVisible()
  await expect(page.getByRole('img', { name: /position de départ/ })).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
})
