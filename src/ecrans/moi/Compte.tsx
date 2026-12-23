import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { changerMotDePasse, creerCompte, inviter, messageErreur, ouvrirSession, refaireSecours, supprimerCompte, type Session } from '../../compte/serveur.ts'
import { db } from '../../db/base.ts'
import { aEnvoyer, avecSession, carnetDUnAutre, delier, oublierCompte, relier, synchroniser } from '../../db/synchro.ts'
import type { Compte as Fiche } from '../../db/types.ts'
import { annoncer } from '../../ui/Annonces.tsx'
import { Bouton, Champ, EnTete, Erreur, Feuille, Ligne, PageSecondaire, Section, Segments } from '../../ui/base.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'

type Mode = 'entrer' | 'creer' | 'oubli'

async function copier(texte: string, quoi: string) {
  try { await navigator.clipboard.writeText(texte); annoncer(`${quoi} copié`) } catch { annoncer('Copie impossible : note-le à la main') }
}

const Code = ({ children }: { children: string }) => <p className="creux my-3 rounded-m bg-surface px-3 py-4 text-center text-[20px] leading-snug font-bold tracking-[0.06em] break-words select-all">{children}</p>

/** Le code de secours ne s'affiche qu'ici : on ne quitte pas l'écran sans l'avoir vu. */
function Secours({ code, onFini }: { code: string; onFini: () => void }) {
  return (
    <div className="carte">
      <h2 className="text-[22px]">Ton code de secours</h2>
      <p className="mt-1.5 text-encre-2">Il sert à changer ton mot de passe si tu l’oublies. L’appli n’envoie pas d’e-mail : sans ce code, personne ne peut te rendre l’accès.</p>
      <Code>{code}</Code>
      <div className="grid gap-2">
        <Bouton icone="copie" onClick={() => void copier(code, 'Code')}>Copier le code</Bouton>
        <Bouton variante="principal" onClick={onFini}>Je l’ai noté</Bouton>
      </div>
    </div>
  )
}

function Entrer({ invitation, email: connu, onSecours }: { invitation: string; email: string; onSecours: (c: string) => void }) {
  const [mode, choisir] = useState<Mode>(invitation ? 'creer' : 'entrer')
  const [email, setEmail] = useState(connu)
  const [mdp, setMdp] = useState('')
  const [code, setCode] = useState(invitation)
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState(false)
  const [autre, setAutre] = useState<Session | null>(null)
  const passer = (m: Mode) => { choisir(m); setErreur(''); setCode(m === 'creer' ? invitation : '') }

  const relie = async (s: Session, zero = false) => { await relier(s, zero); void synchroniser() }
  const suite = (zero: boolean) => { const s = autre!; setAutre(null); void relie(s, zero).catch((x: unknown) => setErreur(messageErreur(x))) }
  const valider = async (e: FormEvent) => {
    e.preventDefault()
    if (occupe) return
    const adresse = email.trim().toLowerCase()
    if (!adresse || !mdp || (mode !== 'entrer' && !code.trim())) { setErreur('Remplis tous les champs.'); return }
    setOccupe(true)
    setErreur('')
    try {
      const secours = mode === 'creer' ? (await creerCompte(adresse, mdp, code)).recuperation : mode === 'oubli' ? (await changerMotDePasse(adresse, mdp, code)).recuperation : ''
      // Affiché même si la connexion qui suit échoue : ce code ne se redemande pas.
      if (secours) onSecours(secours)
      const s = await ouvrirSession(adresse, mdp)
      if (await carnetDUnAutre(s.userId)) setAutre(s); else await relie(s)
    } catch (x) { setErreur(messageErreur(x)) } finally { setOccupe(false) }
  }

  return (
    <>
      {mode !== 'oubli' && <Segments nom="Action" valeur={mode} options={[{ v: 'entrer', nom: 'Se connecter' }, { v: 'creer', nom: 'Créer un compte' }]} onChange={passer} />}
      <form onSubmit={(e) => void valider(e)} className="mt-5" noValidate>
        {mode === 'oubli' && <p className="mb-4 px-1 text-encre-2">Entre ton code de secours et choisis un nouveau mot de passe.</p>}
        <Champ nom="E-mail" type="email" inputMode="email" autoCapitalize="none" autoComplete="username" valeur={email} onChange={setEmail} />
        {mode !== 'entrer' && <Champ nom={mode === 'creer' ? 'Code d’invitation' : 'Code de secours'} autoCapitalize="characters" autoCorrect="off" spellCheck={false} valeur={code} onChange={setCode} />}
        <Champ nom={mode === 'oubli' ? 'Nouveau mot de passe' : 'Mot de passe'} type="password" autoComplete={mode === 'entrer' ? 'current-password' : 'new-password'} valeur={mdp} onChange={setMdp} aide={mode === 'entrer' ? undefined : '8 caractères ou plus.'} />
        {erreur && <Erreur>{erreur}</Erreur>}
        <Bouton type="submit" variante="principal" className="mt-1 w-full" disabled={occupe}>{occupe ? 'Un instant…' : mode === 'entrer' ? 'Se connecter' : mode === 'creer' ? 'Créer mon compte' : 'Changer mon mot de passe'}</Bouton>
      </form>
      <Bouton className="mt-2.5 w-full" onClick={() => passer(mode === 'oubli' ? 'entrer' : 'oubli')}>{mode === 'oubli' ? 'Retour à la connexion' : 'Mot de passe oublié'}</Bouton>
      <Feuille ouvert={!!autre} titre="Changer de compte ?" onFermer={() => setAutre(null)} pied={<div className="grid gap-2"><Bouton variante="principal" onClick={() => suite(false)}>C’est mon carnet : l’ajouter à ce compte</Bouton><Bouton variante="danger" icone="corbeille" onClick={() => suite(true)}>C’est à quelqu’un d’autre : l’effacer d’ici</Bouton><Bouton onClick={() => setAutre(null)}>Annuler</Bouton></div>}>
        <p>Ce téléphone porte le carnet d’un autre compte{connu && <> (<b className="break-words">{connu}</b>)</>}. S’il est à toi, il rejoint ce compte. S’il est à quelqu’un d’autre, il faut l’effacer d’ici pour ne pas mélanger les deux : ce qui n’a pas été copié en ligne sera perdu.</p>
      </Feuille>
    </>
  )
}

