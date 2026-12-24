import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useDonnees } from '../db/donnees.tsx'
import { imageDefaut } from '../mascotte/Portrait.tsx'
import { Vitrine } from '../mascotte/Planche.tsx'
import { Bouton } from './base.tsx'
import { Icone } from './icones.tsx'
import { CarteCoach, CarteMachines, TroisTetes } from './Images.tsx'
import type { Nouveaute, PageNeuve, Petit } from './nouveautes.ts'

const Rang = ({ titre, detail, bout }: { titre: string; detail: string; bout: ReactNode }) => (
  <div className="flex items-center gap-3 px-4 py-3"><span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{titre}</span><span className="block text-[15px] leading-snug text-encre-2">{detail}</span></span>{bout}</div>
)

/** Petits morceaux d'écran inventés, pour montrer sans expliquer. Le texte de la page dit la même chose. */
const SCENES: Record<PageNeuve['scene'], ReactNode> = {
  amis: (
    <div className="relative w-full pt-9">
      <div className="absolute inset-x-0 top-0"><TroisTetes bord="border-fond" /></div>
      <div className="carte p-4! pt-12!">
        <p className="text-center text-[20px] leading-tight font-bold">Sam, haut du corps</p>
        <p className="mt-1 text-center text-[15px] text-encre-2">1 h 08, 5 640 kg soulevés</p>
        <p className="mt-2 flex items-center justify-center gap-1.5 text-[15px] font-semibold text-or"><Icone nom="record" taille={19} />Record au développé couché</p>
        <div className="mt-3 flex gap-2.5"><span className="plein flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full font-semibold"><Icone nom="pouce" taille={21} />Bravo</span><span className="touche flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full font-semibold"><Icone nom="bulle" taille={21} />2 mots</span></div>
      </div>
    </div>
  ),
  reglages: (
    <div className="groupe w-full">
      <Rang titre="Mes séances" detail="Charges, records, régularité" bout={<span className="plein flex h-8 w-[54px] shrink-0 items-center justify-end rounded-full px-1"><span className="grid size-6 place-items-center rounded-full bg-sur-accent text-accent"><Icone nom="valide" taille={14} strokeWidth={3.4} /></span></span>} />
      <Rang titre="Qui peut me trouver" detail="Tout le monde, amis d’amis ou personne" bout={<Icone nom="suivant" taille={18} strokeWidth={2.4} className="shrink-0 text-encre-2" />} />
      <Rang titre="Poids, repas, mensurations" detail="Jamais montrés" bout={<Icone nom="valide" taille={24} strokeWidth={2.6} className="shrink-0 text-vert" />} />
    </div>
  ),
  images: <div data-univers="muscu" className="grid w-full gap-3"><CarteCoach vedette /><CarteMachines /></div>,
}

/** L'image d'une petite nouveauté : une machine, un personnage ou une tenue. */
const Photo = ({ p }: { p: Petit['image'] }) => (
  <span aria-hidden="true" className="grid h-[72px] w-[76px] shrink-0 place-items-center overflow-hidden rounded-m bg-surface-2">
    {'tenue' in p ? <span className="vitrine grid size-full place-items-center"><Vitrine perso="rato" tenue={p.tenue} className="h-[84px]" /></span>
      : 'machine' in p ? <img src={`${import.meta.env.BASE_URL}vignettes/${p.machine}.webp`} alt="" className="size-full object-contain" />
        : <img src={imageDefaut(p.perso, p.pose)} alt="" className="size-full scale-115 object-cover object-top" />}
  </span>
)

