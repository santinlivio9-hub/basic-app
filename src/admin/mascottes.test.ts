import { describe, expect, it } from 'vitest'
import { LOOK_DEFAUT, TENUES } from '../mascotte/garderobe.ts'
import { decrire, lireLignes, personnalisee, type LigneMascotte } from './mascottes.ts'

const heros = { ...LOOK_DEFAUT.rato.habits, ...TENUES.find((t) => t.id === 'heros')!.habits }
const ligne = (x: Partial<LigneMascotte>): LigneMascotte => ({ user_id: 'a', nom_table: 'mascotte', perso: 'rato', habits: { livio: LOOK_DEFAUT.livio.habits, rato: heros }, nom: null, ...x })

describe('mascottes des inscrits', () => {
  it('range les deux tenues et celles gardées par personne', () => {
    const m = lireLignes([ligne({}), ligne({ nom_table: 'tenues', habits: heros, nom: 'Samedi' }), ligne({ user_id: 'b', habits: {} })])
    expect(m.get('a')).toMatchObject({ actif: 'rato', portees: [{ perso: 'livio', origine: true }, { perso: 'rato', origine: false }], gardees: [{ nom: 'Samedi', perso: 'rato' }] })
    expect(personnalisee(m.get('a'))).toBe(true)
    expect(personnalisee(m.get('b'))).toBe(false)
    expect(personnalisee(undefined)).toBe(false)
  })
  it('résiste à un contenu abîmé ou à un habit inconnu', () => {
    const m = lireLignes([ligne({ perso: 7, habits: 'x' }), ligne({ nom_table: 'tenues', perso: null, habits: null }), ligne({ user_id: 'b', habits: { livio: { hauts: 'disparu', bas: 3 }, rato: [1] } })])
    expect(m.get('a')).toMatchObject({ actif: 'livio', gardees: [] })
    expect(m.get('a')!.portees.every((p) => p.origine)).toBe(true)
    expect(() => decrire(m.get('b')!.portees[0]!)).not.toThrow()
  })
  it('nomme la tenue, puis ce qui a été changé sur la tête', () => {
    expect(decrire({ perso: 'rato', habits: heros, origine: false })).toBe('Super-héros')
    expect(decrire({ perso: 'rato', habits: { ...heros, couleurs: 'blond' }, origine: false })).toMatch(/^Super-héros, cheveux blond/)
    expect(decrire({ perso: 'rato', habits: { ...heros, chapeaux: 'cowboy' }, origine: false })).toMatch(/, .+, /)
  })
})
