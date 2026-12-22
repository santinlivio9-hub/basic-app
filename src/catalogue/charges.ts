import { avecAppoint, charge, cransReguliers, genererCrans, type Appoint } from '../domaine/crans.ts'
import type { Charge } from '../domaine/types.ts'
import type { Machine } from './types.ts'

/** Ce que l'utilisateur a mesuré ou réglé sur une machine de son club. */
export interface ReglageMachine {
  clubId: string
  machineId: string
  /** « Siège » → « 4 ». */
  valeurs: Record<string, string>
  note: string
  /** Crans relevés sur la pile. Absents : on utilise ceux du catalogue, à vérifier. */
  crans?: Charge[]
  appoint?: Appoint | null
  /** Charge à vide et pas des machines à disques. */
  vide?: number
  pas?: number
}

/** Toutes les charges possibles sur une machine, de la plus légère à la plus lourde. */
export function cransDe(m: Machine, r?: ReglageMachine): Charge[] {
  if (r?.crans?.length) return avecAppoint(r.crans, r.appoint)
  const c = m.charges
  switch (c.mode) {
    case 'pile': return avecAppoint(genererCrans(c.regles), r?.appoint)
    case 'disques': return cransReguliers(r?.vide ?? c.vide ?? 0, r?.pas ?? c.pas, c.max)
    case 'liste': return c.valeurs.map((v) => charge(v))
    case 'corps': return cransReguliers(0, r?.pas ?? c.pas, c.max)
    case 'aucune': return []
  }
}

/** Charge à vide connue ? Sinon les totaux ne comptent que les disques, et l'appli le dit. */
export function chargeAVide(m: Machine, r?: ReglageMachine): number | null {
  return m.charges.mode === 'disques' ? (r?.vide ?? m.charges.vide) : null
}

export const chargesAVerifier = (m: Machine, r?: ReglageMachine): boolean =>
  !r?.crans?.length && (m.charges.mode === 'pile' || m.charges.mode === 'liste')
