import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { nombreFr } from '../../domaine/crans.ts'
import { dateCourte, dateLongue } from '../../domaine/dates.ts'
import { palmares, texteRecord } from '../../domaine/records.ts'
import { Portrait } from '../../mascotte/Portrait.tsx'
import { EnTete, Ligne, PageSecondaire, Segments, Vide } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'

/** Records de toutes les séances. Nul tant que la base n'a pas répondu. */
export function usePalmares() {
  const d = useDonnees()
  const seances = useLiveQuery(() => db.seances.where('etat').equals('terminee').toArray())
  return useMemo(() => (seances ? palmares(seances, (_, m) => d.machine(m)?.sens ?? 'charge') : null), [seances, d])
}

const kg = (n: number) => nombreFr(n, 0)

export default function Records() {
  const d = useDonnees()
  const p = usePalmares()
  const [vue, voir] = useState<'exercices' | 'dates'>('exercices')
  if (!p) return null
  const nom = (id: string) => d.exercice(id)?.nomFr ?? 'Exercice supprimé'
  const dernier = p.records[0]
  const meilleurs = p.meilleurs.toSorted((a, b) => nom(a.exerciceId).localeCompare(nom(b.exerciceId), 'fr'))
  return (
    <PageSecondaire>
      <EnTete titre="Records" retour="/progres" />
      {!p.meilleurs.length ? <Vide titre="Aucun record encore" image={d.mascotte.visible && <Portrait humeur="pense" className="w-full" />}>Une première séance pose tes repères. Dès la suivante, plus lourd ou plus de répétitions à la même charge compte comme un record.</Vide> : (
        <>
          <section className="heros mb-4">
            <p className="flex items-center gap-1.5 font-semibold"><Icone nom="record" taille={20} fill="currentColor" />{dernier ? `Dernier record, ${dateCourte(dernier.date)}` : 'Tes repères sont posés'}</p>
            <h2 className="mt-1 text-[28px]">{dernier ? nom(dernier.exerciceId) : `${p.meilleurs.length} ${p.meilleurs.length > 1 ? 'exercices suivis' : 'exercice suivi'}`}</h2>
            <p className="mt-1.5">{dernier ? texteRecord(dernier.record) : 'Refais un de ces exercices : la moindre répétition de plus sera un record.'}</p>
          </section>
          <Segments nom="Affichage" valeur={vue} options={[{ v: 'exercices', nom: 'Par exercice' }, { v: 'dates', nom: 'Par date' }]} onChange={voir} />
          <div className="groupe mt-4">
            {vue === 'exercices'
              ? meilleurs.map((m) => {
                const e = d.exercice(m.exerciceId)
                const machine = e && d.machine(e.machineId)
                return (
                  <Ligne
                    key={m.exerciceId} vers={`/exercices/${m.exerciceId}`} titre={nom(m.exerciceId)}
                    debut={machine && <VignetteMachine machine={machine} muscles={e.muscles} className="-ml-1.5 h-14 w-16" />}
                    detail={m.rm ? `1RM estimé ${kg(m.rm)} kg` : dateCourte(m.lourdeLe)}
                    droite={<span className="tab shrink-0 text-right leading-tight"><b className="chiffres text-[22px] text-or">{m.lourde.charge!.etiquette}</b><span className="block text-[15px] text-encre-2">kg × {m.lourde.reps}</span></span>}
                  />
                )
              })
              : p.records.map((r, i) => (
                <Ligne key={i} vers={`/progres/${r.seanceId}`} titre={nom(r.exerciceId)} debut={<Icone nom="record" taille={22} fill="currentColor" className="shrink-0 text-or" />} detail={<><span className="block">{texteRecord(r.record)}</span><span className="block first-letter:uppercase">{dateLongue(r.date)}</span></>} />
              ))}
            {vue === 'dates' && !p.records.length && <p className="p-4 text-encre-2">Rien de battu pour l’instant.</p>}
          </div>
        </>
      )}
    </PageSecondaire>
  )
}
