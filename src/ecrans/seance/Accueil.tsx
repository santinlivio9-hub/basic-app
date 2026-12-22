import { Vide } from '../../ui/base.tsx'
import { Logo } from '../../ui/Logo.tsx'

export function Accueil() {
  return (
    <>
      <Logo taille={40} />
      <h1 className="sr-only">Séance</h1>
      <Vide titre="Aucune routine pour l’instant">Les séances arrivent à l’étape suivante. Le catalogue des machines est déjà consultable.</Vide>
    </>
  )
}
