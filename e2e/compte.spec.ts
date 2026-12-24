import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'

/** Faux serveur partagé entre deux téléphones : aucun test ne touche la vraie base. */
function fauxServeur() {
  const docs = new Map<string, Record<string, unknown> & { modifie_le: number; version: number }>()
  const etat = { version: 0, panne: false, essais: 0, maxi: 99, comptes: new Map<string, string>(), fiche: { prenom: '', nom: '', naissance: null as string | null, nouvelles: false, provisoire_le: null as string | null }, demandes: [] as string[] }
  const brancher = (c: BrowserContext) => c.route('https://*.supabase.co/**', async (r) => {
    const q = r.request(), u = new URL(q.url())
    const entetes = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }
    const rendre = (json: unknown, status = 200) => r.fulfill({ status, json, headers: entetes })
    if (etat.panne) return r.abort('internetdisconnected')
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 200, headers: entetes })
    const b = q.postDataJSON() as Record<string, unknown> | null
    if (u.pathname === '/functions/v1/compte') {
      const jetons = { access_token: 'a', refresh_token: 'r', expires_in: 3600, user: { id: 'u1', email: 'alex@exemple.fr' } }
      if (b!.action === 'creer') {
        if (etat.comptes.has(String(b!.email))) return rendre({ erreur: 'existe' }, 400)
        etat.comptes.set(String(b!.email), String(b!.motdepasse))
        Object.assign(etat.fiche, { prenom: b!.prenom, nom: b!.nom, naissance: b!.naissance, nouvelles: b!.nouvelles })
        return rendre(jetons)
      }
      if (b!.action === 'connexion') {
        if (++etat.essais > etat.maxi) return rendre({ erreur: 'patience', attente: 300 }, 429)
        if (etat.comptes.get(String(b!.email)) !== b!.motdepasse) return rendre({ erreur: 'identifiants' }, 400)
        return rendre(jetons)
      }
      if (b!.action === 'oubli') etat.demandes.push(String(b!.email))
      if (b!.action === 'changer') { etat.comptes.set('alex@exemple.fr', String(b!.motdepasse)); etat.fiche.provisoire_le = null }
      if (b!.action === 'fiche') Object.assign(etat.fiche, { prenom: b!.prenom, nom: b!.nom, naissance: b!.naissance, nouvelles: b!.nouvelles })
      return rendre({ fait: true })
    }
    if (u.pathname === '/auth/v1/token') {
      if (u.searchParams.get('grant_type') === 'password') return rendre({ error_code: 'invalid_credentials' }, 400)
      return rendre({ access_token: 'a', refresh_token: 'r', expires_in: 3600, user: { id: 'u1', email: 'alex@exemple.fr' } })
    }
    if (u.pathname === '/rest/v1/membres') return rendre([etat.fiche])
    if (u.pathname === '/rest/v1/documents') { const v = Number(u.searchParams.get('version')!.slice(3)); return rendre([...docs.values()].filter((d) => d.version > v).sort((x, y) => x.version - y.version).slice(0, 200)) }
    if (u.pathname === '/rest/v1/rpc/pousser') {
      for (const d of b!.docs as { nom_table: string; id: string; modifie_le: number }[]) { const k = `${d.nom_table}/${d.id}`, a = docs.get(k); if (!a || d.modifie_le >= a.modifie_le) docs.set(k, { ...d, appareil: b!.appareil, version: ++etat.version }) }
      return rendre((b!.docs as unknown[]).length)
    }
    return rendre({}, 200)
  })
  return { etat, docs, brancher }
}

async function noterPoids(p: Page, kg: string) {
  await p.goto('./#/profil')
  await p.getByLabel('Poids du jour').fill(kg)
  await p.getByLabel('Poids du jour').blur()
}

/** Une première ouverture : base vide, sans la marque qui saute l'accueil. */
async function neuf(browser: Browser, s: ReturnType<typeof fauxServeur>) {
  const c = await browser.newContext({ storageState: { cookies: [], origins: [] } })
  await s.brancher(c)
  return { c, p: await c.newPage() }
}

