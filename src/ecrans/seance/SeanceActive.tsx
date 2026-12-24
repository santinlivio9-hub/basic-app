import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { chargeAVide } from '../../catalogue/charges.ts'
import { agir, ajouterExercices, conseiller, passages, seanceEnCours } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { dureeLisible, minutesSecondes } from '../../domaine/chrono.ts'
import { chargeSaisie, cranPrecedent, cranSuivant, memeCharge, nombreFr } from '../../domaine/crans.ts'
import { calculerDisques } from '../../domaine/disques.ts'
import { ajouterSerie, annulerSerie, modifierSerie, nbValidees, prochaineSerie, seriePrecedente, validerSerie } from '../../domaine/seance.ts'
import { e1rmAffichable } from '../../domaine/force.ts'
import { recordsSerie, type RecordBattu } from '../../domaine/records.ts'
import { estTravail, type ExerciceSeance, type Seance, type Serie } from '../../domaine/types.ts'
import { MascotteSeance } from '../../mascotte/PetiteBulle.tsx'
import { Portrait } from '../../mascotte/Portrait.tsx'
import { Bouton, BoutonIcone, Vide } from '../../ui/base.tsx'
import { ChoixExercice } from '../../ui/ChoixExercice.tsx'
import { useEcranAllume, useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'
import { jouer } from '../../ui/son.ts'
import { Clavier, type ChampClavier } from './Clavier.tsx'
import { FeuilleDisques, FeuilleExercice, FeuilleFin, FeuillePlan, FeuilleReglages, FeuilleRemplacement, FeuilleSerie } from './Feuilles.tsx'
import { AnnonceRecord, FeuilleRM } from './Record.tsx'
import { Reglette, TONS, type Ton } from './Reglette.tsx'
import { Lueur, Repos } from './Repos.tsx'

type Panneau = 'plan' | 'ajout' | 'exercice' | 'serie' | 'remplacement' | 'disques' | 'reglages' | 'fin' | 'charge' | 'reps' | 'duree' | 'distance' | 'rm' | null
/** Un nombre ne se sépare pas de son unité en fin de ligne. */
const insecable = (t: string) => t.replace(/(\d) (?=kg|fois|rép)/g, '$1\u00a0')
const AU_CLAVIER: Panneau[] = ['charge', 'reps', 'duree', 'distance']
/** Pastille au-dessus du tableau. */
const PUCE = 'cible flex h-10 shrink-0 items-center touche rounded-full px-3.5 whitespace-nowrap'
/** Le bouton du bas. */
const ACTION = 'min-h-[52px] w-full text-[17px]'
const DOCK = 'dock rounded-t-l px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)]'

export function SeanceActive() {
  // undefined : lecture en cours. null : aucune séance.
  const s = useLiveQuery(async () => (await seanceEnCours()) ?? null)
  // Seule redirection de fin : elle suit la base. Un second appel à navigate ferait la course avec elle.
  const [sortie, setSortie] = useState('/')
  if (s === undefined) return null
  if (s === null) return <Navigate to={sortie} replace />
  return <Deroule s={s} avantFin={() => setSortie(`/progres/${s.id}?fin=1`)} />
}

function Entete({ s, ouvrir }: { s: Seance; ouvrir: (p: Panneau) => void }) {
  const nav = useNavigate()
  const t = useMaintenant(true, 15_000)
  return (
    <header className="flex items-center gap-2 px-4 pt-1.5 pb-2">
      <BoutonIcone icone="bas" nom="Réduire la séance" onClick={() => void nav('/')} />
      <div className="min-w-0 flex-1 text-center leading-tight">
        <h1 className="truncate text-[17px]">{s.nom}</h1>
        <p className="tab text-[15px] text-encre-2">{dureeLisible(t - s.debut)}</p>
      </div>
      <BoutonIcone icone="liste" nom="Plan de la séance" onClick={() => ouvrir('plan')} />
      <Bouton className="px-4!" onClick={() => ouvrir('fin')}>Terminer</Bouton>
    </header>
  )
}

/** Une vignette par machine : où j'en suis, et un appui pour changer. */
function Bande({ s, actif, onAjouter }: { s: Seance; actif: string; onAjouter: () => void }) {
  const d = useDonnees()
  const courante = useRef<HTMLButtonElement>(null)
  useEffect(() => { courante.current?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [actif])
  return (
    <nav aria-label="Exercices" className="defile flex shrink-0 gap-2 px-4 pt-2 pb-1">
      {s.exercices.map((e, i) => {
        const n = nbValidees(e)
        const part = e.series.length ? n / e.series.length : 0
        const courant = e.uid === actif
        const info = d.exercice(e.exerciceId)
        const m = d.machine(e.machineId)
        return (
          <button key={e.uid} ref={courant ? courante : undefined} type="button" aria-current={courant ? 'step' : undefined} aria-label={`${i + 1}. ${info?.nomFr ?? 'Exercice'}, ${n} séries sur ${e.series.length}`} onClick={() => void agir((x) => ({ ...x, exerciceActif: e.uid }))} data-univers={part === 1 ? 'valide' : undefined} className="relative w-[54px] shrink-0">
            {m ? <VignetteMachine machine={m} muscles={info?.muscles} className={`h-[46px] w-full ${courant ? 'outline-3 -outline-offset-3 outline-encre' : ''}`} /> : <span className="block h-[46px] rounded-m bg-surface-2" />}
            {part === 1 && <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-[7px] plein"><Icone nom="valide" taille={14} strokeWidth={3.6} /></span>}
            <span className="mt-1 block h-1 overflow-hidden rounded-full bg-surface-3"><span className="block h-full rounded-full plein" style={{ width: `${part * 100}%` }} /></span>
          </button>
        )
      })}
      <button type="button" aria-label="Ajouter un exercice" onClick={onAjouter} className="grid h-12 w-[54px] shrink-0 place-items-center rounded-m bg-surface text-encre-2 active:bg-surface-2"><Icone nom="plus" /></button>
    </nav>
  )
}

const nomType = (series: Serie[], i: number): string => {
  const s = series[i]!
  if (s.type === 'echauffement') return 'Éch.'
  if (s.type === 'degressive') return 'Dég.'
  const rang = series.slice(0, i + 1).filter((x) => x.type === 'normale' || x.type === 'echec').length
  return s.type === 'echec' ? `${rang} max` : `${rang}`
}

const resume = (x: Serie | null, mesure: string): string => {
  if (!x) return '–'
  if (mesure === 'charge') return x.charge && x.reps ? `${x.charge.etiquette} × ${x.reps}` : '–'
  return `${x.dureeS ? minutesSecondes(x.dureeS) : '–'}${x.distanceKm ? `, ${nombreFr(x.distanceKm, 2)} km` : ''}`
}

function Deroule({ s, avantFin }: { s: Seance; avantFin: () => void }) {
  useEcranAllume()
  const d = useDonnees()
  const [panneau, ouvrir] = useState<Panneau>(null)
  const e = s.exercices.find((x) => x.uid === s.exerciceActif) ?? s.exercices[0]
  const fermer = () => ouvrir(null)
  return (
    // Ancré aux quatre bords : sur iPhone, `100dvh` s'arrête 11 points trop haut une fois l'appli installée.
    <div className="fixed inset-0 mx-auto flex max-w-[640px] animate-[monte_240ms_var(--ease-net)] flex-col pt-[env(safe-area-inset-top)]">
      <Entete s={s} ouvrir={ouvrir} />
      {e ? (
        <Exercice key={e.uid} s={s} e={e} panneau={panneau} ouvrir={ouvrir} />
      ) : (
        <div className="flex flex-1 flex-col justify-between px-4 pb-[calc(env(safe-area-inset-bottom)+16px)]">
          <Vide titre="Séance libre" image={d.mascotte.visible && <Portrait humeur="fort" className="w-full" />}>Ajoute ta première machine : les charges de la dernière fois seront déjà remplies.</Vide>
          <Bouton variante="principal" icone="plus" className="min-h-[60px] w-full text-xl" onClick={() => ouvrir('ajout')}>Ajouter un exercice</Bouton>
        </div>
      )}
      <ChoixExercice ouvert={panneau === 'ajout'} onFermer={fermer} onChoisir={(ids) => void ajouterExercices(ids)} />
      {panneau === 'plan' && <FeuillePlan s={s} onFermer={fermer} onAjouter={() => ouvrir('ajout')} />}
      {panneau === 'fin' && <FeuilleFin s={s} avantFin={avantFin} onFermer={fermer} />}
    </div>
  )
}

function Exercice({ s, e, panneau, ouvrir }: { s: Seance; e: ExerciceSeance; panneau: Panneau; ouvrir: (p: Panneau) => void }) {
  const d = useDonnees()
  const nav = useNavigate()
  const info = d.exercice(e.exerciceId)
  const machine = d.machine(e.machineId)
  const reglage = d.reglage(e.machineId)
  const crans = d.crans(e.machineId)
  const historique = useLiveQuery(() => passages(e.exerciceId), [e.exerciceId])
  const [choisie, choisir] = useState<string | null>(null)
  const rangee = useRef<HTMLTableRowElement>(null)

  const suivante = prochaineSerie(e)
  const serie = e.series.find((x) => x.uid === choisie) ?? suivante ?? e.series.at(-1)
  const mesure = info?.mesure ?? 'charge'
  const conseil = useMemo(
    () => (info && historique && mesure === 'charge' ? conseiller(d, info, e.machineId, e.fourchette, historique.slice(0, 3).map((h) => h.series)) : null),
    [d, info, e.machineId, e.fourchette, historique, mesure],
  )
  const passee = historique?.[0]?.series

  // Records et 1RM : recalculés à chaque frappe, sur ce qui est à l'écran.
  const sens = machine?.sens ?? 'charge'
  const passees = useMemo(() => historique?.flatMap((h) => h.series) ?? [], [historique])
  const battus = useMemo(() => new Map(mesure === 'charge' ? e.series.map((x) => [x.uid, recordsSerie(x, e.series, passees, sens)] as const).filter(([, r]) => r.length) : []), [e.series, passees, sens, mesure])
  const avecRM = mesure === 'charge' && sens === 'charge' && machine?.charges.mode !== 'corps'
  const rmDe = (x: Serie) => (x.charge && x.reps ? e1rmAffichable(x.charge.exact, x.reps) : null) ?? 0
  const rmSerie = serie && avecRM ? rmDe(serie) : 0
  const rmMeilleur = avecRM ? Math.max(0, ...[...passees, ...e.series].filter(estTravail).map(rmDe)) : 0
  const prenom = useLiveQuery(async () => (await db.profil.get('profil'))?.prenom) ?? ''
  const [annonce, annoncer] = useState<RecordBattu[] | null>(null)
  const clavier = AU_CLAVIER.includes(panneau) && !!serie

  // La série active reste toujours visible au-dessus des commandes, clavier ouvert ou non.
  useEffect(() => { rangee.current?.scrollIntoView({ block: 'nearest' }) }, [clavier, serie?.uid, !!conseil])

  // Une fonction part de la valeur enregistrée, pas de celle affichée : deux appuis rapprochés comptent bien pour deux.
  const changer = (patch: Partial<Serie> | ((a: Serie) => Partial<Serie>)) => {
    if (!serie) return
    void agir((x) => {
      const a = x.exercices.find((y) => y.uid === e.uid)?.series.find((y) => y.uid === serie.uid)
      return a ? modifierSerie(x, e.uid, serie.uid, typeof patch === 'function' ? patch(a) : patch) : x
    })
  }
  const iSerie = serie ? e.series.indexOf(serie) : -1
  const exSuivant = s.exercices.slice(s.exercices.indexOf(e) + 1).concat(s.exercices).find((x) => x.uid !== e.uid && prochaineSerie(x))
  const assistance = machine?.sens === 'assistance'
  const vide = machine ? chargeAVide(machine, reglage) : null
  const aDisques = machine?.charges.mode === 'disques'
  const lest = machine?.charges.mode === 'corps'

  /** Ce qui manque à une série avant de pouvoir la valider. */
  const manque = (x: Serie): Panneau => (mesure !== 'charge' ? (x.dureeS ? null : 'duree') : !x.charge ? 'charge' : !x.reps ? 'reps' : null)
  const valider = (x: Serie) => {
    const m = manque(x)
    if (m) { choisir(x.uid); return ouvrir(m) }
    const maintenant = Date.now()
    void agir((y) => validerSerie(y, e.uid, x.uid, maintenant))
    const r = mesure === 'charge' ? recordsSerie({ ...x, valideeLe: maintenant }, e.series, passees, sens) : []
    annoncer(r.length ? r : null)
    jouer(r.length ? 'record' : 'valide')
    choisir(null)
    ouvrir(null)
  }
  const saisir = (x: Serie, p: Panneau) => { choisir(x.uid); ouvrir(p) }
  const fermerClavier = () => {
    // Une série déjà validée puis vidée au clavier n'est plus une série faite.
    if (serie && serie.valideeLe !== null && manque(serie)) void agir((x) => annulerSerie(x, e.uid, serie.uid))
    ouvrir(null)
  }

  const c = serie?.charge ?? null
  const montage = aDisques && c ? calculerDisques(c.exact, vide ?? 0, d.club.disques) : null
  const uniteCharge = assistance ? 'kg d’aide' : lest ? 'kg de lest' : info?.facteurVolume === 2 ? 'kg / haltère' : 'kg'
  const pasDuree = mesure === 'cardio' ? 60 : 5

  const moinsCharge = c && cranPrecedent(crans, c.exact) ? () => changer((a) => ({ charge: (a.charge && cranPrecedent(crans, a.charge.exact)) ?? a.charge })) : null
  const plusCharge = cranSuivant(crans, c?.exact ?? -1) ? () => changer((a) => ({ charge: cranSuivant(crans, a.charge?.exact ?? -1) ?? a.charge })) : null
  const moinsReps = (serie?.reps ?? 0) > 1 ? () => changer((a) => ({ reps: Math.max(1, (a.reps ?? 1) - 1) })) : null
  const plusReps = () => changer((a) => ({ reps: (a.reps ?? 0) + 1 }))
  const moinsDuree = (serie?.dureeS ?? 0) > pasDuree ? () => changer((a) => ({ dureeS: Math.max(5, (a.dureeS ?? 0) - pasDuree) })) : null
  const plusDuree = () => changer((a) => ({ dureeS: (a.dureeS ?? 0) + pasDuree }))
  const moinsDistance = (serie?.distanceKm ?? 0) > 0.05 ? () => changer((a) => ({ distanceKm: Math.max(0, Math.round(((a.distanceKm ?? 0) - 0.1) * 100) / 100) || null })) : null
  const plusDistance = () => changer((a) => ({ distanceKm: Math.round(((a.distanceKm ?? 0) + 0.1) * 100) / 100 }))

  const lire = (t: string) => Number(t.replace(',', '.')) || null
  const champs: ChampClavier[] = mesure === 'charge'
    ? [
        { id: 'charge', nom: 'Charge', unite: 'kg', ton: 'orange', valeur: c?.etiquette ?? '', ecrire: (t) => changer({ charge: lire(t) === null && t !== '0' ? null : chargeSaisie(t, crans) }), moins: moinsCharge, plus: plusCharge },
        { id: 'reps', nom: 'Répétitions', unite: 'rép.', ton: 'violet', entier: true, valeur: serie?.reps ? String(serie.reps) : '', ecrire: (t) => changer({ reps: lire(t) }), moins: moinsReps, plus: plusReps },
      ]
    : [
        { id: 'duree', nom: 'Durée', unite: mesure === 'cardio' ? 'min' : 's', ton: 'orange', valeur: serie?.dureeS ? (mesure === 'cardio' ? nombreFr(serie.dureeS / 60, 1) : String(serie.dureeS)) : '', ecrire: (t) => changer({ dureeS: lire(t) && Math.round(lire(t)! * (mesure === 'cardio' ? 60 : 1)) }), moins: moinsDuree, plus: plusDuree },
        ...(mesure === 'cardio' ? [{ id: 'distance', nom: 'Distance', unite: 'km', ton: 'violet' as const, valeur: serie?.distanceKm ? nombreFr(serie.distanceKm, 2) : '', ecrire: (t: string) => changer({ distanceKm: lire(t) }), moins: moinsDistance, plus: plusDistance }] : []),
      ]

  const rang = nomType(e.series, iSerie)
  /** Fait : vert. En cours : la couleur de sa colonne. À venir : en creux. */
  const cellule = (x: Serie, ton: Ton, p: Panneau) => `cible chiffres h-11 w-full rounded-s text-[18px] leading-none ${x.valideeLe !== null ? 'bg-vert/14' : x.uid === serie?.uid ? `${TONS[ton].fond} ${TONS[ton].texte}` : 'creux bg-surface-2'} ${x.uid === serie?.uid && panneau === p ? 'outline-2 -outline-offset-2 outline-accent' : ''}`

  return (
    <>
      <Lueur chrono={s.chrono} fait={!suivante} />
      <div className="relative flex gap-2 px-4"><MascotteSeance s={s} e={e} record={annonce !== null} prenom={prenom} /><Repos chrono={s.chrono} prevuS={e.reposS} son={d.prefs.son} onRegler={() => ouvrir('exercice')} /></div>
      {!clavier && <Bande s={s} actif={e.uid} onAjouter={() => ouvrir('ajout')} />}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-3">
        <section className="carte p-3">
          <div className="flex items-start gap-1 pl-1">
            <div className="min-w-0 flex-1 py-0.5">
              {e.supersetId && <p className="flex items-center gap-1.5 text-[15px] font-semibold text-accent-texte"><Icone nom="lien" taille={16} />Supersérie</p>}
              <h2 className="text-[20px] leading-tight">{info?.nomFr ?? 'Exercice supprimé'}</h2>
              <p className="truncate text-[13px] text-encre-2">{machine && machine.nomFr !== info?.nomFr ? machine.nomFr : info?.nomEn}{e.parCote ? ', par côté' : ''}</p>
            </div>
            <BoutonIcone nu icone="points" nom="Options de l’exercice" onClick={() => ouvrir('exercice')} />
          </div>

          <div className="defile -mx-3 my-1 flex gap-2 px-3 py-1">
            {(rmSerie > 0 || rmMeilleur > 0) && (
              <button type="button" onClick={() => ouvrir('rm')} aria-label={`1RM estimé : ${nombreFr(rmSerie || rmMeilleur, 0)} kg, voir les charges conseillées`} className={`${PUCE} gap-1.5`}><span className="flex items-baseline gap-1.5">
                <span className="text-[15px] font-semibold text-or">1RM</span><span className="chiffres text-[19px] leading-none">{nombreFr(rmSerie || rmMeilleur, 0)}</span><span className="text-[15px] text-encre-2">kg</span></span>
                {rmSerie > rmMeilleur + 0.05 && rmMeilleur > 0 && <Icone nom="haut" taille={16} strokeWidth={3.4} className="text-or" />}
              </button>
            )}
            {machine && machine.reglages.length > 0 && (
              <button type="button" onClick={() => ouvrir('reglages')} aria-label="Mes réglages sur cette machine" className={`${PUCE} gap-2.5`}>
                <Icone nom="reglage" taille={20} />
                {machine.reglages.some((r) => reglage?.valeurs[r])
                  ? machine.reglages.filter((r) => reglage?.valeurs[r]).map((r) => <span key={r} className="flex items-baseline gap-1.5 whitespace-nowrap"><span className="text-[15px] text-encre-2">{r}</span><span className="chiffres text-[19px] leading-none">{reglage!.valeurs[r]}</span></span>)
                  : <span className="text-[15px] font-semibold whitespace-nowrap">Noter mes réglages</span>}
              </button>
            )}
            <button type="button" aria-label="Machine occupée" onClick={() => ouvrir('remplacement')} className={`${PUCE} gap-2 text-[15px] font-semibold`}><Icone nom="echange" taille={20} />Occupée</button>
          </div>

          {e.note && <button type="button" onClick={() => ouvrir('exercice')} className="mb-1 flex min-h-12 w-full items-center gap-2 px-1 text-left text-[15px] text-encre-2"><Icone nom="note" taille={18} className="shrink-0" />{e.note}</button>}

          <table className="tab w-full table-fixed border-separate border-spacing-x-1 border-spacing-y-1">
            <thead>
              <tr className="text-[13px] text-encre-2 [&>th]:pb-0.5 [&>th]:font-semibold">
                <th className="w-12">Série</th><th>Avant</th>
                <th className="w-[74px] text-orange">{mesure !== 'charge' ? 'Durée' : assistance ? 'Aide' : 'kg'}</th><th className="w-[62px] text-violet">{mesure === 'charge' ? 'Rép.' : mesure === 'cardio' ? 'km' : ''}</th>
                <th className="w-12"><span className="sr-only">Valider</span></th>
              </tr>
            </thead>
            <tbody>
              {e.series.map((x, i) => {
                const active = x.uid === serie?.uid
                const fait = x.valideeLe !== null
                const nom = nomType(e.series, i)
                const record = battus.has(x.uid)
                return (
                  <tr key={x.uid} ref={active ? rangee : undefined} aria-current={active ? 'true' : undefined} className="scroll-mt-14 scroll-mb-2 text-center">
                    <th scope="row" className="p-0">
                      <button type="button" onClick={() => { choisir(x.uid); ouvrir('serie') }} aria-label={`Options de la série ${nom}`} className={`cible chiffres h-11 w-full rounded-s ${nom.length > 3 ? 'text-[13px]' : 'text-[16px]'} ${fait ? 'bg-vert/14 text-vert' : active ? 'plein' : x.type === 'echauffement' ? 'bg-or/16 text-or' : 'bg-surface-2'}`}>{nom}{x.cote ? (x.cote === 'gauche' ? ' G' : ' D') : ''}</button>
                    </th>
                    <td className="truncate p-0 text-[15px] text-encre-2">{resume(seriePrecedente(e.series, i, passee), mesure)}</td>
                    {mesure === 'charge' ? (
                      <>
                        <td className="p-0"><button type="button" onClick={() => saisir(x, 'charge')} aria-label={`Série ${nom}, charge ${x.charge?.etiquette ?? 'à saisir'}`} className={cellule(x, 'orange', 'charge')}>{x.charge?.etiquette ?? '–'}</button></td>
                        <td className="p-0"><button type="button" onClick={() => saisir(x, 'reps')} aria-label={`Série ${nom}, ${x.reps ?? 0} répétitions${x.rir != null ? `, ${x.rir} en réserve` : ''}`} className={cellule(x, 'violet', 'reps')}>{x.reps ?? '–'}{x.rir != null && <span className="mt-0.5 block text-[11px] font-semibold text-encre-2">RIR {x.rir}</span>}</button></td>
                      </>
                    ) : (
                      <>
                        <td className="p-0"><button type="button" onClick={() => saisir(x, 'duree')} aria-label={`Série ${nom}, durée`} className={cellule(x, 'orange', 'duree')}>{x.dureeS ? minutesSecondes(x.dureeS) : '–'}</button></td>
                        <td className="p-0">{mesure === 'cardio' && <button type="button" onClick={() => saisir(x, 'distance')} aria-label={`Série ${nom}, distance`} className={cellule(x, 'violet', 'distance')}>{x.distanceKm ? nombreFr(x.distanceKm, 2) : '–'}</button>}</td>
                      </>
                    )}
                    <td className="p-0">
                      <button type="button" data-son={fait || manque(x) ? undefined : 'autre'} data-univers={record ? 'records' : 'valide'} aria-pressed={fait} aria-label={fait ? `Série ${nom}, validée${record ? ', record' : ''}` : `Série ${nom} : valider`} onClick={() => { if (fait) { choisir(x.uid); void agir((y) => annulerSerie(y, e.uid, x.uid)) } else valider(x) }} className={`cible grid h-11 w-12 place-items-center rounded-[14px] ${fait ? 'plein' : 'border-2 border-surface-3 text-encre-2'} ${fait && Date.now() - x.valideeLe! < 600 ? 'animate-[pulse-valide_240ms_var(--ease-net)]' : ''}`}>{record ? <Icone nom="record" fill="currentColor" /> : <Icone nom="valide" strokeWidth={fait ? 3.2 : 2.2} />}</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <button type="button" onClick={() => void agir((x) => ajouterSerie(x, e.uid))} className="mt-1 flex min-h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold text-encre-2 active:bg-surface-2"><Icone nom="plus" taille={20} />Ajouter une série</button>
        </section>
      </div>

      <div className={DOCK}>
        {clavier ? (
          <Clavier
            key={serie.uid} champs={champs} actif={panneau!} choisir={(id) => saisir(serie, id as Panneau)} onFermer={fermerClavier}
            action={serie.valideeLe !== null ? 'OK' : manque(serie) === null ? (serie.type === 'echauffement' ? 'Valider l’échauffement' : `Valider la série ${rang}`) : panneau === 'charge' && serie.charge ? 'Répétitions' : 'Suivant'}
            onAction={() => { if (serie.valideeLe !== null) { choisir(null); fermerClavier() } else valider(serie) }}
          />
        ) : (
          <>
            {e.coach && serie?.type === 'normale' && serie.valideeLe === null ? (
              <p className="mb-2 flex min-h-9 items-center gap-2 px-1 text-[15px] leading-snug text-balance text-encre-2"><Icone nom="couronne" taille={18} className="shrink-0 text-or" /><span><b className="text-encre">Coach</b> : {insecable(e.coach)}</span></p>
            ) : conseil && serie?.type === 'normale' && serie.valideeLe === null && (
              <div className="mb-2 flex min-h-9 items-center gap-2 px-1 text-[15px] leading-snug text-encre-2">
                <p className="flex-1 text-balance">{insecable(conseil.raison)}</p>
                {conseil.alternative && !memeCharge(serie.charge, conseil.alternative.charge) && (
                  <Bouton className="shrink-0 bg-surface-2 px-4! text-[15px]" onClick={() => changer({ charge: conseil.alternative!.charge })}>{conseil.alternative.libelle}</Bouton>
                )}
              </div>
            )}
            {serie && mesure === 'charge' && (
              <div className="grid gap-2">
                <div className="flex gap-2">
                  <Reglette nom="Charge" ton="orange" valeur={c?.etiquette ?? '–'} unite={uniteCharge} onMoins={moinsCharge} onPlus={plusCharge} onClavier={() => saisir(serie, 'charge')} />
                  <Reglette nom="Répétitions" ton="violet" valeur={String(serie.reps ?? '–')} unite={e.parCote ? 'rép. / côté' : 'rép.'} onMoins={moinsReps} onPlus={plusReps} onClavier={() => saisir(serie, 'reps')} />
                </div>
                {montage && (
                  <button type="button" onClick={() => ouvrir('disques')} className="cible mx-auto -my-1 flex h-9 items-center gap-1.5 px-3 text-[15px] text-encre-2">
                    <Icone nom="disque" taille={16} />{montage.parCote.length ? `par côté : ${montage.parCote.map((x) => nombreFr(x, 2)).join(' + ')}` : 'aucun disque'}
                  </button>
                )}
              </div>
            )}
            {serie && mesure !== 'charge' && (
              <div className="flex gap-2">
                <Reglette nom="Durée" ton="orange" valeur={minutesSecondes(serie.dureeS ?? 0)} unite={mesure === 'cardio' ? 'min' : 's'} onMoins={moinsDuree} onPlus={plusDuree} onClavier={() => saisir(serie, 'duree')} />
                {mesure === 'cardio' && <Reglette nom="Distance" ton="violet" valeur={serie.distanceKm ? nombreFr(serie.distanceKm, 2) : '–'} unite="km" onMoins={moinsDistance} onPlus={plusDistance} onClavier={() => saisir(serie, 'distance')} />}
              </div>
            )}
            {d.prefs.rirVisible && mesure === 'charge' && serie && (
              <div role="group" aria-label="Répétitions en réserve" className="mt-2 flex h-10 items-center creux rounded-full bg-surface-2 p-1">
                <span className="w-12 pl-3 text-[13px] text-encre-2">RIR</span>
                {[0, 1, 2, 3, 4].map((r) => (
                  <button key={r} type="button" aria-pressed={serie.rir === r} onClick={() => changer({ rir: serie.rir === r ? null : r })} className={`cible chiffres h-8 flex-1 rounded-full text-[15px] ${serie.rir === r ? 'plein' : 'text-encre-2'}`}>{r}{r === 4 ? '+' : ''}</button>
                ))}
              </div>
            )}

            <div className="mt-2.5">
              {serie && serie.valideeLe === null ? (
                <Bouton variante="principal" className={ACTION} data-son={manque(serie) ? undefined : 'autre'} onClick={() => valider(serie)}>
                  {!manque(serie) ? (serie.type === 'echauffement' ? 'Valider l’échauffement' : `Valider la série ${rang}`) : mesure !== 'charge' ? 'Saisir la durée' : serie.charge ? 'Saisir les répétitions' : 'Saisir la charge'}
                </Bouton>
              ) : serie && choisie && suivante ? (
                <Bouton className={`${ACTION} bg-surface-2`} onClick={() => choisir(null)}>Revenir à la série {nomType(e.series, e.series.indexOf(suivante))}</Bouton>
              ) : exSuivant ? (
                <Bouton variante="principal" className={ACTION} onClick={() => void agir((x) => ({ ...x, exerciceActif: exSuivant.uid }))}>
                  <span className="min-w-0 truncate">Suivant : {d.exercice(exSuivant.exerciceId)?.nomFr}</span><Icone nom="suivant" strokeWidth={2.6} />
                </Bouton>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Bouton className={`${ACTION} bg-surface-2`} icone="plus" onClick={() => ouvrir('ajout')}>Exercice</Bouton>
                  <Bouton variante="principal" className={ACTION} onClick={() => ouvrir('fin')}>Terminer</Bouton>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {annonce && <AnnonceRecord records={annonce} onFermer={() => annoncer(null)} />}
      {panneau === 'rm' && serie && <FeuilleRM serie={rmSerie} texte={rmSerie > 0 ? `${serie.reps} × ${serie.charge!.etiquette} kg` : null} meilleur={rmMeilleur} crans={crans} nom={rang} onFermer={() => ouvrir(null)} onChoisir={serie.valideeLe === null ? (reps, ch) => { changer({ reps, charge: ch }); ouvrir(null) } : undefined} />}
      {panneau === 'serie' && serie && <FeuilleSerie e={e} serie={serie} nom={rang} onFermer={() => ouvrir(null)} onAnnuler={() => { void agir((x) => annulerSerie(x, e.uid, serie.uid)); ouvrir(null) }} onChange={changer} />}
      {panneau === 'exercice' && <FeuilleExercice e={e} propre={!!info?.consignes} onFermer={() => ouvrir(null)} onFiche={() => void nav(info?.consignes ? `/exercices/${e.exerciceId}` : `/machines/${e.machineId}`)} />}
      {panneau === 'reglages' && machine && <FeuilleReglages machine={machine} onFermer={() => ouvrir(null)} />}
      {panneau === 'remplacement' && info && <FeuilleRemplacement s={s} e={e} info={info} onFermer={() => ouvrir(null)} />}
      {panneau === 'disques' && machine && c && <FeuilleDisques machine={machine} cible={c.exact} onFermer={() => ouvrir(null)} />}
    </>
  )
}
