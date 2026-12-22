import { describe, expect, it } from 'vitest'
import { charge } from './crans.ts'
import { suggerer } from './progression.ts'
import { ajouterSerie, annulerSerie, avecExercices, basculerSuperset, deplacer, modifierSerie, preparerSeries, remplacerExercice, seriePrecedente, terminer, validerSerie } from './seance.ts'
import { FOURCHETTE_DEFAUT, type ExerciceSeance, type Seance, type Serie } from './types.ts'

const serie = (uid: string, p: Partial<Serie> = {}): Serie => ({ uid, type: 'normale', charge: charge(50), reps: 10, valideeLe: null, ...p })
const exo = (uid: string, series: Serie[], p: Partial<ExerciceSeance> = {}): ExerciceSeance => ({
  uid, exerciceId: uid, machineId: 'm', note: '', reposS: 90, fourchette: FOURCHETTE_DEFAUT, parCote: false, supersetId: null, series, ...p,
})
const seance = (exercices: ExerciceSeance[]): Seance =>
  avecExercices({ id: 's', nom: 'Test', routineId: null, clubId: 'c', debut: 0, fin: null, etat: 'en_cours', exercices: [], exerciceIds: [], chrono: null, exerciceActif: null, note: '', source: 'app' }, exercices)

describe('déroulé d’une séance', () => {
  it('valider lance le repos de l’exercice, annuler le retire', () => {
    const s = validerSerie(seance([exo('a', [serie('1'), serie('2')])]), 'a', '1', 5000)
    expect(s.exercices[0]!.series[0]!.valideeLe).toBe(5000)
    expect(s.chrono).toEqual({ debut: 5000, dureeS: 90, exerciceUid: 'a' })
    expect(annulerSerie(s, 'a', '1')).toMatchObject({ chrono: null })
  })
  it('une nouvelle charge se reporte sur les séries suivantes identiques, pas sur l’échauffement', () => {
    const s = modifierSerie(seance([exo('a', [serie('0', { type: 'echauffement' }), serie('1'), serie('2'), serie('3', { charge: charge(40) })])]), 'a', '1', { charge: charge(57) })
    expect(s.exercices[0]!.series.map((x) => x.charge!.exact)).toEqual([50, 57, 57, 40])
  })
  it('les répétitions se reportent de même, sans toucher aux séries validées ni à celles qui diffèrent', () => {
    const s = modifierSerie(seance([exo('a', [serie('0', { valideeLe: 1 }), serie('1'), serie('2'), serie('3', { reps: 8 })])]), 'a', '1', { reps: 7 })
    expect(s.exercices[0]!.series.map((x) => x.reps)).toEqual([10, 7, 7, 8])
  })
  it('corriger une série déjà validée ne change qu’elle', () => {
    const s = modifierSerie(seance([exo('a', [serie('1', { valideeLe: 1 }), serie('2')])]), 'a', '1', { reps: 7, charge: charge(60) })
    expect(s.exercices[0]!.series.map((x) => [x.reps, x.charge!.exact])).toEqual([[7, 60], [10, 50]])
  })
  it('supersérie : alterne, et repos seulement en fin de tour', () => {
    let s = seance([exo('a', [serie('a1'), serie('a2')], { supersetId: 'g' }), exo('b', [serie('b1'), serie('b2')], { supersetId: 'g' })])
    s = validerSerie(s, 'a', 'a1', 1)
    expect([s.exerciceActif, s.chrono]).toEqual(['b', null])
    s = validerSerie(s, 'b', 'b1', 2)
    expect(s.exerciceActif).toBe('a')
    expect(s.chrono?.debut).toBe(2)
  })
  it('pas de repos avant une série dégressive', () => {
    expect(validerSerie(seance([exo('a', [serie('1'), serie('2', { type: 'degressive' })])]), 'a', '1', 1).chrono).toBeNull()
  })
  it('machine occupée : les séries faites restent sur l’ancien exercice', () => {
    const s = validerSerie(seance([exo('a', [serie('1'), serie('2')])]), 'a', '1', 1)
    const r = remplacerExercice(s, 'a', exo('n', [serie('n1')]))
    expect(r.exercices.map((e) => [e.uid, e.series.length])).toEqual([['a', 1], ['n', 1]])
    expect(r.exerciceActif).toBe('n')
    expect(remplacerExercice(seance([exo('a', [serie('1')])]), 'a', exo('n', [])).exercices.map((e) => e.uid)).toEqual(['n'])
  })
  it('terminer ne garde que le validé', () => {
    const s = terminer(validerSerie(seance([exo('a', [serie('1'), serie('2')]), exo('b', [serie('3')])]), 'a', '1', 1), 99)
    expect(s.exercices.map((e) => e.series.length)).toEqual([1])
    expect(s).toMatchObject({ etat: 'terminee', fin: 99, exerciceIds: ['a'], chrono: null })
  })
  it('ajouter une série reprend la précédente', () => {
    expect(ajouterSerie(seance([exo('a', [serie('1', { charge: charge(66), reps: 9 })])]), 'a').exercices[0]!.series[1]).toMatchObject({ charge: { exact: 66 }, reps: 9, valideeLe: null })
  })
})

