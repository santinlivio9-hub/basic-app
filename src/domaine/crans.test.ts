import { describe, expect, it } from 'vitest'
import { avecAppoint, chargeSaisie, cranPrecedent, cranSuivant, cransReguliers, genererCrans } from './crans.ts'

const pile = genererCrans({ unite: 'lb', premier: 10, pas: 15, nombre: 15 })

describe('crans de charge', () => {
  it('garde la valeur exacte et affiche l’étiquette arrondie', () => {
    expect(pile.map((c) => c.etiquette)).toEqual(['5', '11', '18', '25', '32', '39', '45', '52', '59', '66', '73', '79', '86', '93', '100'])
    expect(pile[11]).toEqual({ exact: 79.38, etiquette: '79' })
  })
  it('passe d’un cran à l’autre, y compris depuis une charge hors cran', () => {
    expect(cranSuivant(pile, pile[10]!.exact)?.etiquette).toBe('79')
    expect(cranPrecedent(pile, pile[10]!.exact)?.etiquette).toBe('66')
    expect(cranSuivant(pile, 70)?.etiquette).toBe('73')
    expect(cranPrecedent(pile, 70)?.etiquette).toBe('66')
  })
  it('s’arrête aux deux bouts de la pile', () => {
    expect(cranPrecedent(pile, pile[0]!.exact)).toBeNull()
    expect(cranSuivant(pile, pile.at(-1)!.exact)).toBeNull()
  })
  it('intercale l’appoint sans dépasser la plaque suivante', () => {
    const c = avecAppoint(pile.slice(7, 9), { exact: 2.27, nombre: 3 })
    expect(c.map((x) => x.etiquette)).toEqual(['52', '54,4', '56,7', '59', '61,2', '63,5', '65,8'])
    const d = avecAppoint(pile.slice(7, 9), { exact: 2.27, nombre: 4 })
    expect(d.filter((x) => x.exact > 52.2 && x.exact < 58.9)).toHaveLength(2)
  })
  it('barre : à vide puis pas réguliers, sans erreur d’arrondi', () => {
    const c = cransReguliers(20, 2.5, 100)
    expect([c[0]?.etiquette, c[1]?.etiquette, c.at(-1)?.etiquette, c.length]).toEqual(['20', '22,5', '100', 33])
  })
  it('retrouve la valeur exacte quand on tape l’étiquette', () => {
    expect(chargeSaisie('79', pile)).toEqual({ exact: 79.38, etiquette: '79' })
    expect(chargeSaisie('41.5', pile)).toEqual({ exact: 41.5, etiquette: '41,5' })
    expect(chargeSaisie('', pile)).toBeNull()
    expect(chargeSaisie('abc', pile)).toBeNull()
  })
})
