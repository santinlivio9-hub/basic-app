import { BufferAttribute, type BufferGeometry } from 'three'
import { AXE_BRAS, CRANE_C, CRANE_R, EPAULE } from './os.ts'

/**
 * Ajuste les habits entre eux au moment de l'habillage. Chaque pièce est sculptée pour le corps ou pour un t-shirt :
 * portée sur une doudoune, un gilet pare-balles y disparaîtrait. On mesure donc l'épaisseur de ce qui est dessous,
 * tout autour du corps, et on écarte ce qui se porte dessus.
 */
type Axe = 'buste' | 'jambe'
export type Mesh3 = Pick<BufferGeometry, 'getAttribute' | 'getIndex'>
type Garde = (x: number, y: number, z: number) => boolean

const TOURS = 64, PAS = 0.0125, HAUT = 0.88, BAS = Math.round(HAUT / PAS), ANGLE = 5, RANGS = BAS + 90 / ANGLE + 1
/** Axe de la jambe gauche : la droite se lit en miroir. */
const X_JAMBE = 0.106

// Repère autour du corps : tour, hauteur (puis angle au-dessus des épaules), distance à l'axe.
// Appelé des centaines de milliers de fois par tenue : trois variables réutilisées, aucun objet créé.
let rT = 0, rH = 0, rR = 0
function reperer(axe: Axe, x: number, y: number, z: number): void {
  const X = axe === 'buste' ? x : Math.abs(x) - X_JAMBE, r = Math.sqrt(X * X + z * z)
  rT = ((Math.atan2(X, z) / (2 * Math.PI) + 1) % 1) * TOURS
  if (y <= HAUT) { rH = Math.max(0, y / PAS); rR = r } else { rH = BAS + (Math.atan2(y - HAUT, r) * 180) / Math.PI / ANGLE; rR = Math.sqrt(r * r + (y - HAUT) * (y - HAUT)) }
}
const ecart = (a: number, b: number, c: number) => Math.sqrt(a * a + b * b + c * c)

/** Une valeur par case autour du corps. */
export class Relief {
  readonly v = new Float32Array(TOURS * RANGS)
  readonly axe: Axe
  constructor(axe: Axe) { this.axe = axe }
  private caser = (t: number, h: number) => Math.min(RANGS - 1, Math.max(0, h)) * TOURS + (((t % TOURS) + TOURS) % TOURS)

  /** Point le plus loin de l'axe, case par case. Les faces sont échantillonnées : sur une pièce allégée, les sommets sont trop espacés. */
  mesurer(l: Mesh3[], garde: Garde = () => true): this {
    const { v, axe } = this
    for (const g of l) {
      const p = g.getAttribute('position'), i = g.getIndex()!
      for (let k = 0; k < i.count; k += 3) {
        const a = i.getX(k), b = i.getX(k + 1), c = i.getX(k + 2)
        const ax = p.getX(a), ay = p.getY(a), az = p.getZ(a), bx = p.getX(b), by = p.getY(b), bz = p.getZ(b), cx = p.getX(c), cy = p.getY(c), cz = p.getZ(c)
        const n = Math.min(12, Math.ceil(Math.max(ecart(ax - bx, ay - by, az - bz), ecart(bx - cx, by - cy, bz - cz), ecart(cx - ax, cy - ay, cz - az)) / 0.007))
        for (let u = 0; u <= n; u++) for (let w = 0; w <= n - u; w++) {
          const f = u / n, h = w / n, e = 1 - f - h
          const x = ax * e + bx * f + cx * h, y = ay * e + by * f + cy * h, z = az * e + bz * f + cz * h
          if (!garde(x, y, z)) continue
          reperer(axe, x, y, z)
          const j = this.caser(Math.floor(rT), Math.floor(rH))
          if (rR > v[j]!) v[j] = rR
        }
      }
    }
    return this
  }
  /** Chaque case à partir des autres reliefs. */
  static calculer(axe: Axe, f: (j: number, y: number) => number): Relief {
    const r = new Relief(axe)
    for (let h = 0; h < RANGS; h++) for (let t = 0; t < TOURS; t++) r.v[h * TOURS + t] = f(h * TOURS + t, (h + 0.5) * PAS)
    return r
  }
  /** Chaque case devient le plus grand de ses voisins, ou leur moyenne. */
  private filtrer(dt: number, dh: number, moyenne: boolean): Relief {
    const r = new Relief(this.axe), { v } = this
    for (let h = 0; h < RANGS; h++) for (let t = 0; t < TOURS; t++) {
      let s = moyenne ? 0 : -Infinity, n = 0
      for (let b = Math.max(0, h - dh); b <= Math.min(RANGS - 1, h + dh); b++) for (let a = -dt; a <= dt; a++) {
        const x = v[b * TOURS + ((t + a + TOURS) % TOURS)]!
        if (moyenne) s += x; else if (x > s) s = x
        n++
      }
      r.v[h * TOURS + t] = moyenne ? s / n : s
    }
    return r
  }
  /** Le plus grand écart voisin, puis un lissage : pas de marche, et rien de ce qui dépassait ne dépasse encore. */
  etaler(dt = 2, dh = 2): Relief { return this.filtrer(dt, dh, false).filtrer(1, 1, true).filtrer(1, 1, true) }
  lire(x: number, y: number, z: number): number {
    reperer(this.axe, x, y, z)
    const t = rT - 0.5, h = Math.max(0, rH - 0.5), a = Math.floor(t), b = Math.floor(h), u = t - a, w = h - b
    const V = (i: number, j: number) => this.v[this.caser(a + i, b + j)]!
    return (V(0, 0) * (1 - u) + V(1, 0) * u) * (1 - w) + (V(0, 1) * (1 - u) + V(1, 1) * u) * w
  }
}

