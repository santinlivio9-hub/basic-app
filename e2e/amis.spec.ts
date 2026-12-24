import { expect, test, type Page } from '@playwright/test'
import { codeDe, creerDemo } from '../src/amis/demo.ts'

/** Un compte ouvert et le faux serveur des amis : personnes inventées, aucun appel vers la vraie base. */
async function brancher(page: Page) {
  const demo = creerDemo(), appels: { quoi: string; donnees: Record<string, unknown> }[] = [], etat = { panne: false }
  await page.route('https://*.supabase.co/**', (r) => {
    const q = r.request(), headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, chemin = new URL(q.url()).pathname
    const rendre = (json: unknown) => r.fulfill({ status: 200, json, headers })
    if (etat.panne) return r.abort('internetdisconnected')
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 200, headers })
    if (chemin === '/functions/v1/compte') return rendre({ access_token: 'a', refresh_token: 'r', expires_in: 3600, user: { id: 'u1', email: 'alex@exemple.fr' } })
    if (chemin === '/rest/v1/membres') return rendre([{ prenom: 'Alex', nom: 'Exemple', naissance: '2001-03-10', nouvelles: false, provisoire_le: null }])
    if (chemin === '/rest/v1/documents') return rendre([])
    if (chemin === '/rest/v1/rpc/pousser') return rendre((q.postDataJSON() as { docs: unknown[] }).docs.length)
    if (chemin === '/rest/v1/rpc/amis') { const b = q.postDataJSON() as (typeof appels)[number]; appels.push(b); return rendre(demo(b.quoi, b.donnees)) }
    return rendre({})
  })
  return { appels, etat, demo }
}
async function connecter(page: Page) {
  await page.goto('./#/moi/compte')
  await page.getByLabel('E-mail').fill('alex@exemple.fr')
  await page.getByLabel('Mot de passe', { exact: true }).fill('un-mot-de-passe')
  await page.getByRole('button', { name: 'Se connecter' }).last().click()
  await expect(page.getByText('Connecté', { exact: true })).toBeVisible()
}
async function activer(page: Page) {
  await page.goto('./#/amis')
  await page.getByRole('button', { name: 'Activer les amis' }).click()
  await expect(page.getByRole('heading', { name: 'Une demande' })).toBeVisible()
}

