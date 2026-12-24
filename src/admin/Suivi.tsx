import { useEffect, useState } from 'react'
import { nomObjet } from '../catalogue/boutique.ts'
import { euros } from '../domaine/premium.ts'
import { annoncer } from '../ui/Annonces.tsx'
import { Bouton, BoutonIcone, Champ, Erreur, Puce, Section, Segments, Zone } from '../ui/base.tsx'
import { Colonnes } from '../ui/Colonnes.tsx'
import { date, nombre, useFaire, type Rate } from './commun.ts'
import { annoncerATous, lireAnnonces, lireChiffres, lireJournal, lireSignalements, moderer, retirerAnnonce, type AnnonceEnvoyee, type Chiffres as C, type LigneJournal, type Signalement } from './serveur.ts'

const Attente = ({ erreur }: { erreur: string }) => (erreur ? <Erreur>{erreur}</Erreur> : <p role="status" className="py-10 text-encre-2">Lecture…</p>)
/** Prix de Claude Haiku 5.5, en dollars par million de jetons. */
const IA = { entree: 0.1, sortie: 0.5 }

export function Chiffres({ rate }: { rate: Rate }) {
  const [c, poser] = useState<C | null>(null)
  const { erreur, faire } = useFaire(rate)
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void faire(async () => poser(await lireChiffres())) }, [])
  if (!c) return <Attente erreur={erreur} />
  const cout = (c.ia_entree * IA.entree + c.ia_sortie * IA.sortie) / 1e6
  const nouveaux = c.semaines.slice(-4).reduce((n, s) => n + s.inscrits, 0)
  const s = (n: number, mot: string) => (n > 1 ? `${mot}s` : mot)
  const cases: [string, string, string?][] = [
    [String(c.actifs7), `${s(c.actifs7, 'actif')} sur 7 jours`, `sur ${nombre(c.inscrits, 'inscrit')}`], [String(c.actifs30), `${s(c.actifs30, 'actif')} sur 30 jours`],
    [String(c.premium), 'Premium', 'sans te compter'], [euros(c.encaisse_mois), 'encaissés ce mois'],
    [String(c.ia_mois), `${s(c.ia_mois, 'demande')} à l’IA`, `ce mois, ${c.ia_mois ? `environ ${cout.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $` : 'rien à payer'}`],
    [String(nouveaux), s(nouveaux, 'inscription'), 'en 4 semaines'],
  ]
  return (
    <>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">{cases.map(([v, nom, detail]) => <div key={nom} className="carte flex flex-col-reverse justify-end"><dt className="text-[15px] leading-snug font-semibold">{nom}{detail && <span className="block font-normal text-encre-2">{detail}</span>}</dt><dd className="chiffres text-[32px] leading-tight">{v}</dd></div>)}</dl>
      <Section titre="Séances par semaine">
        <Colonnes nom="Séances par semaine" un="séance" l={c.semaines.map((s) => ({ lundi: Date.parse(`${s.lundi}T12:00:00`), valeur: s.seances }))} detail={(i) => `${nombre(c.semaines[i]!.personnes, 'personne')}, ${nombre(c.semaines[i]!.inscrits, 'inscription')}`} />
      </Section>
      <Section titre="Tenues les plus possédées">
        {c.articles.length ? <ul className="groupe">{c.articles.map((a) => <li key={a.objet} className="flex min-h-12 items-center justify-between gap-3 px-4 py-2"><span className="min-w-0 font-semibold break-words">{nomObjet(a.objet)}</span><span className="tab shrink-0 text-encre-2">{nombre(a.nombre, 'personne')}</span></li>)}</ul> : <p className="px-1 text-encre-2">Personne n’a encore de tenue exclusive.</p>}
      </Section>
    </>
  )
}