/** La même pièce, chaque sommet écarté de l'axe (ou rapproché) de ce que donne `f`. */
export function deformer<G extends BufferGeometry>(g: G, axe: Axe, f: (x: number, y: number, z: number, r: number) => number): G {
  const p = g.getAttribute('position') as BufferAttribute, q = new Float32Array(p.count * 3)
  let bouge = false
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k), y = p.getY(k), z = p.getZ(k)
    const cx = axe === 'buste' ? 0 : Math.sign(x) * X_JAMBE, cy = Math.min(y, HAUT), r = ecart(x - cx, y - cy, z)
    const d = r > 1e-4 ? f(x, y, z, r) / r : 0
    if (d) bouge = true
    q[k * 3] = x + (x - cx) * d; q[k * 3 + 1] = y + (y - cy) * d; q[k * 3 + 2] = z + z * d
  }
  if (!bouge) return g
  const n = g.clone() as G
  n.setAttribute('position', new BufferAttribute(q, 3))
  n.userData = { ...g.userData, propre: true }
  return n
}

/** Garde les faces dont un sommet au moins passe le filtre. */
export function garder<G extends BufferGeometry>(g: G, f: Garde): G {
  const p = g.getAttribute('position'), i = g.getIndex()!, r: number[] = [], ok = Array.from({ length: p.count }, (_, k) => f(p.getX(k), p.getY(k), p.getZ(k)))
  for (let k = 0; k < i.count; k += 3) { const a = i.getX(k), b = i.getX(k + 1), c = i.getX(k + 2); if (ok[a] || ok[b] || ok[c]) r.push(a, b, c) }
  if (r.length === i.count) return g
  const n = g.clone() as G
  n.setIndex(r)
  n.userData = { ...g.userData, propre: true }
  return n
}

const doux = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Haut de la tige des chaussures : la jambe s'arrête juste dessous. */
export const TIGES: Record<string, number> = { baskets: 0.098, montantes: 0.158, haltero: 0.1, rangers: 0.196, bottes: 0.2, mocassins: 0.068, chaussettes: 0.205 }
/** Vestes et robes : portées par-dessus la bavette d'une salopette. */
const VESTES: ReadonlySet<string> = new Set(['blouson', 'perfecto', 'doudoune', 'sans-manches', 'veste', 'costume', 'capuche', 'tunique', 'kimono', 'cuirasse', 'manteau-fourrure'])
const ROBES: Record<string, number> = { tunique: 0.115, kimono: 0.33 }
/** Distance au corps pour laquelle chaque accessoire a été sculpté : un t-shirt, sauf exception. */
const ASSISE: Record<string, number> = { banane: 0.026, 'medaille-ruban': 0.029, medaille: 0.029, cravate: 0.029, papillon: 0.03, echarpe: 0.034, 'chaine-cubaine': 0.026, 'pendentif-haltere': 0.026 }
const PROCHE = 0.021

