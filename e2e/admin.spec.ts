import { expect, test, type Page } from '@playwright/test'
import { LOOK_DEFAUT, TENUES } from '../src/mascotte/garderobe.ts'

const MOI = '11111111-1111-4111-8111-111111111111', SAM = '22222222-2222-4222-8222-222222222222'
const porter = (p: 'livio' | 'rato', t: string) => ({ ...LOOK_DEFAUT[p].habits, ...TENUES.find((x) => x.id === t)!.habits })
/** Faux serveur : une liste inventée, et la trace de ce que la page demande. */
async function brancher(page: Page, admin = true) {
  const appels: Record<string, unknown>[] = []
  const etat = {
    demandes: [{ id: 3, qui: SAM, nom: 'Sam Essai', objet: 'premium/an', le: new Date().toISOString() }, { id: 4, qui: SAM, nom: 'Sam Essai', objet: 'collection/x-dragon', le: new Date().toISOString() }],
    droits: { offert_jusqua: null, abo_jusqua: null, a_vie: false, a_vie_source: null as string | null, objets: [] as { objet: string; source: string; le: string }[] },
    config: {} as object, annonces: [] as object[], testeur: false,
    signalements: [{ id: 7, cible: SAM, nom: 'Sam Essai', pseudo: 'Sam', par: 'Nora Exemple', genre: 'commentaire', texte: 'Un mot de trop', present: true, photo: null, le: new Date().toISOString() }], moderes: [] as unknown[], vendeur: {} as object, cle: 'absente',
  }
  const vente = () => ({ config: etat.config, stripe: false, cle: etat.cle, webhook: false, vendeur: etat.vendeur, testeur: etat.testeur })
  const membres = [
    { id: MOI, email: 'alex@exemple.fr', prenom: 'Alex', nom: 'Exemple', naissance: '2001-03-10', nouvelles: true, hote: true, cree_le: '2026-01-01T10:00:00Z', provisoire_le: null, demande_mdp: null, objectif: 'masse', activite: 'modere', seances: 12, derniere: 1, vu: new Date().toISOString() },
    { id: SAM, email: 'sam@exemple.fr', prenom: 'Sam', nom: 'Essai', naissance: '1999-01-02', nouvelles: true, hote: false, cree_le: '2026-01-02T10:00:00Z', provisoire_le: null, demande_mdp: new Date().toISOString(), objectif: null, activite: null, seances: 1, derniere: 1, vu: null },
  ]
  await page.route('https://*.supabase.co/**', async (r) => {
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }
    const rendre = (json: unknown, status = 200) => r.fulfill({ status, json, headers })
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers })
    const b = r.request().postDataJSON() as Record<string, unknown>
    appels.push(b)
    if (b.action === 'connexion') return rendre({ access_token: 'a', refresh_token: 'r', expires_in: 3600, user: { id: MOI, email: 'alex@exemple.fr' } })
    if (!admin) return rendre({ erreur: 'interdit' }, 403)
    if (b.action === 'admin:liste') return rendre(membres)
    if (b.action === 'admin:seances') return rendre([{ nom: 'Haut 1', debut: Date.now() - 86_400_000, fin: Date.now() - 82_800_000, exercices: 6 }])
    if (b.action === 'admin:mascottes') return rendre([
      { user_id: MOI, nom_table: 'mascotte', perso: 'livio', habits: { livio: LOOK_DEFAUT.livio.habits, rato: LOOK_DEFAUT.rato.habits }, nom: null },
      { user_id: SAM, nom_table: 'mascotte', perso: 'rato', habits: { livio: porter('livio', 'cowboy'), rato: porter('rato', 'heros') }, nom: null },
      { user_id: SAM, nom_table: 'tenues', perso: 'rato', habits: porter('rato', 'chef'), nom: 'Dimanche midi' },
    ].filter((x) => !b.id || x.user_id === b.id))
    if (b.action === 'admin:routines') return rendre([{ nom_table: 'routines', id: 'r1', data: { id: 'r1', nom: 'Ma séance bras', dossierId: null, ordre: 1, creeLe: 1, modifieLe: 1, exercices: [{ uid: 'x', exerciceId: 'curl-barre-ez', series: ['normale'], supersetId: null, note: '' }] } }])
    if (b.action === 'admin:provisoire') { membres[1]!.demande_mdp = null; return rendre({ motdepasse: 'ABCD-EFGH-JKMN' }) }
    if (b.action === 'admin:modifier') { Object.assign(membres[1]!, { prenom: b.prenom, nom: b.nom, email: b.email }); return rendre({ fait: true }) }
    if (b.action === 'admin:supprimer') { membres.pop(); return rendre({ fait: true }) }
    // Premium, boutique et suivi.
    if (b.action === 'admin:demandes') return rendre(etat.demandes)
    if (b.action === 'admin:repondre') { etat.demandes = etat.demandes.filter((d) => d.id !== b.numero); return rendre({ fait: true }) }
    if (b.action === 'admin:droits') return rendre(etat.droits)
    if (b.action === 'admin:offrir') {
      if (b.objet === 'premium') Object.assign(etat.droits, { a_vie: b.jours === 0, a_vie_source: 'offert' })
      else etat.droits.objets.push({ objet: String(b.objet), source: 'offert', le: new Date().toISOString() })
      return rendre({ personnes: (b.cibles as string[]).length })
    }
    if (b.action === 'admin:retirer') { if (b.objet === 'premium') etat.droits.a_vie = false; else etat.droits.objets = etat.droits.objets.filter((o) => o.objet !== b.objet); return rendre({ fait: true }) }
    if (b.action === 'admin:boutique') return rendre(vente())
    if (b.action === 'admin:testeur') { etat.testeur = b.oui === true; return rendre(vente()) }
    if (b.action === 'admin:vendeur') { etat.vendeur = b.fiche as object; return rendre(vente()) }
    if (b.action === 'admin:regler') { etat.config = b.config as object; return rendre(vente()) }
    if (b.action === 'admin:chiffres') return rendre({
      inscrits: 2, actifs7: 2, actifs30: 2, premium: 1, ia_mois: 40, ia_entree: 90_000, ia_sortie: 20_000, encaisse_mois: 0, articles: [{ objet: 'collection/x-or', nombre: 1 }],
      semaines: Array.from({ length: 12 }, (_, i) => ({ lundi: new Date(Date.UTC(2026, 9, 5 + 7 * i)).toISOString().slice(0, 10), seances: [0, 2, 5, 4, 7, 6, 9, 8, 11, 10, 12, 3][i], personnes: 2, inscrits: i === 9 ? 1 : 0 })),
    })
    if (b.action === 'admin:annonces') return rendre(etat.annonces)
    if (b.action === 'admin:annoncer') { etat.annonces.unshift({ id: 7, titre: b.titre, texte: b.texte, pour: b.pour, le: new Date().toISOString(), fin: new Date(Date.now() + Number(b.jours) * 86_400_000).toISOString() }); return rendre({ fait: true }) }
    if (b.action === 'admin:retirer_annonce') { etat.annonces = []; return rendre({ fait: true }) }
    if (b.action === 'admin:signalements') return rendre(etat.signalements)
    if (b.action === 'admin:moderer') { etat.signalements = etat.signalements.filter((x) => x.id !== b.numero); etat.moderes.push([b.numero, b.retirer]); return rendre({ fait: true }) }
    if (b.action === 'admin:journal') return rendre([{ id: 1, action: 'offrir', cible: 'Sam Essai', detail: 'collection/x-or', le: new Date().toISOString() }])
    if (b.action === 'admin:envoyer') return rendre({ personnes: (b.cibles as string[]).length })
    return rendre({ erreur: 'action' }, 400)
  })
  await page.goto('./admin/')
  await page.getByLabel('E-mail').fill('alex@exemple.fr')
  await page.getByLabel('Mot de passe', { exact: true }).fill('un-mot-de-passe')
  await page.getByRole('button', { name: 'Entrer' }).click()
  return appels
}

