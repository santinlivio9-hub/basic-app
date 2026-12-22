import { pour, type Macros } from '../../domaine/nutrition.ts'
import { BoutonIcone, Puce } from '../../ui/base.tsx'
import { ChampNombre } from '../../ui/ChampNombre.tsx'
import { entier } from './useNutrition.ts'

/** Grammes, portions toutes faites, et ce que ça représente en direct. */
export function Quantite({ macros, portion, grammes, onChange }: { macros: Macros; portion?: { nom: string; g: number }; grammes: number; onChange: (g: number) => void }) {
  const m = pour(macros, grammes)
  const pas = grammes >= 100 ? 10 : 5
  const moitie = portion && portion.g >= 20 ? Math.round(portion.g / 2) : null
  return (
    <>
      <div className="creux rounded-l bg-surface px-4 py-4 text-center">
        <p><span className="chiffres text-[46px] leading-none">{entier(m.kcal)}</span> <span className="text-encre-2">kcal</span></p>
        <p className="tab mt-2 text-[15px] text-encre-2"><b className="text-encre">{entier(m.p)} g</b> protéines, <b className="text-encre">{entier(m.g)} g</b> glucides, <b className="text-encre">{entier(m.l)} g</b> lipides</p>
      </div>
      <div className="mt-4 flex items-end gap-2.5">
        <BoutonIcone icone="moins" nom="Moins" className="size-[52px]!" disabled={grammes <= pas} onClick={() => onChange(grammes - pas)} />
        <ChampNombre className="flex-1" nom="Quantité" unite="g" valeur={grammes} min={1} max={3000} onChange={(v) => v !== null && onChange(v)} />
        <BoutonIcone icone="plus" nom="Plus" className="size-[52px]!" onClick={() => onChange(grammes + pas)} />
      </div>
      {portion && (
        <div className="defile -mx-4 mt-3.5 flex gap-2 px-4">
          {moitie && <Puce actif={grammes === moitie} onClick={() => onChange(moitie)}>La moitié, {moitie} g</Puce>}
          <Puce actif={grammes === portion.g} onClick={() => onChange(portion.g)}>{portion.nom}, {portion.g} g</Puce>
          <Puce actif={grammes === portion.g * 2} onClick={() => onChange(portion.g * 2)}>Le double, {portion.g * 2} g</Puce>
        </div>
      )}
    </>
  )
}
