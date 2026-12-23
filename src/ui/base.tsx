import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { Icone } from './icones.tsx'

type Variante = 'principal' | 'heros' | 'second' | 'discret' | 'danger'

const STYLES: Record<Variante, string> = {
  principal: 'touche-accent font-bold',
  heros: 'touche-sombre font-bold',
  second: 'touche text-encre font-semibold',
  discret: 'text-encre font-semibold active:bg-surface',
  danger: 'touche text-alerte font-semibold',
}

export const classeBouton = (v: Variante = 'second', extra = '') =>
  `inline-flex items-center justify-center gap-2 min-h-12 rounded-full px-5 text-center leading-tight ${STYLES[v]} ${extra}`

export function Bouton({ variante = 'second', icone, children, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; icone?: string }) {
  return (
    <button type="button" className={classeBouton(variante, className)} {...p}>
      {icone && <Icone nom={icone} taille={22} />}
      {children}
    </button>
  )
}

/** Bouton rond. `nu` : sans fond, quand il est déjà posé sur une carte. */
export function BoutonIcone({ icone, nom, nu, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { icone: string; nom: string; nu?: boolean }) {
  return (
    <button type="button" aria-label={nom} className={`grid size-12 shrink-0 place-items-center ${nu ? 'rounded-full active:bg-surface-3' : 'touche rounded-full'} ${className}`} {...p}>
      <Icone nom={icone} />
    </button>
  )
}

/** Grand titre d'un onglet, avec ses boutons à droite. */
export function Titre({ children, surtitre, actions }: { children: ReactNode; surtitre?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-4 flex items-end justify-between gap-3">
      <div className="min-w-0">
        {surtitre && <p className="mb-0.5 text-[15px] font-semibold text-encre-2">{surtitre}</p>}
        <h1 className="grand-titre">{children}</h1>
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </header>
  )
}

/** Haut d'un écran secondaire : la barre reste, le grand titre défile avec la page. */
export function EnTete({ titre, retour, action }: { titre: string; retour?: string; action?: ReactNode }) {
  const nav = useNavigate()
  return (
    <>
      <div className="sticky top-0 z-20 -mx-4 flex items-center justify-between barre px-4 pt-[calc(env(safe-area-inset-top)+6px)] pb-2">
        <BoutonIcone icone="retour" nom="Retour" onClick={() => (window.history.state?.idx > 0 ? nav(-1) : nav(retour ?? '/', { replace: true }))} />
        {action && <div className="flex gap-2">{action}</div>}
      </div>
      {titre && <h1 className="grand-titre mt-1 mb-4">{titre}</h1>}
    </>
  )
}

export const PageSecondaire = ({ children }: { children: ReactNode }) => <main className="entre mx-auto max-w-[640px] px-4 pb-[calc(env(safe-area-inset-bottom)+28px)]">{children}</main>

/** Feuille qui monte du bas : tout reste à portée du pouce. On la referme en la tirant vers le bas, d'un appui à côté ou par la croix. */
export function Feuille({ ouvert, titre, onFermer, children, pied }: { ouvert: boolean; titre: string; onFermer: () => void; children: ReactNode; pied?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const [sort, sortir] = useState(false)
  const prise = useRef<{ y: number; t: number } | null>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (ouvert && !d.open) d.showModal()
    if (!ouvert && d.open) d.close()
  }, [ouvert])
  const fin = useRef(onFermer)
  useEffect(() => { fin.current = onFermer })
  useEffect(() => {
    if (!sort) return
    const t = setTimeout(() => { sortir(false); fin.current(); if (ref.current) ref.current.style.transform = '' }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 170)
    return () => clearTimeout(t)
  }, [sort])
  if (!ouvert) return null
  const fermer = () => { const d = ref.current; if (d) { d.style.transition = 'transform 180ms var(--ease-net)'; d.style.transform = 'translateY(100%)' } sortir(true) }
  const poser = (y: number, duree: number) => { const d = ref.current!; d.style.transition = duree ? `transform ${duree}ms var(--ease-net)` : 'none'; d.style.transform = y ? `translateY(${y}px)` : '' }
  const lacher = (e: PointerEvent<HTMLElement>) => {
    const p = prise.current
    prise.current = null
    if (!p) return
    const dy = e.clientY - p.y
    if (e.type === 'pointerup' && dy > 24 && (dy > 110 || dy / (e.timeStamp - p.t) > 0.5)) fermer(); else poser(0, 200)
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => { e.preventDefault(); fermer() }}
      onClick={(e) => { if (e.target === ref.current) fermer() }}
      className={`m-0 mt-auto max-h-[90dvh] w-full max-w-none animate-[monte_240ms_var(--ease-net)] flex-col overflow-hidden rounded-t-l bg-feuille p-0 shadow-[inset_0_1px_0_var(--lumiere)] text-encre backdrop:animate-[apparait_200ms] backdrop:bg-[#0a0508]/70 backdrop:transition-opacity backdrop:duration-150 open:flex sm:mx-auto sm:max-w-[640px] ${sort ? 'pointer-events-none backdrop:opacity-0' : ''}`}
    >
      <div
        className="relative flex touch-none items-center justify-between gap-2 pt-5 pr-3 pb-3 pl-5 select-none"
        onPointerDown={(e) => { if (!(e.target as Element).closest('button')) { prise.current = { y: e.clientY, t: e.timeStamp }; e.currentTarget.setPointerCapture(e.pointerId) } }}
        onPointerMove={(e) => { if (prise.current) poser(Math.max(0, e.clientY - prise.current.y), 0) }}
        onPointerUp={lacher} onPointerCancel={lacher}
      >
        <span aria-hidden="true" className="absolute top-2 left-1/2 h-1.5 w-10 -translate-x-1/2 rounded-full bg-surface-3" />
        <h2 id={id} className="text-[22px]">{titre}</h2>
        <BoutonIcone icone="croix" nom="Fermer" onClick={fermer} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">{children}</div>
      <div className={`px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] ${pied ? 'border-t border-trait pt-3' : ''}`}>{pied}</div>
    </dialog>
  )
}

