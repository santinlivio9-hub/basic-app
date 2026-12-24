import { Bone, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, Group, MathUtils, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion, Skeleton, SkinnedMesh, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3, Vector4, type Material, type Object3D } from 'three'
import { ajusterEnDouceur, tasser } from './ajuster.ts'
import { article, COUTURES, type Look, type Morceau, type Perso, type Rayon } from './garderobe.ts'
import { lireForme, refleter, type Forme } from './lecture.ts'
import { HORLOGE, matiere } from './matieres.ts'
import { AXE_BRAS, CRANE_C, CRANE_R, L_AVANT, L_BRAS, OS, PARENT, REPOS, type Os, type V3 } from './os.ts'
import { POSES, VISAGES, type Bras, type NomPose, type NomVisage, type Visage } from './poses.ts'

const cleDe = (l: Look) => JSON.stringify([l.perso, l.habits])

const OEIL: V3 = [0.1, 1.335, 0.168]
interface Traits { peau: string; pieds?: string; oeil: number; iris: string; sourcil: string; ouverture: number; bouche: { trait: string; dents: boolean } }
/** Queue rangée, autour de son attache : aplatie contre le bas du dos, puis tournée vers l'extérieur. Assis contre un dossier ou sous une cape, elle les traverserait. */
const RACINE = new Vector3(0, 0.565, -0.1)
export const QUEUE = new Matrix4().makeTranslation(RACINE.x, RACINE.y, RACINE.z).multiply(new Matrix4().makeRotationZ(0.42)).multiply(new Matrix4().makeScale(0.8, 0.8, 0.16)).multiply(new Matrix4().makeTranslation(-RACINE.x, -RACINE.y, -RACINE.z))

const TRAITS: Record<Perso, Traits> = {
  livio: { peau: '#eeb48c', oeil: 0.0675, iris: '#5b3520', sourcil: '#2a2220', ouverture: 0.8, bouche: { trait: '#8c3f33', dents: true } },
  rato: { peau: '#efe9df', pieds: '#eba3a6', oeil: 0.076, iris: '#4a2a1a', sourcil: '#4b2a1c', ouverture: 1, bouche: { trait: '#3a1714', dents: false } },
}

/** Zones du corps masquées sous les habits, pour que rien ne traverse. */
const auBras = (x: number, y: number) => (Math.abs(x) - REPOS.brasG[0]) * AXE_BRAS[0] + (y - REPOS.brasG[1]) * AXE_BRAS[1]
function zone(x: number, y: number): number {
  if (y > 0.6 && Math.abs(x) > 0.15 && Math.abs((Math.abs(x) - REPOS.brasG[0]) * AXE_BRAS[1] - (y - REPOS.brasG[1]) * AXE_BRAS[0]) < 0.085) { const d = auBras(x, y); if (d > 0.012) return d < 0.1 ? 1 : d < L_BRAS + 0.01 ? 2 : d < L_BRAS + L_AVANT - 0.032 ? 3 : 9 }
  if (y > 0.965) return 9
  if (y > 0.6) return y > 0.8 ? 0 : 10
  return y > 0.375 ? 4 : y > 0.262 ? 5 : y > 0.148 ? 6 : y > 0.105 ? 8 : 7
}

/** Une forme faite sur place n'a pas de creux mesurés : tout y est dégagé. */
const degager = (g: BufferGeometry) => g.setAttribute('creux', new BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(1), 1))
const v3 = (v: V3) => new Vector3(...v)
const repereMain = (d: Vector3, n: Vector3) => {
  const y = d.clone().normalize(), z = n.clone().addScaledVector(y, -n.dot(y)).normalize()
  return new Matrix4().makeBasis(y.clone().cross(z), y, z)
}

export class Mascotte {
  readonly groupe = new Group()
  perso: Perso = 'livio'
  private os = {} as Record<Os, Bone>
  private squelette: Skeleton
  private habits: Object3D[] = []
  private mains: Record<string, [Mesh, Mesh]> = {}
  private tete = new Group()
  private yeux: { globe: Mesh; haut: Group; bas: Group; pivot: Group }[] = []
  private sourcils: Group[] = []
  private uRegard = { value: new Vector3(0, 0, 1) }
  /** Un chapeau descend sur le front : les sourcils ne montent plus. */
  private couvert = false
  private toile = document.createElement('canvas')
  private bouche: CanvasTexture
  private traits = TRAITS.livio
  /** Chaleur de l'effort, de 0 à 1 : joues rouges et peau luisante. */
  readonly uEffort = { value: 0 }
  /** Images imprimées sur les habits, à jeter avec eux. */
  private bebe: Material[] = []
  private visage: Visage = { ...VISAGES.neutre }
  private but: Visage = VISAGES.neutre
  private pose: NomPose = 'repos'
  private cible = {} as Record<Os, Quaternion>
  private etire = { G: 1, D: 1 }
  private regard = { x: 0, y: 0, bx: 0, by: 0 }
  private clin = 2.4
  private parle = 0
  private saut = 0
  private jeton = 0
  private dessinee = ''
  private mainsVues = ['repos', 'repos']
  private gants = false
  private tient = 0
  private porte = ''
  /** Objet à garder droit : l'avant-bras se lève. */
  private leve = false