async function remplirInscription(p: Page) {
  await p.getByLabel('Prénom').fill('Alex')
  await p.getByLabel('Nom', { exact: true }).fill('Exemple')
  await p.getByLabel('Date de naissance').fill('2001-03-10')
  await p.getByLabel('E-mail').fill('Alex@exemple.fr ')
  await p.getByLabel('Mot de passe', { exact: true }).fill('un-mot-de-passe')
}

test('première ouverture : créer un compte, donner ses infos, puis tout retrouver sur un autre téléphone', async ({ browser }) => {
  const s = fauxServeur()
  const { c, p } = await neuf(browser, s)
  await p.goto('./')
  await p.getByRole('button', { name: 'Créer un compte' }).click()
  await p.getByRole('button', { name: 'Créer mon compte' }).click()
  await expect(p.getByRole('alert')).toContainText('ton prénom')
  await remplirInscription(p)
  await p.getByLabel('Date de naissance').fill('2013-03-10')
  await p.getByRole('button', { name: 'Créer mon compte' }).click()
  await expect(p.getByRole('alert')).toContainText('15 ans')
  await p.getByLabel('Date de naissance').fill('2001-03-10')
  await p.getByRole('checkbox', { name: /Recevoir un e-mail/ }).click()
  await p.getByRole('button', { name: 'Créer mon compte' }).click()

  await expect(p.getByRole('heading', { name: 'Salut Alex' })).toBeVisible()
  expect(s.etat.fiche).toMatchObject({ prenom: 'Alex', nom: 'Exemple', naissance: '2001-03-10', nouvelles: true })
  await expect(p.getByRole('button', { name: 'Continuer', exact: true })).toBeDisabled()
  await p.getByRole('radio', { name: 'Homme' }).click()
  await p.getByLabel('Taille').fill('180')
  await p.getByLabel('Poids du jour').fill('80')
  await p.getByLabel('Poids du jour').blur()
  await p.getByRole('button', { name: 'Continuer', exact: true }).click()
  await p.getByRole('radio', { name: 'Sèche' }).click()
  await p.getByLabel(/Poids visé/).fill('76')
  await p.getByLabel(/Poids visé/).blur()
  await expect(p.getByText(/4 kg à perdre, soit environ \d+ semaines/)).toBeVisible()
  await p.getByRole('button', { name: 'Continuer', exact: true }).click()
  await p.getByRole('button', { name: 'Rato' }).click()
  await p.getByRole('radio', { name: 'Méchant' }).click()
  await p.getByRole('button', { name: 'C’est parti' }).click()
  await expect(p.getByRole('navigation')).toBeVisible()

  // Relancer l'appli : ni accueil, ni connexion.
  await p.reload()
  await expect(p.getByRole('navigation')).toBeVisible()
  await p.goto('./#/moi/compte')
  await expect(p.getByText('alex@exemple.fr')).toBeVisible()
  await expect(p.getByRole('status').filter({ hasText: 'À jour' })).toBeVisible()
  // « À jour » veut dire que tout est arrivé, pas qu'on n'a pas encore compté.
  expect([...s.docs.keys()].filter((k) => k.startsWith('mesures/poids:'))).toHaveLength(1)
  await c.close()

  // Second téléphone : se connecter mène droit à l'accueil, sans rien redemander.
  const d = await neuf(browser, s)
  await d.p.goto('./')
  await d.p.getByRole('button', { name: 'Se connecter' }).click()
  await d.p.getByLabel('E-mail').fill('alex@exemple.fr')
  await d.p.getByLabel('Mot de passe', { exact: true }).fill('un-mot-de-passe')
  await d.p.getByRole('button', { name: 'Se connecter' }).click()
  await expect(d.p.getByRole('navigation')).toBeVisible()
  await d.p.goto('./#/profil')
  await expect(d.p.getByLabel('Poids du jour')).toHaveValue('80')
  await expect(d.p.getByLabel(/Poids visé/)).toHaveValue('76')
  await d.p.reload()
  await expect(d.p.getByLabel('Poids du jour')).toHaveValue('80')
  await d.c.close()
})

test('première ouverture sans compte : on passe, et l’accueil ne revient pas', async ({ browser }) => {
  const { c, p } = await neuf(browser, fauxServeur())
  await p.goto('./')
  await p.getByRole('button', { name: 'Continuer sans compte' }).click()
  await p.getByRole('button', { name: 'Remplir plus tard' }).click()
  await p.getByRole('button', { name: 'C’est parti' }).click()
  await expect(p.getByRole('navigation')).toBeVisible()
  await p.reload()
  await expect(p.getByRole('navigation')).toBeVisible()
  await c.close()
})

