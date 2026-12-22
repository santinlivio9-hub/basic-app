import { Matrix4 } from 'three'
import { Cable, sortie, type Poulie } from '../kit/cable.ts'
import { CAOUTCHOUC, CAPOT, CHASSIS, CHROME, MOUSSE, REGLAGE } from '../kit/matieres.ts'
import { dessinerPile, teteRepos, type Pile } from '../kit/pile.ts'
import { Piece, v } from '../kit/piece.ts'
import type { Pose } from '../mannequin/squelette.ts'
import { enMiroir, melange, type Modele } from './type.ts'

/*
 * Tirage vertical divergent. Deux bras pivotent en haut d'un mât placé devant l'utilisateur et passent au-dessus de lui.
 * Les poignées s'écartent en descendant. Encombrement visé : 155 × 150 × 188 cm.
 */
const HANCHE = v(0, 0.585, 0)
const DEPART = v(0.3, 1.735, 0.05)
const ARRIVEE = v(0.4, 1.14, 0.11)
const ENTRAXE = 0.68
const LEVIER = 0.25
const PILE: Pile = { x: 0.76, z: 0.3, hauteur: 1.67, plaques: 16, broche: 7 }

const milieu = DEPART.clone().add(ARRIVEE).multiplyScalar(0.5)
const C = ARRIVEE.clone().sub(DEPART).normalize()
// Le pivot est devant, à l'horizontale du milieu de la course.
const devant = v(0, 0, 1).addScaledVector(C, -C.z).normalize()
const PIVOT = milieu.clone().addScaledVector(devant, ENTRAXE)
const R = devant.clone().negate()
const AXE = R.clone().cross(C).normalize()
const demiCourse = DEPART.distanceTo(ARRIVEE) / 2
const RAYON = Math.hypot(ENTRAXE, demiCourse)
const ANGLE = Math.atan2(demiCourse, ENTRAXE)
const RAIL = PIVOT.x

/** Repère du bras : X vers l'intérieur, Y du pivot vers la poignée, Z dans le sens de la descente. */
const bras = (t: number) =>
  new Matrix4().makeTranslation(PIVOT).multiply(new Matrix4().makeRotationAxis(AXE, melange(-ANGLE, ANGLE, t))).multiply(new Matrix4().makeBasis(AXE, R, C))

