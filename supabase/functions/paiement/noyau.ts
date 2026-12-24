// Le cœur du paiement, sans réseau ni base : ce qu'on demande à Stripe et ce qu'on comprend de ses messages.

export const VERSION = '2026-12-16.endive'
/** Écart toléré entre l'heure de Stripe et la nôtre, en secondes. Au-delà, un message a pu être rejoué. */
const TOLERANCE = 300
/** Le renouvellement est parfois prélevé quelques heures après la fin de la période : on ne coupe pas pour ça. */
const MARGE = 2 * 86_400

/** Le Premium ne se vend pas pour l'instant : décision de Livio du 24 décembre 2026. Il s'offre, ou se demande. */
export const VENTE_PREMIUM = false
/** Conditions de vente acceptées avant de payer : cette date part avec le paiement, comme preuve. À changer avec `src/ecrans/boutique/Conditions.tsx`. */
export const CONDITIONS = '2026-12-24'

/** Une clé de test n'encaisse rien : on paie avec une fausse carte. */
export const cleEssai = (cle: string): boolean => /^(sk|rk)_test_/.test(cle)

/** Quatorze jours pour changer d'avis. Trois de plus au bouton : un délai qui finit un week-end ou un jour férié est prolongé. */
export const RENONCER_MS = 17 * 86_400_000
export const renoncable = (le: number, maintenant: number): boolean => maintenant - le < RENONCER_MS

export type Formule = 'mois' | 'an' | 'vie'
export interface Tarifs { prix?: Partial<Record<Formule, number>>; tarifs?: Record<string, { nom: string; prix: number }>; paiement?: boolean }
export interface Article { objet: string; nom: string; centimes: number; rythme?: 'month' | 'year' }

/** Ce que coûte un objet, lu dans les réglages du serveur : le téléphone ne donne que son nom. */
export function article(objet: string, c: Tarifs, premium = VENTE_PREMIUM): Article | null {
  const f = /^premium\/(mois|an|vie)$/.exec(objet)?.[1] as Formule | undefined
  if (f && !premium) return null
  const centimes = f ? c.prix?.[f] : Object.hasOwn(c.tarifs ?? {}, objet) ? c.tarifs![objet]!.prix : undefined
  if (!Number.isInteger(centimes) || centimes! < 50) return null
  if (!f) return { objet, nom: `Rato Track : ${c.tarifs![objet]!.nom}`, centimes: centimes! }
  return { objet, nom: `Rato Track Premium${{ mois: ', 1 mois', an: ', 1 an', vie: ' à vie' }[f]}`, centimes: centimes!, ...(f !== 'vie' && { rythme: f === 'an' ? 'year' as const : 'month' as const }) }
}

/** Page de paiement à ouvrir. Un abonnement garde la personne et la formule avec lui, pour ses renouvellements. */
export function pagePaiement(a: Article, qui: string, client: string | null, site: string): URLSearchParams {
  const premium = a.objet.startsWith('premium/')
  const p = new URLSearchParams({
    mode: a.rythme ? 'subscription' : 'payment', locale: 'fr', client_reference_id: qui,
    // Par carte et en euros, comme l'écrivent les conditions de vente : ni autre moyen de payer, ni conversion.
    'allowed_payment_method_types[0]': 'card', 'adaptive_pricing[enabled]': 'false',
    success_url: `${site}#/${premium ? 'premium?merci=1' : 'boutique/achats'}`, cancel_url: `${site}#/${premium ? 'premium' : `boutique/payer?objet=${a.objet}`}`,
    'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'eur', 'line_items[0][price_data][unit_amount]': String(a.centimes), 'line_items[0][price_data][product_data][name]': a.nom,
    'metadata[qui]': qui, 'metadata[objet]': a.objet, 'metadata[conditions]': CONDITIONS,
  })
  if (a.rythme) {
    p.set('line_items[0][price_data][recurring][interval]', a.rythme)
    p.set('subscription_data[metadata][qui]', qui)
    p.set('subscription_data[metadata][objet]', a.objet)
  } else {
    // Écrit sur le reçu que Stripe envoie par e-mail : la personne garde une trace de ses droits.
    p.set('payment_intent_data[description]', `${a.nom}. Contenu numérique fourni tout de suite. Remboursé sur demande pendant 14 jours : Boutique, Mes achats, « Renoncer à cet achat ».`)
    p.set('payment_intent_data[metadata][conditions]', CONDITIONS)
    if (!client) p.set('customer_creation', 'always')
  }
  if (client) p.set('customer', client)
  return p
}

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
/** Même durée quel que soit le premier caractère faux : la réponse n'aide pas à deviner. */
function egal(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}
/** Le message vient-il de Stripe, et vient-il d'être envoyé ? `corps` doit être le texte reçu, sans aucune retouche. */
export async function signe(corps: string, entete: string, secret: string, maintenant: number): Promise<boolean> {
  const l = entete.split(',').map((x) => x.trim().split('=') as [string, string])
  const t = l.find(([k]) => k === 't')?.[1] ?? ''
  if (!secret || !/^\d{1,12}$/.test(t) || Math.abs(maintenant / 1000 - Number(t)) > TOLERANCE) return false
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const attendu = hex(await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode(`${t}.${corps}`)))
  return l.some(([k, v]) => k === 'v1' && egal(v ?? '', attendu))
}

