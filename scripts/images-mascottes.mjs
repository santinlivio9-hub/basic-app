// Rend public/mascottes/images : portraits des deux mascottes (une image par humeur) et planches de la garde-robe.
// Usage : npm run mascottes:images [-- filtre]. À relancer après toute modification de src/mascotte (un test le vérifie).
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { empreinteMascottes } from './atelier/empreinte.mjs'
import { ouvrirAtelier } from './atelier/ouvrir.mjs'

const dossier = 'public/mascottes/images'
mkdirSync(dossier, { recursive: true })
const filtre = process.argv[2]
if (!filtre) for (const f of readdirSync(dossier)) rmSync(`${dossier}/${f}`)
const ateliers = await Promise.all([0, 1, 2, 3].map(() => ouvrirAtelier('mascottes')))
const { humeurs, rayons } = await ateliers[0].modeles()
const reste = ['livio', 'rato'].flatMap((perso) => [
  ...rayons.map((rayon) => ({ nom: `garde-${perso}-${rayon}`, rayon, perso })),
  ...humeurs.map((humeur) => ({ nom: `${perso}-${humeur}`, humeur, perso })),
  { nom: `vitrine-${perso}`, vitrine: perso },
  { nom: `${perso}-tete`, perso, plan: 'tete', visage: 'content', l: 192, h: 192 },
  { nom: `${perso}-pied`, perso, plan: 'pied', pose: 'hanches', visage: 'content', l: 340, h: 540 },
]).filter((q) => !filtre || q.nom.includes(filtre))
// Les planches d'abord : ce sont les plus longues.
reste.sort((a, b) => Number(!!(b.rayon || b.vitrine)) - Number(!!(a.rayon || a.vitrine)))
await Promise.all(ateliers.map(async (a) => {
  for (let q = reste.shift(); q; q = reste.shift()) {
    const { nom, ...d } = q
    const image = await a.rendre(d)
    writeFileSync(`${dossier}/${nom}.webp`, image)
    console.log(`${nom} : ${(image.length / 1024).toFixed(0)} ko`)
  }
  await a.fermer()
}))
writeFileSync(`${dossier}/empreinte.txt`, empreinteMascottes())
