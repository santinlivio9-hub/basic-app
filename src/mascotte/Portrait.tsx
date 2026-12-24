import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { db } from '../db/base.ts'
import { useDonnees } from '../db/donnees.tsx'
import type { Portrait as PortraitGarde } from '../db/types.ts'
import { LOOK_DEFAUT, RAYONS, type Habits, type Perso, type Rayon } from './garderobe.ts'
import type { Humeur } from './poses.ts'
import type { Plan } from './studio.ts'

/** Le numéro change quand les mascottes sont resculptées : les images gardées sont alors refaites. */
export const cleTenue = (perso: Perso, h: Habits) => ['2', perso, ...(Object.keys(RAYONS) as Rayon[]).map((r) => h[r])].join('/')
export const imageDefaut = (perso: Perso, humeur: Photo) => `${import.meta.env.BASE_URL}mascottes/images/${perso}-${humeur}.webp`

type Photo = Humeur | 'tete' | 'pied'

/** Une adresse par image gardée ; l'ancienne est libérée une fois la nouvelle à l'écran. */
const urls = new Map<string, { cle: string; url: string }>()
function adresse(p: PortraitGarde): string {
  const a = urls.get(p.id)
  if (a?.cle === p.cle) return a.url
  if (a) setTimeout(() => URL.revokeObjectURL(a.url), 2000)
  const url = URL.createObjectURL(p.image)
  urls.set(p.id, { cle: p.cle, url })
  return url
}

/** Refait les images quand la tenue a changé, une fois l'écran au calme. Jamais au démarrage de l'appli, ni pendant une séance. */
export function EntretienPortraits() {
  const { pathname } = useLocation()
  const { perso, habits } = useDonnees().mascotte
  const h = habits[perso]
  const cle = cleTenue(perso, h)
  const occupe = pathname.startsWith('/mascotte') || pathname === '/seance'
  // En sortant de la garde-robe, la 3D est encore prête : les photos peuvent suivre aussitôt.
  const chaude = useRef(false)
  useEffect(() => {
    if (pathname.startsWith('/mascotte')) chaude.current = true
    if (occupe || cle === cleTenue(perso, LOOK_DEFAUT[perso].habits)) return
    const t = setTimeout(() => void (async () => {
      chaude.current = false
      // Sans 3D, les images d'origine restent : rien à signaler.
      try { await (await import('./images.ts')).refaireImages(cle, perso, h) } catch { /* nouvel essai au prochain écran */ }
    })(), chaude.current ? 350 : 1500)
    return () => clearTimeout(t)
  }, [cle, occupe, perso, h, pathname])
  return null
}

/** Adresses des images de la tenue du moment. Tant qu'une nouvelle n'est pas faite, la précédente reste ; sinon, celle d'origine. */
function useImages(): (h: Photo) => string {
  const { perso, habits } = useDonnees().mascotte
  const defaut = cleTenue(perso, habits[perso]) === cleTenue(perso, LOOK_DEFAUT[perso].habits)
  const l = useLiveQuery(async () => (defaut ? [] : db.portraits.where('perso').equals(perso).toArray()), [defaut, perso])
  return (h) => {
    if (defaut) return imageDefaut(perso, h)
    const p = l?.find((x) => x.perso === perso && x.humeur === h)
    return p ? adresse(p) : (l ? undefined : urls.get(`${perso}-${h}`)?.url) ?? imageDefaut(perso, h)
  }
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
