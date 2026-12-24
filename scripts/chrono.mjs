// Chronomètre des ouvertures 3D, processeur ralenti 4 fois. À comparer avant et après, sur la même machine.
// Usage : npm run chrono [-- profil]   (l'aperçu doit tourner sur le port 4173)

import { chromium } from '@playwright/test'
const U = process.env.URL_FONTE ?? 'http://localhost:4173/basic-app/', profil = process.argv[2]
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: process.env.CALME ? 'reduce' : 'no-preference' })
await c.addInitScript(() => localStorage.setItem('fonte-accueil', 'vu'))
const p = await c.newPage()
const t0 = Date.now()
await p.goto(U); await p.getByRole('navigation').waitFor(); console.log('ouverture à froid', Date.now() - t0)
await p.waitForTimeout(2500)
const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
const chrono = async (nom, agir, attendre) => { const t = Date.now(); if (profil) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.start') } await agir(); await attendre(); console.log(nom.padEnd(38), Date.now() - t, 'ms')
  if (profil) { const { profile } = await cdp.send('Profiler.stop'); const s = new Map(), dt = profile.timeDeltas; const id = new Map(profile.nodes.map((n) => [n.id, n])); profile.samples.forEach((k, i) => { const n = id.get(k).callFrame, q = `${n.functionName || '?'} ${n.url.split('/').pop()}:${n.lineNumber}:${n.columnNumber}`; s.set(q, (s.get(q) ?? 0) + dt[i] / 1000) }); console.log([...s].sort((x, y) => y[1] - x[1]).slice(0, 14).map(([q, v]) => `     ${v.toFixed(0)} ${q}`).join('\n')) } }
const occ = (q) => () => p.locator(`[data-occupant=${q}]`).waitFor({ timeout: 60000 })
const ouvrir = async (id) => { await p.goto(`${U}#/machines/${id}`); await p.getByRole('button', { name: /en 3D/ }).waitFor(); await p.waitForTimeout(Number(process.env.LIRE ?? 1200)) }
await ouvrir('presse-cuisses')
await chrono('écorché, première fois', () => p.getByRole('button', { name: /en 3D/ }).click(), occ('ecorche'))
await p.waitForTimeout(Number(process.env.POSE ?? 0)); await chrono('vers Livio', () => p.getByRole('radio', { name: 'Livio' }).or(p.getByRole('button', { name: 'Livio' })).first().click(), occ('livio'))
await p.waitForTimeout(Number(process.env.POSE ?? 0)); await chrono('vers Rato', () => p.getByRole('radio', { name: 'Rato' }).or(p.getByRole('button', { name: 'Rato' })).first().click(), occ('rato'))
await p.waitForTimeout(Number(process.env.POSE ?? 0)); await chrono('retour Livio', () => p.getByRole('radio', { name: 'Livio' }).or(p.getByRole('button', { name: 'Livio' })).first().click(), occ('livio'))
await ouvrir('hack-squat')
await chrono('autre machine, Livio', () => p.getByRole('button', { name: /en 3D/ }).click(), occ('livio'))
await ouvrir('presse-cuisses')
await chrono('première machine, Livio', () => p.getByRole('button', { name: /en 3D/ }).click(), occ('livio'))
await p.goto(`${U}#/mascotte/tenue`)
await chrono('garde-robe', async () => {}, () => p.locator('[data-pret=true]').first().waitFor({ timeout: 60000 }))
// Changer d'habits : une tenue jamais mise, puis la même une seconde fois. `data-tenue` change quand elle est portée.
const mettre = (nom) => [() => p.evaluate(() => { window.avant = document.querySelector('[data-pret]').dataset.tenue }).then(() => p.locator('section').getByRole('button', { name: nom }).first().click()), () => p.waitForFunction(() => document.querySelector('[data-pret]').dataset.tenue !== window.avant, null, { timeout: 60000 })]
await chrono('tenue Patron, première fois', ...mettre('Patron'))
await chrono('tenue Motard, première fois', ...mettre('Motard'))
await chrono('retour à Patron', ...mettre('Patron'))
await b.close()