export interface Encaissement {
  p_id: string; p_genre: 'achat' | 'abonnement' | 'fin' | 'rembourse'; p_qui: string | null; p_objet: string | null; p_centimes: number
  p_reference: string | null; p_client: string | null; p_abonnement: string | null; p_jusqua: string | null
  /** Payé avec une fausse carte : ce n'est pas de l'argent, et ça s'efface en fermant l'essai. */
  p_essai: boolean
}
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
type O = Record<string, unknown>
const o = (x: unknown): O => (typeof x === 'object' && x !== null ? x as O : {})
/** Stripe donne un identifiant, ou l'objet entier. */
const id = (x: unknown): string | null => (typeof x === 'string' ? x : typeof o(x).id === 'string' ? o(x).id as string : null)
const quand = (s: unknown): string | null => (typeof s === 'number' ? new Date(s * 1000).toISOString() : null)

const de = (m: unknown) => { const { qui, objet } = o(m); return typeof qui === 'string' && UUID.test(qui) && typeof objet === 'string' ? { p_qui: qui, p_objet: objet } : null }

/**
 * Un achat payé, ou null. Lu au retour dans l'appli et dans le message de Stripe : l'identifiant est celui
 * de la page de paiement, donc le même achat ne compte qu'une fois, quel que soit le premier arrivé.
 */
export function lireAchat(page: unknown): Encaissement | null {
  const x = o(page), p_id = id(x), q = de(x.metadata)
  if (!p_id || !q || x.mode !== 'payment' || x.payment_status !== 'paid') return null
  return { p_id, p_genre: 'achat', ...q, p_centimes: Number(x.amount_total) || 0, p_reference: id(x.payment_intent), p_client: id(x.customer), p_abonnement: null, p_jusqua: null, p_essai: x.livemode !== true }
}
/** Un achat rendu en entier. Même identifiant depuis l'appli et depuis Stripe. */
export const lireRendu = (reference: string, centimes: number, essai: boolean, client: string | null = null): Encaissement =>
  ({ p_id: `rembourse:${reference}`, p_genre: 'rembourse', p_qui: null, p_objet: null, p_centimes: -centimes, p_reference: reference, p_client: client, p_abonnement: null, p_jusqua: null, p_essai: essai })

/** Ce qu'un message de Stripe change, ou null s'il ne nous concerne pas. Un remboursement sans `p_qui` se retrouve par sa référence. */
export function lireEvenement(e: unknown): Encaissement | null {
  const ev = o(e), x = o(o(ev.data).object), p_id = id(ev.id)
  if (!p_id) return null
  const base = { p_id, p_reference: null, p_client: id(x.customer), p_abonnement: null, p_jusqua: null, p_centimes: 0, p_essai: x.livemode !== true }
  switch (ev.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': return lireAchat(x)
    case 'invoice.paid': {
      const s = o(o(x.parent).subscription_details), q = de(s.metadata), abonnement = id(s.subscription)
      const fin = Math.max(0, ...((o(x.lines).data as O[] | undefined) ?? []).map((l) => Number(o(l.period).end) || 0))
      if (!q || !abonnement || !fin) return null
      return { ...base, ...q, p_genre: 'abonnement', p_centimes: Number(x.amount_paid) || 0, p_reference: id(x), p_abonnement: abonnement, p_jusqua: quand(fin + MARGE) }
    }
    case 'customer.subscription.deleted': {
      const q = de(x.metadata)
      return q && { ...base, ...q, p_genre: 'fin', p_abonnement: id(x), p_jusqua: quand(x.ended_at) }
    }
    case 'charge.refunded': {
      // Un remboursement partiel ne retire rien.
      return x.refunded === true ? lireRendu(id(x.payment_intent) ?? p_id, Number(x.amount_refunded) || 0, base.p_essai, base.p_client) : null
    }
    default: return null
  }
}
