// Réponses de l'IA pour la discussion : repas compliqués, photos, messages que la base ne comprend pas.
// `verify_jwt` est coupé, la session est vérifiée ici. Rien de ce qui est écrit n'est gardé ni journalisé : on compte seulement les demandes.
import Anthropic from 'npm:@anthropic-ai/sdk@1.25.0'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { construire, lireDemande, lireSortie } from './noyau.ts'

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } })
const ENTETES = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}
const rendre = (corps: unknown, statut = 200) => new Response(JSON.stringify(corps), { status: statut, headers: ENTETES })
const non = (erreur: string, statut = 400) => rendre({ erreur }, statut)

/** Demandes par jour : large pour discuter, assez bas pour qu'un compte détourné ne coûte que quelques centimes. */
const MAXI = 150, MAXI_HOTE = 400, MAXI_TOTAL = 1500

async function membre(req: Request): Promise<{ id: string; hote: boolean; majeur: boolean } | null> {
  const jeton = req.headers.get('Authorization')?.replace(/^Bearer /, '')
  if (!jeton) return null
  const { data } = await admin.auth.getUser(jeton)
  if (!data.user) return null
  const { data: m } = await admin.from('membres').select('hote, naissance, provisoire_le').eq('user_id', data.user.id).maybeSingle()
  if (!m || m.provisoire_le) return null
  const limite = new Date()
  limite.setUTCFullYear(limite.getUTCFullYear() - 18)
  return { id: data.user.id, hote: m.hote, majeur: !!m.naissance && m.naissance <= limite.toISOString().slice(0, 10) }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: ENTETES })
  if (req.method !== 'POST') return non('methode', 405)
  if (Number(req.headers.get('content-length') ?? 0) > 1_800_000) return non('taille', 413)
  try {
    const m = await membre(req)
    if (!m) return non('interdit', 401)
    const corps = await req.text()
    if (corps.length > 1_800_000) return non('taille', 413)
    const b = JSON.parse(corps) as Record<string, unknown>
    const cle = Deno.env.get('ANTHROPIC_API_KEY')
    if (b.action === 'etat') return rendre({ etat: !m.majeur ? 'age' : cle ? 'pret' : 'sans-cle' })
    if (b.action !== 'repondre') return non('action')
    if (!m.majeur) return non('majeur', 403)
    if (!cle) return non('sans-cle', 503)
    const d = lireDemande(b)
    if (!d) return non('demande')

    const { data: reste, error } = await admin.rpc('compter_ia', { p_qui: m.id, p_maxi: m.hote ? MAXI_HOTE : MAXI, p_total: MAXI_TOTAL, p_hote: m.hote })
    if (error) throw error
    if (reste < 0) return non('limite', 429)
    const payer = async (entree: number, sortie: number, rendre: boolean) => { const { error } = await admin.rpc('payer_ia', { p_qui: m.id, p_entree: entree, p_sortie: sortie, p_rendre: rendre }); if (error) console.error('payer_ia', error.code) }

    const client = new Anthropic({ apiKey: cle, timeout: 40_000, maxRetries: 1 })
    try {
      const r = await client.messages.create(construire(d))
      const x = lireSortie(r)
      const u = r.usage
      await payer(u.input_tokens + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0), u.output_tokens, false)
      return x ? rendre({ reponse: x, reste }) : non('muet', 502)
    } catch (e) {
      await payer(0, 0, true)
      // Le type et le statut seulement : le message d'erreur pourrait reprendre un bout de la demande.
      console.error('ia', e instanceof Anthropic.APIError ? e.status : 'reseau')
      if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return non('sans-cle', 503)
      if (e instanceof Anthropic.RateLimitError) return non('limite', 429)
      return non('muet', 502)
    }
  } catch (e) {
    console.error('ia', e instanceof Error ? e.name : 'erreur')
    return non('serveur', 500)
  }
})
