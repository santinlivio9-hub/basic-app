import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { ALIMENTS } from '../catalogue/aliments.ts'
import { db } from './base.ts'
import { ajouterMessages, executer } from './messages.ts'
import { creerSauvegarde } from './sauvegarde.ts'

const aliment = (id: string) => ALIMENTS.find((a) => a.id === id)
const J = '2026-12-23'
beforeEach(() => Promise.all([db.messages.clear(), db.prises.clear(), db.mesures.clear()]))

describe('discussion', () => {
  it('garde l’ordre, les 200 derniers, et n’entre pas dans la sauvegarde', async () => {
    for (let i = 0; i < 21; i++) await ajouterMessages(Array.from({ length: 10 }, (_, k) => ({ de: 'moi', texte: String(i * 10 + k) })))
    const l = (await db.messages.orderBy('t').toArray()).map((m) => Number(m.texte))
    expect(l).toEqual(Array.from({ length: 200 }, (_, i) => i + 10))
    expect(JSON.stringify(await creerSauvegarde())).not.toContain('"messages"')
  })
  it('annule un repas noté, sans toucher aux autres', async () => {
    const a = ALIMENTS[0]!
    await executer({ type: 'prises', repas: 'diner', hier: true, elements: [{ id: a.id, g: 100 }, { id: 'inconnu', g: 5 }] }, J, aliment)
    const fait = await executer({ type: 'prises', repas: 'diner', hier: false, elements: [{ id: a.id, g: 50 }] }, J, aliment)
    await ajouterMessages([{ de: 'mascotte', texte: 'Noté', fait: fait! }])
    await executer({ type: 'annuler' }, J, aliment)
    await executer({ type: 'annuler' }, J, aliment)
    expect((await db.prises.toArray()).map((p) => [p.jour, p.grammes])).toEqual([['2026-12-22', 100]])
  })
  it('annuler un poids remet celui d’avant', async () => {
    await executer({ type: 'poids', valeur: 75 }, J, aliment)
    await ajouterMessages([{ de: 'mascotte', texte: 'Noté', fait: (await executer({ type: 'poids', valeur: 74 }, J, aliment))! }])
    expect((await db.mesures.get(`poids:${J}`))?.valeur).toBe(74)
    await executer({ type: 'annuler' }, J, aliment)
    expect((await db.mesures.get(`poids:${J}`))?.valeur).toBe(75)
  })
})
