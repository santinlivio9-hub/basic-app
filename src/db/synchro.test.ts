import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db } from './base.ts'
import { creerSauvegarde, lireSauvegarde, restaurer } from './sauvegarde.ts'
import type { Seance } from './types.ts'

/** Faux serveur : mêmes règles que `pousser` et la lecture par version. */
const s = vi.hoisted(() => ({ lignes: new Map<string, { nom_table: string; id: string; data: Record<string, unknown> | null; modifie_le: number; appareil: string; version: number }>(), version: 0, panne: '' as string, supprime: false, envois: 0, prolonge: 0, pendantEnvoi: null as null | (() => Promise<unknown>), droits: null as null | Record<string, unknown> }))
vi.mock('../compte/serveur.ts', () => {
  class ErreurServeur extends Error { code: string; constructor(c: string) { super(c); this.code = c } }
  const verifier = () => { if (s.panne) throw new ErreurServeur(s.panne) }
  return {
    ErreurServeur,
    lireFiche: async () => { verifier(); if (s.supprime) throw new ErreurServeur('session'); return { prenom: 'Alex', nom: 'Exemple', naissance: '2001-03-10', nouvelles: false, provisoire: false } },
    lireDroits: async () => { verifier(); if (!s.droits) throw new ErreurServeur('serveur'); return s.droits },
    fermerSession: async () => {},
    prolonger: async () => { verifier(); s.prolonge++; return { userId: 'u1', email: 'alex@exemple.fr', acces: 'neuf', refresh: 'neuf', expire: Date.now() + 3600_000 } },
    lireDocuments: async (_: string, apres: number, limite: number) => { verifier(); return structuredClone([...s.lignes.values()].filter((l) => l.version > apres).sort((a, b) => a.version - b.version).slice(0, limite)) },
    envoyerDocuments: async (_: string, docs: { nom_table: string; id: string; data: Record<string, unknown> | null; modifie_le: number }[], appareil: string) => {
      verifier(); s.envois++
      for (const d of JSON.parse(JSON.stringify(docs)) as typeof docs) { const k = `${d.nom_table}/${d.id}`, a = s.lignes.get(k); if (!a || d.modifie_le >= a.modifie_le) s.lignes.set(k, { ...d, appareil, version: ++s.version }) }
      await s.pendantEnvoi?.()
    },
  }
})
const { aEnvoyer, carnetDUnAutre, delier, quandRecu, relier, synchroniser } = await import('./synchro.ts')

const session = (userId = 'u1') => ({ userId, email: 'alex@exemple.fr', acces: 'a', refresh: 'r', expire: Date.now() + 3600_000 })
const ailleurs = (nom_table: string, id: string, data: Record<string, unknown> | null, modifie_le = Date.now() + 1000) => s.lignes.set(`${nom_table}/${id}`, { nom_table, id, data, modifie_le, appareil: 'autre', version: ++s.version })
const mesure = (jour: string, valeur: number) => ({ id: `poids:${jour}`, type: 'poids' as const, jour, valeur })
const seance = (id: string, etat: 'en_cours' | 'terminee') => ({ id, etat, nom: 'Haut', debut: 1, fin: null, routineId: null, exerciceIds: [], exercices: [] }) as unknown as Seance

beforeEach(async () => {
  Object.assign(s, { version: 0, panne: '', supprime: false, envois: 0, prolonge: 0, pendantEnvoi: null, droits: null })
  s.lignes.clear()
  await db.delete()
  await db.open()
})

