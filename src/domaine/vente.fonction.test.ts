import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { tarifsDe } from '../catalogue/boutique.ts'
import { base } from './fausseBase.ts'
import { CONFIG_DEFAUT } from './premium.ts'

// La vraie fonction en ligne `compte`, côté administration : ouvrir la vente, remplir la fiche du vendeur, essayer.
const MOI = '11111111-2222-4333-8444-555555555555', SAM = '99999999-2222-4333-8444-555555555555'
const FICHE = { nom: 'Alex Exemple', adresse: '1 rue des Essais', email: 'alex@exemple.fr', telephone: '06 00 00 00 00', siret: '73282932000074', mediateur: 'Médiateur' }
const REGLAGES = { ...CONFIG_DEFAUT, mois: Array.from({ length: 12 }, () => 'x-or'), tarifs: tarifsDe(CONFIG_DEFAUT) }
const secrets: Record<string, string | undefined> = {}
const jeton = (ilYA: number) => `x.${btoa(JSON.stringify({ amr: [{ timestamp: Math.floor(Date.now() / 1000) - ilYA }] }))}.x`
const RECENT = jeton(60), VIEUX = jeton(13 * 3600), AMI = `${jeton(60)}y`
let traiter: (r: Request) => Promise<Response>

beforeAll(async () => {
  vi.stubGlobal('Deno', { env: { get: (k: string) => secrets[k] }, serve: (f: typeof traiter) => { traiter = f } })
  const chemin = '../../supabase/functions/compte/index.ts'
  await import(chemin)
})
beforeEach(() => {
  Object.assign(secrets, { STRIPE_SECRET_KEY: undefined, STRIPE_WEBHOOK_SECRET: undefined })
  base.appels = []
  base.personnes = { [RECENT]: MOI, [VIEUX]: MOI, [AMI]: SAM }
  base.tables = { membres: [{ user_id: MOI, hote: true, provisoire_le: null, testeur: false }, { user_id: SAM, hote: false, provisoire_le: null, testeur: false }], boutique: [{ id: true, config: { ...REGLAGES } }], vendeur: [{ id: true, fiche: {}, publie: false }] }
  base.rpc = { regler_testeur: (a) => { base.tables.membres!.find((m) => m.user_id === a.cible)!.testeur = a.oui; return null } }
})
const agir = async (action: string, corps: object = {}, qui = RECENT) => { const r = await traiter(new Request('https://x', { method: 'POST', headers: { Authorization: `Bearer ${qui}` }, body: JSON.stringify({ action: `admin:${action}`, ...corps }) })); return [r.status, await r.json()] as [number, Record<string, unknown>] }
const ouvrir = () => agir('regler', { config: { ...REGLAGES, paiement: true } })

it('dit ce qui manque, sans jamais montrer une clé', async () => {
  secrets.STRIPE_SECRET_KEY = 'sk_test_secrete'
  const r = await agir('boutique')
  expect(r).toEqual([200, { config: REGLAGES, cle: 'essai', webhook: false, vendeur: {}, testeur: false, stripe: false }])
  expect(JSON.stringify(r)).not.toContain('secrete')
})
it('la vente réelle ne s’ouvre qu’avec clé réelle, confirmation et fiche complète', async () => {
  expect(await ouvrir()).toEqual([400, { erreur: 'stripe' }])
  Object.assign(secrets, { STRIPE_SECRET_KEY: 'sk_test_a', STRIPE_WEBHOOK_SECRET: 'whsec' })
  expect(await ouvrir()).toEqual([400, { erreur: 'stripe' }])
  secrets.STRIPE_SECRET_KEY = 'sk_live_a'
  expect(await ouvrir()).toEqual([400, { erreur: 'vendeur' }])
  expect(base.tables.vendeur![0]!.publie).toBe(false)
  expect((await agir('vendeur', { fiche: { ...FICHE, siret: '12345678901234' } }))).toEqual([400, { erreur: 'vendeur' }])
  expect((await agir('vendeur', { fiche: FICHE }))[1]).toMatchObject({ vendeur: FICHE, stripe: true })
  // Remplie, mais pas encore publique.
  expect(base.tables.vendeur![0]!.publie).toBe(false)
  expect((await ouvrir())[0]).toBe(200)
  expect(base.tables.vendeur![0]!.publie).toBe(true)
  // Une fois ouverte, la fiche ne peut plus se vider.
  expect(await agir('vendeur', { fiche: { ...FICHE, adresse: '' } })).toEqual([400, { erreur: 'vendeur' }])
})
it('sans rien ouvrir, les autres réglages s’enregistrent toujours', async () => {
  expect((await agir('regler', { config: { ...REGLAGES, limites: false } }))[1]).toMatchObject({ config: { limites: false, paiement: false } })
})
it('l’essai ne s’ouvre que pour son propre compte', async () => {
  expect((await agir('testeur', { oui: true, id: SAM, cible: SAM }))[1]).toMatchObject({ testeur: true })
  expect(base.tables.membres!.map((m) => m.testeur)).toEqual([true, false])
  expect((await agir('testeur', { oui: false }))[1]).toMatchObject({ testeur: false })
})
it('refuse un membre ordinaire et une connexion trop ancienne', async () => {
  for (const a of ['boutique', 'regler', 'vendeur', 'testeur']) {
    expect(await agir(a, {}, AMI), a).toEqual([403, { erreur: 'interdit' }])
    expect(await agir(a, {}, VIEUX), a).toEqual([403, { erreur: 'reconnexion' }])
  }
})
