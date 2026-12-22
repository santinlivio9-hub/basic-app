/** Une matière est écrite dans les sommets : toute la machine se dessine donc avec un seul matériau. */
export interface Matiere {
  couleur: number
  rugosite: number
  metal: number
}

export const CHASSIS: Matiere = { couleur: 0xa8a197, rugosite: 0.42, metal: 0.35 }
export const CAPOT: Matiere = { couleur: 0x4a4540, rugosite: 0.6, metal: 0.1 }
export const MOUSSE: Matiere = { couleur: 0x35302c, rugosite: 0.72, metal: 0 }
export const CAOUTCHOUC: Matiere = { couleur: 0x262321, rugosite: 0.85, metal: 0 }
export const CHROME: Matiere = { couleur: 0xe2dfd9, rugosite: 0.22, metal: 0.9 }
export const FONTE: Matiere = { couleur: 0x5a544e, rugosite: 0.5, metal: 0.45 }
export const CABLE: Matiere = { couleur: 0x191716, rugosite: 0.5, metal: 0.1 }
/** Tout ce qui se règle à la main est en laiton, et seulement cela. */
export const REGLAGE: Matiere = { couleur: 0xe6bc3c, rugosite: 0.4, metal: 0.25 }
