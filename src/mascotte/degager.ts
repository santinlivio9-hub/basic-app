import { Matrix4, Vector3 } from 'three'
import type { Modele } from '../scene3d/machines/type.ts'
import { resoudre } from '../scene3d/mannequin/squelette.ts'
import { GABARIT, placer, TETE, type Tete } from './machine.ts'
import { CRANE_C, CRANE_R, REPOS } from './os.ts'

/* Place de la tête des mascottes sur les machines. Sert à `npm run tetes` et à son test, jamais dans l'appli. */

interface P { p: Vector3; mou: boolean }
const PAS = 0.018

/** Points des faces d'une géométrie, un par petit cube. `mou` : appartient à un coussin. */
function semer(g: ReturnType<Modele['fixe']['geometrie']>): P[] {
  const p = g.attributes.position!, m = g.attributes.matiere!, idx = g.index!, r = new Map<string, P>()
  const s = [0, 1, 2].map(() => new Vector3()) as [Vector3, Vector3, Vector3], q = new Vector3()
  for (let i = 0; i < idx.count; i += 3) {
    s.forEach((w, k) => w.fromBufferAttribute(p, idx.getX(i + k)))
    const [a, b, c] = s, mou = Math.abs(m.getX(idx.getX(i)) - 0.72) < 1e-3
    const n = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / PAS))
    for (let u = 0; u <= n; u++) for (let w = 0; w <= n - u; w++) {
      q.copy(a).multiplyScalar(1 - (u + w) / n).addScaledVector(b, u / n).addScaledVector(c, w / n)
      const cle = `${Math.round(q.x / PAS)},${Math.round(q.y / PAS)},${Math.round(q.z / PAS)}`
      if (!r.has(cle)) r.set(cle, { p: q.clone(), mou })
    }
  }
  return [...r.values()]
}

/** Crâne, cheveux et joues : un œuf un peu plus large que la tête nue. */
const RAYON = [CRANE_R[0] + 0.022, CRANE_R[1] + 0.025, CRANE_R[2] + 0.018]
/** De combien un point entre dans la tête, en mètres. Négatif dehors. */
export function dansTete(q: Vector3, e: number): number {
  return (1 - Math.hypot((q.x - CRANE_C[0]) / RAYON[0]!, (q.y - CRANE_C[1]) / RAYON[1]!, (q.z - CRANE_C[2]) / RAYON[2]!)) * 0.25 * e
}

/** Ce qui entoure la tête à chaque instant, dans l'espace de la scène. */
function entourage(m: Modele) {
  const fixe = semer(m.fixe.geometrie()), mobiles = m.mobiles.map((p) => semer(p.geometrie()))
  return (m.cycle ? [0, 0.25, 0.5, 0.75] : [0, 0.25, 0.5, 0.75, 1]).map((t) => {
    const i = m.poser(t), s = resoudre(i.pose), x = placer(s)
    const c = new Vector3(...CRANE_C).applyMatrix4(x.tete)
    const pres = (l: P[], M?: Matrix4) => l.flatMap((q) => { const p = M ? q.p.clone().applyMatrix4(M) : q.p; return p.distanceTo(c) < 0.42 ? [{ p, mou: q.mou }] : [] })
    const points = [...pres(fixe), ...mobiles.flatMap((l, k) => pres(l, i.mobiles[k]!)), ...i.cables.flatMap((l) => l.slice(1).flatMap((b, k) => Array.from({ length: 60 }, (_, n) => l[k]!.clone().lerp(b, n / 60))).filter((p) => p.distanceTo(c) < 0.42).map((p) => ({ p, mou: false })))]
    // Bras, avant-bras et poings, en boudins.
    const bras = (['G', 'D'] as const).flatMap((k) => [['bras', 'avant', 0.055], ['avant', 'main', 0.045]].map(([a, b, r]) => ({ a: new Vector3(...REPOS[`${a}${k}` as 'brasG']).applyMatrix4(x[`${a}${k}` as 'brasG']), b: new Vector3(...REPOS[`${b}${k}` as 'mainG']).applyMatrix4(x[`${b}${k}` as 'mainG']), r: r as number })))
    // Ce qui se trouve derrière le buste, puis sous les fesses et derrière les jambes, dans l'espace de la mascotte.
    const buste = x.torse.clone().invert(), ici = [...fixe.map((q) => q.p), ...mobiles.flatMap((l, k) => l.map((q) => q.p.clone().applyMatrix4(i.mobiles[k]!)))], q = new Vector3()
    let sac = false, cape = false
    for (const p of ici) {
      q.copy(p).applyMatrix4(buste)
      if (Math.abs(q.x) < 0.2 && q.z < -0.13 && q.z > -0.3 && q.y > 0.6 && q.y < 1.04) sac = true
      if (Math.abs(q.x) < 0.24 && q.z < -0.1 && q.z > -0.3 && q.y > 0.3 && q.y < 1.04) cape = true
    }
    return { s, points, bras, sac, cape }
  })
}

export interface Reste { dur: number; mou: number; sol: number; bras: number }
function mesurer(l: ReturnType<typeof entourage>, t: Tete): Reste {
  const r = { dur: 0, mou: 0, sol: 0, bras: 0 }, q = new Vector3()
  for (const { s, points, bras } of l) {
    const x = placer(s, GABARIT, t, true).tete, inv = x.clone().invert()
    for (const { p, mou } of points) { const d = dansTete(q.copy(p).applyMatrix4(inv), t.e); if (mou) { if (d > r.mou) r.mou = d } else if (d > r.dur) r.dur = d }
    const c = q.set(...CRANE_C).applyMatrix4(x)
    r.sol = Math.max(r.sol, 0.262 * t.e - c.y)
    for (const b of bras) for (let k = 0; k <= 8; k++) r.bras = Math.max(r.bras, dansTete(b.a.clone().lerp(b.b, k / 8).applyMatrix4(inv), t.e) + b.r)
  }
  return r
}
const cout = (r: Reste, t: Tete) => 90 * Math.max(0, r.dur - 0.004) + 60 * Math.max(0, r.mou - 0.025) + 90 * Math.max(0, r.sol) + 7 * Math.max(0, r.bras - 0.02) + Math.abs(t.i) / 80 + (0.8 - t.e) * 4 + Math.abs(t.a) * 6 + t.h * 6

export function chercher(m: Modele): { tete: Tete; reste: Reste; sac: boolean; cape: boolean } {
  const l = entourage(m)
  let bon = { c: cout(mesurer(l, TETE), TETE), tete: TETE, reste: mesurer(l, TETE) }
  for (const e of [0.8, 0.74, 0.68, 0.62]) for (const i of [-30, -20, -10, 0, 10, 20, 30, 40]) for (const a of [0, 0.03, 0.06, 0.09, -0.04, -0.08, -0.12]) for (const h of [0, 0.03, 0.06]) {
    const t = { e, i, a, h }
    if (cout({ dur: 0, mou: 0, sol: 0, bras: 0 }, t) >= bon.c) continue
    const r = mesurer(l, t), c = cout(r, t)
    if (c < bon.c - 1e-6) bon = { c, tete: t, reste: r }
  }
  return { tete: bon.tete, reste: bon.reste, sac: l.some((x) => x.sac), cape: l.some((x) => x.cape) }
}
export const verifier = (m: Modele, t: Tete): Reste => mesurer(entourage(m), t)
