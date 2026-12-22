import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { Icone } from './icones.tsx'

type Variante = 'principal' | 'second' | 'discret' | 'danger'

const STYLES: Record<Variante, string> = {
  principal: 'bg-accent text-sur-accent font-bold active:brightness-90',
  second: 'bg-surface text-encre font-semibold active:bg-surface-2',
  discret: 'text-encre font-semibold active:bg-surface',
  danger: 'bg-surface text-alerte font-semibold active:bg-surface-2',
}

export const classeBouton = (v: Variante = 'second', extra = '') =>
  `inline-flex items-center justify-center gap-2 min-h-12 rounded-m px-4 text-center leading-tight transition-[background-color,filter] duration-150 ${STYLES[v]} ${extra}`

export function Bouton({ variante = 'second', icone, children, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; icone?: string }) {
  return (
    <button type="button" className={classeBouton(variante, className)} {...p}>
      {icone && <Icone nom={icone} taille={22} />}
      {children}
    </button>
  )
}

export function BoutonIcone({ icone, nom, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { icone: string; nom: string }) {
  return (
    <button type="button" aria-label={nom} className={`grid size-12 shrink-0 place-items-center rounded-m transition-colors duration-150 active:bg-surface ${className}`} {...p}>
      <Icone nom={icone} />
    </button>
  )
}

/** En-tête d'un écran secondaire. */
export function EnTete({ titre, retour, action }: { titre: string; retour?: string; action?: ReactNode }) {
  const nav = useNavigate()
  return (
    <header className="sticky top-0 z-20 -mx-5 mb-3 flex items-center gap-1 bg-fond px-2 pt-[env(safe-area-inset-top)]">
      <button type="button" aria-label="Retour" className="grid size-12 place-items-center rounded-m active:bg-surface" onClick={() => (window.history.state?.idx > 0 ? nav(-1) : nav(retour ?? '/', { replace: true }))}>
        <Icone nom="retour" />
      </button>
      {titre ? <h1 className="min-w-0 flex-1 truncate text-lg">{titre}</h1> : <span className="flex-1" />}
      {action}
    </header>
  )
}

export const PageSecondaire = ({ children }: { children: ReactNode }) => <main className="mx-auto max-w-[640px] px-5 pb-[calc(env(safe-area-inset-bottom)+28px)]">{children}</main>

/** Feuille qui monte du bas : tout reste à portée du pouce. */
export function Feuille({ ouvert, titre, onFermer, children, pied }: { ouvert: boolean; titre: string; onFermer: () => void; children: ReactNode; pied?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (ouvert && !d.open) d.showModal()
    if (!ouvert && d.open) d.close()
  }, [ouvert])
  if (!ouvert) return null
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => { e.preventDefault(); onFermer() }}
      onClick={(e) => { if (e.target === ref.current) onFermer() }}
      className="m-0 mt-auto max-h-[88dvh] w-full max-w-none animate-[monte_200ms_var(--ease-net)] flex-col overflow-hidden rounded-t-l bg-surface p-0 text-encre backdrop:animate-[apparait_200ms] backdrop:bg-black/60 open:flex sm:mx-auto sm:max-w-[640px]"
    >
      <div className="flex items-center justify-between gap-2 pt-2 pr-2 pl-5">
        <h2 id={id} className="text-lg">{titre}</h2>
        <button type="button" aria-label="Fermer" className="grid size-12 place-items-center rounded-m active:bg-surface-2" onClick={onFermer}><Icone nom="croix" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">{children}</div>
      <div className="px-5 pb-[calc(env(safe-area-inset-bottom)+16px)]">{pied}</div>
    </dialog>
  )
}

export function Vide({ titre, children }: { titre: string; children?: ReactNode }) {
  return (
    <div className="py-10">
      <h2 className="mb-1 text-xl">{titre}</h2>
      <div className="max-w-[34ch] text-encre-2">{children}</div>
    </div>
  )
}

/** Ligne de liste cliquable : pas de carte, un simple trait. */
export function Ligne({ vers, onClick, titre, detail, droite, debut }: { vers?: string; onClick?: () => void; titre: ReactNode; detail?: ReactNode; droite?: ReactNode; debut?: ReactNode }) {
  const contenu = (
    <>
      {debut}
      <span className="min-w-0 flex-1 text-left">
        <span className="block leading-snug font-semibold">{titre}</span>
        {detail && <span className="block text-[15px] leading-snug text-encre-2">{detail}</span>}
      </span>
      {droite ?? (vers || onClick ? <Icone nom="suivant" taille={20} className="shrink-0 text-encre-2" /> : null)}
    </>
  )
  const c = 'flex w-full min-h-14 items-center gap-3 border-b border-trait py-2.5 active:bg-surface transition-colors duration-150'
  if (vers) return <Link to={vers} className={c}>{contenu}</Link>
  if (onClick) return <button type="button" onClick={onClick} className={c}>{contenu}</button>
  return <div className={c.replace('active:bg-surface ', '')}>{contenu}</div>
}

