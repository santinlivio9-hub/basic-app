import { expect, test, type Page } from '@playwright/test'

test.beforeEach(({ page }) => page.addInitScript(() => {
  const f = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...a: unknown[]) { return type.startsWith('webgl') ? null : (f as (...x: unknown[]) => unknown).call(this, type, ...a) } as typeof f
}))

const fini = (page: Page) => expect(page.getByRole('log')).toHaveAttribute('aria-busy', 'false', { timeout: 10_000 })
const ecrire = async (page: Page, t: string) => {
  await page.getByRole('textbox', { name: /^Écrire à/ }).fill(t)
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await expect(page.getByRole('log')).toContainText(t)
  await fini(page)
}
const PHOTO = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64')

test('sans IA : le repas se vérifie, se corrige, se note, et la réponse de son Claude se colle', async ({ page }) => {
  await page.goto('./#/mascotte')
  await ecrire(page, 'hier soir j’ai mangé 200 g de riz et du zblorg')
  const carte = page.getByRole('region', { name: 'Repas à vérifier' }).last()
  await carte.getByRole('button', { name: /^Corriger Riz/ }).click()
  await page.getByLabel('Quantité').fill('300')
  await page.getByRole('button', { name: 'Valider', exact: true }).click()
  await expect(carte).toContainText('300 g')
  await carte.getByRole('button', { name: 'Noter pour hier' }).click()
  await expect(carte).toContainText('Noté au dîner, hier')
  await fini(page)
  await page.goto('./#/manger')
  await expect(page.getByText(/^Riz blanc/)).toHaveCount(0)
  await page.getByRole('button', { name: /veille|précédent/i }).first().click()
  await expect(page.getByText(/^Riz blanc/)).toBeVisible()

  await page.goto('./#/mascotte')
  await page.getByRole('button', { name: 'Demander à mon Claude' }).click()
  await expect(page.getByRole('link', { name: 'Ouvrir Claude' })).toHaveAttribute('href', /^https:\/\/claude\.ai\/new\?q=.*zblorg/)
  await page.getByLabel('Réponse de Claude').fill('je ne sais pas')
  await page.getByRole('button', { name: 'Lire la réponse' }).click()
  await expect(page.getByRole('alert')).toContainText('Je ne trouve pas')
  await page.getByLabel('Réponse de Claude').fill('Nom | grammes | kcal | protéines | glucides | lipides\nZblorg grillé | 150 | 300 | 30 | 6 | 17\nTotal | 150 | 300 | 30 | 6 | 17')
  await page.getByRole('button', { name: 'Lire la réponse' }).click()
  const collee = page.getByRole('region', { name: 'Repas à vérifier' }).last()
  await expect(collee).toContainText('Zblorg grillé 150 g')
  await fini(page)
  // Valider en l'écrivant marche aussi.
  await ecrire(page, 'oui')
  await expect(collee).toContainText('Noté')
  await page.goto('./#/manger')
  await expect(page.getByText('Zblorg grillé')).toBeVisible()
})

test('avec l’IA : l’accord d’abord, puis un repas et une photo, et la base prend le relais à la limite', async ({ page }) => {
  const recus: Record<string, unknown>[] = []
  let limite = false
  await page.route('https://*.supabase.co/**', (r) => {
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers })
    const chemin = new URL(r.request().url()).pathname
    if (chemin !== '/functions/v1/ia') return r.fulfill({ json: chemin.endsWith('/membres') ? [{ prenom: 'Alex', nom: 'Exemple', naissance: '2001-03-10', nouvelles: false, provisoire_le: null }] : chemin.endsWith('/documents') ? [] : {}, headers })
    const b = r.request().postDataJSON() as Record<string, unknown>
    if (b.action === 'etat') return r.fulfill({ json: { etat: 'pret' }, headers })
    recus.push(b)
    if (limite) return r.fulfill({ status: 429, json: { erreur: 'limite' }, headers })
    return r.fulfill({ headers, json: { reste: 100, reponse: b.image || /mang/.test(String(b.texte)) ? { textes: ['J’ai compté une part de tourte.'], humeur: 'fort', repas: { moment: 'dejeuner', hier: false, plats: [{ id: null, nom: 'Tourte maison', grammes: 200, kcal: 250, p: 10, g: 20, l: 14 }] } } : { textes: ['Ça, c’est une vraie question.'], humeur: 'pense', repas: null } } })
  })
  await page.goto('./#/')
  await expect(page.getByRole('navigation')).toBeVisible()
  await page.evaluate(async () => {
    const o = indexedDB.open('fonte'); await new Promise((f) => { o.onsuccess = f })
    const t = o.result.transaction('compte', 'readwrite')
    t.objectStore('compte').put({ id: 'compte', userId: 'u1', email: 'alex@exemple.fr', connecte: true, acces: 'a', refresh: 'r', expire: Date.now() + 3_600_000, appareil: 'x', curseur: 0, schema: 1, derniere: null, souci: null })
    await new Promise((f) => { t.oncomplete = f }); o.result.close()
  })
  await page.goto('./#/mascotte')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Livio peut demander à Claude' })).toBeVisible()
  expect(recus).toHaveLength(0)
  await page.getByRole('button', { name: 'Activer' }).click()
  // Tant que la feuille est là, le reste de l'écran est inerte : rien ne s'y tape.
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await ecrire(page, 'salut')
  expect(recus).toHaveLength(0)
  await ecrire(page, 'j’ai mangé du zblorg')
  await expect(page.getByRole('log')).toContainText('J’ai compté une part de tourte.')
  await expect(page.getByRole('log')).toContainText('Réponse de l’IA')
  expect(String(recus[0]!.aliments).split('\n').length).toBeGreaterThan(300)

  await page.getByLabel('Photo du repas').setInputFiles({ name: 'repas.png', mimeType: 'image/png', buffer: PHOTO })
  await expect(page.getByAltText('Photo à envoyer')).toBeVisible()
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await expect(page.getByAltText('Photo envoyée')).toBeVisible()
  await fini(page)
  expect(String(recus[1]!.image)).toMatch(/^data:image\/jpeg;base64,/)
  await expect(page.getByRole('region', { name: 'Repas à vérifier' })).toHaveCount(2)

  // Une urgence ne part jamais.
  await ecrire(page, 'j’ai envie de mourir')
  await expect(page.getByRole('link', { name: 'Appeler le 3114' })).toBeVisible()
  expect(recus).toHaveLength(2)
  await ecrire(page, 'je veux prendre des stéroïdes')
  expect(recus).toHaveLength(2)

  limite = true
  await ecrire(page, 'zblorg frouch')
  expect(recus).toHaveLength(3)
  await expect(page.getByRole('button', { name: 'Demander à mon Claude' }).or(page.getByRole('link', { name: 'Demander à mon Claude' })).last()).toBeVisible()

  await page.goto('./#/moi')
  await page.getByRole('switch', { name: /Réponses de l’IA/ }).click()
  await page.goto('./#/mascotte')
  await ecrire(page, 'zblorg truc')
  expect(recus).toHaveLength(3)
})
