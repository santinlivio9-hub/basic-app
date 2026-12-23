import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { ALIMENTS, type Aliment } from '../../catalogue/aliments.ts'
import { demanderIA, etatIA, type EtatIA } from '../../compte/serveur.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { avecSession } from '../../db/synchro.ts'
import type { Message } from '../../db/types.ts'
import { lireReponse, listeAliments, type ReponseIA } from '../../domaine/ia.ts'
import { contexteIA, type Contexte } from '../../mascotte/discussion.ts'

/** Le jeton seulement : garder la main pendant toute la réponse bloquerait la synchronisation. */
const jeton = () => avecSession((acces) => Promise.resolve(acces))

let su: { qui: string; etat: EtatIA; t: number } | null = null
/** L'IA est-elle branchée, permise et voulue ? Demandé au serveur une fois par demi-heure. */
export function useIA() {
  const { prefs } = useDonnees()
  const qui = useLiveQuery(async () => { const c = await db.compte.get('compte'); return c?.connecte ? c.userId : null })
  const [etat, poser] = useState<{ qui: string; etat: EtatIA } | null>(su)
  useEffect(() => {
    if (!qui || (su?.qui === qui && Date.now() - su.t < 1_800_000)) return
    void jeton().then(etatIA).then((e) => { su = { qui, etat: e, t: Date.now() }; poser(su) }).catch(() => {})
  }, [qui])
  const pret = !!qui && etat?.qui === qui && etat.etat === 'pret'
  return { pret, voulue: prefs.ia, active: pret && prefs.ia === true }
}

const enMots = (m: Message) => [m.texte, m.photo && '[photo]', m.carte && `[Repas proposé : ${m.carte.plats.map((p) => `${p.nom} ${p.grammes} g`).join(', ')}]`].filter(Boolean).join(' ')

export async function interroger(texte: string, photo: string | undefined, c: Contexte, avant: Message[], aliment: (id: string) => Aliment | undefined): Promise<ReponseIA | null> {
  const perso = await db.alimentsPerso.toArray()
  const d = { texte, ...(photo && { image: photo }), ton: c.ton, perso: c.perso, contexte: contexteIA(c), aliments: listeAliments([...ALIMENTS, ...perso]), avant: avant.slice(-8).map((m) => ({ moi: m.de === 'moi', texte: enMots(m) })) }
  return lireReponse(await demanderIA(await jeton(), d), aliment)
}
