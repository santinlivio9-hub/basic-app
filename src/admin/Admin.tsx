import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { EXERCICES } from '../catalogue/exercices.ts'
import { MODELES } from '../catalogue/modeles.ts'
import { ageDe, jourDe } from '../domaine/nutrition.ts'
import { ChampMdp } from '../ecrans/compte/Entrer.tsx'
import { ESSAI } from '../essai.ts'
import { annoncer } from '../ui/Annonces.tsx'
import { AVerifier, Bouton, BoutonIcone, Champ, Coche, Erreur, Feuille, Recherche, Section, Segments } from '../ui/base.tsx'
import { Icone } from '../ui/icones.tsx'
import { Logo } from '../ui/Logo.tsx'
import { Reglages } from './Boutique.tsx'
import { date, ilYA, nomDe, nombre } from './commun.ts'
import { Galerie, SesMascottes } from './Mascottes.tsx'
import { Demandes, Offrir, SesDroits } from './Offrir.tsx'
import { copierRoutines, deposerProgramme, lireRoutines, type Doc } from './routines.ts'
import { dire, donnerMotDePasse, entrer, envoyer, finie, lireDemandes, lireMesRoutines, lireSeances, listerMembres, modifierMembre, moi, sortir, supprimerMembre, type Demande, type Membre, type SeanceFaite } from './serveur.ts'
import { Chiffres, Messages } from './Suivi.tsx'

const OBJECTIFS = { seche: 'Sèche', maintien: 'Maintien', masse: 'Prise de masse' }
async function copier(texte: string, quoi: string) {
  try { await navigator.clipboard.writeText(texte); annoncer(quoi) } catch { annoncer('Copie impossible sur cet appareil') }
}

export function Admin() {
  const [ouvert, ouvrir] = useState(!!moi())
  const [motif, setMotif] = useState('')
  return ouvert ? <Tableau onSortir={(pourquoi) => { sortir(); setMotif(pourquoi); ouvrir(false) }} /> : <Porte motif={motif} onEntre={() => { setMotif(''); ouvrir(true) }} />
}

function Porte({ motif, onEntre }: { motif: string; onEntre: () => void }) {
  const [email, setEmail] = useState('')
  const [mdp, setMdp] = useState('')
  const [erreur, setErreur] = useState(motif)
  const [occupe, setOccupe] = useState(false)
  const valider = async (e: FormEvent) => {
    e.preventDefault()
    if (occupe) return
    if (!email.trim() || !mdp) { setErreur('Remplis ton e-mail et ton mot de passe.'); return }
    setOccupe(true)
    setErreur('')
    try { await entrer(email.trim().toLowerCase(), mdp); onEntre() } catch (x) { setErreur(dire(x)) } finally { setOccupe(false) }
  }
  return (
    <main className="mx-auto grid min-h-dvh max-w-[440px] content-center px-4 py-10">
      <Logo taille={64} admin />
      <h1 className="grand-titre mt-4 mb-5">Administration</h1>
      <form onSubmit={(e) => void valider(e)} noValidate>
        <Champ nom="E-mail" type="email" inputMode="email" autoCapitalize="none" autoComplete="username" valeur={email} onChange={setEmail} />
        <ChampMdp nom="Mot de passe" valeur={mdp} onChange={setMdp} />
        {erreur && <Erreur>{erreur}</Erreur>}
        <Bouton type="submit" variante="principal" className="mt-1 min-h-[60px] w-full text-lg" disabled={occupe}>{occupe ? 'Un instant…' : 'Entrer'}</Bouton>
      </form>
    </main>
  )
}

type Onglet = 'inscrits' | 'boutique' | 'chiffres' | 'messages'
const ONGLETS: { v: Onglet; nom: string }[] = [{ v: 'inscrits', nom: 'Inscrits' }, { v: 'boutique', nom: 'Boutique' }, { v: 'chiffres', nom: 'Chiffres' }, { v: 'messages', nom: 'Messages' }]