describe('file d’envoi', () => {
  it('note chaque écriture et chaque suppression, clés composées et vidages compris', async () => {
    await db.attente.clear()
    await db.mesures.bulkPut([mesure('2026-01-01', 80), mesure('2026-01-02', 81)])
    await db.mesures.delete('poids:2026-01-01')
    await db.reglagesMachine.put({ clubId: 'c', machineId: 'presse', valeurs: {}, note: '' })
    await db.clubs.update('club-1', { nom: 'Salle' })
    await db.transaction('rw', db.prises, async () => { await db.prises.where('jour').equals('2026-01-01').delete() })
    expect((await db.attente.toArray()).map((a) => `${a.table}/${a.id}`)).toEqual(['clubs/club-1', 'mesures/poids:2026-01-01', 'mesures/poids:2026-01-02', 'reglagesMachine/["c","presse"]'])
    await db.attente.clear()
    await db.mesures.clear()
    expect((await db.attente.toArray()).map((a) => a.id)).toEqual(['poids:2026-01-02'])
  })
  it('une transaction annulée ne laisse rien dans la file', async () => {
    await db.attente.clear()
    await expect(db.transaction('rw', db.mesures, async () => { await db.mesures.put(mesure('2026-01-01', 80)); throw new Error('non') })).rejects.toThrow()
    expect(await db.attente.count()).toBe(0)
  })
  it('la discussion et la session ne sont jamais notées', async () => {
    await db.attente.clear()
    await db.messages.add({ id: 'm', t: 1, de: 'moi', texte: 'Coucou' })
    expect(await db.attente.count()).toBe(0)
  })
})

