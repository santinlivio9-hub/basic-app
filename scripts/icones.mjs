// Icônes de l'appli (tête de Rato) et de l'administration (tête de Livio) : npm run icones
// Celles de l'appli de test, avec un bandeau bleu « TEST », vont dans essai/icones/ : la construction les pose par-dessus.
// À relancer si le visage ou les cheveux d'origine des mascottes changent.
import { rm } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { ouvrirAtelier } from './atelier/ouvrir.mjs'

const a = await ouvrirAtelier('mascottes')
const tete = async (perso) => `data:image/webp;base64,${(await a.rendre({ perso, plan: 'buste', pose: 'repos', visage: 'content', l: 1200, h: 1200, qualite: 0.95 })).toString('base64')}`
const images = { rato: await tete('rato'), livio: await tete('livio') }
await a.fermer()

const police = 'font:800 13px Figtree,system-ui,sans-serif;letter-spacing:2.5px'
/** `x`, `y`, `l` : place du portrait, en centièmes de l'icône. */
const appli = ([x, y, l]) => `<svg viewBox="0 0 100 100"><defs><linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb238"/><stop offset=".5" stop-color="#ff7a14"/><stop offset="1" stop-color="#f0461c"/></linearGradient></defs><rect width="100" height="100" fill="url(#o)"/><image href="${images.rato}" x="${x}" y="${y}" width="${l}" height="${l}"/></svg>`
const admin = ([x, y, l]) => `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#f4efe9"/><image href="${images.livio}" x="${x}" y="${y}" width="${l}" height="${l}"/><rect y="80" width="100" height="20" fill="#1b0906"/><text x="51.2" y="94.5" text-anchor="middle" fill="#fff" style="${police}">ADMIN</text></svg>`

/** Le même dessin, avec un bandeau. `y` : plus haut sur l'icône qu'Android rogne. */
const essai = (dessin, y = 80) => dessin.replace(/<rect y="80".*?<\/text>/, '').replace('</svg>', `<rect y="${y}" width="100" height="${100 - y}" fill="#1667d9"/><text x="51.2" y="${y + 14.5}" text-anchor="middle" fill="#fff" style="${police}">TEST</text></svg>`)

const RATO = [-26, 2, 152], LIVIO = [-14, 0, 128]
const dossier = new URL('../public/icones/', import.meta.url)
const b = await chromium.launch()
const ICONES = [
  ['apple-touch-icon', 180, appli(RATO)], ['icone-192', 192, appli(RATO)], ['icone-512', 512, appli(RATO)], ['favicon', 64, appli(RATO), 1],
  // Android rogne jusqu'à 20 % sur les bords : la tête est plus petite.
  ['icone-masque-512', 512, appli([-8, 13, 116])],
  ['admin-180', 180, admin(LIVIO)], ['admin-512', 512, admin(LIVIO)], ['admin-favicon', 64, admin(LIVIO), 1],
]
for (const [nom, taille, dessin, arrondi] of ICONES) {
  for (const [ou, svg] of [[dossier, dessin], [new URL('../essai/icones/', import.meta.url), essai(dessin, nom.includes('masque') ? 68 : 80)]]) {
    const p = await b.newPage({ viewport: { width: taille, height: taille } })
    await p.setContent(`<style>html,body{margin:0;background:none}svg{display:block;width:100vw;height:100vh;${arrondi ? 'border-radius:22%' : ''}}</style>${svg}`)
    await p.waitForFunction(() => [...document.querySelectorAll('image')].every((i) => i.getBBox().width > 0))
    await p.waitForTimeout(150)
    await p.screenshot({ path: new URL(`${nom}.png`, ou).pathname, omitBackground: !!arrondi })
    await p.close()
  }
}
await b.close()
await rm(new URL('favicon.svg', dossier), { force: true })
