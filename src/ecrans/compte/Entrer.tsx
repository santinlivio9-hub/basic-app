import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { changerMotDePasse, creerCompte, demanderMotDePasse, messageErreur, ouvrirSession, remplacerMotDePasse, type Session } from '../../compte/serveur.ts'
import { majProfil } from '../../db/nutrition.ts'
import { avecSession, carnetDUnAutre, delier, relier, synchroniser } from '../../db/synchro.ts'
import type { Compte } from '../../db/types.ts'
import { ageDe, jourDe } from '../../domaine/nutrition.ts'
import { Bouton, Champ, CHAMP, Coche, Erreur, Feuille } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { ChampNaissance } from '../profil/Champs.tsx'

/** Mot de passe, avec de quoi le relire. */
export function ChampMdp({ nom, valeur, onChange, neuf, aide }: { nom: string; valeur: string; onChange: (v: string) => void; neuf?: boolean; aide?: string }) {
  const id = useId()
  const [vu, voir] = useState(false)
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block px-1 text-[15px] font-semibold">{nom}</label>
      <div className="relative">
        <input id={id} type={vu ? 'text' : 'password'} value={valeur} onChange={(e) => onChange(e.target.value)} autoComplete={neuf ? 'new-password' : 'current-password'} autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={72} className={`${CHAMP} pr-14`} />
        <button type="button" aria-label={vu ? 'Cacher le mot de passe' : 'Voir le mot de passe'} aria-pressed={vu} onClick={() => voir(!vu)} className={`absolute top-0.5 right-0.5 grid size-12 place-items-center rounded-m ${vu ? 'text-accent-texte' : 'text-encre-2'}`}><Icone nom="oeil" taille={22} /></button>
      </div>
      {aide && <p className="mt-1.5 px-1 text-[15px] leading-snug text-encre-2">{aide}</p>}
    </div>
  )
}

/** Case à cocher avec une phrase. */
export const Accord = ({ actif, onChange, children }: { actif: boolean; onChange: (v: boolean) => void; children: ReactNode }) => (
  <button type="button" role="checkbox" aria-checked={actif} onClick={() => onChange(!actif)} className="mb-4 flex min-h-12 w-full items-center gap-3 px-1 text-left text-[15px] leading-snug"><Coche actif={actif} /><span>{children}</span></button>
)

/** Relie ce téléphone au compte. S'il porte le carnet de quelqu'un d'autre, demande d'abord quoi en faire. */
function useRelier(onEntre: () => void | Promise<void>) {
  const [question, poser] = useState<Session | null>(null)
  const [erreur, setErreur] = useState('')
  const finir = async (s: Session, zero = false) => { await relier(s, zero); await onEntre() }
  const repondre = (zero: boolean) => { const s = question!; poser(null); void finir(s, zero).catch((x: unknown) => setErreur(messageErreur(x))) }
  return {
    erreur, setErreur,
    entrer: async (s: Session) => { if (await carnetDUnAutre(s.userId)) poser(s); else await finir(s) },
    feuille: (
      <Feuille ouvert={!!question} titre="Changer de compte ?" onFermer={() => poser(null)} pied={<div className="grid gap-2"><Bouton variante="principal" onClick={() => repondre(false)}>C’est mon carnet : l’ajouter à ce compte</Bouton><Bouton variante="danger" icone="corbeille" onClick={() => repondre(true)}>C’est à quelqu’un d’autre : l’effacer d’ici</Bouton><Bouton onClick={() => poser(null)}>Annuler</Bouton></div>}>
        <p>Ce téléphone porte le carnet d’un autre compte. S’il est à toi, il rejoint ce compte. S’il est à quelqu’un d’autre, il faut l’effacer d’ici pour ne pas mélanger les deux : ce qui n’a pas été copié en ligne sera perdu.</p>
      </Feuille>
    ),
  }
}

