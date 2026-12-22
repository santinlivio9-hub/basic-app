import { useDeferredValue, useMemo, useState } from 'react'
import { GROUPES } from '../catalogue/muscles.ts'
import { useDonnees } from '../db/donnees.tsx'
import { chercherExercices } from '../db/recherche.ts'
import { Bouton, Feuille, Puce } from './base.tsx'
import { Icone } from './icones.tsx'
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
      <div className="sticky top-0 z-10 -mx-5 bg-surface px-5 pb-2">
        <input type="search" aria-label="Rechercher un exercice" placeholder="Développé, chest press…" value={q} onChange={(e) => setQ(e.target.value)} className="min-h-12 w-full rounded-m border-2 border-trait bg-fond px-3 text-[17px] placeholder:text-encre-2 focus:border-encre focus:outline-none" />
        <div className="defile -mx-5 mt-2 flex gap-2 px-5">
          {GROUPES.map((g) => <Puce key={g.id} actif={groupe === g.id} onClick={() => setGroupe(groupe === g.id ? null : g.id)}>{g.nom}</Puce>)}
        </div>
      </div>
      <ul className="min-h-[52dvh]">
        {res.map((e) => {
          const pris = choix.includes(e.id)
          const m = d.machine(e.machineId)
          return (
            <li key={e.id} className="[content-visibility:auto] [contain-intrinsic-size:auto_72px]">
              <button type="button" aria-pressed={pris} onClick={() => setChoix(pris ? choix.filter((x) => x !== e.id) : [...choix, e.id])} className="flex min-h-[72px] w-full items-center gap-3 border-b border-trait py-2 text-left active:bg-surface-2">
                {m && <VignetteMachine machine={m} muscles={e.muscles} className="size-14 bg-fond" />}
                <span className="min-w-0 flex-1">
                  <span className="block leading-snug font-semibold">{e.nomFr}</span>
                  <span className="block text-[15px] leading-snug text-encre-2">{m?.nomFr}{d.club.machines.length && !d.faisable(e) ? ', pas dans ton club' : ''}</span>
                </span>
                <span className={`grid size-7 place-items-center rounded-full border-2 ${pris ? 'border-accent bg-accent text-sur-accent' : 'border-trait'}`}>{pris && <Icone nom="valide" taille={18} strokeWidth={3} />}</span>
              </button>
            </li>
          )
        })}
        {!res.length && <li className="py-8 text-encre-2">Aucun exercice trouvé. Essaie un mot plus court, ou ajoute la machine dans l’onglet Machines.</li>}
      </ul>
    </Feuille>
  )
}
