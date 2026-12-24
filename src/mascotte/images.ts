import { garderPortraits, portraitsAJour } from '../db/mascotte.ts'
import type { Portrait } from '../db/types.ts'
import type { Habits, Perso } from './garderobe.ts'
import { HUMEURS, type Humeur } from './poses.ts'
import type { Prise } from './photo.ts'

type Photo = Portrait['humeur']
/** La tête d'abord : c'est l'avatar, présent partout. Puis ce que montrent l'accueil et les fiches. */
const ORDRE: Photo[] = ['tete', ...new Set<Photo>(['calme', 'content', ...(Object.keys(HUMEURS) as Humeur[]), 'pied'])]
const cadrage = (p: Photo): Omit<Prise, 'look'> =>
  p === 'tete' ? { plan: 'tete', visage: 'content', l: 192, h: 192 }
    : p === 'pied' ? { plan: 'pied', pose: 'hanches', visage: 'content', l: 340, h: 540 }
      : { pose: HUMEURS[p][0], visage: HUMEURS[p][1], plan: 'buste', l: 400, h: 440 }

let encours: { cle: string; fini: Promise<void> } | null = null

/** Photographie la mascotte dans sa tenue, une image par humeur, et les garde au fur et à mesure. La 3D n'est chargée que pour ça. */
export function refaireImages(cle: string, perso: Perso, habits: Habits): Promise<void> {
  if (encours?.cle === cle) return encours.fini
  const avant = encours?.fini.catch(() => undefined)
  const moi: { cle: string; fini: Promise<void> } = { cle, fini: Promise.resolve() }
  encours = moi
  moi.fini = (async () => {
    await avant
    const faites = await portraitsAJour(perso, cle), reste = ORDRE.filter((p) => !faites.has(p))
    if (!reste.length) return
    const { Studio } = await import('./photo.ts')
    const s = new Studio(true)
    try {
      for (const humeur of reste) {
        // Une autre tenue vient d'être demandée : inutile de finir celle-ci.
        if (encours !== moi) return
        const k = await s.prendre({ look: { perso, habits, fond: '' }, ...cadrage(humeur) })
        const image = await new Promise<Blob | null>((ok) => k.toBlob(ok, 'image/webp', 0.86))
        if (image) await garderPortraits([{ id: `${perso}-${humeur}`, perso, cle, humeur, image }])
        // Laisse la page respirer entre deux photos.
        await new Promise((ok) => setTimeout(ok, 16))
      }
    } finally { s.fermer() }
  })()
  void moi.fini.catch(() => undefined).then(() => { if (encours === moi) encours = null })
  return moi.fini
}