export function tirageVertical(): Modele {
  const fixe = new Piece()
  const gauche = new Piece()
  const pile = new Piece()

  for (const s of [-1, 1]) {
    fixe.tube([v(s * RAIL, 0.03, 0.18), v(s * RAIL, 0.03, 1.06)], CHASSIS, { l: 0.075, h: 0.05 })
    for (const z of [0.22, 1.02]) fixe.bloc(new Matrix4().setPosition(s * RAIL, 0.008, z), 0.12, 0.016, 0.1, 0.006, CAOUTCHOUC, undefined, 2, 1)
    fixe.cylindre(v(s * (RAIL - 0.045), PIVOT.y, PIVOT.z), v(1, 0, 0), 0.05, 0.07, CAPOT)
  }
  fixe.tube([v(-RAIL, 0.03, 0.19), v(0.97, 0.03, 0.19)], CHASSIS, { l: 0.075, h: 0.05 })
  fixe.tube([v(-RAIL, 0.03, 0.82), v(RAIL, 0.03, 0.82)], CHASSIS, { l: 0.075, h: 0.05 })
  fixe.tube([v(0, 0.03, -0.26), v(0, 0.03, 0.84)], CHASSIS, { l: 0.075, h: 0.05 })
  fixe.bloc(new Matrix4().setPosition(0, 0.008, -0.22), 0.14, 0.016, 0.1, 0.006, CAOUTCHOUC, undefined, 2, 1)
  // Mât.
  fixe.tube([v(0, 0.04, 0.82), v(0, 0.8, 0.8), v(0, PIVOT.y + 0.02, PIVOT.z + 0.04)], CHASSIS, { l: 0.075, h: 0.11, conge: 0.3, haut: v(0, 0, 1) })

  // Potence : un seul tube cintré, d'un pivot à l'autre.
  const x = RAIL - 0.05
  fixe.tube([v(-x, PIVOT.y, PIVOT.z), v(-0.14, PIVOT.y - 0.01, PIVOT.z), v(0, PIVOT.y - 0.15, PIVOT.z + 0.015), v(0.14, PIVOT.y - 0.01, PIVOT.z), v(x, PIVOT.y, PIVOT.z)], CHASSIS, { l: 0.07, h: 0.055, conge: 0.1 })

  // Siège réglable.
  fixe.tube([v(0, 0.04, 0), v(0, 0.36, 0)], CHASSIS, { l: 0.075, h: 0.075, haut: v(0, 0, 1) })
  fixe.barre([v(0, 0.34, 0), v(0, 0.47, 0)], 0.026, CHROME)
  fixe.reglage(() => {
    fixe.coussin(new Matrix4().makeRotationX(-Math.PI / 2 + 0.1).setPosition(0, 0.45, 0.045), 0.42, 0.4, 0.075, MOUSSE, { bombe: 0.006, haut: 0.84 })
  })
  fixe.reglage(() => {
    fixe.barre([v(0.02, 0.415, 0.02), v(0.13, 0.415, 0.05), v(0.2, 0.405, 0.06)], 0.008, REGLAGE, 0.04, 8)
    fixe.boudin(v(0.22, 0.403, 0.063), v(1, -0.08, 0.1), 0.015, 0.075, REGLAGE, 14)
  })

  // Boudins qui calent les cuisses, sur leur support réglable.
  const B = v(0, 0.683, 0.235)
  fixe.tube([v(0, 0.92, 0.79), v(0, 0.86, 0.5), v(0, B.y + 0.03, B.z + 0.03)], CHASSIS, { l: 0.05, h: 0.06, conge: 0.15 })
  fixe.tube([v(0, 0.7, 0.79), v(0, 0.98, 0.785)], CAPOT, { l: 0.1, h: 0.14, haut: v(0, 0, 1) })
  fixe.barre([v(-0.27, B.y, B.z), v(0.27, B.y, B.z)], 0.014, CHROME)
  fixe.reglage(() => {
    for (const s of [-1, 1]) fixe.boudin(v(s * 0.155, B.y, B.z), v(1, 0, 0), 0.066, 0.22, MOUSSE)
  })
  fixe.reglage(() => {
    fixe.cylindre(v(0.075, 0.93, 0.79), v(1, 0, 0), 0.008, 0.06, CHROME, 0.001, 10)
    fixe.boudin(v(0.115, 0.93, 0.79), v(1, 0, 0), 0.02, 0.036, REGLAGE, 16)
  })

  // Bras gauche : palier, tube, poignée ramenée vers l'intérieur, levier devant le pivot.
  gauche.cylindre(v(-0.03, 0, 0), v(1, 0, 0), 0.056, 0.055, CHASSIS)
  gauche.tube([v(-0.05, -0.04, 0), v(-0.055, 0.25, -0.03), v(-0.095, RAYON - 0.16, -0.05), v(-0.095, RAYON + 0.02, 0)], CHASSIS, { l: 0.035, h: 0.065, conge: 0.25, haut: v(0, 0, 1) })
  gauche.barre([v(-0.1, RAYON, 0), v(0.08, RAYON, 0)], 0.0125, CHROME)
  gauche.cylindre(v(-0.112, RAYON, 0), v(1, 0, 0), 0.017, 0.008, CAPOT, 0.002, 16)
  gauche.boudin(v(0, RAYON, 0), v(1, 0, 0), 0.0165, 0.14, CAOUTCHOUC, 16)
  gauche.tube([v(-0.02, 0.02, 0), v(-0.012, -LEVIER - 0.012, 0)], CHASSIS, { l: 0.02, h: 0.055, haut: v(0, 0, 1) })
  gauche.cylindre(v(0, -LEVIER, 0), v(1, 0, 0), 0.012, 0.05, CHROME)

  dessinerPile(fixe, pile, PILE)

  const attache = (t: number) => v(0, -LEVIER, 0).applyMatrix4(bras(t))
  const zAvant = PIVOT.z + LEVIER * Math.cos(ANGLE)
  const cable = (cote: 1 | -1, x: number, z: number) => {
    const poulie: Poulie = { centre: v(cote * RAIL, 0.13, zAvant - 0.045), rayon: 0.045, axe: v(1, 0, 0) }
    const c = new Cable(poulie, [sortie(poulie, v(0, 0, -1)), v(cote * RAIL, 0.085, z), v(x, 0.085, z), v(x, 1.57, z), v(x, 1.57, PILE.z)], teteRepos(PILE), attache(0).multiply(v(cote, 1, 1)), 0.038)
    c.dessinerPoulies(fixe)
    return c
  }
  const cg = cable(1, PILE.x - 0.022, 0.22)
  const cd = cable(-1, PILE.x + 0.022, 0.195)

  return {
    fixe,
    mobiles: [gauche, gauche.miroir(), pile],
    liaison: 0.55,
    reglages: ['Siège', 'Boudins'],
    // Vue de derrière : c'est le dos qui travaille.
    azimut: -138,
    contacts: (t) => ({ main: v(0, RAYON, 0).applyMatrix4(bras(t)), pied: v(0.15, 0, 0.5) }),
    poser(t) {
      const M = bras(t)
      const a = attache(t)
      const b = a.clone().multiply(v(-1, 1, 1))
      const levee = cg.hauteur(a) - teteRepos(PILE)
      const pose: Pose = {
        bassin: HANCHE,
        penche: melange(-0.08, -0.14, t),
        lombaires: melange(0, -0.04, t),
        thorax: melange(-0.02, -0.07, t),
        cou: melange(0.02, 0.1, t),
        tete: melange(-0.04, 0.04, t),
        epaule: { haut: melange(0.052, -0.012, t), avant: melange(0.012, -0.014, t), dedans: melange(0.02, 0, t) },
        main: { prise: v(0, RAYON, 0).applyMatrix4(M), pouce: AXE, dir: v(melange(0.12, 0.05, t), 1, melange(0.12, 0.3, t)) },
        coude: v(melange(0.9, 0.55, t), melange(-0.1, -0.6, t), melange(0.35, -0.28, t)),
        pied: { appui: v(0.15, 0, 0.5), dir: v(0.12, 0, 1), dessus: v(0, 1, 0) },
        genou: v(0.1, 1, 0.6),
      }
      return { mobiles: [M, enMiroir(M), new Matrix4().setPosition(0, levee, 0)], cables: [cg.points(a), cd.points(b)], levee, pose }
    },
  }
}
