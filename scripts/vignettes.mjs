// Génère public/vignettes/<modele>.webp depuis les modèles 3D : même angle, même éclairage, fond transparent.
// Usage : npm run vignettes. À relancer dès qu'un fichier de src/scene3d change (un test le vérifie).
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { empreinte } from './atelier/empreinte.mjs'
import { ouvrirAtelier } from './atelier/ouvrir.mjs'

const dossier = 'public/vignettes'
mkdirSync(dossier, { recursive: true })
for (const f of readdirSync(dossier)) rmSync(`${dossier}/${f}`)
const a = await ouvrirAtelier()
for (const id of await a.modeles()) {
  const image = await a.rendre({ id, vue: 'trois-quarts', t: 0, l: 640, h: 512, echelle: 2, teintes: 'vignette', qualite: 0.84, marge: 1.03 })
  writeFileSync(`${dossier}/${id}.webp`, image)
  const { triangles, calls } = await a.infos()
  console.log(`${id} : ${(image.length / 1024).toFixed(0)} ko, ${triangles} triangles et ${calls} appels, ombres comprises`)
}
await a.fermer()
writeFileSync(`${dossier}/empreinte.txt`, empreinte())
