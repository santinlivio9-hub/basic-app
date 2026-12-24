// Outils communs à `mettre-en-test` et `mettre-en-ligne` : suivre l'action GitHub et lire la version sur le vrai site.
import { spawnSync } from 'node:child_process'
import { chromium } from '@playwright/test'
import { CHEMIN_ESSAI, git } from './assembler.mjs'

export const attendre = (s) => new Promise((ok) => { setTimeout(ok, s * 1000) })
export const arreter = (m) => { console.error(m); process.exit(1) }
export const [proprietaire, depot] = git('remote', 'get-url', 'origin').replace(/\.git$/, '').split(/[/:]/).slice(-2)
export const SITE = `https://${proprietaire}.github.io/${depot}/`, TEST = SITE + CHEMIN_ESSAI

export function api(chemin, ...options) {
  const r = spawnSync('gh', ['api', `repos/${proprietaire}/${depot}/${chemin}`, ...options], { encoding: 'utf8' })
  let x = null
  try { x = JSON.parse(r.stdout) } catch { /* réponse vide */ }
  return { ok: r.status === 0, x, erreur: r.stderr.trim() }
}

/** Attend l'action nommée `titre` (voir `run-name`), lancée après `depuis`. Donne sa conclusion. */
export async function suivreAction(titre, depuis) {
  for (let i = 0; i < 110; i++) {
    const a = api('actions/runs?per_page=15').x?.workflow_runs?.find((r) => r.display_title === titre && Date.parse(r.created_at) >= depuis - 60_000)
    if (a?.status === 'completed') return { conclusion: a.conclusion, url: a.html_url }
    await attendre(8)
  }
  return { conclusion: 'pas de réponse', url: '' }
}

/** Version affichée dans les réglages, lue dans un vrai navigateur. Réessaie tant que `attendu` n'y est pas : le cache de GitHub garde l'ancienne page quelques minutes. */
export async function lireVersion(url, attendu = '') {
  const nav = await chromium.launch()
  let version = ''
  for (let i = 0; i < (attendu ? 12 : 2) && (!version || !version.includes(attendu)); i++) {
    if (i) await attendre(10)
    const page = await nav.newPage({ timezoneId: 'Europe/Paris', locale: 'fr-FR' })
    await page.addInitScript(() => localStorage.setItem('fonte-accueil', 'vu'))
    version = await page.goto(`${url}#/moi`, { timeout: 40_000 }).then(() => page.getByText(/^Version (de test )?du/).innerText({ timeout: 20_000 })).catch(() => '')
    await page.close()
  }
  await nav.close()
  return version
}
