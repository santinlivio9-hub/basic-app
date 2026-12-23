import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'

/** Empreinte des sources qui décident de l'image des vignettes. */
export function empreinte(racine = 'src/scene3d') {
  const h = createHash('sha256')
  const fichiers = readdirSync(racine, { recursive: true }).map(String).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && !/(cycle|controles)\.ts$/.test(f)).sort()
  for (const f of fichiers) h.update(f.replaceAll('\\', '/')).update(readFileSync(`${racine}/${f}`))
  // Les vignettes dépendent aussi des muscles colorés de chaque machine.
  if (racine === 'src/scene3d') h.update(readFileSync('src/catalogue/chefs.ts'))
  return h.digest('hex').slice(0, 16)
}
