// Page d'administration. Le droit est vérifié ici à chaque appel : cacher la page ne protégerait rien.
import { admin, arreterAbonnement, court, EMAIL, membre, naissanceValable, non, poserMdp, rendre, tirer } from './outils.ts'
import { JOURS, lireReglages, OBJET, resumer } from './reglages.ts'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
/** L'appli reste connectée des mois ; l'administration redemande le mot de passe après 12 heures. */
const DUREE = 12 * 3600
/** Les deux clés de Stripe, saisies par l'administrateur dans Supabase. Sans elles, le paiement ne s'ouvre pas. */
const stripePret = () => !!Deno.env.get('STRIPE_SECRET_KEY') && !!Deno.env.get('STRIPE_WEBHOOK_SECRET')

/** Une ligne du journal, écrite après l'action : si elle échoue, l'action reste faite. Le nom est copié pour rester lisible après la suppression du compte. */
async function noter(par: string, action: string, cible: string | null, detail = '') {
  const nom = cible && UUID.test(cible) ? (await admin.rpc('nom_membre', { qui: cible })).data : cible
  const { error } = await admin.from('journal_admin').insert({ qui: par, action, cible: String(nom ?? '').slice(0, 120), detail: detail.slice(0, 300) })
  if (error) console.error('journal', error.message)
}
/** Suite d'un appel à la base : l'erreur remonte, sinon les données partent. */
function suite({ data, error }: { data: unknown; error: unknown }): Response {
  if (error) throw error
  return rendre(data ?? { fait: true })
}

