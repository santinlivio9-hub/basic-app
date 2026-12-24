// Réglages de la boutique : contrôle de ce que la page d'administration envoie. Sans réseau ni base, pour être testé.

/** `collection/x-or`, `hauts/or-capuche`… */
export const OBJET = /^(collection|hauts|bas|chaussures|chapeaux|lunettes|cheveux|accessoires|mains)\/[a-z0-9-]{1,40}$/
const FORMULES = ['mois', 'an', 'vie'] as const
const MODES = ['payant', 'premium', 'gratuit', 'cache']

export interface Reglages {
  limites: boolean
  paiement: boolean
  prix: Record<(typeof FORMULES)[number], number>
  articles: Record<string, { mode?: string; prix?: number }>
  mois: string[]
  /** Ce qui se vend, avec son prix : le paiement ne lit que cette liste. */
  tarifs: Record<string, { nom: string; prix: number }>
}

const objet = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
/** En centimes : de 0,50 € (minimum d'un paiement par carte) à 200 €. */
const prixValable = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 50 && (x as number) <= 20_000

/** Les réglages remis au propre, ou null si quelque chose ne va pas. Un champ inconnu est retiré. */
export function lireReglages(x: unknown): Reglages | null {
  if (!objet(x) || typeof x.limites !== 'boolean' || typeof x.paiement !== 'boolean') return null
  if (!objet(x.prix) || !objet(x.articles) || !objet(x.tarifs) || !Array.isArray(x.mois)) return null
  const prix = x.prix
  if (!FORMULES.every((f) => prixValable(prix[f]))) return null
  const articles: Reglages['articles'] = {}, tarifs: Reglages['tarifs'] = {}
  const a = Object.entries(x.articles), t = Object.entries(x.tarifs)
  if (a.length > 300 || t.length > 300) return null
  for (const [id, v] of a) {
    if (!OBJET.test(id) || !objet(v)) return null
    if (v.mode !== undefined && !MODES.includes(v.mode as string)) return null
    if (v.prix !== undefined && !prixValable(v.prix)) return null
    if (v.mode !== undefined || v.prix !== undefined) articles[id] = { ...(v.mode !== undefined && { mode: v.mode as string }), ...(v.prix !== undefined && { prix: v.prix }) }
  }
  for (const [id, v] of t) {
    if (!OBJET.test(id) || !objet(v) || !prixValable(v.prix) || typeof v.nom !== 'string' || !v.nom.trim() || v.nom.length > 60) return null
    tarifs[id] = { nom: v.nom.trim(), prix: v.prix }
  }
  if (x.mois.length !== 12 || !x.mois.every((m) => typeof m === 'string' && /^[a-z0-9-]{1,40}$/.test(m))) return null
  return { limites: x.limites, paiement: x.paiement, prix: { mois: prix.mois as number, an: prix.an as number, vie: prix.vie as number }, articles, mois: x.mois as string[], tarifs }
}

/** Ce qui a changé, en une ligne pour le journal. */
export function resumer(avant: Partial<Reglages>, apres: Reglages): string {
  const l: string[] = []
  const euros = (c: number) => `${(c / 100).toFixed(2).replace('.', ',')} €`
  if ((avant.limites ?? true) !== apres.limites) l.push(apres.limites ? 'limites du gratuit activées' : 'limites du gratuit coupées')
  if ((avant.paiement ?? false) !== apres.paiement) l.push(apres.paiement ? 'paiement ouvert' : 'paiement fermé')
  for (const f of FORMULES) if (avant.prix?.[f] !== undefined && avant.prix[f] !== apres.prix[f]) l.push(`Premium ${{ mois: 'mois', an: 'an', vie: 'à vie' }[f]} : ${euros(apres.prix[f])}`)
  const ids = new Set([...Object.keys(avant.articles ?? {}), ...Object.keys(apres.articles)])
  const n = [...ids].filter((id) => { const p = avant.articles?.[id], q = apres.articles[id]; return p?.mode !== q?.mode || p?.prix !== q?.prix }).length
  if (n) l.push(`${n} ${n > 1 ? 'objets modifiés' : 'objet modifié'}`)
  if (avant.mois && avant.mois.join() !== apres.mois.join()) l.push('tenues du mois')
  return l.join(', ').slice(0, 300) || 'réglages enregistrés'
}

/** Durée offerte pour une formule demandée ; 0 = à vie. */
export const JOURS: Record<string, number> = { 'premium/mois': 30, 'premium/an': 365, 'premium/vie': 0 }

// Vente ------------------------------------------------------------------------------------
/** Ce que la loi demande d'afficher sur le vendeur. */
export const VENDEUR = ['nom', 'adresse', 'email', 'telephone', 'siret', 'mediateur'] as const
export type Vendeur = Record<(typeof VENDEUR)[number], string>

/** SIRET : 14 chiffres, le dernier est une clé de contrôle (formule de Luhn). */
export function siretValable(x: string): boolean {
  const c = x.replace(/\s/g, '')
  return /^\d{14}$/.test(c) && [...c].reverse().reduce((t, v, i) => { const n = Number(v) * (i % 2 ? 2 : 1); return t + (n > 9 ? n - 9 : n) }, 0) % 10 === 0
}
/** Fiche remise au propre, ou null si un champ rempli ne va pas. Un champ vide est permis tant que la vente est fermée. */
export function lireVendeur(x: unknown): Vendeur | null {
  if (!objet(x)) return null
  const f = {} as Vendeur
  for (const k of VENDEUR) { const v = x[k] ?? ''; if (typeof v !== 'string' || v.length > 300) return null; f[k] = v.trim() }
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return null
  if (f.telephone && !/^\+?[\d .]{10,20}$/.test(f.telephone)) return null
  return f.siret && !siretValable(f.siret) ? null : f
}
/** Ce qui manque encore pour vendre. */
export const manque = (f: Partial<Vendeur> | null | undefined): string[] => VENDEUR.filter((k) => !f?.[k]?.trim())
/** `essai` : clé de test, aucune carte réelle n'est débitée. */
export const genreCle = (cle: string | undefined): 'absente' | 'essai' | 'reelle' => (!cle ? 'absente' : /^(sk|rk)_test_/.test(cle) ? 'essai' : 'reelle')
