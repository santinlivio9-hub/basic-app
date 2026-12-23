import { expect, test } from 'vitest'
import { CHEFS, EXERCICES_NUANCES, effortsDe, LISTE_CHEFS } from './chefs.ts'
import { EXERCICES } from './exercices.ts'
import { MUSCLES, type Muscle } from './muscles.ts'

test('chaque muscle suivi a au moins une partie dessinée', () => {
  for (const m of Object.keys(MUSCLES) as Muscle[]) expect(LISTE_CHEFS.some((c) => CHEFS[c].muscle === m), m).toBe(true)
})

test('les nuances visent des exercices qui existent, et tous en ont', () => {
  const ids = EXERCICES.map((e) => e.id)
  expect(EXERCICES_NUANCES.filter((id) => !ids.includes(id))).toEqual([])
  expect(ids.filter((id) => !EXERCICES_NUANCES.includes(id))).toEqual([])
})

test.each(EXERCICES.map((e) => [e.id, e] as const))('%s : les nuances ne contredisent pas les muscles annoncés', (_, e) => {
  const x = effortsDe(e.muscles, e.id)
  const max = (m: Muscle) => Math.max(0, ...LISTE_CHEFS.filter((c) => CHEFS[c].muscle === m).map((c) => x[c] ?? 0))
  expect(Object.values(x)).toContain(3)
  for (const m of e.muscles.principaux) expect(max(m), m).toBeGreaterThanOrEqual(2)
  for (const m of e.muscles.secondaires) expect(max(m), m).toBeGreaterThanOrEqual(1)
  // Un muscle qui travaille fort doit être annoncé dans la fiche.
  for (const m of Object.keys(MUSCLES) as Muscle[]) if (max(m) === 3) expect([...e.muscles.principaux, ...e.muscles.secondaires], m).toContain(m)
})
