import { useState } from 'react'
import { garderRepas } from '../../db/nutrition.ts'
import { Bouton, Champ, Feuille } from '../../ui/base.tsx'

export function GarderRepas({ nom: defaut, elements, onFermer }: { nom: string; elements: { alimentId: string; g: number }[]; onFermer: () => void }) {
  const [nom, nommer] = useState(`${defaut} habituel`)
  return (
    <Feuille ouvert titre="Garder ce repas" onFermer={onFermer} pied={<Bouton variante="principal" className="min-h-14 w-full" disabled={!nom.trim()} onClick={() => { void garderRepas(nom, elements); onFermer() }}>Garder</Bouton>}>
      <Champ nom="Nom du repas" valeur={nom} onChange={nommer} aide="Tu le retrouveras dans « Ajouter un aliment », en un appui." />
    </Feuille>
  )
}