  constructor() {
    for (const o of OS) {
      const b = new Bone(), p = PARENT[o]
      b.position.copy(v3(REPOS[o]))
      if (p) { b.position.sub(v3(REPOS[p])); this.os[p].add(b) }
      this.os[o] = b
      this.cible[o] = new Quaternion()
    }
    this.groupe.add(this.os.bassin)
    this.groupe.updateMatrixWorld(true)
    this.squelette = new Skeleton(OS.map((o) => this.os[o]))
    this.tete.position.copy(v3(REPOS.tete)).negate()
    this.os.tete.add(this.tete)
    this.toile.width = 320; this.toile.height = 192
    this.bouche = new CanvasTexture(this.toile)
    this.bouche.colorSpace = SRGBColorSpace
    this.bouche.anisotropy = 4
    this.prendre('repos', true)
  }

  /** Nom de la tenue portée. */
  get tenue(): string { return this.porte }
  /** Os dans l'ordre de `OS`, pour la poser sur une machine (`surMachine.ts`). */
  get articulations(): Bone[] { return this.squelette.bones }
  /** Pièces portées, rangées par os ; `null` pour celles qui suivent la peau. */
  *portees(): Generator<{ os: Os | null; m: Mesh }> {
    for (const h of this.habits) if (h instanceof Mesh && h.visible) yield { os: h instanceof SkinnedMesh ? null : OS.find((o) => this.os[o] === h.parent) ?? null, m: h }
  }

  porteDeja(look: Look): boolean { return this.porte === cleDe(look) }

