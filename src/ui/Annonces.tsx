import { useEffect, useSyncExternalStore } from 'react'
import { Icone } from './icones.tsx'

interface Annonce { id: number; texte: string; defaire?: () => void }
let annonce: Annonce | null = null
const suivis = new Set<() => void>()
const poser = (a: Annonce | null) => { annonce = a; suivis.forEach((f) => f()) }

/** Dit ce qui vient d'être fait, quelques secondes, avec de quoi revenir en arrière. */
export const annoncer = (texte: string, defaire?: () => void): void => poser({ id: (annonce?.id ?? 0) + 1, texte, ...(defaire && { defaire }) })

export function Annonces() {
  const a = useSyncExternalStore((f) => { suivis.add(f); return () => suivis.delete(f) }, () => annonce)
  useEffect(() => {
    if (!a) return
    const t = setTimeout(() => { if (annonce === a) poser(null) }, 5000)
    return () => clearTimeout(t)
  }, [a])
  return (
    <div role="status" className="pointer-events-none fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+92px)] z-40 mx-auto max-w-[616px]">
      {a && (
        <div key={a.id} className="touche pointer-events-auto flex min-h-14 animate-[monte_220ms_var(--ease-net)] items-center gap-3 rounded-[20px] bg-surface-3 py-1 pr-1.5 pl-4 shadow-[0_16px_34px_-8px_#000]">
          <Icone nom="valide" taille={20} strokeWidth={3} className="shrink-0 text-accent-texte" />
          <span className="min-w-0 flex-1 text-[15px] leading-snug font-semibold">{a.texte}</span>
          {a.defaire && <button type="button" onClick={() => { a.defaire!(); poser(null) }} className="min-h-12 shrink-0 rounded-[16px] px-4 font-bold text-accent-texte active:bg-surface-2">Annuler</button>}
        </div>
      )}
    </div>
  )
}