test('administration : refaire un mot de passe, corriger une fiche, supprimer', async ({ page }) => {
  await brancher(page)
  await expect(page.getByText('Mot de passe oublié, aujourd’hui')).toBeVisible()
  await page.getByRole('button', { name: /^Sam Essai/ }).click()
  await expect(page.getByText('Haut 1')).toBeVisible()
  await page.getByRole('button', { name: 'Donner un mot de passe provisoire' }).click()
  await expect(page.getByText('ABCD-EFGH-JKMN')).toBeVisible()
  await expect(page.getByRole('link', { name: 'L’envoyer' })).toHaveAttribute('href', /^mailto:sam%40exemple\.fr/)
  await page.getByRole('button', { name: 'Modifier' }).click()
  await page.getByLabel('Nom', { exact: true }).fill('Corrigé')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('heading', { name: 'Sam Corrigé' })).toBeVisible()
  await page.getByRole('button', { name: 'Supprimer ce compte' }).click()
  await page.getByRole('button', { name: /Supprimer le compte et/ }).click()
  await expect(page.getByRole('button', { name: /^Sam/ })).toHaveCount(0)
})

test('administration : envoyer un programme et une de ses routines, écrire à ceux qui l’acceptent', async ({ page }) => {
  const appels = await brancher(page)
  await page.getByRole('button', { name: 'Envoyer une séance type' }).click()
  await page.getByRole('checkbox', { name: /^Haut \/ bas/ }).click()
  await page.getByRole('checkbox', { name: /^Sam/ }).click()
  await page.getByRole('button', { name: 'Envoyer à 1 personne' }).click()
  await expect(page.getByText('Envoyé à 1 personne')).toBeVisible()
  const e = appels.find((a) => a.action === 'admin:envoyer')! as unknown as { cibles: string[]; docs: { nom_table: string; id: string; data: { id: string; de?: string } }[] }
  expect(e.cibles).toEqual([SAM])
  expect(e.docs.map((d) => d.nom_table)).toEqual(['dossiers', 'routines', 'routines', 'routines', 'routines'])
  expect(e.docs[1]!.data).toMatchObject({ id: e.docs[1]!.id, de: 'Alex' })

  await page.getByRole('button', { name: 'Envoyer une séance type' }).click()
  await page.getByRole('radio', { name: 'Mes routines' }).click()
  await page.getByRole('checkbox', { name: /^Ma séance bras/ }).click()
  await page.getByRole('button', { name: 'Tout le monde' }).click()
  await page.getByRole('button', { name: 'Envoyer à 2 personnes' }).click()
  await expect(page.getByText('Envoyé à 2 personnes')).toBeVisible()

  await page.getByRole('button', { name: 'Écrire un e-mail' }).click()
  await expect(page.getByRole('link', { name: 'Ouvrir dans ma messagerie' })).toHaveAttribute('href', /^mailto:\?bcc=sam%40exemple\.fr&/)
})

