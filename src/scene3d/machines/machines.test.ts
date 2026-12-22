import { existsSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { empreinte } from '../../../scripts/atelier/empreinte.mjs'
import { MACHINES } from '../../catalogue/machines.ts'
import { controler } from './controles.ts'
import { MODELES_3D } from './index.ts'

it('chaque modèle cité par le catalogue existe, avec sa vignette à jour', () => {
  const cites = MACHINES.flatMap((x) => x.modele3d ?? [])
  expect([...cites].sort()).toEqual(Object.keys(MODELES_3D).sort())
  for (const id of cites) expect(existsSync(`public/vignettes/${id}.webp`), id).toBe(true)
  // Si ce test échoue : npm run vignettes
  expect(readFileSync('public/vignettes/empreinte.txt', 'utf8')).toBe(empreinte())
})

controler(0)
