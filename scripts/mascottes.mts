// Fabrique public/mascottes/*.bin (géométries des mascottes et de leurs habits) depuis src/mascotte/forge.
// Usage : npm run mascottes [-- nom1 nom2]. À relancer après toute modification de la forge (un test le vérifie).
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { empreinteForge } from './atelier/empreinte.mjs'
import { PIECES } from '../src/mascotte/forge/pieces.ts'
import { calque, peau } from '../src/mascotte/forge/sdf.ts'
import { OS } from '../src/mascotte/os.ts'

const dossier = 'public/mascottes'
mkdirSync(dossier, { recursive: true })
const demandees = process.argv.slice(2)
if (!demandees.length) for (const f of readdirSync(dossier)) if (f.endsWith('.bin') && !(f.slice(0, -4) in PIECES)) rmSync(`${dossier}/${f}`)
/** Écart avec la valeur précédente, puis octets bas et hauts séparés : le fichier se compresse deux fois mieux. */
const ecarts = (a: Uint16Array, c: number) => {
  const r = Buffer.alloc(a.length * 2)
  for (let i = 0; i < a.length; i++) { const d = (a[i]! - (a[i - c] ?? 0)) & 65535, z = d < 32768 ? d * 2 : (65536 - d) * 2 - 1; r[i] = z & 255; r[a.length + i] = z >> 8 }
  return r
}
const plans = (a: Int8Array | Uint8Array, c: number) => { const n = a.length / c, r = Buffer.alloc(a.length); for (let i = 0; i < a.length; i++) r[(i % c) * n + Math.floor(i / c)] = a[i]! & 255; return r }
let total = 0
for (const [id, m] of Object.entries(PIECES)) {
  if (demandees.length && !demandees.includes(id)) { if (!existsSync(`${dossier}/${id}.bin`)) console.log('manque', id); continue }
  const t0 = Date.now()
  const s = m.calque ? calque(m.f, m.min, m.max, m.pas) : peau(m.f, m.min, m.max, m.pas)
  const n = s.pos.length / 3
  if (!n || n > 65535) throw new Error(`${id} : ${n} sommets`)
  const lo = [0, 1, 2].map((c) => s.pos.reduce((a, v, i) => (i % 3 === c ? Math.min(a, v) : a), 9)), hi = [0, 1, 2].map((c) => s.pos.reduce((a, v, i) => (i % 3 === c ? Math.max(a, v) : a), -9))
  const pos = new Uint16Array(n * 3), nor = new Int8Array(n * 3), idx = new Uint16Array(s.idx)
  for (let i = 0; i < n * 3; i++) { pos[i] = Math.round(((s.pos[i]! - lo[i % 3]!) / (hi[i % 3]! - lo[i % 3]!)) * 65535); nor[i] = Math.round(s.nor[i]! * 127) }
  const col = new Uint8Array(m.couleur ? n * 3 : 0)
  if (m.couleur) for (let i = 0; i < n; i++) m.couleur(s.pos[i * 3]!, s.pos[i * 3 + 1]!, s.pos[i * 3 + 2]!, [s.nor[i * 3]!, s.nor[i * 3 + 1]!, s.nor[i * 3 + 2]!]).forEach((v, k) => { col[i * 3 + k] = Math.round(v * 255) })
  const entete = Buffer.from(JSON.stringify({ n, ni: idx.length, lo, hi, os: m.os ? OS.indexOf(m.os) : -1, couleur: !!m.couleur }))
  const e = Buffer.alloc(4 + Math.ceil((entete.length + 4) / 4) * 4 - 4, 32)
  e.writeUInt32LE(e.length - 4, 0)
  entete.copy(e, 4)
  const z = gzipSync(Buffer.concat([e, ecarts(pos, 3), ecarts(idx, 1), plans(nor, 3), plans(col, 3)]), { level: 9 })
  writeFileSync(`${dossier}/${id}.bin`, z)
  total += z.length
  console.log(`${id} : ${n} sommets, ${idx.length / 3} triangles, ${(z.length / 1024).toFixed(0)} ko, ${Date.now() - t0} ms`)
}
if (!demandees.length) writeFileSync(`${dossier}/empreinte.txt`, empreinteForge())
console.log(`Total ${(total / 1024 / 1024).toFixed(2)} Mo`)
