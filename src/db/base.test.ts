import Dexie from 'dexie'
import { describe, expect, it } from 'vitest'
import { BaseFonte, MASCOTTE_DEFAUT } from './base.ts'

describe('base de données', () => {
  it('première ouverture : un club et des préférences prêts', async () => {
    const b = new BaseFonte('neuve')
    expect(await b.clubs.count()).toBe(1)
    expect(await b.prefs.get('prefs')).toMatchObject({ theme: 'sombre', rirVisible: false })
    b.close()
  })
  it('une base écrite en version 1 s’ouvre avec la version actuelle, sans perte', async () => {
    // Schéma de la version 1 recopié en dur : il ne doit jamais suivre base.ts.
    const v1 = new Dexie('ancienne')
    v1.version(1).stores({
      prefs: 'id', clubs: 'id', machinesPerso: 'id', exercicesPerso: 'id, machineId', reglagesMachine: '[clubId+machineId], clubId', reglagesExercice: 'exerciceId',
      dossiers: 'id, ordre', routines: 'id, dossierId, ordre', seances: 'id, etat, debut, routineId, *exerciceIds, cleImport',
    })
    await v1.table('seances').add({ id: 's1', etat: 'terminee', debut: 5, exerciceIds: ['presse'], exercices: [] })
    await v1.table('reglagesMachine').add({ clubId: 'c', machineId: 'presse-cuisses', valeurs: { Siège: '4' }, note: '' })
    v1.close()
    const b = new BaseFonte('ancienne')
    expect(await b.seances.where('exerciceIds').equals('presse').count()).toBe(1)
    expect((await b.reglagesMachine.get(['c', 'presse-cuisses']))?.valeurs).toEqual({ Siège: '4' })
    // Version 2 : tables nouvelles, vides et utilisables.
    expect(b.verno).toBe(7)
    await b.mesures.put({ id: 'poids:2026-01-01', type: 'poids', jour: '2026-01-01', valeur: 80 })
    expect(await b.mesures.where('type').equals('poids').count()).toBe(1)
    expect(await b.prises.count()).toBe(0)
    // Version 3 : le compagnon.
    await b.mascotte.put({ ...MASCOTTE_DEFAUT, perso: 'rato' })
    expect((await b.mascotte.get('mascotte'))?.perso).toBe('rato')
    expect(await b.tenues.count()).toBe(0)
    // Version 4 : la discussion.
    await b.messages.bulkAdd([{ id: 'b', t: 2, de: 'mascotte', texte: 'Salut' }, { id: 'a', t: 1, de: 'moi', texte: 'Coucou' }])
    expect((await b.messages.orderBy('t').toArray()).map((m) => m.id)).toEqual(['a', 'b'])
    // Version 6 : les programmes du Coach.
    await b.programmes.add({ id: 'p', objectif: 'muscle', niveau: 'debutant', seances: [], semaines: 4, creeLe: 1, sautees: [], fin: null })
    expect(await b.programmes.count()).toBe(1)
    // Version 7 : les amis, gardés pour être lus sans réseau.
    await b.amis.put({ id: 'etat', valeur: { moi: null }, le: 1 })
    expect((await b.amis.get('etat'))?.valeur).toEqual({ moi: null })
    b.close()
  })
})
