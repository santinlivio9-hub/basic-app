import { Matrix4, Vector3 } from 'three'
import { v } from '../kit/piece.ts'

/*
 * Mannequin de 1,75 m, longueurs tirées des proportions usuelles (Winter).
 * Tronc : X vers la gauche du corps, Y vers le haut, Z vers l'avant.
 * Membres : Y de la racine vers le bout, Z vers la face avant (biceps, quadriceps, paume, dessus du pied).
 */
export const LONGUEURS = { bras: 0.318, avantBras: 0.262, cuisse: 0.43, tibia: 0.425 } as const

const TRONC = ['bassin', 'lombaires', 'thorax', 'cou', 'tete'] as const
const COTE = ['clavicule', 'bras', 'avantBras', 'main', 'cuisse', 'tibia', 'pied'] as const
export type OsTronc = (typeof TRONC)[number]
export type OsCote = (typeof COTE)[number]
export type Os = OsTronc | `${OsCote}${'G' | 'D'}`
export const OS: Os[] = [...TRONC, ...COTE.flatMap((o) => [`${o}G`, `${o}D`] as Os[])]
export const estTronc = (o: string): o is OsTronc => (TRONC as readonly string[]).includes(o)

/** Os voisins : la peau d'un os ne suit que lui et ses voisins. */
export const VOISINS: [OsTronc | OsCote, OsTronc | OsCote][] = [
  ['bassin', 'lombaires'], ['lombaires', 'thorax'], ['thorax', 'cou'], ['cou', 'tete'],
  ['thorax', 'clavicule'], ['cou', 'clavicule'], ['clavicule', 'bras'], ['thorax', 'bras'], ['bras', 'avantBras'], ['avantBras', 'main'],
  ['bassin', 'cuisse'], ['cuisse', 'tibia'], ['tibia', 'pied'],
]

/** Centre de la poignée serrée, dans le repère de la main. */
export const PRISE = v(0, 0.077, 0.03)
/** Point de la semelle sous l'avant du pied, et hauteur de la cheville au-dessus de la semelle. */
export const SEMELLE = 0.078
export const APPUI = v(0, 0.085, -SEMELLE)

/** Appuis d'un côté du corps, en coordonnées du monde. */
export interface Cote {
  epaule?: { haut: number; avant: number; dedans?: number }
  main: { prise: Vector3; pouce: Vector3; dir: Vector3 }
  coude: Vector3
  pied: { appui: Vector3; dir: Vector3; dessus: Vector3 }
  genou: Vector3
}

export interface Pose {
  /** Milieu des hanches, dans le plan médian. */
  bassin: Vector3
  /** Flexions vers l'avant, en radians. La première est par rapport à la verticale, les autres par rapport à l'os d'avant. */
  penche: number
  lombaires: number
  thorax: number
  cou: number
  tete: number
  /** Déplacement de l'épaule par rapport au repos, en mètres. */
  epaule?: { haut: number; avant: number; dedans?: number }
  /** Côté gauche (x > 0). Le côté droit est son miroir. */
  main: { prise: Vector3; /** De l'auriculaire vers le pouce. */ pouce: Vector3; /** Du poignet vers les phalanges. */ dir: Vector3 }
  coude: Vector3
  pied: { appui: Vector3; dir: Vector3; dessus: Vector3 }
  genou: Vector3
  /** Rotation autour de la colonne, en radians, positive vers la gauche du corps. */
  torsion?: { bassin?: number; lombaires?: number; thorax?: number }
  /** Côté droit (x < 0), s'il ne fait pas la même chose que le gauche. */
  droite?: Partial<Cote>
}

export interface Squelette {
  os: Record<Os, Matrix4>
  /** De combien les membres sont trop courts pour atteindre leur appui, en mètres. 0 si tout est atteint. */
  manque: number
}

const MIROIR = new Matrix4().makeScale(-1, 1, 1)
const miroir = (m: Matrix4) => new Matrix4().multiplyMatrices(MIROIR, m).multiply(MIROIR)

function base(origine: Vector3, y: Vector3, z: Vector3): Matrix4 {
  const Y = y.clone().normalize()
  const Z = z.clone().addScaledVector(Y, -z.dot(Y)).normalize()
  return new Matrix4().makeBasis(Y.clone().cross(Z), Y, Z).setPosition(origine)
}

