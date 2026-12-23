import { expect, type Page } from '@playwright/test'

export const bouton = (p: Page, name: string | RegExp) => p.getByRole('button', { name, exact: typeof name === 'string' })

export async function nouvelleRoutine(p: Page, nom: string, recherches: [string, RegExp][]) {
  await p.goto('./#/routines/nouvelle')
  await p.getByLabel('Nom de la routine').fill(nom)
  await bouton(p, 'Ajouter des exercices').click()
  const feuille = p.getByRole('dialog')
  for (const [q, choix] of recherches) {
    await feuille.getByRole('searchbox').fill(q)
    await feuille.getByRole('button', { name: choix }).first().click()
  }
  await feuille.getByRole('button', { name: /^Ajouter/ }).click()
  await expect(p.getByLabel('Nom de la routine')).toHaveValue(nom)
}
