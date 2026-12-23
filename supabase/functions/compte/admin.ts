// Page d'administration. Le droit est vérifié ici à chaque appel : cacher la page ne protégerait rien.
import { admin, court, EMAIL, membre, naissanceValable, non, poserMdp, rendre, tirer } from './outils.ts'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
/** L'appli reste connectée des mois ; l'administration redemande le mot de passe après 12 heures. */
const DUREE = 12 * 3600

export async function administrer(req: Request, action: string, b: Record<string, unknown>): Promise<Response> {
  const moi = await membre(req)
  if (!moi?.hote || moi.provisoire_le) return non('interdit', 403)
  if (Date.now() / 1000 - moi.depuis > DUREE) return non('reconnexion', 403)
  const id = String(b.id ?? '')
  if (['seances', 'modifier', 'provisoire', 'supprimer'].includes(action) && !UUID.test(id)) return non('action')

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
      return rendre({ fait: true })
    }
    case 'provisoire': {
      const motdepasse = tirer(3)
      const { data, error } = await admin.from('membres').update({ provisoire_le: new Date().toISOString(), demande_mdp: null }).eq('user_id', id).select('user_id')
      if (error) throw error
      if (!data.length) return non('inconnu', 404)
      const refus = await poserMdp(id, motdepasse)
      return refus ? non(refus) : rendre({ motdepasse })
    }
    case 'supprimer': {
      if (id === moi.id) return non('soi')
      const { error } = await admin.auth.admin.deleteUser(id)
      if (error) throw error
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
      return rendre({ personnes: data })
    }
    default: return non('action')
  }
}