test('administration : un compte ordinaire est renvoyé, et l’appli n’y mène jamais', async ({ page }) => {
  await brancher(page, false)
  await expect(page.getByRole('alert')).toContainText('Accès refusé')
  for (const h of ['', '#/moi', '#/moi/compte', '#/a-propos']) {
    await page.goto(`./${h}`)
    await expect(page.locator('main').first()).toBeVisible()
    expect(await page.locator('a[href*="admin"]').count()).toBe(0)
  }
})

test('administration : voir comment chacun habille Livio et Rato', async ({ page }) => {
  test.setTimeout(90_000)
  await brancher(page)
  await page.getByRole('button', { name: 'Voir les mascottes de chacun' }).click()
  const sam = page.getByRole('region', { name: 'Sam Essai' })
  for (const nom of ['Livio : Cow-boy', 'Rato : Super-héros', 'Dimanche midi : Chef']) {
    await sam.getByRole('figure').filter({ hasText: nom.split(' : ')[1] }).scrollIntoViewIfNeeded()
    await expect(sam.getByRole('img', { name: nom, exact: true })).toHaveAttribute('src', /^blob:/, { timeout: 40_000 })
  }
  await expect(sam.getByText('Son compagnon')).toHaveCount(1)
  await expect(page.getByText('Encore en tenue d’origine : Alex Exemple.')).toBeVisible()
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: /^Sam Essai/ }).click()
  // Déjà photographiée : elle revient sans 3D, dès qu'on descend jusqu'à elle.
  await page.getByRole('figure').filter({ hasText: 'Super-héros' }).scrollIntoViewIfNeeded()
  await expect(page.getByRole('img', { name: 'Rato : Super-héros', exact: true })).toBeVisible()
})

