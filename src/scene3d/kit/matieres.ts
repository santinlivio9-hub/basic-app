/** Une matière est écrite dans les sommets : toute la machine se dessine donc avec un seul matériau. */
export interface Matiere {
  couleur: number
  rugosite: number
  metal: number
}

/** Châssis orange, sellerie anthracite, pile noire, câbles gris. */
export const CHASSIS: Matiere = { couleur: 0xff6a00, rugosite: 0.62, metal: 0.35 }
export const CAPOT: Matiere = { couleur: 0x26262a, rugosite: 0.5, metal: 0.15 }
export const MOUSSE: Matiere = { couleur: 0x3b3b41, rugosite: 0.72, metal: 0 }
export const CAOUTCHOUC: Matiere = { couleur: 0x1d1d20, rugosite: 0.8, metal: 0 }
export const CHROME: Matiere = { couleur: 0xdededf, rugosite: 0.22, metal: 0.9 }
export const FONTE: Matiere = { couleur: 0x161618, rugosite: 0.42, metal: 0.3 }
export const CABLE: Matiere = { couleur: 0xb2b2b8, rugosite: 0.5, metal: 0 }
/** Tout ce qui se règle à la main est blanc, et seulement cela. Le bouton « Réglages » le passe en orange. */
export const REGLAGE: Matiere = { couleur: 0xf4f4f6, rugosite: 0.4, metal: 0 }
