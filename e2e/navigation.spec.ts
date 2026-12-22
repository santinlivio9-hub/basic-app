import { expect, test, type Page } from '@playwright/test'

const bouton = (p: Page, name: string | RegExp) => p.getByRole('button', { name, exact: typeof name === 'string' })

async function seanceLibre(p: Page, recherche: string, choix: RegExp) {
  await p.goto('./')
  await p.getByRole('navigation').getByRole('button', { name: 'Séance' }).click()
  await p.getByRole('dialog').getByRole('button', { name: /^Séance libre/ }).click()
  await bouton(p, 'Ajouter un exercice').click()
  await p.getByRole('dialog').getByRole('searchbox').fill(recherche)
  await p.getByRole('dialog').getByRole('button', { name: choix }).first().click()
  await p.getByRole('dialog').getByRole('button', { name: /^Ajouter/ }).click()
}

test('le mini-lecteur suit la séance sur les onglets et la rouvre', async ({ page }) => {
  await seanceLibre(page, 'leg curl allonge', /^Leg curl allongé/)
  await bouton(page, 'Saisir la charge').click()
  const clavier = page.getByRole('group', { name: 'Clavier' })
  await clavier.getByRole('button', { name: '3', exact: true }).click()
  await clavier.getByRole('button', { name: '2', exact: true }).click()
  await clavier.getByRole('button', { name: 'Valider la série 1' }).click()
  await bouton(page, 'Réduire la séance').click()
  const lecteur = page.getByRole('link', { name: /^Reprendre la séance/ })
  for (const onglet of ['Machines', 'Progrès', 'Routines']) {
    await page.getByRole('navigation').getByRole('link', { name: onglet }).click()
    await expect(lecteur).toContainText('1 sur 3 séries')
    await expect(lecteur.getByRole('timer')).toBeVisible()
  }
  // Le bouton central ramène aussi à la séance, sans rien redemander.
  await page.getByRole('navigation').getByRole('button', { name: 'Séance' }).click()
  await expect(bouton(page, 'Série 1, validée')).toBeVisible()

  // Vider la charge d'une série validée la rend à faire.
  await bouton(page, 'Série 1, charge 32').click()
  await clavier.getByRole('button', { name: 'Effacer' }).click()
  await bouton(page, 'Fermer le clavier').click()
  await expect(bouton(page, 'Série 1 : valider')).toBeVisible()
})

test('filtrer les machines par muscle sur la silhouette, puis revenir d’une fiche', async ({ page }) => {
  await page.goto('./#/machines')
  const total = await page.getByRole('status').filter({ hasText: 'machines' }).textContent()
  await bouton(page, 'Choisir un muscle ou un type').click()
  const feuille = page.getByRole('dialog', { name: 'Filtrer' })
  await feuille.locator('svg path.cursor-pointer').first().click()
  await expect(feuille.getByRole('button', { pressed: true })).toHaveCount(1)
  await feuille.getByRole('button', { name: /^Voir \d+ machines?/ }).click()
  const filtre = page.getByRole('status').filter({ hasText: 'machine' })
  await expect(filtre).not.toHaveText(total!)
  const garde = await filtre.textContent()
  await page.getByRole('main').getByRole('listitem').getByRole('link').first().click()
  await bouton(page, 'Retour').click()
  await expect(filtre).toHaveText(garde!)
})
