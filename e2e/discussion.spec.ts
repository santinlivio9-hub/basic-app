import { expect, test, type Page } from '@playwright/test'

const ecrire = async (page: Page, t: string) => {
  await page.getByRole('textbox', { name: /^Écrire à/ }).fill(t)
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await expect(page.getByLabel(/écrit$/)).toHaveCount(0)
}

// Sans WebGL : l'image remplace la 3D, et la discussion marche pareil. La 3D elle-même est testée dans la garde-robe.
test.beforeEach(({ page }) => page.addInitScript(() => {
  const f = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...a: unknown[]) { return type.startsWith('webgl') ? null : (f as (...x: unknown[]) => unknown).call(this, type, ...a) } as typeof f
}))

test('discussion : un repas noté par message, annulé, puis tout effacé', async ({ page }) => {
  test.setTimeout(90_000)
  const erreurs: string[] = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  await page.goto('./#/')
  const phrase = await page.getByRole('region', { name: 'Mon compagnon' }).locator('p').innerText()
  await page.getByRole('button', { name: 'Répondre' }).click()
  const fil = page.getByRole('log')
  await expect(fil).toContainText(phrase)

  await ecrire(page, 'j’ai mangé 200 g de riz')
  await expect(fil).toContainText(/riz blanc cuit \(200/i)
  await page.goto('./#/manger')
  await expect(page.getByText('Riz blanc cuit')).toBeVisible()
  await page.goto('./#/mascotte')
  await page.getByRole('button', { name: 'Annule', exact: true }).click()
  await expect(page.getByLabel(/écrit$/)).toHaveCount(0)
  await page.goto('./#/manger')
  await expect(page.getByText('Petit déjeuner')).toBeVisible()
  await expect(page.getByText('Riz blanc cuit')).toHaveCount(0)

  await page.goto('./#/mascotte')
  await ecrire(page, 'mode méchant')
  await expect(page.getByRole('button', { name: 'Ton de Livio : Méchant' })).toBeVisible()
  await ecrire(page, 'mets Rato')
  await expect(page.getByRole('textbox', { name: 'Écrire à Rato' })).toBeVisible()
  await ecrire(page, 'j’ai envie de mourir')
  await expect(page.getByRole('link', { name: 'Appeler le 3114' })).toHaveAttribute('href', 'tel:3114')

  // Clavier ouvert : le champ et le dernier message restent à l'écran.
  await page.setViewportSize({ width: 390, height: 460 })
  await expect(page.getByRole('link', { name: 'Appeler le 3114' })).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Envoyer' })).toBeInViewport()
  await page.setViewportSize({ width: 390, height: 844 })

  await page.getByRole('button', { name: 'Effacer la discussion' }).click()
  await page.getByRole('button', { name: 'Effacer', exact: true }).click()
  await expect(fil).not.toContainText('mets Rato')
  await expect(fil.locator('p')).toHaveCount(1)
  expect(erreurs).toEqual([])
})

test('la mascotte lance la séance et la commente', async ({ page }) => {
  await page.goto('./#/modeles')
  await page.getByRole('button', { name: /^Full body/ }).click()
  await page.getByRole('button', { name: /^Ajouter ces/ }).click()
  await page.waitForURL(/routines/)
  await page.goto('./#/mascotte')
  await ecrire(page, 'on fait quoi aujourd’hui ?')
  await page.getByRole('button', { name: /^Oui/ }).click()
  await page.getByRole('button', { name: /^Lancer/ }).click()
  await expect(page.getByRole('timer').or(page.getByText('Repos après la série'))).toBeVisible()
  await page.getByRole('button', { name: 'Parler à Livio' }).click()
  await expect(page.getByRole('log')).toBeVisible()
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('button', { name: 'Terminer' })).toBeVisible()
})
