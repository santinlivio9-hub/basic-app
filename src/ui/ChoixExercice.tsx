import { useDeferredValue, useMemo, useState } from 'react'
import { GROUPES } from '../catalogue/muscles.ts'
import { useDonnees } from '../db/donnees.tsx'
import { chercherExercices } from '../db/recherche.ts'
import { Bouton, Coche, Feuille, Puce, Recherche } from './base.tsx'
import { VignetteMachine } from './Vignette.tsx'

/** Feuille de choix d'un ou plusieurs exercices. */
export function ChoixExercice({ ouvert, onFermer, onChoisir }: { ouvert: boolean; onFermer: () => void; onChoisir: (ids: string[]) => void }) {
  const d = useDonnees()
  const [q, setQ] = useState('')
  const [groupe, setGroupe] = useState<string | null>(null)
  const [choix, setChoix] = useState<string[]>([])
  const requete = useDeferredValue(q)
  const res = useMemo(() => (ouvert ? chercherExercices(d, requete, groupe) : []), [ouvert, d, requete, groupe])
  const fermer = () => { setQ(''); setGroupe(null); setChoix([]); onFermer() }
  return (
    <Feuille
      ouvert={ouvert}
      titre="Ajouter des exercices"
      onFermer={fermer}
      pied={<Bouton variante="principal" className="w-full" disabled={!choix.length} onClick={() => { onChoisir(choix); fermer() }}>{choix.length > 1 ? `Ajouter ${choix.length} exercices` : 'Ajouter'}</Bouton>}
    >
      <div className="sticky top-0 z-10 -mx-4 bg-feuille px-4 pb-3">
        <Recherche nom="Rechercher un exercice" placeholder="Développé, chest press…" valeur={q} onChange={setQ} />
        <div className="defile -mx-4 mt-2 flex gap-2 px-4">
          {GROUPES.map((g) => <Puce key={g.id} actif={groupe === g.id} onClick={() => setGroupe(groupe === g.id ? null : g.id)}>{g.nom}</Puce>)}
        </div>
      </div>
      <div className="min-h-[56dvh]">
      <ul className="groupe">
        {res.map((e) => {
          const pris = choix.includes(e.id)
          const m = d.machine(e.machineId)
          return (
            <li key={e.id} className="[content-visibility:auto] [contain-intrinsic-size:auto_76px]">
              <button type="button" aria-pressed={pris} onClick={() => setChoix(pris ? choix.filter((x) => x !== e.id) : [...choix, e.id])} className="flex min-h-[76px] w-full items-center gap-3 py-2 pr-4 pl-2 text-left active:bg-surface-2">
                {m && <VignetteMachine machine={m} muscles={e.muscles} className="h-[60px] w-[72px]" />}
                <span className="min-w-0 flex-1">
                  <span className="block leading-snug font-semibold">{e.nomFr}</span>
                  <span className="block text-[15px] leading-snug text-encre-2">{m?.nomFr}{d.club.machines.length && !d.faisable(e) ? ', pas dans ton club' : ''}</span>
                </span>
                <Coche actif={pris} />
              </button>
            </li>
          )
        })}
      </ul>
      {!res.length && <p className="px-1 py-8 text-encre-2">Aucun exercice trouvé. Essaie un mot plus court, ou ajoute la machine depuis Routines, « Toutes les machines ».</p>}
      </div>
    </Feuille>
  )
}
