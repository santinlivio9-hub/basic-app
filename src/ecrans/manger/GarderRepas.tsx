import { useState } from 'react'
import { garderRepas } from '../../db/nutrition.ts'
import type { Prise } from '../../db/types.ts'
import { Bouton, Champ, Feuille } from '../../ui/base.tsx'

export function GarderRepas({ nom: defaut, prises, onFermer }: { nom: string; prises: Prise[]; onFermer: () => void }) {
  const [nom, nommer] = useState(`${defaut} habituel`)
  return (
    <Feuille ouvert titre="Garder ce repas" onFermer={onFermer} pied={<Bouton variante="principal" className="min-h-14 w-full" disabled={!nom.trim()} onClick={() => { void garderRepas(nom, prises); onFermer() }}>Garder</Bouton>}>
      <Champ nom="Nom du repas" valeur={nom} onChange={nommer} aide="Tu le retrouveras dans « Ajouter un aliment », en un appui." />
    </Feuille>
  )
}
