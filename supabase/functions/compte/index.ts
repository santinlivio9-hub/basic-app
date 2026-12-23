// Comptes : créer, se connecter, retrouver l'accès, tenir sa fiche, supprimer. L'administration est dans `admin.ts`.
// `verify_jwt` est coupé car on crée un compte sans être connecté : chaque action vérifie elle-même la session quand il en faut une.
import { administrer } from './admin.ts'
import { admin, adresse, arreterAbonnement, attendre, court, EMAIL, empreinte, ENTETES, hmac, mdpValable, melanger, membre, naissanceValable, non, patience, poserMdp, rendre, tirer } from './outils.ts'

type Corps = Record<string, unknown>
const lireEmail = (b: Corps) => String(b.email ?? '').trim().toLowerCase()

async function creer(b: Corps) {
  const email = lireEmail(b), motdepasse = String(b.motdepasse ?? ''), prenom = court(b.prenom, 40), nom = court(b.nom, 60), naissance = naissanceValable(b.naissance)
  if (!prenom || !nom) return non('identite')
  if (!naissance) return non('age')
  if (!EMAIL.test(email) || email.length > 200) return non('email')
  if (!mdpValable(motdepasse)) return non('motdepasse')
  // La base refuse tout compte qui n'est pas annoncé ici.
  const { error: e0 } = await admin.from('attendus').upsert({ email, annonce_le: new Date().toISOString() })
  if (e0) throw e0
  const { data, error } = await admin.auth.admin.createUser({ email, password: await melanger(motdepasse), email_confirm: true })
  await admin.from('attendus').delete().eq('email', email)
  if (error || !data.user) return non(error?.code === 'email_exists' ? 'existe' : error?.code === 'weak_password' ? 'motdepasse' : 'creation')
  const { error: e2 } = await admin.from('membres').insert({ user_id: data.user.id, prenom, nom, naissance, nouvelles: b.nouvelles === true })
  if (e2) {
    await admin.auth.admin.deleteUser(data.user.id)
    throw e2
  }
  // Connecté dans la foulée : un seul essai compté pour une inscription.
  return connexion({ email, motdepasse })
}

const SEPT_JOURS = 7 * 86_400_000
async function connexion(b: Corps) {
  const email = lireEmail(b), motdepasse = String(b.motdepasse ?? '')
  if (!EMAIL.test(email) || !motdepasse || motdepasse.length > 72) return non('identifiants')
  // Par compte aussi : changer d'adresse à chaque essai n'aide pas.
  const attente = await attendre(`email:${email}`, 10, '15 minutes', '15 minutes')
  if (attente) return patience(attente)
  const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: Deno.env.get('SUPABASE_ANON_KEY')!, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: await melanger(motdepasse) }),
  })
  const x = await r.json()
  if (r.status === 429) return patience(60)
  if (r.status >= 500) return non('serveur', 502)
  if (!r.ok) return non('identifiants')
  const { data: m } = await admin.from('membres').select('provisoire_le').eq('user_id', x.user.id).maybeSingle()
  if (m?.provisoire_le && Date.now() - Date.parse(m.provisoire_le) > SEPT_JOURS) return non('provisoire')
  await admin.from('essais').delete().eq('cle', await hmac(`essai:email:${email}`))
  return rendre({ access_token: x.access_token, refresh_token: x.refresh_token, expires_in: x.expires_in, user: { id: x.user.id, email: x.user.email } })
}

async function recuperer(b: Corps) {
  const motdepasse = String(b.motdepasse ?? '')
  if (!mdpValable(motdepasse)) return non('motdepasse')
  const { data: m } = await admin.from('membres').select('user_id').eq('recuperation', await empreinte(String(b.code ?? ''))).maybeSingle()
  if (!m) return non('recuperation', 403)
  const { data } = await admin.auth.admin.getUserById(m.user_id)
  if (data.user?.email !== lireEmail(b)) return non('recuperation', 403)
  const refus = await poserMdp(m.user_id, motdepasse)
  if (refus) return non(refus)
  const recuperation = tirer(5)
  const { error: e } = await admin.from('membres').update({ recuperation: await empreinte(recuperation), provisoire_le: null, demande_mdp: null }).eq('user_id', m.user_id)
  if (e) throw e
  return rendre({ recuperation })
}

/** Prévient l'administrateur. La réponse est la même que l'adresse existe ou non. */
async function oubli(b: Corps) {
  const email = lireEmail(b)
  if (!EMAIL.test(email)) return non('email')
  const { error } = await admin.rpc('demander_mdp', { adresse: email })
  if (error) throw error
  return rendre({ fait: true })
}

/** Change son mot de passe. L'ancien est demandé, sauf s'il vient de l'administrateur. */
async function changer(req: Request, b: Corps) {
  const m = await membre(req)
  if (!m) return non('interdit', 403)
  const motdepasse = String(b.motdepasse ?? '')
  if (!mdpValable(motdepasse)) return non('motdepasse')
  const { data } = await admin.auth.admin.getUserById(m.id)
  if (!m.provisoire_le) {
    const essai = await connexion({ email: data.user?.email, motdepasse: String(b.ancien ?? '') })
    if (!essai.ok) return essai.status === 429 ? essai : non('ancien')
  }
  const refus = await poserMdp(m.id, motdepasse)
  if (refus) return non(refus)
  const { error } = await admin.from('membres').update({ provisoire_le: null, demande_mdp: null }).eq('user_id', m.id)
  if (error) throw error
  return rendre({ fait: true })
}

async function fiche(req: Request, b: Corps) {
  const m = await membre(req)
  if (!m) return non('interdit', 403)
  const prenom = court(b.prenom, 40), nom = court(b.nom, 60), naissance = naissanceValable(b.naissance)
  if (!prenom || !nom) return non('identite')
  if (!naissance) return non('age')
  const { error } = await admin.from('membres').update({ prenom, nom, naissance, nouvelles: b.nouvelles === true }).eq('user_id', m.id)
  if (error) throw error
  return rendre({ fait: true })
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
  if (!(await arreterAbonnement(m.id))) return non('arret', 502)
  const { error } = await admin.auth.admin.deleteUser(m.id)
  if (error) throw error
  return rendre({ fait: true })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: ENTETES })
  if (req.method !== 'POST') return non('methode', 405)
  try {
    const texte = await req.text()
    if (texte.length > 400_000) return non('action', 413)
    let b: Corps = {}
    try { b = JSON.parse(texte) ?? {} } catch { /* corps illisible : aucune action */ }
    const action = String(b.action ?? '')
    if (action.startsWith('admin:')) return await administrer(req, action.slice(6), b)
    if (texte.length > 5000) return non('action', 413)
    // Tout ce qui se devine ou se répète sans session. 5 essais par minute et par adresse, puis 5 minutes d'attente.
    if (['connexion', 'creer', 'recuperer', 'oubli'].includes(action)) {
      const attente = await attendre(`ip:${adresse(req)}`, 5, '1 minute', '5 minutes')
      if (attente) return patience(attente)
    }
    switch (action) {
      case 'connexion': return await connexion(b)
      case 'creer': return await creer(b)
      case 'recuperer': return await recuperer(b)
      case 'oubli': return await oubli(b)
      case 'changer': return await changer(req, b)
      case 'fiche': return await fiche(req, b)
      case 'secours': return await secours(req)
      case 'supprimer': return await supprimer(req)
      default: return non('action')
    }
  } catch (e) {
    console.error(e instanceof Error ? e.message : e)
    return non('serveur', 500)
  }
})
