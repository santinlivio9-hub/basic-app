import { expect, test } from '@playwright/test'

// Une vraie ouverture : sans la marque qui saute l'animation et l'accueil dans les autres tests.
test.use({ storageState: { cookies: [], origins: [] } })

test('ouverture : Rato et le nom, puis l’appli, déjà prête dessous', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('#ouverture img')).toBeVisible()
  // L'appli n'attend pas la fin de l'animation pour se construire.
  await expect(page.locator('#racine').getByRole('button', { name: 'Créer un compte' })).toBeAttached()
  await expect(page.locator('#ouverture')).toHaveCount(0, { timeout: 4000 })
  await page.getByRole('button', { name: 'Continuer sans compte' }).click()
})

test('ouverture : un appui la passe', async ({ page }) => {
  await page.goto('./')
  await page.locator('#ouverture').dispatchEvent('pointerdown')
  await expect(page.locator('#ouverture')).toHaveCount(0, { timeout: 700 })
})

test('ouverture : ni pendant une séance, ni avec « réduire les animations »', async ({ page, browser }) => {
  await page.goto('./')
  await page.evaluate(() => { localStorage.setItem('fonte-encours', '1') })
  await page.goto('./?2')
  expect(await page.locator('#ouverture').count()).toBe(0)
  const c = await browser.newContext({ reducedMotion: 'reduce', storageState: { cookies: [], origins: [] } }), p = await c.newPage()
  await p.goto('./')
  expect(await p.locator('#ouverture').count()).toBe(0)
  await c.close()
})