export function Connexion({ email: connu = '', onEntre = () => void synchroniser() }: { email?: string; onEntre?: () => void | Promise<void> }) {
  const [email, setEmail] = useState(connu)
  const [mdp, setMdp] = useState('')
  const [occupe, setOccupe] = useState(false)
  const [oubli, oublier] = useState(false)
  const { erreur, setErreur, entrer, feuille } = useRelier(onEntre)
  const valider = async (e: FormEvent) => {
    e.preventDefault()
    if (occupe) return
    if (!email.trim() || !mdp) { setErreur('Remplis ton e-mail et ton mot de passe.'); return }
    setOccupe(true)
    setErreur('')
    try { await entrer(await ouvrirSession(email.trim().toLowerCase(), mdp)) } catch (x) { setErreur(messageErreur(x)) } finally { setOccupe(false) }
  }
  if (oubli) return <Oubli email={email} onRetour={() => oublier(false)} />
  return (
    <>
      <form onSubmit={(e) => void valider(e)} noValidate>
        <Champ nom="E-mail" type="email" inputMode="email" autoCapitalize="none" autoComplete="username" valeur={email} onChange={setEmail} />
        <ChampMdp nom="Mot de passe" valeur={mdp} onChange={setMdp} />
        {erreur && <Erreur>{erreur}</Erreur>}
        <Bouton type="submit" variante="principal" className="mt-1 min-h-[60px] w-full text-lg" disabled={occupe}>{occupe ? 'Un instant…' : 'Se connecter'}</Bouton>
      </form>
      <Bouton variante="discret" className="mt-2.5 w-full" onClick={() => { setErreur(''); oublier(true) }}>Mot de passe oublié</Bouton>
      {feuille}
    </>
  )
}

/** Sans e-mail automatique : la demande arrive chez l'administrateur, ou le code de secours suffit. */
function Oubli({ email: connu, onRetour }: { email: string; onRetour: () => void }) {
  const [email, setEmail] = useState(connu)
  const [code, setCode] = useState<string | null>(null)
  const [mdp, setMdp] = useState('')
  const [fait, setFait] = useState<'demande' | 'change' | null>(null)
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState(false)
  const valider = async (e: FormEvent) => {
    e.preventDefault()
    if (occupe) return
    if (!email.trim() || (code !== null && (!code.trim() || !mdp))) { setErreur('Remplis tous les champs.'); return }
    setOccupe(true)
    setErreur('')
    try {
      if (code === null) { await demanderMotDePasse(email.trim()); setFait('demande') } else { await changerMotDePasse(email.trim().toLowerCase(), mdp, code); setFait('change') }
    } catch (x) { setErreur(messageErreur(x)) } finally { setOccupe(false) }
  }
  if (fait) return (
    <>
      <div role="status" className="carte">
        <h2 className="text-[22px]">{fait === 'demande' ? 'Demande envoyée' : 'Mot de passe changé'}</h2>
        <p className="mt-1.5 text-encre-2">{fait === 'demande' ? 'La personne qui t’a donné l’appli la voit et te donnera un mot de passe provisoire. Écris-lui aussi, ça ira plus vite.' : 'Connecte-toi avec le nouveau. Ton code de secours a servi : tu peux en refaire un dans « Mon compte ».'}</p>
      </div>
      <Bouton variante="principal" className="mt-4 min-h-[60px] w-full text-lg" onClick={onRetour}>Retour à la connexion</Bouton>
    </>
  )
  return (
    <form onSubmit={(e) => void valider(e)} noValidate>
      <p className="mb-4 px-1 text-encre-2">{code === null ? 'Donne ton e-mail : la personne qui t’a donné l’appli recevra ta demande et te donnera un mot de passe provisoire.' : 'Entre ton code de secours et choisis un nouveau mot de passe.'}</p>
      <Champ nom="E-mail" type="email" inputMode="email" autoCapitalize="none" autoComplete="username" valeur={email} onChange={setEmail} />
      {code !== null && <><Champ nom="Code de secours" autoCapitalize="characters" autoCorrect="off" spellCheck={false} valeur={code} onChange={setCode} /><ChampMdp neuf nom="Nouveau mot de passe" valeur={mdp} onChange={setMdp} aide="8 caractères ou plus." /></>}
      {erreur && <Erreur>{erreur}</Erreur>}
      <Bouton type="submit" variante="principal" className="mt-1 min-h-[60px] w-full text-lg" disabled={occupe}>{occupe ? 'Un instant…' : code === null ? 'Envoyer la demande' : 'Changer mon mot de passe'}</Bouton>
      <Bouton variante="discret" className="mt-2.5 w-full" onClick={() => { setErreur(''); setCode(code === null ? '' : null) }}>{code === null ? 'J’ai un code de secours' : 'Je n’ai pas de code'}</Bouton>
      <Bouton variante="discret" className="w-full" onClick={onRetour}>Retour à la connexion</Bouton>
    </form>
  )
}

