import { describe, expect, it } from 'vitest'
import { bilanMois, courbeRM, equilibre, moisApres, moisAvant, parSemaine, seriesParGroupe, type LireMuscles } from './stats.ts'
import type { Seance, Serie } from './types.ts'

const serie = (kg: number, reps: number, type: Serie['type'] = 'normale', faite = true): Serie => ({ uid: `${Math.random()}`, type, charge: { exact: kg, etiquette: String(kg) }, reps, valideeLe: faite ? 1 : null })
const seance = (t: number, exos: Record<string, Serie[]>): Seance => ({
  id: `s${t}`, nom: 'S', routineId: null, clubId: 'c', debut: t, fin: t + 3_600_000, etat: 'terminee', exerciceIds: Object.keys(exos), chrono: null, exerciceActif: null, note: '', source: 'app',
  exercices: Object.entries(exos).map(([id, series]) => ({ uid: id, exerciceId: id, machineId: id, note: '', reposS: 90, fourchette: { min: 8, max: 12, plafond: 15 }, parCote: false, supersetId: null, series })),
})
const M: Record<string, { principaux: string[]; secondaires: string[] }> = { dc: { principaux: ['pectoraux'], secondaires: ['triceps', 'epaules_avant'] }, row: { principaux: ['dorsaux'], secondaires: ['biceps'] }, squat: { principaux: ['quadriceps', 'fessiers'], secondaires: [] } }
const lire: LireMuscles = (id) => M[id] ?? null
const G = [{ id: 'pec', nom: 'Pectoraux', muscles: ['pectoraux'] }, { id: 'bras', nom: 'Bras', muscles: ['biceps', 'triceps'] }]
const info = () => ({ facteur: 1, sens: 'charge' as const })
const le = (a: number, m: number, j: number) => new Date(a, m - 1, j, 18).getTime()

describe('statistiques', () => {
  it('séries : 1 pour le muscle principal, une demie pour celui qui aide, sans échauffement ni série non faite', () => {
    const s = seance(le(2026, 3, 4), { dc: [serie(40, 12, 'echauffement'), serie(60, 10), serie(60, 9), serie(60, 8, 'normale', false)], row: [serie(50, 10)], inconnu: [serie(1, 1)] })
    expect(seriesParGroupe([s], G, lire)).toEqual({ pec: 2, bras: 1.5 })
  })
  it('semaines du lundi au dimanche, vides comprises, y compris au changement d’heure', () => {
    // 29 mars 2026 : passage à l'heure d'été.
    const l = parSemaine([seance(le(2026, 3, 29), { dc: [serie(60, 10)] }), seance(le(2026, 3, 30), { dc: [serie(60, 10), serie(60, 10)] })], 3, le(2026, 4, 1), G, lire, info)
    expect(l.map((x) => new Date(x.lundi).getDate())).toEqual([16, 23, 30])
    expect(l.map((x) => new Date(x.lundi).getHours())).toEqual([0, 0, 0])
    expect(l.map((x) => x.groupes.pec)).toEqual([0, 1, 2])
    expect(l.map((x) => x.volume)).toEqual([0, 600, 1200])
  })
  it('équilibre sur le muscle principal seulement', () => {
    const e = equilibre([seance(1, { dc: [serie(60, 10), serie(60, 10)], row: [serie(50, 10)], squat: [serie(80, 8)] })], lire)
    expect(e.find((x) => x.id === 'pousser-tirer')).toMatchObject({ na: 2, nb: 1 })
    expect(e.find((x) => x.id === 'cuisse')).toMatchObject({ na: 1, nb: 1 })
    expect(e.find((x) => x.id === 'haut-bas')).toMatchObject({ na: 3, nb: 1 })
  })
  it('bilan d’un mois, et le mois d’avant arrêté au même jour', () => {
    const l = [seance(le(2026, 2, 3), { dc: [serie(60, 10)] }), seance(le(2026, 2, 25), { dc: [serie(60, 10)] }), seance(le(2026, 3, 2), { dc: [serie(60, 10)], row: [serie(50, 10)] }), seance(le(2026, 3, 9), { dc: [serie(62, 10)] })]
    const mars = bilanMois(l, { a: 2026, m: 2 }, info, [])
    expect(mars).toMatchObject({ seances: 2, jours: [2, 9], series: 3, volume: 600 + 500 + 620, dureeMs: 7_200_000, favori: { exerciceId: 'dc', fois: 2 } })
    expect(bilanMois(l, { a: 2026, m: 1 }, info, [], 9).seances).toBe(1)
    expect(bilanMois(l, { a: 2026, m: 1 }, info, []).seances).toBe(2)
    expect(bilanMois([], { a: 2026, m: 1 }, info, []).favori).toBeNull()
  })
  it('mois voisins à cheval sur l’année', () => {
    expect(moisAvant({ a: 2026, m: 0 })).toEqual({ a: 2025, m: 11 })
    expect(moisApres({ a: 2025, m: 11 })).toEqual({ a: 2026, m: 0 })
  })
  it('courbe du 1RM : le meilleur du jour, jamais au-delà de 12 répétitions', () => {
    const p = [{ seance: { debut: le(2026, 3, 9) }, series: [serie(60, 15)] }, { seance: { debut: le(2026, 3, 4) }, series: [serie(60, 10), serie(70, 5)] }, { seance: { debut: le(2026, 3, 1) }, series: [serie(60, 1)] }]
    expect(courbeRM(p).map((x) => Math.round(x.valeur * 10) / 10)).toEqual([60, 81.7])
  })
})