export function Interrupteur({ actif, onChange, titre, detail }: { actif: boolean; onChange: (v: boolean) => void; titre: string; detail?: string }) {
  return (
    <button type="button" role="switch" aria-checked={actif} onClick={() => onChange(!actif)} className="flex min-h-14 w-full items-center gap-3 border-b border-trait py-2.5 text-left">
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{titre}</span>
        {detail && <span className="block text-[15px] leading-snug text-encre-2">{detail}</span>}
      </span>
      <span className={`flex h-8 w-14 items-center rounded-full border-2 px-1 transition-colors duration-150 ${actif ? 'justify-end border-accent bg-accent' : 'justify-start border-encre-2'}`}>
        <span className={`size-5 rounded-full ${actif ? 'bg-sur-accent' : 'bg-encre-2'}`} />
      </span>
    </button>
  )
}

/** Choix exclusif court (thème, unité). */
export function Segments<V extends string>({ valeur, options, onChange, nom }: { valeur: V; options: { v: V; nom: string }[]; onChange: (v: V) => void; nom: string }) {
  return (
    <div role="radiogroup" aria-label={nom} className="flex gap-1 rounded-m bg-surface p-1">
      {options.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={o.v === valeur} onClick={() => onChange(o.v)} className={`min-h-12 flex-1 rounded-[9px] px-2 text-[15px] leading-tight font-semibold transition-colors duration-150 ${o.v === valeur ? 'bg-encre text-fond' : 'text-encre-2'}`}>
          {o.nom}
        </button>
      ))}
    </div>
  )
}

export function Puce({ actif, onClick, children }: { actif: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={actif} onClick={onClick} className={`flex min-h-12 shrink-0 items-center gap-1.5 rounded-full border-2 px-4 text-[15px] font-semibold whitespace-nowrap transition-colors duration-150 ${actif ? 'border-encre bg-encre text-fond' : 'border-trait text-encre'}`}>
      {actif && <Icone nom="valide" taille={16} strokeWidth={3} />}
      {children}
    </button>
  )
}

const CHAMP = 'w-full min-h-12 rounded-m border-2 border-trait bg-fond px-3 text-[17px] placeholder:text-encre-2 focus:border-encre focus:outline-none'

export function Champ({ nom, valeur, onChange, aide, ...p }: { nom: string; valeur: string; onChange: (v: string) => void; aide?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>) {
  const id = useId()
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">{nom}</label>
      <input id={id} value={valeur} onChange={(e) => onChange(e.target.value)} className={CHAMP} autoComplete="off" {...p} />
      {aide && <p className="mt-1 text-sm text-encre-2">{aide}</p>}
    </div>
  )
}

/** Champ de recherche avec sa propre croix : celle du navigateur est bleue et trop petite. */
export function Recherche({ nom, valeur, onChange, placeholder }: { nom: string; valeur: string; onChange: (v: string) => void; placeholder: string }) {
  const champ = useRef<HTMLInputElement>(null)
  return (
    <div className="relative">
      <Icone nom="recherche" className="pointer-events-none absolute top-3 left-3 text-encre-2" />
      <input ref={champ} type="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} aria-label={nom} placeholder={placeholder} value={valeur} onChange={(e) => onChange(e.target.value)} className="min-h-12 w-full rounded-m border-2 border-trait bg-fond pr-12 pl-11 text-[17px] placeholder:text-encre-2 focus:border-encre focus:outline-none [&::-webkit-search-cancel-button]:appearance-none" />
      {valeur && <button type="button" aria-label="Effacer la recherche" onClick={() => { onChange(''); champ.current?.focus() }} className="absolute top-0 right-0 grid size-12 place-items-center text-encre-2"><Icone nom="croix" taille={20} /></button>}
    </div>
  )
}

export function Zone({ nom, valeur, onChange, lignes = 3, placeholder }: { nom: string; valeur: string; onChange: (v: string) => void; lignes?: number; placeholder?: string }) {
  const id = useId()
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">{nom}</label>
      <textarea id={id} rows={lignes} value={valeur} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${CHAMP} py-2.5`} />
    </div>
  )
}
