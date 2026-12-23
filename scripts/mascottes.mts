// Fabrique public/mascottes/*.bin (géométries des mascottes et de leurs habits) depuis src/mascotte/forge.
// Usage : npm run mascottes [-- nom1 nom2]. À relancer après toute modification de la forge (un test le vérifie).
// Chaque pièce est sculptée très fin, puis allégée là où la surface est lisse : le détail reste, le poids part.
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { fileURLToPath } from 'node:url'
import { Worker, isMainThread, parentPort } from 'node:worker_threads'
import { gzipSync } from 'node:zlib'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { empreinteForge } from './atelier/empreinte.mjs'
import { OMBRE_CORPS, PIECES, type Piece } from '../src/mascotte/forge/pieces.ts'
import { calque, ombre, peau } from '../src/mascotte/forge/sdf.ts'
import { OS } from '../src/mascotte/os.ts'

const dossier = 'public/mascottes'
const FINESSE = 0.5

/** Écart avec la valeur précédente, puis octets bas et hauts séparés : le fichier se compresse deux fois mieux. */
const ecarts = (a: Uint16Array, c: number) => {
  const r = Buffer.alloc(a.length * 2)
  for (let i = 0; i < a.length; i++) { const d = (a[i]! - (a[i - c] ?? 0)) & 65535, z = d < 32768 ? d * 2 : (65536 - d) * 2 - 1; r[i] = z & 255; r[a.length + i] = z >> 8 }
  return r
}
const plans = (a: Int8Array | Uint8Array, c: number) => { const n = a.length / c, r = Buffer.alloc(a.length); for (let i = 0; i < a.length; i++) r[(i % c) * n + Math.floor(i / c)] = a[i]! & 255; return r }

function fabriquer(id: string, m: Piece): string {
  const t0 = Date.now(), pas = m.pas * (m.calque ? 1 : FINESSE)
  const s = m.calque ? calque(m.f, m.min, m.max, pas) : peau(m.f, m.min, m.max, pas)
  const brut = s.pos.length / 3
  if (!brut) throw new Error(`${id} : vide`)
  const env = m.os || m.calque ? m.f : (x: number, y: number, z: number) => Math.min(m.f(x, y, z), OMBRE_CORPS(x, y, z))
  // Normale, creux et couleur comptent autant que la forme quand on retire des points.
  const k = m.couleur ? 7 : 4, att = new Float32Array(brut * k)
  for (let i = 0; i < brut; i++) {
    const [x, y, z] = [s.pos[i * 3]!, s.pos[i * 3 + 1]!, s.pos[i * 3 + 2]!], n = [s.nor[i * 3]!, s.nor[i * 3 + 1]!, s.nor[i * 3 + 2]!] as [number, number, number]
    att.set(n, i * k)
    att[i * k + 3] = m.calque ? 1 : ombre(env, x, y, z, n)
    if (m.couleur) att.set(m.couleur(x, y, z, n), i * k + 4)
  }
  let idx = new Uint32Array(s.idx)
  if (!m.calque) {
    const e = m.erreur ?? 0.00042
    idx = MeshoptSimplifier.simplifyWithAttributes(idx, new Float32Array(s.pos), 3, att, k, [0.0035, 0.0035, 0.0035, 0.004, 0.006, 0.006, 0.006].slice(0, k), null, 0, e, ['ErrorAbsolute'])[0] as Uint32Array<ArrayBuffer>
  }
  const [ordre, n] = MeshoptEncoder.reorderMesh(idx, true, true)
  if (!n || n > 65535) throw new Error(`${id} : ${n} sommets`)
  const P = new Float32Array(n * 3), A = new Float32Array(n * k)
  ordre.forEach((v, i) => { if (v < n) { for (let c = 0; c < 3; c++) P[v * 3 + c] = s.pos[i * 3 + c]!; for (let c = 0; c < k; c++) A[v * k + c] = att[i * k + c]! } })
  const lo = [9, 9, 9], hi = [-9, -9, -9]
  for (let i = 0; i < n * 3; i++) { lo[i % 3] = Math.min(lo[i % 3]!, P[i]!); hi[i % 3] = Math.max(hi[i % 3]!, P[i]!) }
  const pos = new Uint16Array(n * 3), nor = new Int8Array(n * 3), creux = new Uint8Array(n), col = new Uint8Array(m.couleur ? n * 3 : 0)
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) {
      pos[i * 3 + c] = Math.round(((P[i * 3 + c]! - lo[c]!) / (hi[c]! - lo[c]! || 1)) * 65535)
      nor[i * 3 + c] = Math.round(A[i * k + c]! * 127)
      if (m.couleur) col[i * 3 + c] = Math.round(Math.min(1, Math.max(0, A[i * k + 4 + c]!)) * 255)
    }
    creux[i] = Math.round(A[i * k + 3]! * 255)
  }
  const entete = Buffer.from(JSON.stringify({ n, ni: idx.length, lo, hi, os: m.os ? OS.indexOf(m.os) : -1, couleur: !!m.couleur }))
  const e = Buffer.alloc(4 + Math.ceil((entete.length + 4) / 4) * 4 - 4, 32)
  e.writeUInt32LE(e.length - 4, 0)
  entete.copy(e, 4)
  const z = gzipSync(Buffer.concat([e, ecarts(pos, 3), ecarts(new Uint16Array(idx), 1), plans(nor, 3), Buffer.from(creux), plans(col, 3)]), { level: 9 })
  writeFileSync(`${dossier}/${id}.bin`, z)
  return `${id} : ${brut} -> ${n} sommets, ${idx.length / 3} triangles, ${(z.length / 1024).toFixed(0)} ko, ${Date.now() - t0} ms`
}

if (isMainThread) {
  mkdirSync(dossier, { recursive: true })
  const demandees = process.argv.slice(2)
  if (!demandees.length) for (const f of readdirSync(dossier)) if (f.endsWith('.bin') && !(f.slice(0, -4) in PIECES)) rmSync(`${dossier}/${f}`)
  const reste = Object.keys(PIECES).filter((id) => !demandees.length || demandees.includes(id))
  for (const id of demandees) if (!(id in PIECES)) throw new Error(`Pièce inconnue : ${id}`)
  for (const id of Object.keys(PIECES)) if (!reste.includes(id) && !existsSync(`${dossier}/${id}.bin`)) console.log('manque', id)
  await Promise.all(Array.from({ length: Math.min(reste.length, availableParallelism()) }, () => new Promise<void>((ok, non) => {
    const w = new Worker(fileURLToPath(import.meta.url))
    const suite = () => { const id = reste.shift(); if (id) w.postMessage(id); else void w.terminate().then(() => ok()) }
    w.on('message', (l: string) => { if (l) console.log(l); suite() })
    w.on('error', non)
  })))
  if (!demandees.length) writeFileSync(`${dossier}/empreinte.txt`, empreinteForge())
} else {
  await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready])
  parentPort!.on('message', (id: string) => parentPort!.postMessage(fabriquer(id, PIECES[id]!)))
  parentPort!.postMessage('')
}
