import { useAcces } from '../../db/acces.tsx'
import { premier } from '../../domaine/dates.ts'
import { Ligne } from '../../ui/base.tsx'

/** Premium et boutique, dans le profil et les réglages. */
export function LignesPremium() {
  const a = useAcces()
  return (
    <>
      <Ligne vers="/premium" titre="Premium" detail={a.premium ? (a.jusqua ? `Actif jusqu’au ${premier(new Date(a.jusqua).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }))}` : 'Actif') : 'Coach, statistiques, bilan du mois'} />
      <Ligne vers="/boutique" titre="Boutique" detail="Tenues exclusives pour ta mascotte" />
    </>
  )
}
