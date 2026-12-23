import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { db } from '../db/base.ts'
import { useDonnees } from '../db/donnees.tsx'
import { LOOK_DEFAUT, RAYONS, type Habits, type Perso, type Rayon } from './garderobe.ts'
import type { Humeur } from './poses.ts'
import type { Plan } from './studio.ts'

/** Le numéro change quand les mascottes sont resculptées : les images gardées sont alors refaites. */
export const cleTenue = (perso: Perso, h: Habits) => ['2', perso, ...(Object.keys(RAYONS) as Rayon[]).map((r) => h[r])].join('/')
export const imageDefaut = (perso: Perso, humeur: Photo) => `${import.meta.env.BASE_URL}mascottes/images/${perso}-${humeur}.webp`

type Photo = Humeur | 'tete' | 'pied'

let images: { cle: string; urls: Map<string, string> } = { cle: '', urls: new Map() }

/** Refait les images quand la tenue a changé, une fois l'écran au calme. Jamais au démarrage de l'appli, ni pendant une séance. */
export function EntretienPortraits() {
  const { pathname } = useLocation()
  const { perso, habits } = useDonnees().mascotte
  const h = habits[perso]
  const cle = cleTenue(perso, h)
  const occupe = pathname.startsWith('/mascotte') || pathname === '/seance'
  useEffect(() => {
    if (occupe || cle === cleTenue(perso, LOOK_DEFAUT[perso].habits)) return
    const t = setTimeout(() => void (async () => {
      if ((await db.portraits.where('perso').equals(perso).first())?.cle === cle) return
      // Sans 3D, les images d'origine restent : rien à signaler.
      try { await (await import('./images.ts')).refaireImages(cle, perso, h) } catch { /* nouvel essai au prochain écran */ }
    })(), 1500)
    return () => clearTimeout(t)
  }, [cle, occupe, perso, h, pathname])
  return null
}

/** Adresses des images de la tenue du moment. Celles d'origine servent tant que les nouvelles ne sont pas faites. */
function useImages(): (h: Photo) => string {
  const { perso, habits } = useDonnees().mascotte
  const cle = cleTenue(perso, habits[perso])
  const defaut = cle === cleTenue(perso, LOOK_DEFAUT[perso].habits)
  const l = useLiveQuery(async () => (defaut ? [] : db.portraits.where('perso').equals(perso).toArray()), [defaut, perso])
  const bonnes = l?.length && l[0]!.cle === cle ? l : null
  if (bonnes && images.cle !== cle) {
    const vieilles = [...images.urls.values()]
    setTimeout(() => vieilles.forEach((u) => URL.revokeObjectURL(u)), 2000)
    images = { cle, urls: new Map(bonnes.map((p) => [p.humeur, URL.createObjectURL(p.image)])) }
  }
  return (h) => (!defaut && images.cle === cle && images.urls.get(h)) || imageDefaut(perso, h)
}

/** La mascotte en image : légère, jamais de 3D. Elle respire, et rebondit quand son humeur change. */
export function Portrait({ humeur, className = '' }: { humeur: Humeur; className?: string }) {
  const src = useImages()(humeur)
  // Prépare l'image suivante pour éviter un blanc.
  useEffect(() => { new Image().src = src }, [src])
  return <img key={src} src={src} alt="" width={400} height={440} draggable={false} className={`vivant ${className}`} />
}

/** Sa tête dans une pastille : c'est l'image du profil. */
export function Tete({ className = '' }: { className?: string }) {
  return <img src={useImages()('tete')} alt="" width={192} height={192} draggable={false} className={className} />
}

/** Ce qu'on voit pendant que la 3D se prépare, ou à sa place : la même mascotte, au même endroit et à la même taille. */
export function Attente({ plan, zoom = 1 }: { plan: Plan; zoom?: number }) {
  const photo = useImages()(plan === 'tete' ? 'tete' : plan === 'pied' ? 'pied' : 'calme')
  if (plan === 'jambes' || plan === 'chaussures' || plan === 'haut') return null
  return (
    <span aria-hidden="true" className="grid size-full place-items-center overflow-hidden [container-type:size]">
      <img src={photo} alt="" draggable={false} className={`max-w-none ${plan === 'pied' ? '[mask-image:linear-gradient(90deg,transparent,#000_14%,#000_80%,transparent)]' : ''}`} style={{ height: `calc(min(100cqh, 100cqw / 0.62) / ${zoom})` }} />
    </span>
  )
}
