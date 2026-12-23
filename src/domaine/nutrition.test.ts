import { describe, expect, it } from 'vitest'
import { ALIMENTS, CATEGORIES, EXEMPLES } from '../catalogue/aliments.ts'
import { adapter, journeeType } from './menus.ts'
import { additionner, ageDe, calculerBesoins, decaler, ecartJours, graisseMetreRuban, jourDe, metabolismeBase, observer, pente, poidsMini, pour, repasDeLHeure, repartir, tempsDe, versPoidsVise, type Profil } from './nutrition.ts'

const JOUR = '2026-06-15'
const profil = (p: Partial<Profil> = {}): Profil => ({ id: 'profil', prenom: 'Alex', naissance: '2001-03-10', sexe: 'homme', tailleCm: 180, activite: 'modere', objectif: 'maintien', rythme: 'doux', poidsVise: null, quotaManuel: null, recalage: true, ...p })

describe('dates', () => {
  it('traverse les changements d’heure et les fins de mois', () => {
    expect(decaler('2026-03-28', 2)).toBe('2026-03-30')
    expect(decaler('2026-10-24', 2)).toBe('2026-10-26')
    expect(decaler('2026-01-01', -1)).toBe('2025-12-31')
    expect(ecartJours('2026-03-01', '2026-04-01')).toBe(31)
    expect(jourDe(tempsDe('2026-02-28'))).toBe('2026-02-28')
  })
  it('l’âge change le jour de l’anniversaire', () => {
    expect(ageDe('2001-06-15', '2026-06-14')).toBe(24)
    expect(ageDe('2001-06-15', '2026-06-15')).toBe(25)
  })
})

describe('besoins', () => {
  it('Mifflin-St Jeor : 80 kg, 180 cm, 25 ans', () => {
    expect(metabolismeBase({ poids: 80, tailleCm: 180, age: 25, sexe: 'homme' })).toBe(1805)
    expect(metabolismeBase({ poids: 60, tailleCm: 165, age: 25, sexe: 'femme' })).toBeCloseTo(1345.25)
  })
  it('Katch-McArdle dès que la masse grasse est connue', () => {
    expect(metabolismeBase({ poids: 80, tailleCm: 180, age: 25, sexe: 'homme', graisse: 15 })).toBeCloseTo(370 + 21.6 * 68)
  })
  it('maintien, sèche et masse encadrent la dépense', () => {
    const m = calculerBesoins(profil(), 80, null, JOUR)!
    expect(m.depense).toBeCloseTo(1805 * 1.55)
    expect(m.kcal).toBe(2800)
    expect(Math.abs(m.kgParSemaine)).toBeLessThan(0.01)
    const s = calculerBesoins(profil({ objectif: 'seche', rythme: 'soutenu' }), 80, null, JOUR)!
    expect(s.kcal).toBe(2240)
    expect(s.p).toBe(176)
    expect(s.kgParSemaine).toBeCloseTo(-0.51, 1)
    expect(calculerBesoins(profil({ objectif: 'masse' }), 80, null, JOUR)!.kcal).toBe(2990)
  })
  it('les macros redonnent le quota', () => {
    for (const kcal of [1500, 2200, 3400]) for (const o of ['seche', 'maintien', 'masse'] as const) {
      const r = repartir(kcal, 75, 178, o)
      expect(Math.abs(4 * r.p + 4 * r.g + 9 * r.l - kcal)).toBeLessThan(12)
    }
  })
  it('rien tant qu’il manque une information', () => {
    expect(calculerBesoins(profil({ tailleCm: null }), 80, null, JOUR)).toBeNull()
    expect(calculerBesoins(profil(), null, null, JOUR)).toBeNull()
  })
  it('pas de sèche avant 18 ans ni en maigreur', () => {
    expect(calculerBesoins(profil({ objectif: 'seche', naissance: '2010-01-01' }), 70, null, JOUR)).toMatchObject({ objectif: 'maintien', alertes: ['mineur'] })
    expect(calculerBesoins(profil({ objectif: 'seche', quotaManuel: 1500 }), 55, null, JOUR)).toMatchObject({ objectif: 'maintien', alertes: ['maigreur'], manuel: false })
  })
  it('une sèche ne descend pas sous le métabolisme de base', () => {
    const b = calculerBesoins(profil({ objectif: 'seche', rythme: 'soutenu', activite: 'sedentaire' }), 80, null, JOUR)!
    expect(b.kcal).toBe(1810)
    expect(b.alertes).toEqual(['plancher'])
  })
  it('le quota à la main remplace le calcul, sans passer sous le plancher', () => {
    expect(calculerBesoins(profil({ quotaManuel: 2500 }), 80, null, JOUR)).toMatchObject({ kcal: 2500, manuel: true })
    expect(calculerBesoins(profil({ quotaManuel: 600 }), 80, null, JOUR)!.kcal).toBe(1500)
  })
})