test('administration : offrir, répondre aux demandes, reprendre', async ({ page }) => {
  const appels = await brancher(page)
  await page.getByRole('button', { name: 'Refuser Tenue Dragon à Sam Essai' }).click()
  await expect(page.getByText('Demande refusée')).toBeVisible()
  await page.getByRole('button', { name: 'Offrir Premium, 1 an à Sam Essai' }).click()
  await expect(page.getByRole('heading', { name: 'Demandes' })).toHaveCount(0)
  expect(appels.filter((a) => a.action === 'admin:repondre').map(({ numero, accord }) => [numero, accord])).toEqual([[4, false], [3, true]])

  await page.getByRole('button', { name: /^Sam Essai/ }).click()
  await expect(page.getByText('Compte gratuit')).toBeVisible()
  await page.getByRole('button', { name: 'Offrir quelque chose' }).click()
  await page.getByRole('button', { name: 'À vie' }).click()
  await page.getByRole('button', { name: 'Offrir à 1 personne' }).click()
  await expect(page.getByText('À vie, offert')).toBeVisible()
  await page.getByRole('button', { name: 'Offrir quelque chose' }).click()
  await page.getByRole('radio', { name: 'Tenues et articles' }).click()
  await page.getByRole('checkbox', { name: 'Lingot' }).click()
  await page.getByRole('button', { name: 'Offrir à 1 personne' }).click()
  await expect(page.getByText('Tenue Lingot')).toBeVisible()
  expect(appels.filter((a) => a.action === 'admin:offrir').map(({ cibles, objet, jours }) => [cibles, objet, jours])).toEqual([[[SAM], 'premium', 0], [[SAM], 'collection/x-or', 0]])
  await page.getByRole('button', { name: 'Retirer le Premium offert' }).click()
  await expect(page.getByText('Compte gratuit')).toBeVisible()
  await page.getByRole('button', { name: 'Retirer Tenue Lingot' }).click()
  await expect(page.getByText('Tenue Lingot')).toHaveCount(0)
})

test('administration : régler la boutique, lire les chiffres, publier un message', async ({ page }) => {
  const appels = await brancher(page)
  await page.getByRole('radio', { name: 'Boutique' }).click()
  // Sans clé Stripe, le paiement ne s'ouvre pas, même pour un essai.
  const essai = page.getByRole('switch', { name: /Essayer avec mon compte/ })
  await essai.click()
  await expect(page.getByText('Il faut d’abord la clé d’essai de Stripe', { exact: true })).toBeVisible()
  await expect(essai).not.toBeChecked()
  await expect(page.getByRole('switch', { name: /Vendre pour de vrai/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Enregistrer' })).toHaveCount(0)
  await page.getByRole('textbox', { name: 'Prix : Un mois' }).fill('2,49')
  await page.getByRole('combobox', { name: 'Accès : Lingot' }).selectOption('gratuit')
  await page.getByRole('textbox', { name: 'Prix : Dragon' }).fill('3.5')
  await page.getByRole('combobox', { name: 'janvier' }).selectOption('x-or')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText('Boutique enregistrée')).toBeVisible()
  const { config } = appels.find((a) => a.action === 'admin:regler') as unknown as { config: { prix: object; articles: object; mois: string[]; paiement: boolean; tarifs: Record<string, object> } }
  expect(config).toMatchObject({ paiement: false, prix: { mois: 249, an: 1499, vie: 3999 }, articles: { 'collection/x-or': { mode: 'gratuit' }, 'collection/x-dragon': { prix: 350 } } })
  expect(config.mois).toHaveLength(12)
  expect(config.mois[0]).toBe('x-or')
  // Ce qui est gratuit n'est plus en vente.
  expect(config.tarifs['collection/x-or']).toBeUndefined()
  expect(config.tarifs['collection/x-dragon']).toEqual({ nom: 'Tenue Dragon', prix: 350 })

  await page.getByRole('radio', { name: 'Chiffres' }).click()
  await expect(page.getByRole('img', { name: /^Séances par semaine : 0, 2, 5/ })).toBeVisible()
  await expect(page.getByText('environ 0,02 $')).toBeVisible()

  await page.getByRole('radio', { name: 'Messages' }).click()
  await expect(page.getByText('« Un mot de trop »')).toBeVisible()
  await page.getByRole('button', { name: 'Retirer le commentaire' }).click()
  await expect(page.getByText('« Un mot de trop »')).toHaveCount(0)
  expect(appels.find((a) => a.action === 'admin:moderer')).toMatchObject({ numero: 7, retirer: true })
  await page.getByLabel('Titre').fill('Nouvelle tenue')
  await page.getByLabel('Message', { exact: true }).fill('Le Dragon est là.')
  await page.getByRole('button', { name: '30 jours' }).click()
  await page.getByRole('button', { name: 'Publier' }).click()
  await expect(page.getByText('Le Dragon est là.')).toBeVisible()
  await expect(page.getByText('Offert : Sam Essai')).toBeVisible()
  await page.getByRole('button', { name: 'Retirer le message Nouvelle tenue' }).click()
  await expect(page.getByText('Le Dragon est là.')).toHaveCount(0)
})