export type Ton = 'orange' | 'vert' | 'bleu' | 'or' | 'violet' | 'gris'
export const TONS: Record<Ton, string> = { orange: 'text-orange', vert: 'text-vert', bleu: 'text-bleu', or: 'text-or', violet: 'text-violet', gris: 'text-gris' }

/** Icône dans la couleur de son sujet : orange pour la muscu, vert pour les repas, bleu pour le corps et le suivi, or pour les records, violet pour le compte, les amis et la mascotte, gris pour les réglages. */
export const Repere = ({ icone, ton, plein }: { icone: string; ton: Ton; plein?: boolean }) => <span className={`repere ${TONS[ton]}`}><Icone nom={icone} taille={23} strokeWidth={2.1} fill={plein ? 'currentColor' : 'none'} /></span>

/** Une section de page : un titre, teinté si son sujet a sa couleur, puis une carte. */
export function Section({ titre, droite, ton, icone, children, className = '' }: { titre?: ReactNode; ton?: Ton; icone?: string; droite?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`mt-7 ${className}`}>
      {titre && <div className="mb-2.5 flex items-baseline justify-between gap-3 px-1"><h2 className={`flex items-center gap-2 text-[22px] ${ton ? TONS[ton] : ''}`}>{icone && <Icone nom={icone} taille={23} strokeWidth={2.2} />}{titre}</h2>{droite && <span className="text-[15px] text-encre-2">{droite}</span>}</div>}
      {children}
    </section>
  )
}

/** Écran sans données. `image` : la mascotte, sur les grands écrans vides. */
export function Vide({ titre, children, image }: { titre: string; children?: ReactNode; image?: ReactNode }) {
  return (
    <div className="px-1 py-10">
      {image && <div className="-mt-6 mb-3 -ml-3 w-[168px]">{image}</div>}
      <h2 className="mb-1.5 text-[22px]">{titre}</h2>
      <div className="max-w-[36ch] text-encre-2">{children}</div>
    </div>
  )
}

/** Erreur : rouge, et toujours une icône. */
export function Erreur({ children }: { children: ReactNode }) {
  return <p role="alert" className="flex items-start gap-2 py-2 text-alerte"><Icone nom="alerte" taille={22} className="mt-px shrink-0" /><span>{children}</span></p>
}

/** Information à vérifier : ce n'est pas une erreur, donc pas de rouge. */
export function AVerifier({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`flex items-start gap-1.5 ${className}`}><Icone nom="info" taille={18} className="mt-0.5 shrink-0 text-or" /><span>{children}</span></span>
}

/** Ligne de liste, à ranger dans un `groupe`. */
export function Ligne({ vers, onClick, titre, detail, droite, debut }: { vers?: string; onClick?: () => void; titre: ReactNode; detail?: ReactNode; droite?: ReactNode; debut?: ReactNode }) {
  const contenu = (
    <>
      {debut}
      <span className="min-w-0 flex-1 text-left">
        <span className="block leading-snug font-semibold">{titre}</span>
        {detail && <span className="block text-[15px] leading-snug text-encre-2">{detail}</span>}
      </span>
      {droite === undefined ? (vers || onClick) && <Icone nom="suivant" taille={18} strokeWidth={2.4} className="shrink-0 text-encre-2" /> : droite}
    </>
  )
  const c = 'flex w-full min-h-14 items-center gap-3 px-4 py-3'
  const appui = `${c} transition-colors duration-150 active:bg-surface-2`
  if (vers) return <Link to={vers} className={appui}>{contenu}</Link>
  if (onClick) return <button type="button" onClick={onClick} className={appui}>{contenu}</button>
  return <div className={c}>{contenu}</div>
}