test('sans compte : la page dit pourquoi il en faut un, et le code reçu attend', async ({ page }) => {
  await page.goto(`./#/amis?code=${codeDe('d-lou')}`)
  await expect(page.getByRole('heading', { name: 'Un ami t’invite' })).toBeVisible()
  expect(page.url()).not.toContain('code=')
  await brancher(page)
  await connecter(page)
  await page.goto('./#/amis')
  await expect(page.getByText('Un ami t’attend.')).toBeVisible()
  await page.getByRole('button', { name: 'Activer les amis' }).click()
  // Une fois activé, le code reçu est déjà rempli.
  await expect(page.getByLabel('Le code ou le lien de ton ami')).toHaveValue(`${codeDe('d-lou').slice(0, 4)} ${codeDe('d-lou').slice(4)}`)
  await page.getByRole('button', { name: 'Trouver mon ami' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Ajouter' }).click()
  await expect(page.getByText('Demande envoyée à Lou')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('activer, accepter, ajouter, dire bravo, commenter, puis relire sans réseau', async ({ page }) => {
  const s = await brancher(page)
  await connecter(page)
  await page.goto('./#/')
  await expect(page.getByRole('heading', { name: 'Ajoute tes potes' })).toBeVisible({ timeout: 10_000 })
  await page.getByRole('button', { name: 'Activer les amis' }).click()
  await expect(page.getByText(/ton poids, tes mensurations, tes repas/)).toBeVisible()
  await expect(page.getByLabel('Prénom ou pseudo')).toHaveValue('Alex')
  await page.getByRole('button', { name: 'Activer les amis' }).click()
  await page.getByRole('button', { name: 'Accepter Inès' }).click()
  await expect(page.getByText('Inès et toi êtes amis')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Une demande' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Ajouter Malo' }).click()
  await expect(page.getByText('Demande envoyée à Malo')).toBeVisible()

  const carte = page.getByRole('article').first()
  await carte.getByRole('button', { name: /^Bravo/ }).click()
  await expect(carte.getByRole('button', { name: /^Bravo/ })).toHaveAttribute('aria-pressed', 'true')
  await carte.getByRole('button', { name: /^Commenter/ }).click()
  await page.getByLabel('Ton commentaire').fill('Belle séance')
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await expect(page.getByText('Belle séance')).toBeVisible()
  await expect(page.getByText('avez dit bravo').or(page.getByText('Tu as dit bravo'))).toBeVisible()
  await page.getByRole('button', { name: 'Options du commentaire de toi' }).click()
  await page.getByRole('button', { name: 'Supprimer' }).click()
  await expect(page.getByText('Belle séance')).toHaveCount(0)

  await page.goto('./#/amis')
  await page.getByRole('radio', { name: '3 amis' }).click()
  await page.getByRole('link', { name: /^Sam/ }).click()
  await expect(page.getByRole('heading', { name: 'Sam', level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Ses meilleures charges' })).toBeVisible()

  // Sans réseau : ce qui a été vu reste lisible, et l'écran le dit.
  s.etat.panne = true
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Ses meilleures charges' })).toBeVisible()
  await expect(page.getByText('voici ce que j’avais gardé')).toBeVisible()
  // Rien de privé n'est jamais parti par cette porte.
  expect(JSON.stringify(s.appels)).not.toMatch(/poids|kcal|naissance|Exemple/)
})

test('réglages : photo, visibilité, bloquer, quitter', async ({ page }) => {
  const s = await brancher(page)
  await connecter(page)
  await activer(page)
  await page.getByRole('button', { name: 'Réglages des amis' }).click()
  const image = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 900; c.height = 600; c.getContext('2d')!.fillRect(0, 0, 900, 600); return c.toDataURL('image/png').split(',')[1]! })
  await page.getByLabel('Choisir ma photo').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from(image, 'base64') })
  await expect(page.getByText('Photo changée. Seuls tes amis la voient.')).toBeVisible()
  expect(String(s.appels.find((a) => a.quoi === 'photo')!.donnees.photo)).toMatch(/^data:image\/jpeg;base64,/)
  await page.getByRole('button', { name: 'Remettre ma mascotte' }).click()
  await expect(page.getByRole('button', { name: 'Mettre ma photo' })).toBeVisible()
  await page.getByText('Personne', { exact: true }).click()
  await expect(page.getByText('Tu n’apparais nulle part.')).toBeVisible()
  await expect.poll(() => s.appels.filter((a) => a.quoi === 'regler').at(-1)?.donnees).toEqual({ visible: 'personne' })

  await page.goto('./#/amis/d-nora')
  await page.getByRole('button', { name: 'Options' }).click()
  await page.getByRole('button', { name: 'Bloquer' }).click()
  await page.getByRole('dialog', { name: 'Bloquer Nora ?' }).getByRole('button', { name: 'Bloquer' }).click()
  await expect(page.getByText('Tu as bloqué Nora')).toBeVisible()
  await page.goto('./#/amis/reglages')
  await page.getByRole('button', { name: 'Débloquer Nora' }).click()
  await expect(page.getByRole('button', { name: 'Débloquer Nora' })).toHaveCount(0)
  await page.getByRole('button', { name: /Quitter les amis/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Quitter les amis' }).click()
  await expect(page.getByText('Tu as quitté les amis')).toBeVisible()
  await page.goto('./#/amis')
  await expect(page.getByRole('button', { name: 'Activer les amis' })).toBeVisible()
})
