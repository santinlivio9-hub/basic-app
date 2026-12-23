import { beforeEach, describe, expect, it } from 'vitest'
import { MODELES, realiser } from '../catalogue/modeles.ts'
import { EXERCICES } from '../catalogue/exercices.ts'
import { prochaineRoutine } from '../domaine/routines.ts'
import { modifierSerie, validerSerie } from '../domaine/seance.ts'
import { agir, demarrerRoutine, demarrerSeance, nouvelleRoutine, passages, refaireSeance, seanceEnCours, terminerSeance } from './actions.ts'
import { db } from './base.ts'
import { coder, decoder, importerPartage, versPartage } from './partage.ts'
import { creerSauvegarde, lireSauvegarde, restaurer } from './sauvegarde.ts'
import type { ExercicePerso, MachinePerso } from './types.ts'

beforeEach(async () => { await db.delete(); await db.open() })

const plan = (exerciceId: string, n = 3) => ({ exerciceId, series: Array(n).fill('normale'), supersetId: null, note: '' })

/** Fait toute la séance en cours à cette charge et ces répétitions. */
async function faire(kg: number, reps: number) {
  const s = (await seanceEnCours())!
  for (const e of s.exercices) for (const x of e.series) await agir((y) => validerSerie(modifierSerie(y, e.uid, x.uid, { charge: { exact: kg, etiquette: String(kg) }, reps }), e.uid, x.uid, Date.now()))
  await terminerSeance()
}

describe('séance de bout en bout', () => {
  it('préremplit la séance suivante avec la progression', async () => {
    await demarrerSeance('Test', [plan('developpe-assis')])
    expect((await seanceEnCours())!.exercices[0]!.series[0]!.charge).toBeNull()
    await faire(72.57, 8)
    await demarrerSeance('Test', [plan('developpe-assis')])
    expect((await seanceEnCours())!.exercices[0]!.series[0]).toMatchObject({ charge: { exact: 72.57 }, reps: 9 })
    await faire(72.57, 12)
    await demarrerSeance('Test', [plan('developpe-assis')])
    // 160 lb × 12 : on passe à 175 lb, affiché 79.
    expect((await seanceEnCours())!.exercices[0]!.series[0]).toMatchObject({ charge: { exact: 79.38, etiquette: '79' }, reps: 8 })
  })
  it('une seule séance en cours à la fois', async () => {
    const a = await demarrerSeance('A', [])
    expect(await demarrerSeance('B', [])).toBe(a)
  })
  it('refaire une séance reprend ses exercices et ses types de série', async () => {
    await demarrerSeance('A', [{ ...plan('presse'), series: ['echauffement', 'normale'] }])
    await faire(100, 10)
    const s = (await db.seances.toArray())[0]!
    await refaireSeance(s)
    expect((await seanceEnCours())!.exercices[0]!.series.map((x) => x.type)).toEqual(['echauffement', 'normale'])
    expect(await passages('presse')).toHaveLength(1)
  })
  it('poids du corps et cardio démarrent prêts à valider', async () => {
    await demarrerSeance('A', [plan('tractions'), plan('course-tapis', 1)])
    const [t, c] = (await seanceEnCours())!.exercices
    expect(t!.series[0]!.charge).toMatchObject({ exact: 0 })
    expect(c!.series[0]!.dureeS).toBe(600)
  })
})