function Tableau({ onSortir }: { onSortir: (motif: string) => void }) {
  const [membres, setMembres] = useState<Membre[] | null>(null)
  const [erreur, setErreur] = useState('')
  const [q, chercher] = useState('')
  const [choisi, choisir] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState<string[] | null>(null)
  const [courrier, ouvrirCourrier] = useState(false)
  const [galerie, ouvrirGalerie] = useState(false)
  const [onglet, aller] = useState<Onglet>('inscrits')
  const [demandees, setDemandees] = useState<Demande[]>([])
  const [offre, setOffre] = useState<string[] | null>(null)
  const rate = useCallback((x: unknown, premier = false) => {
    if (finie(x)) onSortir(premier ? 'Accès refusé : ce compte n’est pas administrateur, ou il faut te reconnecter.' : 'Reconnecte-toi pour continuer.')
    else setErreur(dire(x))
  }, [onSortir])
  const charger = useCallback(async () => {
    try { const [l, d] = await Promise.all([listerMembres(), lireDemandes()]); setMembres(l); setDemandees(d); setErreur('') } catch (x) { rate(x, true) }
  }, [rate])
  // Une seule lecture à l'ouverture ; ensuite, le bouton « Actualiser » et chaque modification.
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void charger() }, [])
  const vus = useMemo(() => {
    const plat = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    return (membres ?? []).filter((m) => plat(`${nomDe(m)} ${m.email}`).includes(plat(q.trim()))).sort((a, b) => Number(!!b.demande_mdp) - Number(!!a.demande_mdp))
  }, [membres, q])
  const actifs = membres?.filter((m) => m.vu && Date.now() - Date.parse(m.vu) < 7 * 86_400_000).length ?? 0
  const demandes = membres?.filter((m) => m.demande_mdp).length ?? 0
  const m = membres?.find((x) => x.id === choisi)

  return (
    <main className="mx-auto max-w-[960px] px-4 pt-[calc(env(safe-area-inset-top)+16px)] pb-12">
      <header className="mb-5 flex items-center gap-3">
        <Logo taille={44} admin />
        <h1 className="min-w-0 flex-1 text-[19px] leading-tight font-extrabold sm:text-[24px]">Administration{ESSAI && ' · test, lecture seule'}</h1>
        <BoutonIcone icone="retablir" nom="Actualiser" onClick={() => void charger()} />
        <Bouton onClick={() => onSortir('')}>Quitter</Bouton>
      </header>
      {erreur && <Erreur>{erreur}</Erreur>}
      {!membres ? !erreur && <p role="status" className="py-10 text-encre-2">Lecture de la base…</p> : (
        <>
          <div className="mb-4"><Segments nom="Rubrique" valeur={onglet} options={ONGLETS} onChange={aller} /></div>
          {onglet === 'boutique' && <Reglages rate={rate} />}
          {onglet === 'chiffres' && <Chiffres rate={rate} />}
          {onglet === 'messages' && <Messages rate={rate} />}
          {onglet === 'inscrits' && <>
          <section aria-label="En bref" className="heros grid grid-cols-3 gap-2">
            {[[membres.length, membres.length > 1 ? 'inscrits' : 'inscrit'], [actifs, 'actifs sur 7 jours'], [demandes + demandees.length, 'à traiter']].map(([n, t]) => <p key={t}><span className="chiffres block text-[34px] leading-none">{n}</span><span className="mt-1 block text-[15px] leading-tight font-semibold">{t}</span></p>)}
          </section>
          <Demandes l={demandees} rate={rate} onChange={charger} />
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <Bouton variante="principal" icone="cadeau" onClick={() => setOffre([])}>Offrir Premium ou une tenue</Bouton>
            <Bouton icone="routines" onClick={() => setEnvoi([])}>Envoyer une séance type</Bouton>
            <Bouton icone="courrier" onClick={() => ouvrirCourrier(true)}>Écrire un e-mail</Bouton>
            <Bouton icone="cintre" onClick={() => ouvrirGalerie(true)}>Voir les mascottes de chacun</Bouton>
          </div>
          <Section titre="Inscrits">
            <Recherche nom="Chercher" placeholder="Nom ou e-mail" valeur={q} onChange={chercher} />
            <ul className="groupe mt-3">
              {vus.map((x) => (
                <li key={x.id}>
                  <button type="button" onClick={() => choisir(x.id)} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                    <span className="min-w-0 flex-1">
                      <span className="block leading-snug font-semibold">{nomDe(x)}{x.hote ? <span className="font-normal text-encre-2"> (administrateur)</span> : x.premium && <span className="font-semibold text-or"> Premium</span>}</span>
                      <span className="block text-[15px] leading-snug break-words text-encre-2">{x.email}</span>
                      {x.demande_mdp && <span className="mt-1 flex items-center gap-1.5 text-[15px] font-semibold text-or"><Icone nom="cle" taille={18} />Mot de passe oublié, {ilYA(x.demande_mdp)}</span>}
                      <span className="mt-0.5 block text-[15px] leading-snug text-encre-2 sm:hidden">{nombre(x.seances, 'séance')}, vu {ilYA(x.vu)}</span>
                    </span>
                    <span className="hidden w-28 text-[15px] sm:block">{nombre(x.seances, 'séance')}</span>
                    <span className="hidden w-40 text-[15px] text-encre-2 sm:block">Vu {ilYA(x.vu)}</span>
                    <Icone nom="suivant" taille={18} strokeWidth={2.4} className="shrink-0 text-encre-2" />
                  </button>
                </li>
              ))}
              {!vus.length && <li className="px-4 py-4 text-encre-2">Personne ne correspond.</li>}
            </ul>
          </Section>
          </>}
        </>
      )}
      {membres && galerie && <Galerie personnes={membres.map((x) => ({ id: x.id, nom: nomDe(x) }))} rate={rate} onFermer={() => ouvrirGalerie(false)} />}
      {membres && offre && <Offrir membres={membres} depart={offre} rate={rate} onFermer={() => setOffre(null)} onFait={charger} />}
      {m && !envoi && !offre && <Fiche key={m.id} m={m} rate={rate} onOffrir={() => setOffre([m.id])} onFermer={() => choisir(null)} onChange={charger} onEnvoyer={() => setEnvoi([m.id])} />}
      {membres && envoi && <Envoi membres={membres} depart={envoi} rate={rate} onFermer={() => setEnvoi(null)} />}
      {membres && courrier && <Courrier membres={membres} onFermer={() => ouvrirCourrier(false)} />}
    </main>
  )
}

