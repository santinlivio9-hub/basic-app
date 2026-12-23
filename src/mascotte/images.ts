import { garderPortraits } from '../db/mascotte.ts'
import type { Portrait } from '../db/types.ts'
import type { Habits, Perso } from './garderobe.ts'
import { HUMEURS, type Humeur } from './poses.ts'

let encours: { cle: string; fini: Promise<void> } | null = null

/** Photographie la mascotte dans sa tenue, une image par humeur, et les garde. La 3D n'est chargée que pour ça. */
export function refaireImages(cle: string, perso: Perso, habits: Habits): Promise<void> {
  if (encours?.cle === cle) return encours.fini
  const avant = encours?.fini.catch(() => undefined)
  const fini = (async () => {
    await avant
    const { Studio } = await import('./photo.ts')
    const s = new Studio()
    try {
      const l: Portrait[] = []
      const look = { perso, habits, fond: '' }
      for (const humeur of [...(Object.keys(HUMEURS) as Humeur[]), 'tete', 'pied'] as const) {
        const k = await s.prendre(humeur === 'tete' ? { look, plan: 'tete', visage: 'content', l: 192, h: 192 } : humeur === 'pied' ? { look, plan: 'pied', pose: 'hanches', visage: 'content', l: 340, h: 540 } : { look, pose: HUMEURS[humeur][0], visage: HUMEURS[humeur][1], plan: 'buste', l: 400, h: 440 })
        // Laisse la page respirer entre deux photos.
        await new Promise((ok) => setTimeout(ok, 16))
        const image = await new Promise<Blob | null>((ok) => k.toBlob(ok, 'image/webp', 0.86))
        if (image) l.push({ id: `${perso}-${humeur}`, perso, cle, humeur, image })
      }
      await garderPortraits(perso, l)
    } finally { s.fermer() }
  })()
  encours = { cle, fini }
  void fini.catch(() => undefined).then(() => { if (encours?.cle === cle) encours = null })
  return fini
}
