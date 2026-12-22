import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { chargeAVide } from '../../catalogue/charges.ts'
import { agir, ajouterExercices, conseiller, passages, seanceEnCours } from '../../db/actions.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { dureeLisible, minutesSecondes } from '../../domaine/chrono.ts'
import { chargeSaisie, cranPrecedent, cranSuivant, memeCharge, nombreFr } from '../../domaine/crans.ts'
import { calculerDisques } from '../../domaine/disques.ts'
import { ajouterSerie, annulerSerie, modifierSerie, nbValidees, prochaineSerie, seriePrecedente, validerSerie } from '../../domaine/seance.ts'
import type { ExerciceSeance, Seance, Serie } from '../../domaine/types.ts'
import { Bouton, BoutonIcone, Vide } from '../../ui/base.tsx'
import { ChoixExercice } from '../../ui/ChoixExercice.tsx'
import { useEcranAllume, useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { Clavier } from './Clavier.tsx'
import { FeuilleDisques, FeuilleExercice, FeuilleFin, FeuillePlan, FeuilleReglages, FeuilleRemplacement, FeuilleSerie } from './Feuilles.tsx'
import { Reglette } from './Reglette.tsx'
import { Repos } from './Repos.tsx'

type Panneau = 'plan' | 'ajout' | 'exercice' | 'serie' | 'remplacement' | 'disques' | 'reglages' | 'fin' | 'charge' | 'reps' | 'duree' | 'distance' | null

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
  const t = useMaintenant(true, 15_000)
  return (
    <header className="flex items-center gap-1 pr-2 pl-2">
      <Link to="/" aria-label="Réduire la séance" className="grid size-12 shrink-0 place-items-center rounded-m active:bg-surface"><Icone nom="bas" /></Link>
      <div className="min-w-0 flex-1 leading-tight">
        <h1 className="truncate text-base">{s.nom}</h1>
        <p className="tab text-sm text-encre-2">{dureeLisible(t - s.debut)}</p>
      </div>
      <BoutonIcone icone="liste" nom="Plan de la séance" onClick={() => ouvrir('plan')} />
      <Bouton variante="discret" className="px-3" onClick={() => ouvrir('fin')}>Terminer</Bouton>
    </header>
  )
}

