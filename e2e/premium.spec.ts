import { expect, test, type Page } from '@playwright/test'
import { bouton } from './outils.ts'

interface Droits { hote: boolean; jusqua: number | null; vie: boolean; abonne: boolean; objets: string[]; demandes: string[]; config: Record<string, unknown>; annonces: { id: number; titre: string; texte: string; pour: string; fin: number }[] }
const MOIS = 30 * 86_400_000

/** L'appli reliée à un compte inventé, devant un faux serveur dont on règle les droits. */
async function relie(p: Page, plus: Partial<Droits> = {}) {
  const s = { panne: false, droits: { hote: false, jusqua: null, vie: false, abonne: false, objets: [], demandes: [], config: { mois: [] }, annonces: [], ...plus } as Droits }
  await p.route('https://*.supabase.co/**', (r) => {
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, chemin = new URL(r.request().url()).pathname
    if (s.panne) return r.abort('internetdisconnected')
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers })
    if (chemin.endsWith('/rpc/mes_droits')) return r.fulfill({ json: s.droits, headers })
    if (chemin.endsWith('/rpc/demander')) { s.droits.demandes.push((r.request().postDataJSON() as { objet: string }).objet); return r.fulfill({ status: 204, headers }) }
    if (chemin.endsWith('/membres')) return r.fulfill({ json: [{ prenom: 'Alex', nom: 'Exemple', naissance: '2000-01-01', nouvelles: false, provisoire_le: null }], headers })
    return r.fulfill({ json: chemin.endsWith('/documents') ? [] : 0, headers })
  })
  await p.goto('./')
  await p.locator('h1').first().waitFor()
  await p.evaluate(async (droits) => {
    const b = await new Promise<IDBDatabase>((ok, ko) => { const r = indexedDB.open('fonte'); r.onsuccess = () => ok(r.result); r.onerror = ko })
    const t = b.transaction(['compte', 'seances'], 'readwrite')
    t.objectStore('compte').put({ id: 'compte', userId: 'u1', email: 'alex@exemple.fr', connecte: true, acces: 'a', refresh: 'r', expire: Date.now() + 9e6, appareil: 't', curseur: 0, schema: 6, derniere: Date.now(), souci: null, droits, fiche: { prenom: 'Alex', nom: 'Exemple', naissance: '2000-01-01', nouvelles: false, provisoire: false } })
    const debut = Date.now() - 3_600_000
    t.objectStore('seances').put({ id: 's1', nom: 'Pousser', routineId: null, clubId: 'club-1', debut, fin: debut + 3_000_000, etat: 'terminee', exerciceIds: ['developpe-assis'], chrono: null, exerciceActif: null, note: '', source: 'app',
      exercices: [{ uid: 'e', exerciceId: 'developpe-assis', machineId: 'developpe-assis', note: '', reposS: 90, fourchette: { min: 8, max: 12, plafond: 15 }, parCote: false, supersetId: null, series: [0, 1, 2].map((i) => ({ uid: `s${i}`, type: 'normale', charge: { exact: 50, etiquette: '50' }, reps: 10, rir: null, valideeA: debut + i * 120_000 })) }] })
    await new Promise((ok, ko) => { t.oncomplete = ok; t.onerror = ko })
    b.close()
  }, s.droits)
  await p.reload()
  await p.locator('h1').first().waitFor()
  return s
}

test('le gratuit s’arrête à 4 routines, sans rien retirer ; un Premium offert rouvre tout de suite', async ({ page }) => {
  const s = await relie(page)
  await page.goto('./#/modeles')
  await page.getByText('Haut / bas, 4 jours').click()
  await bouton(page, 'Ajouter ces 4 routines').click()
  await expect(page.getByText(/Limite du gratuit atteinte \(4\)/)).toBeVisible()
  await page.goto('./#/routines/nouvelle')
  await expect(page).toHaveURL(/premium\?pour=routines/)
  await expect(page.getByText(/s’arrête à 4 routines/)).toBeVisible()
  s.droits.jusqua = Date.now() + MOIS
  await bouton(page, 'Retrouver mes achats').click()
  await expect(page.getByRole('region', { name: 'Mon Premium' })).toContainText('retour au gratuit')
  await page.goto('./#/routines/nouvelle')
  await expect(page.getByLabel('Nom de la routine')).toBeVisible()
})

