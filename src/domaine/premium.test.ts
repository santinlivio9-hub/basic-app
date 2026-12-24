import { describe, expect, it } from 'vitest'
import { annoncesVisibles, CONFIG_DEFAUT, debutCourbe, economie, euros, lireAcces, peutCreer, resteACreer, type Droits } from './premium.ts'

const T = new Date(2026, 11, 23, 12).getTime(), JOUR = 86_400_000
const droits = (p: Partial<Droits> = {}): Droits => ({ hote: false, jusqua: null, vie: false, abonne: false, objets: [], demandes: [], config: {}, annonces: [], ...p })

describe('droits', () => {
  it('sans compte ou sans offre : gratuit, avec les limites', () => {
    for (const d of [null, undefined, droits()]) { const a = lireAcces(d, T); expect([a.premium, a.libre]).toEqual([false, false]) }
    expect(lireAcces(null, T).compte).toBe(false)
  })
  it('Premium : daté, à vie, ou administrateur', () => {
    expect(lireAcces(droits({ jusqua: T + JOUR }), T)).toMatchObject({ premium: true, libre: true, jusqua: T + JOUR })
    expect(lireAcces(droits({ jusqua: T - 1 }), T)).toMatchObject({ premium: false, libre: false, jusqua: null })
    expect(lireAcces(droits({ vie: true, jusqua: T - JOUR }), T)).toMatchObject({ premium: true, jusqua: null })
    expect(lireAcces(droits({ hote: true }), T).premium).toBe(true)
  })
  it('on achète si la vente est ouverte, ou si on l’essaie', () => {
    expect([lireAcces(null, T), lireAcces(droits(), T), lireAcces(droits({ testeur: true }), T), lireAcces(droits({ testeur: true, config: { paiement: true } }), T)].map((a) => a.vente)).toEqual([false, false, 'essai', 'reel'])
  })
  it('les limites se coupent pour tous sans donner le Premium', () => {
    expect(lireAcces(droits({ config: { limites: false } }), T)).toMatchObject({ premium: false, libre: true })
  })
  it('une configuration incomplète garde les valeurs d’origine', () => {
    expect(lireAcces(droits({ config: { prix: { mois: 299 } as never } }), T).config).toMatchObject({ limites: true, paiement: false, prix: { mois: 299, an: 1499, vie: 3999 } })
  })
})

describe('limites du gratuit', () => {
  const gratuit = { libre: false }, premium = { libre: true }
  it('4 routines et 7 exercices, puis plus rien', () => {
    expect([0, 3, 4, 9].map((n) => peutCreer(gratuit, 'routines', n))).toEqual([true, true, false, false])
    expect(peutCreer(gratuit, 'exercices', 6)).toBe(true)
    expect(peutCreer(gratuit, 'exercices', 7)).toBe(false)
    expect(peutCreer(gratuit, 'routines', 2, 3)).toBe(false)
    expect(resteACreer(gratuit, 'routines', 12)).toBe(0)
    expect(peutCreer(premium, 'routines', 500, 6)).toBe(true)
  })
  it('courbes : trois mois, ou tout', () => {
    expect(debutCourbe(gratuit, T)).toBe(new Date(2026, 8, 23).getTime())
    expect(debutCourbe(premium, T)).toBe(0)
  })
})

it('prix lisibles et économie de l’annuel', () => {
  expect(euros(199).replace(/\s/g, ' ')).toBe('1,99 €')
  expect(euros(3999).replace(/\s/g, ' ')).toBe('39,99 €')
  expect(economie(CONFIG_DEFAUT.prix)).toBe(37)
  expect(economie({ mois: 100, an: 2000, vie: 1 })).toBe(0)
})

it('annonces : la bonne personne, à temps, une seule fois', () => {
  const l = (['tous', 'premium', 'gratuit'] as const).map((pour, i) => ({ id: i + 1, titre: 'a', texte: 'b', pour, fin: T + JOUR }))
  expect(annoncesVisibles(l, false, [], T).map((a) => a.id)).toEqual([1, 3])
  expect(annoncesVisibles(l, true, [1], T).map((a) => a.id)).toEqual([2])
  expect(annoncesVisibles(l, true, [], T + 2 * JOUR)).toEqual([])
  expect(annoncesVisibles(undefined, true, [], T)).toEqual([])
})
