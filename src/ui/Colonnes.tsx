import { useState } from 'react'
import { dateCourte } from '../domaine/dates.ts'
import { nombreFr } from '../domaine/crans.ts'

const L = 340, H = 170, BAS = 24, HAUT = 10
/** Une valeur par semaine, la dernière est la semaine en cours. On pose le doigt sur une colonne pour la lire. */
export function Colonnes({ l, nom, un, plusieurs = `${un}s`, repere = 0, detail }: { l: { lundi: number; valeur: number }[]; nom: string; un: string; plusieurs?: string; repere?: number; detail?: (i: number) => string }) {
  const [vu, voir] = useState(l.length - 1)
  const v = l.map((s) => s.valeur)
  const max = Math.max(1, repere, ...v) * 1.05, pas = L / l.length
  const y = (n: number) => HAUT + (1 - n / max) * (H - HAUT - BAS)
  const moyenne = v.slice(0, -1).reduce((a, b) => a + b, 0) / Math.max(1, v.length - 1)
  return (
    <figure className="carte">
      <figcaption className="flex items-baseline justify-between gap-3" aria-live="polite"><span><span className="chiffres text-[34px]">{nombreFr(v[vu]!, 1)}</span> <span className="text-encre-2">{v[vu]! >= 2 ? plusieurs : un}</span></span><span className="text-[15px] text-encre-2">{vu === l.length - 1 ? 'Cette semaine' : `Du ${dateCourte(l[vu]!.lundi)}`}</span></figcaption>
      {detail && <p className="text-[15px] text-encre-2">{detail(vu)}</p>}
      <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={`${nom} : ${v.map((n) => nombreFr(n, 1)).join(', ')}`} className="mt-1 block w-full touch-pan-y select-none">
        {repere > 0 && <><line x1="0" x2={L} y1={y(repere)} y2={y(repere)} stroke="var(--encre-2)" strokeDasharray="3 4" /><text x={L} y={y(repere) - 5} textAnchor="end" fontSize="12" fill="var(--encre-2)">{repere}</text></>}
        <line x1="0" x2={L} y1={H - BAS} y2={H - BAS} stroke="var(--trait)" />
        {l.map((s, i) => (
          <g key={s.lundi} onPointerDown={() => voir(i)} onPointerEnter={() => voir(i)}>
            <rect x={i * pas} y="0" width={pas} height={H} fill="transparent" />
            {v[i]! > 0 && <path d={`M${i * pas + 4} ${H - BAS}V${Math.min(y(v[i]!) + 4, H - BAS)}q0-4 4-4h${pas - 16}q4 0 4 4V${H - BAS}Z`} fill="var(--accent)" opacity={i === vu ? 1 : 0.5} />}
            {i % 3 === (l.length - 1) % 3 && <text x={i * pas + pas / 2} y={H - 6} textAnchor="middle" fontSize="12" fill="var(--encre-2)">{new Date(s.lundi).toLocaleDateString('fr-FR', { day: 'numeric', month: 'numeric' })}</text>}
          </g>
        ))}
      </svg>
      <p className="mt-1 text-[15px] text-encre-2">Moyenne des semaines passées : <b className="tab text-encre">{nombreFr(moyenne, 1)}</b></p>
    </figure>
  )
}
