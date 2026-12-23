import { useId, type ReactNode } from 'react'

export const FONDS = [{ id: 'braise', nom: 'Braise' }, { id: 'salle', nom: 'Salle' }, { id: 'base', nom: 'Terrain' }, { id: 'plage', nom: 'Plage' }, { id: 'montagne', nom: 'Montagne' }, { id: 'ville', nom: 'Ville, la nuit' }] as const

/** Décor derrière la mascotte : dessiné ici, horizon aux trois quarts. */
export function Fond({ id, className = '' }: { id: string; className?: string }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '')
  const deg = (nom: string, ...c: [string, string][]) => <linearGradient id={`${u}${nom}`} x1="0" y1="0" x2="0" y2="1">{c.map(([o, v]) => <stop key={o} offset={o} stopColor={v} />)}</linearGradient>
  const f = (nom: string) => `url(#${u}${nom})`
  const DECORS: Record<string, ReactNode> = {
    braise: <>
      <defs><radialGradient id={`${u}l`} cx="50%" cy="38%" r="62%"><stop offset="0" stopColor="#d9571a" /><stop offset="0.55" stopColor="#6b2210" /><stop offset="1" stopColor="#1c0d0c" /></radialGradient>{deg('s', ['0', '#4a1c10'], ['1', '#150a0a'])}</defs>
      <rect width="400" height="500" fill={f('l')} /><rect y="396" width="400" height="104" fill={f('s')} /><ellipse cx="200" cy="432" rx="150" ry="24" fill="#ff7a14" opacity="0.2" />
    </>,
    salle: <>
      <defs>{deg('m', ['0', '#5b6370'], ['1', '#8a93a0'])}{deg('s', ['0', '#4b4f57'], ['1', '#25272c'])}</defs>
      <rect width="400" height="500" fill={f('m')} />
      {[20, 148, 276].map((x) => <g key={x}><rect x={x} y="60" width="104" height="190" rx="6" fill="#b9c4d1" opacity="0.5" /><path d={`M${x + 14} 230L${x + 70} 76h18L${x + 32} 230z`} fill="#fff" opacity="0.18" /></g>)}
      <rect y="285" width="400" height="8" fill="#ff7a14" />
      {[0, 1, 2].map((r) => <g key={r}><rect x="0" y={322 + r * 27} width="400" height="6" fill="#2a2c31" />{Array.from({ length: 9 }, (_, i) => <g key={i} fill="#17181b"><rect x={6 + i * 45} y={306 + r * 27} width="11" height="17" rx="3" /><rect x={28 + i * 45} y={306 + r * 27} width="11" height="17" rx="3" /><rect x={15 + i * 45} y={312 + r * 27} width="15" height="5" fill="#8a9099" /></g>)}</g>)}
      <rect y="396" width="400" height="104" fill={f('s')} />
    </>,
    base: <>
      <defs>{deg('c', ['0', '#7dbbe0'], ['0.7', '#e6e2c5'])}{deg('s', ['0', '#c2ae84'], ['1', '#8d7a55'])}</defs>
      <rect width="400" height="500" fill={f('c')} />
      <path d="M0 330C60 280 110 300 160 268s110-10 150 20 60 12 90 22v90H0z" fill="#8b9468" /><path d="M0 366c70-34 130-20 200-30s130 6 200-14v80H0z" fill="#667044" />
      <path d="M20 398v-44l52-34 52 34v44z" fill="#5a6440" /><path d="M58 398l14-46 14 46z" fill="#2c3220" /><path d="M20 354l52-34 52 34" fill="none" stroke="#48522f" strokeWidth="5" />
      <g fill="#4c5432"><path d="M306 398l8-128h36l8 128h-9l-5-84h-24l-5 84z" /><rect x="300" y="238" width="64" height="36" /><path d="M292 238l40-22 40 22z" /></g><rect x="308" y="246" width="48" height="16" fill="#23291a" />
      <rect y="396" width="400" height="104" fill={f('s')} />
      {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={176 + i * 28} cy="392" rx="17" ry="9" fill="#a8946a" stroke="#8a7750" strokeWidth="2" />)}
    </>,
    plage: <>
      <defs>{deg('c', ['0', '#3fb4ee'], ['0.75', '#c9f0ff'])}{deg('e', ['0', '#1a9fc4'], ['1', '#5fd9d4'])}{deg('s', ['0', '#ffe3a6'], ['1', '#f0c077'])}</defs>
      <rect width="400" height="500" fill={f('c')} /><circle cx="318" cy="92" r="34" fill="#fff6cf" />
      <g fill="#fff" opacity="0.85"><ellipse cx="84" cy="110" rx="46" ry="14" /><ellipse cx="112" cy="98" rx="30" ry="15" /></g>
      <rect y="318" width="400" height="90" fill={f('e')} /><path d="M0 398c60-12 110 8 180 0s140-10 220 2v100H0z" fill={f('s')} /><path d="M0 397c60-12 110 8 180 0s140-10 220 2" fill="none" stroke="#fff" strokeWidth="5" opacity="0.8" />
      <path d="M42 404C46 330 40 280 62 214" fill="none" stroke="#9a6a3c" strokeWidth="11" strokeLinecap="round" />
      <g fill="#2f9a56">{[-150, -115, -70, -25, 10, 45].map((a) => <path key={a} d="M0 0C24-16 58-14 80 10 54 0 26 4 0 0z" transform={`translate(62 214) rotate(${a})`} />)}</g>
    </>,
    montagne: <>
      <defs>{deg('c', ['0', '#6aa7e8'], ['0.8', '#f4e3dc'])}{deg('s', ['0', '#7da65a'], ['1', '#4c7238'])}</defs>
      <rect width="400" height="500" fill={f('c')} />
      <path d="M-20 400L110 150l70 120 62-92 180 222z" fill="#7f8fae" /><path d="M110 150l-36 70 22-8 16 18 18-20 22 14zM242 178l-24 36 18-4 14 14 14-14 20 6z" fill="#fff" />
      <path d="M0 400c50-60 90-50 140-70s120 30 260-20v100H0z" fill="#4d7a4e" />
      <g fill="#2f5a3c">{[18, 52, 322, 356, 386].map((x, i) => <path key={x} d={`M${x} ${398 - (i % 2) * 6}l-17 0 9-22h-6l8-20h-5l11-26 11 26h-5l8 20h-6l9 22z`} />)}</g>
      <rect y="396" width="400" height="104" fill={f('s')} />
    </>,
    ville: <>
      <defs>{deg('c', ['0', '#121a3f'], ['0.8', '#7a3d74'])}{deg('s', ['0', '#33304a'], ['1', '#16141f'])}</defs>
      <rect width="400" height="500" fill={f('c')} /><circle cx="92" cy="86" r="24" fill="#fdf1cf" />
      {([[0, 210, 62], [58, 150, 54], [110, 250, 46], [152, 190, 60], [210, 130, 50], [258, 220, 56], [312, 170, 46], [356, 235, 50]] as const).map(([x, y, l], i) => <g key={x}><rect x={x} y={y} width={l} height={400 - y} fill={i % 2 ? '#241f45' : '#1a1735'} />{Array.from({ length: 18 }, (_, k) => (k * 7 + i * 5) % 5 < 2 && <rect key={k} x={x + 9 + (k % 3) * ((l - 18) / 3)} y={y + 16 + Math.floor(k / 3) * 26} width="8" height="12" fill="#ffd27a" />)}</g>)}
      <rect y="396" width="400" height="104" fill={f('s')} />
    </>,
  }
  return <svg aria-hidden="true" viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" className={className}>{DECORS[id] ?? DECORS.braise}</svg>
}