describe('synchronisation', () => {
  it('sans compte, rien ne part', async () => { expect(await synchroniser()).toBe('sans-compte'); expect(s.envois).toBe(0) })

  it('premier téléphone : tout le carnet part, sans la discussion', async () => {
    await db.mesures.put(mesure('2026-01-01', 80))
    await db.reglagesMachine.put({ clubId: 'c', machineId: 'presse', valeurs: { Siège: '4' }, note: '' })
    await db.messages.add({ id: 'm', t: 1, de: 'moi', texte: 'Coucou' })
    await relier(session())
    expect(await synchroniser()).toBe('ok')
    expect([...s.lignes.keys()].sort()).toEqual(['clubs/club-1', 'mesures/poids:2026-01-01', 'prefs/prefs', 'reglagesMachine/["c","presse"]'])
    expect(await aEnvoyer()).toEqual([])
  })

  it('les droits suivent le compte ; s’ils ne répondent pas, le carnet passe et les derniers connus restent', async () => {
    s.droits = { vie: true, objets: ['collection/x-or'] }
    await relier(session())
    expect(await synchroniser()).toBe('ok')
    expect((await db.compte.get('compte'))?.droits).toMatchObject({ vie: true, objets: ['collection/x-or'] })
    s.droits = null
    await db.mesures.put(mesure('2026-01-01', 80))
    expect(await synchroniser()).toBe('ok')
    expect(s.lignes.has('mesures/poids:2026-01-01')).toBe(true)
    expect((await db.compte.get('compte'))?.droits).toMatchObject({ vie: true })
    // Un autre compte sur le même téléphone n'hérite de rien.
    await delier()
    await relier(session('u2'), true)
    expect((await db.compte.get('compte'))?.droits ?? null).toBeNull()
  })

  it('second téléphone : les réglages du compte gagnent, les données des deux se retrouvent', async () => {
    ailleurs('prefs', 'prefs', { id: 'prefs', clubActifId: 'club-1', theme: 'clair', rirVisible: true, son: true, clics: true, derniereSauvegarde: null }, 5)
    ailleurs('mesures', 'poids:2026-01-05', mesure('2026-01-05', 79), 5)
    ailleurs('reglagesMachine', '["c","presse"]', { clubId: 'c', machineId: 'presse', valeurs: { Siège: '6' }, note: '' }, 5)
    await db.mesures.put(mesure('2026-01-01', 80))
    await relier(session())
    expect(await synchroniser()).toBe('ok')
    expect((await db.prefs.get('prefs'))?.theme).toBe('clair')
    expect((await db.reglagesMachine.get(['c', 'presse']))?.valeurs).toEqual({ Siège: '6' })
    expect((await db.mesures.toArray()).map((m) => m.valeur).sort()).toEqual([79, 80])
    expect(s.lignes.has('mesures/poids:2026-01-01')).toBe(true)
    expect(s.lignes.get('prefs/prefs')?.data?.theme).toBe('clair')
  })

  it('suppressions dans les deux sens', async () => {
    await db.mesures.bulkPut([mesure('2026-01-01', 80), mesure('2026-01-02', 81)])
    await relier(session())
    await synchroniser()
    await db.mesures.delete('poids:2026-01-01')
    ailleurs('mesures', 'poids:2026-01-02', null)
    expect(await synchroniser()).toBe('ok')
    expect(s.lignes.get('mesures/poids:2026-01-01')?.data).toBeNull()
    expect(await db.mesures.count()).toBe(0)
    expect(await aEnvoyer()).toEqual([])
  })

  it('la même ligne changée des deux côtés : la plus récente gagne', async () => {
    await relier(session())
    await synchroniser()
    await db.mesures.put(mesure('2026-01-01', 80))
    ailleurs('mesures', 'poids:2026-01-01', mesure('2026-01-01', 70), 1000)
    await db.mesures.put(mesure('2026-01-02', 80))
    ailleurs('mesures', 'poids:2026-01-02', mesure('2026-01-02', 70))
    await synchroniser()
    expect((await db.mesures.orderBy('id').toArray()).map((m) => m.valeur)).toEqual([80, 70])
    expect([s.lignes.get('mesures/poids:2026-01-01')?.data?.valeur, s.lignes.get('mesures/poids:2026-01-02')?.data?.valeur]).toEqual([80, 70])
  })

  it('une panne ne perd rien et ne déconnecte pas ; un refus demande de se reconnecter', async () => {
    await relier(session())
    await synchroniser()
    await db.mesures.put(mesure('2026-01-01', 80))
    s.panne = 'reseau'
    expect(await synchroniser()).toBe('reseau')
    await db.compte.update('compte', { expire: 0 })
    expect(await synchroniser()).toBe('reseau')
    expect((await aEnvoyer()).length).toBe(1)
    s.panne = 'refresh_token_not_found'
    expect(await synchroniser()).toBe('session')
    s.panne = ''
    expect(await synchroniser()).toBe('ok')
    expect(s.prolonge).toBe(1)
    expect(s.lignes.get('mesures/poids:2026-01-01')?.data?.valeur).toBe(80)
  })

  it('une ligne retouchée pendant l’envoi repart ensuite', async () => {
    await relier(session())
    await synchroniser()
    await db.mesures.put(mesure('2026-01-01', 80))
    s.pendantEnvoi = async () => { s.pendantEnvoi = null; await new Promise((f) => setTimeout(f, 3)); await db.mesures.put(mesure('2026-01-01', 82)) }
    await synchroniser()
    expect((await aEnvoyer()).length).toBe(1)
    await synchroniser()
    expect(s.lignes.get('mesures/poids:2026-01-01')?.data?.valeur).toBe(82)
  })

  it('la séance en cours attend d’être terminée', async () => {
    await relier(session())
    await db.seances.put(seance('s1', 'en_cours'))
    await synchroniser()
    expect(s.lignes.has('seances/s1')).toBe(false)
    await db.seances.update('s1', { etat: 'terminee' })
    await synchroniser()
    expect(s.lignes.has('seances/s1')).toBe(true)
  })

  const WEBP = [0x52, 0x49, 0x46, 0x46, 9, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 1, 2, 250]
  it('une fausse image ne part pas, et ne bloque pas le reste', async () => {
    await relier(session())
    await db.tenues.put({ id: 't', nom: 'Sport', habits: {} as never, perso: 'rato', image: new Blob(['<html><script></script>'], { type: 'image/webp' }), creeLe: 1 })
    expect(await synchroniser()).toBe('ok')
    expect(s.lignes.get('tenues/t')!.data).toMatchObject({ nom: 'Sport' })
    expect(s.lignes.get('tenues/t')!.data).not.toHaveProperty('image')
  })

  it('les photos font l’aller-retour', async () => {
    await relier(session())
    await db.tenues.put({ id: 't', nom: 'Sport', habits: {} as never, perso: 'rato', image: new Blob([new Uint8Array(WEBP)], { type: 'image/webp' }), creeLe: 1 })
    await synchroniser()
    const d = s.lignes.get('tenues/t')!
    expect(d.data?.image).toMatch(/^data:image\/webp;base64,/)
    await db.tenues.clear()
    await db.attente.clear()
    ailleurs('tenues', 't', d.data)
    await synchroniser()
    const b = (await db.tenues.get('t'))!.image!
    expect([b.type, ...new Uint8Array(await b.arrayBuffer())]).toEqual(['image/webp', ...WEBP])
  })

  it('une routine envoyée par l’administrateur arrive et se signale, sauf au premier échange', async () => {
    const noms: string[] = []
    quandRecu((l) => noms.push(...l))
    const deposer = (id: string, nom: string) => s.lignes.set(`routines/${id}`, { nom_table: 'routines', id, data: { id, nom, exercices: [], dossierId: null, ordre: 1 }, modifie_le: Date.now(), appareil: 'admin', version: ++s.version })
    deposer('a', 'Ancienne')
    await relier(session())
    await synchroniser()
    expect(noms).toEqual([])
    deposer('b', 'Jambes')
    await synchroniser()
    expect(noms).toEqual(['Jambes'])
    expect((await db.routines.get('b'))?.nom).toBe('Jambes')
    quandRecu(() => {})
  })

  it('plus de 200 lignes passent en plusieurs fois', async () => {
    for (let i = 0; i < 450; i++) ailleurs('mesures', `poids:x${i}`, { id: `poids:x${i}`, type: 'poids', jour: `x${i}`, valeur: i })
    await relier(session())
    await synchroniser()
    expect(await db.mesures.count()).toBe(450)
  })
})