/** Bras, manche et main : tout ce qui est au-delà de l'épaule et du côté extérieur. */
export const bras: Garde = (x, y) => {
  const X = Math.abs(x) - EPAULE[0], Y = y - EPAULE[1]
  return X * AXE_BRAS[0] + Y * AXE_BRAS[1] > 0.012 && X * AXE_BRAS[1] - Y * AXE_BRAS[0] < 0.085
}

const tronc: Garde = (x, y, z) => !bras(x, y, z)
/** Le corps nu ne change jamais : mesuré une seule fois. */
const nus = new WeakMap<object, Relief>()
const reliefNu = (g: BufferGeometry): Relief => { let n = nus.get(g); if (!n) nus.set(g, (n = new Relief('buste').mesurer([g], tronc))); return n }

export interface Morceau3 { rayon: string; f: string; g: BufferGeometry }
/**
 * De l'intérieur vers l'extérieur : peau, collant, chaussures, pantalon, haut, salopette, accessoire.
 * Rend la peau et les pièces, dans le même ordre ; une pièce bien placée est rendue telle quelle.
 */
export function ajuster(peau: BufferGeometry, pieces: Morceau3[]): Ajuste {
  const e = etapes(peau, pieces)
  for (;;) { const x = e.next(); if (x.done) return x.value }
}
interface Ajuste { peau: BufferGeometry; pieces: BufferGeometry[] }

