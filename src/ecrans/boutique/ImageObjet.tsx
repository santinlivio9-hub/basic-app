import type { Objet } from '../../catalogue/boutique.ts'
import { RAYONS, type Perso } from '../../mascotte/garderobe.ts'
import { Case, Vitrine } from '../../mascotte/Planche.tsx'

/** Une tenue en grand, ou un article seul. */
export function ImageObjet({ o, perso, className = '' }: { o: Objet; perso: Perso; className?: string }) {
  if (o.tenue) return <Vitrine perso={perso} tenue={o.tenue.id} className={className} />
  const l = RAYONS[o.rayon!]
  return <span className={`block ${className}`}><Case perso={perso} planche={o.rayon!} i={l.findIndex((x) => `${o.rayon}/${x.id}` === o.id)} n={l.length} /></span>
}
