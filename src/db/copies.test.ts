import { beforeEach, expect, test } from 'vitest'
import { db } from './base.ts'
import { copier, dbCopies, lireCopie, listeCopies, restaurerAvecFilet, texteCopie, viderCopies } from './copies.ts'

const routine = (id: string) => ({ id, nom: `Routine ${id}`, dossierId: null, ordre: 0, exercices: [], creeLe: 0 }) as never

beforeEach(async () => {
  await viderCopies()
  for (const t of db.tables) await t.clear()
  await db.delete()
  await db.open()
})

test('un carnet vide n’est pas copié', async () => {
  expect(await copier()).toBe(false)
  expect(await listeCopies()).toEqual([])
})

test('la copie se relit à l’identique, compressée', async () => {
  await db.routines.bulkAdd(Array.from({ length: 40 }, (_, i) => routine(String(i))))
  expect(await copier()).toBe(true)
  const [c] = await listeCopies()
  expect(c).toMatchObject({ cause: 'auto', routines: 40, seances: 0, repas: 0 })
  expect(c!.poids).toBeLessThan((await texteCopie(c!.id))!.length / 3)
  const l = await lireCopie(c!.id)
  expect(l.ok && l.sauvegarde.tables.routines).toEqual(await db.routines.toArray())
})

test('le même jour, la nouvelle copie remplace l’ancienne, contenu compris', async () => {
  await db.routines.add(routine('a'))
  await copier()
  await db.routines.add(routine('b'))
  await copier()
  expect((await listeCopies()).map((c) => c.routines)).toEqual([2])
  expect(await dbCopies.contenus.count()).toBe(1)
})

test('restaurer garde ce qu’il y avait avant : on peut revenir', async () => {
  await db.routines.add(routine('a'))
  await copier()
  const [bonne] = await listeCopies()
  await db.routines.clear()
  await db.routines.bulkAdd([routine('x'), routine('y')])
  const l = await lireCopie(bonne!.id)
  if (!l.ok) throw new Error(l.erreur)
  await restaurerAvecFilet(l.sauvegarde)
  expect((await db.routines.toArray()).map((r) => r.id)).toEqual(['a'])
  const avant = (await listeCopies()).find((c) => c.cause === 'avant')!
  const r = await lireCopie(avant.id)
  if (!r.ok) throw new Error(r.erreur)
  await restaurerAvecFilet(r.sauvegarde)
  expect((await db.routines.toArray()).map((x) => x.id)).toEqual(['x', 'y'])
})