const POUR = { tous: 'Tout le monde', premium: 'Premium', gratuit: 'Gratuit' }
const ACTIONS: Record<string, string> = {
  offrir: 'Offert', retirer: 'Retiré', refuser: 'Demande refusée', regler: 'Boutique réglée', vendeur: 'Vendeur modifié', testeur: 'Essai du paiement', annoncer: 'Message publié', retirer_annonce: 'Message retiré',
  modifier: 'Fiche modifiée', provisoire: 'Mot de passe provisoire', supprimer: 'Compte supprimé', envoyer: 'Séance envoyée', moderer: 'Signalement traité',
}
export function Messages({ rate }: { rate: Rate }) {
  const [l, poser] = useState<AnnonceEnvoyee[] | null>(null)
  const [journal, setJournal] = useState<LigneJournal[]>([])
  const [signales, setSignales] = useState<Signalement[]>([])
  const [titre, setTitre] = useState('')
  const [texte, setTexte] = useState('')
  const [pour, setPour] = useState<keyof typeof POUR>('tous')
  const [jours, setJours] = useState(7)
  const { occupe, erreur, setErreur, faire } = useFaire(rate)
  const lire = async () => { const [a, j, s] = await Promise.all([lireAnnonces(), lireJournal(), lireSignalements()]); poser(a); setJournal(j); setSignales(s) }
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void faire(lire) }, [])
  if (!l) return <Attente erreur={erreur} />
  const publier = () => {
    if (!titre.trim() || !texte.trim()) return setErreur('Écris un titre et un message.')
    void faire(async () => { await annoncerATous({ titre, texte, pour, jours }); setTitre(''); setTexte(''); annoncer('Message publié'); await lire() })
  }
  return (
    <>
      {signales.length > 0 && (
        <Section titre={`${nombre(signales.length, 'signalement')} à regarder`} className="mt-0! mb-6">
          <ul className="groupe">{signales.map((s) => {
            const quoi = s.genre === 'commentaire' ? 'Commentaire' : 'Nom ou photo'
            return (
              <li key={s.id} className="p-4">
                <div className="flex items-start gap-3">
                  {s.photo && <img src={s.photo} alt={`Photo de ${s.nom}`} className="size-16 shrink-0 rounded-full object-cover" />}
                  <div className="min-w-0 flex-1"><p className="font-semibold break-words">{quoi} de {s.nom}{s.pseudo && s.pseudo !== s.nom && `, affiché « ${s.pseudo} »`}</p>{s.texte && <p className="mt-1 break-words">« {s.texte} »</p>}<p className="mt-1 text-[15px] text-encre-2">{s.par ? `Signalé par ${s.par}, ` : 'Signalé '}{date(s.le)}{s.genre === 'commentaire' && !s.present && ', déjà supprimé'}</p></div>
                </div>
                <div className="mt-3 flex gap-2.5">
                  <Bouton className="flex-1" disabled={occupe} onClick={() => void faire(async () => { await moderer(s.id, false); annoncer('Signalement classé'); await lire() })}>Rien à redire</Bouton>
                  <Bouton variante="danger" className="flex-1" disabled={occupe} onClick={() => void faire(async () => { await moderer(s.id, true); annoncer(s.genre === 'commentaire' ? 'Commentaire retiré' : 'Photo retirée, nom remis au prénom'); await lire() })}>{s.genre === 'commentaire' ? 'Retirer le commentaire' : 'Retirer photo et nom'}</Bouton>
                </div>
              </li>
            )
          })}</ul>
        </Section>
      )}
      <p className="mb-4 px-1 text-encre-2">Un message s’affiche sur l’accueil de l’appli à la prochaine synchronisation, jusqu’à ce que la personne le ferme.</p>
      <Champ nom="Titre" valeur={titre} onChange={setTitre} maxLength={60} />
      <Zone nom="Message" valeur={texte} onChange={(v) => setTexte(v.slice(0, 400))} lignes={4} />
      <Segments nom="Pour qui" valeur={pour} options={(Object.keys(POUR) as (keyof typeof POUR)[]).map((v) => ({ v, nom: POUR[v] }))} onChange={setPour} />
      <div className="mt-3 flex flex-wrap gap-2">{[3, 7, 30].map((j) => <Puce key={j} actif={jours === j} onClick={() => setJours(j)}>{j} jours</Puce>)}</div>
      {erreur && <Erreur>{erreur}</Erreur>}
      <Bouton variante="principal" icone="envoyer" className="mt-4 w-full" disabled={occupe} onClick={publier}>{occupe ? 'Un instant…' : 'Publier'}</Bouton>
      {l.length > 0 && (
        <Section titre="En ligne">
          <ul className="groupe">{l.map((a) => <li key={a.id} className="flex items-start gap-2 py-3 pr-1.5 pl-4"><span className="min-w-0 flex-1"><span className="block font-semibold break-words">{a.titre}</span><span className="block text-[15px] break-words whitespace-pre-line text-encre-2">{a.texte}</span><span className="mt-1 block text-[15px] font-semibold">{POUR[a.pour]}, jusqu’au {date(a.fin)}</span></span><BoutonIcone nu icone="corbeille" nom={`Retirer le message ${a.titre}`} disabled={occupe} onClick={() => void faire(async () => { await retirerAnnonce(a.id); annoncer('Message retiré'); await lire() })} /></li>)}</ul>
        </Section>
      )}
      <Section titre="Journal" droite="100 dernières actions">
        {journal.length ? <ul className="groupe">{journal.map((j) => <li key={j.id} className="px-4 py-2.5"><span className="block font-semibold break-words">{ACTIONS[j.action] ?? j.action}{j.cible && ` : ${j.cible}`}</span><span className="block text-[15px] break-words text-encre-2">{j.detail && `${j.detail.includes('/') ? nomObjet(j.detail) : j.detail}, `}{date(j.le, true)}</span></li>)}</ul> : <p className="px-1 text-encre-2">Rien pour l’instant. Chaque action faite ici sera notée, avec sa date.</p>}
      </Section>
    </>
  )
}
