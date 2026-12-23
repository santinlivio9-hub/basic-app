// Compte sur invitation : créer, retrouver l'accès, refaire le code de secours, inviter, supprimer.
// `verify_jwt` est coupé car on crée un compte sans être connecté : chaque action vérifie elle-même un code ou une session.
import { createClient } from 'jsr:@supabase/supabase-js@2'

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } })

const ENTETES = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}
const rendre = (corps: unknown, statut = 200) => new Response(JSON.stringify(corps), { status: statut, headers: ENTETES })
const non = (erreur: string, statut = 400) => rendre({ erreur }, statut)

// Sans 0, O, 1, I ni L : un code se recopie à la main.
const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
function tirer(groupes: number): string {
  const sortie: string[] = []
  while (sortie.length < groupes * 4) for (const o of crypto.getRandomValues(new Uint8Array(32))) if (o < 248 && sortie.length < groupes * 4) sortie.push(LETTRES[o % 31])
  return sortie.join('').replace(/(.{4})(?=.)/g, '$1-')
}
const nettoyer = (c: unknown) => String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
async function empreinte(code: string): Promise<string> {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nettoyer(code)))
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('')
}

async function membre(req: Request): Promise<{ id: string; hote: boolean } | null> {
  const jeton = req.headers.get('Authorization')?.replace(/^Bearer /, '')
  if (!jeton) return null
  const { data } = await admin.auth.getUser(jeton)
  if (!data.user) return null
  const { data: m } = await admin.from('membres').select('hote').eq('user_id', data.user.id).maybeSingle()
  return m && { id: data.user.id, hote: m.hote }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function creer(b: Record<string, unknown>) {
  const email = String(b.email ?? '').trim().toLowerCase(), motdepasse = String(b.motdepasse ?? '')
  if (!EMAIL.test(email) || email.length > 200) return non('email')
  if (motdepasse.length < 8 || motdepasse.length > 72) return non('motdepasse')
  const code = await empreinte(String(b.code ?? ''))
  // Prise du code en une seule requête : deux personnes ne peuvent pas s'en servir à la fois.
  const { data: inv, error: e1 } = await admin.from('invitations').update({ utilise_le: new Date().toISOString() }).eq('code', code).is('utilise_le', null).gt('expire_le', new Date().toISOString()).select('hote').maybeSingle()
  if (e1) throw e1
  if (!inv) return non('invitation', 403)
  const rendreCode = () => admin.from('invitations').update({ utilise_le: null }).eq('code', code)
  const { data, error } = await admin.auth.admin.createUser({ email, password: motdepasse, email_confirm: true })
  if (error || !data.user) {
    await rendreCode()
    return non(error?.code === 'email_exists' ? 'existe' : error?.code === 'weak_password' ? 'motdepasse' : 'creation')
  }
  const recuperation = tirer(5)
  const { error: e2 } = await admin.from('membres').insert({ user_id: data.user.id, hote: inv.hote, recuperation: await empreinte(recuperation) })
  if (e2) {
    await admin.auth.admin.deleteUser(data.user.id)
    await rendreCode()
    throw e2
  }
  return rendre({ recuperation })
}

async function recuperer(b: Record<string, unknown>) {
  const motdepasse = String(b.motdepasse ?? ''), email = String(b.email ?? '').trim().toLowerCase()
  if (motdepasse.length < 8 || motdepasse.length > 72) return non('motdepasse')
  const { data: m } = await admin.from('membres').select('user_id').eq('recuperation', await empreinte(String(b.code ?? ''))).maybeSingle()
  if (!m) return non('recuperation', 403)
  const { data } = await admin.auth.admin.getUserById(m.user_id)
  if (data.user?.email !== email) return non('recuperation', 403)
  const { error } = await admin.auth.admin.updateUserById(m.user_id, { password: motdepasse })
  if (error) return non(error.code === 'weak_password' ? 'motdepasse' : 'creation')
  const recuperation = tirer(5)
  const { error: e } = await admin.from('membres').update({ recuperation: await empreinte(recuperation) }).eq('user_id', m.user_id)
  if (e) throw e
  return rendre({ recuperation })
}

async function inviter(req: Request) {
  const m = await membre(req)
  if (!m?.hote) return non('interdit', 403)
  const { count } = await admin.from('invitations').select('code', { count: 'exact', head: true }).eq('cree_par', m.id).is('utilise_le', null).gt('expire_le', new Date().toISOString())
  if ((count ?? 0) >= 20) return non('trop')
  const code = tirer(3)
  const { error } = await admin.from('invitations').insert({ code: await empreinte(code), cree_par: m.id })
  if (error) throw error
  return rendre({ code })
}

async function secours(req: Request) {
  const m = await membre(req)
  if (!m) return non('interdit', 403)
  const recuperation = tirer(5)
  const { error } = await admin.from('membres').update({ recuperation: await empreinte(recuperation) }).eq('user_id', m.id)
  if (error) throw error
  return rendre({ recuperation })
}

async function supprimer(req: Request) {
  const m = await membre(req)
  if (!m) return non('interdit', 403)
  const { error } = await admin.auth.admin.deleteUser(m.id)
  if (error) throw error
  return rendre({ fait: true })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: ENTETES })
  if (req.method !== 'POST') return non('methode', 405)
  try {
    const b = await req.json().catch(() => ({})) as Record<string, unknown>
    switch (b.action) {
      case 'creer': return await creer(b)
      case 'recuperer': return await recuperer(b)
      case 'inviter': return await inviter(req)
      case 'secours': return await secours(req)
      case 'supprimer': return await supprimer(req)
      default: return non('action')
    }
  } catch (e) {
    console.error(e instanceof Error ? e.message : e)
    return non('serveur', 500)
  }
})
