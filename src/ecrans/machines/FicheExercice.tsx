import { useLiveQuery } from 'dexie-react-hooks'
import { Navigate, useParams } from 'react-router'
import { effortsDe } from '../../catalogue/chefs.ts'
import { passages } from '../../db/actions.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { dateLongue } from '../../domaine/dates.ts'
import { minutesSecondes } from '../../domaine/chrono.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { e1rmAffichable } from '../../domaine/force.ts'
import { estTravail, type Serie } from '../../domaine/types.ts'
import { EnTete, Ligne, PageSecondaire, Section } from '../../ui/base.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'
import { ExplicationRM, TableauCharges } from '../records/TableauCharges.tsx'
import { CarteMuscles, Conseils } from './Fiche.tsx'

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
      <h1 className="grand-titre mt-1">{e.nomFr}</h1>
      <p className="mt-1.5 mb-4 text-encre-2">{e.nomEn}</p>
      {e.mesure === 'charge' && lourde && m?.sens !== 'assistance' && (
        <dl className="grid grid-cols-2 gap-3">
          <div className="carte"><dt className="text-[15px] font-semibold text-or">Meilleure charge</dt><dd className="chiffres text-[38px] leading-tight">{lourde.charge!.etiquette}<span className="text-[17px] font-medium tracking-normal text-encre-2"> kg × {lourde.reps}</span></dd></div>
          <div className="carte"><dt className="text-[15px] font-semibold text-or">1RM estimé</dt><dd className="chiffres text-[38px] leading-tight">{rm ? nombreFr(rm, 0) : '–'}<span className="text-[17px] font-medium tracking-normal text-encre-2"> kg</span></dd></div>
        </dl>
      )}
      <CarteMuscles efforts={effortsDe(e.muscles, e.id)} />
      {m && <div className="groupe mt-3"><Ligne vers={`/machines/${m.id}`} debut={<VignetteMachine machine={m} className="h-14 w-16" />} titre={m.nomFr} detail="Réglages, charges et mouvement" /></div>}
      <Conseils consignes={e.consignes ?? m?.consignes ?? []} erreurs={e.erreurs ?? m?.erreurs ?? []} />
      {rm > 0 && m && m.sens !== 'assistance' && m.charges.mode !== 'corps' && (
        <Section titre="Charges conseillées" ton="or">
          <div data-univers="records"><TableauCharges rm={rm} crans={d.crans(m.id)} /></div>
          <ExplicationRM />
        </Section>
      )}
      <Section titre="Historique" droite={h.length ? `${h.length} ${h.length > 1 ? 'séances' : 'séance'}` : undefined}>
        {h.length ? (
          <div className="groupe">
            {h.map(({ seance, series: s }) => (
              <Ligne key={seance.id} vers={`/progres/${seance.id}`} titre={<span className="block first-letter:uppercase">{dateLongue(seance.debut)}</span>} detail={<span className="tab">{s.filter((x) => x.type !== 'echauffement').map(texteSerie).join(', ') || 'Échauffement seul'}</span>} />
            ))}
          </div>
        ) : <p className="px-1 text-encre-2">Jamais fait. Tes séries sur cet exercice s’afficheront ici, séance par séance.</p>}
      </Section>
    </PageSecondaire>
  )
}
