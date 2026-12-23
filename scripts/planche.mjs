// Planche d'images pour contrôler à l'œil les mascottes et les machines.
// Usage : npm run planche -- sortie.jpg demandes.json [colonnes] [largeur] [hauteur]
// Une demande avec `id` montre la machine : { id, perso: 'livio' | 'rato' | 'non', t: 0 à 1, vue: 'face' | 'profil' | 'trois-quarts', azimut, habits, effort, cible: [x, y, z], zoom, nom }.
// `zoom` n'agit qu'avec `cible` (2,5 = gros plan). Sans `id`, la mascotte est seule : { perso, habits, azimut, plan: 'pied' | 'buste' | 'tete', pose, nom }.
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { ouvrirAtelier } from './atelier/ouvrir.mjs'

const [sortie, fichier, colonnes = 4, largeur = 380, hauteur = 400] = process.argv.slice(2)
if (!fichier) { console.error('Usage : npm run planche -- sortie.jpg demandes.json [colonnes] [largeur] [hauteur]'); process.exit(1) }
const c = Number(colonnes), l = Number(largeur), h = Number(hauteur), demandes = JSON.parse(readFileSync(fichier, 'utf8')), images = []

/** Deux ateliers en parallèle : au-delà, le rendu sans carte graphique ralentit tout. */
let n = 0
await Promise.all(Array.from({ length: Math.min(2, demandes.length) }, async () => {
  const ateliers = {}
  for (let i = n++; i < demandes.length; i = n++) {
    const { nom: _nom, ...q } = demandes[i], page = q.id ? 'index' : 'mascottes'
    ateliers[page] ??= await ouvrirAtelier(page)
    const base = q.id ? { vue: 'trois-quarts', t: 0, sombre: true, fond: '#1b1b1f', perso: 'livio' } : { plan: 'pied', fond: '#3a3d45', perso: 'livio' }
    images[i] = (await ateliers[page].rendre({ l, h, ...base, ...q, ...(q.perso === 'non' ? { perso: undefined } : {}) })).toString('base64')
  }
  for (const a of Object.values(ateliers)) await a.fermer()
}))

const legende = (q) => [q.nom, q.id, q.id && (q.vue ?? 'trois-quarts'), q.id && `t=${q.t ?? 0}`].filter(Boolean).join(' · ').replace(/</g, '&lt;')
const nav = await chromium.launch(), page = await nav.newPage({ viewport: { width: c * l, height: Math.ceil(demandes.length / c) * h } })
await page.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${c},${l}px);font:12px sans-serif;color:#fff">${images.map((u, i) => `<div style="position:relative;height:${h}px"><img src="data:image/webp;base64,${u}"><span style="position:absolute;left:4px;top:2px">${legende(demandes[i])}</span></div>`).join('')}</body>`)
await page.waitForTimeout(300)
await page.screenshot({ path: sortie, type: 'jpeg', quality: 86 })
await nav.close()
console.log(`${demandes.length} images dans ${sortie}`)
