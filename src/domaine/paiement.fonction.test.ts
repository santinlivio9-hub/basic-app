import { createHmac } from 'node:crypto'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { tarifsDe } from '../catalogue/boutique.ts'
import { base } from './fausseBase.ts'
import { CONFIG_DEFAUT } from './premium.ts'

// La vraie fonction en ligne, devant un faux Stripe et une fausse base : qui peut payer, et quand.
const MOI = '11111111-2222-4333-8444-555555555555', SAM = '99999999-2222-4333-8444-555555555555', LINGOT = 'collection/x-or'
const secrets: Record<string, string | undefined> = {}
let traiter: (r: Request) => Promise<Response>
const stripe = vi.fn<(chemin: string, corps: URLSearchParams | null, entetes: Record<string, string>) => [number, unknown]>()

beforeAll(async () => {
  vi.stubGlobal('Deno', { env: { get: (k: string) => secrets[k] }, serve: (f: typeof traiter) => { traiter = f } })
  vi.stubGlobal('fetch', (url: string, o: { body?: URLSearchParams; headers: Record<string, string> }) => { const [status, x] = stripe(url.replace('https://api.stripe.com/v1/', ''), o.body ?? null, o.headers); return Promise.resolve(new Response(JSON.stringify(x), { status })) })
  vi.spyOn(console, 'error').mockImplementation(() => {})
  // Chemin en variable : ce fichier est écrit pour Deno, TypeScript ne doit pas le contrôler ici.
  const chemin = '../../supabase/functions/paiement/index.ts'
  await import(chemin)
})
const membre = (plus = {}) => ({ user_id: MOI, provisoire_le: null, testeur: false, naissance: '2000-01-01', ...plus })
const regler = (cle: string | undefined, webhook: string | undefined, paiement: boolean, m = {}) => {
  Object.assign(secrets, { STRIPE_SECRET_KEY: cle, STRIPE_WEBHOOK_SECRET: webhook })
  base.tables = { membres: [membre(m)], boutique: [{ config: { ...CONFIG_DEFAUT, paiement, tarifs: tarifsDe(CONFIG_DEFAUT) } }], droits: [], possessions: [], paiements: [] }
}
beforeEach(() => {
  base.appels = []
  base.personnes = { moi: MOI, sam: SAM }
  stripe.mockReset().mockReturnValue([200, { id: 'cs_test_1', url: 'https://checkout.stripe.com/c/1' }])
})
const appeler = async (corps: object, jeton = 'moi') => { const r = await traiter(new Request('https://x', { method: 'POST', headers: { Authorization: `Bearer ${jeton}` }, body: JSON.stringify(corps) })); return [r.status, await r.json()] as [number, Record<string, unknown>] }
const payer = (plus = {}) => appeler({ action: 'payer', objet: LINGOT, accord: true, ...plus })
const encaisses = () => base.appels.filter(([n]) => n === 'encaisser').map(([, a]) => a)

