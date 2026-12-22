import { useState } from 'react'
import { Bouton, Feuille } from '../../ui/base.tsx'

const TOUCHES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'effacer']

/** Clavier de l'appli plutôt que celui d'iOS : touches plus grandes, et rien ne se décale. */
export function Clavier({ titre, initial, unite, entier, onValider, onFermer }: { titre: string; initial: string; unite: string; entier?: boolean; onValider: (v: string) => void; onFermer: () => void }) {
  const [v, setV] = useState('')
  const taper = (t: string) => {
    if (t === 'effacer') return setV(v.slice(0, -1))
    if (t === ',' && (entier || v.includes(','))) return
    if (v.length < 6) setV(v === '0' && t !== ',' ? t : t === ',' && !v ? '0,' : v + t)
  }
  return (
    <Feuille ouvert titre={titre} onFermer={onFermer} pied={<Bouton variante="principal" className="min-h-16 w-full text-xl" disabled={!v} onClick={() => onValider(v)}>Garder {v || initial} {unite}</Bouton>}>
      <p aria-live="polite" className={`chiffres py-2 text-center text-[64px] leading-none ${v ? '' : 'text-encre-2'}`}>{v || initial}</p>
      <div className="grid grid-cols-3 gap-2 pt-2">
        {TOUCHES.map((t) => (
          <button key={t} type="button" disabled={t === ',' && entier} onClick={() => taper(t)} aria-label={t === ',' ? 'virgule' : t} className="chiffres min-h-14 rounded-m bg-surface-2 text-[28px] active:bg-trait disabled:invisible">
            {t === 'effacer' ? <span className="font-sans text-base font-semibold tracking-normal">Effacer</span> : t}
          </button>
        ))}
      </div>
    </Feuille>
  )
}