export function Inscription({ onEntre = () => void synchroniser() }: { onEntre?: () => void | Promise<void> }) {
  const jour = jourDe(Date.now())
  const [prenom, setPrenom] = useState('')
  const [nom, setNom] = useState('')
  const [naissance, setNaissance] = useState('')
  const [email, setEmail] = useState('')
  const [mdp, setMdp] = useState('')
  const [nouvelles, setNouvelles] = useState(false)
  const [occupe, setOccupe] = useState(false)
  const { erreur, setErreur, entrer, feuille } = useRelier(async () => { await majProfil({ prenom: prenom.trim(), naissance }); await onEntre() })
  const valider = async (e: FormEvent) => {
    e.preventDefault()
    if (occupe) return
    const manque = !prenom.trim() ? 'ton prénom' : !nom.trim() ? 'ton nom' : !naissance ? 'ta date de naissance' : !email.trim() ? 'ton e-mail' : ''
    if (manque) { setErreur(`Il manque ${manque}.`); return }
    if (ageDe(naissance, jour) < 15) { setErreur('Il faut avoir 15 ans pour créer un compte. L’appli marche aussi sans compte.'); return }
    if (mdp.length < 8) { setErreur('Mot de passe trop court : 8 caractères au moins.'); return }
    setOccupe(true)
    setErreur('')
    try { await entrer(await creerCompte(email.trim().toLowerCase(), mdp, { prenom: prenom.trim(), nom: nom.trim(), naissance, nouvelles })) } catch (x) { setErreur(messageErreur(x)) } finally { setOccupe(false) }
  }
  return (
    <>
      <form onSubmit={(e) => void valider(e)} noValidate>
        <div className="grid grid-cols-2 gap-3">
          <Champ nom="Prénom" autoComplete="given-name" maxLength={30} valeur={prenom} onChange={setPrenom} />
          <Champ nom="Nom" autoComplete="family-name" maxLength={60} valeur={nom} onChange={setNom} />
        </div>
        <ChampNaissance valeur={naissance} jour={jour} onChange={setNaissance} />
        <Champ nom="E-mail" type="email" inputMode="email" autoCapitalize="none" autoComplete="username" valeur={email} onChange={setEmail} />
        <ChampMdp neuf nom="Mot de passe" valeur={mdp} onChange={setMdp} aide="8 caractères ou plus." />
        <Accord actif={nouvelles} onChange={setNouvelles}>Recevoir un e-mail quand l’appli évolue</Accord>
        {erreur && <Erreur>{erreur}</Erreur>}
        <Bouton type="submit" variante="principal" className="mt-1 min-h-[60px] w-full text-lg" disabled={occupe}>{occupe ? 'Un instant…' : 'Créer mon compte'}</Bouton>
      </form>
      <p className="mt-4 px-1 text-[15px] leading-relaxed text-encre-2">Ton carnet est copié sur un serveur à Paris. La personne qui gère l’appli voit ton nom, ton âge, ton e-mail, ton objectif, tes séances, les tenues de tes mascottes, ton accès Premium, tes demandes et tes articles. Jamais ton mot de passe. Les autres inscrits ne voient rien, sauf si tu actives les amis. Tu peux tout effacer dans « Mon compte ».</p>
      {feuille}
    </>
  )
}

/** Change le mot de passe, puis rouvre la session : le serveur a fermé toutes les autres. */
export async function changerMdp(c: Compte, mdp: string, ancien: string): Promise<void> {
  await avecSession((a) => remplacerMotDePasse(a, mdp, ancien))
  await relier(await ouvrirSession(c.email, mdp))
}

/** Le mot de passe vient de l'administrateur : on en choisit un vrai avant d'aller plus loin. */
export default function MdpProvisoire({ c }: { c: Compte }) {
  const [mdp, setMdp] = useState('')
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState(false)
  const valider = async (e: FormEvent) => {
    e.preventDefault()
    if (occupe) return
    if (mdp.length < 8) { setErreur('Trop court : 8 caractères au moins.'); return }
    setOccupe(true)
    setErreur('')
    try { await changerMdp(c, mdp, ''); void synchroniser() } catch (x) { setErreur(messageErreur(x)) } finally { setOccupe(false) }
  }
  return (
    <main className="entre mx-auto max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+28px)] pb-8">
      <h1 className="grand-titre">Choisis ton mot de passe</h1>
      <p className="mt-2 mb-5 px-1 text-encre-2">Celui qu’on t’a donné était provisoire. Choisis le tien : personne d’autre ne le connaîtra.</p>
      <form onSubmit={(e) => void valider(e)} noValidate>
        <input type="email" autoComplete="username" value={c.email} readOnly hidden />
        <ChampMdp neuf nom="Nouveau mot de passe" valeur={mdp} onChange={setMdp} aide="8 caractères ou plus." />
        {erreur && <Erreur>{erreur}</Erreur>}
        <Bouton type="submit" variante="principal" className="min-h-[60px] w-full text-lg" disabled={occupe}>{occupe ? 'Un instant…' : 'Enregistrer'}</Bouton>
      </form>
      <Bouton variante="discret" className="mt-2.5 w-full" onClick={() => void delier()}>Me déconnecter</Bouton>
    </main>
  )
}
