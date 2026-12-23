import { describe, expect, it } from 'vitest'
import { ACCUEIL, type SituationAccueil } from '../mascotte/repliques/accueil.ts'
import { possibles, remplir, tirer, TONS_MASCOTTE, typographie, type Banque } from './repliques.ts'
import { situations, type Moment } from './situation.ts'

const M: Moment = { heure: 10, encours: false, depuis: 2, semaine: 1, record: null, quota: true, repasNotes: 1, proteinesManquantes: 10 }

describe('répliques', () => {
  it('remplit les variables, et écarte une phrase à qui il en manque', () => {
    expect(remplir('Salut{, prenom} !', { prenom: 'Alex' })).toBe('Salut, Alex\u00a0!')
    expect(remplir('Salut{, prenom} !', { prenom: '' })).toBe('Salut\u00a0!')
    expect(remplir('Encore {prot} g', { prot: 40 })).toBe('Encore 40\u00a0g')
    expect(remplir('Encore {prot} g', {})).toBeNull()
  })
  it('écrit les apostrophes et les espaces comme il faut', () => expect(typographie("T'as 3 séries : « ok » ?")).toBe('T’as 3\u00a0séries\u00a0: «\u00a0ok\u00a0»\u00a0?'))
  it('réserve les répliques marquées à leur personnage et évite celles déjà dites', () => {
    const b: Banque = { gentil: 'L: un\nR: deux\ntrois', muscle: 'a', mechant: 'b' }
    expect(possibles(b, 'gentil', 'rato', {})).toEqual(['deux', 'trois'])
    expect(tirer(b, 'gentil', 'rato', {}, 5, new Set(['deux']))).toBe('trois')
  })
  it('a toujours quelque chose à dire, même sans aucune donnée facultative', () => {
    const v = { seance: 'Dos', faites: '3 séries', jours: 8, semaine: 3, record: '80 kg × 6', exercice: 'Tirage', prot: 40, moi: 'Livio' }
    for (const s of Object.keys(ACCUEIL) as SituationAccueil[]) for (const { v: ton } of TONS_MASCOTTE) for (const p of ['livio', 'rato'] as const) expect(possibles(ACCUEIL[s], ton, p, v).length, `${s} ${ton}`).toBeGreaterThanOrEqual(3)
  })
})

describe('situations de l’accueil', () => {
  it('la séance ouverte passe avant tout', () => expect(situations({ ...M, encours: true, depuis: 0 })[0]).toBe('encours'))
  it('sans séance : bienvenue ; après six jours : relance ; le jour même : bravo', () => {
    expect(situations({ ...M, depuis: null })[0]).toBe('premiere')
    expect(situations({ ...M, depuis: 6 })[0]).toBe('absence')
    expect(situations({ ...M, depuis: 0 })[0]).toBe('faite')
  })
  it('ne réclame pas de repas la nuit', () => expect(situations({ ...M, heure: 23, repasNotes: 0 })).toEqual(['nuit']))
  it('il y a toujours au moins une situation', () => { for (let heure = 0; heure < 24; heure++) expect(situations({ ...M, heure }).length).toBeGreaterThan(0) })
})
