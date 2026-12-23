import { Bone, Group, Matrix4, Mesh, Skeleton, SkinnedMesh, Vector3, type BufferGeometry, type Object3D } from 'three'
import type { Efforts } from '../catalogue/chefs.ts'
import { MaillageCables } from './kit/cable.ts'
import type { Etat } from './cycle.ts'
import { MODELES_3D } from './machines/index.ts'
import type { Modele } from './machines/type.ts'
import { materiauCorps, materiauMachine, type Teintes, type Uniformes } from './materiaux.ts'
import { ecorcher } from './mannequin/ecorche.ts'
import { maillerCorps } from './mannequin/maillage.ts'
import { OS, resoudre, type Squelette } from './mannequin/squelette.ts'

export interface Scene3D {
  groupe: Group
  modele: Modele
  /** Le mannequin de cette machine, fabriqué au premier appel. */
  ecorche(): Occupant
  /** Change d'utilisateur sans refaire la machine. Celui qui part n'est pas libéré. */
  installer(o: Occupant): void
  /** Place toute la scène à cet avancement du mouvement, de 0 à 1. */
  poser(t: number): void
  uniformes: Uniformes
  /** Points de la machine au départ et à l'arrivée, pour le cadrage. */
  points: Vector3[]
  liberer(): void
}

/** Qui utilise la machine : le mannequin, ou une mascotte qui suit le même squelette. */
export interface Occupant {
  objet: Object3D
  suivre(s: Squelette): void
  /** Points à garder dans l'image pour cette pose. */
  points(s: Squelette): Vector3[]
  /** Vie entre deux images : visage, souffle, sueur. */
  vivre?(t: number, dt: number, e: Etat): void
  liberer(): void
}

/** Le mannequin écorché, un seul appel de dessin. */
function mannequin(m: Modele, efforts: Efforts, teintes: Teintes, uniformes: Uniformes): Occupant {
  const liaison = resoudre(m.poser(m.liaison).pose)
  const ecorche = ecorcher(liaison, efforts)
  const peau = materiauCorps(teintes, uniformes, ecorche)
  const os = OS.map((o) => { const b = new Bone(); b.name = o; b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b })
  const squelette = new Skeleton(os, OS.map((o) => liaison.os[o].clone().invert()))
  const corps = new SkinnedMesh(maillerCorps(liaison), peau)
  corps.bind(squelette, new Matrix4())
  corps.castShadow = corps.receiveShadow = true
  corps.frustumCulled = false
  return {
    objet: corps,
    // Les os sont donnés directement dans l'espace : pas de hiérarchie à parcourir.
    suivre: (s) => OS.forEach((o, k) => os[k]!.matrixWorld.copy(s.os[o])),
    points: (s) => OS.flatMap((o) => (o === 'tete' ? [[0, 0.26, 0], [0, 0.1, 0.1], [0, 0.1, -0.1]] : [[0.05, 0.05, 0.05], [-0.05, 0.05, -0.05]]).map((d) => new Vector3(...(d as [number, number, number])).applyMatrix4(s.os[o]))),
    liberer() { corps.geometry.dispose(); squelette.dispose(); ecorche.liberer() },
  }
}

/** Modèles et maillages déjà calculés : revoir une machine, ou l'ouvrir après l'avoir préparée, ne refait pas le calcul. */
const faits = new Map<string, { modele: Modele; fixe: BufferGeometry; mobiles: BufferGeometry[] }>()
export function preparer(id: string): { modele: Modele; fixe: BufferGeometry; mobiles: BufferGeometry[] } {
  let f = faits.get(id)
  if (f) faits.delete(id)
  else { const modele = MODELES_3D[id]!(); f = { modele, fixe: modele.fixe.geometrie(), mobiles: modele.mobiles.map((p) => p.geometrie()) } }
  faits.set(id, f)
  if (faits.size > 4) faits.delete(faits.keys().next().value!)
  return f
}

/** Construit la machine, puis y installe le mannequin, une mascotte, ou personne pour l'instant (`null`). Avec le mannequin, six à huit appels de dessin en tout. */
export function assembler(id: string, efforts: Efforts, teintes: Teintes, passager?: Occupant | null): Scene3D {
  const { modele: m, fixe, mobiles: formes } = preparer(id)
  const uniformes: Uniformes = { uReglage: { value: 0 } }
  const groupe = new Group()
  const matiere = materiauMachine(uniformes)
  const maille = (g: Mesh) => { g.castShadow = true; g.receiveShadow = true; g.frustumCulled = false; groupe.add(g); return g }

  maille(new Mesh(fixe, matiere))
  const mobiles = formes.map((g) => { const x = maille(new Mesh(g, matiere)); x.matrixAutoUpdate = false; return x })
  const depart = m.poser(0)
  const cables = depart.cables.length ? new MaillageCables(depart.cables) : null
  if (cables) maille(new Mesh(cables.geometrie, matiere))

  const cles = m.cycle ? [0, 0.25, 0.5, 0.75] : [0, 1]
  const machine: Vector3[] = []
  const semer = (l: Vector3[], g: BufferGeometry, M?: Matrix4) => { const p = g.attributes.position!; for (let i = 0; i < p.count; i += 5) { const q = new Vector3().fromBufferAttribute(p, i); l.push(M ? q.applyMatrix4(M) : q) } }
  semer(machine, fixe)
  for (const t of cles) m.poser(t).mobiles.forEach((M, k) => semer(machine, formes[k]!, M))

  let occupant: Occupant | null = null, ecorche: Occupant | null = null, avance = 0
  const s: Scene3D = {
    groupe, uniformes, modele: m, points: machine,
    ecorche: () => (ecorche ??= mannequin(m, efforts, teintes, uniformes)),
    installer(o) {
      if (o === occupant) return
      occupant?.objet.removeFromParent()
      occupant = o
      groupe.add(o.objet)
      // Le corps aussi doit rester dans le cadre jusqu'au bout du mouvement.
      const corps: Vector3[] = []
      if (o.objet instanceof SkinnedMesh) semer(corps, o.objet.geometry)
      for (const t of cles) corps.push(...o.points(resoudre(m.poser(t).pose)))
      s.points = [...corps, ...machine]
      s.poser(avance)
    },
    poser(t) {
      avance = t
      const i = m.poser(t)
      i.mobiles.forEach((M, k) => { mobiles[k]!.matrix.copy(M); mobiles[k]!.matrixWorldNeedsUpdate = true })
      cables?.poser(i.cables)
      occupant?.suivre(resoudre(i.pose))
    },
    // Les matières ne sont pas jetées : leurs programmes graphiques servent à la machine suivante, et partent avec le moteur.
    liberer() {
      groupe.removeFromParent()
      occupant?.objet.removeFromParent()
      ecorche?.liberer()
      for (const g of [fixe, ...formes, cables?.geometrie]) g?.dispose()
    },
  }
  if (passager !== null) s.installer(passager ?? s.ecorche())
  s.poser(0)
  return s
}
