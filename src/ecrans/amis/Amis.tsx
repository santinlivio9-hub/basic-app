import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { agir, useAmis } from '../../amis/amis.ts'
import type { AccueilAmis, Suggestion } from '../../amis/types.ts'
import { Visage } from '../../amis/Visage.tsx'
import { db } from '../../db/base.ts'
import { aVoir, depuisPeu, lireCode } from '../../domaine/amis.ts'
import { ESSAI, nomLocal } from '../../essai.ts'
import { imageDefaut } from '../../mascotte/Portrait.tsx'
import { Bouton, BoutonIcone, EnTete, Ligne, PageSecondaire, PiedDePage, Repere, Section, Segments, Vide } from '../../ui/base.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { Inviter } from './Inviter.tsx'
import { BoutonLien, CarteSeance, communs, compte, LignePersonne, tenter } from './morceaux.tsx'
import { CeQueVoient, Rejoindre } from './Rejoindre.tsx'

const estInstallee = () => matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
/** Le code d'un lien d'invitation attend ici le temps de créer son compte. */
const ATTENTE = nomLocal('fonte-invitation')
const garde = { lire: () => { try { return lireCode(localStorage.getItem(ATTENTE) ?? '') } catch { return null } }, poser: (c: string | null) => { try { if (c) localStorage.setItem(ATTENTE, c); else localStorage.removeItem(ATTENTE) } catch { /* navigation privée */ } } }

/** Quelqu'un à ajouter, en carte : on les fait défiler du doigt. */
function CarteSuggestion({ p, onCacher }: { p: Suggestion; onCacher: () => void }) {
  return (
    <li className="carte relative flex w-[164px] shrink-0 flex-col items-center px-3! pt-5! pb-3! text-center">
      <button type="button" aria-label={`Ne plus proposer ${p.pseudo}`} onClick={onCacher} className="absolute top-0 right-0 grid size-12 place-items-center text-encre-2"><Icone nom="croix" taille={18} /></button>
      <Visage p={p} className="size-[76px]" />
      <span className="mt-2.5 block w-full truncate font-bold">{p.pseudo}</span>
      <span className="mb-3 block min-h-5 text-[15px] leading-tight text-encre-2">{communs(p.communs) || 'Sur Rato Track'}</span>
      <BoutonLien p={p} lien="" className="mt-auto w-full" />
    </li>
  )
}

const CACHES = nomLocal('fonte-amis-caches')
const lireCaches = (): string[] => { try { const l: unknown = JSON.parse(localStorage.getItem(CACHES) ?? '[]'); return Array.isArray(l) ? l.filter((x) => typeof x === 'string') : [] } catch { return [] } }
function Suggestions({ l }: { l: readonly Suggestion[] }) {
  const [caches, cacher] = useState(lireCaches)
  const vues = l.filter((p) => !caches.includes(p.id))
  if (!vues.length) return null
  const oter = (id: string) => { const n = [...caches, id].slice(-300); try { localStorage.setItem(CACHES, JSON.stringify(n)) } catch { /* navigation privée */ } cacher(n) }
  return <Section titre="Tu les connais ?" ton="violet" icone="ajouter"><ul className="defile -mx-4 flex gap-3 px-4">{vues.map((p) => <CarteSuggestion key={p.id} p={p} onCacher={() => oter(p.id)} />)}</ul></Section>
}

