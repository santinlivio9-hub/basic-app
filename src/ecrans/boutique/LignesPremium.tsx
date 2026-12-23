import { useAcces } from '../../db/acces.tsx'
import { premier } from '../../domaine/dates.ts'
import { Ligne, Repere } from '../../ui/base.tsx'

/** Premium et boutique, dans le profil et les réglages. */
export function LignesPremium() {
  const a = useAcces()
  return (
    <>
      <Ligne vers="/premium" debut={<Repere icone="couronne" ton="or" />} titre="Premium" detail={a.premium ? (a.jusqua ? `Actif jusqu’au ${premier(new Date(a.jusqua).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }))}` : 'Actif') : 'Coach, statistiques, bilan du mois'} />
      <Ligne vers="/boutique" debut={<Repere icone="sac" ton="violet" />} titre="Boutique" detail="Tenues exclusives pour ta mascotte" />
    </>
  )
}