/** Deux os de longueurs connues entre deux points : la loi des cosinus place l'articulation, `pole` choisit son côté. */
function deuxOs(a: Vector3, c: Vector3, l1: number, l2: number, pole: Vector3, avant: 1 | -1) {
  const d = c.clone().sub(a)
  const L = d.length()
  const u = d.divideScalar(L)
  const portee = (l1 + l2) * 0.9995
  const l = Math.min(L, portee)
  const p = pole.clone().addScaledVector(u, -pole.dot(u)).normalize()
  const cos = (l1 * l1 + l * l - l2 * l2) / (2 * l1 * l)
  const b = a.clone().addScaledVector(u, l1 * cos).addScaledVector(p, l1 * Math.sqrt(Math.max(0, 1 - cos * cos)))
  const bout = L > portee ? a.clone().addScaledVector(u, l) : c.clone()
  const z = p.multiplyScalar(avant)
  return { haut: base(a, b.clone().sub(a), z), bas: base(b, bout.clone().sub(b), z), bout, manque: Math.max(0, L - portee) }
}

export function resoudre(p: Pose): Squelette {
  const os = {} as Record<Os, Matrix4>
  const tour = (angle = 0) => new Matrix4().makeRotationY(angle)
  const bassin = new Matrix4().makeRotationX(p.penche).multiply(tour(p.torsion?.bassin)).setPosition(p.bassin)
  const enfant = (parent: Matrix4, y: number, z: number, angle: number, torsion = 0) => parent.clone().multiply(new Matrix4().makeRotationX(angle).multiply(tour(torsion)).setPosition(0, y, z))
  os.bassin = bassin
  os.lombaires = enfant(bassin, 0.1, -0.015, p.lombaires, p.torsion?.lombaires)
  os.thorax = enfant(os.lombaires, 0.15, 0, p.thorax, p.torsion?.thorax)
  os.cou = enfant(os.thorax, 0.27, -0.015, p.cou)
  os.tete = enfant(os.cou, 0.09, 0.012, p.tete)

  const gauche = membres(os.thorax, bassin, p)
  let droite = gauche
  if (p.droite || p.torsion) {
    // Le côté droit se résout dans le miroir, avec les mêmes règles que le gauche.
    const m = (q: Vector3) => v(-q.x, q.y, q.z)
    const d = p.droite ?? {}
    const main = d.main && { prise: m(d.main.prise), pouce: m(d.main.pouce), dir: m(d.main.dir) }
    const pied = d.pied && { appui: m(d.pied.appui), dir: m(d.pied.dir), dessus: m(d.pied.dessus) }
    droite = membres(miroir(os.thorax), miroir(bassin), {
      epaule: d.epaule ?? p.epaule, main: main ?? p.main, coude: d.coude ? m(d.coude) : p.coude, pied: pied ?? p.pied, genou: d.genou ? m(d.genou) : p.genou,
    })
  }
  for (const o of COTE) {
    os[`${o}G`] = gauche.os[o]
    os[`${o}D`] = miroir(droite.os[o])
  }
  return { os, manque: Math.max(gauche.manque, droite.manque) }
}

/** Bras et jambe d'un côté, depuis leurs appuis. */
function membres(thorax: Matrix4, bassin: Matrix4, p: Omit<Cote, 'epaule'> & { epaule?: Cote['epaule'] | undefined }): { os: Record<OsCote, Matrix4>; manque: number } {
  const e = p.epaule ?? { haut: 0, avant: 0 }
  const clavicule = thorax.clone().multiply(new Matrix4().setPosition(0.176 - (e.dedans ?? 0), 0.222 + e.haut, -0.008 + e.avant))
  // La poignée commande : l'axe du poing est exactement le sien, la main bascule autour.
  const pouce = p.main.pouce.clone().normalize()
  const dir = p.main.dir.clone().addScaledVector(pouce, -p.main.dir.dot(pouce))
  const main = base(v(0, 0, 0), dir, dir.clone().cross(pouce))
  main.setPosition(p.main.prise.clone().sub(PRISE.clone().applyMatrix4(main)))
  const bras = deuxOs(new Vector3().setFromMatrixPosition(clavicule), new Vector3().setFromMatrixPosition(main), LONGUEURS.bras, LONGUEURS.avantBras, p.coude, -1)
  main.setPosition(bras.bout)

  const pied = base(v(0, 0, 0), p.pied.dir, p.pied.dessus)
  pied.setPosition(p.pied.appui.clone().sub(APPUI.clone().applyMatrix4(pied)))
  const hanche = v(0.088, -0.005, 0).applyMatrix4(bassin)
  const jambe = deuxOs(hanche, new Vector3().setFromMatrixPosition(pied), LONGUEURS.cuisse, LONGUEURS.tibia, p.genou, 1)
  pied.setPosition(jambe.bout)

  return {
    os: { clavicule, bras: bras.haut, avantBras: bras.bas, main, cuisse: jambe.haut, tibia: jambe.bas, pied },
    manque: Math.max(bras.manque, jambe.manque),
  }
}

export const angleEntre = (a: Vector3, b: Vector3, c: Vector3): number => a.clone().sub(b).angleTo(c.clone().sub(b))
