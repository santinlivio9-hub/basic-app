import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useDonnees } from '../db/donnees.tsx'
import type { Perso } from '../mascotte/garderobe.ts'
import { imageDefaut } from '../mascotte/Portrait.tsx'
import type { Humeur } from '../mascotte/poses.ts'
import { VignetteMachine } from './Vignette.tsx'

/** La machine d'un exercice, au début d'une ligne. */
export function VignetteExercice({ id }: { id: string }) {
  const d = useDonnees()
  const e = d.exercice(id), m = e && d.machine(e.machineId)
  return m ? <VignetteMachine machine={m} muscles={e.muscles} className="-ml-1.5 h-14 w-16" /> : null
}

/** Une séance ou une routine : la première machine qui a son image, sinon la première tout court. */
export function VignetteSeance({ exercices }: { exercices: string[] }) {
  const d = useDonnees()
  const machine = (id: string) => d.machine(d.exercice(id)?.machineId ?? '')
  const id = exercices.find((x) => machine(x)?.modele3d) ?? exercices.find(machine)
  return id ? <VignetteExercice id={id} /> : null
}

/** Grande carte : un titre, une phrase, et l'image de ce dont elle parle, qui sort par le bas. Sans `vers`, elle montre seulement. */
export function CarteImage({ vers, titre, detail, image, vedette, large, className = '' }: { vers?: string; titre: ReactNode; detail: ReactNode; image: ReactNode; vedette?: boolean; /** Image sur toute la largeur, sous le texte. */ large?: boolean; className?: string }) {
  const c = `${vedette ? 'heros' : 'carte'} relative block overflow-hidden ${large ? '' : 'min-h-[158px]'} ${className}`
  const dedans = (
    <>
      <span className={`relative z-10 block ${large ? '' : 'w-[54%]'}`}>
        <span className="block text-[27px] leading-none font-extrabold tracking-tight wrap-break-word">{titre}</span>
        <span className={`mt-2 block leading-snug ${vedette ? '' : 'text-encre-2'}`}>{detail}</span>
      </span>
      {image}
    </>
  )
  return vers ? <Link to={vers} className={`${c} appuyable`}>{dedans}</Link> : <div className={c}>{dedans}</div>
}

/** Un personnage dans un coin de `CarteImage`, coupé par le bas de la carte. */
export const Debout = ({ perso, humeur }: { perso: Perso; humeur: Humeur }) => <img src={imageDefaut(perso, humeur)} alt="" width={400} height={440} draggable={false} className="absolute -right-1 -bottom-9 h-[190px] w-auto" />

const RANGEE = ['tirage-vertical', 'presse-cuisses', 'pupitre', 'smith', 'developpe-couche-machine', 'hack-squat', 'tirage-horizontal']
/** Des machines côte à côte, la dernière coupée par le bord : on devine qu'il y en a d'autres. */
export const RangeeMachines = () => <span aria-hidden="true" className="-mx-4 -mb-[30px] mt-2 flex">{RANGEE.map((id) => <img key={id} src={`${import.meta.env.BASE_URL}vignettes/${id}.webp`} alt="" width={640} height={512} loading="lazy" className="-mr-[18px] h-auto w-[108px] shrink-0" />)}</span>

/** Le Coach, présenté par Rato. */
export const CarteCoach = ({ vers, detail = 'Un programme sur mesure, les charges montent seules', vedette }: { vers?: string; detail?: string; vedette?: boolean }) => <CarteImage vers={vers} vedette={vedette} titre="Coach" detail={detail} image={<Debout perso="rato" humeur="fort" />} />
export const CarteMachines = ({ vers }: { vers?: string }) => <CarteImage vers={vers} large titre={`${useDonnees().machines.length} machines`} detail="Mouvement en 3D, réglages, charges" image={<RangeeMachines />} />

const Rond = ({ quoi, className = '' }: { quoi: string; className?: string }) => <span className={`block shrink-0 overflow-hidden rounded-full bg-surface-3 ${className}`}><img src={`${import.meta.env.BASE_URL}mascottes/images/${quoi}.webp`} alt="" className="size-full object-cover object-top" /></span>
/** Rato entre deux potes : l'image des amis. `bord` : la couleur de ce qui est derrière. */
export const TroisTetes = ({ bord = 'border-surface' }: { bord?: string }) => <span aria-hidden="true" className="flex shrink-0 items-center justify-center"><Rond quoi="livio-content" className={`size-[62px] border-4 ${bord}`} /><Rond quoi="rato-tete" className={`z-10 -mx-3 size-[76px] border-4 ${bord}`} /><Rond quoi="livio-fete" className={`size-[62px] border-4 ${bord}`} /></span>
