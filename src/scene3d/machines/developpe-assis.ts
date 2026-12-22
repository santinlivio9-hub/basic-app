import { Matrix4 } from 'three'
import { Cable, sortie, type Poulie } from '../kit/cable.ts'
import { CAOUTCHOUC, CAPOT, CHASSIS, CHROME, MOUSSE, REGLAGE } from '../kit/matieres.ts'
import { dessinerPile, teteRepos, type Pile } from '../kit/pile.ts'
import { Piece, v } from '../kit/piece.ts'
import type { Pose } from '../mannequin/squelette.ts'
import { enMiroir, melange, type Modele } from './type.ts'

/*
 * Développé assis convergent. Deux bras indépendants pivotent près du sol, de part et d'autre du siège.
 * Leur axe est tourné vers l'extérieur : les poignées se rapprochent en avançant.
 * Encombrement visé : 139 × 135 × 167 cm.
 */
const HANCHE = v(0, 0.545, 0)
const PENCHE = -0.14
const DEPART = v(0.4, 0.94, 0.17)
const ARRIVEE = v(0.275, 0.94, 0.56)
const PIVOT_Y = 0.42
const LEVIER = 0.25
const RAIL = 0.335
const PILE: Pile = { x: 0.75, z: -0.4, hauteur: 1.67, plaques: 16, broche: 6 }

const milieu = DEPART.clone().add(ARRIVEE).multiplyScalar(0.5)
const demiCourse = DEPART.distanceTo(ARRIVEE) / 2
const D = ARRIVEE.clone().sub(DEPART).normalize()
const AXE = v(0, 1, 0).cross(D).normalize()
const RAYON = Math.hypot(DEPART.y - PIVOT_Y, demiCourse)
const ANGLE = Math.asin(demiCourse / RAYON)
const PIVOT = v(milieu.x, PIVOT_Y, milieu.z)

/** Repère du bras : X le long de l'axe, vers l'extérieur ; Y vers la poignée ; Z dans le sens de la poussée. */
const bras = (t: number) =>
  new Matrix4().makeTranslation(PIVOT).multiply(new Matrix4().makeRotationAxis(AXE, melange(-ANGLE, ANGLE, t))).multiply(new Matrix4().makeBasis(AXE, v(0, 1, 0), D))

