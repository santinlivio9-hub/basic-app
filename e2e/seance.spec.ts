import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { bouton, nouvelleRoutine } from './outils.ts'

const clavier = (p: Page) => p.getByRole('group', { name: 'Clavier' })
const taper = async (p: Page, nombre: string) => { for (const c of nombre) await clavier(p).getByRole('button', { name: c === ',' ? 'virgule' : c, exact: true }).click() }

async function saisirCharge(p: Page, kg: string) {
  await p.getByRole('button', { name: /^Charge : .*saisir au clavier/ }).click()
  await taper(p, kg)
  await bouton(p, 'Fermer le clavier').click()
}

const valeurCharge = (p: Page) => p.getByRole('button', { name: /^Charge : .*saisir au clavier/ })

test('créer une routine, faire la séance, puis valider en un appui la fois suivante', async ({ page }) => {
  const erreurs: string[] = []
  page.on('pageerror', (e) => erreurs.push(e.message))
  await nouvelleRoutine(page, 'Test pecs', [['developpe assis', /^Développé assis/]])
  await bouton(page, 'Démarrer').click()
  await expect(page.getByRole('heading', { name: 'Développé assis' })).toBeVisible()

  // Première fois : aucune charge inventée, le bouton mène au clavier.
  await bouton(page, 'Saisir la charge').click()
  await taper(page, '73')
  await clavier(page).getByRole('button', { name: /^Répétitions 8/ }).click()
  await taper(page, '9')
  // La touche du clavier valide directement : pas de fermeture à part.
  await clavier(page).getByRole('button', { name: 'Valider la série 1' }).click()
  await expect(clavier(page)).toHaveCount(0)
  await expect(bouton(page, 'Série 1, validée')).toBeVisible()
  await expect(page.getByRole('timer')).toBeVisible()
  // Les séries suivantes reprennent la charge : un seul appui chacune.
  await expect(valeurCharge(page)).toContainText('73')
  await bouton(page, 'Valider la série 2').click()
  await bouton(page, 'Valider la série 3').click()
  await bouton(page, 'Terminer').last().click()
  await bouton(page, 'Terminer et enregistrer').click()
  await expect(page.getByText('Séance terminée', { exact: true })).toBeVisible()
  // 72,57 kg exacts × 9 × 3
  await expect(page.getByText(/1\s?959 kg/)).toBeVisible()
  await bouton(page, 'Fini').click()

  // Séance suivante : même charge, une répétition de plus, en un appui.
  await expect(page.getByRole('heading', { name: 'Test pecs' })).toBeVisible()
  await bouton(page, 'Démarrer').click()
  await expect(valeurCharge(page)).toContainText('73')
  await expect(page.getByRole('button', { name: /^Répétitions : 10/ })).toBeVisible()
  await expect(page.getByRole('cell', { name: '73 × 9' }).first()).toBeVisible()
  await bouton(page, 'Valider la série 1').click()
  await expect(bouton(page, 'Série 1, validée, record')).toBeVisible()
  expect(erreurs).toEqual([])
})

test('un record s’annonce dès la série validée, avec le 1RM en direct', async ({ page }) => {
  await nouvelleRoutine(page, 'Record', [['developpe couche', /^Développé couché/]])
  const remplir = async (kg: string, reps: string) => {
    await page.getByRole('button', { name: /^Charge : .*saisir au clavier/ }).click()
    await taper(page, kg)
    await clavier(page).getByRole('button', { name: /^Répétitions/ }).click()
    await taper(page, reps)
    await bouton(page, 'Fermer le clavier').click()
  }
  await bouton(page, 'Démarrer').click()
  await remplir('100', '1')
  await bouton(page, /^Valider/).click()
  // Première séance : elle pose les repères, sans rien annoncer.
  await expect(bouton(page, 'Série 1, validée')).toBeVisible()
  await expect(page.getByText(/Record battu|records battus/)).toHaveCount(0)
  await bouton(page, 'Terminer').first().click()
  await bouton(page, 'Terminer et enregistrer').click()
  await bouton(page, 'Fini').click()

  await bouton(page, 'Démarrer').click()
  await remplir('100', '5')
  // 100 × (1 + 5 / 30) = 116,7
  await expect(page.getByRole('button', { name: /^1RM estimé : 117 kg/ })).toBeVisible()
  await remplir('100', '2')
  await bouton(page, /^Valider/).click()
  await expect(page.getByRole('status').filter({ hasText: 'records battus' })).toContainText('2 répétitions à 100 kg, avant 1')
  await expect(bouton(page, 'Série 1, validée, record')).toBeVisible()
  await remplir('102,5', '1')
  await bouton(page, /^Valider/).click()
  await expect(page.getByRole('status').filter({ hasText: 'Record battu' })).toContainText('Charge record : 102,5 kg, avant 100')

  // Une ligne du tableau remplit la série suivante.
  await page.getByRole('button', { name: /^1RM estimé/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: /^5 rép/ }).click()
  await expect(page.getByRole('button', { name: /^Répétitions : 5/ })).toBeVisible()
  await bouton(page, 'Terminer').first().click()
  await bouton(page, 'Terminer et enregistrer').click()
  await expect(page.getByText('Séance terminée')).toBeVisible()
  await page.goto('./#/records')
  await expect(page.getByRole('link', { name: /Développé couché/ })).toContainText('102,5')
})

