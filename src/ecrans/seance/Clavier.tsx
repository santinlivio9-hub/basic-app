import { useState } from 'react'
import { BoutonIcone, Bouton } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { TONS, type Ton } from './Reglette.tsx'

export interface ChampClavier {
  id: string
  nom: string
  unite: string
  ton: Ton
  /** Valeur enregistrée, telle qu'on l'affiche. */
  valeur: string
  entier?: boolean
  /** Appelé à chaque touche : ce qui est tapé est déjà enregistré. */
  ecrire: (texte: string) => void
  moins: (() => void) | null
  plus: (() => void) | null
}

const TOUCHES = ['1', '2', '3', 'effacer', '4', '5', '6', 'moins', '7', '8', '9', 'plus', ',', '0'] as const

/** Clavier de l'appli, intégré à l'écran à la place des réglettes : la série reste visible au-dessus et se remplit en direct. */
export function Clavier({ champs, actif, choisir, action, onAction, onFermer }: { champs: ChampClavier[]; actif: string; choisir: (id: string) => void; action: string; onAction: () => void; onFermer: () => void }) {
  // null : rien de tapé, la valeur enregistrée est affichée et la première touche la remplace.
  const [frappe, setFrappe] = useState<string | null>(null)
  const c = champs.find((x) => x.id === actif)!
  const ecrire = (t: string) => { setFrappe(t); c.ecrire(t) }
  const taper = (t: (typeof TOUCHES)[number]) => {
    const v = frappe ?? ''
    if (t === 'moins' || t === 'plus') { setFrappe(null); return c[t]?.() }
    if (t === 'effacer') return ecrire(frappe === null ? '' : v.slice(0, -1))
    if (t === ',' && v.includes(',')) return
    if (v.length < 6) ecrire(t === ',' ? `${v || '0'},` : v === '0' ? t : v + t)
  }
  return (
    <div role="group" aria-label="Clavier" className="animate-[monte_200ms_var(--ease-net)]">
      <div className="mb-3 flex items-center gap-2">
        {champs.map((x) => {
          const on = x.id === actif
          return (
            <button key={x.id} type="button" aria-pressed={on} onClick={() => { setFrappe(null); choisir(x.id) }} className={`flex min-h-[60px] min-w-0 flex-1 flex-col items-center justify-center creux rounded-m bg-surface-2 leading-none ${on ? 'outline-2 -outline-offset-2 outline-accent' : ''}`}>
              <span className="text-[13px] font-semibold text-encre-2">{x.nom}</span>
              <span aria-live={on ? 'polite' : undefined} className="mt-1 max-w-full truncate"><span className={`chiffres text-[28px] ${on ? TONS[x.ton].texte : ''}`}>{(on && frappe !== null ? frappe : x.valeur) || '–'}</span> <span className="text-[13px] text-encre-2">{x.unite}</span></span>
            </button>
          )
        })}
        <BoutonIcone icone="bas" nom="Fermer le clavier" className="bg-surface-2" onClick={onFermer} />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {TOUCHES.map((t) => {
          const nom = { effacer: 'Effacer', moins: `${c.nom} : moins`, plus: `${c.nom} : plus`, ',': 'virgule' }[t as string] ?? t
          const icone = { effacer: 'effacer', moins: 'moins', plus: 'plus' }[t as string]
          return (
            <button key={t} type="button" aria-label={nom} disabled={(t === ',' && c.entier) || (t === 'moins' && !c.moins) || (t === 'plus' && !c.plus)} onClick={() => taper(t)} className={`chiffres grid h-[54px] place-items-center rounded-full text-[26px] ${icone ? 'active:bg-surface-3' : 'touche'} ${t === ',' ? 'disabled:invisible' : ''}`}>
              {icone ? <Icone nom={icone} taille={28} strokeWidth={2.2} /> : t}
            </button>
          )
        })}
        <Bouton variante="principal" aria-label={action} className="col-span-2 h-[54px] px-2! text-lg" onClick={onAction}><Icone nom={action.startsWith('Valider') ? 'valide' : 'suivant'} taille={22} strokeWidth={3} />{action.startsWith('Valider') ? 'Valider' : action}</Bouton>
      </div>
    </div>
  )
}