export function developpeAssis(): Modele {
  const fixe = new Piece()
  const gauche = new Piece()
  const pile = new Piece()

  // Embase : deux longerons où courent les câbles, réunis à l'arrière jusqu'à la pile.
  for (const s of [-1, 1]) {
    fixe.tube([v(s * RAIL, 0.03, -0.5), v(s * RAIL, 0.03, 0.86)], CHASSIS, { l: 0.075, h: 0.05 })
    for (const z of [-0.46, 0.82]) fixe.bloc(new Matrix4().setPosition(s * RAIL, 0.008, z), 0.12, 0.016, 0.1, 0.006, CAOUTCHOUC, undefined, 2, 1)
    // Support du pivot, à l'intérieur du bras.
    fixe.tube([v(s * 0.285, 0.04, PIVOT.z + 0.1), v(s * 0.285, 0.26, PIVOT.z), v(s * 0.285, PIVOT_Y + 0.02, PIVOT.z)], CHASSIS, { l: 0.045, h: 0.075, haut: v(0, 0, 1) })
    fixe.cylindre(v(s * 0.3, PIVOT_Y, PIVOT.z), v(1, 0, 0), 0.05, 0.075, CAPOT)
  }
  fixe.tube([v(-RAIL, 0.03, -0.49), v(0.97, 0.03, -0.49)], CHASSIS, { l: 0.075, h: 0.05 })
  fixe.tube([v(-RAIL, 0.03, 0.12), v(RAIL, 0.03, 0.12)], CHASSIS, { l: 0.075, h: 0.05 })
  // Colonne du dossier et montant du siège.
  fixe.tube([v(0, 0.04, -0.49), v(0, 0.42, -0.36), v(0, 1.12, -0.29)], CHASSIS, { l: 0.06, h: 0.09, conge: 0.2, haut: v(0, 0, 1) })
  fixe.tube([v(0, 0.55, -0.335), v(0, 0.36, -0.12), v(0, 0.36, 0.2)], CHASSIS, { l: 0.055, h: 0.06, conge: 0.09 })
  fixe.tube([v(0, 0.04, 0.12), v(0, 0.34, 0.12)], CHASSIS, { l: 0.07, h: 0.07, haut: v(0, 0, 1) })
  fixe.barre([v(0, 0.3, 0.12), v(0, 0.42, 0.12)], 0.024, CHROME)
  fixe.reglage(() => {
    fixe.barre([v(0.02, 0.4, 0.2), v(0.13, 0.4, 0.23), v(0.21, 0.385, 0.25)], 0.008, REGLAGE, 0.04, 8)
    fixe.boudin(v(0.225, 0.383, 0.255), v(1, -0.1, 0.25), 0.015, 0.075, REGLAGE, 14)
  })

  // Siège et dossier. Le dossier suit la ligne du dos, à la bonne distance des hanches.
  const dos = new Matrix4().makeRotationX(PENCHE).setPosition(HANCHE)
  fixe.coussin(dos.clone().multiply(new Matrix4().setPosition(0, 0.44, -0.172)), 0.31, 0.78, 0.075, MOUSSE, { bombe: 0.008, haut: 0.72 })
  fixe.bloc(dos.clone().multiply(new Matrix4().setPosition(0, 0.44, -0.214)), 0.2, 0.62, 0.02, 0.008, CAPOT, undefined, 2, 1)
  fixe.reglage(() => {
    fixe.coussin(new Matrix4().makeRotationX(-Math.PI / 2 + 0.02).setPosition(0, 0.414, 0.115), 0.4, 0.42, 0.075, MOUSSE, { bombe: 0.006, haut: 0.88 })
  })

  // Bras gauche, dans son repère : palier, tube coudé, poignée, levier du câble.
  gauche.cylindre(v(0.025, 0, 0), v(1, 0, 0), 0.055, 0.05, CHASSIS)
  gauche.tube([v(0.045, -0.02, 0), v(0.05, 0.2, 0), v(0.085, RAYON - 0.12, 0), v(0.085, RAYON + 0.05, 0)], CHASSIS, { l: 0.035, h: 0.06, conge: 0.25, haut: v(0, 0, 1) })
  gauche.barre([v(0.095, RAYON, 0), v(-0.075, RAYON, 0)], 0.0125, CHROME)
  gauche.cylindre(v(0.102, RAYON, 0), v(1, 0, 0), 0.017, 0.008, CAPOT, 0.002, 16)
  gauche.boudin(v(0, RAYON, 0), v(1, 0, 0), 0.0165, 0.135, CAOUTCHOUC, 16)
  gauche.barre([v(0.085, RAYON + 0.052, 0), v(0.085, RAYON + 0.15, 0.02)], 0.0165, CAOUTCHOUC)
  gauche.tube([v(0.03, 0.02, 0), v(0.012, -LEVIER - 0.012, 0)], CHASSIS, { l: 0.02, h: 0.05, haut: v(0, 0, 1) })
  gauche.cylindre(v(0, -LEVIER, 0), v(1, 0, 0), 0.012, 0.05, CHROME)
  // Réglage du départ : secteur percé et broche.
  gauche.revolution(v(0.058, 0, 0), v(1, 0, 0), [[0, -0.004], [0.075, -0.004], [0.075, 0.004], [0, 0.004]], CAPOT, 28)
  gauche.reglage(() => {
    gauche.cylindre(v(0.075, 0.055, 0), v(1, 0, 0), 0.007, 0.05, CHROME, 0.001, 10)
    gauche.boudin(v(0.108, 0.055, 0), v(1, 0, 0), 0.017, 0.032, REGLAGE, 16)
  })

  dessinerPile(fixe, pile, PILE)

  // Câbles : levier, renvoi avant, longeron, traverse arrière, tour, pile.
  const attache = (t: number) => v(0, -LEVIER, 0).applyMatrix4(bras(t))
  const cable = (cote: 1 | -1, x: number, z: number) => {
    const poulie: Poulie = { centre: v(cote * RAIL, 0.13, 0.79), rayon: 0.045, axe: v(1, 0, 0) }
    const c = new Cable(poulie, [sortie(poulie, v(0, 0, -1)), v(cote * RAIL, 0.085, z), v(x, 0.085, z), v(x, 1.57, z), v(x, 1.57, PILE.z)], teteRepos(PILE), attache(0).multiply(v(cote, 1, 1)), 0.038)
    c.dessinerPoulies(fixe)
    return c
  }
  const cg = cable(1, PILE.x - 0.022, -0.48)
  const cd = cable(-1, PILE.x + 0.022, -0.505)

  return {
    fixe,
    mobiles: [gauche, gauche.miroir(), pile],
    liaison: 0.5,
    reglages: ['Siège', 'Départ'],
    azimut: -38,
    contacts: (t) => ({ main: v(0, RAYON, 0).applyMatrix4(bras(t)), pied: v(0.15, 0, 0.53) }),
    poser(t) {
      const M = bras(t)
      const a = attache(t)
      const b = a.clone().multiply(v(-1, 1, 1))
      const levee = cg.hauteur(a) - teteRepos(PILE)
      const pose: Pose = {
        bassin: HANCHE,
        penche: PENCHE,
        lombaires: -0.03,
        thorax: 0.02,
        cou: 0.1,
        tete: 0.04,
        epaule: { haut: -0.008, avant: melange(-0.012, 0.022, t) },
        main: { prise: v(0, RAYON, 0).applyMatrix4(M), pouce: AXE.clone().negate(), dir: D.clone().multiplyScalar(0.7).add(v(0, 0.72, 0)) },
        coude: v(0.8, -0.55, melange(-0.5, -0.1, t)),
        pied: { appui: v(0.15, 0, 0.53), dir: v(0.12, 0, 1), dessus: v(0, 1, 0) },
        genou: v(0.1, 1, 0.6),
      }
      return { mobiles: [M, enMiroir(M), new Matrix4().setPosition(0, levee, 0)], cables: [cg.points(a), cd.points(b)], levee, pose }
    },
  }
}

