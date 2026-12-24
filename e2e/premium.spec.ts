import { expect, test, type Page } from '@playwright/test'
import { bouton } from './outils.ts'

interface Droits { hote: boolean; jusqua: number | null; vie: boolean; abonne: boolean; objets: string[]; demandes: string[]; config: Record<string, unknown>; annonces: { id: number; titre: string; texte: string; pour: string; fin: number }[]; testeur?: boolean; achats?: { id: string; objet: string; centimes: number; essai: boolean; le: number; rembourse: number | null }[] }
const MOIS = 30 * 86_400_000

/** L'appli reliée à un compte inventé, devant un faux serveur dont on règle les droits. */
async function relie(p: Page, plus: Partial<Droits> = {}) {
  const s = { panne: false, paye: false, naissance: '2000-01-01', paiements: [] as Record<string, unknown>[], droits: { hote: false, jusqua: null, vie: false, abonne: false, objets: [], demandes: [], config: { mois: [] }, annonces: [], ...plus } as Droits }
  await p.route('https://*.supabase.co/**', (r) => {
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, chemin = new URL(r.request().url()).pathname
    if (s.panne) return r.abort('internetdisconnected')
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers })
    if (chemin.endsWith('/rpc/mes_droits')) return r.fulfill({ json: s.droits, headers })
    if (chemin.endsWith('/rpc/demander')) { s.droits.demandes.push((r.request().postDataJSON() as { objet: string }).objet); return r.fulfill({ status: 204, headers }) }
    if (chemin.endsWith('/vendeur')) return r.fulfill({ json: s.droits.config.paiement ? [{ fiche: { nom: 'Alex Exemple', adresse: '1 rue des Essais, 00000 Exemple', email: 'alex@exemple.fr', telephone: '06 00 00 00 00', siret: '73282932000074', mediateur: 'Médiateur d’exemple' } }] : [], headers })
    if (chemin.endsWith('/functions/v1/paiement')) {
      const b = r.request().postDataJSON() as { action: string; objet: string; achat: string }
      s.paiements.push(b)
      const achats = (s.droits.achats ??= [])
      if (b.action === 'payer') return r.fulfill({ json: { url: new URL('./#/boutique/achats', p.url()).href, page: 'cs_test_1' }, headers })
      if (b.action === 'renoncer') { const a = achats.find((x) => x.id === b.achat)!; a.rembourse = Date.now(); s.droits.objets = s.droits.objets.filter((x) => x !== a.objet); return r.fulfill({ json: { le: a.rembourse }, headers }) }
      if (!s.paye) return r.fulfill({ json: { etat: 'ouvert' }, headers })
      const objet = 'collection/x-or'
      if (!achats.length) { achats.push({ id: 'cs_test_1', objet, centimes: 499, essai: !s.droits.config.paiement, le: Date.now(), rembourse: null }); s.droits.objets.push(objet) }
      return r.fulfill({ json: { etat: 'paye', objet }, headers })
    }
    if (chemin.endsWith('/membres')) return r.fulfill({ json: [{ prenom: 'Alex', nom: 'Exemple', naissance: s.naissance, nouvelles: false, provisoire_le: null }], headers })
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
  await expect(page.getByText('Séance terminée')).toBeVisible()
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

test('acheter une tenue : accord, paiement, retour, puis changer d’avis', async ({ page }) => {
  const s = await relie(page, { config: { mois: [], paiement: true } })
  await page.goto('./#/boutique')
  await page.getByRole('button', { name: /^Lingot/ }).last().click()
  // On peut toujours demander, à côté d'acheter.
  await expect(bouton(page, 'Demander à Livio')).toBeVisible()
  await bouton(page, 'Acheter, 4,99 €').click()
  await expect(page.getByRole('heading', { name: 'Avant de payer' })).toBeVisible()
  await expect(page.getByText('Essai : rien ne sera débité')).toHaveCount(0)
  // Rien n'est coché d'avance, et rien ne part sans accord.
  const accord = page.getByRole('checkbox', { name: /conditions de vente/ })
  await expect(accord).not.toBeChecked()
  await bouton(page, 'Payer 4,99 €').click()
  await expect(page.getByRole('alert')).toContainText('Coche les conditions')
  expect(s.paiements).toEqual([])
  await accord.click()
  // Première fois : la page de paiement est quittée sans payer.
  await bouton(page, 'Payer 4,99 €').click()
  await expect(page.getByText('Paiement pas terminé')).toBeVisible()
  expect(s.paiements[0]).toMatchObject({ action: 'payer', objet: 'collection/x-or', accord: true, essai: false })
  s.paye = true
  await page.reload()
  await expect(page.getByText('C’est à toi')).toBeVisible()
  await expect(page.getByText(/^Payé le/)).toBeVisible()
  // Deux étapes pour renoncer, puis un accusé de réception à garder.
  await page.getByRole('button', { name: /^Renoncer à cet achat/ }).click()
  await bouton(page, 'Confirmer la rétractation').click()
  await expect(page.getByText(/^Remboursé le/)).toBeVisible()
  const fichier = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Garder l’accusé de réception' }).click()
  expect((await fichier).suggestedFilename()).toBe('rato-track-retractation.txt')
  await page.goto('./#/boutique')
  await expect(page.getByRole('button', { name: /^Lingot/ }).last()).toContainText('4,99 €')
})

test('avant 18 ans, il faut l’accord des parents ; le vendeur se lit dans les conditions ; le Premium ne se vend pas', async ({ page }) => {
  const s = await relie(page, { config: { mois: [], paiement: true } })
  await page.evaluate(async () => {
    const b = await new Promise<IDBDatabase>((ok, ko) => { const r = indexedDB.open('fonte'); r.onsuccess = () => ok(r.result); r.onerror = ko })
    const t = b.transaction('compte', 'readwrite').objectStore('compte'), g = t.get('compte')
    g.onsuccess = () => { const c = g.result as { fiche: { naissance: string } }; c.fiche.naissance = `${new Date().getFullYear() - 16}-01-01`; t.put(c) }
  })
  s.naissance = `${new Date().getFullYear() - 16}-01-01`
  await page.goto('./#/boutique/payer?objet=collection/x-or')
  await page.getByRole('checkbox', { name: /conditions de vente/ }).click()
  await bouton(page, 'Payer 4,99 €').click()
  await expect(page.getByRole('alert')).toContainText('l’accord de tes parents')
  expect(s.paiements).toEqual([])
  await page.getByRole('link', { name: /Lire les conditions de vente/ }).click()
  await expect(page.getByText('Alex Exemple')).toBeVisible()
  await expect(page.getByText(/garantie légale de conformité en cas d’apparition/)).toBeVisible()
  await page.goto('./#/premium')
  await expect(bouton(page, 'Demander à Livio')).toBeVisible()
  await expect(page.getByRole('button', { name: /S’abonner|Acheter/ })).toHaveCount(0)
})

test('l’administrateur essaie d’acheter avec une fausse carte, sans perdre son Premium', async ({ page }) => {
  await relie(page, { hote: true, testeur: true })
  await page.goto('./#/boutique')
  await expect(page.getByRole('button', { name: /^Lingot/ }).last()).toContainText('4,99 €')
  await page.goto('./#/boutique/payer?objet=collection/x-or')
  await expect(page.getByText('Essai : rien ne sera débité')).toBeVisible()
  await expect(page.getByText('4242 4242 4242 4242')).toBeVisible()
  await page.goto('./#/premium')
  await expect(page.getByText('Tu es l’administrateur : tout est ouvert.')).toBeVisible()
})
