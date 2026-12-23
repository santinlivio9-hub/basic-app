/** Façon de parler de la mascotte. */
export type Ton = 'gentil' | 'muscle' | 'mechant'
export const TONS_MASCOTTE: { v: Ton; nom: string; detail: string }[] = [
  { v: 'gentil', nom: 'Gentil', detail: 'Encourage et rassure, toujours de bonne humeur.' },
  { v: 'muscle', nom: 'Musclé', detail: 'Coach énergique : direct, motivant, sans chichi.' },
  { v: 'mechant', nom: 'Méchant', detail: 'Hardcore, avec des gros mots. Pourrit ta flemme et tes excuses, jamais ton physique.' },
]

/** Une réplique par ligne. « L: » ou « R: » en tête : réservée à Livio ou à Rato. */
export type Banque = Record<Ton, string> & {
  /** Version crue du ton « méchant », tirée trois fois sur quatre. */
  trash?: string
}
export type Variables = Record<string, string | number | null | undefined>

const lignes = new Map<string, string[]>()
const decouper = (t: string): string[] => {
  let l = lignes.get(t)
  if (!l) lignes.set(t, (l = t.split('\n').map((x) => x.trim()).filter(Boolean)))
  return l
}

/**
 * `{nom}` est obligatoire : sans valeur, la réplique est écartée.
 * `{, nom}` est facultatif : « Salut{, prenom} » donne « Salut, Alex » ou « Salut ».
 */
export function remplir(modele: string, v: Variables): string | null {
  let ok = true
  const t = modele.replace(/\{(\W*)(\w+)\}/g, (_, avant: string, nom: string) => {
    const x = v[nom]
    if (x === null || x === undefined || x === '') { if (!avant) ok = false; return '' }
    return avant + String(x)
  })
  return ok ? typographie(t) : null
}

/** Apostrophes courbes, espaces insécables devant la ponctuation double et les unités. */
export const typographie = (t: string): string => t.replace(/'/g, '’').replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=(kg|g|kcal|fois|rép|répétitions|séances?|séries?|jours?|min|cm|%|h)\b|%)/g, '$1\u00a0')

/** Petit mélangeur : la même graine donne toujours le même tirage. */
export function hasard(graine: number): number {
  let x = (graine | 0) + 0x6d2b79f5
  x = Math.imul(x ^ (x >>> 15), x | 1)
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296
}
export const graineDe = (t: string): number => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h | 0 }

/** Toutes les répliques possibles, remplies, pour un ton et un personnage. */
export function possibles(b: Banque, ton: Ton, perso: 'livio' | 'rato', v: Variables): string[] {
  return decouper(b[ton]).flatMap((l) => {
    const pour = l.startsWith('L:') ? 'livio' : l.startsWith('R:') ? 'rato' : null
    if (pour && pour !== perso) return []
    const t = remplir(pour ? l.slice(2).trim() : l, v)
    return t ? [t] : []
  })
}

/** Tire une réplique en évitant celles déjà dites récemment. */
export function tirer(b: Banque, ton: Ton, perso: 'livio' | 'rato', v: Variables, graine: number, dites: ReadonlySet<string> = new Set()): string {
  if (ton === 'mechant' && b.trash && hasard(graine * 31 + 7) < 0.75) {
    const crues = possibles({ ...b, mechant: b.trash }, ton, perso, v).filter((x) => !dites.has(x))
    if (crues.length) return crues[Math.floor(hasard(graine) * crues.length)]!
  }
  const l = possibles(b, ton, perso, v)
  const neuves = l.filter((x) => !dites.has(x))
  const choix = neuves.length ? neuves : l
  return choix[Math.floor(hasard(graine) * choix.length)] ?? ''
}
export const compterRepliques = (b: Banque): number => Object.values(b).reduce((n, t) => n + decouper(t).length, 0)
