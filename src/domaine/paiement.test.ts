import { createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { COLLECTIONS, tarifsDe } from '../catalogue/boutique.ts'
import { genreCle, lireReglages, lireVendeur, manque, resumer, siretValable } from '../../supabase/functions/compte/reglages.ts'
import { article, cleEssai, CONDITIONS, lireEvenement, pagePaiement, renoncable as renoncableServeur, signe, VENTE_PREMIUM as VENTE_SERVEUR } from '../../supabase/functions/paiement/noyau.ts'
import { CONFIG_DEFAUT, renoncable, VENTE_PREMIUM } from './premium.ts'

const QUI = '11111111-2222-4333-8444-555555555555'
const mois = COLLECTIONS.map((c) => c.tenue.id)
const reglages = { ...CONFIG_DEFAUT, mois, tarifs: tarifsDe(CONFIG_DEFAUT) }

describe('réglages de la boutique', () => {
  it('accepte ce que la page d’administration envoie, et retire ce qui est inconnu', () => {
    const r = lireReglages({ ...reglages, articles: { 'collection/x-or': { mode: 'gratuit', intrus: 1 }, 'hauts/or-capuche': { prix: 299 } }, intrus: true })
    expect(r).toEqual({ limites: true, paiement: false, prix: CONFIG_DEFAUT.prix, articles: { 'collection/x-or': { mode: 'gratuit' }, 'hauts/or-capuche': { prix: 299 } }, mois, tarifs: reglages.tarifs })
  })
  it('refuse un prix nul, négatif ou à virgule, un mode ou un objet inconnu, une année incomplète', () => {
    for (const prix of [0, -100, 199.5, 49, 20_001, '199', NaN]) expect(lireReglages({ ...reglages, prix: { ...CONFIG_DEFAUT.prix, mois: prix } })).toBeNull()
    expect(lireReglages({ ...reglages, articles: { 'collection/x-or': { mode: 'offert' } } })).toBeNull()
    expect(lireReglages({ ...reglages, articles: { 'premium/vie': { prix: 100 } } })).toBeNull()
    expect(lireReglages({ ...reglages, mois: mois.slice(1) })).toBeNull()
    expect(lireReglages({ ...reglages, tarifs: { 'collection/x-or': { nom: '', prix: 100 } } })).toBeNull()
    expect(lireReglages(null)).toBeNull()
    expect(lireReglages([])).toBeNull()
  })
  it('résume un changement pour le journal', () => {
    const avant = lireReglages(reglages)!
    expect(resumer(avant, avant)).toBe('réglages enregistrés')
    expect(resumer(avant, { ...avant, limites: false, prix: { ...avant.prix, mois: 249 }, articles: { 'collection/x-or': { mode: 'gratuit' } } })).toBe('limites du gratuit coupées, Premium mois : 2,49 €, 1 objet modifié')
  })
  it('ne met en vente que les objets payants, au prix de la boutique', () => {
    const t = tarifsDe({ articles: { 'collection/x-or': { prix: 250 }, 'collection/x-dragon': { mode: 'premium' } } })
    expect(t['collection/x-or']).toEqual({ nom: 'Tenue Lingot', prix: 250 })
    expect(t['collection/x-dragon']).toBeUndefined()
    expect(lireReglages({ ...reglages, tarifs: t })).not.toBeNull()
    expect(JSON.stringify(reglages).length).toBeLessThan(30_000)
  })
})

describe('vendre', () => {
  it('reconnaît une clé d’essai', () => {
    expect([undefined, '', 'sk_test_a', 'rk_test_a', 'sk_live_a', 'rk_live_a'].map(genreCle)).toEqual(['absente', 'absente', 'essai', 'essai', 'reelle', 'reelle'])
    expect(['sk_test_a', 'rk_test_a', 'sk_live_a', 'sk_live_sk_test_a', ''].map(cleEssai)).toEqual([true, true, false, false, false])
  })
  it('l’appli et le serveur ont les mêmes règles', () => {
    expect(VENTE_PREMIUM).toBe(VENTE_SERVEUR)
    const J = 86_400_000, a = { id: 'x', objet: 'x', centimes: 1, essai: false, le: 0, rembourse: null }
    for (const t of [0, 14 * J, 17 * J - 1, 17 * J, 30 * J]) expect(renoncable(a, t), String(t)).toBe(renoncableServeur(0, t))
    expect(renoncable({ ...a, rembourse: 1 }, J)).toBe(false)
  })
  it('la date des conditions est la même à l’écran et sur le paiement', () => {
    const dite = /const VERSION = '(.+)'/.exec(readFileSync('src/ecrans/boutique/Conditions.tsx', 'utf8'))![1]
    expect(new Date(`${CONDITIONS}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })).toBe(dite)
  })
  it('contrôle les informations du vendeur', () => {
    const f = { nom: 'Alex Exemple', adresse: '1 rue des Essais', email: 'alex@exemple.fr', telephone: '06 00 00 00 00', siret: '732 829 320 00074', mediateur: 'Médiateur' }
    expect(lireVendeur({ ...f, intrus: 1 })).toEqual(f)
    expect(manque(f)).toEqual([])
    expect(manque(lireVendeur({ nom: ' Alex ' }))).toEqual(['adresse', 'email', 'telephone', 'siret', 'mediateur'])
    for (const x of [{ siret: '732 829 320 00075' }, { siret: '123' }, { email: 'alex' }, { telephone: 'appelle-moi' }, { nom: 3 }, { adresse: 'a'.repeat(301) }]) expect(lireVendeur({ ...f, ...x }), JSON.stringify(x).slice(0, 40)).toBeNull()
    expect([siretValable('73282932000074'), siretValable('73282932000047')]).toEqual([true, false])
  })
})

describe('page de paiement', () => {
  it('lit le prix dans les réglages, jamais dans la demande', () => {
    // Vendu seulement si on le décide : par défaut, le Premium se demande et s'offre.
    expect(article('premium/an', reglages)).toBeNull()
    expect(article('premium/an', reglages, true)).toEqual({ objet: 'premium/an', nom: 'Rato Track Premium, 1 an', centimes: 1499, rythme: 'year' })
    expect(article('premium/vie', reglages, true)?.rythme).toBeUndefined()
    expect(article('collection/x-or', reglages)?.centimes).toBe(499)
    for (const x of ['premium/jour', 'collection/inconnue', '__proto__', 'constructor', '']) expect(article(x, reglages)).toBeNull()
  })
  it('un abonnement garde la personne pour ses renouvellements', () => {
    const p = pagePaiement(article('premium/mois', reglages, true)!, QUI, null, 'https://exemple.fr/')
    expect(p.get('mode')).toBe('subscription')
    expect(p.get('line_items[0][price_data][recurring][interval]')).toBe('month')
    expect(p.get('subscription_data[metadata][qui]')).toBe(QUI)
    // Stripe refuse ce champ avec un abonnement.
    expect(p.has('customer_creation')).toBe(false)
  })
  it('un achat simple crée un client, ou reprend le sien', () => {
    const a = article('collection/x-or', reglages)!
    expect(pagePaiement(a, QUI, null, 'https://exemple.fr/').get('customer_creation')).toBe('always')
    // Par carte et en euros, comme l'écrivent les conditions de vente : ni autre moyen de payer, ni conversion.
    const seule = pagePaiement(a, QUI, null, 'https://exemple.fr/')
    expect([...seule].filter(([k]) => k.includes('payment_method_types'))).toEqual([['allowed_payment_method_types[0]', 'card']])
    expect(seule.get('adaptive_pricing[enabled]')).toBe('false')
    const p = pagePaiement(a, QUI, 'cus_1', 'https://exemple.fr/')
    expect(p.get('customer')).toBe('cus_1')
    expect(p.has('customer_creation')).toBe(false)
    expect(p.get('success_url')).toBe('https://exemple.fr/#/boutique/achats')
    expect(p.get('cancel_url')).toBe('https://exemple.fr/#/boutique/payer?objet=collection/x-or')
    // Preuve de l'accord, et rappel des droits sur le reçu envoyé par Stripe.
    expect(p.get('metadata[conditions]')).toBe(CONDITIONS)
    expect(p.get('payment_intent_data[description]')).toMatch(/14 jours/)
  })
})

describe('messages de Stripe', () => {
  const secret = 'whsec_essai', t = 1_800_000_000, corps = '{"id":"evt_1"}'
  const v1 = createHmac('sha256', secret).update(`${t}.${corps}`).digest('hex')
  it('n’écoute que ce qui est signé, récent et intact', async () => {
    const maintenant = t * 1000
    expect(await signe(corps, `t=${t},v1=${v1}`, secret, maintenant)).toBe(true)
    // Pendant un changement de clé, Stripe envoie deux signatures.
    expect(await signe(corps, `t=${t},v1=${'0'.repeat(64)},v1=${v1}`, secret, maintenant)).toBe(true)
    expect(await signe(`${corps} `, `t=${t},v1=${v1}`, secret, maintenant)).toBe(false)
    expect(await signe(corps, `t=${t},v0=${v1}`, secret, maintenant)).toBe(false)
    expect(await signe(corps, `t=${t},v1=${v1}`, 'autre', maintenant)).toBe(false)
    expect(await signe(corps, `t=${t},v1=${v1}`, '', maintenant)).toBe(false)
    expect(await signe(corps, `t=${t},v1=${v1}`, secret, maintenant + 301_000)).toBe(false)
    expect(await signe(corps, '', secret, maintenant)).toBe(false)
  })
  const ev = (type: string, object: unknown) => ({ id: 'evt_1', type, data: { object } })
  const metadata = { qui: QUI, objet: 'collection/x-or' }
  it('un achat payé donne l’objet ; un achat pas encore payé, non', () => {
    const x = { mode: 'payment', payment_status: 'paid', metadata, amount_total: 499, payment_intent: 'pi_1', customer: 'cus_1', id: 'cs_live_1', livemode: true }
    expect(lireEvenement(ev('checkout.session.completed', x))).toEqual({ p_id: 'cs_live_1', p_genre: 'achat', p_qui: QUI, p_objet: 'collection/x-or', p_centimes: 499, p_reference: 'pi_1', p_client: 'cus_1', p_abonnement: null, p_jusqua: null, p_essai: false })
    expect(lireEvenement(ev('checkout.session.completed', { ...x, livemode: false }))).toMatchObject({ p_essai: true })
    expect(lireEvenement(ev('checkout.session.completed', { ...x, payment_status: 'unpaid' }))).toBeNull()
    expect(lireEvenement(ev('checkout.session.completed', { ...x, mode: 'subscription' }))).toBeNull()
    expect(lireEvenement(ev('checkout.session.completed', { ...x, metadata: {} }))).toBeNull()
  })
  it('une échéance payée prolonge jusqu’à la fin de la période, avec deux jours de marge', () => {
    const fin = 1_800_000_000
    const x = { id: 'in_1', customer: 'cus_1', amount_paid: 199, parent: { subscription_details: { subscription: 'sub_1', metadata: { qui: QUI, objet: 'premium/mois' } } }, lines: { data: [{ period: { end: fin - 5 } }, { period: { end: fin } }] } }
    expect(lireEvenement(ev('invoice.paid', x))).toMatchObject({ p_genre: 'abonnement', p_abonnement: 'sub_1', p_centimes: 199, p_jusqua: new Date((fin + 2 * 86_400) * 1000).toISOString() })
    expect(lireEvenement(ev('invoice.paid', { ...x, parent: null }))).toBeNull()
  })
  it('un abonnement arrêté finit à sa date ; seul un remboursement total retire', () => {
    expect(lireEvenement(ev('customer.subscription.deleted', { id: 'sub_1', ended_at: 1_800_000_000, metadata: { qui: QUI, objet: 'premium/an' } }))).toMatchObject({ p_genre: 'fin', p_abonnement: 'sub_1', p_jusqua: '2027-01-15T08:00:00.000Z' })
    expect(lireEvenement(ev('charge.refunded', { refunded: true, amount_refunded: 499, payment_intent: 'pi_1', customer: 'cus_1' }))).toMatchObject({ p_id: 'rembourse:pi_1', p_genre: 'rembourse', p_reference: 'pi_1', p_centimes: -499, p_client: 'cus_1' })
    expect(lireEvenement(ev('charge.refunded', { refunded: false, payment_intent: 'pi_1' }))).toBeNull()
  })
  it('ignore le reste sans planter', () => {
    for (const x of [null, 1, {}, { id: 'evt', type: 'autre' }, { id: 'evt', type: 'invoice.paid' }, { id: 'evt', type: 'checkout.session.completed', data: null }]) expect(lireEvenement(x)).toBeNull()
  })
})