describe('superséries', () => {
  const l = (...ids: (string | null)[]) => ids.map((supersetId, i) => ({ i, supersetId }))
  const forme = (x: { supersetId: string | null }[]) => { const v: (string | null)[] = []; return x.map((e) => { if (e.supersetId === null) return '-'; if (!v.includes(e.supersetId)) v.push(e.supersetId); return 'ABC'[v.indexOf(e.supersetId)] }).join('') }
  it('lier, étendre, délier', () => {
    const deux = basculerSuperset(l(null, null, null), 0)
    expect(forme(deux)).toBe('AA-')
    const trois = basculerSuperset(deux, 1)
    expect(forme(trois)).toBe('AAA')
    expect(forme(basculerSuperset(trois, 0))).toBe('-AA')
  })
  it('déplacer un exercice hors du bloc défait le lien', () => {
    expect(forme(basculerSuperset(deplacer(l('x', 'x', null), 0, 2), 9))).toBe('x-x'.replace(/x/g, 'A'))
    expect(forme(seance(deplacer([exo('a', [], { supersetId: 'x' }), exo('b', [], { supersetId: 'x' }), exo('c', [])], 0, 2)).exercices)).toBe('---')
  })
})

describe('préremplissage', () => {
  const crans = [11, 18, 25, 32, 39, 45, 52, 59, 66, 73, 80].map((k) => charge(k))
  const passee = [serie('e', { type: 'echauffement', charge: charge(39), reps: 12, valideeLe: 1 }), serie('n1', { charge: charge(73), reps: 8, valideeLe: 1 }), serie('n2', { charge: charge(73), reps: 7, valideeLe: 1 })]
  const conseil = (h: Serie[][]) => suggerer({ historique: h, crans, fourchette: FOURCHETTE_DEFAUT, sens: 'charge', predictible: true })
  it('normales : suggestion ; échauffement : dernière fois', () => {
    const p = preparerSeries(['echauffement', 'normale', 'normale', 'normale'], passee, conseil([passee]), crans)
    expect(p.map((x) => [x.charge!.exact, x.reps])).toEqual([[39, 12], [73, 9], [73, 8], [73, 8]])
    expect(seriePrecedente(p, 2, passee)?.reps).toBe(7)
    expect(seriePrecedente(p, 3, passee)).toBeNull()
  })
  it('échauffement jamais fait : environ la moitié de la charge', () => {
    const n = passee.slice(1)
    expect(preparerSeries(['echauffement'], n, conseil([n]), crans)[0]).toMatchObject({ charge: { exact: 39 }, reps: 12 })
  })
})