test('boutique : demander une tenue, attendre, puis l’avoir', async ({ page }) => {
  const s = await relie(page)
  await page.goto('./#/boutique')
  const tenue = page.getByRole('button', { name: /^Dragon/ }).last()
  await tenue.click()
  const fiche = page.getByRole('dialog')
  await expect(fiche).toContainText('Le paiement n’est pas ouvert')
  await bouton(page, 'Demander à Livio').click()
  await expect(fiche).toContainText('Demandé à Livio')
  expect(s.droits.demandes).toEqual(['collection/x-dragon'])
  s.droits.demandes = []
  s.droits.objets = ['collection/x-dragon']
  await page.goto('./#/premium')
  await bouton(page, 'Retrouver mes achats').click()
  await expect(page.getByText('Tes accès sont à jour')).toBeVisible()
  await page.goto('./#/boutique')
  await expect(tenue).toContainText('À toi')
})

test('Coach : on voit le programme en gratuit, on le suit en Premium', async ({ page }) => {
  const s = await relie(page)
  await page.goto('./#/coach')
  await expect(page.getByRole('heading', { name: 'Ton programme' })).toBeVisible()
  await bouton(page, 'Commencer avec le Premium').click()
  await expect(page).toHaveURL(/premium\?pour=coach/)
  s.droits.vie = true
  await bouton(page, 'Retrouver mes achats').click()
  await expect(page.getByText('À vie. Rien à renouveler.')).toBeVisible()
  await page.goto('./#/coach')
  await bouton(page, 'Commencer ce programme').click()
  await expect(page.getByText('Semaine 1 sur 8, séance 1 sur 3')).toBeVisible()
  await bouton(page, 'Démarrer').click()
  await expect(page).toHaveURL(/seance/)
  // Déjà fait la dernière fois : le Coach en tire la charge, sans rien demander.
  await page.getByRole('button', { name: /Développé assis, 0 séries/ }).click()
  await bouton(page, 'Valider l’échauffement').first().click()
  await bouton(page, 'Terminer').click()
  await bouton(page, 'Terminer et enregistrer').click()
  await page.goto('./#/coach')
  await expect(page.getByText('Semaine 1 sur 8, séance 2 sur 3')).toBeVisible()
})

test('statistiques et bilan : les chiffres sont gratuits, l’image vient avec le Premium, même sans réseau', async ({ page }) => {
  const s = await relie(page)
  await page.goto('./#/bilan')
  await expect(page.getByText('1 séance', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'En image, à partager' })).toBeVisible()
  await page.goto('./#/stats')
  await expect(page.getByText('Pectoraux').first()).toBeVisible()
  await expect(bouton(page, 'Voir le Premium').first()).toBeVisible()
  s.droits.vie = true
  await page.goto('./#/premium')
  await bouton(page, 'Retrouver mes achats').click()
  await expect(page.getByText('À vie. Rien à renouveler.')).toBeVisible()
  // L'accès est gardé sur le téléphone : il tient sans réseau.
  s.panne = true
  await page.goto('./#/bilan')
  await expect(page.getByRole('img', { name: /^Bilan de/ })).toBeVisible({ timeout: 25_000 })
  await expect(bouton(page, 'Partager l’image')).toBeEnabled()
})

test('un Premium terminé revient au gratuit et garde tout ; un message de l’administrateur se ferme pour de bon', async ({ page }) => {
  await relie(page, { jusqua: Date.now() - 1000, objets: ['collection/x-or'], annonces: [{ id: 7, titre: 'Nouvelle tenue', texte: 'La tenue Lingot arrive.', pour: 'tous', fin: Date.now() + MOIS }] })
  await expect(page.getByText('La tenue Lingot arrive.')).toBeVisible()
  await bouton(page, /Fermer/).first().click()
  await page.reload()
  await expect(page.getByRole('navigation')).toBeVisible()
  await expect(page.getByText('La tenue Lingot arrive.')).toBeHidden()
  await page.goto('./#/premium')
  await expect(page.getByRole('radio', { name: /Un an/ })).toBeVisible()
  await page.goto('./#/boutique')
  await expect(page.getByRole('button', { name: /^Lingot/ }).last()).toContainText('À toi')
})
