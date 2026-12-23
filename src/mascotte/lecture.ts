import { BufferAttribute, BufferGeometry } from 'three'
import { OS, poids, type Os } from './os.ts'

export interface Forme { g: BufferGeometry; os: Os | null }
/** Robes : le tissu va d'une jambe à l'autre. */
const ROBES: ReadonlySet<string> = new Set(['tunique', 'kimono', 'kilt'])
const cache = new Map<string, Promise<Forme>>()

/** Charge une pièce de public/mascottes (géométrie compressée par scripts/mascottes.mts). */
export function lireForme(id: string): Promise<Forme> {
  let p = cache.get(id)
  if (!p) {
    p = ouvrir(id)
    p.catch(() => cache.delete(id))
    cache.set(id, p)
  }
  return p
}

async function ouvrir(id: string): Promise<Forme> {
  const r = await fetch(`${import.meta.env.BASE_URL}mascottes/${id}.bin`)
  if (!r.ok || !r.body) throw new Error(`Pièce introuvable : ${id}`)
  return decoder(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), ROBES.has(id))
}

export function decoder(b: ArrayBuffer, robe = false): Forme {
  const o = new Uint8Array(b), l = new DataView(b).getUint32(0, true)
  const { n, ni, lo, hi, os, couleur } = JSON.parse(new TextDecoder().decode(o.subarray(4, 4 + l))) as { n: number; ni: number; lo: number[]; hi: number[]; os: number; couleur: boolean }
  let q = 4 + l
  const ecarts = (m: number, c: number) => {
    const r = new Uint16Array(m)
    for (let i = 0; i < m; i++) { const z = o[q + i]! | (o[q + m + i]! << 8); r[i] = (i < c ? 0 : r[i - c]!) + (z & 1 ? -((z + 1) >> 1) : z >> 1) }
    q += m * 2
    return r
  }
  const plans = (r: Int8Array | Uint8Array) => { for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) r[i * 3 + c] = o[q + c * n + i]!; q += n * 3; return r }
  const bp = ecarts(n * 3, 3), idx = ecarts(ni, 1)
  const pos = new Float32Array(n * 3)
  for (let i = 0; i < n * 3; i++) pos[i] = lo[i % 3]! + (bp[i]! / 65535) * (hi[i % 3]! - lo[i % 3]!)
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('normal', new BufferAttribute(plans(new Int8Array(n * 3)), 3, true))
  g.setAttribute('creux', new BufferAttribute(o.slice(q, q + n), 1, true))
  q += n
  if (couleur) g.setAttribute('color', new BufferAttribute(plans(new Uint8Array(n * 3)), 3, true))
  g.setIndex(new BufferAttribute(idx, 1))
  if (os < 0) {
    const si = new Uint8Array(n * 4), sp = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) poids(pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!, robe).forEach((e, k) => { si[i * 4 + k] = e.o; sp[i * 4 + k] = e.p })
    g.setAttribute('skinIndex', new BufferAttribute(si, 4))
    g.setAttribute('skinWeight', new BufferAttribute(sp, 4))
  }
  return { g, os: os < 0 ? null : OS[os]! }
}

/** La même pièce de l'autre côté du corps. */
export function refleter(g: BufferGeometry): BufferGeometry {
  const r = g.clone(), p = r.getAttribute('position') as BufferAttribute, n = r.getAttribute('normal') as BufferAttribute, i = r.getIndex()!
  for (let k = 0; k < p.count; k++) { p.setX(k, -p.getX(k)); n.setX(k, -n.getX(k)) }
  for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a) }
  return r
}
