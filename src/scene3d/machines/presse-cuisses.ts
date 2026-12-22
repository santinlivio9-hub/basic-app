import { Matrix4, Vector3 } from 'three'
import { Cable, sortie, type Poulie } from '../kit/cable.ts'
import { CAOUTCHOUC, CAPOT, CHASSIS, CHROME, MOUSSE, REGLAGE } from '../kit/matieres.ts'
import { dessinerPile, teteRepos, type Pile } from '../kit/pile.ts'
import { Piece, v } from '../kit/piece.ts'
import type { Pose } from '../mannequin/squelette.ts'
import { melange, type Modele } from './type.ts'

/*
 * Presse à cuisses assise. Le siège est fixe et incliné, le plateau est porté par deux biellettes parallèles :
 * il avance sans tourner, en montant un peu. Encombrement visé : 232 × 102 × 167 cm.
 */
const HANCHE = v(0, 0.5, 0)
const PENCHE = -0.75
/** Direction de poussée au milieu de la course, montante de 22°. */
const PENTE = 0.38
const U = v(0, Math.sin(PENTE), Math.cos(PENTE))
/** Du talon vers les orteils, le long du plateau. */
const H = v(0, Math.cos(PENTE), -Math.sin(PENTE))
/** Point du plateau sous les pieds, au milieu de la course. */
const MILIEU = v(0, 0.858, 0.7)
const BIELLE = 0.62
const COURSE = 0.29
const ANGLE = Math.asin(COURSE / 2 / BIELLE)
/** Point du bras arrière où le câble s'attache. */
const PRISE_CABLE = 0.36
const ECART = 0.13
const PILE: Pile = { x: 0.64, z: -0.24, hauteur: 1.67, plaques: 17, broche: 7 }

// Articulations hautes, sous et derrière le plateau. Les basses sont à une longueur de biellette, dans l'axe perpendiculaire à la poussée.
const HAUT1 = MILIEU.clone().addScaledVector(U, 0.1).addScaledVector(H, -0.13)
const HAUT2 = HAUT1.clone().add(v(0, 0.055, 0.2))
const BAS1 = HAUT1.clone().addScaledVector(H, -BIELLE)
const BAS2 = HAUT2.clone().addScaledVector(H, -BIELLE)

/** Déplacement du plateau : translation circulaire. */
function glisse(t: number): Vector3 {
  const a = melange(-ANGLE, ANGLE, t)
  return U.clone().multiplyScalar(BIELLE * Math.sin(a)).addScaledVector(H, BIELLE * (Math.cos(a) - 1))
}
/** Biellette dans son repère : Y vers le haut, Z dans le sens de la poussée. */
const bielle = (bas: Vector3, t: number) =>
  new Matrix4().makeTranslation(bas).multiply(new Matrix4().makeRotationX(melange(-ANGLE, ANGLE, t))).multiply(new Matrix4().makeBasis(v(1, 0, 0), H, U))