describe('routines', () => {
  it('prochaine routine : la suivante du même dossier, en boucle', () => {
    const r = [{ id: 'a', dossierId: 'x', ordre: 0 }, { id: 'b', dossierId: 'x', ordre: 1 }, { id: 'c', dossierId: null, ordre: 2 }]
    expect(prochaineRoutine(r, [])?.id).toBe('a')
    expect(prochaineRoutine(r, [{ routineId: 'a', debut: 1 }])?.id).toBe('b')
    expect(prochaineRoutine(r, [{ routineId: 'a', debut: 1 }, { routineId: 'b', debut: 2 }])?.id).toBe('a')
    expect(prochaineRoutine(r, [{ routineId: 'supprimee', debut: 9 }])?.id).toBe('a')
    expect(prochaineRoutine([], [])).toBeNull()
  })
  it('modèles : exercices existants, sans doublon, adaptés au club', () => {
    const ids = new Set(EXERCICES.map((e) => e.id))
    for (const p of MODELES) {
      for (const s of realiser(p, () => false)) {
        const e = s.exercices.map((x) => x.exerciceId)
        expect(e.every((x) => ids.has(x)), s.nom + e.join()).toBe(true)
        expect(new Set(e).size).toBe(e.length)
      }
      for (const s of p.seances) for (const x of s.mouvements) for (const c of x.choix) expect(ids.has(c), c).toBe(true)
    }
    const club = new Set(['developpe-halteres', 'goblet-squat'])
    const a = realiser(MODELES[0]!, (id) => club.has(id))[0]!
    expect(a.exercices.slice(0, 2).map((x) => x.exerciceId)).toEqual(['goblet-squat', 'developpe-halteres'])
  })
  it('partage : aller-retour par lien, avec supersérie, note et machine perso', async () => {
    const machine = { id: 'm-perso', nomFr: 'Machine maison', perso: true, creeLe: 1 } as MachinePerso
    const exo = { id: 'e-perso', nomFr: 'Exercice maison', machineId: 'm-perso', perso: true, creeLe: 1 } as ExercicePerso
    await db.machinesPerso.add(machine)
    await db.exercicesPerso.add(exo)
    const r = nouvelleRoutine('Pecs & « dos »', [
      { uid: '1', exerciceId: 'presse', series: ['echauffement', 'normale', 'echec'], supersetId: 'g', note: 'été' },
      { uid: '2', exerciceId: 'e-perso', series: ['degressive'], supersetId: 'g', note: '' },
    ])
    const code = await coder(await versPartage(r))
    expect(code).toMatch(/^[\w-]+$/)
    await db.machinesPerso.clear()
    await db.exercicesPerso.clear()
    const p = await decoder(`https://exemple.fr/fonte/#/partage?r=${code}`)
    const recue = (await db.routines.get(await importerPartage(p!)))!
    expect(recue.nom).toBe(r.nom)
    expect(recue.exercices.map((e) => [e.exerciceId, e.series.join(), e.note])).toEqual([['presse', 'echauffement,normale,echec', 'été'], ['e-perso', 'degressive', '']])
    expect(recue.exercices[0]!.supersetId).toBe(recue.exercices[1]!.supersetId)
    expect(await db.machinesPerso.get('m-perso')).toBeTruthy()
  })
  it('partage : refuse un texte quelconque sans planter', async () => {
    for (const t of ['', 'bonjour toi', 'https://exemple.fr', '{"a":1}', '{', 'abcdef']) expect(await decoder(t), t).toBeNull()
  })
})

describe('sauvegarde', () => {
  const PHOTO = [0xff, 0xd8, 0xff, 0xe0, ...Array<number>(12).fill(7), 250]
  it('exporte puis restaure tout à l’identique, photo comprise', async () => {
    await demarrerRoutine(nouvelleRoutine('R', [{ uid: '1', ...plan('presse') }]))
    await faire(100, 10)
    await db.machinesPerso.add({ id: 'm', nomFr: 'M', perso: true, creeLe: 1, photo: new Blob([new Uint8Array(PHOTO)], { type: 'image/jpeg' }) } as MachinePerso)
    const avant = await db.seances.toArray()
    const texte = JSON.stringify(await creerSauvegarde())
    await db.seances.clear()
    await db.machinesPerso.clear()
    const l = lireSauvegarde(texte)
    if (!l.ok) throw new Error(l.erreur)
    await restaurer(l.sauvegarde)
    expect(await db.seances.toArray()).toEqual(avant)
    const photo = (await db.machinesPerso.get('m'))!.photo!
    expect(photo.type).toBe('image/jpeg')
    expect([...new Uint8Array(await photo.arrayBuffer())]).toEqual(PHOTO)
  })
  it('refuse un fichier étranger ou trop récent', () => {
    expect(lireSauvegarde('{').ok).toBe(false)
    expect(lireSauvegarde('{"a":1}').ok).toBe(false)
    expect(lireSauvegarde(JSON.stringify({ format: 'fonte', version: 99, tables: { seances: [], prefs: [{}] } })).ok).toBe(false)
  })
  it('une restauration ratée ne perd rien', async () => {
    await demarrerSeance('A', [])
    await expect(restaurer({ format: 'fonte', version: 1, date: '', tables: { seances: [{ id: 'x' }, { id: 'x' }], prefs: [] } })).rejects.toThrow()
    expect(await db.seances.count()).toBe(1)
  })
})
