import { useNavigate } from 'react-router'
import { useAcces } from '../../db/acces.tsx'
import { LIMITES, resteACreer, type Limitee } from '../../domaine/premium.ts'
import { Bouton, Repere } from '../../ui/base.tsx'

/** Ce qui demande le Premium : on dit quoi, puis comment l'avoir. */
export function CartePremium({ titre, children, pour, className = '' }: { titre: string; children: React.ReactNode; pour?: string; className?: string }) {
  const nav = useNavigate()
  return (
    <section className={`carte ${className}`}>
      <div className="flex items-start gap-3">
        <Repere icone="couronne" ton="or" />
        <div className="min-w-0 flex-1"><h2 className="text-[19px]">{titre}</h2><p className="mt-1 text-[15px] text-encre-2">{children}</p></div>
      </div>
      <Bouton icone="couronne" className="mt-3.5 w-full" onClick={() => void nav(`/premium${pour ? `?pour=${pour}` : ''}`)}>Voir le Premium</Bouton>
    </section>
  )
}

const NOMS: Record<Limitee, string> = { routines: 'routine', exercices: 'machine' }
/** « 3 routines sur 4 », tant qu'une limite s'applique. */
export function Compteur({ quoi, nombre }: { quoi: Limitee; nombre: number }) {
  const a = useAcces()
  if (a.libre) return null
  const reste = resteACreer(a, quoi, nombre)
  return <p className="mt-2 px-1 text-[15px] text-encre-2">{reste ? `${nombre} ${NOMS[quoi]}${nombre > 1 ? 's' : ''} sur ${LIMITES[quoi]} en gratuit.` : `Limite du gratuit atteinte (${LIMITES[quoi]}). Ce que tu as déjà reste à toi.`}</p>
}