function Fiche({ m, rate, onFermer, onChange, onEnvoyer, onOffrir }: { onOffrir: () => void; m: Membre; rate: (x: unknown) => void; onFermer: () => void; onChange: () => Promise<void>; onEnvoyer: () => void }) {
  const [vue, voir] = useState<'fiche' | 'modifier' | 'supprimer'>('fiche')
  const [seances, setSeances] = useState<SeanceFaite[] | null>(null)
  const [mdp, setMdp] = useState('')
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState(false)
  const [prenom, setPrenom] = useState(m.prenom)
  const [nom, setNom] = useState(m.nom)
  const [email, setEmail] = useState(m.email)
  const [naissance, setNaissance] = useState(m.naissance ?? '')
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { lireSeances(m.id).then(setSeances, rate) }, [m.id])
  const faire = async (f: () => Promise<void>) => {
    if (occupe) return
    setOccupe(true)
    setErreur('')
    try { await f() } catch (x) { if (finie(x)) rate(x); else setErreur(dire(x)) } finally { setOccupe(false) }
  }
  const donner = () => faire(async () => { setMdp((await donnerMotDePasse(m.id)).motdepasse); await onChange() })
  const enregistrer = () => faire(async () => { await modifierMembre(m.id, { prenom, nom, email, naissance: naissance || null }); await onChange(); annoncer('Fiche modifiée'); voir('fiche') })
  const effacer = () => faire(async () => { await supprimerMembre(m.id); annoncer(`Compte de ${nomDe(m)} supprimé`); onFermer(); await onChange() })

  if (vue === 'supprimer') return (
    <Feuille ouvert titre={`Supprimer ${nomDe(m)} ?`} onFermer={onFermer} pied={<div className="grid gap-2"><Bouton variante="danger" icone="corbeille" disabled={occupe} onClick={() => void effacer()}>Supprimer le compte et son carnet en ligne</Bouton><Bouton onClick={() => voir('fiche')}>Annuler</Bouton></div>}>
      <p>Son compte et ses {nombre(m.seances, 'séance')} en ligne sont effacés pour de bon. Ce qui est sur son téléphone y reste.</p>
      {erreur && <Erreur>{erreur}</Erreur>}
    </Feuille>
  )
  if (vue === 'modifier') return (
    <Feuille ouvert titre="Modifier la fiche" onFermer={onFermer} pied={<div className="grid grid-cols-2 gap-2"><Bouton onClick={() => voir('fiche')}>Annuler</Bouton><Bouton variante="principal" disabled={occupe} onClick={() => void enregistrer()}>{occupe ? 'Un instant…' : 'Enregistrer'}</Bouton></div>}>
      <Champ nom="Prénom" valeur={prenom} onChange={setPrenom} maxLength={40} />
      <Champ nom="Nom" valeur={nom} onChange={setNom} maxLength={60} />
      <Champ nom="E-mail" type="email" inputMode="email" autoCapitalize="none" valeur={email} onChange={setEmail} aide="C’est aussi son identifiant : préviens la personne si tu le changes." />
      <Champ nom="Date de naissance" type="date" valeur={naissance} onChange={setNaissance} />
      {erreur && <Erreur>{erreur}</Erreur>}
    </Feuille>
  )
  const infos: [string, string][] = [
    ['E-mail', m.email], ['Âge', m.naissance ? `${ageDe(m.naissance, jourDe(Date.now()))} ans` : 'non renseigné'], ['Objectif', m.objectif ? OBJECTIFS[m.objectif] : 'non renseigné'],
    ['Séances', String(m.seances)], ['Vu', ilYA(m.vu)], ['Inscription', date(m.cree_le)], ['E-mails de nouveautés', m.nouvelles ? 'accepte' : 'n’en veut pas'],
  ]
  return (
    <Feuille ouvert titre={nomDe(m)} onFermer={onFermer} pied={<div className="grid grid-cols-2 gap-2"><Bouton icone="crayon" onClick={() => voir('modifier')}>Modifier</Bouton><Bouton variante="principal" className="px-2!" onClick={onEnvoyer}>Envoyer une séance</Bouton></div>}>
      <dl className="groupe">{infos.map(([a, b]) => <div key={a} className="flex min-h-12 items-center justify-between gap-4 px-4 py-2"><dt className="text-encre-2">{a}</dt><dd className="min-w-0 text-right font-semibold break-words">{b}</dd></div>)}</dl>
      <SesDroits m={m} rate={rate} onChange={onChange} onOffrir={onOffrir} />
      <Section titre="Mot de passe">
        {mdp ? (
          <div className="carte">
            <p className="text-encre-2">Mot de passe provisoire, affiché une seule fois. Valable 7 jours : l’appli lui en fera choisir un autre.</p>
            <p className="creux my-3 rounded-m bg-surface px-3 py-4 text-center text-[20px] font-bold tracking-[0.06em] select-all">{mdp}</p>
            <div className="grid grid-cols-2 gap-2">
              <Bouton icone="copie" onClick={() => void copier(mdp, 'Mot de passe copié')}>Copier</Bouton>
              <a className="touche inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 font-semibold" href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Ton accès à Rato Track')}&body=${encodeURIComponent(`Salut ${m.prenom},\n\nVoici ton mot de passe provisoire : ${mdp}\nIl marche pendant 7 jours. L’appli te demandera d’en choisir un autre.`)}`}><Icone nom="courrier" taille={22} />L’envoyer</a>
            </div>
          </div>
        ) : (
          <>
            {m.demande_mdp && <AVerifier className="mb-2 px-1 text-[15px]">L’a oublié et te l’a signalé {ilYA(m.demande_mdp)}. Vérifie que la demande vient bien de lui ou d’elle avant de répondre.</AVerifier>}
            {m.hote ? <p className="px-1 text-[15px] text-encre-2">Pour un administrateur, le mot de passe se change dans l’appli, « Mon compte ».</p> : <Bouton icone="cle" className="w-full" disabled={occupe} onClick={() => void donner()}>Donner un mot de passe provisoire</Bouton>}
            {!m.hote && <p className="mt-1.5 px-1 text-[15px] text-encre-2">L’ancien ne marchera plus et ses appareils seront déconnectés.{m.provisoire_le && ' Un mot de passe provisoire est déjà en cours.'}</p>}
          </>
        )}
        {erreur && <Erreur>{erreur}</Erreur>}
      </Section>
      <SesMascottes id={m.id} rate={rate} />
      <Section titre="Dernières séances">
        {!seances ? <p className="px-1 text-encre-2">Lecture…</p> : seances.length ? <ul className="groupe">{seances.map((s) => <li key={s.debut} className="px-4 py-2.5"><span className="block font-semibold">{s.nom}</span><span className="block text-[15px] text-encre-2">{date(s.debut)}, {nombre(s.exercices, 'exercice')}{s.fin ? `, ${Math.max(1, Math.round((s.fin - s.debut) / 60_000))} min` : ''}</span></li>)}</ul> : <p className="px-1 text-encre-2">Pas encore de séance terminée.</p>}
      </Section>
      {!m.hote && <Bouton variante="danger" icone="corbeille" className="mt-7 w-full" onClick={() => voir('supprimer')}>Supprimer ce compte</Bouton>}
    </Feuille>
  )
}

