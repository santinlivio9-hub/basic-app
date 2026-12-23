import { useId, type ReactNode } from 'react'

export const FONDS = [{ id: 'braise', nom: 'Braise' }, { id: 'salle', nom: 'Salle' }, { id: 'base', nom: 'Terrain' }, { id: 'plage', nom: 'Plage' }, { id: 'montagne', nom: 'Montagne' }, { id: 'ville', nom: 'Ville, la nuit' }, { id: 'stade', nom: 'Stade' }, { id: 'vestiaire', nom: 'Vestiaire' }, { id: 'neon', nom: 'Salle néon' }, { id: 'rue', nom: 'Street workout' }, { id: 'couchant', nom: 'Coucher de soleil' }, { id: 'desert', nom: 'Désert' }, { id: 'medina', nom: 'Médina' }, { id: 'foret', nom: 'Forêt' }, { id: 'neige', nom: 'Neige' }, { id: 'espace', nom: 'Espace' }] as const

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
    stade: <>
      <defs>{deg('c', ['0', '#0b1836'], ['0.75', '#2b4d86'])}{deg('s', ['0', '#3c9a45'], ['1', '#1f6b2f'])}<radialGradient id={`${u}l`}><stop offset="0" stopColor="#fff" stopOpacity="0.85" /><stop offset="1" stopColor="#cfe3ff" stopOpacity="0" /></radialGradient></defs>
      <rect width="400" height="500" fill={f('c')} />
      <path d="M0 196q200-46 400 0v176H0z" fill="#16203c" /><path d="M0 196q200-46 400 0v12q-200-46-400 0z" fill="#5a6c96" />
      {Array.from({ length: 7 }, (_, r) => Array.from({ length: 27 }, (_, i) => <circle key={`${r}-${i}`} cx={(r % 2) * 7 + i * 15.2} cy={226 + r * 20 - 34 * (1 - (((r % 2) * 7 + i * 15.2) / 200 - 1) ** 2)} r="5.4" fill={['#c33a3a', '#e9e4da', '#3a63b8', '#e8b93c', '#39404f'][(i * 7 + r * 5) % 5]} opacity="0.62" />))}
      <rect y="352" width="400" height="26" fill="#e9ecf2" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={6 + i * 80} y="356" width="68" height="18" rx="2" fill={i % 2 ? '#ff7a14' : '#24407e'} />)}
      {[46, 354].map((x) => <g key={x}><rect x={x - 3} y="76" width="6" height="126" fill="#5f6b85" /><rect x={x - 34} y="42" width="68" height="36" rx="4" fill="#8794b0" />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={x - 22 + (i % 3) * 22} cy={52 + Math.floor(i / 3) * 16} r="6.5" fill="#fff" />)}<circle cx={x} cy="60" r="92" fill={f('l')} /></g>)}
      <rect y="378" width="400" height="122" fill={f('s')} />{[0, 2, 4].map((i) => <path key={i} d={`M${200 + (i - 3) * 60} 378h60l${(i - 2) * 26 + 26} 122h-112z`} fill="#fff" opacity="0.07" />)}
      <path d="M0 412h400" stroke="#fff" strokeWidth="3" opacity="0.8" /><ellipse cx="200" cy="446" rx="150" ry="26" fill="none" stroke="#fff" strokeWidth="3" opacity="0.8" />
    </>,
    vestiaire: <>
      <defs>{deg('m', ['0', '#dfe3e6'], ['1', '#c2c9cf'])}{deg('p', ['0', '#2f5f8f'], ['1', '#24486e'])}{deg('s', ['0', '#8d9298'], ['1', '#5d6268'])}</defs>
      <rect width="400" height="500" fill={f('m')} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${22 + i * 22}h400`} stroke="#aab2b9" strokeWidth="1.5" />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${-10 + i * 70} 92)`}><rect width="66" height="250" rx="3" fill={f('p')} /><path d="M66 3v244" stroke="#163250" strokeWidth="3" />{[0, 1, 2, 3].map((k) => <rect key={k} x="16" y={20 + k * 9} width="34" height="3.6" rx="1.8" fill="#15304c" />)}<rect x="50" y="120" width="6" height="24" rx="3" fill="#c9d2da" /><circle cx="33" cy="78" r="10" fill="#e8edf1" /><path d={`M${29 + (i % 2)} 78h8`} stroke="#24486e" strokeWidth="3" /></g>)}
      <path d="M294 118c10-10 34-10 44 0l-4 96c-10 8-26 8-36 0z" fill="#ff7a14" /><path d="M294 118c10-10 34-10 44 0l-1 14c-12-8-30-8-42 0z" fill="#d95d06" />
      <rect y="396" width="400" height="104" fill={f('s')} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${i * 100} 396L${-100 + i * 150} 500`} stroke="#4d5257" strokeWidth="2" />)}<path d="M0 440h400" stroke="#4d5257" strokeWidth="2" />
      <rect x="-10" y="352" width="420" height="15" rx="4" fill="#b98652" /><rect x="-10" y="363" width="420" height="5" fill="#8b6138" />{[36, 200, 364].map((x) => <rect key={x} x={x - 5} y="367" width="10" height="42" fill="#3c4147" />)}
    </>,
    neon: <>
      <defs>{deg('m', ['0', '#120a24'], ['1', '#2b1246'])}{deg('s', ['0', '#2a1140'], ['1', '#0c0716'])}<radialGradient id={`${u}l`}><stop offset="0" stopColor="#ff2fa0" stopOpacity="0.5" /><stop offset="1" stopColor="#ff2fa0" stopOpacity="0" /></radialGradient><radialGradient id={`${u}b`}><stop offset="0" stopColor="#1fd6ff" stopOpacity="0.45" /><stop offset="1" stopColor="#1fd6ff" stopOpacity="0" /></radialGradient></defs>
      <rect width="400" height="500" fill={f('m')} />
      <g fill="none" stroke="#3c1d5e" strokeWidth="2">{Array.from({ length: 12 }, (_, r) => <path key={r} d={`M0 ${r * 33}h400${Array.from({ length: 6 }, (_, i) => `M${(r % 2) * 34 + i * 68} ${r * 33}v33`).join('')}`} />)}</g>
      <ellipse cx="98" cy="128" rx="150" ry="130" fill={f('l')} /><ellipse cx="312" cy="190" rx="140" ry="140" fill={f('b')} />
      {([['#ff2fa0', 9, 0.35], ['#ffd3ec', 3.4, 1]] as const).map(([c, w, o]) => <g key={c} fill="none" stroke={c} strokeWidth={w} opacity={o} strokeLinecap="round" strokeLinejoin="round"><path d="M58 128h80M52 104v48M40 114v28M144 104v48M156 114v28" /></g>)}
      {([['#1fd6ff', 9, 0.35], ['#d6f8ff', 3.4, 1]] as const).map(([c, w, o]) => <path key={c} d="M322 92l-34 66h28l-14 60 50-78h-30l18-48z" fill="none" stroke={c} strokeWidth={w} opacity={o} strokeLinejoin="round" />)}
      <path d="M0 292h400" stroke="#ff2fa0" strokeWidth="8" opacity="0.35" /><path d="M0 292h400" stroke="#ffd3ec" strokeWidth="2.6" />
      <g fill="#0b0614">{[20, 318].map((x) => <g key={x}><rect x={x} y="250" width="8" height="150" /><rect x={x + 56} y="250" width="8" height="150" /><rect x={x - 16} y="304" width="96" height="7" rx="3" /><circle cx={x - 8} cy="307" r="25" /><circle cx={x + 72} cy="307" r="25" /></g>)}</g>
      <rect y="396" width="400" height="104" fill={f('s')} /><ellipse cx="110" cy="432" rx="130" ry="26" fill={f('l')} /><ellipse cx="300" cy="440" rx="130" ry="26" fill={f('b')} />
    </>,
    rue: <>
      <defs>{deg('c', ['0', '#58a9dd'], ['0.8', '#dbeefa'])}{deg('s', ['0', '#b9674b'], ['1', '#8a4633'])}</defs>
      <rect width="400" height="500" fill={f('c')} />
      <g fill="#a9bccb"><rect y="150" width="86" height="250" /><rect x="92" y="196" width="70" height="204" /><rect x="236" y="176" width="78" height="224" /><rect x="320" y="128" width="80" height="272" /></g>
      <g fill="#dfeaf2" opacity="0.8">{Array.from({ length: 28 }, (_, i) => <rect key={i} x={[10, 34, 58, 104, 128, 250, 274, 298, 332, 356, 378][i % 11]! - 2} y={210 + Math.floor(i / 11) * 34} width="13" height="17" />)}</g>
      <path d="M0 330h400v66H0z" fill="#c9c2b4" /><path d="M0 330h400v7H0z" fill="#e6e0d3" />
      <g fontFamily="Figtree, system-ui, sans-serif" fontWeight="900" fontStyle="italic"><path d="M20 388c8-52 60-50 88-42 30 8 44-10 66 6 14 12-2 34-20 36z" fill="#ff7a14" /><path d="M250 388c2-30 34-48 66-40 34-8 62 12 60 40z" fill="#2fa7c9" /><path d="M42 378l14-24 12 20 14-22 14 24 16-20 14 20" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" /><path d="M276 376l20-20 18 20 18-20 18 20" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" /></g>
      <g stroke="#2e3338" strokeLinecap="round" fill="none"><path d="M34 402V132h98v270M268 402V176h100v226" strokeWidth="9" /><path d="M132 160h136" strokeWidth="6" />{[152, 174, 196, 218, 240].map((x) => <path key={x} d={`M${x} 160v14`} strokeWidth="4" />)}</g>
      <rect y="396" width="400" height="104" fill={f('s')} /><path d="M0 398h400" stroke="#6d3626" strokeWidth="4" /><g fill="#6d3626" opacity="0.5">{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i * 67) % 400} cy={412 + ((i * 29) % 82)} r="2.4" />)}</g>
    </>,
    couchant: <>
      <defs>{deg('c', ['0', '#43236b'], ['0.35', '#c2416d'], ['0.62', '#ff8a4a'], ['0.74', '#ffd27a'])}{deg('e', ['0', '#e06a55'], ['1', '#4a2a63'])}{deg('s', ['0', '#8a4f52'], ['1', '#4a2a3c'])}</defs>
      <rect width="400" height="500" fill={f('c')} /><circle cx="200" cy="306" r="62" fill="#fff0b8" /><circle cx="200" cy="306" r="92" fill="#ffd98a" opacity="0.28" />
      <g fill="#ffb38a" opacity="0.6"><ellipse cx="82" cy="172" rx="78" ry="7" /><ellipse cx="128" cy="188" rx="58" ry="5" /><ellipse cx="318" cy="132" rx="70" ry="7" /><ellipse cx="286" cy="226" rx="66" ry="5" /></g>
      <rect y="318" width="400" height="86" fill={f('e')} />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={150 - i * 6 + (i % 2) * 12} y={324 + i * 11} width={100 + i * 8} height="4" rx="2" fill="#ffe6a3" opacity={0.85 - i * 0.12} />)}
      <path d="M0 400c80-14 150 6 220 0s120-10 180 2v98H0z" fill={f('s')} />
      <g fill="#2a1430"><path d="M346 404c-8-70-2-150-30-222l9-3c30 72 28 150 34 225z" />{[-165, -130, -90, -48, -12, 24].map((a) => <path key={a} d="M0 0C26-18 62-14 86 14 56 2 28 6 0 0z" transform={`translate(320 180) rotate(${a})`} />)}</g>
      <g fill="none" stroke="#2a1430" strokeWidth="3" strokeLinecap="round"><path d="M96 116q8-8 14 0q8-8 14 0M140 92q6-6 11 0q6-6 11 0" /></g>
    </>,
    desert: <>
      <defs>{deg('c', ['0', '#4b9fd8'], ['0.75', '#fbe3bd'])}{deg('d', ['0', '#eeb064'], ['1', '#d18a41'])}{deg('s', ['0', '#f0bd78'], ['1', '#cf8d4a'])}</defs>
      <rect width="400" height="500" fill={f('c')} /><circle cx="86" cy="98" r="32" fill="#fff4cd" />
      <path d="M0 318c70-46 130-52 196-10 60-40 130-44 204 8v90H0z" fill="#e5b479" /><path d="M196 308c-26 24-60 40-120 50h180c-30-12-46-30-60-50z" fill="#c98f52" />
      <path d="M0 372c60-34 150-40 226 4 50-28 110-34 174-10v40H0z" fill={f('d')} /><path d="M226 376c-30 14-80 20-140 22h200c-26-4-46-12-60-22z" fill="#b97635" />
      <g fill="#6f4a2b">{[284, 316, 348].map((x, i) => <g key={x} transform={`translate(${x} ${344 - i * 2}) scale(0.8)`}><path d="M0 0c2-12 8-13 11-4 3-10 10-9 12 2l6-12c1-4 8-4 7 1l-3 1-7 18-3 16h-3l1-14H8L7 22H4L3 8z" /></g>)}</g>
      <rect y="396" width="400" height="104" fill={f('s')} /><g fill="none" stroke="#bb7d3e" strokeWidth="2.4" opacity="0.6">{[414, 434, 456, 480].map((y, i) => <path key={y} d={`M${-20 + i * 14} ${y}q40-9 80 0t80 0t80 0t80 0t80 0t80 0`} />)}</g>
      <g fill="#3f7f4c"><rect x="30" y="306" width="15" height="94" rx="7.5" /><path d="M37 362H18a7 7 0 01-7-7v-20h11v16h15zM38 346h20v-18h11v22a7 7 0 01-7 7H38z" /></g>
    </>,
    medina: <>
      <defs>{deg('c', ['0', '#2f7fc4'], ['0.7', '#f7d9b0'])}{deg('m', ['0', '#e2a472'], ['1', '#c97f4e'])}{deg('s', ['0', '#c9a27c'], ['1', '#8f6a4b'])}</defs>
      <rect width="400" height="500" fill={f('c')} />
      <g fill="#cf8c5c"><rect x="286" y="96" width="52" height="210" /><rect x="280" y="90" width="64" height="12" /><rect x="298" y="58" width="28" height="34" /><path d="M298 58q14-22 28 0z" /></g><path d="M312 44v-14" stroke="#8a5633" strokeWidth="3" /><circle cx="312" cy="30" r="3.4" fill="#e8b93c" /><g fill="#2f8f86">{[116, 150, 184].map((y) => <path key={y} d={`M304 ${y + 22}v-12a8 8 0 0116 0v12z`} />)}</g>
      <path d="M0 230h70v-26h62v40h88v-22h76v32h104v146H0z" fill="#dc9a68" /><path d="M0 268h400v132H0z" fill={f('m')} /><path d="M0 268${Array.from({ length: 20 }, () => 'h10v-10h10v10').join('')}v8H0z" fill="#c97f4e" />
      {([[40, 74], [286, 74]] as const).map(([x, l]) => <g key={x}><path d={`M${x} 398v-62q0-${l / 2 + 12} ${l / 2}-${l / 2 + 12}t${l / 2} ${l / 2 + 12}v62z`} fill="#f1cf9f" /><path d={`M${x + 9} 398v-60q0-${l / 2} ${l / 2 - 9}-${l / 2}t${l / 2 - 9} ${l / 2}v60z`} fill="#1f6f78" /><path d={`M${x + l / 2} 302v96`} stroke="#14525a" strokeWidth="2.4" /><g fill="#e8b93c">{[330, 352, 374].map((y) => <g key={y}><circle cx={x + l / 2 - 13} cy={y} r="2.6" /><circle cx={x + l / 2 + 13} cy={y} r="2.6" /></g>)}</g></g>)}
      <path d="M0 246l96 22v20L0 262zM400 238l-120 32v18l120-28z" fill="#c7402f" /><path d="M24 251l24 6v18l-24-6zM352 251l-24 6v18l24-7z" fill="#f4e6cf" />
      <rect y="396" width="400" height="104" fill={f('s')} /><g fill="none" stroke="#7c5a3e" strokeWidth="2" opacity="0.7">{[418, 442, 470].map((y, r) => <path key={y} d={`M0 ${y}h400${Array.from({ length: 8 }, (_, i) => `M${(r % 2) * 26 + i * 54} ${y - 22 - r * 2}v${22 + r * 2}`).join('')}`} />)}</g>
      <g><path d="M150 402l5-32h26l5 32z" fill="#b2573a" /><g fill="#2f8a4e">{[-70, -40, -10, 20, 50].map((a) => <ellipse key={a} cx="168" cy="346" rx="6" ry="27" transform={`rotate(${a} 168 370)`} />)}</g></g>
    </>,
    foret: <>
      <defs>{deg('c', ['0', '#bfe0b4'], ['1', '#f2f3cf'])}{deg('s', ['0', '#6d7d3c'], ['1', '#3f4a24'])}</defs>
      <rect width="400" height="500" fill={f('c')} /><g fill="#fffbd6" opacity="0.35"><path d="M120-10L40 400h70L190-10zM260-10l-40 410h56L330-10z" /></g>
      <g fill="#94bd8d">{[10, 60, 118, 176, 236, 290, 350, 398].map((x, i) => <path key={x} d={`M${x} ${392}h-6l0-40h-34l22-50h-13l20-46h-10l${21} -${64 + (i % 3) * 16} ${21} ${64 + (i % 3) * 16}h-10l20 46h-13l22 50h-34v40z`} />)}</g>
      <g fill="#5d9462">{[-8, 88, 318, 404].map((x, i) => <path key={x} d={`M${x} 398h-8v-34h-46l28-62h-17l26-58h-13l30-${88 + (i % 2) * 26} 30 ${88 + (i % 2) * 26}h-13l26 58h-17l28 62h-46v34z`} />)}</g>
      {([[24, 26], [352, 32]] as const).map(([x, l]) => <g key={x}><path d={`M${x} -10h${l}l5 412h${-l - 10}z`} fill="#5c4430" /><path d={`M${x + 6} -10l1 408M${x + l - 8} -10l3 408`} stroke="#463322" strokeWidth="3" /></g>)}
      <g fill="#2f6b41"><path d="M-20 60c20-60 130-70 150-10 10 34-40 44-60 30-30 26-90 20-90-20zM420 40c-10-60-110-80-140-20-16 34 30 50 54 32 30 28 90 20 86-12z" /></g>
      <rect y="396" width="400" height="104" fill={f('s')} /><path d="M146 500c10-50 30-80 44-104h30c12 24 40 60 58 104z" fill="#b89a6a" opacity="0.75" />
      <g fill="#4d8a3f">{[6, 70, 106, 290, 330, 386].map((x, i) => <path key={x} d={`M${x} ${406 + (i % 2) * 8}c-8-14-12-20-16-22 10 2 14 8 16 14 0-14-2-22-4-28 8 6 10 18 9 28 3-8 8-14 14-15-5 5-10 13-12 23z`} />)}</g>
      <g><path d="M286 424h7v13h-7z" fill="#f3e9d6" /><path d="M276 426q13-20 27 0z" fill="#d8392e" /><g fill="#fff"><circle cx="285" cy="420" r="2" /><circle cx="294" cy="419" r="2.3" /></g></g>
    </>,
    neige: <>
      <defs>{deg('c', ['0', '#5f8fc4'], ['0.8', '#e6eef8'])}{deg('s', ['0', '#ffffff'], ['1', '#c9d9ec'])}</defs>
      <rect width="400" height="500" fill={f('c')} />
      <path d="M-20 400L84 188l54 88 76-130 84 142 44-56 90 168z" fill="#9db4d3" /><path d="M214 146l-46 80 22-10 18 20 18-22 20 20 22-4zM84 188l-34 68 20-8 14 14 18-14 12 4zM342 232l-26 34 20-4 12 12 16-8z" fill="#fff" />
      <path d="M0 366c80-40 150-20 210-34s130-22 190 8v66H0z" fill="#dfe9f5" />
      <g>{[22, 62, 330, 374].map((x, i) => <g key={x} transform={`translate(${x} ${398 - (i % 2) * 8})`}><path d="M-3 0h6v-12h20l-13-24h7l-12-22h6L0-84l-11 26h6l-12 22h7l-13 24h20z" fill="#2f5b56" /><path d="M0-84l-11 26 6-3 5 5 5-5 6 3zM-17-36l6-10 11 5 11-5 6 10-7-2-10 5-10-5zM-23-12l8-15 15 7 15-7 8 15-9-3-14 6-14-6z" fill="#fff" /></g>)}</g>
      <g transform="translate(246 322)"><path d="M0 74V34h84v40z" fill="#8a5a38" /><path d="M0 48h84M0 61h84" stroke="#6d4529" strokeWidth="2.4" /><path d="M-10 38L42 0l52 38z" fill="#5d3c26" /><path d="M-14 36L42-6l56 42-8 5-48-35-48 35z" fill="#fff" /><rect x="12" y="46" width="18" height="16" fill="#ffd772" /><rect x="48" y="44" width="20" height="30" fill="#4d311e" /><path d="M64 4v-14h10v22z" fill="#6d4529" /></g>
      <rect y="396" width="400" height="104" fill={f('s')} />
      <g fill="#fff">{Array.from({ length: 46 }, (_, i) => <circle key={i} cx={(i * 83) % 400} cy={(i * 57) % 392} r={1.6 + (i % 3)} opacity={0.6 + (i % 4) * 0.1} />)}</g>
    </>,
    espace: <>
      <defs>{deg('c', ['0', '#070a1f'], ['1', '#2a1a4f'])}{deg('s', ['0', '#a9a7b4'], ['1', '#6c6a78'])}<radialGradient id={`${u}l`}><stop offset="0" stopColor="#8f5bff" stopOpacity="0.55" /><stop offset="1" stopColor="#8f5bff" stopOpacity="0" /></radialGradient><radialGradient id={`${u}t`} cx="35%" cy="32%" r="75%"><stop offset="0" stopColor="#67c3ff" /><stop offset="1" stopColor="#123b86" /></radialGradient></defs>
      <rect width="400" height="500" fill={f('c')} /><ellipse cx="250" cy="250" rx="240" ry="110" fill={f('l')} transform="rotate(-24 250 250)" />
      <g fill="#fff">{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(i * 127) % 400} cy={(i * 71) % 390} r={0.8 + (i % 4) * 0.55} opacity={0.5 + (i % 3) * 0.25} />)}</g>
      <circle cx="312" cy="112" r="52" fill={f('t')} /><path d="M276 88c14-16 34-20 46-14 6 10-10 14-12 24s-18 8-22 18-20-8-12-28zM326 118c14-6 30-2 34 6-4 18-16 28-28 32-8-8-14-28-6-38z" fill="#4fae62" /><path d="M268 126q34 14 88-22" fill="none" stroke="#fff" strokeWidth="5" opacity="0.5" strokeLinecap="round" />
      <g transform="rotate(-16 78 170)"><circle cx="78" cy="170" r="24" fill="#e8a458" /><path d="M55 164h46M56 176h44" stroke="#c57f38" strokeWidth="4" /><ellipse cx="78" cy="170" rx="44" ry="9" fill="none" stroke="#f3d9a8" strokeWidth="5" /><path d="M54 165a24 24 0 0148 0z" fill="#e8a458" /></g>
      <path d="M150 60l46 18" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.8" /><circle cx="198" cy="79" r="3.4" fill="#fff" />
      <path d="M0 392c60-16 120 2 190-6s140-10 210 4v110H0z" fill={f('s')} />{([[62, 430, 30], [330, 422, 24], [224, 474, 40], [130, 476, 16], [386, 470, 18]] as const).map(([x, y, r]) => <g key={x}><ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill="#5d5b69" /><path d={`M${x - r} ${y}a${r} ${r * 0.32} 0 002 ${r * 0.1}a${r} ${r * 0.3} 0 00${2 * r - 4} 0a${r} ${r * 0.32} 0 002-${r * 0.1}a${r} ${r * 0.26} 0 01-${2 * r} 0z`} fill="#c9c7d3" /></g>)}
    </>,
  }
  return <svg aria-hidden="true" viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" className={className}>{DECORS[id] ?? DECORS.braise}</svg>
}