test('la couleur dit où on en est, et les petits boutons gardent une grande zone tactile', async ({ page }) => {
  await nouvelleRoutine(page, 'Couleurs', [['leg curl', /^Leg curl/]])
  await bouton(page, 'Démarrer').click()
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-lueur', 'effort')
  await saisirCharge(page, '40')
  await bouton(page, 'Valider la série 1').click()
  await expect(html).toHaveAttribute('data-lueur', 'repos')
  // Dessinés plus petits, ces boutons répondent quand même sur 48 px de haut.
  for (const nom of [/^Passer le repos/, 'Série 2 : valider', 'Machine occupée', 'Charge : plus']) {
    expect(await page.getByRole('button', { name: nom }).evaluate((e) => {
      e.scrollIntoView({ block: 'nearest', inline: 'center' })
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2
      return [-23, 23].every((d) => e.contains(document.elementFromPoint(x, y + d)))
    }), String(nom)).toBe(true)
  }
  await page.getByRole('button', { name: /^Passer le repos/ }).click()
  await expect(html).toHaveAttribute('data-lueur', 'effort')
  await bouton(page, 'Valider la série 2').click()
  await bouton(page, 'Valider la série 3').click()
  await expect(html).toHaveAttribute('data-lueur', 'fait')
  // Hors de la séance, la page reprend la lumière de son univers.
  await bouton(page, 'Réduire la séance').click()
  await expect(html).not.toHaveAttribute('data-lueur', /./)
})

test('fermer l’appli en pleine séance, puis reprendre au même endroit', async ({ context, page }) => {
  await nouvelleRoutine(page, 'Coupure', [['presse a cuisses', /^Presse à cuisses/], ['leg curl', /^Leg curl/]])
  await bouton(page, 'Démarrer').click()
  await saisirCharge(page, '100')
  await bouton(page, /^Valider/).click()
  await expect(bouton(page, 'Série 1, validée')).toBeVisible()
  // Deux appuis coup sur coup comptent pour deux crans.
  await page.getByRole('button', { name: 'Charge : plus' }).dblclick()
  await expect(valeurCharge(page)).toContainText('113')
  await page.close({ runBeforeUnload: false })

  const p2 = await context.newPage()
  await p2.goto('./')
  await expect(p2.getByText(/Séance en cours/)).toBeVisible()
  await bouton(p2, 'Reprendre la séance').click()
  await expect(bouton(p2, 'Série 1, validée')).toBeVisible()
  // La saisie non validée est gardée aussi, et le repos continue.
  await expect(valeurCharge(p2)).toContainText('113')
  await expect(p2.getByRole('timer')).toBeVisible()
})

test('le repos reste juste après une mise en veille', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-05-04T18:00:00') })
  await page.goto('./#/')
  await bouton(page, /^Séance libre/).click()
  await bouton(page, 'Ajouter un exercice').click()
  await page.getByRole('dialog').getByRole('searchbox').fill('leg curl allonge')
  await page.getByRole('dialog').getByRole('button', { name: /^Leg curl allongé/ }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: /^Ajouter/ }).click()
  await saisirCharge(page, '40')
  await bouton(page, /^Valider/).click()
  await expect(page.getByRole('timer')).toContainText('1:30')
  // Le téléphone dort 60 s : les minuteries s'arrêtent, l'horloge avance.
  await page.clock.fastForward(60_000)
  await expect(page.getByRole('timer')).toContainText('0:30')
  await page.getByRole('button', { name: /15 s/ }).last().click()
  await expect(page.getByRole('timer')).toContainText('0:45')
})

