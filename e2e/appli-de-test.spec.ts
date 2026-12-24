import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { expect, test } from '@playwright/test'

// Le vrai montage du site : l'appli à la racine, l'appli de test sous admin/test/, dans le même navigateur.
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json' }
let serveur: Server, dossier = '', appli = '', suffixe = ''
test.beforeAll(async () => {
  dossier = mkdtempSync(join(tmpdir(), 'rato-e2e-'))
  execFileSync('npx', ['vite', 'build', '--outDir', dossier, '--emptyOutDir', '--logLevel', 'error'], { env: { ...process.env, ESSAI: '1', BASE_PATH: '/admin/test/' } })
  serveur = createServer((q, r) => {
    const f = new URL(q.url!, 'http://x').pathname.replace(/\/$/, '/index.html'), essai = f.startsWith('/admin/test/')
    readFile(essai ? join(dossier, f.slice(11)) : join('dist', f)).then((b) => { r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }); r.end(f === '/admin/test/sw.js' ? b + suffixe : b) }, () => { r.writeHead(404); r.end() })
  })
  await new Promise<void>((ok) => { serveur.listen(0, ok) })
  appli = `http://localhost:${(serveur.address() as { port: number }).port}/`
})
test.afterAll(() => { serveur.closeAllConnections(); serveur.close(); rmSync(dossier, { recursive: true, force: true }) })

test('l’appli de test vit à côté de l’appli sans rien lui changer', async ({ page, context }) => {
  test.slow()
  const essai = `${appli}admin/test/`, envois: string[] = []
  await context.addInitScript(() => { localStorage.setItem('fonte-accueil', 'vu') })
  await context.route(/supabase\.co/, (r) => { envois.push(r.request().url()); return r.abort() })
  const sw = () => page.evaluate(async () => (await navigator.serviceWorker.ready).scope)

  // L'appli est installée ; le lien de test n'ouvre pas l'appli à sa place.
  await page.goto(appli)
  expect(await sw()).toBe(appli)
  await page.goto(essai)
  await expect(page).toHaveTitle('Test · Rato Track')
  await expect(page.getByText(/ · test$/)).toBeVisible()
  expect(await sw()).toBe(essai)
  await page.goto(`${essai}#/moi`)
  await expect(page.getByText(/^Version de test du /)).toBeVisible()

  // Chacune sa base.
  await page.evaluate(() => new Promise<void>((ok) => { const o = indexedDB.open('fonte-essai'); o.onsuccess = () => { const t = o.result.transaction('profil', 'readwrite'); t.objectStore('profil').put({ id: 'profil', prenom: 'Alex' }); t.oncomplete = () => { o.result.close(); ok() } } }))
  await page.goto(essai)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Salut Alex' })).toBeVisible()
  await page.goto(appli)
  await expect(page.getByRole('heading', { name: 'Aujourd’hui' })).toBeVisible()

  // Aucun compte ne se crée depuis l'appli de test : l'appel ne part même pas.
  await page.goto(`${essai}#/moi/compte`)
  await page.getByRole('button', { name: 'Mot de passe oublié' }).click()
  await page.getByLabel('E-mail').last().fill('alex@exemple.fr')
  await page.getByRole('button', { name: /Envoyer|Demander|Prévenir/ }).first().click()
  await expect(page.getByText('Appli de test : elle ne change rien en ligne')).toBeVisible()
  expect(envois).toEqual([])

  // Un nouveau test se propose dans l'appli de test, jamais dans l'appli.
  // Elle reste ouverte pendant ce temps : fermée, le navigateur poserait la nouvelle version tout seul, sans rien à proposer.
  await page.goto(`${essai}#/moi`)
  suffixe = '\n// nouvelle version'
  const autre = await context.newPage()
  await autre.goto(`${appli}#/moi`)
  await autre.getByRole('button', { name: 'Vérifier les mises à jour' }).click()
  await expect(autre.getByText('Tu as la dernière version')).toBeVisible()
  await expect(autre.getByRole('button', { name: 'Mettre à jour' })).toHaveCount(0)
  await autre.close()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Mettre à jour' }).first()).toBeVisible()

  // Les deux s'ouvrent sans réseau.
  await context.setOffline(true)
  await page.goto(essai)
  await expect(page.getByRole('heading', { name: 'Salut Alex' })).toBeVisible()
  await page.goto(appli)
  await expect(page).toHaveTitle('Rato Track')
})
