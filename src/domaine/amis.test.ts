import { expect, test } from 'vitest'
import type { AccueilAmis, SeanceAmie } from '../amis/types.ts'
import { aVoir, codeLisible, depuisPeu, ditBravo, lireCode, parSemaineAmi, serieDeSemaines, seriesAmi, volumeAmi } from './amis.ts'

test('le code se lit dans un lien ou recopié à la main', () => {
  expect(lireCode('https://exemple.fr/appli/#/amis?code=K7QMPX4T')).toBe('K7QMPX4T')
  expect(lireCode('Ajoute-moi : https://exemple.fr/#/amis?code=K7QMPX4T !')).toBe('K7QMPX4T')
  expect(lireCode(' k7qm px4t ')).toBe('K7QMPX4T')
  expect(lireCode('K7QM-PX4T')).toBe('K7QMPX4T')
  // Ni I, ni O, ni 0, ni 1 dans un vrai code.
  for (const faux of ['', 'K7QM', 'K7QMPX40', 'KIQMPX4T', 'https://exemple.fr/#/partage?r=abcdefgh']) expect(lireCode(faux), faux).toBeNull()
  expect(codeLisible('K7QMPX4T')).toBe('K7QM PX4T')
})

const jeudi = new Date(2026, 11, 24, 18).getTime(), JOUR = 86_400_000
test('les semaines vont du lundi au dimanche, la dernière est celle en cours', () => {
  const l = parSemaineAmi([[jeudi, 3_600_000], [jeudi - 3 * JOUR, 1_800_000], [jeudi - 4 * JOUR, 3_600_000], [jeudi - 200 * JOUR, 3_600_000]], jeudi, 4)
  expect(l.map((s) => s.seances)).toEqual([0, 0, 1, 2])
  expect(l.at(-1)!.heures).toBeCloseTo(1.5)
  expect(new Date(l[0]!.lundi).getDay()).toBe(1)
})
test('semaines d’affilée : la semaine en cours, encore vide, ne casse pas la série', () => {
  const s = (...n: number[]) => serieDeSemaines(n.map((seances) => ({ seances })))
  expect(s(1, 0, 2, 3, 0)).toBe(2)
  expect(s(1, 0, 2, 3, 1)).toBe(3)
  expect(s(1, 2, 0, 0)).toBe(0)
  expect(s()).toBe(0)
})

test('volume d’un ami : même calcul que le mien', () => {
  const s: SeanceAmie = { id: 's', nom: 'Haut', debut: 0, fin: null, exercices: [
    { exerciceId: 'a', machineId: 'm', nom: null, sens: null, series: [{ type: 'echauffement', charge: { exact: 20, etiquette: '20' }, reps: 10 }, { type: 'normale', charge: { exact: 50, etiquette: '50' }, reps: 10 }] },
    { exerciceId: 'cote', machineId: 'm', nom: null, sens: null, series: [{ type: 'normale', charge: { exact: 10, etiquette: '10' }, reps: 10 }, { type: 'normale', charge: { exact: 10, etiquette: '10' }, reps: 10, cote: 'gauche' }] },
    { exerciceId: 'aide', machineId: 'aide', nom: null, sens: null, series: [{ type: 'normale', charge: { exact: 40, etiquette: '40' }, reps: 10 }] },
    { exerciceId: 'perso', machineId: 'p', nom: 'Machine à lui', sens: 'assistance', series: [{ type: 'normale', charge: { exact: 40, etiquette: '40' }, reps: 10 }] },
    { exerciceId: 'velo', machineId: 'v', nom: null, sens: null, series: [{ type: 'normale', dureeS: 600 }] },
  ] }
  expect(volumeAmi(s, (e, m) => ({ facteur: 1, parCote: e === 'cote', sens: m === 'aide' ? 'assistance' : 'charge' }))).toBe(500 + 200 + 100)
  expect(seriesAmi(s)).toBe(6)
})

test('pastille : demandes, bravos et commentaires neufs, demandes acceptées', () => {
  const p = { id: 'x', pseudo: 'Sam', perso: 'rato' as const, v: '' }
  const e: AccueilAmis = {
    moi: { ...p, code: 'K7QMPX4T', visible: 'tous', partage: true, photo: false, vu: 100 }, envoyees: [], suggestions: [], bloques: [], fil: [], records: [],
    recues: [{ ...p, le: 50, communs: 0 }],
    amis: [{ ...p, partage: true, depuis: 150, demande: true }, { ...p, partage: true, depuis: 150, demande: false }, { ...p, partage: true, depuis: 50, demande: true }],
    nouvelles: [{ ...p, genre: 'bravo', seance: 's', nom: null, le: 150, neuf: true }, { ...p, genre: 'bravo', seance: 's', nom: null, le: 10, neuf: false }],
  }
  expect(aVoir(e)).toBe(3)
  expect(aVoir({ ...e, moi: null })).toBe(0)
  expect(aVoir(null)).toBe(0)
})

test('temps écoulé, en court', () => {
  const l = (ms: number) => depuisPeu(jeudi - ms, jeudi)
  expect([l(10_000), l(12 * 60_000), l(3 * 3_600_000), l(JOUR), l(4 * JOUR), l(20 * JOUR)]).toEqual(['à l’instant', 'il y a 12 min', 'il y a 3 h', 'hier', 'il y a 4 j', 'il y a 2 sem.'])
})

test('qui a dit bravo', () => {
  const p = (id: string) => ({ id, pseudo: id }), dit = (...ids: string[]) => ditBravo(ids.map(p), 'moi').join(' ')
  expect(dit('moi')).toBe('Tu as dit bravo')
  expect(dit('Sam')).toBe('Sam a dit bravo')
  expect(dit('Sam', 'Nora')).toBe('Sam et Nora ont dit bravo')
  expect(dit('Sam', 'moi')).toBe('Toi et Sam avez dit bravo')
  expect(dit('Sam', 'Nora', 'moi')).toBe('Toi, Sam et 1 autre avez dit bravo')
  expect(dit('Sam', 'Nora', 'Malo', 'Lou')).toBe('Sam, Nora et 2 autres ont dit bravo')
})