export function Interrupteur({ actif, onChange, titre, detail, debut }: { debut?: ReactNode; actif: boolean; onChange: (v: boolean) => void; titre: string; detail?: string }) {
  return (
    <button type="button" role="switch" aria-checked={actif} onClick={() => onChange(!actif)} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left">
      {debut}
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-semibold">{titre}</span>
        {detail && <span className="block text-[15px] leading-snug text-encre-2">{detail}</span>}
      </span>
      <span className={`flex h-8 w-[54px] shrink-0 items-center rounded-full px-1 transition-colors duration-150 ${actif ? 'plein' : 'creux bg-surface-3'}`}>
        <span className={`grid size-6 place-items-center rounded-full transition-transform duration-220 ease-ressort ${actif ? 'translate-x-[22px] bg-sur-accent text-accent' : 'bg-encre-2'}`}>{actif && <Icone nom="valide" taille={14} strokeWidth={3.4} />}</span>
      </span>
    </button>
  )
}

/** Choix exclusif court (thème, unité, vue). */
export function Segments<V extends string>({ valeur, options, onChange, nom }: { valeur: V; options: { v: V; nom: string; icone?: string }[]; onChange: (v: V) => void; nom: string }) {
  const n = options.length, i = options.findIndex((o) => o.v === valeur)
  return (
    <div role="radiogroup" aria-label={nom} className="creux relative flex gap-1 rounded-full bg-surface p-1">
      {i >= 0 && <span aria-hidden="true" className="plein absolute inset-y-1 left-1 rounded-full transition-transform duration-220 ease-net" style={{ width: `calc((100% - ${4 + 4 * n}px) / ${n})`, transform: `translateX(calc(${i} * (100% + 4px)))` }} />}
      {options.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={o.v === valeur} onClick={() => onChange(o.v)} className={`relative min-h-12 min-w-0 flex-1 basis-0 rounded-full px-2 py-1 text-[15px] leading-tight font-semibold transition-colors duration-150 ${o.v === valeur ? 'text-sur-accent' : 'text-encre-2 active:text-encre'}`}>
          {o.icone && <Icone nom={o.icone} taille={20} strokeWidth={2.1} className="mx-auto mb-0.5" />}{o.nom}
        </button>
      ))}
    </div>
  )
}

export function Puce({ actif, onClick, children, icone }: { actif: boolean; onClick: () => void; children: ReactNode; icone?: string }) {
  return (
    <button type="button" aria-pressed={actif} onClick={onClick} className={`flex min-h-12 shrink-0 items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap ${actif ? 'plein' : 'touche text-encre'}`}>
      {actif ? <Icone nom="valide" taille={16} strokeWidth={3} /> : icone && <Icone nom={icone} taille={18} />}
      {children}
    </button>
  )
}

/** Case ronde des listes à choix multiple. */
export function Coche({ actif }: { actif: boolean }) {
  return <span className={`grid size-7 shrink-0 place-items-center rounded-[10px] ${actif ? 'plein' : 'border-2 border-encre-2'}`}>{actif && <Icone nom="valide" taille={18} strokeWidth={3} />}</span>
}

export const CHAMP = 'creux w-full min-h-[52px] rounded-m border-2 border-transparent bg-surface px-4 text-[17px] placeholder:text-encre-2 focus:border-accent focus:outline-none'

export function Champ({ nom, valeur, onChange, aide, ...p }: { nom: string; valeur: string; onChange: (v: string) => void; aide?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>) {
  const id = useId()
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block px-1 text-[15px] font-semibold">{nom}</label>
      <input id={id} value={valeur} onChange={(e) => onChange(e.target.value)} className={CHAMP} autoComplete="off" {...p} />
      {aide && <p className="mt-1.5 px-1 text-[15px] leading-snug text-encre-2">{aide}</p>}
    </div>
  )
}

/** Champ de recherche avec sa propre croix : celle du navigateur est bleue et trop petite. */
export function Recherche({ nom, valeur, onChange, placeholder }: { nom: string; valeur: string; onChange: (v: string) => void; placeholder: string }) {
  const champ = useRef<HTMLInputElement>(null)
  return (
    <div className="relative">
      <Icone nom="recherche" taille={22} className="pointer-events-none absolute top-[13px] left-4 text-encre-2" />
      <input ref={champ} type="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} aria-label={nom} placeholder={placeholder} value={valeur} onChange={(e) => onChange(e.target.value)} className="creux min-h-12 w-full appearance-none rounded-full border-2 border-transparent bg-surface pr-12 pl-12 text-[17px] placeholder:text-encre-2 focus:border-accent focus:outline-none [&::-webkit-search-cancel-button]:appearance-none" />
      {valeur && <button type="button" aria-label="Effacer la recherche" onClick={() => { onChange(''); champ.current?.focus() }} className="absolute top-0 right-0 grid size-12 place-items-center text-encre-2"><Icone nom="croix" taille={20} /></button>}
    </div>
  )
}

export function Zone({ nom, valeur, onChange, lignes = 3, placeholder }: { nom: string; valeur: string; onChange: (v: string) => void; lignes?: number; placeholder?: string }) {
  const id = useId()
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block px-1 text-[15px] font-semibold">{nom}</label>
      <textarea id={id} rows={lignes} value={valeur} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${CHAMP} py-3`} />
    </div>
  )
}

/** Action principale collée en bas d'un écran secondaire. */
export const PiedDePage = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`sticky bottom-0 z-10 -mx-4 mt-5 barre-pied px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] ${className}`}>{children}</div>
)
