import { describe, expect, it } from 'vitest'
import { composer } from '../catalogue/coach.ts'
import { EXERCICES } from '../catalogue/exercices.ts'
import { consigne, dureeEstimee, position, prescrire, type EntreePrescription, type Niveau, type Objectif, type Passe, type Programme } from './coach.ts'
import { cransReguliers } from './crans.ts'
import type { Serie } from './types.ts'

const crans = cransReguliers(0, 2.5, 200)
const s = (kg: number, reps: number, rir?: number): Serie => ({ uid: 'x', type: 'normale', charge: { exact: kg, etiquette: String(kg) }, reps, valideeLe: 1, ...(rir !== undefined && { rir }) })
const P: Programme = { id: 'p', objectif: 'muscle', niveau: 'intermediaire', semaines: 8, creeLe: 0, sautees: [], fin: null, seances: [{ nom: 'A', exercices: [] }, { nom: 'B', exercices: [] }] }
const BASE = { series: 4, base: true }
const e = (n: number, passes: Passe[], plus: Partial<EntreePrescription> = {}) => prescrire({ consigne: consigne(P, n, BASE), passes, crans, sens: 'charge', predictible: true, gros: true, ...plus })

describe('coach', () => {
  it('la réserve baisse, puis semaine légère : moitié moins de séries', () => {
    expect([0, 2, 4, 6].map((n) => { const c = consigne(P, n, BASE); return [c.semaine, c.reserve, c.series, c.legere] })).toEqual([[0, 3, 4, false], [1, 2, 4, false], [2, 1, 4, false], [3, 5, 2, true]])
  })
  it('sans historique : charge à trouver, jamais inventée', () => {
    expect(e(0, [])).toMatchObject({ charge: null, reps: 8 })
    expect(e(0, []).raison).toContain('11 fois')
  })
  it('première charge depuis l’historique : 8 répétitions avec 3 en réserve, au cran du dessous', () => {
    // 1RM = 100 × (1 + 5/30) = 116,7. Pour 11 répétitions : 85,4, donc 85 kg.
    expect(e(0, [{ series: [s(100, 5)], prevu: null }], { crans: cransReguliers(0, 5, 200) })).toMatchObject({ charge: { exact: 85 }, reps: 8 })
  })
  it('une série tenue avec la réserve prévue ne fait pas baisser la charge', () => {
    const p1: Passe = { series: [s(85, 8), s(85, 8)], prevu: consigne(P, 0, BASE) }
    const x = e(2, [p1])
    expect(x.charge!.exact).toBeGreaterThanOrEqual(85)
    expect(x.charge!.exact).toBeLessThanOrEqual(85 * 1.1)
  })
  it('des répétitions manquées ne comptent pas la réserve : la charge redescend', () => {
    const c = consigne(P, 0, BASE)
    expect(e(4, [{ series: [s(90, 5)], prevu: consigne(P, 2, BASE) }, { series: [s(90, 5)], prevu: c }]).charge!.exact).toBeLessThan(90)
  })
  it('semaine légère : moins lourd que la semaine dure', () => {
    const dure: Passe = { series: [s(90, 8)], prevu: consigne(P, 4, BASE) }
    expect(e(6, [dure]).charge!.exact).toBeLessThan(90)
  })
  it('nouveau cycle après des semaines tenues : 5 % de plus, sans repartir de la semaine légère', () => {
    const legere: Passe = { series: [s(75, 8)], prevu: consigne(P, 6, BASE) }, dure: Passe = { series: [s(90, 8)], prevu: consigne(P, 4, BASE) }
    const avant = e(0, [{ series: [s(90, 9)], prevu: null }]), apres = e(8, [legere, dure])
    expect(apres.monte).toBe(true)
    expect(apres.charge!.exact).toBeGreaterThan(avant.charge!.exact)
  })
  it('une répétition de plus que prévu deux fois de suite : la charge monte', () => {
    const p = (n: number): Passe => ({ series: [s(80, 9), s(80, 9)], prevu: consigne(P, n, BASE) })
    expect(e(4, [p(2), p(0)]).monte).toBe(true)
    expect(e(4, [p(2), { series: [s(80, 8)], prevu: consigne(P, 0, BASE) }]).monte).toBe(false)
  })
  it('jamais plus de 10 % d’un coup, sauf si le cran suivant est plus haut', () => {
    expect(e(0, [{ series: [s(50, 15, 5)], prevu: null }]).charge!.exact).toBeLessThanOrEqual(55)
    expect(e(0, [{ series: [s(20, 15, 5)], prevu: null }], { crans: cransReguliers(0, 10, 100) }).charge!.exact).toBeLessThanOrEqual(30)
  })
  it('gros crans : à charge égale, ce sont les répétitions qui montent', () => {
    const x = e(0, [{ series: [s(40, 15)], prevu: null }], { crans: cransReguliers(0, 20, 200) })
    expect(x.charge!.exact).toBe(40)
    expect(x.reps).toBeGreaterThan(8)
    expect(x.reps).toBeLessThanOrEqual(12)
  })
  it('machine à assistance : moins d’aide quand c’est tenu, jamais plus', () => {
    const x = e(2, [{ series: [s(30, 10), s(30, 10)], prevu: consigne(P, 0, BASE) }], { sens: 'assistance', predictible: false })
    expect(x.charge!.exact).toBeLessThan(30)
  })
  it('sur 8 semaines tenues, la charge des semaines dures ne baisse jamais', () => {
    const passes: Passe[] = [{ series: [s(100, 8)], prevu: null }]
    const dures: number[] = []
    for (let n = 0; n < 16; n += 2) {
      const c = consigne(P, n, BASE), x = e(n, passes)
      passes.unshift({ series: Array.from({ length: c.series }, () => s(x.charge!.exact, x.reps)), prevu: c })
      if (!c.legere) dures.push(x.charge!.exact)
    }
    // Un cycle repart avec plus de réserve : on compare les semaines qui ont la même.
    expect(dures).toHaveLength(6)
    for (let i = 0; i < 3; i++) expect(dures[i + 3]!, dures.join(' ')).toBeGreaterThan(dures[i]!)
    expect(dures[2]!).toBeGreaterThan(dures[0]!)
  })
  it('position : la première séance ni faite ni sautée, sans compter celles d’un autre programme', () => {
    const f = (n: number, programme = 'p', etat: 'terminee' | 'en_cours' = 'terminee') => ({ coach: { programme, n }, etat })
    expect(position({ ...P, sautees: [1] }, [f(0), f(2, 'autre'), f(2, 'p', 'en_cours'), { etat: 'terminee' }])).toMatchObject({ n: 2, semaine: 1, jour: 0, faites: 1, fini: false, total: 16 })
    expect(position({ ...P, semaines: 1 }, [f(0), f(1)])).toMatchObject({ fini: true })
  })
})