/** Un segment par exercice : où j'en suis, et un appui pour changer. */
function Rail({ s, actif }: { s: Seance; actif: string }) {
  const d = useDonnees()
  return (
    <nav aria-label="Exercices" className="flex gap-1 px-5">
      {s.exercices.map((e, i) => {
        const part = e.series.length ? nbValidees(e) / e.series.length : 0
        const courant = e.uid === actif
        return (
          <button key={e.uid} type="button" aria-current={courant ? 'step' : undefined} aria-label={`${i + 1}. ${d.exercice(e.exerciceId)?.nomFr ?? 'Exercice'}, ${nbValidees(e)} séries sur ${e.series.length}`} onClick={() => void agir((x) => ({ ...x, exerciceActif: e.uid }))} className="flex h-12 min-w-0 flex-1 items-center">
            <span className={`block w-full overflow-hidden rounded-full bg-surface-2 ${courant ? 'h-2 outline-2 outline-offset-2 outline-encre' : 'h-1.5'}`}>
              <span className="block h-full bg-accent" style={{ width: `${part * 100}%` }} />
            </span>
          </button>
        )
      })}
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
  const [panneau, ouvrir] = useState<Panneau>(null)
  const e = s.exercices.find((x) => x.uid === s.exerciceActif) ?? s.exercices[0]
  const fermer = () => ouvrir(null)
  return (
    <div className="mx-auto flex h-dvh max-w-[640px] flex-col pt-[env(safe-area-inset-top)]">
      <Entete s={s} ouvrir={ouvrir} />
      {e ? (
        <>
          <Rail s={s} actif={e.uid} />
          <Exercice key={e.uid} s={s} e={e} panneau={panneau} ouvrir={ouvrir} />
        </>
      ) : (
        <div className="flex flex-1 flex-col justify-between px-5 pb-[calc(env(safe-area-inset-bottom)+20px)]">
          <Vide titre="Séance vide">Ajoute ta première machine : les charges de la dernière fois seront déjà remplies.</Vide>
          <Bouton variante="principal" icone="plus" className="min-h-16 w-full text-xl" onClick={() => ouvrir('ajout')}>Ajouter un exercice</Bouton>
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

  const suivante = prochaineSerie(e)
  const serie = e.series.find((x) => x.uid === choisie) ?? suivante ?? e.series.at(-1)
  const mesure = info?.mesure ?? 'charge'
  const conseil = useMemo(
    () => (info && historique && mesure === 'charge' ? conseiller(d, info, e.machineId, e.fourchette, historique.slice(0, 3).map((h) => h.series)) : null),
    [d, info, e.machineId, e.fourchette, historique, mesure],
  )
  const passee = historique?.[0]?.series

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

  const valider = () => {
    if (!serie) return
    void agir((x) => validerSerie(x, e.uid, serie.uid, Date.now()))
    choisir(null)
  }

  const incomplet = !serie || (mesure === 'charge' ? !serie.charge || !serie.reps : !serie.dureeS)
  const c = serie?.charge ?? null
  const montage = aDisques && c ? calculerDisques(c.exact, vide ?? 0, d.club.disques) : null
  const uniteCharge = assistance ? 'kg d’aide' : lest ? 'kg de lest' : info?.facteurVolume === 2 ? 'kg / haltère' : 'kg'

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
        <div className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            {e.supersetId && <p className="flex items-center gap-1.5 text-sm font-semibold text-accent-texte"><Icone nom="lien" taille={16} />Supersérie</p>}
            <h2 className="text-[26px] leading-[1.1]">{info?.nomFr ?? 'Exercice supprimé'}</h2>
            <p className="truncate text-[15px] text-encre-2">{machine && machine.nomFr !== info?.nomFr ? machine.nomFr : info?.nomEn}{e.parCote ? ', par côté' : ''}</p>
          </div>
          <BoutonIcone icone="points" nom="Options de l’exercice" className="-mr-3" onClick={() => ouvrir('exercice')} />
        </div>

        <div className="flex items-center gap-4 border-b border-trait">
          {machine && machine.reglages.length > 0 && (
            <button type="button" onClick={() => ouvrir('reglages')} aria-label="Mes réglages sur cette machine" className="flex min-h-14 min-w-0 flex-1 flex-wrap content-center items-baseline gap-x-4 text-left">
              {machine.reglages.some((r) => reglage?.valeurs[r]) ? (
                machine.reglages.filter((r) => reglage?.valeurs[r]).map((r) => (
                  <span key={r} className="flex items-baseline gap-1.5"><span className="text-encre-2">{r}</span><span className="chiffres text-[32px] leading-none">{reglage!.valeurs[r]}</span></span>
                ))
              ) : (
                <span className="flex items-center gap-2 self-center text-encre-2"><Icone nom="reglage" taille={20} />Noter mes réglages</span>
              )}
            </button>
          )}
          <button type="button" onClick={() => ouvrir('remplacement')} className="ml-auto flex min-h-14 shrink-0 items-center gap-2 font-semibold"><Icone nom="echange" taille={20} />Machine occupée</button>
        </div>

        {e.note && <button type="button" onClick={() => ouvrir('exercice')} className="block min-h-12 w-full border-b border-trait py-2 text-left text-[15px] text-encre-2">{e.note}</button>}

        <table className="tab w-full border-collapse text-[17px]">
          <thead>
            <tr className="text-left text-sm text-encre-2 [&>th]:py-1.5 [&>th]:font-medium">
              <th className="w-[22%] pl-2">Série</th><th className="w-[28%]">Avant</th>
              {mesure === 'charge' ? <><th>{assistance ? 'Aide' : 'kg'}</th><th>Rép.</th></> : <><th>Durée</th><th>{mesure === 'cardio' ? 'km' : ''}</th></>}
              <th className="w-12"><span className="sr-only">État</span></th>
            </tr>
          </thead>
          <tbody>
            {e.series.map((x, i) => {
              const active = x.uid === serie?.uid
              const fait = x.valideeLe !== null
              return (
                <tr key={x.uid} aria-current={active ? 'true' : undefined} onClick={() => choisir(x.uid)} className={`h-12 ${active ? 'bg-surface' : ''}`}>
                  <th scope="row" className={`border-l-4 pl-1.5 text-left font-semibold ${active ? 'border-accent' : 'border-transparent'}`}>
                    <button type="button" className="min-h-12 w-full text-left" aria-label={`Série ${nomType(e.series, i)}${fait ? ', validée' : ''}`}>{nomType(e.series, i)}{x.cote ? (x.cote === 'gauche' ? ' G' : ' D') : ''}</button>
                  </th>
                  <td className="text-encre-2">{resume(seriePrecedente(e.series, i, passee), mesure)}</td>
                  {mesure === 'charge' ? (
                    <><td className="font-semibold">{x.charge?.etiquette ?? '–'}</td><td className="font-semibold">{x.reps ?? '–'}{x.rir != null ? <span className="ml-1 text-sm font-normal text-encre-2">RIR {x.rir}</span> : null}</td></>
                  ) : (
                    <><td className="font-semibold">{x.dureeS ? minutesSecondes(x.dureeS) : '–'}</td><td className="font-semibold">{x.distanceKm ? nombreFr(x.distanceKm, 2) : ''}</td></>
                  )}
                  <td className="p-0 text-center">
                    {active && !fait ? (
                      <button type="button" aria-label="Options de la série" onClick={() => ouvrir('serie')} className="grid size-12 place-items-center"><Icone nom="points" /></button>
                    ) : fait ? (
                      <button type="button" aria-label={active ? 'Options de la série' : 'Série validée'} onClick={() => { choisir(x.uid); if (active) ouvrir('serie') }} className="grid size-12 place-items-center text-accent-texte"><Icone nom="valide" strokeWidth={2.8} className={Date.now() - x.valideeLe! < 600 ? 'animate-[pulse-valide_240ms_var(--ease-net)]' : ''} /></button>
                    ) : null}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <button type="button" onClick={() => void agir((x) => ajouterSerie(x, e.uid))} className="flex min-h-12 items-center gap-2 pr-4 font-semibold text-encre-2"><Icone nom="plus" taille={20} />Ajouter une série</button>
      </div>

      <div className="px-5 pt-2 pb-[calc(env(safe-area-inset-bottom)+8px)]">
        {conseil && serie?.type === 'normale' && serie.valideeLe === null && (
          <div className="mb-1 flex min-h-10 items-center gap-2 text-[15px] leading-snug text-encre-2">
            <p className="flex-1">{conseil.raison}</p>
            {conseil.alternative && !memeCharge(serie.charge, conseil.alternative.charge) && (
              <Bouton className="shrink-0 px-3 text-[15px]" onClick={() => changer({ charge: conseil.alternative!.charge })}>{conseil.alternative.libelle}</Bouton>
            )}
          </div>
        )}
        {serie && mesure === 'charge' && (
          <div className="grid gap-1.5">
            <Reglette
              nom="Charge"
              valeur={c?.etiquette ?? '–'}
              unite={uniteCharge}
              detail={montage && (
                <button type="button" onClick={() => ouvrir('disques')} className="-mt-2 -mb-1 flex min-h-12 items-center gap-1.5 px-3 text-[15px] text-encre-2">
                  <Icone nom="disque" taille={16} />{montage.parCote.length ? `par côté : ${montage.parCote.map((x) => nombreFr(x, 2)).join(' + ')}` : 'aucun disque'}
                </button>
              )}
              onMoins={c && cranPrecedent(crans, c.exact) ? () => changer((a) => ({ charge: (a.charge && cranPrecedent(crans, a.charge.exact)) ?? a.charge })) : null}
              onPlus={cranSuivant(crans, c?.exact ?? -1) ? () => changer((a) => ({ charge: cranSuivant(crans, a.charge?.exact ?? -1) ?? a.charge })) : null}
              onClavier={() => ouvrir('charge')}
            />
            <Reglette nom="Répétitions" valeur={String(serie.reps ?? '–')} unite={e.parCote ? 'rép. / côté' : 'rép.'} onMoins={(serie.reps ?? 0) > 1 ? () => changer((a) => ({ reps: Math.max(1, (a.reps ?? 1) - 1) })) : null} onPlus={() => changer((a) => ({ reps: (a.reps ?? 0) + 1 }))} onClavier={() => ouvrir('reps')} />
          </div>
        )}
        {serie && mesure !== 'charge' && (
          <div className="grid gap-1.5">
            <Reglette nom="Durée" valeur={minutesSecondes(serie.dureeS ?? 0)} unite={mesure === 'cardio' ? 'min' : 's'} onMoins={(serie.dureeS ?? 0) > (mesure === 'cardio' ? 60 : 5) ? () => changer((a) => ({ dureeS: Math.max(5, (a.dureeS ?? 0) - (mesure === 'cardio' ? 60 : 5)) })) : null} onPlus={() => changer((a) => ({ dureeS: (a.dureeS ?? 0) + (mesure === 'cardio' ? 60 : 5) }))} onClavier={() => ouvrir('duree')} />
            {mesure === 'cardio' && <Reglette nom="Distance" valeur={serie.distanceKm ? nombreFr(serie.distanceKm, 2) : '–'} unite="km" onMoins={(serie.distanceKm ?? 0) > 0.05 ? () => changer((a) => ({ distanceKm: Math.max(0, Math.round(((a.distanceKm ?? 0) - 0.1) * 100) / 100) || null })) : null} onPlus={() => changer((a) => ({ distanceKm: Math.round(((a.distanceKm ?? 0) + 0.1) * 100) / 100 }))} onClavier={() => ouvrir('distance')} />}
          </div>
        )}
        {d.prefs.rirVisible && mesure === 'charge' && serie && (
          <div role="group" aria-label="Répétitions en réserve" className="mt-1.5 flex items-center gap-1">
            <span className="w-10 text-sm text-encre-2">RIR</span>
            {[0, 1, 2, 3, 4].map((r) => (
              <button key={r} type="button" aria-pressed={serie.rir === r} onClick={() => changer({ rir: serie.rir === r ? null : r })} className={`chiffres min-h-12 flex-1 rounded-m text-lg ${serie.rir === r ? 'bg-encre text-fond' : 'bg-surface'}`}>{r}{r === 4 ? '+' : ''}</button>
            ))}
          </div>
        )}

        <div className="mt-2">
          {serie && serie.valideeLe === null ? (
            <Bouton variante="principal" className="min-h-16 w-full text-xl" onClick={incomplet ? () => ouvrir(mesure !== 'charge' ? 'duree' : serie.charge ? 'reps' : 'charge') : valider}>
              {!incomplet ? `Valider la série ${nomType(e.series, iSerie)}` : mesure !== 'charge' ? 'Saisir la durée' : serie.charge ? 'Saisir les répétitions' : 'Saisir la charge'}
            </Bouton>
          ) : serie && choisie && suivante ? (
            <Bouton className="min-h-16 w-full text-xl" onClick={() => choisir(null)}>Revenir à la série {nomType(e.series, e.series.indexOf(suivante))}</Bouton>
          ) : exSuivant ? (
            <Bouton variante="principal" className="min-h-16 w-full text-lg" onClick={() => void agir((x) => ({ ...x, exerciceActif: exSuivant.uid }))}>
              <span className="min-w-0 truncate">Suivant : {d.exercice(exSuivant.exerciceId)?.nomFr}</span><Icone nom="suivant" />
            </Bouton>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Bouton className="min-h-16 text-lg" icone="plus" onClick={() => ouvrir('ajout')}>Exercice</Bouton>
              <Bouton variante="principal" className="min-h-16 text-lg" onClick={() => ouvrir('fin')}>Terminer</Bouton>
            </div>
          )}
        </div>
        <Repos chrono={s.chrono} prevuS={e.reposS} son={d.prefs.son} onRegler={() => ouvrir('exercice')} />
      </div>

      {panneau === 'charge' && serie && <Clavier titre="Charge" unite="kg" initial={c?.etiquette ?? '0'} onFermer={() => ouvrir(null)} onValider={(v) => { const n = chargeSaisie(v, crans); if (n) changer({ charge: n }); ouvrir(null) }} />}
      {panneau === 'reps' && serie && <Clavier titre="Répétitions" unite="rép." entier initial={String(serie.reps ?? 0)} onFermer={() => ouvrir(null)} onValider={(v) => { changer({ reps: Math.max(1, Number(v)) }); ouvrir(null) }} />}
      {panneau === 'duree' && serie && <Clavier titre={mesure === 'cardio' ? 'Durée en minutes' : 'Durée en secondes'} unite={mesure === 'cardio' ? 'min' : 's'} initial={String(mesure === 'cardio' ? Math.round((serie.dureeS ?? 0) / 60) : (serie.dureeS ?? 0))} onFermer={() => ouvrir(null)} onValider={(v) => { changer({ dureeS: Math.round(Number(v.replace(',', '.')) * (mesure === 'cardio' ? 60 : 1)) }); ouvrir(null) }} />}
      {panneau === 'distance' && serie && <Clavier titre="Distance" unite="km" initial={nombreFr(serie.distanceKm ?? 0, 2)} onFermer={() => ouvrir(null)} onValider={(v) => { changer({ distanceKm: Number(v.replace(',', '.')) || null }); ouvrir(null) }} />}
      {panneau === 'serie' && serie && <FeuilleSerie e={e} serie={serie} nom={nomType(e.series, iSerie)} onFermer={() => ouvrir(null)} onAnnuler={() => { void agir((x) => annulerSerie(x, e.uid, serie.uid)); ouvrir(null) }} onChange={changer} />}
      {panneau === 'exercice' && <FeuilleExercice e={e} propre={!!info?.consignes} onFermer={() => ouvrir(null)} onFiche={() => void nav(info?.consignes ? `/exercices/${e.exerciceId}` : `/machines/${e.machineId}`)} />}
      {panneau === 'reglages' && machine && <FeuilleReglages machine={machine} onFermer={() => ouvrir(null)} />}
      {panneau === 'remplacement' && info && <FeuilleRemplacement s={s} e={e} info={info} onFermer={() => ouvrir(null)} />}
      {panneau === 'disques' && machine && c && <FeuilleDisques machine={machine} cible={c.exact} onFermer={() => ouvrir(null)} />}
    </>
  )
}
