import { db } from '../db/base.ts'
import type { Perso } from '../mascotte/garderobe.ts'
import { reduirePhoto } from '../ui/photo.ts'
import { agir } from './amis.ts'

/** Une image en texte, sous la taille que la base accepte. Safari n'écrit pas le WebP et rend un PNG, plus lourd : on réduit alors encore. */
async function enTexte(image: Blob, cote: number, maxi: number): Promise<string | null> {
  for (let c = cote; c > cote / 3; c *= 0.75) {
    const t = (await reduirePhoto(image, Math.round(c))).toDataURL('image/webp', 0.84)
    if (t.length <= maxi) return t
  }
  return null
}

/** Montre à mes amis la tenue de ma mascotte, une fois ses images refaites. `origine` : la tenue de départ, déjà dans leur appli. */
export async function envoyerMascotte(perso: Perso, cle: string, origine: boolean): Promise<void> {
  if ((await db.amis.get('envoi'))?.v === cle) return
  let tete: string | null = null, pied: string | null = null
  if (!origine) {
    const [t, p] = await db.portraits.bulkGet([`${perso}-tete`, `${perso}-pied`])
    if (t?.cle !== cle || p?.cle !== cle) return
    ;[tete, pied] = await Promise.all([enTexte(t.image, 168, 160_000), enTexte(p.image, 420, 420_000)])
  }
  await agir('mascotte', { perso, tete, pied })
  await db.amis.put({ id: 'envoi', valeur: null, v: cle, le: Date.now() })
}

/** Le carré du milieu d'une photo, en petit, sans la localisation que l'iPhone y glisse. */
export async function photoCarree(f: Blob): Promise<string> {
  const grande = await reduirePhoto(f, 1200), c = document.createElement('canvas'), cote = Math.min(grande.width, grande.height)
  c.width = c.height = 256
  c.getContext('2d')!.drawImage(grande, (grande.width - cote) / 2, (grande.height - cote) / 2, cote, cote, 0, 0, 256, 256)
  return c.toDataURL('image/jpeg', 0.82)
}
