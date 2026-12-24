import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { majFiche, messageErreur, refaireSecours, supprimerCompte } from '../../compte/serveur.ts'
import { db } from '../../db/base.ts'
import { aEnvoyer, avecSession, delier, oublierCompte, synchroniser } from '../../db/synchro.ts'
import type { Compte as Fiche } from '../../db/types.ts'
import { jourDe } from '../../domaine/nutrition.ts'
import { ESSAI } from '../../essai.ts'
import { annoncer } from '../../ui/Annonces.tsx'
import { Bouton, Champ, EnTete, Erreur, Feuille, Ligne, PageSecondaire, Section, Segments } from '../../ui/base.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { Accord, changerMdp, ChampMdp, Connexion, Inscription } from '../compte/Entrer.tsx'
import { ChampNaissance } from '../profil/Champs.tsx'

async function copier(texte: string, quoi: string) {
  try { await navigator.clipboard.writeText(texte); annoncer(`${quoi} copié`) } catch { annoncer('Copie impossible : note-le à la main') }
}

const Code = ({ children }: { children: string }) => <p className="creux my-3 rounded-m bg-surface px-3 py-4 text-center text-[20px] leading-snug font-bold tracking-[0.06em] break-words select-all">{children}</p>

/** Le code de secours ne s'affiche qu'ici : on ne quitte pas l'écran sans l'avoir vu. */
function Secours({ code, onFini }: { code: string; onFini: () => void }) {
  return (
    <div className="carte">
      <h2 className="text-[22px]">Ton code de secours</h2>
      <p className="mt-1.5 text-encre-2">Il sert à changer ton mot de passe si tu l’oublies. Garde-le ailleurs que sur ce téléphone.</p>
      <Code>{code}</Code>
      <div className="grid gap-2">
        <Bouton icone="copie" onClick={() => void copier(code, 'Code')}>Copier le code</Bouton>
        <Bouton variante="principal" onClick={onFini}>Je l’ai noté</Bouton>
      </div>
    </div>
  )
}

/** `reste` : ce qui attend de partir. Tant qu'il n'est pas compté, on ne dit pas « À jour ». */
function etat(c: Fiche, reste: number | undefined, maintenant: number): { texte: string; ok: boolean } {
  if (c.souci === 'session') return { texte: 'Session expirée : reconnecte-toi', ok: false }
  if (c.souci === 'erreur') return { texte: 'Le serveur ne répond pas bien. Tout reste sur ce téléphone, l’appli réessaiera.', ok: false }
  if (reste === undefined) return { texte: 'Vérification…', ok: false }
  if (reste) return { texte: `${reste} ${reste > 1 ? 'changements' : 'changement'} à envoyer${c.souci === 'reseau' ? ', dès que le réseau revient' : ''}`, ok: false }
  if (!c.derniere) return { texte: 'Première synchronisation…', ok: false }
  const min = Math.max(0, Math.round((maintenant - c.derniere) / 60_000))
  if (ESSAI) return { texte: `Appli de test : ton carnet a été lu ${min < 1 ? 'à l’instant' : `il y a ${min} min`}. Ce que tu fais ici reste ici.`, ok: true }
  return { texte: min < 1 ? 'À jour, à l’instant' : min < 60 ? `À jour, il y a ${min} min` : `À jour, le ${new Date(c.derniere).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}`, ok: true }
}

