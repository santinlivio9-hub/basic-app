import { majPrefs } from '../../db/actions.ts'
import { useDonnees } from '../../db/donnees.tsx'
import type { Theme } from '../../db/types.ts'
import { Ligne, Segments } from '../../ui/base.tsx'

const THEMES: { v: Theme; nom: string }[] = [{ v: 'sombre', nom: 'Sombre' }, { v: 'clair', nom: 'Clair' }, { v: 'systeme', nom: 'Système' }]

export default function Moi() {
  const { prefs } = useDonnees()
  return (
    <>
      <h1 className="mb-5 text-3xl">Moi</h1>
      <h2 className="mb-2 text-lg">Thème</h2>
      <Segments nom="Thème" valeur={prefs.theme} options={THEMES} onChange={(theme) => void majPrefs({ theme })} />
      <div className="mt-6 border-t border-trait"><Ligne vers="/moi/a-propos" titre="À propos" /></div>
    </>
  )
}
