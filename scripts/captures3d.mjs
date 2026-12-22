// Contrôle visuel d'une machine : face, profil et trois quarts, au départ et à l'arrivée, dans captures/3d/.
// Usage : npm run captures3d [-- presse-cuisses]
import { mkdirSync, writeFileSync } from 'node:fs'
import { ouvrirAtelier } from './atelier/ouvrir.mjs'

mkdirSync('captures/3d', { recursive: true })
const a = await ouvrirAtelier()
for (const id of await a.modeles()) {
  if (process.argv[2] && !id.includes(process.argv[2])) continue
  for (const [t, nom] of [[0, 'depart'], [1, 'arrivee']]) for (const vue of ['face', 'profil', 'trois-quarts'])
    writeFileSync(`captures/3d/${id}-${vue}-${nom}.webp`, await a.rendre({ id, vue, t, l: 720, h: 760, sombre: true, fond: '#141416' }))
  console.log(id)
}
await a.fermer()
