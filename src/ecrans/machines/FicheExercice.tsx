import { useLiveQuery } from 'dexie-react-hooks'
import { Navigate, useParams } from 'react-router'
import { passages } from '../../db/actions.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { dateLongue } from '../../domaine/dates.ts'
import { minutesSecondes } from '../../domaine/chrono.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { e1rmAffichable } from '../../domaine/force.ts'
import { estTravail, type Serie } from '../../domaine/types.ts'
import { EnTete, Ligne, PageSecondaire, Vide } from '../../ui/base.tsx'
import { CarteCorps, teintesDe } from '../../ui/CarteCorps.tsx'
import { Conseils, Legende } from './Fiche.tsx'

export const texteSerie = (s: Serie): string =>
  s.charge && s.reps ? `${s.charge.etiquette} × ${s.reps}` : `${s.dureeS ? minutesSecondes(s.dureeS) : ''}${s.distanceKm ? ` pour ${nombreFr(s.distanceKm, 2)} km` : ''}`

export default function FicheExercice() {
  const { id = '' } = useParams()
  const d = useDonnees()
  const h = useLiveQuery(() => passages(id), [id])
  const e = d.exercice(id)
  if (!e) return <Navigate to="/machines" replace />
  if (!h) return null
  const m = d.machine(e.machineId)
  const series = h.flatMap((x) => x.series).filter((s) => estTravail(s) && s.charge && s.reps)
  const lourde = series.reduce<Serie | null>((a, s) => (!a || s.charge!.exact > a.charge!.exact || (s.charge!.exact === a.charge!.exact && s.reps! > a.reps!) ? s : a), null)
  const rm = Math.max(0, ...series.map((s) => e1rmAffichable(s.charge!.exact, s.reps!) ?? 0))
  return (
    <PageSecondaire>
      <EnTete titre="" retour="/machines" />
      <h1 className="text-[32px]">{e.nomFr}</h1>
      <p className="mt-1 text-encre-2">{e.nomEn}</p>
      {e.mesure === 'charge' && lourde && m?.sens !== 'assistance' && (
        <dl className="mt-5 grid grid-cols-2 border-y border-trait py-3">
          <div><dt className="text-[15px] text-encre-2">Meilleure charge</dt><dd className="chiffres text-[40px] leading-tight">{lourde.charge!.etiquette}<span className="font-sans text-lg font-normal tracking-normal text-encre-2"> kg × {lourde.reps}</span></dd></div>
          <div><dt className="text-[15px] text-encre-2">1RM estimé</dt><dd className="chiffres text-[40px] leading-tight">{rm ? nombreFr(rm, 0) : '–'}<span className="font-sans text-lg font-normal tracking-normal text-encre-2"> kg</span></dd></div>
        </dl>
      )}
      <section className="mt-6 grid grid-cols-[1fr_1.1fr] gap-4"><CarteCorps teintes={teintesDe(e.muscles)} className="w-full" /><Legende {...e.muscles} /></section>
      {m && <div className="mt-5 border-t border-trait"><Ligne vers={`/machines/${m.id}`} titre={m.nomFr} detail="Réglages et charges" /></div>}
      <Conseils consignes={e.consignes ?? m?.consignes ?? []} erreurs={e.erreurs ?? m?.erreurs ?? []} />
      <h2 className="mt-6 border-b border-trait pb-1.5 text-xl">Historique</h2>
      {h.map(({ seance, series: s }) => (
        <Ligne key={seance.id} vers={`/progres/${seance.id}`} titre={<span className="block first-letter:uppercase">{dateLongue(seance.debut)}</span>} detail={<span className="tab">{s.filter((x) => x.type !== 'echauffement').map(texteSerie).join(', ') || 'Échauffement seul'}</span>} />
      ))}
      {!h.length && <Vide titre="Jamais fait">Tes séries sur cet exercice s’afficheront ici, séance par séance.</Vide>}
    </PageSecondaire>
  )
}
