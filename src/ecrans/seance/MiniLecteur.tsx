import { Link } from 'react-router'
import { useDonnees } from '../../db/donnees.tsx'
import { minutesSecondes } from '../../domaine/chrono.ts'
import { nbValidees } from '../../domaine/seance.ts'
import type { Seance } from '../../domaine/types.ts'
import { Icone } from '../../ui/icones.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'
import { depuis, useRepos } from './Repos.tsx'

/** Au-dessus des onglets tant qu'une séance est en cours : où j'en suis, le repos, et un appui pour y revenir. */
export function MiniLecteur({ s }: { s: Seance }) {
  const d = useDonnees()
  const { reste, fini } = useRepos(s.chrono, d.prefs.son)
  const e = s.exercices.find((x) => x.uid === s.exerciceActif) ?? s.exercices[0]
  const info = e && d.exercice(e.exerciceId)
  const m = e && d.machine(e.machineId)
  const faites = s.exercices.reduce((n, x) => n + nbValidees(x), 0)
  const total = s.exercices.reduce((n, x) => n + x.series.length, 0)
  return (
    <Link to="/seance" data-univers="muscu" aria-label={`Reprendre la séance ${s.nom}`} className="relative overflow-hidden mb-2 flex min-h-16 animate-[monte_240ms_var(--ease-net)] items-center gap-3 verre rounded-[26px] py-2 pr-4 pl-2 appuyable">
      {m ? <VignetteMachine machine={m} muscles={info?.muscles} className="size-12 rounded-m bg-surface-3" /> : <span className="grid size-12 place-items-center rounded-m bg-surface-3"><Icone nom="seance" /></span>}
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate font-semibold">{info?.nomFr ?? s.nom}</span>
        <span className="tab block truncate text-[15px] text-encre-2">{total ? `${faites} sur ${total} séries` : 'Aucun exercice'}</span>
      </span>
      {s.chrono ? (
        <span className="text-right leading-tight">
          <span className="block text-[13px] text-encre-2">{fini ? 'Repos fini' : 'Repos'}</span>
          <span role="timer" className={`chiffres text-xl ${fini ? 'text-vert' : 'text-bleu'}`}>{fini ? depuis(-reste) : minutesSecondes(reste)}</span>
        </span>
      ) : <Icone nom="haut" className="shrink-0 text-accent-texte" strokeWidth={2.4} />}
      {s.chrono && !fini && <span data-univers="repos" className="absolute inset-x-0 bottom-0 h-1 origin-left plein transition-transform duration-250 ease-linear" style={{ transform: `scaleX(${Math.min(1, reste / s.chrono.dureeS)})` }} />}
    </Link>
  )
}