function Demandes({ e, t }: { e: AccueilAmis; t: number }) {
  if (!e.recues.length) return null
  return (
    <Section titre={e.recues.length > 1 ? `${e.recues.length} demandes` : 'Une demande'} ton="violet" icone="cloche" className="mt-0! mb-5">
      <ul className="groupe">
        {e.recues.map((p) => (
          <li key={p.id} className="p-4">
            <div className="flex items-center gap-3"><Visage p={p} className="size-14" /><span className="min-w-0"><b className="block truncate text-[18px]">{p.pseudo}</b><span className="block text-[15px] text-encre-2">{communs(p.communs) || `Demande reçue ${depuisPeu(p.le, t)}`}</span></span></div>
            <div className="mt-3 flex gap-2.5"><BoutonLien p={p} lien="recue" className="flex-1" /><Bouton className="flex-1" aria-label={`Refuser ${p.pseudo}`} onClick={() => void tenter(() => agir('repondre', { qui: p.id, oui: false }), 'Demande refusée. On ne lui dit pas.')}>Refuser</Bouton></div>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** Bravos, commentaires et demandes acceptées. Ceux qu'on n'avait pas vus portent une pastille. */
function Nouvelles({ e, t }: { e: AccueilAmis; t: number }) {
  // L'heure « déjà vu » d'avant l'ouverture : elle ne doit pas éteindre les pastilles sous les yeux.
  const [vu] = useState(e.moi!.vu)
  const moi = e.moi!.id
  const l = [
    ...e.nouvelles.map((n) => ({ id: `${n.genre}${n.id}${n.seance}${n.le}`, p: n, le: n.le, vers: `/progres/${n.seance}`, dit: n.genre === 'bravo' ? 'te dit bravo' : 'a commenté', detail: n.texte ? `« ${n.texte} »` : n.nom ?? 'Ta séance' })),
    ...e.amis.filter((a) => a.demande && a.depuis > t - 14 * 86_400_000).map((a) => ({ id: `ami${a.id}`, p: a, le: a.depuis, vers: `/amis/${a.id}`, dit: 'a accepté ta demande', detail: '' })),
  ].filter((n) => n.p.id !== moi).toSorted((a, b) => b.le - a.le).slice(0, 8)
  if (!l.length) return null
  return (
    <Section titre="Pour toi" ton="violet" icone="pouce" className="mt-0! mb-5">
      <div className="groupe">{l.map((n) => <Ligne key={n.id} vers={n.vers} debut={<Visage p={n.p} />} titre={<>{n.p.pseudo} {n.dit}</>} detail={[n.detail, depuisPeu(n.le, t)].filter(Boolean).join(', ')} droite={n.le > vu ? <span className="plein size-3 shrink-0 rounded-full" role="img" aria-label="Nouveau" /> : undefined} />)}</div>
    </Section>
  )
}

export default function Amis() {
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const { pret, connecte, e, souci } = useAmis()
  const t = useMaintenant(true, 60_000)
  const prenom = useLiveQuery(async () => (await db.compte.get('compte'))?.fiche?.prenom || (await db.profil.get('profil'))?.prenom || '')
  const [vue, voir] = useState<'fil' | 'liste'>('fil')
  const [inviter, setInviter] = useState(false)
  const lien = params.get('code')
  const [recu, setRecu] = useState(() => lireCode(lien ?? '') ?? garde.lire())
  const membre = !!e?.moi, nouveau = aVoir(e)
  // Le code quitte l'adresse aussitôt, mais il attend dans le téléphone tant que les amis ne sont pas activés.
  useEffect(() => { if (lien !== null) { const c = lireCode(lien); garde.poser(c); setRecu(c); setParams({}, { replace: true }) } }, [lien, setParams])
  useEffect(() => { if (membre && nouveau) { const x = setTimeout(() => void agir('vu').catch(() => {}), 1500); return () => clearTimeout(x) } }, [membre, nouveau])
  if (!pret || prenom === undefined) return null
  const oublier = () => { garde.poser(null); setRecu(null); setInviter(false) }

  if (!connecte) return (
    <PageSecondaire>
      <EnTete titre={recu ? 'Un ami t’invite' : 'Amis'} retour="/" />
      {recu && !estInstallee() && /iPhone|iPad|iPod/.test(navigator.userAgent) && <p className="carte mb-4">Tu as déjà Rato Track sur l’écran d’accueil ? Copie le lien reçu, ouvre l’appli, puis Amis, « Inviter un ami », et colle-le.</p>}
      <img src={imageDefaut('rato', 'coucou')} alt="" width={400} height={440} className="vivant mx-auto w-[190px]" />
      <p className="mb-4 px-1 text-[18px]">Pour ajouter tes potes, il faut un compte : c’est lui qui dit qui est qui. Il est gratuit.</p>
      <div className="carte"><CeQueVoient /></div>
      <PiedDePage><Bouton variante="principal" className="min-h-[60px] w-full text-lg" onClick={() => void nav('/moi/compte')}>Créer un compte ou me connecter</Bouton></PiedDePage>
    </PageSecondaire>
  )
  if (!e) return (
    <PageSecondaire>
      <EnTete titre="Amis" retour="/" />
      <p role="status" className="px-1 text-encre-2">{souci ? 'Pas de réponse du serveur. Tes amis s’afficheront dès que le réseau revient.' : 'Je cherche tes amis…'}</p>
    </PageSecondaire>
  )
  if (!e.moi) return <PageSecondaire><EnTete titre="Amis" retour="/" /><Rejoindre prenom={prenom} invite={!!recu} /></PageSecondaire>

  const qui = new Map(e.amis.map((a) => [a.id, a]))
  return (
    <PageSecondaire>
      <EnTete titre="Amis" retour="/" action={<BoutonIcone icone="roue" nom="Réglages des amis" onClick={() => void nav('/amis/reglages')} />} />
      {ESSAI && <p className="mb-4 px-1 text-[15px] text-encre-2">Appli de test : ces amis sont inventés, et une demande envoyée est acceptée au bout de 20 secondes. Dans la vraie appli, ce seront les vrais.</p>}
      {souci && <p role="status" className="mb-4 flex items-center gap-2 px-1 text-[15px] text-encre-2"><Icone nom="nuage" taille={20} className="shrink-0" />Pas de réponse du serveur : voici ce que j’avais gardé.</p>}
      <Demandes e={e} t={t} />
      <Nouvelles e={e} t={t} />
      {e.amis.length > 0 && <Segments nom="Affichage" valeur={vue} options={[{ v: 'fil', nom: 'Leurs séances' }, { v: 'liste', nom: compte(e.amis.length, 'ami') }]} onChange={voir} />}
      {!e.amis.length && !e.recues.length && <p className="px-1 text-[18px]">Tu n’as pas encore d’ami ici. Envoie ton lien à tes potes{e.suggestions.length ? ', ou regarde si tu en connais déjà' : ''}.</p>}
      {vue === 'fil' && e.amis.length > 0 && (e.fil.length
        ? <div className="mt-4 grid grid-cols-1 gap-3">{e.fil.map((s, i) => { const p = qui.get(s.qui); return p && <div key={s.qui + s.id}><CarteSeance s={s} qui={p} t={t} records={e.records.filter((r) => r.seance === s.id && r.qui === s.qui)} />{i === 1 && <Suggestions l={e.suggestions} />}</div> })}</div>
        : <Vide titre="Rien depuis deux mois">Leurs séances s’afficheront ici dès qu’ils en terminent une.</Vide>)}
      {vue === 'liste' && e.amis.length > 0 && <div className="groupe mt-4">{e.amis.map((p) => { const s = e.fil.find((x) => x.qui === p.id); return <LignePersonne key={p.id} p={p} detail={!p.partage ? 'Ne montre pas ses séances' : s ? `${s.nom}, ${depuisPeu(s.fin ?? s.debut, t)}` : 'Pas de séance récente'} /> })}</div>}
      {(vue === 'liste' || e.fil.length < 2 || !e.amis.length) && <Suggestions l={e.suggestions} />}
      {(vue === 'liste' || !e.amis.length) && e.envoyees.length > 0 && <Section titre="Demandes envoyées"><div className="groupe">{e.envoyees.map((p) => <LignePersonne key={p.id} p={p} detail={`Envoyée ${depuisPeu(p.le, t)}`} droite={<Bouton variante="discret" className="px-3!" aria-label={`Annuler la demande à ${p.pseudo}`} onClick={() => void tenter(() => agir('retirer', { qui: p.id }), 'Demande annulée')}>Annuler</Bouton>} />)}</div></Section>}
      {!e.moi.partage && <div className="groupe mt-6"><Ligne vers="/amis/reglages" debut={<Repere icone="oeil" ton="gris" />} titre="Tes séances sont cachées" detail="Tes amis ne voient que ton nom et ta mascotte" /></div>}
      <PiedDePage><Bouton variante="principal" icone="ajouter" className="min-h-[60px] w-full text-lg" onClick={() => setInviter(true)}>Inviter un ami</Bouton></PiedDePage>
      {(inviter || recu) && <Inviter code={e.moi.code} recu={recu} onFermer={oublier} />}
    </PageSecondaire>
  )
}