const NOMS = new Map(EXERCICES.map((e) => [e.id, e.nomFr]))

function Envoi({ membres, depart, rate, onFermer }: { membres: Membre[]; depart: string[]; rate: (x: unknown) => void; onFermer: () => void }) {
  const [source, choisirSource] = useState<'modeles' | 'miennes'>('modeles')
  const [choix, setChoix] = useState<string[]>([])
  const [cibles, setCibles] = useState(depart)
  const [docs, setDocs] = useState<Doc[] | null>(null)
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState(false)
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { lireMesRoutines().then(setDocs, rate) }, [])
  const miennes = useMemo(() => lireRoutines(docs ?? []), [docs])
  const basculer = (l: string[], v: string) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v])
  const options = source === 'modeles'
    ? MODELES.map((p) => ({ id: p.id, nom: p.nom, detail: `${nombre(p.seances.length, 'séance')}. ${p.resume}` }))
    : miennes.routines.map((r) => ({ id: r.id, nom: r.nom, detail: r.exercices.map((e) => NOMS.get(e.exerciceId) ?? miennes.exercices.get(e.exerciceId)?.nomFr ?? 'Exercice').join(', ') || 'Vide' }))
  const partir = async () => {
    if (occupe) return
    if (!choix.length || !cibles.length) { setErreur(choix.length ? 'Choisis au moins une personne.' : 'Choisis au moins une séance.'); return }
    setOccupe(true)
    setErreur('')
    const de = membres.find((m) => m.id === moi()?.userId)?.prenom || 'ton coach', t = Date.now(), uid = () => crypto.randomUUID()
    const l = source === 'modeles' ? MODELES.filter((p) => choix.includes(p.id)).flatMap((p) => deposerProgramme(p, de, uid, t)) : copierRoutines(miennes.routines.filter((r) => choix.includes(r.id)), miennes, de, uid, t)
    try { const { personnes } = await envoyer(cibles, l); annoncer(`Envoyé à ${nombre(personnes, 'personne')}`); onFermer() } catch (x) { if (finie(x)) rate(x); else setErreur(dire(x)) } finally { setOccupe(false) }
  }
  const Case = ({ actif, nom, detail, onClick }: { actif: boolean; nom: string; detail: string; onClick: () => void }) => (
    <button type="button" role="checkbox" aria-checked={actif} onClick={onClick} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-surface-2"><Coche actif={actif} /><span className="min-w-0"><span className="block font-semibold">{nom}</span><span className="block text-[15px] leading-snug break-words text-encre-2">{detail}</span></span></button>
  )
  return (
    <Feuille ouvert titre="Envoyer une séance type" onFermer={onFermer} pied={<>{erreur && <Erreur>{erreur}</Erreur>}<Bouton variante="principal" icone="envoyer" className="w-full" disabled={occupe} onClick={() => void partir()}>{occupe ? 'Envoi…' : cibles.length ? `Envoyer à ${nombre(cibles.length, 'personne')}` : 'Envoyer'}</Bouton></>}>
      <Segments nom="Source" valeur={source} options={[{ v: 'modeles', nom: 'Programmes' }, { v: 'miennes', nom: 'Mes routines' }]} onChange={(v) => { choisirSource(v); setChoix([]) }} />
      <div className="groupe mt-3">{options.map((o) => <Case key={o.id} actif={choix.includes(o.id)} nom={o.nom} detail={o.detail} onClick={() => setChoix(basculer(choix, o.id))} />)}</div>
      {source === 'miennes' && !options.length && <p className="px-1 text-encre-2">{docs ? 'Crée une routine dans l’appli, attends « À jour » dans « Mon compte », et elle apparaîtra ici.' : 'Lecture…'}</p>}
      <Section titre="Pour qui" droite={<button type="button" className="min-h-12 px-2 font-semibold text-accent-texte" onClick={() => setCibles(cibles.length === membres.length ? [] : membres.map((m) => m.id))}>{cibles.length === membres.length ? 'Personne' : 'Tout le monde'}</button>}>
        <div className="groupe">{membres.map((m) => <Case key={m.id} actif={cibles.includes(m.id)} nom={nomDe(m)} detail={m.email} onClick={() => setCibles(basculer(cibles, m.id))} />)}</div>
      </Section>
      <p className="mt-3 px-1 text-[15px] text-encre-2">La séance arrive dans Routines à la prochaine ouverture de l’appli, avec ton prénom.</p>
    </Feuille>
  )
}

