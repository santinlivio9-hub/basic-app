import { describe, expect, it } from 'vitest'
import { ALIMENTS } from '../catalogue/aliments.ts'
import { chercheurAliments } from '../mascotte/contexte.ts'
import { lireRepas } from './repasParle.ts'

const MIDI = new Date(2026, 5, 15, 12, 30).getTime()
const lire = (t: string) => lireRepas(t, MIDI, chercheurAliments(ALIMENTS))
const noms = (t: string) => lire(t).items.map((x) => [x.aliment.nom, x.g])

describe('repas racontés en détail', () => {
  it('un tacos détaillé : chaque ingrédient, la tortilla, et le poids total respecté', () => {
    const r = lire('Je me suis fait un tacos sauce samouraï harissa (bcp) avec de la sauce fromagère maison, deux grandes galettes, j’ai mis un cordon bleu et trois tenders, 5 nuggets et des frites ça pesait 800g au total')
    expect(r.items.map((x) => x.aliment.nom)).toEqual(['Sauce froide', 'Harissa', 'Sauce au fromage', 'Tortilla de blé', 'Cordon bleu', 'Escalope panée', 'Nuggets de poulet', 'Frites'])
    expect(r.inconnus).toEqual([])
    expect(r.total).toBe(800)
    expect(Math.abs(r.items.reduce((a, x) => a + x.g, 0) - 800)).toBeLessThan(6)
    expect(r.aValider).toBe(true)
    const kcal = r.items.reduce((a, x) => a + (x.aliment.kcal * x.g) / 100, 0)
    expect(kcal).toBeGreaterThan(1600); expect(kcal).toBeLessThan(2300)
  })
  it('un tacos sans galette citée en a quand même une ; sans détail, on ne devine pas', () => {
    expect(noms('j’ai mangé un tacos poulet frites')).toEqual([['Tortilla de blé', 60], ['Blanc de poulet cuit', 130], ['Frites', 150]])
    expect(lire('j’ai mangé un tacos')).toMatchObject({ items: [], inconnus: ['tacos'] })
  })
  it('un plat détaillé ne compte pas deux fois', () => {
    expect(noms('j’ai mangé un burger, dedans il y avait un steak, du cheddar et du pain').map((x) => x[0])).toEqual(['Steak haché 10 % cuit', 'Cheddar', 'Baguette'])
    expect(noms('j’ai mangé un burger avec des frites et un coca').map((x) => x[0])).toEqual(['Hamburger', 'Frites', 'Cola'])
  })
  it('le poids total ne touche pas aux quantités déjà données', () => {
    expect(noms('200 g de riz et du poulet, 350 g au total')).toEqual([['Riz blanc cuit', 200], ['Blanc de poulet cuit', 150]])
    expect(noms('j’ai mangé une pizza, ça pesait 520 g')).toEqual([['Pizza', 520]])
    expect(lire('j’ai mangé une pizza, ça pesait 520 g').aValider).toBe(false)
    expect(lire('riz et poulet, 0,6 kg en tout').total).toBe(600)
  })
  it('un repas simple se note sans demander, un repas à moitié compris se montre d’abord', () => {
    expect(lire('j’ai mangé 200 g de riz').aValider).toBe(false)
    expect(lire('j’ai mangé du riz et du zblorg')).toMatchObject({ inconnus: ['zblorg'], aValider: true })
  })
  it('galette veut dire riz soufflé, sauf autour d’un tacos', () => {
    expect(noms('j’ai mangé une galette')[0]![0]).toBe('Galette de riz complet')
    expect(noms('j’ai mangé un wrap avec une galette de riz').map((x) => x[0])).toContain('Galette de riz complet')
  })
  it('les sauces, le fast-food et les desserts courants', () => {
    for (const [t, nom] of [['de la sauce blanche', 'Sauce kebab'], ['un double cheese', 'Double cheeseburger'], ['une pizza 4 fromages', 'Pizza quatre fromages'], ['un hot dog', 'Hot-dog'], ['un tiramisu', 'Tiramisu'], ['3 samoussas', 'Samoussa'], ['un hachis parmentier', 'Hachis parmentier'], ['de la mayo', 'Mayonnaise']]) expect([t, noms(`j’ai mangé ${t}`)[0]?.[0]]).toEqual([t, nom])
  })
})