/** Les nouveautés en pages : on avance en touchant l'écran, le bouton ou en balayant. Rien ne défile tout seul. */
export default function QuoiDeNeuf({ liste, onFermer }: { liste: Nouveaute[]; onFermer: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), titre = useRef<HTMLHeadingElement>(null), prise = useRef<{ x: number; y: number } | null>(null)
  const nav = useNavigate()
  const { mascotte: m } = useDonnees()
  const pages = liste.flatMap((n) => n.pages), petits = liste.flatMap((n) => n.petits).slice(0, 5)
  const total = pages.length + (petits.length ? 1 : 0)
  const [i, aller] = useState(0)
  const p = pages[i], derniere = i === total - 1
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal() }, [])
  useEffect(() => { titre.current?.focus({ preventScroll: true }); titre.current?.closest('[data-defile]')?.scrollTo(0, 0) }, [i])
  const bouger = (de: number) => { if (i + de >= total) onFermer(); else aller(Math.max(0, i + de)) }
  const lacher = (e: PointerEvent) => {
    const d = prise.current
    prise.current = null
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0 && !derniere) bouger(1); if (dx > 0) bouger(-1) }
    // Un appui passe à la page suivante, ou revient à gauche ; le dernier écran se ferme par son bouton.
    else if (Math.hypot(dx, dy) < 10) { if (e.clientX < innerWidth / 3) bouger(-1); else if (!derniere) bouger(1) }
  }
  return (
    <dialog
      ref={ref} aria-label="Quoi de neuf" data-univers={p?.univers ?? 'muscu'}
      onCancel={(e) => { e.preventDefault(); onFermer() }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight' && !derniere) bouger(1); if (e.key === 'ArrowLeft') bouger(-1) }}
      className="m-0 h-dvh max-h-none w-full max-w-none animate-[apparait_200ms] bg-fond p-0 text-encre backdrop:bg-fond"
    >
      <div
        className="mx-auto flex h-full max-w-[640px] flex-col bg-[radial-gradient(120%_46%_at_70%_0,var(--lueur-1),var(--lueur-2)_55%,transparent)] px-5 pt-[calc(env(safe-area-inset-top)+14px)] pb-[calc(env(safe-area-inset-bottom)+18px)]"
        onPointerDown={(e) => { prise.current = (e.target as Element).closest('button') ? null : { x: e.clientX, y: e.clientY } }} onPointerUp={lacher} onPointerCancel={() => { prise.current = null }}
      >
        <div role="img" aria-label={`Page ${i + 1} sur ${total}`} className="flex gap-1.5">{Array.from({ length: total }, (_, n) => <span key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-encre/25"><span className="block h-full origin-left rounded-full bg-encre transition-transform duration-200" style={{ transform: `scaleX(${n <= i ? 1 : 0})` }} /></span>)}</div>
        <div className="mt-1 flex min-h-12 items-center justify-between"><p className="font-semibold">Quoi de neuf, {__VERSION__.split(',')[0]}</p>{!derniere && <button type="button" onClick={onFermer} className="-mr-2 min-h-12 px-2 font-semibold">Passer</button>}</div>
        <div key={i} data-defile className="-mx-5 flex min-h-0 flex-1 animate-[apparait_200ms] flex-col overflow-y-auto px-5">
          <h2 ref={titre} tabIndex={-1} className="mt-3 text-[34px] leading-[1.05] outline-none [@media(max-height:740px)]:mt-1 [@media(max-height:740px)]:text-[28px]">{p ? p.titre : 'Et aussi'}</h2>
          {p && <p className="mt-2.5 text-[17px] leading-snug text-pretty">{p.texte}</p>}
          <div className="my-auto py-5 [@media(max-height:740px)]:py-3">
            {p ? <div aria-hidden="true" className="pointer-events-none animate-[arrive_260ms_var(--ease-net)]">{SCENES[p.scene]}</div>
              : <ul className="groupe animate-[arrive_260ms_var(--ease-net)]">{petits.map((x) => <li key={x.titre} className="flex items-center gap-3.5 py-2.5 pr-4 pl-2.5"><Photo p={x.image} /><span className="min-w-0"><span className="block leading-snug font-bold">{x.titre}</span><span className="block text-[15px] leading-snug text-encre-2">{x.texte}</span></span></li>)}</ul>}
          </div>
          {m.visible && (
            <div className="flex shrink-0 items-end gap-2">
              <img src={imageDefaut('rato', p?.pose ?? 'fete')} alt="" width={400} height={440} className="-ml-2 w-[128px] shrink-0 [@media(max-height:740px)]:w-[88px] animate-[arrive_300ms_var(--ease-net)]" />
              <p className="bulle bulle-gauche mb-5 flex-1 [@media(max-height:740px)]:mb-2 [@media(max-height:740px)]:text-[15px] animate-[bulle_220ms_120ms_var(--ease-net)_both] px-4 py-3 text-[17px] leading-snug font-semibold text-pretty"><span className="sr-only">Rato : </span>{(p?.rato ?? liste[0]!.fin)[m.ton]}</p>
            </div>
          )}
        </div>
        <div className="relative flex gap-2.5">
          {p?.vers && <Bouton className="min-h-[60px] flex-1" onClick={() => { onFermer(); void nav(p.vers!.chemin) }}>{p.vers.nom}</Bouton>}
          <Bouton variante="principal" className="min-h-[60px] flex-1 text-lg" onClick={() => bouger(1)}>{derniere ? 'C’est parti' : 'Suivant'}</Bouton>
        </div>
      </div>
    </dialog>
  )
}
