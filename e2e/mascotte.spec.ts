import { expect, test } from '@playwright/test'

test.setTimeout(120_000)
test.use({ actionTimeout: 40_000, launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } })

test('l’avatar ouvre le profil depuis les quatre onglets, et le ton change la mascotte', async ({ page }) => {
  for (const o of ['', 'routines', 'manger', 'progres']) {
    await page.goto(`./#/${o}`)
    await page.getByRole('link', { name: 'Mon profil', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Mon profil' })).toBeVisible()
  }
  await page.getByRole('radio', { name: 'Méchant' }).click()
  await page.getByRole('radio', { name: 'Rato' }).click()
  await page.goto('./#/')
  const compagnon = page.getByRole('region', { name: 'Mon compagnon' })
  await expect(compagnon.locator('img')).toHaveAttribute('src', /rato-/)
  await expect(compagnon.locator('p')).not.toBeEmpty()
  // Aucune 3D au démarrage.
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('garde-robe : une tenue, un chapeau, annuler, garder la tenue', async ({ page }) => {
  const erreurs: string[] = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  await page.goto('./#/')
  await page.getByRole('button', { name: 'L’habiller' }).click()
  await expect(page.locator('[data-pret=true] canvas')).toHaveCount(1, { timeout: 40_000 })
  await page.getByRole('button', { name: 'Boxe', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Boxe', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Chapeaux' }).click()
  await page.getByRole('button', { name: 'Béret', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Béret', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Annuler le dernier changement' }).click()
  await expect(page.getByRole('button', { name: 'Béret', exact: true })).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: 'Tenues' }).click()
  await page.getByRole('button', { name: 'Garder cette tenue' }).click()
  await page.getByLabel('Nom de la tenue').fill('Jour de jambes')
  await page.getByRole('button', { name: 'Garder', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Jour de jambes', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Terminé' }).click()
  await expect(page.getByRole('region', { name: 'Mon compagnon' })).toBeVisible()
  // Les images suivent la nouvelle tenue sans rouvrir l'appli.
  await expect(page.locator('img[src^="blob:"]').first()).toBeVisible({ timeout: 20_000 })
  expect(erreurs).toEqual([])
})
