import { expect, test } from 'vitest'
import { EXERCICES } from '../catalogue/exercices.ts'
import { codeDe, creerDemo } from './demo.ts'
import type { AccueilAmis, Nouvelle, ProfilAmi, SeanceAmie, SeanceDetail } from './types.ts'

const T = new Date(2026, 11, 24, 18).getTime()
const neuve = () => { let garde: string | null = null; const m = { lire: () => garde, ecrire: (t: string) => { garde = t } }; return { d: creerDemo(m), m } }
const accueil = (d: ReturnType<typeof creerDemo>, t = T, x = {}) => d('accueil', x, t) as AccueilAmis

test('rien avant d’avoir activé les amis', () => {
  const { d } = neuve()
  expect(accueil(d)).toEqual({ moi: null })
  expect(d('demander', { qui: 'd-tom' }, T)).toEqual({ erreur: 'absent' })
})

test('demander, être accepté, accepter, retirer, bloquer : et tout se retrouve à la réouverture', () => {
  const { d, m } = neuve()
  d('rejoindre', { pseudo: 'Alex', visible: 'tous', perso: 'rato' }, T)
  let e = accueil(d)
  expect([e.amis.map((a) => a.pseudo), e.recues.map((a) => a.pseudo)]).toEqual([['Sam', 'Nora'], ['Inès']])
  expect(e.suggestions.every((s) => !e.amis.some((a) => a.id === s.id))).toBe(true)
  expect(d('demander', { qui: 'd-tom' }, T)).toEqual({ lien: 'envoyee', pseudo: 'Tom' })
  expect(accueil(d, T + 5000).envoyees.map((a) => a.pseudo)).toEqual(['Tom'])
  expect(accueil(d, T + 30_000).amis.find((a) => a.pseudo === 'Tom')).toMatchObject({ demande: true })
  d('repondre', { qui: 'd-ines', oui: true }, T)
  d('retirer', { qui: 'd-sam' }, T)
  d('bloquer', { qui: 'd-nora', oui: true }, T)
  e = accueil(creerDemo(m), T + 30_000)
  expect(e.amis.map((a) => a.pseudo)).toEqual(['Inès', 'Tom'])
  expect(e.bloques).toEqual([{ id: 'd-nora', pseudo: 'Nora' }])
  expect(d('profil', { qui: 'd-nora' }, T)).toEqual({ erreur: 'inconnu' })
})

test('le code mène à la bonne personne, et mon propre code est refusé', () => {
  const { d } = neuve()
  d('rejoindre', {}, T)
  expect(d('chercher', { code: codeDe('d-lou') }, T)).toMatchObject({ pseudo: 'Lou', lien: '' })
  expect(d('chercher', { code: accueil(d).moi!.code }, T)).toEqual({ erreur: 'soi' })
  expect(d('chercher', { code: 'AAAAAAAA' }, T)).toEqual({ erreur: 'code' })
  const codes = ['d-moi', 'd-sam', 'd-nora', 'd-ines', 'd-malo', 'd-jade', 'd-tom', 'd-lou'].map(codeDe)
  expect(new Set(codes).size).toBe(codes.length)
  for (const c of codes) expect(c).toMatch(/^[A-HJ-NP-Z2-9]{8}$/)
})

test('séances inventées : exercices du catalogue, jamais dans le futur, records justes', () => {
  const { d } = neuve()
  d('rejoindre', {}, T)
  const e = accueil(d), p = d('profil', { qui: 'd-sam' }, T) as ProfilAmi
  expect(e.fil.length).toBe(25)
  for (const s of e.fil) { expect(s.fin!).toBeLessThan(T); for (const x of s.exercices) expect(EXERCICES.find((y) => y.id === x.exerciceId)?.machineId, x.exerciceId).toBe(x.machineId) }
  expect(p.total).toBeGreaterThan(30)
  expect(p.meilleurs!.length).toBeGreaterThan(5)
  expect(d('profil', { qui: 'd-tom' }, T)).not.toHaveProperty('seances')
})

test('bravo, commentaire, et ce que je reçois sur ma dernière séance', () => {
  const { d } = neuve()
  d('rejoindre', { pseudo: 'Alex' }, T - 86_400_000)
  const s = accueil(d).fil[0]!, qui = { qui: s.qui, seance: s.id }
  d('bravo', { ...qui, oui: true }, T); d('bravo', { ...qui, oui: true }, T)
  expect(d('commenter', { ...qui, texte: '  ' }, T)).toEqual({ erreur: 'texte' })
  d('commenter', { ...qui, texte: 'Bien joué' }, T)
  const x = d('seance', qui, T) as SeanceDetail
  expect([x.bravos.length, x.commentaires.map((c) => [c.pseudo, c.texte])]).toEqual([1, [['Alex', 'Bien joué']]])
  expect(accueil(d).fil[0]).toMatchObject({ bravos: 1, moi: true, commentaires: 1 })
  d('effacer', { numero: x.commentaires[0]!.numero }, T)
  expect(accueil(d).fil[0]!.commentaires).toBe(0)

  const miennes: SeanceAmie[] = [{ id: 'm1', nom: 'Haut 1', debut: T - 7_200_000, fin: T - 3_600_000, exercices: [] }]
  const n = accueil(d, T, { miennes }).nouvelles as Nouvelle[]
  expect(n.map((y) => [y.pseudo, y.genre, y.neuf])).toEqual([['Nora', 'commentaire', true], ['Sam', 'bravo', true]])
  d('vu', {}, T)
  expect((accueil(d, T, { miennes }).nouvelles as Nouvelle[]).some((y) => y.neuf)).toBe(false)
  expect((d('seance', { qui: 'd-moi', seance: 'm1', miennes }, T) as SeanceDetail).bravos.map((y) => y.pseudo)).toEqual(['Sam'])
})
