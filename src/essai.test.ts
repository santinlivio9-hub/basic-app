import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ESSAI, lectureSeule, nomLocal } from './essai.ts'

describe('appli de test', () => {
  it('ne concerne pas l’appli normale', () => {
    expect(ESSAI).toBe(false)
    expect(nomLocal('fonte')).toBe('fonte')
  })
  it('a ses propres noms sur le téléphone', () => { expect(nomLocal('fonte', true)).toBe('fonte-essai') })
  it('lit en ligne', () => {
    expect(lectureSeule('/functions/v1/compte', { action: 'connexion' })).toBe(true)
    expect(lectureSeule('/auth/v1/token?grant_type=refresh_token', {})).toBe(true)
    expect(lectureSeule('/rest/v1/documents?select=id')).toBe(true)
    expect(lectureSeule('/rest/v1/rpc/mes_droits', {})).toBe(true)
    expect(lectureSeule('/functions/v1/compte', { action: 'admin:liste' })).toBe(true)
  })
  it('n’écrit jamais en ligne', () => {
    for (const c of ['/rest/v1/rpc/amis', '/rest/v1/rpc/pousser', '/rest/v1/rpc/demander', '/functions/v1/paiement']) expect(lectureSeule(c, {}), c).toBe(false)
    expect(lectureSeule('/rest/v1/vendeur?select=fiche', {})).toBe(false)
    for (const action of ['creer', 'supprimer', 'changer', 'fiche', 'secours', 'recuperer', 'oubli', 'admin:supprimer', 'admin:moderer', 'admin:offrir', 'admin:annoncer', 'admin:nouvelle', undefined]) expect(lectureSeule('/functions/v1/compte', { action }), action).toBe(false)
    expect(lectureSeule('/rest/v1/documents?id=eq.1', { data: null })).toBe(false)
  })
  it('n’achète qu’avec une fausse carte', () => {
    for (const action of ['payer', 'verifier', 'renoncer']) expect([lectureSeule('/functions/v1/paiement', { action, essai: true }), lectureSeule('/functions/v1/paiement', { action, essai: false }), lectureSeule('/functions/v1/paiement', { action })], action).toEqual([true, false, false])
    expect(lectureSeule('/functions/v1/paiement', { action: 'gerer', essai: true })).toBe(false)
    expect(lectureSeule('/functions/v1/compte', { action: 'admin:vendeur' })).toBe(false)
  })
  it('chaque appel du code est classé', () => {
    // Une nouvelle adresse doit être décidée ici : lue par l'appli de test, ou bloquée.
    const chemins = [...readFileSync('src/compte/serveur.ts', 'utf8').matchAll(/demander<[^(]*\([`']([^`'$]+)/g)].map((m) => m[1]!.split('?')[0])
    expect([...new Set(chemins)].sort()).toEqual(['/auth/v1/logout', '/auth/v1/token', '/functions/v1/compte', '/functions/v1/ia', '/functions/v1/paiement', '/rest/v1/documents', '/rest/v1/membres', '/rest/v1/rpc/amis', '/rest/v1/rpc/demander', '/rest/v1/rpc/mes_droits', '/rest/v1/rpc/pousser', '/rest/v1/vendeur'])
  })
})