export function presseCuisses(): Modele {
  const fixe = new Piece()
  const plateau = new Piece()
  const arriere = new Piece()
  const avant = new Piece()
  const pile = new Piece()

  // Embase.
  for (const s of [-1, 1]) {
    fixe.tube([v(s * ECART, 0.03, -0.62), v(s * ECART, 0.03, 1.38)], CHASSIS, { l: 0.06, h: 0.05 })
    // Paliers bas des biellettes.
    for (const P of [BAS1, BAS2]) {
      fixe.tube([v(s * (ECART + 0.005), 0.04, P.z), v(s * (ECART + 0.005), P.y + 0.035, P.z)], CHASSIS, { l: 0.022, h: 0.09, haut: v(0, 0, 1) })
      fixe.cylindre(v(s * (ECART + 0.015), P.y, P.z), v(1, 0, 0), 0.026, 0.03, CAPOT, 0.003, 18)
    }
  }
  for (const [z, l] of [[-0.6, 0.3], [1.34, 0.26]] as const) {
    fixe.tube([v(-l, 0.03, z), v(l, 0.03, z)], CHASSIS, { l: 0.07, h: 0.05 })
    for (const s of [-1, 1]) fixe.bloc(new Matrix4().setPosition(s * (l - 0.05), 0.008, z), 0.09, 0.016, 0.1, 0.006, CAOUTCHOUC, undefined, 2, 1)
  }
  fixe.tube([v(-ECART, 0.03, -0.32), v(0.86, 0.03, -0.32)], CHASSIS, { l: 0.07, h: 0.05 })

  // Siège : berceau, coque inclinée, dossier parallèle au dos.
  fixe.tube([v(0, 0.045, 0.2), v(0, 0.32, 0.14), v(0, 0.33, -0.08)], CHASSIS, { l: 0.07, h: 0.07, conge: 0.12 })
  fixe.tube([v(0, 0.04, -0.6), v(0, 0.62, -0.66), v(0, 0.78, -0.55)], CHASSIS, { l: 0.07, h: 0.07, conge: 0.14 })
  const dos = new Matrix4().makeRotationX(PENCHE).setPosition(HANCHE)
  fixe.tube([v(0, 0.33, -0.06), v(0, 0.06, -0.24).applyMatrix4(dos), v(0, 0.74, -0.23).applyMatrix4(dos)], CHASSIS, { l: 0.07, h: 0.06, conge: 0.1 })
  fixe.coussin(dos.clone().multiply(new Matrix4().setPosition(0, 0.45, -0.17)), 0.36, 0.8, 0.08, MOUSSE, { bombe: 0.008, haut: 0.74 })
  fixe.coussin(new Matrix4().makeRotationX(-Math.PI / 2 - 0.24).setPosition(0, 0.367, 0.06), 0.4, 0.36, 0.08, MOUSSE, { bombe: 0.006, haut: 0.86 })

  // Poignées de maintien, de chaque côté du siège.
  const POIGNEE = v(0.29, 0.45, 0.13)
  const AXE_POIGNEE = v(0, 0.62, 0.78)
  for (const s of [-1, 1]) {
    const m = v(s, 1, 1)
    const p = (k: number) => POIGNEE.clone().addScaledVector(AXE_POIGNEE, k).multiply(m)
    fixe.barre([v(0, 0.3, 0.02), v(s * 0.2, 0.3, 0.02), p(-0.13), p(0.075)], 0.0125, CHROME, 0.05)
    fixe.boudin(p(0), AXE_POIGNEE, 0.0165, 0.14, CAOUTCHOUC, 16)
  }

  // Plateau, dans le repère du monde à mi-course : semelle striée, cadre, supports des biellettes.
  const face = new Matrix4().makeBasis(v(1, 0, 0), H, U)
  const P = (x: number, h: number, u: number) => MILIEU.clone().addScaledVector(H, h).addScaledVector(U, u).add(v(x, 0, 0))
  plateau.bloc(face.clone().setPosition(P(0, 0.02, 0.013)), 0.5, 0.44, 0.026, 0.012, CAOUTCHOUC, undefined, 3, 2)
  for (let i = -5; i <= 5; i++) plateau.plaque(face.clone().setPosition(P(0, 0.02 + i * 0.036, 0.002)), 0.44, 0.006, 0.006, 0.001, CAPOT)
  plateau.bloc(face.clone().setPosition(P(0, 0.02, 0.034)), 0.44, 0.38, 0.016, 0.006, CHASSIS, undefined, 2, 1)
  for (const s of [-1, 1]) {
    plateau.tube([P(s * 0.05, 0.12, 0.06), P(s * 0.05, -0.13, 0.075), HAUT2.clone().add(v(s * 0.05, 0, 0.02))], CHASSIS, { l: 0.03, h: 0.055, conge: 0.05, haut: U })
    for (const Q of [HAUT1, HAUT2]) plateau.cylindre(Q.clone().add(v(s * 0.05, 0, 0)), v(1, 0, 0), 0.028, 0.045, CAPOT, 0.003, 18)
  }
  // Réglage du départ : manette sous le plateau, accessible de la main.
  plateau.reglage(() => {
    plateau.barre([P(-0.12, -0.17, 0.05), P(-0.29, -0.17, 0.05), P(-0.29, 0, 0.05), P(-0.24, 0.02, 0.05)], 0.0095, REGLAGE, 0.035, 10)
    plateau.boudin(P(-0.29, -0.085, 0.05), H, 0.016, 0.1, REGLAGE, 14)
  })

  // Biellettes.
  for (const [q, x, l] of [[arriere, 0.085, 0.03], [avant, 0.085, 0.026]] as const) for (const s of [-1, 1]) {
    q.tube([v(s * x, -0.03, 0), v(s * x, BIELLE + 0.03, 0)], CHASSIS, { l, h: 0.06, haut: v(0, 0, 1) })
    for (const y of [0, BIELLE]) q.cylindre(v(s * x, y, 0), v(1, 0, 0), 0.03, 0.036, CHASSIS, 0.003, 18)
  }
  arriere.tube([v(-0.085, 0.3, 0), v(0.085, 0.3, 0)], CHASSIS, { l: 0.04, h: 0.05 })
  arriere.cylindre(v(0, PRISE_CABLE, 0), v(1, 0, 0), 0.011, 0.19, CHROME)

  dessinerPile(fixe, pile, PILE)

  const attache = (t: number) => v(0, PRISE_CABLE, 0).applyMatrix4(bielle(BAS1, t))
  const poulie: Poulie = { centre: v(0, 0.13, 0.36), rayon: 0.045, axe: v(1, 0, 0) }
  const zc = -0.32
  const c = new Cable(poulie, [sortie(poulie, v(0, 0, -1)), v(0, 0.085, zc), v(PILE.x, 0.085, zc), v(PILE.x, 1.57, zc), v(PILE.x, 1.57, PILE.z)], teteRepos(PILE), attache(0), 0.038)
  c.dessinerPoulies(fixe)
  for (const s of [-1, 1]) fixe.tube([v(s * 0.03, 0.04, 0.36), v(s * 0.03, 0.16, 0.36)], CHASSIS, { l: 0.012, h: 0.06, haut: v(0, 0, 1) })
  fixe.tube([v(-ECART, 0.03, 0.36), v(ECART, 0.03, 0.36)], CHASSIS, { l: 0.07, h: 0.05 })

  const appui = (t: number) => MILIEU.clone().add(glisse(t)).add(v(0.11, 0, 0))
  return {
    fixe,
    mobiles: [plateau, arriere, avant, pile],
    liaison: 0.6,
    reglages: ['Plateau'],
    azimut: -58,
    contacts: (t) => ({ main: POIGNEE.clone(), pied: appui(t) }),
    poser(t) {
      const a = attache(t)
      const levee = c.hauteur(a) - teteRepos(PILE)
      const pose: Pose = {
        bassin: HANCHE,
        penche: PENCHE,
        lombaires: 0.02,
        thorax: 0.03,
        cou: 0.12,
        tete: 0.1,
        epaule: { haut: -0.01, avant: 0.004 },
        main: { prise: POIGNEE, pouce: AXE_POIGNEE, dir: v(-0.25, -0.75, 0.6) },
        coude: v(0.75, -0.35, -0.55),
        pied: { appui: appui(t), dir: H.clone().add(v(0.1, 0, 0)), dessus: U.clone().negate() },
        genou: v(0.18, 1, -0.3),
      }
      const G = new Matrix4().setPosition(glisse(t))
      return { mobiles: [G, bielle(BAS1, t), bielle(BAS2, t), new Matrix4().setPosition(0, levee, 0)], cables: [c.points(a)], levee, pose }
    },
  }
}