function etat(c: Fiche, reste: number, maintenant: number): { texte: string; ok: boolean } {
  if (c.souci === 'session') return { texte: 'Session expirée : reconnecte-toi', ok: false }
  if (c.souci === 'erreur') return { texte: 'Le serveur ne répond pas bien. Tout reste sur ce téléphone, l’appli réessaiera.', ok: false }
  if (reste) return { texte: `${reste} ${reste > 1 ? 'changements' : 'changement'} à envoyer${c.souci === 'reseau' ? ', dès que le réseau revient' : ''}`, ok: false }
  if (!c.derniere) return { texte: 'Première synchronisation…', ok: false }
  const min = Math.max(0, Math.round((maintenant - c.derniere) / 60_000))
  return { texte: min < 1 ? 'À jour, à l’instant' : min < 60 ? `À jour, il y a ${min} min` : `À jour, le ${new Date(c.derniere).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}`, ok: true }
}

function Connecte({ c, onSecours }: { c: Fiche; onSecours: (code: string) => void }) {
  const reste = useLiveQuery(async () => (await aEnvoyer()).length) ?? 0
  const maintenant = useMaintenant(true, 30_000)
  const [occupe, setOccupe] = useState('')
  const [erreur, setErreur] = useState('')
  const [invitation, setInvitation] = useState('')
  const [feuille, ouvrir] = useState<'sortir' | 'supprimer' | null>(null)
  const e = etat(c, reste, maintenant)
  const faire = (nom: string, f: () => Promise<void>) => async () => {
    if (occupe) return
    setOccupe(nom)
    setErreur('')
    try { await f() } catch (x) { setErreur(messageErreur(x)) } finally { setOccupe('') }
  }
  const lien = `${location.origin}${location.pathname}#/moi/compte?invitation=${invitation}`
  const message = `Rejoins-moi sur FONTE, mon carnet de musculation. Ouvre ce lien, ajoute l’appli à ton écran d’accueil, puis crée ton compte avec le code ${invitation} (valable 14 jours) : ${lien}`
  const partager = async () => {
    if (!navigator.share) { await copier(message, 'Message'); return }
    try { await navigator.share({ text: message }) } catch (x) { if ((x as Error).name !== 'AbortError') await copier(message, 'Message') }
  }

  return (
    <>
      <div className="heros">
        <p className="text-[15px] font-semibold">Connecté</p>
        <p className="mt-0.5 text-[20px] leading-snug font-bold break-words">{c.email}</p>
        <p role="status" className="mt-2 flex items-start gap-2 text-[15px] leading-snug font-medium"><Icone nom={e.ok ? 'valide' : 'horloge'} taille={20} strokeWidth={2.6} className="shrink-0" />{e.texte}</p>
      </div>
      {c.souci === 'session'
        ? <Bouton variante="principal" className="mt-3 w-full" onClick={() => void delier()}>Me reconnecter</Bouton>
        : <Bouton variante="principal" icone="echange" className="mt-3 w-full" disabled={!!occupe} onClick={() => void faire('synchro', async () => { if (await synchroniser() === 'reseau') setErreur('Pas de réponse du serveur. Rien n’est perdu, l’appli réessaiera.') })()}>{occupe === 'synchro' ? 'Synchronisation…' : 'Synchroniser maintenant'}</Bouton>}
      {erreur && <Erreur>{erreur}</Erreur>}

      {c.hote && (
        <Section titre="Inviter quelqu’un">
          {invitation ? (
            <div className="carte">
              <p className="text-encre-2">Un code, une personne, 14 jours. Chacun a son carnet : personne ne voit celui des autres.</p>
              <Code>{invitation}</Code>
              <div className="grid gap-2"><Bouton variante="principal" icone="partage" onClick={() => void partager()}>Envoyer l’invitation</Bouton><Bouton icone="copie" onClick={() => void copier(invitation, 'Code')}>Copier le code</Bouton></div>
            </div>
          ) : <Bouton icone="plus" className="w-full" disabled={!!occupe} onClick={() => void faire('inviter', async () => setInvitation((await avecSession(inviter)).code))()}>{occupe === 'inviter' ? 'Un instant…' : 'Créer une invitation'}</Bouton>}
        </Section>
      )}

      <Section titre="Accès">
        <div className="groupe">
          <Ligne titre="Refaire mon code de secours" detail="L’ancien ne marchera plus" onClick={() => void faire('secours', async () => onSecours((await avecSession(refaireSecours)).recuperation))()} />
          <Ligne titre="Me déconnecter" detail="Le carnet reste sur ce téléphone" onClick={() => ouvrir('sortir')} />
          <Ligne titre={<span className="flex items-center gap-2 text-alerte"><Icone nom="corbeille" taille={20} />Supprimer mon compte</span>} detail="Efface la copie en ligne" onClick={() => ouvrir('supprimer')} />
        </div>
      </Section>

      <Feuille ouvert={feuille === 'sortir'} titre="Te déconnecter ?" onFermer={() => ouvrir(null)} pied={<Bouton variante="principal" className="w-full" onClick={() => { ouvrir(null); void delier() }}>Me déconnecter</Bouton>}>
        <p>Tes données restent sur ce téléphone. Elles ne seront plus copiées en ligne tant que tu n’es pas reconnecté.</p>
        {reste > 0 && <p className="mt-2 font-semibold">{reste} {reste > 1 ? 'changements ne sont pas encore envoyés' : 'changement n’est pas encore envoyé'}. Il partira à la prochaine connexion.</p>}
      </Feuille>
      <Feuille ouvert={feuille === 'supprimer'} titre="Supprimer ton compte ?" onFermer={() => ouvrir(null)} pied={<div className="grid gap-2"><Bouton variante="danger" icone="corbeille" onClick={() => { ouvrir(null); void faire('supprimer', async () => { await avecSession(supprimerCompte); await oublierCompte(); annoncer('Compte supprimé') })() }}>Supprimer le compte et sa copie en ligne</Bouton><Bouton onClick={() => ouvrir(null)}>Annuler</Bouton></div>}>
        <p>Ton adresse et tout ton carnet en ligne sont effacés pour de bon. Ce qui est sur ce téléphone reste.</p>
      </Feuille>
    </>
  )
}

