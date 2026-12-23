import { Link } from 'react-router'
import { Tete } from './Portrait.tsx'

/** Ta tête en haut de chaque onglet : elle ouvre le profil. */
export const Avatar = () => (
  <Link to="/profil" aria-label="Mon profil" className="touche-carte grid size-12 shrink-0 place-items-end overflow-hidden rounded-full bg-surface-3 outline-2 -outline-offset-2 outline-accent">
    <Tete className="size-12 object-cover object-top" />
  </Link>
)