export async function administrer(req: Request, action: string, b: Record<string, unknown>): Promise<Response> {
  const moi = await membre(req)
  if (!moi?.hote || moi.provisoire_le) return non('interdit', 403)
  if (Date.now() / 1000 - moi.depuis > DUREE) return non('reconnexion', 403)
  const id = String(b.id ?? '')
  if (['seances', 'modifier', 'provisoire', 'supprimer', 'droits', 'retirer'].includes(action) && !UUID.test(id)) return non('action')

  switch (action) {
    case 'liste': {
      const { data, error } = await admin.rpc('tableau_admin')
      if (error) throw error
      return rendre(data)
    }
    case 'seances': {
      const { data, error } = await admin.rpc('seances_admin', { qui: id })
      if (error) throw error
      return rendre(data)
    }
    // Les tenues de Livio et de Rato, et celles qui sont gardées. Seulement les habits : ni les images, ni le reste du réglage.
    case 'mascottes': {
      if (b.id !== undefined && !UUID.test(id)) return non('action')
      const q = admin.from('documents').select('user_id, nom_table, perso:data->perso, habits:data->habits, nom:data->nom').in('nom_table', ['mascotte', 'tenues']).not('data', 'is', null).order('nom_table').order('id')
      const { data, error } = await (b.id === undefined ? q : q.eq('user_id', id))
      if (error) throw error
      return rendre(data)
    }
    case 'modifier': {
      const email = String(b.email ?? '').trim().toLowerCase(), prenom = court(b.prenom, 40), nom = court(b.nom, 60)
      const naissance = b.naissance ? naissanceValable(b.naissance) : null
      if (!EMAIL.test(email) || email.length > 200) return non('email')
      if (b.naissance && !naissance) return non('age')
      const { data: u } = await admin.auth.admin.getUserById(id)
      if (!u.user) return non('inconnu', 404)
      if (u.user.email !== email) {
        const { error } = await admin.auth.admin.updateUserById(id, { email, email_confirm: true })
        if (error) return non(error.code === 'email_exists' ? 'existe' : 'creation')
      }
      const { error } = await admin.from('membres').update({ prenom, nom, naissance }).eq('user_id', id)
      if (error) throw error
      await noter(moi.id, 'modifier', id, u.user.email !== email ? 'fiche et e-mail' : 'fiche')
      return rendre({ fait: true })
    }
    case 'provisoire': {
      const motdepasse = tirer(3)
      const { data, error } = await admin.from('membres').update({ provisoire_le: new Date().toISOString(), demande_mdp: null }).eq('user_id', id).select('user_id')
      if (error) throw error
      if (!data.length) return non('inconnu', 404)
      const refus = await poserMdp(id, motdepasse)
      if (!refus) await noter(moi.id, 'provisoire', id)
      return refus ? non(refus) : rendre({ motdepasse })
    }
    case 'supprimer': {
      if (id === moi.id) return non('soi')
      if (!(await arreterAbonnement(id))) return non('arret', 502)
      const { data: nom } = await admin.rpc('nom_membre', { qui: id })
      const { error } = await admin.auth.admin.deleteUser(id)
      if (error) throw error
      await noter(moi.id, 'supprimer', nom)
      return rendre({ fait: true })
    }
    // Les routines que l'administrateur a faites dans l'appli, avec leurs exercices personnels.
    case 'routines': {
      const { data, error } = await admin.from('documents').select('nom_table, id, data').eq('user_id', moi.id).in('nom_table', ['routines', 'dossiers', 'exercicesPerso', 'machinesPerso']).not('data', 'is', null)
      if (error) throw error
      return rendre(data.map((d) => { const { photo: _, ...data } = d.data; return { ...d, data } }))
    }
    case 'envoyer': {
      const cibles = Array.isArray(b.cibles) ? b.cibles.map(String).filter((x) => UUID.test(x)) : []
      if (!cibles.length || !Array.isArray(b.docs) || !b.docs.length) return non('action')
      const { data, error } = await admin.rpc('deposer', { cibles, docs: b.docs })
      if (error) throw error
      await noter(moi.id, 'envoyer', cibles.length === 1 ? cibles[0] : `${cibles.length} personnes`, `${b.docs.filter((d) => d?.nom_table === 'routines').length} routine(s)`)
      return rendre({ personnes: data })
    }

    // Premium, boutique et suivi ---------------------------------------------------------------
    case 'droits': return suite(await admin.rpc('droits_admin', { qui: id }))
    case 'offrir': {
      const objet = String(b.objet ?? ''), jours = Number(b.jours ?? 0)
      if (objet !== 'premium' && !OBJET.test(objet)) return non('action')
      if (!Number.isInteger(jours) || jours < 0 || jours > 3650) return non('action')
      let cibles = Array.isArray(b.cibles) ? b.cibles.map(String).filter((x) => UUID.test(x)) : []
      if (b.cibles === 'tous') {
        const { data, error } = await admin.from('membres').select('user_id').eq('hote', false)
        if (error) throw error
        cibles = data.map((x) => x.user_id)
      }
      if (!cibles.length) return non('action')
      const { data, error } = await admin.rpc('offrir', { par: moi.id, cibles, p_objet: objet, p_jours: jours })
      if (error) throw error
      return rendre({ personnes: data })
    }
    case 'retirer': {
      const objet = String(b.objet ?? '')
      if (objet !== 'premium' && !OBJET.test(objet)) return non('action')
      return suite(await admin.rpc('retirer', { par: moi.id, cible: id, p_objet: objet }))
    }
    case 'boutique': {
      const { data, error } = await admin.from('boutique').select('config').single()
      if (error) throw error
      return rendre({ config: data.config, stripe: stripePret() })
    }
    case 'regler': {
      const config = lireReglages(b.config)
      if (!config) return non('reglages')
      if (config.paiement && !stripePret()) return non('stripe')
      const { data: avant, error: e } = await admin.from('boutique').select('config').single()
      if (e) throw e
      const { error } = await admin.from('boutique').update({ config, maj_le: new Date().toISOString() }).eq('id', true)
      if (error) throw error
      await noter(moi.id, 'regler', null, resumer(avant.config, config))
      return rendre({ config, stripe: stripePret() })
    }
    case 'demandes': return suite(await admin.rpc('demandes_admin'))
    case 'repondre': {
      const numero = Number(b.numero)
      if (!Number.isSafeInteger(numero) || typeof b.accord !== 'boolean') return non('action')
      const { data: d, error } = await admin.from('demandes').select('user_id, objet').eq('id', numero).eq('etat', 'attente').maybeSingle()
      if (error) throw error
      if (!d) return non('traitee', 404)
      if (b.accord) {
        const premium = d.objet in JOURS
        const { error: e } = await admin.rpc('offrir', { par: moi.id, cibles: [d.user_id], p_objet: premium ? 'premium' : d.objet, p_jours: premium ? JOURS[d.objet] : 0 })
        if (e) throw e
      } else {
        const { error: e } = await admin.from('demandes').update({ etat: 'refusee', traitee_le: new Date().toISOString() }).eq('id', numero).eq('etat', 'attente')
        if (e) throw e
        await noter(moi.id, 'refuser', d.user_id, d.objet)
      }
      return rendre({ fait: true })
    }
    case 'chiffres': return suite(await admin.rpc('chiffres_admin'))
    case 'annonces': return suite(await admin.from('annonces').select('id, titre, texte, pour, le, fin').gt('fin', new Date().toISOString()).order('id', { ascending: false }).limit(30))
    case 'annoncer': {
      const titre = court(b.titre, 60), texte = String(b.texte ?? '').trim().slice(0, 400), jours = Number(b.jours), pour = String(b.pour ?? '')
      if (!titre || !texte || !['tous', 'premium', 'gratuit'].includes(pour) || !Number.isInteger(jours) || jours < 1 || jours > 60) return non('annonce')
      const { error } = await admin.from('annonces').insert({ titre, texte, pour, fin: new Date(Date.now() + jours * 86_400_000).toISOString() })
      if (error) throw error
      await noter(moi.id, 'annoncer', null, titre)
      return rendre({ fait: true })
    }
    case 'retirer_annonce': {
      const numero = Number(b.numero)
      if (!Number.isSafeInteger(numero)) return non('action')
      const { data, error } = await admin.from('annonces').update({ fin: new Date().toISOString() }).eq('id', numero).select('titre')
      if (error) throw error
      if (data.length) await noter(moi.id, 'retirer_annonce', null, data[0].titre)
      return rendre({ fait: true })
    }
    case 'journal': return suite(await admin.from('journal_admin').select('id, action, cible, detail, le').order('id', { ascending: false }).limit(100))
    default: return non('action')
  }
}
