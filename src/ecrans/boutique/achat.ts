import { messageErreur, ouvrirPaiement, renoncer, verifierPaiement, type EtatAchat } from '../../compte/serveur.ts'
import { nomObjet } from '../../catalogue/boutique.ts'
import { avecSession, relireDroits } from '../../db/synchro.ts'
import { euros, type Achat } from '../../domaine/premium.ts'
import { nomLocal } from '../../essai.ts'

// La page de paiement ouverte, gardée jusqu'à sa réponse : fermer l'appli entre-temps ne perd rien.
const CLE = nomLocal('fonte-achat')
export interface EnCours { page: string; objet: string }
export const enCours = (): EnCours | null => { try { return JSON.parse(localStorage.getItem(CLE) ?? 'null') as EnCours | null } catch { return null } }
const garder = (x: EnCours | null) => { try { if (x) localStorage.setItem(CLE, JSON.stringify(x)); else localStorage.removeItem(CLE) } catch { /* navigation privée : le message de Stripe au serveur suffit */ } }

/** Ouvre la page de Stripe. Aucun numéro de carte ne passe par l'appli. */
export async function payerObjet(objet: string, parents: boolean): Promise<void> {
  const { url, page } = await avecSession((j) => ouvrirPaiement(j, objet, parents))
  garder({ page, objet })
  location.assign(url)
}

export interface Verdict { etat: EtatAchat | 'panne'; objet: string; motif?: string }
/** Où en est le paiement ouvert ? Null s'il n'y en a pas. Une panne se dit, et on pourra redemander. */
export async function verifierAchat(): Promise<Verdict | null> {
  const x = enCours()
  if (!x) return null
  try {
    const { etat } = await avecSession((j) => verifierPaiement(j, x.page))
    if (etat === 'paye') await relireDroits()
    if (etat === 'paye' || etat === 'annule') garder(null)
    return { etat, objet: x.objet }
  } catch (e) { return { etat: 'panne', objet: x.objet, motif: messageErreur(e) } }
}
export const oublierAchat = () => garder(null)

export async function rendreAchat(id: string): Promise<void> { await avecSession((j) => renoncer(j, id)); await relireDroits() }

export const moment = (t: number, court = false): string => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: court ? 'short' : 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
/** Accusé de réception d'une rétractation, à garder. */
export const accuse = (a: Achat): string => [
  'Rato Track : accusé de réception de rétractation', '',
  `Achat : ${nomObjet(a.objet)}`, `Prix payé : ${euros(a.centimes)}`, `Payé le : ${moment(a.le)}`, `Numéro : ${a.id}`, '',
  `Rétractation reçue le : ${moment(a.rembourse!)}`, `Somme remboursée : ${euros(a.centimes)}, sur le moyen de paiement utilisé.`,
  ...(a.essai ? ['', 'Achat d’essai, fait avec une fausse carte : aucun argent n’a bougé.'] : []), '',
].join('\n')
