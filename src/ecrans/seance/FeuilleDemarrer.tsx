import { useNavigate } from 'react-router'
import { texteOu } from '../../db/coach.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { BandeMachines } from '../../ui/BandeMachines.tsx'
import { Bouton, Feuille, Ligne } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { VignetteSeance } from '../../ui/Images.tsx'
import { compter, type Demarrage } from './demarrage.ts'

/** Ouverte par le bouton central quand aucune séance n'est en cours. */
export function FeuilleDemarrer({ x, onFermer }: { x: Demarrage; onFermer: () => void }) {
  const d = useDonnees()
  const nav = useNavigate()
  const p = x.prochaine?.exercices.length ? x.prochaine : null
  const autres = x.routines.filter((r) => (x.coach || r.id !== p?.id) && r.exercices.length > 0)
  return (
    <Feuille ouvert titre="Démarrer une séance" onFermer={onFermer}>
      {x.coach && (
        <div data-univers="muscu" className="heros mb-4">
          <p className="font-semibold">{texteOu(x.coach)}</p>
          <h3 className="mb-3 text-[26px]">{x.coach.seance.nom}</h3>
          <BandeMachines exercices={x.coach.seance.exercices.map((e) => e.exerciceId)} />
          <Bouton variante="heros" icone="lecture" className="mt-4 mb-1 min-h-14 w-full text-lg" onClick={x.lancerCoach}>Démarrer</Bouton>
        </div>
      )}
      {p && !x.coach && (
        <div data-univers="muscu" className="heros mb-4">
          <p className="font-semibold">Prochaine, {x.derniereFois(p)}</p>
          <h3 className="mb-3 text-[26px]">{p.nom}</h3>
          <BandeMachines exercices={p.exercices.map((e) => e.exerciceId)} />
          <Bouton variante="heros" icone="lecture" className="mt-4 mb-1 min-h-14 w-full text-lg" onClick={() => x.lancer(p)}>Démarrer</Bouton>
        </div>
      )}
      <div className="groupe">
        {autres.map((r) => <Ligne key={r.id} onClick={() => x.lancer(r)} debut={<VignetteSeance exercices={r.exercices.map((e) => e.exerciceId)} />} titre={r.nom} detail={`${compter(r.exercices.length, 'exercice')}, ${x.derniereFois(r)}`} droite={<Icone nom="lecture" taille={22} className="shrink-0 text-accent-texte" />} />)}
        <Ligne onClick={x.libre} titre="Séance libre" detail="J’ajoute les machines au fur et à mesure" droite={<Icone nom="lecture" taille={22} className="shrink-0 text-accent-texte" />} />
        {!x.routines.length && <Ligne onClick={() => { onFermer(); void nav('/modeles') }} titre="Choisir un programme" detail={d.club.machines.length ? 'Adapté aux machines de ton club' : 'Prêt à l’emploi, tout reste modifiable'} />}
      </div>
    </Feuille>
  )
}