/** Chaque `yield` est un moment où l'écran peut reprendre la main. */
function* etapes(peau: BufferGeometry, pieces: Morceau3[]): Generator<void, Ajuste> {
  const corps = peau, r = pieces.map((p) => p.g)
  const ou = (f: (p: Morceau3) => boolean) => pieces.flatMap((p, k) => (f(p) ? [k] : []))
  const hauts = ou((p) => p.rayon === 'hauts'), bas = ou((p) => p.rayon === 'bas'), pieds = ou((p) => p.rayon === 'chaussures')
  const noms = hauts.map((k) => pieces[k]!.f), veste = noms.some((f) => VESTES.has(f)), cordons = noms.includes('capuche-cordons')
  const jupe = noms.map((f) => ROBES[f]).find((y) => y !== undefined)

  // Chaussures : la jambe et le collant entrent dedans, la peau cachée s'arrête sous le bord.
  const tige = Math.max(0, ...pieds.map((k) => TIGES[pieces[k]!.f] ?? 0))
  if (tige) {
    const S = new Relief('jambe').mesurer(pieds.filter((k) => pieces[k]!.f in TIGES).map((k) => r[k]!), (_x, y) => y > (tige < 0.08 ? 0.015 : 0.05) && y < tige)
    const rentrer = (g: BufferGeometry, h = 0) => deformer(g, 'jambe', (x, y, z, d) => {
      if (y > tige + h + 0.03 || y < 0.05) return 0
      const m = S.lire(x, Math.min(y, tige - 0.02), z) - 0.0105 - h / 7
      return m > 0.02 && d > m ? (m - d) * doux(tige + h + 0.03, tige + h + 0.002, y) : 0
    })
    const collant = tige > 0.08 && bas.some((k) => pieces[k]!.f === 'legging')
    peau = tige < 0.08
      // Mocassin : le pied y entre en entier, la cheville sort au ras du bord.
      ? garder(deformer(peau, 'jambe', (x, y, z, d) => { if (y > tige + 0.014) return 0; const m = S.lire(x, Math.min(y, tige - 0.006), z) - 0.009; return m > 0.02 && d > m ? (m - d) * doux(tige + 0.014, tige, y) : 0 }), (_x, y, z) => y > 0.05 || (z < 0.035 && y > 0.02))
      : garder(rentrer(peau), (_x, y) => y > (collant ? 0.3 : tige - 0.018))
    for (const k of bas) if (pieces[k]!.f === 'legging' && tige > 0.08) r[k] = rentrer(r[k]!, 0.036)
  }

  yield
  // Chaussettes dans des claquettes : le pied repose sur la semelle.
  if (pieds.some((k) => pieces[k]!.f === 'claquettes-semelle')) for (const k of pieds) if (pieces[k]!.f === 'chaussettes') {
    const g = r[k]!.clone(), p = g.getAttribute('position')
    for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.03) p.setY(i, 0.03 - (0.03 - p.getY(i)) * 0.25)
    g.userData = { propre: true }
    r[k] = g
  }

  yield
  // Pantalon : un short passe sur le collant, la peau des hanches reste dessous.
  const taille: Garde = (x, y, z) => y > 0.5 && tronc(x, y, z)
  const dessus = bas.filter((k) => pieces[k]!.f !== 'cordon-bas')
  if (dessus.length > 1) {
    const [a, b] = dessus as [number, number], A = new Relief('buste').mesurer([r[a]!], taille), B = new Relief('buste').mesurer([r[b]!], taille)
    const e = Relief.calculer('buste', (j) => (A.v[j]! && B.v[j]! ? Math.max(0, A.v[j]! + 0.006 - B.v[j]!) : 0)).etaler(1, 1)
    for (const k of bas) if (k !== a) r[k] = deformer(r[k]!, 'buste', (x, y, z) => e.lire(x, y, z) * doux(0.46, 0.54, y))
  }
  if (dessus.length) {
    const B = new Relief('buste').mesurer(dessus.map((k) => r[k]!), taille)
    peau = deformer(peau, 'buste', (x, y, z, d) => { if (y < 0.5 || y > 0.66 || bras(x, y, z)) return 0; const m = B.lire(x, Math.min(y, 0.635), z) - 0.013; return m > 0.05 && d > m ? (m - d) * doux(0.66, 0.645, y) * doux(0.5, 0.54, y) : 0 })
  }

  yield
  // Haut et bas : une robe recouvre le pantalon, tout autre haut tombe par-dessus la ceinture.
  if (hauts.length && dessus.length) {
    if (jupe) {
      const H = new Relief('buste').mesurer(hauts.map((k) => r[k]!), tronc)
      for (const k of bas) if (pieces[k]!.f !== 'salopette') r[k] = deformer(r[k]!, 'buste', (x, y, z, d) => { const m = H.lire(x, Math.max(y, jupe + 0.03), z) - 0.016; return m > 0.05 && d > m ? (m - d) * doux(jupe - 0.06, jupe + 0.02, y) : 0 })
    } else if (pieces[dessus[0]!]!.f !== 'salopette' || veste) {
      const B = new Relief('buste').mesurer(dessus.map((k) => r[k]!), (x, y, z) => y < 0.66 && taille(x, y, z))
      yield
      const H = new Relief('buste').mesurer(hauts.map((k) => r[k]!), tronc)
      yield
      const e = Relief.calculer('buste', (j) => (B.v[j]! && H.v[j]! ? Math.max(0, B.v[j]! + 0.007 - H.v[j]!) : 0)).etaler(2, 2)
      for (const k of hauts) r[k] = deformer(r[k]!, 'buste', (x, y, z) => (y < 0.76 && !bras(x, y, z) ? e.lire(x, y, z) : 0))
    }
  }

  yield
  // Salopette : la bavette passe sur le haut, ou reste cachée sous une veste.
  const salopette = bas.find((k) => pieces[k]!.f === 'salopette')
  if (salopette !== undefined && hauts.length) {
    if (veste) {
      const H = new Relief('buste').mesurer(hauts.map((k) => r[k]!), tronc)
      r[salopette] = deformer(garder(r[salopette]!, (_x, y) => y < 0.62), 'buste', (x, y, z, d) => { const m = H.lire(x, Math.max(y, (jupe ?? 0.56) + 0.03), z) - 0.016; return m > 0.05 && d > m ? (m - d) * (jupe ? doux(jupe - 0.06, jupe + 0.02, y) : doux(0.54, 0.6, y)) : 0 })
    } else {
      const nu = reliefNu(corps), H = new Relief('buste').mesurer(hauts.map((k) => r[k]!), tronc)
      const e = Relief.calculer('buste', (j, y) => (y > 0.55 && nu.v[j]! && H.v[j]! ? Math.max(0, H.v[j]! + 0.006 - nu.v[j]! - PROCHE) : 0)).etaler()
      r[salopette] = deformer(r[salopette]!, 'buste', (x, y, z) => e.lire(x, y, z) * doux(0.5, 0.58, y))
    }
  }

  yield
  // Accessoires : posés sur tout le reste.
  const poses = ou((p) => p.rayon === 'accessoires')
  if (poses.length) {
    const sous = [...hauts, ...dessus].map((k) => r[k]!)
    const nu = reliefNu(corps)
    yield
    const G = new Relief('buste').mesurer(sous, (x, y, z) => tronc(x, y, z) && y > 0.1)
    for (const k of poses) {
      yield
      const f = pieces[k]!.f
      if (f === 'cape') {
        const A = new Relief('buste').mesurer([r[k]!]), e = Relief.calculer('buste', (j) => (A.v[j]! && G.v[j]! ? Math.max(0, G.v[j]! + 0.02 - A.v[j]!) : 0)).etaler(2, 3)
        r[k] = deformer(r[k]!, 'buste', (x, y, z) => e.lire(x, y, z))
      } else {
        const e = Relief.calculer('buste', (j, y) => (y > 0.52 && nu.v[j]! && G.v[j]! ? Math.min(0.042, Math.max(0, G.v[j]! - nu.v[j]! - (ASSISE[f] ?? PROCHE) + (cordons ? 0.004 : 0))) : 0)).etaler()
        r[k] = deformer(r[k]!, 'buste', (x, y, z) => e.lire(x, y, z))
      }
    }
  }
  return { peau, pieces: r }
}