function Connecte({ c, onSecours }: { c: Fiche; onSecours: (code: string) => void }) {
  const reste = useLiveQuery(async () => (await aEnvoyer()).length)
  const maintenant = useMaintenant(true, 30_000)
  const [occupe, setOccupe] = useState('')
  const [erreur, setErreur] = useState('')
  const [feuille, ouvrir] = useState<'infos' | 'mdp' | 'sortir' | 'supprimer' | null>(null)
  const e = etat(c, reste, maintenant)
  const faire = (nom: string, f: () => Promise<void>) => async () => {
    if (occupe) return
    setOccupe(nom)
    setErreur('')
    try { await f() } catch (x) { setErreur(messageErreur(x)) } finally { setOccupe('') }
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

      <Section titre="Accès">
        <div className="groupe">
          <Ligne titre="Mes informations" detail={[c.fiche?.prenom, c.fiche?.nom].filter(Boolean).join(' ') || 'Prénom, nom, e-mails'} onClick={() => ouvrir('infos')} />
          <Ligne titre="Changer mon mot de passe" onClick={() => ouvrir('mdp')} />
          <Ligne titre="Créer un code de secours" detail="Pour changer ton mot de passe tout seul si tu l’oublies. L’ancien code ne marchera plus." onClick={() => void faire('secours', async () => onSecours((await avecSession(refaireSecours)).recuperation))()} />
          <Ligne titre="Me déconnecter" detail="Le carnet reste sur ce téléphone" onClick={() => ouvrir('sortir')} />
          <Ligne debut={<span className="repere text-alerte"><Icone nom="corbeille" taille={23} /></span>} titre={<span className="text-alerte">Supprimer mon compte</span>} detail="Efface la copie en ligne" onClick={() => ouvrir('supprimer')} />
        </div>
      </Section>

      {feuille === 'infos' && <Infos c={c} onFermer={() => ouvrir(null)} />}
      {feuille === 'mdp' && <Mdp c={c} onFermer={() => ouvrir(null)} />}
      <Feuille ouvert={feuille === 'sortir'} titre="Te déconnecter ?" onFermer={() => ouvrir(null)} pied={<Bouton variante="principal" className="w-full" onClick={() => { ouvrir(null); void delier() }}>Me déconnecter</Bouton>}>
        <p>Tes données restent sur ce téléphone. Elles ne seront plus copiées en ligne tant que tu n’es pas reconnecté.</p>
        {!!reste && <p className="mt-2 font-semibold">{reste > 1 ? `${reste} changements ne sont pas encore envoyés. Ils partiront` : '1 changement n’est pas encore envoyé. Il partira'} à la prochaine connexion.</p>}
      </Feuille>
      <Feuille ouvert={feuille === 'supprimer'} titre="Supprimer ton compte ?" onFermer={() => ouvrir(null)} pied={<div className="grid gap-2"><Bouton variante="danger" icone="corbeille" onClick={() => { ouvrir(null); void faire('supprimer', async () => { await avecSession(supprimerCompte); await oublierCompte(); annoncer('Compte supprimé') })() }}>Supprimer le compte et sa copie en ligne</Bouton><Bouton onClick={() => ouvrir(null)}>Annuler</Bouton></div>}>
        <p>Ton adresse et tout ton carnet en ligne sont effacés pour de bon. Ce qui est sur ce téléphone reste.</p>
      </Feuille>
    </>
  )
}

function Infos({ c, onFermer }: { c: Fiche; onFermer: () => void }) {
  const jour = jourDe(Date.now())
  const profil = useLiveQuery(() => db.profil.get('profil'))
  const f = c.fiche
  const [prenom, setPrenom] = useState<string | null>(null)
  const [nom, setNom] = useState(f?.nom ?? '')
  const [naissance, setNaissance] = useState<string | null>(null)
  const [nouvelles, setNouvelles] = useState(f?.nouvelles ?? false)
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState(false)
  // Un compte ouvert avant les fiches : on part du profil.
  const p = prenom ?? (f?.prenom || profil?.prenom || ''), n = naissance ?? (f?.naissance || profil?.naissance || '')
  const valider = async () => {
    setOccupe(true)
    setErreur('')
    const i = { prenom: p.trim(), nom: nom.trim(), naissance: n, nouvelles }
    try {
      await avecSession((a) => majFiche(a, i))
      await db.compte.update('compte', { fiche: { ...i, provisoire: false } })
      annoncer('Informations enregistrées')
      onFermer()
    } catch (x) { setErreur(messageErreur(x)) } finally { setOccupe(false) }
  }
  return (
    <Feuille ouvert titre="Mes informations" onFermer={onFermer} pied={<Bouton variante="principal" className="w-full" disabled={occupe} onClick={() => void valider()}>{occupe ? 'Un instant…' : 'Enregistrer'}</Bouton>}>
      <Champ nom="Prénom" autoComplete="given-name" maxLength={30} valeur={p} onChange={setPrenom} />
      <Champ nom="Nom" autoComplete="family-name" maxLength={60} valeur={nom} onChange={setNom} />
      <ChampNaissance key={profil ? 'pret' : ''} valeur={n} jour={jour} onChange={setNaissance} />
      <Accord actif={nouvelles} onChange={setNouvelles}>Recevoir un e-mail quand l’appli évolue</Accord>
      {erreur && <Erreur>{erreur}</Erreur>}
      <p className="px-1 text-[15px] text-encre-2">Pour changer d’e-mail, demande à la personne qui t’a donné l’appli.</p>
    </Feuille>
  )
}

