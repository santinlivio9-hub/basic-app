import { expect, test } from '@playwright/test'

test('une feuille se tire vers le bas pour se fermer, et un aliment supprimé se récupère', async ({ page }) => {
  await page.goto('./#/manger')
  const ouvrir = page.getByRole('button', { name: 'Ajouter un aliment', exact: true })
  const feuille = page.getByRole('dialog')
  const tirer = async (de: number) => {
    const b = (await feuille.getByRole('heading').first().boundingBox())!
    await page.mouse.move(b.x + 20, b.y + 10)
    await page.mouse.down()
    // Des pas espacés : un petit geste lent ne doit pas passer pour un coup de doigt.
    for (let i = 1; i <= 5; i++) { await page.mouse.move(b.x + 20, b.y + 10 + (de * i) / 5); await page.waitForTimeout(40) }
    await page.mouse.up()
  }
  await ouvrir.click()
  await page.waitForTimeout(300)
  await tirer(40)
  await page.waitForTimeout(300)
  await expect(feuille).toBeVisible()
  await tirer(260)
  await expect(feuille).toHaveCount(0)

  // Elle se rouvre à sa place, entière.
  await ouvrir.click()
  await feuille.getByRole('searchbox').fill('blanc de poulet')
  await feuille.getByRole('button', { name: /^Blanc de poulet cuit/ }).click()
  await feuille.getByRole('button', { name: /^Ajouter (à|au) / }).click()
  await feuille.getByRole('button', { name: 'Terminer' }).click()
  await expect(feuille).toHaveCount(0)

  const ligne = page.getByRole('button', { name: /^Blanc de poulet cuit/ })
  await ligne.click()
  await feuille.getByRole('button', { name: 'Supprimer', exact: true }).click()
  await expect(ligne).toHaveCount(0)
  await page.getByRole('button', { name: 'Annuler', exact: true }).click()
  await expect(ligne).toBeVisible()
})

test('les sons des boutons se coupent et le réglage reste', async ({ page }) => {
  await page.goto('./#/moi')
  const r = page.getByRole('switch', { name: /Sons des boutons/ })
  await expect(r).toHaveAttribute('aria-checked', 'true')
  await r.click()
  await expect(r).toHaveAttribute('aria-checked', 'false')
  await page.reload()
  await expect(r).toHaveAttribute('aria-checked', 'false')
})
