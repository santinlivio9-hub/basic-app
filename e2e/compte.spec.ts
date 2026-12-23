import { expect, test, type BrowserContext, type Page } from '@playwright/test'

/** Faux serveur partagé entre deux téléphones : aucun test ne touche la vraie base. */
function fauxServeur() {
  const docs = new Map<string, Record<string, unknown> & { modifie_le: number; version: number }>()
  const etat = { version: 0, panne: false, essais: 0, maxi: 99, comptes: new Map<string, string>(), invitations: new Set(['ABCD-EFGH-JKMN']) }
  const brancher = (c: BrowserContext) => c.route('https://*.supabase.co/**', async (r) => {
    const q = r.request(), u = new URL(q.url())
    const entetes = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }
    const rendre = (json: unknown, status = 200) => r.fulfill({ status, json, headers: entetes })
    if (etat.panne) return r.abort('internetdisconnected')
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 200, headers: entetes })
    const b = q.postDataJSON() as Record<string, unknown> | null
    if (u.pathname === '/functions/v1/compte') {
      if (b!.action === 'creer') {
        if (!etat.invitations.delete(String(b!.code))) return rendre({ erreur: 'invitation' }, 403)
        etat.comptes.set(String(b!.email), String(b!.motdepasse))
        return rendre({ recuperation: 'AAAA-BBBB-CCCC-DDDD-EEEE' })
      }
      if (b!.action === 'connexion') {
        if (++etat.essais > etat.maxi) return rendre({ erreur: 'patience', attente: 300 }, 429)
        if (etat.comptes.get(String(b!.email)) !== b!.motdepasse) return rendre({ erreur: 'identifiants' }, 400)
        return rendre({ access_token: 'a', refresh_token: 'r', expires_in: 3600, user: { id: 'u1', email: 'alex@exemple.fr' } })
      }
      if (b!.action === 'inviter') return rendre({ code: 'QRST-UVWX-YZ23' })
      return rendre({ fait: true })
    }
    if (u.pathname === '/auth/v1/token') {
      if (u.searchParams.get('grant_type') === 'password') return rendre({ error_code: 'invalid_credentials' }, 400)
      return rendre({ access_token: 'a', refresh_token: 'r', expires_in: 3600, user: { id: 'u1', email: 'alex@exemple.fr' } })
    }
    if (u.pathname === '/rest/v1/membres') return rendre([{ hote: true }])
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

test('créer un compte sur invitation, retrouver son carnet sur un autre téléphone, et tenir sans réseau', async ({ page, browser }) => {
  const s = fauxServeur()
  await s.brancher(page.context())
  await noterPoids(page, '80')
  await page.goto('./#/moi/compte?invitation=ABCD-EFGH-JKMN')
  await expect(page.getByLabel('Code d’invitation')).toHaveValue('ABCD-EFGH-JKMN')
  await page.getByLabel('E-mail').fill('Alex@exemple.fr ')
  await page.getByLabel('Mot de passe').fill('un-mot-de-passe')
  await page.getByRole('button', { name: 'Créer mon compte' }).click()
  await expect(page.getByText('AAAA-BBBB-CCCC-DDDD-EEEE')).toBeVisible()
  await page.getByRole('button', { name: 'Je l’ai noté' }).click()
  await expect(page.getByText('alex@exemple.fr')).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'À jour' })).toBeVisible()
  expect([...s.docs.keys()].some((k) => k.startsWith('mesures/poids:'))).toBe(true)

  // Le second téléphone retrouve le poids.
  const c2 = await browser.newContext({ baseURL: 'http://localhost:4173/', viewport: { width: 390, height: 844 }, locale: 'fr-FR' })
  await s.brancher(c2)
  const p2 = await c2.newPage()
  await p2.goto('./#/moi/compte')
  await p2.getByLabel('E-mail').fill('alex@exemple.fr')
  await p2.getByLabel('Mot de passe').fill('pas-le-bon')
  await p2.locator('form').getByRole('button', { name: 'Se connecter' }).click()
  await expect(p2.getByRole('alert')).toContainText('incorrect')
  await p2.getByLabel('Mot de passe').fill('un-mot-de-passe')
  await p2.locator('form').getByRole('button', { name: 'Se connecter' }).click()
  await expect(p2.getByRole('status').filter({ hasText: 'À jour' })).toBeVisible()
  await p2.goto('./#/profil')
  await expect(p2.getByLabel('Poids du jour')).toHaveValue('80')

  // Sans réseau, on note quand même ; ça part au retour.
  s.etat.panne = true
  await noterPoids(p2, '79,5')
  await p2.goto('./#/moi/compte')
  await p2.getByRole('button', { name: 'Synchroniser maintenant' }).click()
  await expect(p2.getByRole('alert')).toContainText('Rien n’est perdu')
  await expect(p2.getByText(/à envoyer, dès que le réseau revient/)).toBeVisible()
  s.etat.panne = false
  await p2.getByRole('button', { name: 'Synchroniser maintenant' }).click()
  await expect(p2.getByRole('status').filter({ hasText: 'À jour' })).toBeVisible()
  await c2.close()
  await page.getByRole('button', { name: 'Synchroniser maintenant' }).click()
  await page.goto('./#/profil')
  await expect(page.getByLabel('Poids du jour')).toHaveValue('79,5')
})

test('inviter, se déconnecter sans rien perdre, et mauvais code refusé', async ({ page }) => {
  const s = fauxServeur()
  await s.brancher(page.context())
  await noterPoids(page, '80')
  await page.goto('./#/moi')
  await page.getByRole('link', { name: /Mon compte/ }).click()
  await page.getByRole('radio', { name: 'Créer un compte' }).click()
  await page.getByLabel('E-mail').fill('alex@exemple.fr')
  await page.getByLabel('Mot de passe').fill('un-mot-de-passe')
  await page.getByLabel('Code d’invitation').fill('FAUX')
  await page.getByRole('button', { name: 'Créer mon compte' }).click()
  await expect(page.getByRole('alert')).toContainText('code d’invitation')
  await page.getByLabel('Code d’invitation').fill('ABCD-EFGH-JKMN')
  await page.getByRole('button', { name: 'Créer mon compte' }).click()
  await page.getByRole('button', { name: 'Je l’ai noté' }).click()
  await page.getByRole('button', { name: 'Créer une invitation' }).click()
  await expect(page.getByText('QRST-UVWX-YZ23')).toBeVisible()
  await page.getByRole('button', { name: /^Me déconnecter/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Me déconnecter' }).click()
  await expect(page.getByLabel('E-mail')).toHaveValue('alex@exemple.fr')
  await page.goto('./#/profil')
  await expect(page.getByLabel('Poids du jour')).toHaveValue('80')
})

test('trop d’essais : l’appli dit combien de temps attendre', async ({ page }) => {
  const s = fauxServeur()
  s.etat.maxi = 1
  await s.brancher(page.context())
  await page.goto('./#/moi/compte')
  await page.getByLabel('E-mail').fill('alex@exemple.fr')
  await page.getByLabel('Mot de passe').fill('pas-le-bon')
  const entrer = page.locator('form').getByRole('button', { name: 'Se connecter' })
  await entrer.click()
  await expect(page.getByRole('alert')).toContainText('incorrect')
  await entrer.click()
  await expect(page.getByRole('alert')).toContainText('Réessaie dans 5 minutes')
})
