import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { chargeAVide, cransDe } from './charges.ts'
import { CONSEILS } from './conseils.ts'
import { EXERCICES } from './exercices.ts'
import { MACHINES } from './machines.ts'
import { MUSCLES } from './muscles.ts'
import { remplacements } from './remplacements.ts'

const parId = new Map(MACHINES.map((m) => [m.id, m]))
const exo = (id: string) => EXERCICES.find((e) => e.id === id)!

const sources = readFileSync('docs/machines-sources.md', 'utf8')

describe('catalogue', () => {
  it('au moins 100 exercices, identifiants uniques', () => {
    expect(EXERCICES.length).toBeGreaterThanOrEqual(100)
    expect(new Set(EXERCICES.map((e) => e.id)).size).toBe(EXERCICES.length)
    expect(new Set(MACHINES.map((m) => m.id)).size).toBe(MACHINES.length)
  })
  it('chaque exercice est relié à un équipement existant, avec des muscles connus', () => {
    for (const e of EXERCICES) {
      for (const id of [e.machineId, ...e.avec]) expect(parId.has(id), `${e.id} → ${id}`).toBe(true)
      expect(e.muscles.principaux.length, e.id).toBeGreaterThan(0)
      for (const m of [...e.muscles.principaux, ...e.muscles.secondaires]) expect(m in MUSCLES).toBe(true)
      expect(e.muscles.principaux.some((m) => e.muscles.secondaires.includes(m)), e.id).toBe(false)
      expect(e.fourchette.min < e.fourchette.max && e.fourchette.max <= e.fourchette.plafond, e.id).toBe(true)
    }
  })
  it('chaque machine sert à au moins un exercice', () => {
    const utiles = new Set(EXERCICES.flatMap((e) => [e.machineId, ...e.avec]))
    expect(MACHINES.filter((m) => !utiles.has(m.id)).map((m) => m.id)).toEqual([])
  })
  it('fiches complètes : 3 à 5 consignes, 2 ou 3 erreurs, lignes courtes', () => {
    for (const m of MACHINES) {
      expect(m.consignes.length, m.id).toBeGreaterThanOrEqual(3)
      expect(m.consignes.length, m.id).toBeLessThanOrEqual(5)
      expect([2, 3], m.id).toContain(m.erreurs.length)
      for (const l of [...m.consignes, ...m.erreurs]) expect(l.length, l).toBeLessThanOrEqual(75)
    }
  })
  it('le matériel à plusieurs usages a des consignes par exercice', () => {
    expect(Object.keys(CONSEILS).filter((id) => !EXERCICES.some((e) => e.id === id))).toEqual([])
    const zones = new Set(['poulies', 'libres', 'corps'])
    const sans = EXERCICES.filter((e) => zones.has(parId.get(e.machineId)!.zone) && EXERCICES.filter((x) => x.machineId === e.machineId).length > 1 && !e.consignes)
    expect(sans.map((e) => e.id)).toEqual([])
    for (const l of Object.values(CONSEILS).flat(2)) expect(l.length, l).toBeLessThanOrEqual(75)
  })
  it('les références Matrix ont une forme connue et ne se répètent pas dans une fiche', () => {
    for (const m of MACHINES) {
      const r = [m.reference, ...(m.autresReferences ?? [])].filter((x) => x !== undefined)
      expect(new Set(r).size, m.id).toBe(r.length)
      for (const x of r) {
        expect(x).toMatch(/^(VS|G3|G7|MG)-[A-Z0-9]+$/)
        expect(sources, `${x} sans source`).toContain(x)
      }
    }
  })
  it('charges croissantes, et charge à vide inconnue signalée', () => {
    for (const m of MACHINES) {
      const c = cransDe(m).map((x) => x.exact)
      expect(c, m.id).toEqual([...c].sort((a, b) => a - b))
      if (m.type !== 'cardio') expect(c.length, m.id).toBeGreaterThan(3)
    }
    expect(chargeAVide(parId.get('smith')!)).toBeNull()
    expect(chargeAVide(parId.get('barre-olympique')!)).toBe(20)
  })
})

describe('piles par défaut', () => {
  const sommet = (id: string) => cransDe(parId.get(id)!).at(-1)!.exact
  it('dépassent d’au moins 20 % la pile la plus lourde connue', () => {
    expect(sommet('developpe-assis')).toBeGreaterThan(104 * 1.2)
    expect(sommet('presse-cuisses')).toBeGreaterThan(188 * 1.2)
    expect(sommet('poulie-haute')).toBeGreaterThan(104 * 1.2)
  })
})

describe('machine occupée', () => {
  it('propose 3 exercices des mêmes muscles sur d’autres machines', () => {
    for (const e of EXERCICES.filter((x) => x.mesure === 'charge')) {
      const r = remplacements(e, EXERCICES, { machinesClub: new Set(), exclus: new Set() })
      expect(r.every((x) => x.machineId !== e.machineId), e.id).toBe(true)
      expect(r.length, e.id).toBeGreaterThanOrEqual(1)
    }
    const r = remplacements(exo('developpe-assis'), EXERCICES, { machinesClub: new Set(), exclus: new Set() })
    expect(r).toHaveLength(3)
    expect(r.every((x) => x.muscles.principaux.includes('pectoraux'))).toBe(true)
  })
  it('les machines du club passent devant', () => {
    const r = remplacements(exo('developpe-assis'), EXERCICES, { machinesClub: new Set(['halteres', 'banc-plat']), exclus: new Set() })
    expect(r[0]?.id).toBe('developpe-halteres')
  })
  it('n’a pas ceux déjà prévus dans la séance', () => {
    const r = remplacements(exo('developpe-assis'), EXERCICES, { machinesClub: new Set(['halteres', 'banc-plat']), exclus: new Set(['developpe-halteres']) })
    expect(r.map((x) => x.id)).not.toContain('developpe-halteres')
  })
})
