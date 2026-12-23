import { expect, test } from '@playwright/test'
import { bouton, nouvelleRoutine } from './outils.ts'

test('le carnet se copie tout seul en quittant l’appli, et une copie se restaure', async ({ page: p }) => {
  await nouvelleRoutine(p, 'À retrouver', [['tirage vertical', /^Tirage vertical/]])
  await p.waitForTimeout(300)
  await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }) })
  await p.goto('./#/moi/donnees')
  const copie = p.getByRole('button', { name: /Aujourd’hui à .*1 routine/i })
  await expect(copie).toHaveCount(1)

  // La routine est perdue.
  await p.evaluate(async () => { const r = indexedDB.open('fonte'); await new Promise((o) => { r.onsuccess = o }); const x = r.result.transaction('routines', 'readwrite'); x.objectStore('routines').clear(); await new Promise((o) => { x.oncomplete = o }); r.result.close() })
  await copie.click()
  await bouton(p, 'Tout remplacer').click()
  await expect(p.getByText('Données restaurées.')).toBeVisible()
  await p.goto('./#/routines')
  await expect(p.getByText('À retrouver').first()).toBeVisible()
  await p.goto('./#/moi')
  await expect(p.getByText(/Automatique, dernière aujourd’hui/)).toBeVisible()
})
