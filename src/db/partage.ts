import type { TypeSerie } from '../domaine/types.ts'
import { uid } from '../domaine/seance.ts'
import { db } from './base.ts'
import { nouvelleRoutine } from './actions.ts'
import type { ExercicePerso, MachinePerso, Routine } from './types.ts'

/** Format court partagé entre amis. Les séries tiennent en une lettre chacune. */
export interface Partage {
  fonte: 1
  nom: string
  exercices: { id: string; s: string; g?: number; n?: string }[]
  machines?: Omit<MachinePerso, 'photo'>[]
  persos?: ExercicePerso[]
}

const LETTRES: Record<TypeSerie, string> = { echauffement: 'e', normale: 'n', degressive: 'd', echec: 'x' }
const TYPES = Object.fromEntries(Object.entries(LETTRES).map(([k, v]) => [v, k])) as Record<string, TypeSerie>

export async function versPartage(r: Routine): Promise<Partage> {
  const groupes = [...new Set(r.exercices.map((e) => e.supersetId).filter((g) => g !== null))]
  const persos = (await db.exercicesPerso.bulkGet(r.exercices.map((e) => e.exerciceId))).filter((e) => e !== undefined)
  const machines = (await db.machinesPerso.bulkGet([...new Set(persos.map((e) => e.machineId))])).filter((m) => m !== undefined)
  return {
    fonte: 1,
    nom: r.nom,
    exercices: r.exercices.map((e) => ({ id: e.exerciceId, s: e.series.map((t) => LETTRES[t]).join(''), ...(e.supersetId ? { g: groupes.indexOf(e.supersetId) } : {}), ...(e.note ? { n: e.note } : {}) })),
    ...(persos.length ? { persos, machines: machines.map(({ photo: _photo, ...m }) => m) } : {}),
  }
}

export function estPartage(x: unknown): x is Partage {
  const p = x as Partage
  return !!p && p.fonte === 1 && typeof p.nom === 'string' && Array.isArray(p.exercices) && p.exercices.every((e) => typeof e?.id === 'string' && typeof e.s === 'string' && /^[endx]*$/.test(e.s))
}

const flux = async (octets: Uint8Array<ArrayBuffer>, t: CompressionStream | DecompressionStream) => new Uint8Array(await new Response(new Blob([octets]).stream().pipeThrough(t)).arrayBuffer())

export async function coder(p: Partage): Promise<string> {
  const o = await flux(new TextEncoder().encode(JSON.stringify(p)), new CompressionStream('deflate-raw'))
  return btoa(Array.from(o, (c) => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Accepte un lien complet, un code seul ou le contenu d'un fichier. Renvoie null si ce n'est pas une routine. */
export async function decoder(texte: string): Promise<Partage | null> {
  const t = texte.trim()
  try {
    if (t.startsWith('{')) { const p: unknown = JSON.parse(t); return estPartage(p) ? p : null }
    const code = /[?&]r=([\w-]+)/.exec(t)?.[1] ?? (/^[\w-]+$/.test(t) ? t : null)
    if (!code) return null
    const o = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
    const p: unknown = JSON.parse(new TextDecoder().decode(await flux(o, new DecompressionStream('deflate-raw'))))
    return estPartage(p) ? p : null
  } catch {
    return null
  }
}

export const lienPartage = async (r: Routine) => `${location.origin}${location.pathname}#/partage?r=${await coder(await versPartage(r))}`

/** Ajoute la routine reçue, et les machines personnelles qui vont avec si elles n'existent pas déjà. */
export async function importerPartage(p: Partage): Promise<string> {
  const groupes = new Map<number, string>()
  const groupe = (g?: number) => (g === undefined ? null : (groupes.get(g) ?? groupes.set(g, uid()).get(g)!))
  const r = nouvelleRoutine(p.nom.slice(0, 80), p.exercices.map((e) => ({ uid: uid(), exerciceId: e.id, series: [...e.s].map((l) => TYPES[l]!), supersetId: groupe(e.g), note: e.n ?? '' })))
  await db.transaction('rw', db.routines, db.machinesPerso, db.exercicesPerso, async () => {
    for (const m of p.machines ?? []) if (!(await db.machinesPerso.get(m.id))) await db.machinesPerso.add(m)
    for (const e of p.persos ?? []) if (!(await db.exercicesPerso.get(e.id))) await db.exercicesPerso.add(e)
    await db.routines.add(r)
  })
  return r.id
}
