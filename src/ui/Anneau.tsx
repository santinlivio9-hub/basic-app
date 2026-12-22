import type { ReactNode } from 'react'

/** Anneau de progression. Au-delà de 100 %, un second passage plus clair montre le dépassement. */
export function Anneau({ part, taille, trait, children, nom }: { part: number; taille: number; trait: number; children?: ReactNode; nom: string }) {
  const r = (taille - trait) / 2, tour = 2 * Math.PI * r
  const arc = (v: number, couleur: string) => v > 0 && <circle cx={taille / 2} cy={taille / 2} r={r} fill="none" stroke={couleur} strokeWidth={trait} strokeLinecap="round" strokeDasharray={`${Math.min(1, v) * tour} ${tour}`} transform={`rotate(-90 ${taille / 2} ${taille / 2})`} className="transition-[stroke-dasharray] duration-250" />
  return (
    <div role="img" aria-label={nom} className="relative grid shrink-0 place-items-center" style={{ width: taille, height: taille }}>
      <svg width={taille} height={taille} aria-hidden="true" className="absolute inset-0">
        <circle cx={taille / 2} cy={taille / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={trait} />
        {arc(part, 'var(--accent)')}
        {arc(part - 1, 'var(--encre)')}
      </svg>
      <div aria-hidden="true" className="relative text-center leading-none">{children}</div>
    </div>
  )
}
