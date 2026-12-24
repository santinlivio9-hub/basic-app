import { expect, test, type Page } from '@playwright/test'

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

const neuf = (page: Page) => page.getByRole('dialog', { name: 'Quoi de neuf' })
const accueil = (page: Page) => page.getByRole('heading', { name: 'Aujourd’hui' })
/** L'appli d'une personne qui l'utilisait déjà avant cette version. */
async function habitue(page: Page) {
  await page.goto('./')
  await page.getByRole('button', { name: 'Continuer sans compte' }).click()
  await page.getByRole('button', { name: 'Remplir plus tard' }).click()
  await page.getByRole('button', { name: 'C’est parti' }).click()
  await expect(accueil(page)).toBeVisible()
  // Première ouverture : tout est nouveau, rien n'est annoncé.
  await expect(neuf(page)).toHaveCount(0)
  await page.reload()
  await expect(page.locator('#ouverture')).toHaveCount(0, { timeout: 4000 })
  await expect(neuf(page)).toHaveCount(0)
  await page.evaluate(() => { localStorage.removeItem('fonte-nouveautes') })
}

test('« Quoi de neuf » : une fois après une mise à jour, page par page, puis plus jamais', async ({ page }) => {
  await habitue(page)
  await page.reload()
  await expect(neuf(page)).toBeVisible()
  // Il attend la fin de l'animation, au lieu de s'afficher par-dessus.
  await expect(page.locator('#ouverture')).toHaveCount(0)
  await expect(neuf(page).getByRole('img', { name: 'Page 1 sur 4' })).toBeVisible()
  await page.mouse.click(330, 260)
  await expect(neuf(page).getByRole('img', { name: 'Page 2 sur 4' })).toBeVisible()
  await page.mouse.click(40, 260)
  await expect(neuf(page).getByRole('img', { name: 'Page 1 sur 4' })).toBeVisible()
  await neuf(page).getByRole('button', { name: 'Suivant' }).click()
  await neuf(page).getByRole('button', { name: 'Suivant' }).click()
  // Les nouveautés se montrent avec les vraies cartes de l'appli, sans quitter la page.
  await expect(neuf(page).getByRole('heading', { name: 'De vraies images partout' })).toBeVisible()
  await expect(neuf(page).getByText('72 machines')).toBeVisible()
  await expect(neuf(page).getByRole('link')).toHaveCount(0)
  await neuf(page).getByRole('button', { name: 'Suivant' }).click()
  await expect(neuf(page).getByRole('heading', { name: 'Et aussi' })).toBeVisible()
  // Un appui à côté ne ferme pas la dernière page par surprise.
  await page.mouse.click(330, 150)
  await neuf(page).getByRole('button', { name: 'C’est parti' }).click()
  await expect(neuf(page)).toHaveCount(0)
  await page.reload()
  await expect(page.locator('#ouverture')).toHaveCount(0, { timeout: 4000 })
  await expect(accueil(page)).toBeVisible()
  await expect(neuf(page)).toHaveCount(0)
})

test('« Quoi de neuf » : passer, aller voir les amis, relire dans les réglages', async ({ page }) => {
  await habitue(page)
  await page.reload()
  await neuf(page).getByRole('button', { name: 'Voir les amis' }).click()
  await expect(page).toHaveURL(/#\/amis$/)
  await expect(neuf(page)).toHaveCount(0)
  await page.goto('./#/moi')
  await page.getByRole('button', { name: 'Quoi de neuf' }).click()
  await neuf(page).getByRole('button', { name: 'Passer' }).click()
  await expect(neuf(page)).toHaveCount(0)
})

test('« Quoi de neuf » : pas pendant une séance', async ({ page }) => {
  await habitue(page)
  await page.locator('nav').getByRole('button', { name: 'Séance' }).click()
  await page.getByRole('button', { name: /^Séance libre J/ }).click()
  await expect(page).toHaveURL(/#\/seance$/)
  await page.goto('./#/')
  await page.reload()
  await expect(accueil(page)).toBeVisible()
  await page.waitForTimeout(600)
  await expect(neuf(page)).toHaveCount(0)
})
