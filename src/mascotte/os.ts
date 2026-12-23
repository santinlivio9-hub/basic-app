/** Squelette commun aux deux mascottes. Repère : mètres, Y en haut, face à +Z. G = gauche du personnage (+X). */
export type V3 = [number, number, number]

export const OS = ['bassin', 'torse', 'cou', 'tete', 'brasG', 'avantG', 'mainG', 'brasD', 'avantD', 'mainD', 'cuisseG', 'tibiaG', 'piedG', 'cuisseD', 'tibiaD', 'piedD'] as const
export type Os = (typeof OS)[number]
export const PARENT: Record<Os, Os | null> = { bassin: null, torse: 'bassin', cou: 'torse', tete: 'cou', brasG: 'torse', avantG: 'brasG', mainG: 'avantG', brasD: 'torse', avantD: 'brasD', mainD: 'avantD', cuisseG: 'bassin', tibiaG: 'cuisseG', piedG: 'tibiaG', cuisseD: 'bassin', tibiaD: 'cuisseD', piedD: 'tibiaD' }

/** Au repos, les bras s'écartent de 40° : les manches ne collent pas au buste quand on les sculpte. */
const A = (40 * Math.PI) / 180
export const AXE_BRAS: V3 = [Math.sin(A), -Math.cos(A), 0]
export const L_BRAS = 0.165, L_AVANT = 0.15
const le = (p: V3, d: number): V3 => [p[0] + AXE_BRAS[0] * d, p[1] + AXE_BRAS[1] * d, p[2] + AXE_BRAS[2] * d]
export const EPAULE: V3 = [0.178, 0.925, -0.005]
export const COUDE = le(EPAULE, L_BRAS), POIGNET = le(EPAULE, L_BRAS + L_AVANT)
const g = (p: V3): V3 => [-p[0], p[1], p[2]]

/** Crâne commun aux deux têtes : centre et rayons. */
export const CRANE_C: V3 = [0, 1.36, -0.005], CRANE_R: V3 = [0.262, 0.25, 0.246]

export const REPOS: Record<Os, V3> = {
  bassin: [0, 0.58, 0], torse: [0, 0.68, 0], cou: [0, 0.985, -0.01], tete: [0, 1.06, 0],
  brasG: EPAULE, avantG: COUDE, mainG: POIGNET, brasD: g(EPAULE), avantD: g(COUDE), mainD: g(POIGNET),
  cuisseG: [0.088, 0.55, 0], tibiaG: [0.1, 0.31, 0.005], piedG: [0.105, 0.085, -0.005],
  cuisseD: [-0.088, 0.55, 0], tibiaD: [-0.1, 0.31, 0.005], piedD: [-0.105, 0.085, -0.005],
}

/** Segments qui attirent la peau : os, extrémités, rayon moyen. */
const SEG: [Os, V3, V3, number][] = [
  ['bassin', [0, 0.56, 0], [0, 0.62, 0], 0.13], ['torse', [0, 0.74, 0], [0, 0.88, 0], 0.14], ['cou', [0, 0.985, -0.01], [0, 1.03, -0.01], 0.06], ['tete', [0, 1.15, 0], [0, 1.4, 0], 0.24],
  ['brasG', le(EPAULE, 0.02), le(EPAULE, L_BRAS - 0.01), 0.06], ['avantG', le(COUDE, 0.01), le(COUDE, L_AVANT - 0.01), 0.048], ['mainG', le(POIGNET, 0.01), le(POIGNET, 0.08), 0.035],
  ['cuisseG', [0.09, 0.52, 0], [0.1, 0.33, 0.005], 0.075], ['tibiaG', [0.1, 0.29, 0.005], [0.105, 0.1, 0], 0.055], ['piedG', [0.105, 0.05, 0], [0.115, 0.03, 0.1], 0.045],
]
const LIENS: Record<string, string[]> = { bassin: ['torse', 'cuisseG'], torse: ['bassin', 'cou', 'brasG'], cou: ['torse', 'tete'], tete: ['cou'], brasG: ['torse', 'avantG'], avantG: ['brasG', 'mainG'], mainG: ['avantG'], cuisseG: ['bassin', 'tibiaG'], tibiaG: ['cuisseG', 'piedG'], piedG: ['tibiaG'] }
const RAIDEUR: Record<string, number> = { torse: 0.03, bassin: 0.03, cou: 0.018, tete: 0.012 }

/** Quatre os au plus par sommet, avec leur part. `robe` : le tissu tendu entre les jambes se partage sur toute sa largeur. */
export function poids(x: number, y: number, z: number, robe = false): { o: number; p: number }[] {
  const X = Math.abs(x)
  const d = SEG.map(([, a, b, r]) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [X - a[0], y - a[1], z - a[2]]
    const h = Math.min(1, Math.max(0, (q[0]! * u[0]! + q[1]! * u[1]! + q[2]! * u[2]!) / (u[0]! ** 2 + u[1]! ** 2 + u[2]! ** 2)))
    return Math.hypot(q[0]! - u[0]! * h, q[1]! - u[1]! * h, q[2]! - u[2]! * h) - r
  })
  // Le crâne est large : sans cette retenue, il attire les cols et les épaules, qui se cassent quand la tête penche.
  d[SEG.findIndex((e) => e[0] === 'tete')]! += 4 * Math.max(0, 1.09 - y)
  // Un habit ample à la taille passe près de l'avant-bras qui pend : il ne le suit pas pour autant.
  const loin = 6 * Math.max(0, (EPAULE[0] - X) * -AXE_BRAS[1] + (EPAULE[1] - y) * AXE_BRAS[0] - 0.088)
  if (loin) SEG.forEach((e, i) => { if (/^(bras|avant|main)/.test(e[0])) d[i]! += loin })
  // Les fesses restent au bassin : si elles suivaient la cuisse, elles feraient une pointe sous le corps en squat ou assis.
  if (z < 0 && y > 0.44) d[SEG.findIndex((e) => e[0] === 'cuisseG')]! += 1.2 * Math.min(0.1, y - 0.44) * Math.min(1, -z / 0.06)
  let j = 0
  d.forEach((v, i) => { if (v < d[j]!) j = i })
  const nom = SEG[j]![0]
  const k = RAIDEUR[nom] ?? 0.016
  const l = d.map((v, i) => ({ o: SEG[i]![0], p: i === j || LIENS[nom]!.includes(SEG[i]![0]) ? Math.exp(-(v - d[j]!) / k) : 0 }))
  // Près de l'axe, les deux côtés se partagent la peau : pas de couture entre les jambes.
  const autre = Math.max(0, 0.5 - X / (robe && y < 0.6 ? 0.17 : 0.05))
  const r: { o: Os; p: number }[] = []
  for (const { o, p } of l) {
    if (!p) continue
    if (!o.endsWith('G')) { r.push({ o, p }); continue }
    const n = o.slice(0, -1), memes = x >= 0 ? 'G' : 'D', opp = x >= 0 ? 'D' : 'G'
    r.push({ o: `${n}${memes}` as Os, p: p * (1 - autre) })
    if (autre) r.push({ o: `${n}${opp}` as Os, p: p * autre })
  }
  r.sort((a, b) => b.p - a.p)
  const q = r.slice(0, 4), s = q.reduce((t, e) => t + e.p, 0)
  return q.map((e) => ({ o: OS.indexOf(e.o), p: e.p / s }))
}