function Mdp({ c, onFermer }: { c: Fiche; onFermer: () => void }) {
  const [ancien, setAncien] = useState('')
  const [mdp, setMdp] = useState('')
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState(false)
  const valider = async () => {
    if (!ancien || mdp.length < 8) { setErreur(ancien ? 'Nouveau mot de passe trop court : 8 caractères au moins.' : 'Entre ton mot de passe actuel.'); return }
    setOccupe(true)
    setErreur('')
    try { await changerMdp(c, mdp, ancien); annoncer('Mot de passe changé'); onFermer() } catch (x) { setErreur(messageErreur(x)) } finally { setOccupe(false) }
  }
  return (
    <Feuille ouvert titre="Changer mon mot de passe" onFermer={onFermer} pied={<Bouton variante="principal" className="w-full" disabled={occupe} onClick={() => void valider()}>{occupe ? 'Un instant…' : 'Changer'}</Bouton>}>
      <ChampMdp nom="Mot de passe actuel" valeur={ancien} onChange={setAncien} />
      <ChampMdp neuf nom="Nouveau mot de passe" valeur={mdp} onChange={setMdp} aide="8 caractères ou plus. Tes autres appareils devront se reconnecter." />
      {erreur && <Erreur>{erreur}</Erreur>}
    </Feuille>
  )
}

export default function Compte() {
  const c = useLiveQuery(async () => (await db.compte.get('compte')) ?? null)
  const [mode, choisir] = useState<'entrer' | 'creer'>('entrer')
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
          <Segments nom="Action" valeur={mode} options={[{ v: 'entrer', nom: 'Se connecter' }, { v: 'creer', nom: 'Créer un compte' }]} onChange={choisir} />
          <div className="mt-5">{mode === 'entrer' ? <Connexion email={c?.email ?? ''} /> : <Inscription />}</div>
        </>
      )}</div>
      <Section titre="Ce qui est copié en ligne">
        <div className="grid gap-3 px-1 text-[15px] leading-relaxed text-encre-2">
          <p><b className="text-encre">Copié.</b> Séances, routines, programmes du Coach, repas, poids, mensurations, profil, réglages et photos de machines, sur un serveur Supabase à Paris. Les autres utilisateurs n’y ont pas accès, sauf ce que tu montres à tes amis.</p>
          <p><b className="text-encre">Vu par tes amis, si tu actives les amis.</b> Ton nom affiché, ta mascotte ou ta photo, tes séances avec leurs charges et leurs records. Ceux qui peuvent te trouver ne voient que ton nom affiché et ta mascotte. Jamais ton poids, tes mensurations ni tes repas. Réglable et effaçable dans Amis, « Réglages des amis ».</p>
          <p><b className="text-encre">Vu par la personne qui gère l’appli.</b> Ton nom, ton âge, ton e-mail, ton objectif, tes séances, les tenues de tes mascottes, ton accès Premium, tes demandes et tes articles. Elle voit aussi des totaux pour tout le monde, comme le nombre de séances par semaine, et peut t’envoyer des routines. Sa page n’affiche ni ton poids ni tes repas, mais ils sont sur le serveur qu’elle gère.</p>
          <p><b className="text-encre">Jamais copié.</b> La discussion avec la mascotte. Si tu actives les réponses de l’IA, les messages et photos qu’elle lit passent par ce serveur puis chez Anthropic : le serveur n’en garde que le nombre.</p>
        </div>
      </Section>
    </PageSecondaire>
  )
}
