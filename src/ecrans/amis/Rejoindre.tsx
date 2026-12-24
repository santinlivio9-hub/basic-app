import { useState } from 'react'
import { agir } from '../../amis/amis.ts'
import type { Visible } from '../../amis/types.ts'
import { messageErreur } from '../../compte/serveur.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { Bouton, Champ, Erreur, Interrupteur, Repere, Section, Segments } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'

export const VISIBLES: { v: Visible; nom: string; detail: string }[] = [
  { v: 'tous', nom: 'Tout le monde', detail: 'Tous ceux qui ont activé les amis te voient dans leurs suggestions : ton nom affiché et ta mascotte, rien d’autre.' },
  { v: 'communs', nom: 'Amis d’amis', detail: 'Seuls les amis de tes amis te voient dans leurs suggestions : ton nom affiché et ta mascotte, rien d’autre.' },
  { v: 'personne', nom: 'Personne', detail: 'Tu n’apparais nulle part. On ne peut t’ajouter qu’avec ton lien ou ton code.' },
]
export function ChoixVisible({ valeur, onChange }: { valeur: Visible; onChange: (v: Visible) => void }) {
  return <><Segments nom="Qui peut me trouver" valeur={valeur} options={VISIBLES} onChange={onChange} /><p className="mt-2 px-1 text-[15px] leading-snug text-encre-2">{VISIBLES.find((x) => x.v === valeur)!.detail}</p></>
}

/** Ce que voient les autres, dit avant d'activer. */
export const CeQueVoient = () => (
  <ul className="grid gap-3.5">
    {[['oeil', 'Tes amis voient', 'tes séances : exercices, charges, répétitions, records et régularité. Et ta mascotte.'], ['cadenas', 'Personne ne voit', 'ton poids, tes mensurations, tes repas, tes notes, ton club, ton nom de famille.'], ['valide', 'Tu choisis', 'qui devient ton ami. Tu peux tout couper ou quitter à tout moment.']].map(([icone, a, b]) => (
      <li key={a} className="flex items-start gap-3"><Icone nom={icone!} taille={22} strokeWidth={2.2} className="mt-0.5 shrink-0 text-violet" /><span className="leading-snug"><b>{a}</b> {b}</span></li>
    ))}
  </ul>
)

/** Avant d'avoir activé les amis : on choisit son nom et qui peut nous trouver. */
export function Rejoindre({ prenom, invite }: { prenom: string; invite: boolean }) {
  const { perso } = useDonnees().mascotte
  const [pseudo, setPseudo] = useState(prenom)
  const [visible, setVisible] = useState<Visible>('tous')
  const [partage, setPartage] = useState(true)
  const [occupe, occuper] = useState(false)
  const [erreur, setErreur] = useState('')
  const valider = async () => {
    if (!pseudo.trim()) { setErreur('Il manque le nom que verront tes amis.'); return }
    occuper(true); setErreur('')
    try { await agir('rejoindre', { pseudo: pseudo.trim(), visible, partage, perso }); scrollTo(0, 0) } catch (e) { setErreur(messageErreur(e)); occuper(false) }
  }
  return (
    <>
      <p className="mb-4 px-1 text-encre-2">{invite ? 'Un ami t’attend. Active les amis pour lui répondre.' : 'Ajoute tes potes, regarde leurs séances et leurs records, dis-leur bravo.'}</p>
      <div className="carte"><CeQueVoient /></div>
      <Section titre="Ton nom affiché"><Champ nom="Prénom ou pseudo" maxLength={30} valeur={pseudo} onChange={setPseudo} /></Section>
      <Section titre="Qui peut te trouver" className="mt-3!"><ChoixVisible valeur={visible} onChange={setVisible} /></Section>
      <div className="groupe mt-5"><Interrupteur debut={<Repere icone="seance" ton="orange" />} titre="Montrer mes séances à mes amis" actif={partage} onChange={setPartage} /></div>
      {erreur && <Erreur>{erreur}</Erreur>}
      <Bouton variante="principal" icone="amis" className="mt-5 min-h-[60px] w-full text-lg" disabled={occupe} onClick={() => void valider()}>{occupe ? 'Un instant…' : 'Activer les amis'}</Bouton>
    </>
  )
}