const derniers: { peau: BufferGeometry; pieces: Morceau3[]; fini: Ajuste }[] = []
/**
 * Comme `ajuster`, par tranches courtes pour que le doigt réponde toujours, et sans refaire ce qui vient de l'être :
 * une autre couleur, un chapeau ou des lunettes ne changent rien au tombé des habits.
 */
export async function ajusterEnDouceur(peau: BufferGeometry, pieces: Morceau3[]): Promise<Ajuste> {
  const connu = () => derniers.findIndex((d) => d.peau === peau && d.pieces.length === pieces.length && d.pieces.every((p, k) => p.g === pieces[k]!.g && p.f === pieces[k]!.f && p.rayon === pieces[k]!.rayon))
  let i = connu()
  if (i < 0) {
    const e = etapes(peau, pieces)
    let x = e.next()
    for (let t = performance.now(); !x.done; x = e.next()) if (performance.now() - t > 16) { await new Promise((ok) => setTimeout(ok)); t = performance.now() }
    const d = { peau, pieces, fini: x.value }
    // Ces formes appartiennent à la réserve : celle qui se déshabille ne les jette pas, une autre les porte peut-être.
    for (const g of faites(d)) g.userData = { ...g.userData, propre: false }
    derniers.push(d)
    if (derniers.length > 6) for (const g of faites(derniers.shift()!)) g.dispose()
    i = derniers.length - 1
  }
  const d = derniers.splice(i, 1)[0]!
  derniers.push(d)
  return d.fini
}
const faites = (x: (typeof derniers)[number]) => [x.fini.peau, ...x.fini.pieces].filter((g) => g !== x.peau && !x.pieces.some((p) => p.g === g))

/** Cheveux sous une couronne ou un casque audio : tassés là où l'objet appuie, libres ailleurs. Rien pour les autres chapeaux. */
export function tasser(g: BufferGeometry, chapeau: string): BufferGeometry {
  const couronne = chapeau.startsWith('couronne')
  if (!couronne && chapeau !== 'casque-audio') return g
  const limite = (y: number, z: number) => {
    if (couronne) return 1.12 + Math.max(0, 1.55 - y) * 4
    const Z = Math.abs(z)
    return y < 1.43 ? 1.03 + 0.6 * doux(0.08, 0.15, Z) : 1.32 + 0.4 * doux(0.03, 0.12, Z)
  }
  const n = g.clone(), p = n.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) - CRANE_C[1], z = p.getZ(i) - CRANE_C[2], d = Math.hypot(x / CRANE_R[0], y / CRANE_R[1], z / CRANE_R[2]), m = limite(p.getY(i), p.getZ(i))
    if (d > m) p.setXYZ(i, (x * m) / d, CRANE_C[1] + (y * m) / d, CRANE_C[2] + (z * m) / d)
  }
  n.userData = { ...g.userData, propre: true }
  return n
}
