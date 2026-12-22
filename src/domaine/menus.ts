import type { Macros, TypeRepas } from './nutrition.ts'
import { additionner, pour, REPAS } from './nutrition.ts'

export type Role = 'p' | 'e' | 'f'
export interface Exemple {
  id: string
  nom: string
  repas: TypeRepas
  sansViande?: true
  elements: [alimentId: string, grammes: number, role: Role][]
}
type AlimentMenu = Macros & { id: string; portion: { g: number } }
export interface RepasAdapte { exemple: Exemple; elements: { alimentId: string; g: number }[]; total: Macros }

const borner = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))

/**
 * Ajuste un repas d'exemple à une cible d'énergie et de protéines. L'accompagnement grossit un peu avec le repas ;
 * on résout ensuite les deux quantités qui comptent (source de protéines, source d'énergie), bornées pour rester
 * mangeables, puis on arrondit à 5 g.
 */
export function adapter(exemple: Exemple, cible: { kcal: number; p: number }, aliment: (id: string) => AlimentMenu | undefined): RepasAdapte | null {
  const l = exemple.elements.map(([id, g, role]) => ({ a: aliment(id), g, role }))
  if (l.some((x) => !x.a)) return null
  const de = (r: Role) => additionner(l.filter((x) => x.role === r).map((x) => pour(x.a!, x.g)))
  const P = de('p'), E = de('e'), base = de('f')
  const z = borner(cible.kcal / (P.kcal + E.kcal + base.kcal), 0.7, 1.7)
  const F = pour(base, 100 * z)
  const k = cible.kcal - F.kcal, p = cible.p - F.p
  const det = P.kcal * E.p - E.kcal * P.p
  let x = det ? borner((k * E.p - E.kcal * p) / det, 0.6, 2) : 1
  const y = borner((k - x * P.kcal) / E.kcal, 0.25, 2)
  // L'énergie est la priorité : ce que la borne des féculents n'a pas pu prendre revient à la source de protéines.
  x = borner((k - y * E.kcal) / P.kcal, 0.6, 2)
  const elements = l.map(({ a, g, role }) => ({ alimentId: a!.id, g: Math.max(5, Math.round((g * (role === 'p' ? x : role === 'e' ? y : z)) / 5) * 5) }))
  return { exemple, elements, total: additionner(elements.map((e) => pour(aliment(e.alimentId)!, e.g))) }
}

/** Une journée complète pour un quota : un repas de chaque type, au choix de la variante. */
export function journeeType(exemples: Exemple[], quota: { kcal: number; p: number }, variante: number, aliment: (id: string) => AlimentMenu | undefined): RepasAdapte[] {
  return (Object.keys(REPAS) as TypeRepas[]).flatMap((r) => {
    const choix = exemples.filter((e) => e.repas === r)
    const e = choix[variante % choix.length]
    const a = e && adapter(e, { kcal: quota.kcal * REPAS[r].part, p: quota.p * REPAS[r].part }, aliment)
    return a ? [a] : []
  })
}
