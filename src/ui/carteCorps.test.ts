import { expect, test } from 'vitest'
import { empreinte } from '../../scripts/atelier/empreinte.mjs'
import { CHEFS, LISTE_CHEFS } from '../catalogue/chefs.ts'
import { EMPREINTE, VUES } from './carteCorps.data.ts'

test('la carte du corps suit le mannequin : sinon, relancer npm run carte', () => expect(EMPREINTE).toBe(empreinte('src/scene3d/mannequin')))

test('chaque partie de muscle se voit de face ou de dos', () => {
  expect(LISTE_CHEFS.filter((c) => !VUES.face.traces[c] && !VUES.dos.traces[c]).map((c) => CHEFS[c].nom)).toEqual([])
})
