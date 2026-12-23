// Publie, attend l'action GitHub, puis lit la version sur le vrai site. Ne dit « EN LIGNE » que si le nouveau commit y est affiché.
// Usage : npm run mettre-en-ligne   (tout doit être commité ; ne rien modifier tant que « OK : git push origin HEAD:main » n'est pas affiché)
import { execFileSync, spawnSync } from 'node:child_process'
import { chromium } from '@playwright/test'

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim()
const attendre = (s) => new Promise((ok) => { setTimeout(ok, s * 1000) })
const arreter = (m) => { console.error(m); process.exit(1) }

if (git('status', '--porcelain')) arreter('Des fichiers ne sont pas commités : rien n’est publié.')
if (!process.argv.includes('--verifier') && spawnSync('npm', ['run', 'publier'], { stdio: 'inherit' }).status !== 0) process.exit(1)

const commit = git('rev-parse', 'HEAD'), court = commit.slice(0, 7)
const [proprietaire, depot] = git('remote', 'get-url', 'origin').replace(/\.git$/, '').split(/[/:]/).slice(-2)
const site = `https://${proprietaire}.github.io/${depot}/`

/** État de l'action pour ce commit, par `gh` s'il est là, sinon par l'API publique. */
async function action() {
  const chemin = `repos/${proprietaire}/${depot}/actions/runs?head_sha=${commit}&per_page=5`
  const gh = spawnSync('gh', ['api', chemin], { encoding: 'utf8' })
  const r = gh.status === 0 ? JSON.parse(gh.stdout) : await fetch(`https://api.github.com/${chemin}`).then((x) => (x.ok ? x.json() : null)).catch(() => null)
  return r?.workflow_runs?.[0]
}
let a
for (let i = 0; i < 90; i++) { a = await action(); if (a?.status === 'completed') break; await attendre(8) }
if (a?.conclusion !== 'success') arreter(`ACTION : ${a?.conclusion ?? 'pas de réponse'} ${a?.html_url ?? ''}`)
console.log('ACTION : verte')

const nav = await chromium.launch()
let version = ''
for (let i = 0; i < 10 && !version.includes(court); i++) {
  if (i) await attendre(10)
  const page = await nav.newPage({ timezoneId: 'Europe/Paris', locale: 'fr-FR' })
  await page.addInitScript(() => localStorage.setItem('fonte-accueil', 'vu'))
  version = await page.goto(`${site}#/moi`, { timeout: 40_000 }).then(() => page.getByText(/^Version du/).innerText({ timeout: 20_000 })).catch(() => '')
  await page.close()
}
await nav.close()
if (!version.includes(court)) arreter(`PAS EN LIGNE : le site affiche « ${version || 'rien'} », attendu ${court}.`)
console.log(`EN LIGNE : ${version}\nAppli : ${site}\nAdmin : ${site}admin/`)
