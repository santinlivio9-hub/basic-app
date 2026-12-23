import type { Aliment } from '../catalogue/aliments.ts'
import type { Macros, TypeRepas } from './nutrition.ts'

/** Un aliment proposé. Sans `id`, il n'est pas dans le catalogue : ses valeurs pour 100 g sont une estimation. */
export interface PlatCarte extends Macros { id: string | null; nom: string; grammes: number }
/** Un repas compris, à vérifier avant de l'écrire au carnet. */
export interface Carte { repas: TypeRepas; hier: boolean; plats: PlatCarte[] }

const nombre = (x: unknown, max: number): number | null => (typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= max ? x : null)
const un = (x: number) => Math.round(x * 10) / 10
const MOMENTS: ReadonlySet<unknown> = new Set<TypeRepas>(['petit-dejeuner', 'dejeuner', 'collation', 'diner'])

/** Un aliment venu d'ailleurs. Connu : ses vraies valeurs remplacent celles reçues. Impossible : nul. */
export function lirePlat(x: unknown, aliment: (id: string) => Aliment | undefined): PlatCarte | null {
  if (typeof x !== 'object' || !x) return null
  const o = x as Record<string, unknown>, grammes = nombre(o.grammes, 3000)
  if (!grammes || grammes < 1) return null
  const a = typeof o.id === 'string' ? aliment(o.id) : undefined
  if (a) return { id: a.id, nom: a.nom, grammes: Math.round(grammes), kcal: a.kcal, p: a.p, g: a.g, l: a.l }
  const nom = typeof o.nom === 'string' ? o.nom.replace(/\s+/g, ' ').trim().slice(0, 60) : ''
  const kcal = nombre(o.kcal, 900), p = nombre(o.p, 100), g = nombre(o.g, 100), l = nombre(o.l, 100)
  if (!nom || kcal === null || p === null || g === null || l === null || p + g + l > 105) return null
  // Énergie incohérente avec les protéines, glucides et lipides : on la recalcule. Au-dessus, ce peut être de l'alcool ou des fibres.
  const calcul = 4 * p + 4 * g + 9 * l
  return { id: null, nom: nom.charAt(0).toUpperCase() + nom.slice(1), grammes: Math.round(grammes), kcal: Math.round(kcal < calcul * 0.7 || kcal > calcul * 1.3 + 260 ? calcul : kcal), p: un(p), g: un(g), l: un(l) }
}

export interface ReponseIA { textes: string[]; humeur: string; carte: Carte | null }
/** La réponse du serveur, vérifiée ligne par ligne. Nulle si elle ne vaut rien : la base répond à sa place. */
export function lireReponse(x: unknown, aliment: (id: string) => Aliment | undefined): ReponseIA | null {
  if (typeof x !== 'object' || !x) return null
  const o = x as Record<string, unknown>
  const textes = (Array.isArray(o.textes) ? o.textes : []).filter((t): t is string => typeof t === 'string').map((t) => t.replace(/\*\*|__|^#+ /g, '').trim().slice(0, 700)).filter(Boolean).slice(0, 3)
  if (!textes.length) return null
  const r = o.repas as { moment?: unknown; hier?: unknown; plats?: unknown } | null
  const plats = r && Array.isArray(r.plats) ? r.plats.slice(0, 25).flatMap((q) => lirePlat(q, aliment) ?? []) : []
  return { textes, humeur: typeof o.humeur === 'string' ? o.humeur : 'content', carte: plats.length && r && MOMENTS.has(r.moment) ? { repas: r.moment as TypeRepas, hier: r.hier === true, plats } : null }
}

/** La liste envoyée à l'IA, pour qu'elle réponde avec les aliments de l'appli. */
export const listeAliments = (l: readonly Aliment[]) => l.map((a) => [a.id, a.nom.replace(/[|\n]/g, ' '), a.kcal, a.p, a.g, a.l, `${a.portion.nom} ${a.portion.g} g`.replace(/[|\n]/g, ' ')].join('|')).join('\n')

/** Au moins deux phrases ou quinze mots : la base ne répond qu'à un bout d'un message pareil. */
export const estLong = (t: string) => t.trim().split(/\s+/).length >= 15

/** Ce qu'on donne à son appli Claude : elle répond dans une forme que `lireCollage` sait relire. */
export function demandePourClaude(texte: string, repas: boolean): string {
  if (!repas) return texte
  return `${texte ? `Voici ce que j’ai mangé : ${texte}` : 'Voici la photo de ce que j’ai mangé.'}

Estime chaque aliment (détaille les plats composés, compte l’huile et les sauces, respecte le poids total si je le donne). Réponds seulement avec un bloc de code, une ligne par aliment, sans total, sous cette forme :
Nom | grammes mangés | kcal | protéines | glucides | lipides
Les kcal et les macros sont celles de la quantité mangée, en chiffres sans unité.`
}

/** Relit la réponse collée. Les valeurs sont pour la quantité mangée, on les ramène à 100 g. */
export function lireCollage(texte: string): PlatCarte[] | null {
  const plats = texte.split('\n').flatMap((ligne) => {
    const c = ligne.replace(/^[\s|>*-]+|[\s|]+$/g, '').split('|').map((x) => x.trim())
    if (c.length !== 6 || /^\**total/i.test(c[0]!)) return []
    const [grammes, ...v] = c.slice(1).map((x) => { const m = /^~?\s*(\d[\d\s\u202f\u00a0]*(?:[.,]\d+)?)\s*(?:g|kcal)?$/i.exec(x); return m ? Number(m[1]!.replace(/[\s\u202f\u00a0]/g, '').replace(',', '.')) : Number.NaN })
    if (!grammes || v.some(Number.isNaN)) return []
    const [kcal, p, g, l] = v.map((x) => (x * 100) / grammes)
    return lirePlat({ id: null, nom: c[0]!.replace(/\*+/g, ''), grammes, kcal, p, g, l }, () => undefined) ?? []
  })
  return plats.length ? plats.slice(0, 25) : null
}
