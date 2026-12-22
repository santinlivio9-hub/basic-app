import type { Charge } from './types.ts'

export const KG_PAR_LB = 0.45359237
const EPS = 0.05

export type Unite = 'kg' | 'lb'

const arrondi2 = (n: number) => Math.round(n * 100) / 100

/** « 79,4 » : au plus une décimale (deux pour 1,25), virgule française. */
export function nombreFr(n: number, decimales = 1): string {
  return n.toLocaleString('fr-FR', { maximumFractionDigits: decimales, useGrouping: false })
}

export function charge(exact: number, etiquette?: string): Charge {
  return { exact: arrondi2(exact), etiquette: etiquette ?? nombreFr(exact, 2) }
}

export interface ReglesPile {
  unite: Unite
  premier: number
  pas: number
  nombre: number
}

/** Crans d'une pile. Les plaques en livres gardent leur valeur exacte et s'affichent arrondies au kg. */
export function genererCrans({ unite, premier, pas, nombre }: ReglesPile): Charge[] {
  return Array.from({ length: Math.max(0, nombre) }, (_, i) => {
    const v = premier + i * pas
    return unite === 'lb' ? charge(v * KG_PAR_LB, nombreFr(v * KG_PAR_LB, 0)) : charge(v)
  })
}

/** Charges d'une barre ou d'une machine à disques : à vide, puis par pas réguliers. */
export function cransReguliers(vide: number, pas: number, max: number): Charge[] {
  if (pas <= 0) return [charge(vide)]
  return Array.from({ length: Math.floor((max - vide) / pas + EPS) + 1 }, (_, i) => charge(vide + i * pas))
}

export interface Appoint {
  exact: number
  nombre: number
}

/** Intercale le poids d'appoint entre les plaques, sans jamais dépasser la plaque suivante. */
export function avecAppoint(crans: Charge[], appoint?: Appoint | null): Charge[] {
  if (!appoint || appoint.nombre < 1 || appoint.exact <= 0) return crans
  return crans.flatMap((c, i) => {
    const suivant = crans[i + 1]?.exact ?? Infinity
    const extra: Charge[] = []
    for (let k = 1; k <= appoint.nombre; k++) {
      const v = c.exact + k * appoint.exact
      if (v < suivant - EPS) extra.push(charge(v, nombreFr(v, 1)))
    }
    return [c, ...extra]
  })
}

export const memeCharge = (a: Charge | null, b: Charge | null): boolean =>
  a !== null && b !== null && Math.abs(a.exact - b.exact) < EPS

export function cranSuivant(crans: Charge[], exact: number): Charge | null {
  return crans.find((c) => c.exact > exact + EPS) ?? null
}

export function cranPrecedent(crans: Charge[], exact: number): Charge | null {
  return crans.findLast((c) => c.exact < exact - EPS) ?? null
}

/** Relit une saisie au clavier : si elle correspond à une étiquette, on retrouve la valeur exacte du cran. */
export function chargeSaisie(texte: string, crans: Charge[]): Charge | null {
  const net = texte.trim().replace('.', ',')
  const n = Number(net.replace(',', '.'))
  if (net === '' || !Number.isFinite(n) || n < 0) return null
  return crans.find((c) => c.etiquette === net) ?? crans.find((c) => Math.abs(c.exact - n) < EPS) ?? charge(n)
}