describe('recalage sur le poids réel', () => {
  const poids = (kgParJour: number) => [28, 21, 14, 7, 0].map((n) => ({ jour: decaler(JOUR, -n), valeur: 80 + kgParJour * (28 - n) }))
  const apports = (kcal: number, n = 25) => new Map(Array.from({ length: n }, (_, i) => [decaler(JOUR, -i - 1), kcal] as const))
  it('la pente retrouve l’évolution', () => expect(pente(poids(-0.05))).toBeCloseTo(-0.05))
  it('2 500 kcal en perdant 350 g par semaine : dépense de 2 885', () => {
    const o = observer(poids(-0.05), apports(2500), JOUR, 1800)!
    expect(o.depense).toBeCloseTo(2885)
    expect(o.kgParSemaine).toBeCloseTo(-0.35)
    expect(calculerBesoins(profil(), 80, null, JOUR, o)!.depense).toBeCloseTo(2885)
  })
  it('il faut assez de pesées et de jours notés, sans compter les jours presque vides', () => {
    expect(observer(poids(0).slice(3), apports(2500), JOUR, 1800)).toBeNull()
    expect(observer(poids(0), apports(2500, 6), JOUR, 1800)).toBeNull()
    expect(observer(poids(0), apports(400), JOUR, 1800)).toBeNull()
  })
  it('l’écart reste borné à 25 %, et le recalage se coupe', () => {
    const o = { depense: 6000, joursNotes: 28, kgParSemaine: 0 }
    expect(calculerBesoins(profil(), 80, null, JOUR, o)!.depense).toBeCloseTo(1805 * 1.55 * 1.25)
    expect(calculerBesoins(profil({ recalage: false }), 80, null, JOUR, o)!.depense).toBeCloseTo(1805 * 1.55)
  })
})

describe('masse grasse au mètre ruban', () => {
  it('donne un ordre de grandeur connu, et refuse l’impossible', () => {
    expect(graisseMetreRuban({ sexe: 'homme', tailleCm: 180, cou: 38, ventre: 85 })).toBeCloseTo(16.1, 0)
    expect(graisseMetreRuban({ sexe: 'homme', tailleCm: 180, cou: 38, ventre: 30 })).toBeNull()
    expect(graisseMetreRuban({ sexe: 'femme', tailleCm: 165, cou: 32, ventre: 70 })).toBeNull()
  })
})

describe('aliments', () => {
  it('identifiants uniques, catégories connues, portions utiles', () => {
    expect(new Set(ALIMENTS.map((a) => a.id)).size).toBe(ALIMENTS.length)
    expect(new Set(ALIMENTS.map((a) => a.nom)).size).toBe(ALIMENTS.length)
    expect(ALIMENTS.length).toBeGreaterThan(200)
    for (const a of ALIMENTS) { expect(CATEGORIES[a.categorie], a.nom).toBeTruthy(); expect(a.portion.g, a.nom).toBeGreaterThan(0) }
  })
  it('l’énergie suit les macros : une faute de frappe se verrait', () => {
    // Fibres et alcool comptent dans l'énergie sans être dans les macros : l'écart va surtout dans ce sens.
    for (const a of ALIMENTS) {
      const macros = 4 * a.p + 4 * a.g + 9 * a.l
      expect(a.kcal - macros, a.nom).toBeGreaterThan(-Math.max(12, 0.06 * macros))
      if (a.categorie !== 'boissons') expect(a.kcal - macros, a.nom).toBeLessThan(Math.max(25, 0.2 * a.kcal))
    }
  })
})

describe('menus', () => {
  const par = new Map(ALIMENTS.map((a) => [a.id, a]))
  const aliment = (id: string) => par.get(id)
  it('chaque exemple existe et compte au moins une source de protéines et une d’énergie', () => {
    for (const e of EXEMPLES) {
      for (const [id] of e.elements) expect(par.has(id), `${e.nom} : ${id}`).toBe(true)
      expect(new Set(e.elements.map((x) => x[2])).size, e.nom).toBe(3)
      if (e.sansViande) for (const [id] of e.elements) expect(['viandes', 'poissons'], e.nom).not.toContain(par.get(id)!.categorie)
    }
  })
  it('un repas suit sa cible', () => {
    const r = adapter(EXEMPLES.find((e) => e.id === 'poulet-riz')!, { kcal: 850, p: 55 }, aliment)!
    expect(r.total.kcal).toBeGreaterThan(820)
    expect(r.total.kcal).toBeLessThan(880)
    expect(r.total.p).toBeGreaterThan(50)
  })
  it('les journées types tombent à 5 % du quota, de 1 800 à 3 400 kcal', () => {
    for (const kcal of [1800, 2400, 3000, 3400]) for (let v = 0; v < 5; v++) {
      const total = additionner(journeeType(EXEMPLES, { kcal, p: 150 }, v, aliment).map((r) => r.total))
      expect(Math.abs(total.kcal / kcal - 1), `${kcal} kcal, variante ${v} : ${total.kcal}`).toBeLessThan(0.05)
      expect(total.p, `${kcal} kcal, variante ${v}`).toBeGreaterThan(120)
    }
  })
  it('petites fonctions', () => {
    expect(pour({ kcal: 200, p: 10, g: 20, l: 5 }, 50)).toEqual({ kcal: 100, p: 5, g: 10, l: 2.5 })
    expect(repasDeLHeure(new Date(2026, 5, 15, 8).getTime())).toBe('petit-dejeuner')
    expect(repasDeLHeure(new Date(2026, 5, 15, 21).getTime())).toBe('diner')
  })
})

describe('poids visé', () => {
  it('ne descend pas sous un IMC de 18,5', () => { expect(poidsMini(180)).toBe(60); expect(poidsMini(165)).toBe(50.5) })
  it('donne la distance et la durée au rythme prévu', () => {
    expect(versPoidsVise(80, 76, -0.5)).toEqual({ reste: -4, semaines: 8 })
    expect(versPoidsVise(70, 74.5, 0.25)).toEqual({ reste: 4.5, semaines: 18 })
  })
  it('pas de durée quand le quota va dans l’autre sens ou ne bouge pas', () => {
    expect(versPoidsVise(80, 76, 0.3).semaines).toBeNull()
    expect(versPoidsVise(80, 76, 0).semaines).toBeNull()
    expect(versPoidsVise(80, 80, -0.5)).toEqual({ reste: 0, semaines: null })
  })
})