test('une séance complète se fait sans réseau', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await expect.poll(() => page.evaluate(async () => { let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n })).toBeGreaterThan(20)
  await context.setOffline(true)
  await page.reload()
  await nouvelleRoutine(page, 'Hors ligne', [['curl machine', /^Curl/]])
  await bouton(page, 'Démarrer').click()
  await saisirCharge(page, '25')
  await bouton(page, /^Valider/).click()
  await bouton(page, 'Terminer').first().click()
  await bouton(page, 'Terminer et enregistrer').click()
  await expect(page.getByText('Séance terminée', { exact: true })).toBeVisible()
})

test('exporter, tout perdre, restaurer', async ({ page, browser }, info) => {
  await nouvelleRoutine(page, 'À sauver', [['presse a cuisses', /^Presse à cuisses/]])
  await bouton(page, 'Démarrer').click()
  await saisirCharge(page, '120')
  await bouton(page, /^Valider/).click()
  await bouton(page, 'Terminer').first().click()
  await bouton(page, 'Terminer et enregistrer').click()
  await page.getByText('Séance terminée', { exact: true }).waitFor()

  await page.goto('./#/moi/donnees')
  // Le partage natif n'existe pas ici : le fichier se télécharge.
  await page.evaluate(() => { Object.defineProperty(navigator, 'canShare', { value: () => false }) })
  const [fichier] = await Promise.all([page.waitForEvent('download'), bouton(page, 'Exporter une sauvegarde').click()])
  const chemin = info.outputPath('sauvegarde.json')
  await fichier.saveAs(chemin)
  expect(JSON.parse(await readFile(chemin, 'utf8')).tables.seances).toHaveLength(1)

  // Un autre appareil, vide.
  const autre = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: { width: 390, height: 844 }, locale: 'fr-FR' })
  const p2 = await autre.newPage()
  await p2.goto('./#/progres')
  await expect(p2.getByText('Rien à montrer encore')).toBeVisible()
  await p2.goto('./#/moi/donnees')
  await p2.locator('input[type=file]').setInputFiles(chemin)
  await expect(p2.getByText(/1 séance, 1 routine/)).toBeVisible()
  await bouton(p2, 'Tout remplacer').click()
  await expect(p2.getByText('Données restaurées.')).toBeVisible()
  await p2.goto('./#/progres')
  await expect(p2.getByRole('link', { name: /À sauver/ })).toBeVisible()
  await autre.close()
})

test('partager une routine par lien vers un autre téléphone', async ({ page, browser }, info) => {
  await nouvelleRoutine(page, 'Pour un ami', [['tirage vertical', /^Tirage vertical/]])
  await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => { (window as unknown as { lien: string }).lien = t } } }) })
  await bouton(page, 'Actions sur la routine').click()
  await bouton(page, /Partager par lien/).click()
  await expect(page.getByText('Lien copié.')).toBeVisible()
  const lien = await page.evaluate(() => (window as unknown as { lien: string }).lien)
  const autre = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', baseURL: info.project.use.baseURL })
  const p2 = await autre.newPage()
  await p2.goto(lien)
  await expect(p2.getByRole('heading', { name: 'Pour un ami' })).toBeVisible()
  await bouton(p2, 'Ajouter à mes routines').click()
  await expect(p2.getByLabel('Nom de la routine')).toHaveValue('Pour un ami')
  await autre.close()
})

test('ajouter une machine absente, elle arrive dans le club et se choisit en séance', async ({ page }) => {
  await page.goto('./#/machines/nouvelle')
  await page.getByLabel('Nom', { exact: true }).fill('Pull-over rouge')
  await bouton(page, 'Grand dorsal').click()
  await bouton(page, 'Ajouter à mon club').click()
  await expect(page.getByRole('heading', { name: 'Pull-over rouge' })).toBeVisible()
  await expect(page.getByRole('switch', { name: /Dans mon club/ })).toBeChecked()
  await page.goto('./#/')
  await bouton(page, /^Séance libre/).click()
  await bouton(page, 'Ajouter un exercice').click()
  await page.getByRole('dialog').getByRole('searchbox').fill('rouge')
  await page.getByRole('dialog').getByRole('button', { name: /^Pull-over rouge/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: /^Ajouter/ }).click()
  await expect(page.getByRole('heading', { name: 'Pull-over rouge' })).toBeVisible()
})