  /** Habille la mascotte. Rend faux si une autre tenue a été demandée entre-temps. */
  async vetir(look: Look): Promise<boolean> {
    const n = ++this.jeton
    const cle = cleDe(look)
    if (cle === this.porte) return true
    const t = TRAITS[look.perso]
    const arts = (Object.keys(look.habits) as Rayon[]).map((r) => ({ r, a: article(r, look.habits[r]) }))
    const lire = (l: string[]) => Promise.all(l.map(lireForme))
    const noms = ['repos', 'poing', 'pouce', 'plate', 'ouverte']
    const rato = look.perso === 'rato'
    const [corps, tete, calque, ...reste] = await lire(['corps', `tete-${look.perso}`, `bouche-${look.perso}`, ...(rato ? ['nez-rato', 'dents-rato', 'moustaches-rato', 'queue-rato'] : [])])
    const mains = await lire(noms.map((m) => `main-${m}`))
    const pieces = await Promise.all(arts.map(async ({ r, a }) => ({ r, a, l: await Promise.all(a.l.map(async (m) => ({ m, f: await lireForme(m.visage ? `${m.f}-${look.perso}` : m.f) }))) })))
    if (n !== this.jeton) return false
    const souples = pieces.flatMap(({ r, l }) => l.flatMap(({ m, f }) => (f.os && !(r === 'accessoires' && (f.os === 'torse' || f.os === 'bassin')) ? [] : [{ rayon: r, f: m.f, g: f.g, forme: f }])))
    const aj = await ajusterEnDouceur(corps!.g, souples)
    if (n !== this.jeton) return false

    this.vider()
    this.perso = look.perso
    this.traits = t
    const garde = <M extends Material>(m: M): M => { this.bebe.push(m); return m }

    // Corps, moins ce que les habits recouvrent.
    const cache = new Set(arts.flatMap(({ r, a }) => (r === 'chaussures' ? [] : a.cache ?? [])))
    const place = new Map(souples.map((q, i) => [q.forme, aj.pieces[i]!]))
    const nu = arts.flatMap(({ a }) => a.l).find((m) => m.f === 'debardeur' || m.f === 'stringer')
    this.poserPeau(this.filtrer(aj.peau, cache, nu ? (nu.f === 'stringer' ? 0.022 : 0) : null), garde(matiere({ m: rato ? 'poil' : 'peau', c: [t.peau] }, { pieds: t.pieds, effort: this.uEffort })))
    const peauTete = garde(matiere({ m: rato ? 'poil' : 'peau', c: [t.peau] }, { couleurs: true, effort: this.uEffort }))
    this.fixer(tete!, peauTete).name = 'visage'
    const mB = garde(new MeshStandardMaterial({ map: this.bouche, transparent: true, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }))
    const gB = calque!.g
    if (!gB.getAttribute('uv')) {
      gB.computeBoundingBox()
      const b = gB.boundingBox!, p = gB.getAttribute('position'), uv = new Float32Array(p.count * 2)
      for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) - b.min.x) / (b.max.x - b.min.x); uv[i * 2 + 1] = (p.getY(i) - b.min.y) / (b.max.y - b.min.y) }
      gB.setAttribute('uv', new (p.constructor as new (a: Float32Array, n: number) => typeof p)(uv, 2))
    }
    this.fixer(calque!, mB, false)
    if (rato) {
      this.fixer(reste[0]!, garde(new MeshPhysicalMaterial({ color: '#ee8d97', roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 })))
      this.fixer(reste[1]!, garde(new MeshPhysicalMaterial({ color: '#fbf8f0', roughness: 0.3, clearcoat: 0.5 })))
      this.fixer(reste[2]!, garde(new MeshStandardMaterial({ color: '#fffaf2', roughness: 0.6 })))
      const queue = this.fixer(reste[3]!, garde(matiere({ m: 'peau', c: ['#eba3a6'] })))
      queue.name = 'queue'
      if (article('accessoires', look.habits.accessoires).l[0]?.f === 'cape') queue.matrix.compose(queue.position, queue.quaternion, queue.scale).multiply(QUEUE).decompose(queue.position, queue.quaternion, queue.scale)
    }
    const mMain = garde(matiere({ m: 'peau', c: [rato ? '#eba3a6' : t.peau] }))
    noms.forEach((nom, i) => { this.mains[nom] = this.paire(mains[i]!, mMain) })
    this.gants = look.habits.mains.startsWith('gants')
    this.tient = article('mains', look.habits.mains).l[0]?.f === 'haltere' ? 2 : pieces.some(({ l }) => l.some(({ m }) => m.main)) ? 1 : 0

    this.leve = pieces.some(({ l }) => l.some(({ m }) => m.main && m.f !== 'kettlebell'))
    this.prendre(this.pose, true)
    const teinte = article('couleurs', look.habits.couleurs).teinte
    this.faireYeux(garde, rato, teinte)

    // Habits.
    const pantalon = pieces.find(({ r }) => r === 'bas')?.l[0]?.m.f ?? ''
    const ourlet = pantalon === 'legging' ? 1 : COUTURES[pantalon]?.bas ?? 1
    const chapeau = article('chapeaux', look.habits.chapeaux)
    this.couvert = !!chapeau.bord
    const coupe = chapeau.bord ? new Vector4(0, 1, -chapeau.bord[1], chapeau.bord[0] + 0.012) : undefined
    // Le costume a déjà sa cravate : elle prend la couleur choisie, ou laisse la place au nœud papillon.
    const cou = pieces.find(({ r }) => r === 'accessoires')?.l[0]?.m, enCostume = pieces.some(({ l }) => l.some(({ m }) => m.f === 'costume'))
    const tissu = (m: Morceau): Morceau['t'] => (m.f !== 'costume' || (cou?.f !== 'cravate' && cou?.f !== 'papillon') ? m.t : { ...m.t, c: [m.t.c[0]!, m.t.c[1]!, cou.f === 'cravate' ? cou.t.c[0]! : m.t.c[1]!] })
    for (const { r, l } of pieces) for (const { m, f } of l) {
      if (enCostume && m.f === 'cravate') continue
      const fond = article('barbe', look.habits.barbe).fond
      const poil = fond ? `#${new Color(teinte ?? t.sourcil).lerp(new Color(t.peau), fond).getHexString()}` : teinte ?? t.sourcil
      const mat = garde(m.verre !== undefined ? this.verre(m.verre) : matiere(r === 'barbe' ? { ...m.t, c: [poil] } : teinte && r === 'cheveux' ? { ...m.t, c: [teinte] } : tissu(m), { coutures: COUTURES[m.f], coupe: r === 'cheveux' ? coupe : undefined, deuxFaces: r === 'cheveux' && !!coupe }))
      if (m.double) this.paire(f, mat)
      else if (m.main === 'D') this.paire(f, mat)[0].visible = false
      else if (r === 'cheveux' && coupe) this.fixer({ ...f, g: this.aplatir(f.g, chapeau.bord!) }, mat).castShadow = false
      else if (f.os) this.fixer({ ...f, g: r === 'cheveux' ? tasser(f.g, chapeau.l[0]?.f ?? '') : place.get(f) ?? f.g }, mat)
      else this.poserPeau(m.f.endsWith('-lacets') && ourlet < 0.3 ? this.sousOurlet(place.get(f) ?? f.g, ourlet) : place.get(f) ?? f.g, mat, r)
    }
    this.porte = cle
    this.montrerMains()
    this.dessinee = ''
    this.maj(0, 0, true)
    return true
  }

  private verre(c: string) {
    return new MeshPhysicalMaterial(c ? { color: c, roughness: 0.24, clearcoat: 1, transparent: true, opacity: 0.9 } : { color: '#dcecff', roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false })
  }

  private poserPeau(g: BufferGeometry, m: Material, rayon = '') {
    const s = new SkinnedMesh(g, m)
    s.name = rayon
    s.bind(this.squelette, new Matrix4())
    s.frustumCulled = false
    s.castShadow = s.receiveShadow = true
    this.groupe.add(s)
    this.habits.push(s)
  }
  private fixer(f: Forme, m: Material, ombre = true) {
    const s = new Mesh(f.g, m), o = f.os ?? 'tete'
    s.castShadow = s.receiveShadow = ombre
    s.position.copy(v3(REPOS[o])).negate()
    this.os[o].add(s)
    this.habits.push(s)
    return s
  }
  /** Pièce de la main gauche et son reflet à droite. */
  private paire(f: Forme, m: Material): [Mesh, Mesh] {
    const a = this.fixer(f, m)
    const g = refleter(f.g)
    const b = new Mesh(g, m)
    b.userData.propre = true
    b.castShadow = b.receiveShadow = true
    b.position.copy(v3(REPOS.mainD)).negate()
    this.os.mainD.add(b)
    this.habits.push(b)
    return [a, b]
  }

  /** Cheveux sous un chapeau : plaqués au crâne près du bord, libres plus bas. */
  private aplatir(g: BufferGeometry, [y0, k]: [number, number]): BufferGeometry {
    const n = g.clone(), p = n.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const dx = x / CRANE_R[0], dy = (y - CRANE_C[1]) / CRANE_R[1], dz = (z - CRANE_C[2]) / CRANE_R[2], d = Math.hypot(dx, dy, dz)
      const libre = Math.min(1, Math.max(0, (y0 + k * z - 0.045 - y) / 0.1)), max = 1.045 + libre * 0.4
      if (d > max) { const f = max / d; p.setXYZ(i, x * f, CRANE_C[1] + (y - CRANE_C[1]) * f, CRANE_C[2] + (z - CRANE_C[2]) * f) }
    }
    n.userData.propre = true
    return n
  }
  /** Lacets que le pantalon recouvre. */
  private sousOurlet(g: BufferGeometry, y0: number): BufferGeometry {
    const p = g.getAttribute('position'), i = g.getIndex()!, r: number[] = []
    for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); if (p.getY(a) < y0 + 0.012 || p.getZ(a) > 0.105) r.push(a, i.getX(k + 1), i.getX(k + 2)) }
    const n = g.clone()
    n.setIndex(r)
    n.userData.propre = true
    return n
  }

  /** Retire ce que les habits cachent. `large` : sous un débardeur, la peau couverte rentre de 9 mm, sinon elle perce au col quand la tête penche. */
  private filtrer(g: BufferGeometry, cache: Set<number>, large: number | null): BufferGeometry {
    const p = g.getAttribute('position'), i = g.getIndex()!, r: number[] = []
    const z = Array.from({ length: p.count }, (_, k) => cache.has(zone(p.getX(k), p.getY(k))))
    for (let k = 0; k < i.count; k += 3) { const a = i.getX(k), b = i.getX(k + 1), c = i.getX(k + 2); if (!(z[a] && z[b] && z[c])) r.push(a, b, c) }
    const n = new BufferGeometry()
    for (const nom of Object.keys(g.attributes)) n.setAttribute(nom, g.getAttribute(nom))
    if (large !== null) {
      const q = p.clone(), o = g.getAttribute('normal')
      for (let k = 0; k < p.count; k++) {
        const x = p.getX(k), y = p.getY(k), w = p.getZ(k)
        if (y < 0.6 || y > 1.03) continue
        // Mêmes ouvertures que la pièce : l'encolure et les emmanchures.
        const col = (Math.hypot(x / 0.1, (y - 1) / 0.085, (w - 0.055) / 0.1) - 1) * 0.09, bras = (Math.hypot((Math.abs(x) - 0.205) / (0.085 + large), (y - 0.94) / (0.13 + large), w / 0.16) - 1) * 0.1
        const f = 0.009 * MathUtils.smoothstep(Math.min(col, bras), 0.003, 0.018) * (1 - MathUtils.smoothstep(y, 0.99, 1.03))
        if (f) q.setXYZ(k, x - o.getX(k) * f, y - o.getY(k) * f, w - o.getZ(k) * f)
      }
      n.setAttribute('position', q)
    }
    n.setIndex(r)
    n.userData.propre = true
    return n
  }

  private faireYeux(garde: <M extends Material>(m: M) => M, rato: boolean, teinte?: string) {
    const r = this.traits.oeil
    const blanc = garde(new MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 }))
    const iris = new Color(this.traits.iris)
    blanc.onBeforeCompile = (s) => {
      s.uniforms.uRegard = this.uRegard
      s.uniforms.uIris = { value: iris }
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOeil;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOeil = normalize(position);')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOeil; uniform vec3 uRegard; uniform vec3 uIris;')
        .replace('#include <color_fragment>', `vec3 o=normalize(vOeil); float a=acos(clamp(dot(o,uRegard),-1.,1.)); float w=fwidth(a)+.004;
          vec3 t=normalize(cross(vec3(0.,1.,0.),uRegard)), b=cross(uRegard,t); float g=atan(dot(o,b),dot(o,t));
          float R=${rato ? '.60' : '.56'}, P=.30; float ray=.5+.5*sin(g*46.+3.*sin(g*7.)); float f=a/R;
          vec3 ir=uIris*(.55+1.15*smoothstep(.45,.95,f)*(.72+.4*ray))*(1.-.75*smoothstep(.86,1.,f)); ir*=1.+.55*smoothstep(.2,-.9,dot(o,b)/R);
          vec3 c=mix(ir,vec3(.93,.92,.91),smoothstep(R-w,R+w,a)); c=mix(vec3(.012,.008,.008),c,smoothstep(P-w,P+w,a)); c*=.72+.28*smoothstep(.95,.2,o.y);
          diffuseColor.rgb=c;`)
        .replace('#include <opaque_fragment>', `{ vec3 e1=normalize(uRegard+vec3(-.30,.34,.05)), e2=normalize(uRegard+vec3(.24,-.28,.05)); float d1=acos(clamp(dot(normalize(vOeil),e1),-1.,1.)), d2=acos(clamp(dot(normalize(vOeil),e2),-1.,1.)); outgoingLight=mix(outgoingLight,vec3(1.),1.-smoothstep(.15,.18,d1)); outgoingLight=mix(outgoingLight,vec3(1.),.55*(1.-smoothstep(.06,.09,d2))); }\n#include <opaque_fragment>`)
    }
    const globe = new SphereGeometry(r, 40, 30), lid = new SphereGeometry(r * 1.05, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), bord = new TorusGeometry(r * 1.052, r * 0.052, 8, 40, Math.PI)
    for (const g of [globe, lid, bord]) { g.userData.propre = true; degager(g) }
    const peau = garde(matiere({ m: rato ? 'poil' : 'peau', c: [rato ? '#e9ddd2' : '#e8a981'] }, { deuxFaces: true })), cil = garde(new MeshStandardMaterial({ color: rato ? '#2a1a16' : '#1c1412', roughness: 0.7 }))
    for (const s of [1, -1]) {
      const pivot = new Group()
      pivot.position.set(s * OEIL[0], OEIL[1], OEIL[2])
      const e = new Mesh(globe, blanc)
      e.receiveShadow = true
      const haut = new Group(), bas = new Group()
      const h = new Mesh(lid, peau), b = new Mesh(lid, peau), l = new Mesh(bord, cil)
      b.rotation.x = Math.PI
      l.rotation.x = Math.PI / 2
      h.castShadow = true
      haut.add(h, l)
      bas.add(b)
      pivot.add(e, haut, bas)
      this.tete.add(pivot)
      this.yeux.push({ globe: e, haut, bas, pivot })
    }
    const poil = garde(matiere({ m: 'cheveux', c: [teinte ? `#${new Color(teinte).multiplyScalar(0.72).getHexString()}` : this.traits.sourcil] }))
    for (const s of [1, -1]) {
      const k = rato ? 0.92 : 1
      const c = new CatmullRomCurve3([[-0.062, -0.01, 0.0], [-0.03, 0.007, 0.004], [0.012, 0.012, -0.004], [0.062, -0.006, -0.03]].map(([x, y, z]) => new Vector3(x! * k * s, y!, z!)))
      const t = new TubeGeometry(c, 26, 1, 10), p = t.getAttribute('position'), nr = t.getAttribute('normal')
      for (let i = 0; i < p.count; i++) {
        const u = Math.floor(i / 11) / 26, q = c.getPointAt(Math.min(1, u)), R = 0.0165 * k * Math.sqrt(Math.max(0.002, 1 - (2 * u - 1) ** 4)) * (1.12 - 0.5 * u)
        p.setXYZ(i, q.x + nr.getX(i) * R, q.y + nr.getY(i) * R, q.z + nr.getZ(i) * R * 0.62)
      }
      t.computeVertexNormals()
      degager(t)
      t.userData.propre = true
      const m = new Mesh(t, poil), gr = new Group()
      m.castShadow = true
      gr.add(m)
      this.tete.add(gr)
      this.sourcils.push(gr)
    }
  }

  private vider() {
    for (const h of this.habits) { h.removeFromParent(); const g = (h as Mesh).geometry; if (g?.userData.propre || h.userData.propre) g.dispose() }
    this.tete.traverse((o) => { if (o instanceof Mesh && o.geometry.userData.propre) o.geometry.dispose() })
    this.tete.clear()
    this.yeux = []; this.sourcils = []; this.habits = []; this.mains = {}
    // Les matières ne sont pas jetées, seulement leurs images : leurs programmes graphiques resservent, et partent avec le moteur.
    for (const m of this.bebe) (m.userData.liberer as (() => void) | undefined)?.()
    this.bebe = []
    this.porte = ''
  }
  liberer() { this.jeton++; this.vider(); this.bouche.dispose() }

  private montrerMains() {
    for (const [nom, [g, d]] of Object.entries(this.mains)) { g.visible = !this.gants && nom === (this.tient === 2 ? 'poing' : this.mainsVues[0]); d.visible = !this.gants && nom === (this.tient ? 'poing' : this.mainsVues[1]) }
  }

  prendre(p: NomPose, direct = false) {
    this.pose = p
    const base = POSES[p] as { G: Bras; D: Bras; tete?: V3; buste?: V3 }
    const q = this.leve && (p === 'repos' || p === 'hanches') ? { ...base, D: POSES.tient.D } : base
    this.mainsVues = [q.G.main, q.D.main]
    this.montrerMains()
    const deg = (v: V3 = [0, 0, 0]) => new Quaternion().setFromRotationMatrix(new Matrix4().makeRotationFromEuler(new Bone().rotation.set(...(v.map((a) => (a * Math.PI) / 180) as V3))))
    this.cible.torse.copy(deg(q.buste))
    this.cible.tete.copy(deg(q.tete))
    for (const c of ['G', 'D'] as const) {
      const s = c === 'G' ? 1 : -1, b = q[c]
      const e = v3(REPOS[`bras${c}`]), cib = v3(b.p), axe = new Vector3(AXE_BRAS[0] * s, AXE_BRAS[1], 0)
      const u = cib.clone().sub(e), L = u.length(), k = Math.min(1.45, Math.max(1, L / ((L_BRAS + L_AVANT) * 0.992)))
      const a = L_BRAS * k, f = L_AVANT * k, D = Math.min(L, (a + f) * 0.999)
      u.normalize()
      const cos = Math.min(1, Math.max(-1, (a * a + D * D - f * f) / (2 * a * D)))
      const pole = v3(b.c).sub(e)
      pole.addScaledVector(u, -pole.dot(u)).normalize()
      const d1 = u.clone().multiplyScalar(cos).addScaledVector(pole, Math.sqrt(1 - cos * cos))
      const coude = e.clone().addScaledVector(d1, a), d2 = e.clone().addScaledVector(u, D).sub(coude).normalize()
      const q1 = new Quaternion().setFromUnitVectors(axe, d1), q2 = new Quaternion().setFromUnitVectors(d1, d2).multiply(q1)
      const paume = new Vector3(-Math.cos((40 * Math.PI) / 180) * s, -Math.sin((40 * Math.PI) / 180), 0)
      const q3 = new Quaternion().setFromRotationMatrix(repereMain(v3(b.d), v3(b.n)).multiply(repereMain(axe, paume).invert()))
      this.cible[`bras${c}`].copy(q1)
      this.cible[`avant${c}`].copy(q1).invert().multiply(q2)
      this.cible[`main${c}`].copy(q2).invert().multiply(q3)
      this.etire[c] = k
    }
    if (direct) for (const o of OS) this.os[o].quaternion.copy(this.cible[o])
    if (direct) this.allonger(1)
  }
  private allonger(f: number) {
    for (const c of ['G', 'D'] as const) for (const [o, p] of [[`avant${c}`, `bras${c}`], [`main${c}`, `avant${c}`]] as [Os, Os][]) this.os[o].position.lerp(v3(REPOS[o]).sub(v3(REPOS[p])).multiplyScalar(this.etire[c]), f)
  }

  humeur(v: NomVisage) { this.but = VISAGES[v] }
  /** Un visage entre deux autres. */
  exprimer(v: Visage) { this.but = v }
  /** Où elle regarde, de -1 à 1. */
  regarder(x: number, y: number) { this.regard.bx = Math.max(-1, Math.min(1, x)); this.regard.by = Math.max(-1, Math.min(1, y)) }
  parler(secondes: number) { this.parle = secondes }
  sauter() { this.saut = 1 }
  get poseActuelle() { return this.pose }
  /** Ni saut, ni parole, ni regard en coin : pour une photo. */
  calmer() { this.saut = this.parle = 0; this.regard = { x: 0, y: 0, bx: 0, by: 0 }; this.groupe.rotation.y = 0 }
  /** Prend la place d'une autre en plein mouvement : même pose, même visage, même élan. */
  remplacer(o: Mascotte) {
    this.prendre(o.pose)
    for (const k of OS) { this.os[k].quaternion.copy(o.os[k].quaternion); this.os[k].position.copy(o.os[k].position) }
    this.visage = { ...o.visage }
    this.but = o.but
    this.regard = { ...o.regard }
    this.clin = o.clin
    this.parle = o.parle
    this.saut = o.saut
    this.groupe.position.copy(o.groupe.position)
    this.groupe.scale.copy(o.groupe.scale)
    this.groupe.rotation.copy(o.groupe.rotation)
  }

  /** Une image d'animation. `fixe` : va droit à la pose, sans mouvement. */
  maj(t: number, dt: number, fixe = false) {
    // Feu, lave et néons bougent avec la mascotte, et s'arrêtent avec elle.
    if (!fixe) HORLOGE.value = t
    const f = fixe ? 1 : 1 - Math.exp(-dt * 9), fv = fixe ? 1 : 1 - Math.exp(-dt * 14)
    for (const o of OS) this.os[o].quaternion.slerp(this.cible[o], f)
    this.allonger(f)
    const v = this.visage, b = this.but
    for (const k of Object.keys(b) as (keyof Visage)[]) v[k] += (b[k] - v[k]) * fv
    const r = this.regard
    r.x += (r.bx - r.x) * fv; r.y += (r.by - r.y) * fv
    const souffle = fixe ? 0 : Math.sin(t * 1.9)
    if (!fixe) {
      // Respiration, balancement et tête qui suit le regard : ajoutés par-dessus la pose.
      const dq = (o: Os, x: number, y: number, z: number) => this.os[o].quaternion.multiply(new Quaternion(x * f, y * f, z * f, 1).normalize())
      dq('torse', 0.008 * souffle, 0.02 * Math.sin(t * 0.7), 0.014 * Math.sin(t * 0.55))
      dq('tete', -r.y * 0.1 + 0.012 * Math.sin(t * 1.9 + 0.6), r.x * 0.2, 0.02 * Math.sin(t * 0.8) + (this.parle > 0 ? 0.03 * Math.sin(t * 9) : 0))
      if (this.pose === 'coucou') dq('avantD', 0, 0, 0.55 * Math.sin(t * 9))
    } else this.os.tete.quaternion.multiply(new Quaternion(-r.y * 0.06, r.x * 0.1, 0, 1).normalize())
    this.os.torse.scale.set(1 + 0.004 * souffle, 1 + 0.007 * souffle, 1 + 0.012 * souffle)
    this.saut = Math.max(0, this.saut - dt * 1.7)
    const s = this.saut, haut = s > 0 ? Math.sin(Math.min(1, (1 - s) * 1.25) * Math.PI) : 0
    this.groupe.position.y = 0.16 * Math.max(0, haut)
    this.groupe.scale.set(1 - 0.03 * haut, 1 + 0.05 * haut, 1 - 0.03 * haut)

    // Clignement.
    let ferme = 0
    if (!fixe) { this.clin -= dt; if (this.clin < 0.16) ferme = Math.sin((Math.max(0, this.clin) / 0.16) * Math.PI); if (this.clin <= 0) this.clin = 1.8 + Math.random() * 3.6 }
    const rad = Math.PI / 180
    this.yeux.forEach((y, i) => {
      const c = i ? -1 : 1
      const h = v.bas < 0 ? v.haut : v.haut * this.traits.ouverture + (v.haut > 0 ? r.y * 9 : 0)
      y.haut.rotation.set(-(h * (1 - ferme) - 34 * ferme) * rad, 0, 0)
      y.bas.rotation.set(v.bas * rad * (this.perso === 'rato' || v.bas < 0 ? 1 : 0.86), 0, 0)
      y.pivot.rotation.z = c * v.incl * rad
    })
    this.uRegard.value.set(r.x * 0.5, r.y * 0.42, 1).normalize()
    this.sourcils.forEach((q, i) => {
      const c = i ? -1 : 1
      q.position.set(c * 0.108, 1.44 + (this.couvert ? Math.min(0, v.sy) : v.sy) + (i ? v.biais * 0.012 : 0), 0.236 - (v.sy > 0 ? v.sy * 0.6 : 0))
      q.rotation.set(-0.3, 0, c * v.sr * rad)
    })
    this.parle = Math.max(0, this.parle - dt)
    const ouvre = this.parle > 0 ? 0.18 + 0.5 * Math.abs(Math.sin(t * 13) * Math.sin(t * 7.3 + 1)) : v.ouvre
    this.peindreBouche(ouvre, v)
  }

  private peindreBouche(o: number, v: Visage) {
    const cle = [o, v.large, v.sourit, v.biais, v.serre].map((n) => n.toFixed(2)).join()
    if (cle === this.dessinee) return
    this.dessinee = cle
    const x = this.toile.getContext('2d')!, { trait, dents } = this.traits.bouche, rato = this.perso === 'rato'
    x.clearRect(0, 0, 320, 192)
    const cx = 160, cy = rato ? 82 : 78, l = 74 * v.large * (rato ? 1.02 : 1), s = v.sourit * 24
    const yg = cy - s * (1 + v.biais * 0.6) * 0.62, yd = cy - s * (1 - v.biais * 0.9) * 0.62, yc = cy + s * 0.62
    x.lineCap = 'round'; x.lineJoin = 'round'
    if (rato) { x.strokeStyle = trait; x.lineWidth = 5; x.beginPath(); x.moveTo(cx, 6); x.lineTo(cx, yc); x.stroke() }
    const levre = () => { x.moveTo(cx - l, yd); x.quadraticCurveTo(cx - l * 0.45, yc + (yc - yd) * 0.35, cx, yc); x.quadraticCurveTo(cx + l * 0.45, yc + (yc - yg) * 0.35, cx + l, yg) }
    if (o > 0.04) {
      const h = o * (rato ? 74 : 66)
      x.beginPath(); levre(); x.quadraticCurveTo(cx + l * 0.7, yc + h * 1.05, cx, yc + h); x.quadraticCurveTo(cx - l * 0.7, yc + h * 1.05, cx - l, yd); x.closePath()
      x.fillStyle = '#4a1016'; x.fill()
      x.save(); x.clip()
      x.fillStyle = '#d9636b'; x.beginPath(); x.ellipse(cx + 4, yc + h * 1.02, l * 0.5, h * 0.42, 0, 0, 7); x.fill()
      if (v.serre > 0.35) {
        // Grimace d'effort : deux rangées de dents serrées.
        x.globalAlpha = Math.min(1, (v.serre - 0.35) * 3)
        x.fillStyle = '#fffaf2'; x.fillRect(cx - l * 1.1, yc - 60, l * 2.2, h + 90)
        x.strokeStyle = '#b9a99f'; x.lineWidth = 3
        x.beginPath(); x.moveTo(cx - l, yd + h * 0.42); x.quadraticCurveTo(cx, yc + h * 0.62, cx + l, yg + h * 0.42)
        for (let k = -2.5; k <= 2.5; k++) { x.moveTo(cx + k * l * 0.31, yc - 50); x.lineTo(cx + k * l * 0.3, yc + h + 20) }
        x.stroke(); x.globalAlpha = 1
      } else if (dents) { x.strokeStyle = '#fffaf2'; x.lineWidth = Math.min(30, h * 0.62); x.beginPath(); levre(); x.stroke() }
      x.restore()
    }
    x.strokeStyle = trait; x.lineWidth = rato ? 5.5 : 6; x.beginPath(); levre(); x.stroke()
    if (v.serre > 0.35 && o > 0.04) { const h = o * (rato ? 74 : 66); x.beginPath(); x.moveTo(cx - l, yd); x.quadraticCurveTo(cx - l * 0.7, yc + h * 1.05, cx, yc + h); x.quadraticCurveTo(cx + l * 0.7, yc + h * 1.05, cx + l, yg); x.stroke() }
    if (v.sourit > 0.3) { x.lineWidth = 4.5; for (const [px, py, d] of [[cx - l, yd, -1], [cx + l, yg, 1]] as const) { x.beginPath(); x.moveTo(px - 2 * d, py - 7); x.quadraticCurveTo(px + 5 * d, py - 1, px + 1 * d, py + 7); x.stroke() } }
    if (!rato && o < 0.05) { x.strokeStyle = '#c4705f'; x.globalAlpha = 0.6; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - 17, yc + 21); x.quadraticCurveTo(cx, yc + 26, cx + 17, yc + 21); x.stroke(); x.globalAlpha = 1 }
    this.bouche.needsUpdate = true
  }
}

