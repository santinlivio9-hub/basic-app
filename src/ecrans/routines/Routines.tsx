import { useNavigate } from 'react-router'
import type { Routine } from '../../db/types.ts'
import { Avatar } from '../../mascotte/Avatar.tsx'
import { BandeMachines } from '../../ui/BandeMachines.tsx'
import { Bouton, BoutonIcone, Ligne, Section, Titre } from '../../ui/base.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { CarteCoach, CarteMachines } from '../../ui/Images.tsx'
import { texteOu } from '../../db/coach.ts'
import { Compteur } from '../boutique/Verrou.tsx'
import { compter, nbSeries, useDemarrage, type Demarrage } from '../seance/demarrage.ts'

function Carte({ r, x }: { r: Routine; x: Demarrage }) {
  const nav = useNavigate()
  const suivante = !x.encours && r.id === x.prochaine?.id
  return (
    <li className={suivante ? 'heros' : 'carte'}>
      <button type="button" aria-label={`Ouvrir ${r.nom}`} onClick={() => void nav(`/routines/${r.id}`)} className="block w-full text-left active:opacity-80">
        <span className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-[24px] leading-tight font-extrabold">{r.nom}</span>
          {suivante && <span className="shrink-0 rounded-[9px] bg-sur-accent px-2.5 py-1 text-[#fff6ee] text-[13px] font-semibold">Prochaine</span>}
        </span>
        <span className={`mt-0.5 block text-[15px] ${suivante ? '' : 'text-encre-2'}`}>{compter(r.exercices.length, 'exercice')}, {compter(nbSeries(r), 'série')}, {x.derniereFois(r)}</span>
        {r.de && <span className={`mt-0.5 block text-[15px] font-semibold ${suivante ? '' : 'text-accent-texte'}`}>Envoyée par {r.de}</span>}
        {r.exercices.length > 0 && <span className="mt-3 block"><BandeMachines exercices={r.exercices.map((e) => e.exerciceId)} /></span>}
      </button>
      {!x.encours && r.exercices.length > 0 && <Bouton variante={suivante ? 'heros' : 'second'} icone="lecture" className="mt-3.5 mb-1 min-h-[52px] w-full" aria-label={`Démarrer ${r.nom}`} onClick={() => x.lancer(r)}>Démarrer</Bouton>}
    </li>
  )
}

export function Routines() {
  const nav = useNavigate()
  const x = useDemarrage(useMaintenant(true, 60_000))
  if (!x) return null
  const groupes = [...x.dossiers, null].map((dos) => ({ dos, l: x.routines.filter((r) => r.dossierId === (dos?.id ?? null)) })).filter((g) => g.l.length)
  return (
    <>
      <Titre actions={<>{x.routines.length > 1 && <BoutonIcone icone="reglage" nom="Organiser les routines" onClick={() => void nav('/routines/organiser')} />}<BoutonIcone icone="plus" nom="Nouvelle routine" onClick={() => void nav('/routines/nouvelle')} /><Avatar /></>}>Routines</Titre>
      {groupes.map(({ dos, l }, i) => (
        <Section key={dos?.id ?? 'libres'} titre={dos?.nom ?? (x.dossiers.length ? 'Sans dossier' : undefined)} className={i ? '' : 'mt-0!'}>
          <ul className="grid gap-3">{l.map((r) => <Carte key={r.id} r={r} x={x} />)}</ul>
        </Section>
      ))}
      <div className={`grid gap-3 ${groupes.length ? 'mt-4' : ''}`}>
        {/* Une seule carte vedette par écran : la prochaine routine passe devant. */}
        <CarteCoach vers="/coach" vedette={!groupes.length} detail={x.coach ? texteOu(x.coach) : undefined} />
        <CarteMachines vers="/machines" />
      </div>
      <Section titre={groupes.length ? 'Ajouter une routine' : undefined}>
        <div className="groupe">
          <Ligne vers="/modeles" titre="Programmes tout prêts" />
          <Ligne vers="/routines/nouvelle" titre="Créer ma routine" detail={groupes.length ? undefined : 'Tes machines, dans ton ordre'} />
          <Ligne vers="/partage" titre="Ajouter la routine d’un ami" />
        </div>
        <Compteur quoi="routines" nombre={x.routines.filter((r) => !r.de).length} />
      </Section>
    </>
  )
}