describe('sécurité du carnet', () => {
  it('un compte supprimé ailleurs n’est jamais dit « à jour », et le carnet peut rejoindre un nouveau compte', async () => {
    await relier(session())
    await db.mesures.put(mesure('2026-01-01', 80))
    await synchroniser()
    const { derniere } = (await db.compte.get('compte'))!
    s.supprime = true
    s.lignes.clear()
    expect(await synchroniser()).toBe('session')
    expect(await db.compte.get('compte')).toMatchObject({ souci: 'session', derniere })
    s.supprime = false
    await delier()
    await relier(session('u3'))
    expect(await synchroniser()).toBe('ok')
    expect(s.lignes.get('mesures/poids:2026-01-01')?.data?.valeur).toBe(80)
  })
  it('un autre compte est repéré, et repartir de zéro n’envoie rien de l’ancien', async () => {
    await relier(session())
    await db.mesures.put(mesure('2026-01-01', 80))
    await delier()
    expect((await db.compte.get('compte'))).toMatchObject({ connecte: false, acces: '', refresh: '' })
    expect(await carnetDUnAutre('u1')).toBe(false)
    expect(await carnetDUnAutre('u2')).toBe(true)
    s.lignes.clear()
    await relier(session('u2'), true)
    await synchroniser()
    expect([...s.lignes.keys()].sort()).toEqual(['clubs/club-1', 'prefs/prefs'])
  })
  it('la session ne part jamais dans la sauvegarde, et une restauration ne déconnecte pas', async () => {
    await relier({ ...session(), acces: 'SECRET-A', refresh: 'SECRET-R' })
    await db.messages.add({ id: 'm', t: 1, de: 'moi', texte: 'Coucou' })
    const texte = JSON.stringify(await creerSauvegarde())
    expect(texte).not.toMatch(/SECRET|alex@exemple|Coucou/)
    await synchroniser()
    await db.mesures.put(mesure('2026-01-01', 80))
    await synchroniser()
    const l = lireSauvegarde(texte)
    if (!l.ok) throw new Error(l.erreur)
    await restaurer(l.sauvegarde)
    expect((await db.compte.get('compte'))?.refresh).toBe('SECRET-R')
    expect(await db.messages.count()).toBe(1)
    // Le compte retrouve l'état restauré : la mesure ajoutée après disparaît aussi en ligne.
    await synchroniser()
    expect(s.lignes.get('mesures/poids:2026-01-01')?.data).toBeNull()
  })
})
