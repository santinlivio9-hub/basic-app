import { useId, useState } from 'react'
import { nombreFr } from '../domaine/crans.ts'
import { CHAMP } from './base.tsx'

export const lireNombre = (t: string): number | null => { const n = Number(t.replace(',', '.').replace(/\s/g, '')); return t.trim() && Number.isFinite(n) ? n : null }

/** Nombre avec son unité. Enregistre dès que la valeur est plausible, et dit pourquoi elle ne l'est pas. */
export function ChampNombre({ nom, unite, valeur, min, max, onChange, vide, className = '' }: { nom: string; unite: string; valeur: number | null; min: number; max: number; onChange: (v: number | null) => void; vide?: string; className?: string }) {
  const id = useId()
  const [frappe, setFrappe] = useState<string | null>(null)
  const texte = frappe ?? (valeur === null ? '' : nombreFr(valeur, 1).replace(/\s/g, ''))
  const n = lireNombre(texte)
  const faux = texte !== '' && (n === null || n < min || n > max)
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block px-1 text-[15px] font-semibold">{nom}</label>
      <div className="relative">
        <input
          id={id} inputMode="decimal" autoComplete="off" value={texte} placeholder={vide} aria-invalid={faux} aria-describedby={faux ? `${id}-e` : undefined}
          onFocus={(e) => e.target.select()}
          onChange={(e) => { const t = e.target.value; setFrappe(t); const v = lireNombre(t); if (!t.trim()) onChange(null); else if (v !== null && v >= min && v <= max) onChange(v) }}
          onBlur={() => { if (!faux) setFrappe(null) }}
          className={`${CHAMP} tab pr-14 text-[20px] font-semibold`}
        />
        <span aria-hidden="true" className="pointer-events-none absolute top-0 right-4 grid h-[52px] place-items-center text-encre-2">{unite}</span>
      </div>
      {faux && <p id={`${id}-e`} className="mt-1.5 px-1 text-[15px] text-alerte">Entre {nombreFr(min, 0)} et {nombreFr(max, 0)} {unite}</p>}
    </div>
  )
}