export default function Compte() {
  const c = useLiveQuery(async () => (await db.compte.get('compte')) ?? null)
  const [params] = useSearchParams()
  const [secours, setSecours] = useState('')
  if (c === undefined) return null
  return (
    <PageSecondaire>
      <EnTete titre="Mon compte" retour="/moi" />
      {secours && <Secours code={secours} onFini={() => setSecours('')} />}
      {/* Caché et non retiré : une question peut attendre derrière le code de secours. */}
      <div hidden={!!secours}>{c?.connecte ? <Connecte c={c} onSecours={setSecours} /> : (
        <>
          <p className="mb-5 px-1 text-encre-2">Un compte garde une copie de ton carnet en ligne et le retrouve sur un autre téléphone. Il est facultatif : l’appli marche sans, et sans réseau.</p>
          <Entrer key={params.get('invitation') ?? ''} invitation={params.get('invitation') ?? ''} email={c?.email ?? ''} onSecours={setSecours} />
        </>
      )}</div>
      <Section titre="Ce qui est copié en ligne">
        <p className="px-1 text-[15px] leading-relaxed text-encre-2">Séances, routines, repas, poids, mensurations, profil, réglages et photos de machines, sur un serveur Supabase à Paris. Dans l’appli, personne d’autre n’y a accès. La personne qui gère le serveur pourrait techniquement le lire. La discussion avec la mascotte reste sur ton téléphone.</p>
      </Section>
    </PageSecondaire>
  )
}
