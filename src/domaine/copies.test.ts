import { expect, test } from 'vitest'
import { aEffacer, type CopieDatee } from './copies.ts'

const a = (jour: number, heure = 12, cause: CopieDatee['cause'] = 'auto'): CopieDatee => ({ id: `${cause} ${jour} ${heure}`, t: new Date(2026, 0, jour, heure).getTime(), cause })

test('une copie par jour : la dernière', () => {
  expect(aEffacer([a(5, 8), a(5, 20), a(6, 9)])).toEqual(['auto 5 8'])
})

test('sept jours, puis une par semaine sur quatre semaines', () => {
  const l = Array.from({ length: 80 }, (_, i) => a(i + 1))
  const partent = new Set(aEffacer(l))
  const restent = l.filter((c) => !partent.has(c.id)).map((c) => new Date(c.t))
  expect(restent).toHaveLength(11)
  expect(restent.slice(-7).map((d) => Math.round((d.getTime() - l[0]!.t) / 86_400_000) + 1)).toEqual([74, 75, 76, 77, 78, 79, 80])
  // Refaire le tri ne retire plus rien.
  expect(aEffacer(l.filter((c) => !partent.has(c.id)))).toEqual([])
})

test('jour après jour, une copie ancienne reste toujours', () => {
  let l: CopieDatee[] = []
  for (let j = 1; j <= 90; j++) { l.push(a(j)); const p = new Set(aEffacer(l)); l = l.filter((c) => !p.has(c.id)) }
  expect(l.length).toBeGreaterThanOrEqual(10)
  expect(90 - Math.round((Math.min(...l.map((c) => c.t)) - a(1).t) / 86_400_000)).toBeGreaterThanOrEqual(21)
})

test('une longue pause n’efface rien', () => {
  expect(aEffacer([a(1), a(2), a(300)])).toEqual([])
})

test('les copies d’avant restauration ne prennent la place de personne', () => {
  expect(aEffacer([a(5), a(5, 13, 'avant'), a(5, 14, 'avant'), a(5, 15, 'avant'), a(5, 16, 'avant')])).toEqual(['avant 5 13'])
})
