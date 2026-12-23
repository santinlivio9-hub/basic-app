import { Matrix4, type Vector3 } from 'three'
import type { Piece } from '../kit/piece.ts'
import type { Pose } from '../mannequin/squelette.ts'

/** Position de la machine et du corps à un instant du mouvement. */
export interface Instant {
  /** Une matrice par pièce mobile, dans le même ordre. */
  mobiles: Matrix4[]
  cables: Vector3[][]
  /** Hauteur dont la pile est soulevée, en mètres. */
  levee: number
  pose: Pose
}

/** Une machine : des pièces fixes, des pièces mobiles, et une fonction de pose. */
export interface Modele {
  fixe: Piece
  mobiles: Piece[]
  /** `t` va de 0 (départ) à 1 (arrivée). */
  poser(t: number): Instant
  /** Moment du mouvement où la peau est fabriquée. */
  liaison: number
  /** Réglages montrés en 3D, avec les noms du catalogue. */
  reglages: string[]
  /** Direction de la vue trois quarts, en degrés depuis la face, positif vers la gauche du corps. */
  azimut: number
  /** Autre angle quand une mascotte est dessus et qu'un disque cacherait son visage. */
  azimutVisage?: number
  /** Points où la machine doit toucher le corps, calculés sans passer par le corps. */
  contacts(t: number): { main: Vector3; pied: Vector3; /** Côté droit, s'il diffère. */ mainD?: Vector3; piedD?: Vector3 }
  /** « pile » : la charge se règle à la broche. */
  charge?: 'pile' | 'autre'
  /** Durée d'un tour, en secondes, quand le mouvement tourne en rond au lieu de faire l'aller-retour. */
  cycle?: number
  /** Mains ou pieds qui ne tiennent rien : posés sur le corps, ou calés par un boudin. */
  mainsLibres?: boolean
  piedsLibres?: boolean
}

const S = new Matrix4().makeScale(-1, 1, 1)
/** La même transformation de l'autre côté du plan médian. */
export const enMiroir = (m: Matrix4): Matrix4 => new Matrix4().multiplyMatrices(S, m).multiply(S)

export const melange = (a: number, b: number, t: number): number => a + (b - a) * t
