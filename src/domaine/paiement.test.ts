import { createHmac } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { COLLECTIONS, tarifsDe } from '../catalogue/boutique.ts'
import { lireReglages, resumer } from '../../supabase/functions/compte/reglages.ts'
import { article, lireEvenement, pagePaiement, signe } from '../../supabase/functions/paiement/noyau.ts'
import { CONFIG_DEFAUT } from './premium.ts'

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

describe('page de paiement', () => {
  it('lit le prix dans les réglages, jamais dans la demande', () => {
    expect(article('premium/an', reglages)).toEqual({ objet: 'premium/an', nom: 'Rato Track Premium, 1 an', centimes: 1499, rythme: 'year' })
    expect(article('premium/vie', reglages)?.rythme).toBeUndefined()
    expect(article('collection/x-or', reglages)?.centimes).toBe(499)
    for (const x of ['premium/jour', 'collection/inconnue', '__proto__', 'constructor', '']) expect(article(x, reglages)).toBeNull()
  })
  it('un abonnement garde la personne pour ses renouvellements', () => {
    const p = pagePaiement(article('premium/mois', reglages)!, QUI, null, 'https://exemple.fr/')
    expect(p.get('mode')).toBe('subscription')
    expect(p.get('line_items[0][price_data][recurring][interval]')).toBe('month')
    expect(p.get('subscription_data[metadata][qui]')).toBe(QUI)
    // Stripe refuse ce champ avec un abonnement.
    expect(p.has('customer_creation')).toBe(false)
  })
  it('un achat simple crée un client, ou reprend le sien', () => {
    const a = article('collection/x-or', reglages)!
    expect(pagePaiement(a, QUI, null, 'https://exemple.fr/').get('customer_creation')).toBe('always')
    const p = pagePaiement(a, QUI, 'cus_1', 'https://exemple.fr/')
    expect(p.get('customer')).toBe('cus_1')
    expect(p.has('customer_creation')).toBe(false)
    expect(p.get('cancel_url')).toBe('https://exemple.fr/#/boutique')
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
    const x = { mode: 'payment', payment_status: 'paid', metadata, amount_total: 499, payment_intent: 'pi_1', customer: 'cus_1' }
    expect(lireEvenement(ev('checkout.session.completed', x))).toEqual({ p_id: 'evt_1', p_genre: 'achat', p_qui: QUI, p_objet: 'collection/x-or', p_centimes: 499, p_reference: 'pi_1', p_client: 'cus_1', p_abonnement: null, p_jusqua: null })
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
    expect(lireEvenement(ev('charge.refunded', { refunded: true, amount_refunded: 499, payment_intent: 'pi_1', customer: 'cus_1' }))).toMatchObject({ p_genre: 'rembourse', p_reference: 'pi_1', p_centimes: -499, p_client: 'cus_1' })
    expect(lireEvenement(ev('charge.refunded', { refunded: false, payment_intent: 'pi_1' }))).toBeNull()
  })
  it('ignore le reste sans planter', () => {
    for (const x of [null, 1, {}, { id: 'evt', type: 'autre' }, { id: 'evt', type: 'invoice.paid' }, { id: 'evt', type: 'checkout.session.completed', data: null }]) expect(lireEvenement(x)).toBeNull()
  })
})