describe('qui peut payer', () => {
  it('sans clé, personne', async () => {
    regler(undefined, undefined, true, { testeur: true })
    expect(await payer()).toEqual([503, { erreur: 'ferme' }])
  })
  it('avec une clé d’essai, seul le compte d’essai, même si la vente est dite ouverte', async () => {
    regler('sk_test_a', undefined, true)
    expect(await payer()).toEqual([503, { erreur: 'ferme' }])
    expect(stripe).not.toHaveBeenCalled()
    regler('sk_test_a', undefined, false, { testeur: true })
    expect(await payer()).toEqual([200, { url: 'https://checkout.stripe.com/c/1', page: 'cs_test_1' }])
  })
  it('avec une clé réelle, il faut la confirmation de Stripe et la vente ouverte', async () => {
    for (const [webhook, ouvert] of [[undefined, true], ['whsec', false]] as const) { regler('sk_live_a', webhook, ouvert, { testeur: true }); expect(await payer()).toEqual([503, { erreur: 'ferme' }]) }
    regler('sk_live_a', 'whsec', true)
    expect((await payer())[0]).toBe(200)
  })
  it('l’appli de test ne peut jamais dépenser d’argent réel', async () => {
    regler('sk_live_a', 'whsec', true, { testeur: true })
    for (const action of ['payer', 'verifier', 'renoncer']) expect(await appeler({ action, essai: true, objet: LINGOT, accord: true, page: 'cs_live_1', achat: 'cs_live_1' }), action).toEqual([503, { erreur: 'ferme' }])
    expect(stripe).not.toHaveBeenCalled()
  })
  it('refuse un inconnu, un mot de passe provisoire, un accord absent, un mineur sans ses parents', async () => {
    regler('sk_live_a', 'whsec', true)
    expect((await appeler({ action: 'payer' }, 'faux'))[0]).toBe(401)
    expect((await appeler({ action: 'payer' }, 'sam'))[0]).toBe(403)
    expect(await payer({ accord: undefined })).toEqual([400, { erreur: 'accord' }])
    regler('sk_live_a', 'whsec', true, { provisoire_le: '2026-12-01' })
    expect((await payer())[0]).toBe(403)
    regler('sk_live_a', 'whsec', true, { naissance: `${new Date().getFullYear() - 16}-01-01` })
    expect(await payer()).toEqual([400, { erreur: 'parents' }])
    expect((await payer({ parents: true }))[0]).toBe(200)
  })
  it('ne vend ni le Premium, ni un article gratuit, ni ce qu’on a déjà', async () => {
    regler('sk_live_a', 'whsec', true)
    for (const objet of ['premium/mois', 'premium/an', 'premium/vie', 'hauts/inconnu', 'chapeaux/neon-aureole']) expect(await payer({ objet }), objet).toEqual([400, { erreur: 'objet' }])
    base.tables.possessions = [{ user_id: MOI, objet: LINGOT }]
    expect(await payer()).toEqual([400, { erreur: 'deja' }])
  })
  it('le prix vient du serveur, et la page revient dans la bonne appli', async () => {
    regler('sk_test_a', undefined, false, { testeur: true })
    base.tables.droits = [{ user_id: MOI, client: 'cus_reel' }]
    await payer({ essai: true, prix: 1, centimes: 1 })
    const p = stripe.mock.calls[0]![1]!
    expect(p.get('line_items[0][price_data][unit_amount]')).toBe('499')
    expect(p.get('success_url')).toMatch(/\/basic-app\/admin\/test\/#\/boutique\/achats$/)
    // Un client créé avec la vraie clé n'existe pas pour la clé d'essai.
    expect(p.has('customer')).toBe(false)
  })
})

describe('après le paiement', () => {
  const page = (plus = {}) => ({ id: 'cs_test_1', mode: 'payment', payment_status: 'paid', status: 'complete', livemode: false, metadata: { qui: MOI, objet: LINGOT }, amount_total: 499, payment_intent: 'pi_1', customer: 'cus_1', ...plus })
  const verifier = (p = 'cs_test_1') => appeler({ action: 'verifier', page: p })
  it('au retour, demande à Stripe et donne l’article', async () => {
    regler('sk_test_a', undefined, false, { testeur: true })
    stripe.mockReturnValue([200, page()])
    expect(await verifier()).toEqual([200, { etat: 'paye', objet: LINGOT }])
    expect(encaisses()).toEqual([expect.objectContaining({ p_id: 'cs_test_1', p_genre: 'achat', p_qui: MOI, p_centimes: 499, p_essai: true })])
  })
  it('ne donne rien si ce n’est pas payé, ni avec la page d’un autre', async () => {
    regler('sk_test_a', undefined, false, { testeur: true })
    for (const [x, etat] of [[page({ payment_status: 'unpaid' }), 'attente'], [page({ payment_status: 'unpaid', status: 'open' }), 'ouvert'], [page({ payment_status: 'unpaid', status: 'expired' }), 'annule']] as const) { stripe.mockReturnValue([200, x]); expect(await verifier()).toEqual([200, { etat }]) }
    stripe.mockReturnValue([200, page({ metadata: { qui: SAM, objet: LINGOT } })])
    expect((await verifier())[0]).toBe(403)
    stripe.mockClear()
    for (const p of ['../refunds', 'cs_test_1/expire', 'pi_1']) expect((await verifier(p))[0]).toBe(400)
    expect(stripe).not.toHaveBeenCalled()
    expect(encaisses()).toEqual([])
  })
  it('un message signé de Stripe porte le même identifiant ; un message sans signature valable ne fait rien', async () => {
    regler('sk_live_a', 'whsec', true)
    const corps = JSON.stringify({ id: 'evt_1', type: 'checkout.session.completed', data: { object: page({ id: 'cs_live_1', livemode: true }) } }), t = Math.floor(Date.now() / 1000)
    const envoyer = (v1: string) => traiter(new Request('https://x', { method: 'POST', headers: { 'stripe-signature': `t=${t},v1=${v1}` }, body: corps }))
    expect((await envoyer('0'.repeat(64))).status).toBe(400)
    expect(encaisses()).toEqual([])
    expect((await envoyer(createHmac('sha256', 'whsec').update(`${t}.${corps}`).digest('hex'))).status).toBe(200)
    expect(encaisses()).toEqual([expect.objectContaining({ p_id: 'cs_live_1', p_essai: false })])
  })
})

describe('changer d’avis', () => {
  const JOUR = 86_400_000
  const achat = (age: number, plus = {}) => ({ id: 'cs_live_1', user_id: MOI, genre: 'achat', objet: LINGOT, centimes: 499, reference: 'pi_1', essai: false, le: new Date(Date.now() - age).toISOString(), rembourse_le: null, ...plus })
  const renoncer = (jeton = 'moi') => appeler({ action: 'renoncer', achat: 'cs_live_1' }, jeton)
  it('rembourse en entier pendant 14 jours, même vente fermée', async () => {
    regler('sk_live_a', 'whsec', false)
    base.tables.paiements = [achat(14 * JOUR)]
    stripe.mockReturnValue([200, { id: 're_1' }])
    expect((await renoncer())[0]).toBe(200)
    const [chemin, corps, entetes] = stripe.mock.calls[0]!
    expect([chemin, corps!.get('payment_intent'), corps!.has('amount'), entetes['Idempotency-Key']]).toEqual(['refunds', 'pi_1', false, 'renoncer-cs_live_1'])
    expect(encaisses()).toEqual([expect.objectContaining({ p_id: 'rembourse:pi_1', p_genre: 'rembourse', p_qui: MOI, p_objet: LINGOT, p_centimes: -499 })])
  })
  it('refuse trop tard, deux fois, ou l’achat d’un autre', async () => {
    regler('sk_live_a', 'whsec', true)
    base.tables.membres!.push({ ...membre(), user_id: SAM })
    base.tables.paiements = [achat(18 * JOUR)]
    expect(await renoncer()).toEqual([400, { erreur: 'delai' }])
    base.tables.paiements = [achat(JOUR)]
    expect(await renoncer('sam')).toEqual([400, { erreur: 'achat' }])
    base.tables.paiements = [achat(JOUR, { rembourse_le: 'hier' })]
    expect(await renoncer()).toEqual([400, { erreur: 'achat' }])
    expect(stripe).not.toHaveBeenCalled()
  })
  it('si Stripe refuse, l’article reste ; s’il était déjà remboursé, il part', async () => {
    regler('sk_live_a', 'whsec', true)
    base.tables.paiements = [achat(JOUR)]
    stripe.mockReturnValue([402, { error: { code: 'autre' } }])
    expect((await renoncer())[0]).toBe(500)
    expect(encaisses()).toEqual([])
    stripe.mockReturnValue([400, { error: { code: 'charge_already_refunded' } }])
    expect((await renoncer())[0]).toBe(200)
    expect(encaisses()).toHaveLength(1)
  })
})