describe('séances composées', () => {
  const muscles = new Map(EXERCICES.map((x) => [x.id, x.muscles.principaux as readonly string[]]))
  const tous = (['debutant', 'intermediaire', 'avance'] as Niveau[]).flatMap((niveau) => [2, 3, 4, 5, 6].flatMap((jours) => (['muscle', 'force', 'forme'] as Objectif[]).map((objectif) => ({ niveau, jours, objectif, priorite: [] as string[] }))))
  it.each(tous)('$niveau, $jours jours, $objectif : exercices connus, sans doublon, durée tenable', (x) => {
    const l = composer(x, () => true, (id) => muscles.get(id) ?? [])
    expect(l).toHaveLength(x.jours)
    expect(new Set(l.map((y) => y.nom)).size).toBe(x.jours)
    for (const y of l) {
      expect(new Set(y.exercices.map((z) => z.exerciceId)).size).toBe(y.exercices.length)
      for (const z of y.exercices) { expect(muscles.has(z.exerciceId), z.exerciceId).toBe(true); expect(z.series).toBeGreaterThan(0); expect(z.series).toBeLessThanOrEqual(5) }
      expect(dureeEstimee(x.objectif, y)).toBeGreaterThanOrEqual(25)
      expect(dureeEstimee(x.objectif, y), y.nom).toBeLessThanOrEqual(95)
    }
  })
  it('seulement le matériel du club quand il suffit', () => {
    const club = new Set(['presse', 'tirage-poitrine', 'developpe-assis'])
    const ids = composer({ objectif: 'muscle', niveau: 'debutant', jours: 2, priorite: [] }, (id) => club.has(id), () => []).flatMap((x) => x.exercices.map((y) => y.exerciceId))
    expect(ids).toEqual(expect.arrayContaining(['presse', 'tirage-poitrine', 'developpe-assis']))
  })
  it('muscle mis en avant : une série de plus', () => {
    const f = (priorite: string[]) => composer({ objectif: 'muscle', niveau: 'intermediaire', jours: 4, priorite }, () => true, (id) => muscles.get(id) ?? []).flatMap((x) => x.exercices).filter((x) => muscles.get(x.exerciceId)!.includes('biceps')).reduce((n, x) => n + x.series, 0)
    expect(f(['biceps'])).toBeGreaterThan(f([]))
  })
})
