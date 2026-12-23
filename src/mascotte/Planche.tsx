import { TENUES_EXCLUSIVES } from './exclusifs.ts'
import type { Perso } from './garderobe.ts'

/** Une case de planche : toutes les images d'un rayon tiennent dans un seul fichier, six par ligne. */
export function Case({ perso, planche, i, n }: { perso: Perso; planche: string; i: number; n: number }) {
  const lignes = Math.ceil(n / 6)
  return <span aria-hidden="true" className="block w-full" style={{ aspectRatio: planche === 'tenues' ? '180 / 262' : '180 / 190', backgroundImage: `url(${import.meta.env.BASE_URL}mascottes/images/garde-${perso}-${planche}.webp)`, backgroundSize: `600% ${lignes * 100}%`, backgroundPosition: `${(i % 6) * 20}% ${lignes > 1 ? (Math.floor(i / 6) * 100) / (lignes - 1) : 0}%` }} />
}

/** Une tenue exclusive en grand, sur la planche de la boutique : quatre par ligne. */
export function Vitrine({ perso, tenue, className = '' }: { perso: Perso; tenue: string; className?: string }) {
  const i = Math.max(0, TENUES_EXCLUSIVES.findIndex((t) => t.id === tenue)), lignes = Math.ceil(TENUES_EXCLUSIVES.length / 4)
  return <span aria-hidden="true" className={`block ${className}`} style={{ aspectRatio: '330 / 480', backgroundImage: `url(${import.meta.env.BASE_URL}mascottes/images/vitrine-${perso}.webp)`, backgroundSize: `400% ${lignes * 100}%`, backgroundPosition: `${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / (lignes - 1)}%` }} />
}