test('mot de passe oublié, puis provisoire à changer avant d’entrer', async ({ browser }) => {
  const s = fauxServeur()
  s.etat.comptes.set('alex@exemple.fr', 'PROV-ISOI-RE23')
  s.etat.fiche.provisoire_le = '2026-01-01T00:00:00Z'
  const { c, p } = await neuf(browser, s)
  await p.goto('./')
  await p.getByRole('button', { name: 'Se connecter' }).click()
  await p.getByLabel('E-mail').fill('alex@exemple.fr')
  await p.getByRole('button', { name: 'Mot de passe oublié' }).click()
  await p.getByRole('button', { name: 'Envoyer la demande' }).click()
  await expect(p.getByText('Demande envoyée')).toBeVisible()
  expect(s.etat.demandes).toEqual(['alex@exemple.fr'])
  await p.getByRole('button', { name: 'Retour à la connexion' }).click()
  await p.getByLabel('E-mail').fill('alex@exemple.fr')
  await p.getByLabel('Mot de passe', { exact: true }).fill('PROV-ISOI-RE23')
  await p.getByRole('button', { name: 'Se connecter' }).click()
  await expect(p.getByRole('heading', { name: 'Choisis ton mot de passe' })).toBeVisible()
  await p.getByLabel('Nouveau mot de passe').fill('un-vrai-mot-de-passe')
  await p.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(p.getByRole('navigation')).toBeVisible()
  expect(s.etat.comptes.get('alex@exemple.fr')).toBe('un-vrai-mot-de-passe')
  await c.close()
})

test('compte depuis les réglages : tenir sans réseau, changer sa fiche, sortir sans rien perdre', async ({ page }) => {
  const s = fauxServeur()
  await s.brancher(page.context())
  await noterPoids(page, '80')
  await page.goto('./#/moi')
  await page.getByRole('link', { name: /Mon compte/ }).click()
  await page.getByRole('radio', { name: 'Créer un compte' }).click()
  await remplirInscription(page)
  await page.getByRole('button', { name: 'Créer mon compte' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'À jour' })).toBeVisible()
  expect([...s.docs.keys()].some((k) => k.startsWith('mesures/poids:'))).toBe(true)

  // Sans réseau, on note quand même ; ça part au retour.
  s.etat.panne = true
  await noterPoids(page, '79,5')
  await page.goto('./#/moi/compte')
  await page.getByRole('button', { name: 'Synchroniser maintenant' }).click()
  await expect(page.getByRole('alert')).toContainText('Rien n’est perdu')
  await expect(page.getByText(/à envoyer, dès que le réseau revient/)).toBeVisible()
  s.etat.panne = false
  await page.getByRole('button', { name: 'Synchroniser maintenant' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'À jour' })).toBeVisible()

  await page.getByRole('button', { name: /Mes informations/ }).click()
  await expect(page.getByLabel('Prénom')).toHaveValue('Alex')
  await page.getByLabel('Nom', { exact: true }).fill('Modifié')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('button', { name: /Alex Modifié/ })).toBeVisible()
  expect(s.etat.fiche.nom).toBe('Modifié')

  await page.getByRole('button', { name: /^Me déconnecter/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Me déconnecter' }).click()
  await expect(page.getByLabel('E-mail')).toHaveValue('alex@exemple.fr')
  await page.goto('./#/profil')
  await expect(page.getByLabel('Poids du jour')).toHaveValue('79,5')
})

test('trop d’essais : l’appli dit combien de temps attendre', async ({ page }) => {
  const s = fauxServeur()
  s.etat.maxi = 1
  await s.brancher(page.context())
  await page.goto('./#/moi/compte')
  await page.getByLabel('E-mail').fill('alex@exemple.fr')
  await page.getByLabel('Mot de passe', { exact: true }).fill('pas-le-bon')
  const entrer = page.locator('form').getByRole('button', { name: 'Se connecter' })
  await entrer.click()
  await expect(page.getByRole('alert')).toContainText('incorrect')
  await entrer.click()
  await expect(page.getByRole('alert')).toContainText('Réessaie dans 5 minutes')
})
