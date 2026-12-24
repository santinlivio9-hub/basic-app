import type { Acces, ConfigBoutique, ModeArticle } from '../domaine/premium.ts'
import { EXCLUSIFS, TENUES_EXCLUSIVES } from '../mascotte/exclusifs.ts'
import { TENUES, type Habits, type Rayon, type Tenue } from '../mascotte/garderobe.ts'

/** Un objet de la boutique : une tenue entière (`collection/x-or`) ou un article (`hauts/or-capuche`). */
export interface Objet { id: string; nom: string; mode: ModeArticle; prix: number; rayon?: Rayon; tenue?: Tenue }

export const idArticle = (rayon: string, id: string) => `${rayon}/${id}`
export const idCollection = (tenue: string) => `collection/${tenue}`

/** Prix d'origine en centimes : l'administrateur les change dans sa page. */
const PRIX_ARTICLE = 199
const PRIX_COLLECTION: Record<string, number> = { 'x-dragon': 499, 'x-lave': 499, 'x-or': 499, 'x-royal': 499, 'x-glace': 399, 'x-gladiateur': 399, 'x-samourai': 399, 'x-cyborg': 399 }
/** Articles seuls compris dans le Premium : l'abonnement sert dès le premier jour. */
const AVEC_PREMIUM = new Set(['hauts/holo-doudoune', 'bas/holo-pantalon', 'chaussures/holo-baskets', 'chapeaux/neon-aureole', 'chapeaux/neon-casque', 'cheveux/lave-cheveux', 'cheveux/or-cheveux', 'accessoires/or-ailes', 'hauts/or-fourrure', 'mains/lave-kettlebell'])

const RAYONS_EXCLUSIFS = Object.entries(EXCLUSIFS) as [Rayon, { id: string; nom: string }[]][]
export const ARTICLES: Objet[] = RAYONS_EXCLUSIFS.flatMap(([rayon, l]) => l.map((a) => { const id = idArticle(rayon, a.id); return { id, nom: a.nom, rayon, prix: PRIX_ARTICLE, mode: AVEC_PREMIUM.has(id) ? 'premium' as const : 'payant' as const } }))
export const COLLECTIONS: (Objet & { tenue: Tenue })[] = TENUES_EXCLUSIVES.map((tenue) => ({ id: idCollection(tenue.id), nom: tenue.nom, tenue, mode: 'payant', prix: PRIX_COLLECTION[tenue.id] ?? 299 }))
const OBJETS = new Map<string, Objet>([...ARTICLES, ...COLLECTIONS].map((o) => [o.id, o]))

/** Articles exclusifs d'une tenue : le reste de la tenue est déjà gratuit. */
export const contenu = (h: Partial<Habits>): string[] => (Object.entries(h) as [Rayon, string][]).map(([r, id]) => idArticle(r, id)).filter((id) => OBJETS.has(id))
const DANS = new Map<string, string[]>()
for (const c of COLLECTIONS) for (const a of contenu(c.tenue.habits)) DANS.set(a, [...(DANS.get(a) ?? []), c.id])
/** Tenues qui contiennent cet article. */
export const collectionsDe = (id: string): string[] => DANS.get(id) ?? []

export const objetBoutique = (id: string, c: Pick<ConfigBoutique, 'articles'>): Objet | undefined => { const o = OBJETS.get(id); return o && { ...o, ...c.articles[id] } }

/** Peut-on porter cet objet ? Un article s'ouvre aussi avec une des tenues qui le contiennent. */
export function ouvert(id: string, a: Acces): boolean {
  const seul = (x: string): boolean => {
    const o = objetBoutique(x, a.config)
    // Pendant l'essai du paiement, l'administrateur achète comme les autres : les articles se referment pour lui.
    return !o || (a.hote && a.vente !== 'essai') || a.objets.has(x) || o.mode === 'gratuit' || (o.mode === 'premium' && a.premium)
  }
  return seul(id) || collectionsDe(id).some(seul)
}
/** Une tenue est à soi quand tous ses articles exclusifs le sont. */
export const possede = (id: string, a: Acces): boolean => { const c = COLLECTIONS.find((x) => x.id === id); return ouvert(id, a) || (!!c && contenu(c.tenue.habits).every((x) => ouvert(x, a))) }
/** Articles d'une tenue qu'on n'a pas encore. */
export const manquants = (h: Partial<Habits>, a: Acces): Objet[] => contenu(h).filter((id) => !ouvert(id, a)).map((id) => objetBoutique(id, a.config)!)
/** Se montre-t-il dans la boutique et la garde-robe ? Un article retiré reste visible pour qui l'a déjà. */
export const visible = (id: string, a: Acces): boolean => objetBoutique(id, a.config)?.mode !== 'cache' || a.objets.has(id) || a.hote

/** Tenue offerte ce mois-ci aux abonnés. */
export const tenueDuMois = (c: Pick<ConfigBoutique, 'mois'>, maintenant: number): (Objet & { tenue: Tenue }) | undefined => COLLECTIONS.find((x) => x.tenue.id === c.mois[new Date(maintenant).getMonth()])

/** Tarifs à donner au serveur : ce qui se vend, avec les changements de l'administrateur. */
export const tarifsDe = (c: Pick<ConfigBoutique, 'articles'>): Record<string, { nom: string; prix: number }> =>
  Object.fromEntries([...OBJETS.keys()].map((id) => objetBoutique(id, c)!).filter((o) => o.mode === 'payant').map((o) => [o.id, { nom: nomObjet(o.id), prix: o.prix }]))

/** Nom lisible d'un objet donné, demandé ou acheté. */
export function nomObjet(id: string): string {
  if (id.startsWith('premium/') || id === 'premium') return { 'premium/mois': 'Premium, 1 mois', 'premium/an': 'Premium, 1 an', 'premium/vie': 'Premium à vie' }[id] ?? 'Premium'
  const o = OBJETS.get(id)
  return o ? (o.tenue ? `Tenue ${o.nom}` : o.nom) : id
}
/** Rang d'une tenue dans la planche des tenues. */
export const rangTenue = (id: string): number => TENUES.findIndex((t) => t.id === id)
