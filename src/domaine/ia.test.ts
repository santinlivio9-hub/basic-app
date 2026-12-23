import { describe, expect, it } from 'vitest'
import { construire, lireDemande, lireSortie } from '../../supabase/functions/ia/noyau.ts'
import { ALIMENTS } from '../catalogue/aliments.ts'
import { demandePourClaude, estLong, lireCollage, lirePlat, lireReponse, listeAliments } from './ia.ts'

const aliment = (id: string) => ALIMENTS.find((a) => a.id === id)
const riz = ALIMENTS.find((a) => a.nom.startsWith('Riz blanc cuit'))!

describe('réponse de l’IA', () => {
  it('garde les vraies valeurs d’un aliment connu, et marque l’autre comme estimé', () => {
    const r = lireReponse({ textes: ['**Vu.**', ''], humeur: 'fort', repas: { moment: 'diner', hier: false, plats: [{ id: riz.id, nom: 'x', grammes: 200, kcal: 1, p: 1, g: 1, l: 1 }, { id: null, nom: 'mochi glacé', grammes: 40, kcal: 240, p: 3, g: 40, l: 8 }] } }, aliment)!
    expect(r.textes).toEqual(['Vu.'])
    expect(r.carte!.plats[0]).toMatchObject({ id: riz.id, nom: riz.nom, kcal: riz.kcal, grammes: 200 })
    expect(r.carte!.plats[1]).toMatchObject({ id: null, nom: 'Mochi glacé', kcal: 240 })
  })
  it('écarte ce qui est impossible', () => {
    const p = { id: null, nom: 'Truc', grammes: 100, kcal: 200, p: 10, g: 20, l: 8 }
    expect(lirePlat({ ...p, grammes: 90_000 }, aliment)).toBeNull()
    expect(lirePlat({ ...p, kcal: 2000 }, aliment)).toBeNull()
    expect(lirePlat({ ...p, p: 60, g: 60 }, aliment)).toBeNull()
    expect(lirePlat({ ...p, nom: '' }, aliment)).toBeNull()
    expect(lirePlat({ ...p, id: 'inventé' }, aliment)!.id).toBeNull()
    expect(lirePlat({ ...p, kcal: 20 }, aliment)!.kcal).toBe(192)
    expect(lireReponse({ textes: [] }, aliment)).toBeNull()
    expect(lireReponse('oui', aliment)).toBeNull()
    expect(lireReponse({ textes: ['ok'], repas: { moment: 'minuit', plats: [p] } }, aliment)!.carte).toBeNull()
  })
})

describe('passage par son appli Claude', () => {
  it('relit un tableau collé, ramené à 100 g, sans la ligne de total', () => {
    const l = lireCollage('Voilà :\n```\nNom | grammes | kcal | protéines | glucides | lipides\nPizza chorizo | 450 | 1 170 | 49,5 | 130 | 48\n| **Soda** | 330 g | ~139 kcal | 0 | 35 | 0 |\n|---|---|---|---|---|---|\nTotal | 780 | 1309 | 49 | 165 | 48\n```')!
    expect(l.map((p) => [p.nom, p.grammes])).toEqual([['Pizza chorizo', 450], ['Soda', 330]])
    expect(l[0]).toMatchObject({ id: null, kcal: 260, p: 11 })
    expect(lireCollage('j’ai mangé une pizza')).toBeNull()
  })
  it('ne demande la forme du tableau que pour un repas', () => {
    expect(demandePourClaude('Pourquoi je stagne ?', false)).toBe('Pourquoi je stagne ?')
    expect(demandePourClaude('une pizza', true)).toMatch(/une pizza[\s\S]*Nom \| grammes/)
  })
  it('long à partir de quinze mots', () => { expect(estLong('un '.repeat(14))).toBe(false); expect(estLong('un '.repeat(15))).toBe(true) })
})

describe('fonction en ligne', () => {
  const liste = listeAliments(ALIMENTS)
  it('la liste des aliments tient dans la demande', () => { expect(liste.length).toBeLessThan(30_000); expect(liste.split('\n')).toHaveLength(ALIMENTS.length) })
  it('borne la demande et refuse une fausse image', () => {
    expect(lireDemande({ texte: ' ' })).toBeNull()
    expect(lireDemande({ texte: 'ok', image: 'data:text/html;base64,AAAA' })).toBeNull()
    expect(lireDemande({ texte: 'a'.repeat(5000), ton: 'autre', aliments: liste })).toMatchObject({ ton: 'gentil', perso: 'livio', texte: 'a'.repeat(2000), aliments: liste })
  })
  it('commence par la personne et alterne', () => {
    const d = lireDemande({ texte: 'et là ?', avant: [{ moi: false, texte: 'salut' }, { moi: true, texte: 'a' }, { moi: true, texte: 'b' }, { moi: false, texte: 'c' }] })!
    expect(construire(d).messages.map((m) => m.role)).toEqual(['user', 'assistant', 'user'])
    expect(construire({ ...d, avant: d.avant.slice(0, 3) }).messages.map((m) => m.role)).toEqual(['user', 'assistant', 'user'])
  })
  it('n’accepte qu’une réponse complète', () => {
    const content = [{ type: 'thinking' }, { type: 'text', text: '{"textes":["ok"],"humeur":"fort","repas":null}' }]
    expect(lireSortie({ stop_reason: 'end_turn', content })).toMatchObject({ textes: ['ok'] })
    expect(lireSortie({ stop_reason: 'max_tokens', content })).toBeNull()
    expect(lireSortie({ stop_reason: 'end_turn', content: [{ type: 'text', text: '{"tex' }] })).toBeNull()
  })
})
