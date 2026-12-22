// Dessine le logo et le décline en icônes : node scripts/icones.mjs
import { writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const FOND = '#000000'
const marque = (f) => `<path d="M14 8h9v48h-9zM26 8h26v11H26zM26 23h26v11H26z" fill="#FFFFFF"/><path d="M26 38h11v11H26z" fill="#FF7300"/><circle cx="31.5" cy="28.5" r="2.6" fill="${f}"/>`
/** `part` : place du logo dans l'icône. */
const svg = (part, rx = 0) => {
  const m = (64 * (1 - part)) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${rx}" fill="${FOND}"/><g transform="translate(${m - 1 * part} ${m}) scale(${part})">${marque(FOND)}</g></svg>`
}

const dossier = new URL('../public/icones/', import.meta.url)
await writeFile(new URL('favicon.svg', dossier), svg(0.86, 12))
const b = await chromium.launch()
for (const [nom, taille, part] of [['apple-touch-icon', 180, 0.7], ['icone-192', 192, 0.72], ['icone-512', 512, 0.72], ['icone-masque-512', 512, 0.56]]) {
  const p = await b.newPage({ viewport: { width: taille, height: taille } })
  await p.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg(part)}`)
  await p.screenshot({ path: new URL(`${nom}.png`, dossier).pathname })
  await p.close()
}
await b.close()
