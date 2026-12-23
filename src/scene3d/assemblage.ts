import { Bone, Group, Matrix4, Mesh, Skeleton, SkinnedMesh, Vector3, type BufferGeometry, type Object3D } from 'three'
import type { Efforts } from '../catalogue/chefs.ts'
import { MaillageCables } from './kit/cable.ts'
import type { Modele } from './machines/type.ts'
import { materiauCorps, materiauMachine, type Teintes, type Uniformes } from './materiaux.ts'
import { ecorcher } from './mannequin/ecorche.ts'
import { maillerCorps } from './mannequin/maillage.ts'
import { OS, resoudre, type Squelette } from './mannequin/squelette.ts'

export interface Scene3D {
  groupe: Group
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
    liberer() { corps.geometry.dispose(); peau.dispose(); squelette.dispose(); ecorche.liberer() },
  }
}

/** Construit la machine et son occupant. Avec le mannequin, six à huit appels de dessin en tout. */
export function assembler(m: Modele, efforts: Efforts, teintes: Teintes, passager?: Occupant): Scene3D {
  const uniformes: Uniformes = { uReglage: { value: 0 } }
  const groupe = new Group()
  const matiere = materiauMachine(uniformes)
  const maille = (g: Mesh) => { g.castShadow = true; g.receiveShadow = true; g.frustumCulled = false; groupe.add(g); return g }

  maille(new Mesh(m.fixe.geometrie(), matiere))
  const mobiles = m.mobiles.map((p) => { const x = maille(new Mesh(p.geometrie(), matiere)); x.matrixAutoUpdate = false; return x })
  const depart = m.poser(0)
  const cables = depart.cables.length ? new MaillageCables(depart.cables) : null
  if (cables) maille(new Mesh(cables.geometrie, matiere))

  const occupant = passager ?? mannequin(m, efforts, teintes, uniformes)
  groupe.add(occupant.objet)

  const poser = (t: number) => {
    const i = m.poser(t)
    i.mobiles.forEach((M, k) => { mobiles[k]!.matrix.copy(M); mobiles[k]!.matrixWorldNeedsUpdate = true })
    cables?.poser(i.cables)
    occupant.suivre(resoudre(i.pose))
  }
  const points: Vector3[] = []
  const semer = (g: BufferGeometry, M?: Matrix4) => { const p = g.attributes.position!; for (let i = 0; i < p.count; i += 5) { const q = new Vector3().fromBufferAttribute(p, i); points.push(M ? q.applyMatrix4(M) : q) } }
  if (occupant.objet instanceof SkinnedMesh) semer(occupant.objet.geometry)
  semer((groupe.children[0] as Mesh).geometry)
  for (const t of m.cycle ? [0, 0.25, 0.5, 0.75] : [0, 1]) m.poser(t).mobiles.forEach((M, k) => semer(mobiles[k]!.geometry, M))
  // Le corps aussi doit rester dans le cadre jusqu'au bout du mouvement.
  for (const t of m.cycle ? [0, 0.25, 0.5, 0.75] : [0, 1]) points.push(...occupant.points(resoudre(m.poser(t).pose)))
  poser(0)
  return {
    groupe,
    points,
    poser,
    uniformes,
    liberer() {
      occupant.objet.removeFromParent()
      occupant.liberer()
      groupe.traverse((o) => { if (o instanceof Mesh) o.geometry.dispose() })
      matiere.dispose()
    },
  }
}
