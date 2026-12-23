import { expect, test } from '@playwright/test'

test.setTimeout(120_000)
test.use({ actionTimeout: 40_000, launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } })

test('Rato ou Livio prennent la place de l’écorché, et le choix est gardé', async ({ page }) => {
  const erreurs: string[] = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()) })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#/machines/tirage-vertical')
  await page.getByRole('button', { name: 'Voir le mouvement en 3D' }).click()
  await expect(page.locator('[data-pret=true] canvas')).toHaveCount(1, { timeout: 20_000 })
  await expect(page.getByRole('radio', { name: 'Écorché' })).toBeChecked()
  await page.getByRole('radio', { name: 'Rato' }).click()
  await expect(page.locator('[data-occupant=rato]')).toHaveCount(1, { timeout: 60_000 })
  await expect(page.locator('canvas')).toHaveCount(1)
  await page.goto('./#/machines/presse-cuisses')
  await page.getByRole('button', { name: 'Voir le mouvement en 3D' }).click()
  await expect(page.getByRole('radio', { name: 'Rato' })).toBeChecked()
  await expect(page.locator('[data-occupant=rato]')).toHaveCount(1, { timeout: 60_000 })
  await page.getByRole('radio', { name: 'Écorché' }).click()
  await expect(page.locator('[data-occupant=ecorche]')).toHaveCount(1)
  expect(erreurs).toEqual([])
})
