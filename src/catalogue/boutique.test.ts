import { describe, expect, it } from 'vitest'
import { lireAcces, type ConfigBoutique, type Droits } from '../domaine/premium.ts'
import { RAYONS, TENUES } from '../mascotte/garderobe.ts'
import { ARTICLES, COLLECTIONS, collectionsDe, contenu, manquants, nomObjet, objetBoutique, ouvert, possede, tenueDuMois, visible } from './boutique.ts'

const T = new Date(2026, 11, 10).getTime()
const acces = (p: Partial<Droits> = {}, config: Partial<ConfigBoutique> = {}) => lireAcces({ hote: false, jusqua: null, vie: false, abonne: false, objets: [], demandes: [], annonces: [], config, ...p }, T)

describe('catalogue', () => {
  it('des identifiants que la base accepte, sans doublon', () => {
    const ids = [...ARTICLES, ...COLLECTIONS].map((o) => o.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^(collection|hauts|bas|chaussures|chapeaux|lunettes|cheveux|accessoires|mains)\/[a-z0-9-]{1,40}$/)
  })
  it('chaque article existe dans la garde-robe, chaque tenue parmi les tenues prêtes', () => {
    for (const a of ARTICLES) expect(RAYONS[a.rayon!].some((x) => `${a.rayon}/${x.id}` === a.id), a.id).toBe(true)
    for (const c of COLLECTIONS) { expect(TENUES.some((t) => t.id === c.tenue.id)).toBe(true); expect(contenu(c.tenue.habits).length, c.nom).toBeGreaterThanOrEqual(3) }
  })
  it('une tenue coûte moins cher que ses articles un par un, entre 1,99 et 4,99 €', () => {
    for (const c of COLLECTIONS) expect(c.prix, c.nom).toBeLessThan(contenu(c.tenue.habits).length * 199)
    for (const o of [...ARTICLES, ...COLLECTIONS]) { expect(o.prix).toBeGreaterThanOrEqual(199); expect(o.prix).toBeLessThanOrEqual(499) }
  })
  it('rien de ce qui était gratuit ne devient payant', () => {
    for (const [r, l] of Object.entries(RAYONS)) for (const a of l) if (!/^(or|dragon|gladiateur|neon|galaxie|lave|royal|disco|glace|samourai|cyborg|champion|holo|gants-or)/.test(a.id)) expect(ouvert(`${r}/${a.id}`, acces()), `${r}/${a.id}`).toBe(true)
  })
})

describe('accès', () => {
  it('payant : fermé, sauf acheté, reçu ou administrateur', () => {
    expect(ouvert('hauts/or-capuche', acces())).toBe(false)
    expect(ouvert('hauts/or-capuche', acces({ vie: true }))).toBe(false)
    expect(ouvert('hauts/or-capuche', acces({ objets: ['hauts/or-capuche'] }))).toBe(true)
    expect(ouvert('hauts/or-capuche', acces({ hote: true }))).toBe(true)
  })
  it('une tenue ouvre tous ses articles, et réciproquement', () => {
    const a = acces({ objets: ['collection/x-or'] })
    expect(collectionsDe('hauts/or-capuche')).toEqual(['collection/x-or'])
    expect(ouvert('hauts/or-capuche', a)).toBe(true)
    expect(ouvert('hauts/dragon-torse', a)).toBe(false)
    const or = COLLECTIONS.find((c) => c.tenue.id === 'x-or')!
    expect(possede(or.id, acces({ objets: contenu(or.tenue.habits) }))).toBe(true)
    expect(possede(or.id, acces({ objets: contenu(or.tenue.habits).slice(1) }))).toBe(false)
    expect(manquants(or.tenue.habits, acces({ objets: contenu(or.tenue.habits).slice(1) }))).toHaveLength(1)
  })
  it('Premium : ouvert avec l’abonnement, refermé ensuite', () => {
    expect(ouvert('hauts/holo-doudoune', acces())).toBe(false)
    expect(ouvert('hauts/holo-doudoune', acces({ jusqua: T + 1000 }))).toBe(true)
    expect(ouvert('hauts/holo-doudoune', acces({ jusqua: T - 1000 }))).toBe(false)
  })
  it('l’administrateur change le prix, offre à tous ou retire', () => {
    const config = { articles: { 'hauts/or-capuche': { mode: 'gratuit' as const }, 'collection/x-lave': { prix: 99 }, 'bas/or-jogging': { mode: 'cache' as const } } }
    expect(ouvert('hauts/or-capuche', acces({}, config))).toBe(true)
    expect(objetBoutique('collection/x-lave', config)!.prix).toBe(99)
    expect(visible('bas/or-jogging', acces({}, config))).toBe(false)
    expect(visible('bas/or-jogging', acces({ objets: ['bas/or-jogging'] }, config))).toBe(true)
  })
  it('tenue du mois', () => {
    expect(tenueDuMois({ mois: [] }, T)).toBeUndefined()
    expect(tenueDuMois({ mois: ['', '', '', '', '', '', '', '', '', '', '', 'x-or'] }, T)?.nom).toBe('Lingot')
  })
  it('noms lisibles', () => {
    expect(['premium', 'premium/vie', 'collection/x-dragon', 'mains/royal-sceptre'].map(nomObjet)).toEqual(['Premium', 'Premium à vie', 'Tenue Dragon', expect.stringMatching(/sceptre/i)])
  })
})

describe('essai du paiement', () => {
  it('referme les articles pour l’administrateur seulement pendant l’essai, et garde ce qu’il a', () => {
    expect(ouvert('collection/x-or', acces({ hote: true }))).toBe(true)
    const a = acces({ hote: true, testeur: true, objets: ['collection/x-dragon'] })
    expect([ouvert('collection/x-or', a), ouvert('collection/x-dragon', a), a.premium]).toEqual([false, true, true])
    // La vente ouverte pour de vrai, il retrouve tout.
    expect(ouvert('collection/x-or', acces({ hote: true, testeur: true }, { paiement: true }))).toBe(true)
  })
})