/** L'e-mail part de la messagerie de l'administrateur, en copie cachée : personne ne voit l'adresse des autres. */
function Courrier({ membres, onFermer }: { membres: Membre[]; onFermer: () => void }) {
  const l = membres.filter((m) => m.nouvelles && m.id !== moi()?.userId)
  const [objet, setObjet] = useState('Du nouveau dans Rato Track')
  const [texte, setTexte] = useState('')
  const lien = `mailto:?bcc=${l.map((m) => encodeURIComponent(m.email)).join(',')}&subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(`${texte}\n\nPour ne plus recevoir ces messages : Mon compte, Mes informations.`)}`
  return (
    <Feuille ouvert titre="Écrire un e-mail" onFermer={onFermer} pied={l.length ? <div className="grid gap-2"><a href={lien} className="touche-accent inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 font-bold"><Icone nom="courrier" taille={22} />Ouvrir dans ma messagerie</a><Bouton icone="copie" onClick={() => void copier(l.map((m) => m.email).join(', '), `${nombre(l.length, 'adresse copiée', 'adresses copiées')}`)}>Copier les adresses</Bouton></div> : undefined}>
      <p className="mb-4 px-1">{l.length ? `${nombre(l.length, 'personne accepte', 'personnes acceptent')} de recevoir les nouveautés. Elles sont en copie cachée : personne ne voit l’adresse des autres.` : 'Personne n’a encore accepté de recevoir les nouveautés. Tu peux écrire à quelqu’un pour une raison précise avec l’adresse de sa fiche.'}</p>
      {l.length > 0 && <>
        <Champ nom="Objet" valeur={objet} onChange={setObjet} />
        <label className="block"><span className="mb-1.5 block px-1 text-[15px] font-semibold">Message</span><textarea rows={6} value={texte} onChange={(e) => setTexte(e.target.value)} className="creux w-full rounded-m border-2 border-transparent bg-surface px-4 py-3 text-[17px] focus:border-accent focus:outline-none" /></label>
        {lien.length > 1900 && <AVerifier className="mt-2 px-1 text-[15px]">Beaucoup d’adresses ou un long message : certaines messageries le coupent. Copie plutôt les adresses.</AVerifier>}
      </>}
    </Feuille>
  )
}
