import type { Mouvement } from './montage.ts'
import type { Cote } from '../mannequin/squelette.ts'
import { autre, CAOUTCHOUC, CAPOT, CHASSIS, CHROME, glisse, Matrix4, melange, type Modele, Montage, type Piece, plan, point, type Pose, REGLAGE, tourne, v, Vector3, X, Y, Z } from './montage.ts'
import { epaule } from './outils.ts'

/** Cardio : le mouvement tourne en rond, et le côté droit a un demi-tour de retard. */

const TOUR = 2 * Math.PI
const demi = (t: number) => (t + 0.5) % 1

/** Le même geste de l'autre côté du corps. */
const cote = (c: Cote): Cote => ({
  main: { prise: autre(c.main.prise), pouce: autre(c.main.pouce), dir: autre(c.main.dir) }, coude: autre(c.coude),
  pied: { appui: autre(c.pied.appui), dir: autre(c.pied.dir), dessus: autre(c.pied.dessus) }, genou: autre(c.genou),
  ...(c.epaule ? { epaule: c.epaule } : {}),
})
type Tronc = Omit<Pose, keyof Cote | 'droite'> & Pick<Pose, 'epaule'>
const deuxCotes = (tronc: Tronc, g: (t: number) => Cote, t: number): Pose => ({ ...tronc, ...g(t), droite: cote(g(demi(t))) })
const epauleDe = (tronc: Tronc, pied: Vector3) => epaule({ ...tronc, pied: { appui: pied, dir: Z, dessus: Y }, genou: Z })

/** Console : écran incliné vers l'utilisateur, boutons blancs. `n` est la direction de l'écran. */
function console3(p: Piece, c: Vector3, n: Vector3, l = 0.4, h = 0.26) {
  const M = plan(c, n, Y), en = (x: number, y: number, z: number) => v(x, y, z).applyMatrix4(M)
  p.bloc(M, l, h, 0.045, 0.018, CAPOT)
  p.plaque(M.clone().setPosition(en(0, 0.025, 0.0225)), l * 0.78, h * 0.6, 0.003, 0.008, CAOUTCHOUC)
  p.plaque(M.clone().setPosition(en(0, h * 0.24, 0.026)), l * 0.66, 0.006, 0.002, 0.001, CHASSIS)
  for (const x of [-0.28, -0.1, 0.1, 0.28]) p.plaque(M.clone().setPosition(en(x * l, 0, 0.026)), l * 0.12, h * 0.2, 0.002, 0.004, CHROME)
  p.reglage(() => { for (const x of [-0.36, -0.22, 0.22, 0.36]) p.cylindre(en(x * l, -h * 0.38, 0.024), n, 0.011, 0.01, REGLAGE, 0.003, 18) })
  p.cylindre(en(0, -h * 0.38, 0.024), n, 0.014, 0.01, CHASSIS, 0.003, 18)
}

/** Courbe fermée passant par des repères [moment, ...valeurs], sans à-coup. */
function courbe(reperes: number[][], t: number): number[] {
  const n = reperes.length
  let i = 0
  while (i < n - 1 && reperes[i + 1]![0]! <= t) i++
  const de = (k: number) => reperes[((k % n) + n) % n]!, moment = (k: number) => de(k)[0]! + Math.floor(k / n)
  const a = moment(i), b = moment(i + 1), h = b - a, u = (t - a) / h
  return de(i).slice(1).map((_, j) => {
    const f = (k: number) => de(k)[j + 1]!
    const pente = (k: number) => (f(k + 1) - f(k - 1)) / (moment(k + 1) - moment(k - 1))
    const u2 = u * u, u3 = u2 * u
    return f(i) * (2 * u3 - 3 * u2 + 1) + pente(i) * h * (u3 - 2 * u2 + u) + f(i + 1) * (3 * u2 - 2 * u3) + pente(i + 1) * h * (u3 - u2)
  })
}

export function tapisCourse(): Modele {
  const sol = 0.19
  // Moment, avancée, hauteur, pointe vers le bas.
  const pas = [[0, 0.25, 0.012, -0.1], [0.1, 0.14, 0, 0], [0.25, -0.04, 0, 0.0], [0.38, -0.2, 0.03, 0.28], [0.5, -0.36, 0.11, 0.85], [0.62, -0.38, 0.27, 1.2], [0.75, -0.13, 0.27, 0.8], [0.88, 0.18, 0.1, 0.1]]
  const tronc = (t: number): Tronc => ({ bassin: v(0, sol + 0.868 + 0.018 * Math.cos(2 * TOUR * (t - 0.42)), 0), penche: 0.12, lombaires: 0.02, thorax: 0.02, cou: -0.08, tete: -0.04, epaule: { haut: 0, avant: 0 } })
  const g = (t: number, T: Tronc): Cote => {
    const [z, y, p] = courbe(pas, t) as [number, number, number]
    const bas = 0.135 * Math.abs(Math.sin(p)), S = epauleDe(T, v(0.09, sol, 0))
    const a = -0.1 - 0.6 * Math.cos(TOUR * (t - 0.02)), q = a + 1.5, u = v(-0.18, -Math.cos(q), Math.sin(q)).normalize()
    const E = S.clone().add(v(0.05, -Math.cos(a) * 0.285, Math.sin(a) * 0.285))
    return {
      main: { prise: E.addScaledVector(u, 0.32), pouce: v(0.1, Math.sin(q), Math.cos(q)), dir: u }, coude: v(0.35, -0.4, -1),
      pied: { appui: v(0.085, sol + Math.max(y, bas), z), dir: v(0.04, -Math.sin(p), Math.cos(p)), dessus: v(0, Math.cos(p), Math.sin(p)) }, genou: v(0.02, 0.15, 1),
    }
  }
  const k = new Montage((t) => { const T = tronc(t); return deuxCotes(T, (x) => g(x, T), t) })
  // Plateau, bande et glissières.
  k.fixe.bloc(plan(v(0, sol - 0.012, 0.02), Y, Z), 0.54, 1.62, 0.024, 0.01, CAOUTCHOUC)
  k.fixe.bloc(plan(v(0, sol - 0.05, 0.02), Y, Z), 0.5, 1.5, 0.05, 0.008, CAPOT)
  for (const z of [-0.8, 0.84]) k.fixe.cylindre(v(0, sol - 0.042, z), X, 0.042, 0.56, CAOUTCHOUC, 0.006, 28)
  for (const s of [-1, 1]) {
    k.fixe.bloc(plan(v(s * 0.335, sol - 0.035, 0.0), Y, Z), 0.11, 1.74, 0.09, 0.014, CHASSIS)
    for (let i = 0; i < 9; i++) k.fixe.plaque(plan(v(s * 0.335, sol + 0.0102, -0.68 + i * 0.15), Y, Z), 0.075, 0.09, 0.002, 0.004, CAPOT)
    k.fixe.bloc(plan(v(s * 0.335, sol - 0.04, -0.86), Y, Z), 0.12, 0.07, 0.1, 0.014, CAPOT)
    k.fixe.tube([v(s * 0.36, 0.06, 0.78), v(s * 0.36, 1.1, 0.6), v(s * 0.36, 1.32, 0.58)], CHASSIS, { l: 0.06, h: 0.1, haut: Z, conge: 0.12 })
    k.fixe.barre([v(s * 0.36, 1.06, 0.58), v(s * 0.36, 1.08, 0.5), v(s * 0.36, 1.06, 0.12), v(s * 0.36, 0.94, 0.08)], 0.018, CHROME, 0.05, 16)
    k.fixe.poignee(v(s * 0.36, 1.069, 0.29), v(0, 0.02, 0.38), 0.3, 0.021)
    k.fixe.reglage(() => { k.fixe.bloc(plan(v(s * 0.36, 1.1, 0.5), Y, Z), 0.032, 0.07, 0.022, 0.006, REGLAGE) })
    k.fixe.patin(s * 0.33, -0.8); k.fixe.patin(s * 0.33, 0.78)
    k.fixe.cylindre(v(s * 0.3, 0.05, 0.94), X, 0.045, 0.03, CAOUTCHOUC, 0.006, 24)
  }
  for (const z of [-0.8, 0.78]) k.fixe.tube([v(-0.33, 0.055, z), v(0.33, 0.055, z)], CHASSIS, { l: 0.06, h: 0.05 })
  k.fixe.bloc(plan(v(0, sol + 0.02, 0.9), v(0, 1, -0.12), Z), 0.6, 0.28, 0.17, 0.045, CAPOT)
  k.fixe.plaque(plan(v(0, sol + 0.107, 0.89), v(0, 1, -0.12), Z), 0.34, 0.02, 0.002, 0.001, CHASSIS)
  k.fixe.tube([v(-0.36, 1.2, 0.585), v(0.36, 1.2, 0.585)], CHASSIS, { l: 0.06, h: 0.06 })
  console3(k.fixe, v(0, 1.32, 0.57), v(0, 0.45, -1), 0.6, 0.32)
  // Vérin de pente.
  k.fixe.reglage(() => { k.fixe.barre([v(0, 0.05, 0.62), v(0, 0.13, 0.72)], 0.016, REGLAGE, 0, 14) })
  // Repères de la bande : ils avancent d'un pas entier par tour.
  const pasBande = 0.27
  const bande = k.mobile(glisse((t) => v(0, 0, -pasBande * ((4 * t) % 1))))
  for (let i = 0; i < 5; i++) bande.plaque(plan(v(0, sol + 0.0002, -0.46 + i * pasBande), Y, Z), 0.5, 0.012, 0.0006, 0.0002, CAPOT)
  return k.modele({ reglages: ['Vitesse', 'Pente'], azimut: -128, mainsLibres: true, piedsLibres: true, cycle: 0.8 })
}

/** Pédalier : deux manivelles, des pédales qui restent dans l'axe du pied. */
function pedalier(k: Montage, C: Vector3, R: number, incline: number, x: number, sens = 1) {
  const angle = (t: number) => sens * TOUR * t
  const m = tourne(C, X, angle)
  const p = k.mobile(m)
  p.cylindre(C, X, 0.03, 2 * x - 0.1, CHROME, 0.004, 24)
  const pedale = (t: number) => { const a = angle(t); return v(x, C.y + R * Math.cos(a), C.z + R * Math.sin(a)) }
  const u = v(0, Math.cos(incline), Math.sin(incline)), av = v(0, -Math.sin(incline), Math.cos(incline))
  for (const s of [1, -1]) {
    const xi = s * (x - 0.066), b = v(xi, C.y + s * R, C.z)
    p.tube([v(xi, C.y, C.z), b], CHROME, { l: 0.018, h: 0.034, haut: X, bouts: false })
    for (const c of [v(xi, C.y, C.z), b]) p.cylindre(c, X, 0.024, 0.022, CHROME, 0.004, 24)
    const f = (t: number) => { const q = pedale(s > 0 ? t : demi(t)); return v(s * x, q.y, q.z) }
    const p0 = f(0), d = k.mobile(glisse((t) => f(t).sub(p0)))
    d.cylindre(v(s * (x - 0.03), p0.y, p0.z), X, 0.009, 0.07, CHROME, 0.001, 14)
    d.bloc(plan(p0, u, av), 0.1, 0.11, 0.026, 0.008, CAOUTCHOUC)
    d.plaque(plan(p0.clone().addScaledVector(u, 0.0131), u, av), 0.07, 0.012, 0.0012, 0.0004, CHASSIS)
  }
  return (t: number): Cote['pied'] => ({ appui: pedale(t).addScaledVector(u, 0.0145), dir: av.clone(), dessus: u.clone() })
}

/** Carter lenticulaire du volant, avec son enjoliveur orange. */
function carter(p: Piece, C: Vector3, r: number, e: number) {
  p.revolution(C.clone().add(v(-e / 2, 0, 0)), X, [[0.001, 0], [r * 0.7, 0], [r * 0.95, e * 0.16], [r, e * 0.32], [r, e * 0.68], [r * 0.95, e * 0.84], [r * 0.7, e], [0.001, e]], CAPOT, 56)
  for (const s of [1, -1]) p.revolution(C.clone().add(v(s * (e / 2 - 0.002), 0, 0)), v(s, 0, 0), [[r * 0.5, 0], [r * 0.5, 0.005], [r * 0.6, 0.005], [r * 0.6, 0]], CHASSIS, 48)
}

export function veloDroit(): Modele {
  const C = v(0, 0.37, 0.1), G = v(0.21, 1.17, 0.38)
  const T: Tronc = { bassin: v(0, 1.05, -0.16), penche: 0.36, lombaires: 0.04, thorax: 0.06, cou: -0.2, tete: -0.1, epaule: { haut: 0, avant: 0.02 } }
  let pied: (t: number) => Cote['pied'] = () => ({ appui: v(0.13, 0.4, 0.1), dir: Z, dessus: Y })
  const k = new Montage((t) => deuxCotes(T, (x) => ({ main: { prise: G.clone(), pouce: v(-0.3, 0.75, 0.6), dir: v(0, -0.35, 1) }, coude: v(0.5, -0.8, -0.6), pied: pied(x), genou: v(0.05, 0.3, 1) }), t))
  pied = pedalier(k, C, 0.165, 0, 0.13)
  const s = k.coussin(k.fixe, { centre: v(0, 0.98, -0.215), vers: v(0, 1, 0.05), haut: Z, l: 0.23, h: 0.23, e: 0.06, affine: 0.35, bombe: 0.012, mou: 0.018, recul: 0.2 })
  // Bâti.
  for (const z of [-0.5, 0.62]) k.longeron([-0.27, z], [0.27, z])
  k.longeron([0, -0.5], [0, 0.62], false)
  k.fixe.tube([v(0, 0.06, -0.24), v(0, 0.66, -0.2)], CHASSIS, { l: 0.07, h: 0.1, haut: Z, bouts: true })
  k.fixe.reglage(() => {
    k.fixe.tube([v(0, 0.6, -0.204), s.dos.clone().add(v(0, -0.01, 0))], REGLAGE, { l: 0.04, h: 0.06, haut: Z })
    k.fixe.molette(v(0.036, 0.58, -0.205), X)
  })
  for (let y = 0.7; y < s.dos.y - 0.04; y += 0.03) k.fixe.plaque(plan(v(0.0205, y, -0.2), X, Y), 0.022, 0.003, 0.0006, 0.0002, CAPOT)
  carter(k.fixe, v(0, 0.4, 0.3), 0.25, 0.1)
  carter(k.fixe, C, 0.12, 0.112)
  k.fixe.tube([v(0, 0.42, -0.2), v(0, 0.4, 0.1)], CHASSIS, { l: 0.05, h: 0.09 })
  k.fixe.tube([v(0, 0.06, 0.46), v(0, 0.7, 0.46), v(0, 1.12, 0.41)], CHASSIS, { l: 0.07, h: 0.1, haut: Z, conge: 0.2 })
  k.fixe.barre([v(-0.21, 1.27, 0.55), v(-0.21, 1.15, 0.33), v(-0.12, 1.1, 0.4), v(0.12, 1.1, 0.4), v(0.21, 1.15, 0.33), v(0.21, 1.27, 0.55)], 0.0155, CHROME, 0.05, 16)
  for (const q of [-1, 1]) k.fixe.poignee(v(q * G.x, G.y + 0.0, G.z - 0.013), v(0, 0.12, 0.22), 0.17, 0.019)
  k.fixe.bloc(plan(v(0, 1.12, 0.41), Y, Z), 0.09, 0.1, 0.06, 0.012, CAPOT)
  k.fixe.tube([v(0, 1.12, 0.42), v(0, 1.3, 0.47)], CHASSIS, { l: 0.05, h: 0.06, haut: Z })
  console3(k.fixe, v(0, 1.36, 0.46), v(0, 0.7, -1), 0.34, 0.24)
  k.fixe.cylindre(v(0.0, 0.07, 0.7), X, 0.03, 0.3, CAOUTCHOUC, 0.006, 20)
  return k.modele({ reglages: ['Selle', 'Résistance'], azimut: -56, cycle: 1.1 })
}

export function veloSemiAllonge(): Modele {
  const C = v(0, 0.44, 0.67), G = v(0.29, 0.6, 0.05)
  const T: Tronc = { bassin: v(0, 0.56, -0.08), penche: -0.42, lombaires: 0, thorax: 0.02, cou: 0.12, tete: 0.1, epaule: { haut: 0, avant: 0.01 } }
  let pied: (t: number) => Cote['pied'] = () => ({ appui: v(0.13, 0.44, 0.67), dir: Y, dessus: v(0, 0, -1) })
  const k = new Montage((t) => deuxCotes(T, (x) => ({ main: { prise: G.clone(), pouce: v(0, 0.1, 1), dir: v(0, -1, 0.15) }, coude: v(0.4, 0, -1), pied: pied(x), genou: v(0.05, 1, 0.3) }), t))
  pied = pedalier(k, C, 0.15, -1.0, 0.13)
  const a = k.siege({ l: 0.4, h: 0.34, z: -0.02, reglage: true, colonne: false }), d = k.dossier({ bas: 0.06, haut: 0.56, l: 0.36, reglage: true })
  // Rail incliné du siège.
  k.fixe.tube([v(0, 0.24, -0.62), v(0, 0.3, 0.5)], CHASSIS, { l: 0.08, h: 0.1, bouts: true })
  for (const s of [-1, 1]) k.fixe.barre([v(s * 0.05, 0.3, -0.58), v(s * 0.05, 0.35, 0.3)], 0.012, CHROME, 0, 14)
  k.fixe.bloc(plan(v(0, 0.36, -0.06), v(0, 1, -0.05), Z), 0.16, 0.28, 0.06, 0.012, CAPOT)
  k.fixe.tube([v(0, 0.38, -0.06), v(0, a.dos.y, -0.06)], CHASSIS, { l: 0.09, h: 0.12, haut: Z })
  k.fixe.tube([v(0, a.dos.y - 0.03, -0.02), v(0, a.dos.y - 0.03, -0.3), d.dos], CHASSIS, { l: 0.05, h: 0.06, conge: 0.08 })
  k.fixe.reglage(() => { k.fixe.barre([v(0.06, 0.36, 0.04), v(0.26, 0.38, 0.06), v(0.26, 0.4, 0.12)], 0.01, REGLAGE, 0.03, 14) })
  for (const s of [-1, 1]) {
    k.fixe.barre([v(s * 0.05, 0.38, -0.04), v(s * 0.29, 0.38, -0.04), v(s * 0.29, G.y, -0.04), v(s * 0.29, G.y, 0.14)], 0.0145, CHROME, 0.05, 16)
    k.fixe.poignee(v(s * G.x, G.y, G.z + 0.01), Z, 0.15, 0.018)
  }
  k.longeron([-0.28, -0.56], [0.28, -0.56]); k.longeron([-0.28, 0.86], [0.28, 0.86]); k.longeron([0, -0.56], [0, 0.86], false)
  k.fixe.tube([v(0, 0.06, -0.52), v(0, 0.24, -0.52)], CHASSIS, { l: 0.07, h: 0.09, haut: Z })
  k.fixe.tube([v(0, 0.06, 0.46), v(0, 0.32, 0.46)], CHASSIS, { l: 0.07, h: 0.09, haut: Z })
  carter(k.fixe, v(0, 0.42, 0.84), 0.23, 0.1); carter(k.fixe, C, 0.12, 0.112)
  k.fixe.tube([v(0, 0.1, 0.96), v(0, 0.72, 1.0), v(0, 1.08, 0.88)], CHASSIS, { l: 0.07, h: 0.09, haut: Z, conge: 0.2 })
  k.fixe.barre([v(-0.24, 1.0, 0.72), v(-0.22, 0.98, 0.87), v(0.22, 0.98, 0.87), v(0.24, 1.0, 0.72)], 0.0145, CHROME, 0.05, 16)
  console3(k.fixe, v(0, 1.14, 0.84), v(0, 0.25, -1), 0.36, 0.26)
  return k.modele({ reglages: ['Siège', 'Résistance'], azimut: -58, cycle: 1.2 })
}

/** Elliptique : une bielle tourne derrière et roule devant, le pied décrit donc une vraie ellipse. */
export function elliptique(): Modele {
  const C = v(0, 0.4, -0.74), R = 0.19, L = 1.2, x = 0.15, yr = 0.2
  const bielle = (t: number) => {
    const a = TOUR * t, A = v(x, C.y + R * Math.cos(a), C.z + R * Math.sin(a)), dy = yr - A.y
    const B = v(x, yr, A.z + Math.sqrt(L * L - dy * dy)), d = B.clone().sub(A).normalize()
    return { A, B, M: new Matrix4().makeBasis(X, v(0, d.z, -d.y), d).setPosition(A) }
  }
  const inv = bielle(0).M.invert()
  const mg: Mouvement = (t) => bielle(t).M.multiply(inv)
  const semelle = v(0, 0.075, 0.71)
  const pied = (t: number): Cote['pied'] => {
    const M = bielle(t).M, o = new Vector3().setFromMatrixPosition(M), dir = Z.clone().transformDirection(M), haut = Y.clone().transformDirection(M)
    return { appui: semelle.clone().applyMatrix4(M), dir: dir.multiplyScalar(1).add(v(0, 0, 0)), dessus: haut.clone().sub(o.multiplyScalar(0)) }
  }
  // Le bras oscille avec le rouleau : la poignée recule quand le pied avance.
  const P = v(0.27, 0.98, 0.52), z0 = C.z + Math.sqrt(L * L - (yr - C.y) ** 2)
  const ang = (t: number) => -Math.atan2(bielle(t).B.z - z0, P.y - yr)
  const mb: Mouvement = (t) => tourne(P, X, ang(t))(1)
  const G = v(0.25, 1.36, 0.4)
  const T = (t: number): Tronc => ({ bassin: v(0, 1.16 + 0.012 * Math.cos(2 * TOUR * t), -0.06), penche: 0.08, lombaires: 0, thorax: 0.03, cou: -0.04, tete: -0.02, epaule: { haut: 0, avant: 0.02 } })
  const g = (t: number): Cote => { const M = mb(t); return { main: { prise: point(M, G), pouce: v(-0.1, 1, 0.12).transformDirection(M), dir: v(0, -0.1, 1).transformDirection(M) }, coude: v(0.5, -1, -0.3), pied: pied(t), genou: v(0.04, 0.2, 1) } }
  const k = new Montage((t) => deuxCotes(T(t), g, t))
  const miroir = (m: Mouvement): Mouvement => (t) => { const S = new Matrix4().makeScale(-1, 1, 1); return S.clone().multiply(m(demi(t))).multiply(S) }
  for (const s of [1, -1]) {
    const e = (p: Vector3) => (s > 0 ? p : autre(p))
    // Chaque côté est dessiné dans sa position au départ, puis suit son propre mouvement.
    const b = k.mobile(s > 0 ? mg : miroir(mg)), M0 = bielle(0).M, f = (y: number, z: number, dx = 0) => e(v(dx, y, z).applyMatrix4(M0))
    b.tube([f(0, 0), f(0, L)], CHASSIS, { l: 0.045, h: 0.06 })
    const haut = f(1, 0).sub(f(0, 0)), dir = f(0, 1).sub(f(0, 0))
    b.bloc(plan(f(0.052, 0.71), haut, dir), 0.15, 0.4, 0.046, 0.016, CAPOT)
    b.bloc(plan(f(0.09, 0.925), dir, haut), 0.15, 0.07, 0.014, 0.006, CAPOT)
    for (let i = 0; i < 7; i++) b.plaque(plan(f(0.0751, 0.56 + i * 0.05), haut, dir), 0.12, 0.014, 0.001, 0.0004, CAOUTCHOUC)
    b.cylindre(f(0, 0), X, 0.036, 0.06, CAPOT, 0.006, 24)
    b.cylindre(f(0, L), X, 0.045, 0.05, CAOUTCHOUC, 0.008, 28)
    const l = k.mobile(s > 0 ? mb : miroir(mb))
    l.barre([e(v(0.27, 0.27, 0.52)), e(P), e(v(0.27, 1.2, 0.48)), e(v(0.25, 1.28, 0.415)), e(v(0.25, 1.5, 0.375))], 0.0185, CHROME, 0.08, 18)
    l.poignee(e(v(G.x, 1.385, 0.396)), v(0, 0.22, -0.04), 0.2, 0.021)
    l.palier(e(P), X, 0.036, 0.06)
    k.fixe.tube([e(v(0.05, P.y, P.z + 0.02)), e(v(0.24, P.y, P.z))], CHASSIS, { l: 0.05, h: 0.05 })
    // Rampe du rouleau.
    k.fixe.tube([e(v(x, yr - 0.062, 0.14)), e(v(x, yr - 0.062, 0.76))], CHASSIS, { l: 0.09, h: 0.034, bouts: true })
    for (const dx of [-0.04, 0.04]) k.fixe.barre([e(v(x + dx, yr - 0.045, 0.16)), e(v(x + dx, yr - 0.045, 0.74))], 0.006, CHROME, 0, 10)
  }
  const vm = k.mobile(tourne(C, X, (t) => TOUR * t))
  vm.cylindre(C, X, 0.03, 0.2, CHROME, 0.004, 24)
  for (const s of [1, -1]) {
    vm.tube([v(s * 0.1, C.y, C.z), v(s * 0.1, C.y + s * R, C.z)], CHROME, { l: 0.022, h: 0.045, haut: X })
    vm.cylindre(v(s * 0.115, C.y + s * R, C.z), X, 0.022, 0.05, CHROME, 0.004, 20)
  }
  carter(k.fixe, v(0, C.y, C.z), 0.3, 0.13)
  k.fixe.bloc(plan(v(0, 0.14, C.z), Y, Z), 0.16, 0.42, 0.18, 0.03, CAPOT)
  k.longeron([-0.3, -0.98], [0.3, -0.98]); k.longeron([-0.3, 0.72], [0.3, 0.72]); k.longeron([0, -0.98], [0, 0.72], false)
  k.fixe.tube([v(0, 0.06, 0.64), v(0, 0.98, 0.56), v(0, 1.3, 0.5)], CHASSIS, { l: 0.08, h: 0.11, haut: Z, conge: 0.2 })
  k.fixe.barre([v(-0.13, 1.12, 0.36), v(-0.12, 1.14, 0.52), v(0.12, 1.14, 0.52), v(0.13, 1.12, 0.36)], 0.015, CHROME, 0.05, 16)
  console3(k.fixe, v(0, 1.4, 0.47), v(0, 0.35, -1), 0.36, 0.28)
  return k.modele({ reglages: ['Résistance'], azimut: -56, cycle: 1.5 })
}

/** Rameur : jambes, puis buste, puis bras. */
export function rameur(): Modele {
  const lisse = (x: number) => { const q = Math.min(1, Math.max(0, x)); return q * q * (3 - 2 * q) }
  const n = v(0, 0.72, -0.7).normalize(), av = v(0, 0.7, 0.72).normalize(), A = v(0.12, 0.3, 0.66)
  const chaine = v(0, 0.66, 0.98)
  const tronc = (t: number): Tronc => { const j = lisse(t / 0.7), b = lisse((t - 0.25) / 0.6); return { bassin: v(0, 0.47, melange(0.14, -0.27, j)), penche: melange(0.5, -0.36, b), lombaires: melange(0.1, 0, b), thorax: melange(0.08, 0, b), cou: melange(-0.2, 0.1, b), tete: melange(-0.12, 0.06, b), epaule: { haut: 0, avant: melange(0.04, -0.03, t) } } }
  const main = (t: number) => {
    const S = epauleDe(tronc(t), A), a = lisse((t - 0.45) / 0.55)
    const loin = v(0, 0.8, 0), dy = loin.y - S.y; loin.z = S.z + Math.sqrt(0.6 ** 2 - dy * dy)
    return loin.lerp(v(0, 0.86, S.z + 0.25), a).setX(0.15)
  }
  const k = new Montage((t): Pose => ({ ...tronc(t), main: { prise: main(t), pouce: v(-1, 0, 0), dir: v(0.05, -0.05, 1) }, coude: v(0.5, -0.7, melange(-0.2, -1, t)), pied: { appui: A.clone(), dir: av.clone(), dessus: n.clone() }, genou: v(0.06, 1, 0.2) }))
  const siege = k.mobile(glisse((t) => v(0, 0, tronc(t).bassin.z - tronc(0).bassin.z)))
  const s = k.coussin(siege, { centre: v(0, 0.45, 0.13), vers: Y, haut: Z, l: 0.3, h: 0.24, e: 0.045, bombe: 0.004, recul: 0.1 })
  siege.bloc(plan(v(0, s.dos.y - 0.02, 0.13), Y, Z), 0.14, 0.2, 0.03, 0.006, CHASSIS)
  const yr = s.dos.y - 0.075
  for (const dz of [-0.07, 0.07]) for (const q of [-1, 1]) siege.cylindre(v(q * 0.05, yr + 0.032, 0.13 + dz), X, 0.018, 0.02, CAOUTCHOUC, 0.003, 18)
  // Rail, pieds et cale-pieds.
  k.fixe.tube([v(0, yr - 0.03, -0.72), v(0, yr - 0.03, 0.8)], CHASSIS, { l: 0.075, h: 0.085, bouts: true })
  for (const q of [-1, 1]) k.fixe.tube([v(q * 0.05, yr + 0.0095, -0.7), v(q * 0.05, yr + 0.0095, 0.36)], CHROME, { l: 0.022, h: 0.008 })
  k.fixe.tube([v(0, 0.05, -0.64), v(0, yr - 0.05, -0.64)], CHASSIS, { l: 0.06, h: 0.07, haut: Z }); k.longeron([-0.24, -0.64], [0.24, -0.64])
  k.fixe.tube([v(0, 0.05, 0.92), v(0, yr, 0.78)], CHASSIS, { l: 0.07, h: 0.09, haut: Z }); k.longeron([-0.3, 0.94], [0.3, 0.94])
  for (const q of [-1, 1]) {
    const c = v(q * A.x, A.y, A.z)
    k.plateau(k.fixe, plan(c, n, av), 0.125, 0.34, 9)
    k.fixe.reglage(() => { k.fixe.bloc(plan(c.clone().addScaledVector(av, -0.175).addScaledVector(n, 0.012), n, av), 0.1, 0.022, 0.05, 0.006, REGLAGE) })
  }
  k.fixe.tube([v(-0.14, A.y + 0.02, A.z + 0.06), v(0.14, A.y + 0.02, A.z + 0.06)], CHASSIS, { l: 0.05, h: 0.05 })
  // Volant à air et chaîne.
  carter(k.fixe, v(0, 0.52, 1.14), 0.27, 0.13)
  for (const q of [-1, 1]) for (let i = 0; i < 24; i++) { const a = (i / 24) * TOUR; k.fixe.barre([v(q * 0.064, 0.52 + 0.17 * Math.cos(a), 1.14 + 0.17 * Math.sin(a)), v(q * 0.055, 0.52 + 0.24 * Math.cos(a), 1.14 + 0.24 * Math.sin(a))], 0.0035, CHROME, 0, 6) }
  k.fixe.tube([v(0, yr, 0.74), v(0, 0.52, 1.0)], CHASSIS, { l: 0.07, h: 0.09, haut: Z })
  k.fixe.bloc(plan(chaine, Z, Y), 0.06, 0.07, 0.08, 0.012, CAPOT)
  k.fixe.reglage(() => { k.fixe.barre([v(0.066, 0.52, 1.14), v(0.074, 0.6, 1.14)], 0.009, REGLAGE, 0, 14) })
  k.fixe.tube([v(0, 0.76, 1.14), v(0, 1.0, 1.06), v(0, 1.06, 0.92)], CHASSIS, { l: 0.035, h: 0.045, haut: Z, conge: 0.08 })
  console3(k.fixe, v(0, 1.07, 0.89), v(0, 0.12, -1), 0.24, 0.2)
  const cadre = (t: number) => { const h = main(t).setX(0), d = h.clone().sub(chaine), l = d.length(); d.normalize(); return new Matrix4().makeBasis(X, d.clone().cross(X), d.multiplyScalar(l)).setPosition(chaine) }
  const inv = cadre(0).invert(), c0 = main(0).setX(0)
  k.mobile((t) => cadre(t).multiply(inv)).cylindre(c0.clone().add(chaine).multiplyScalar(0.5), c0.clone().sub(chaine), 0.005, c0.distanceTo(chaine) - 0.02, CHROME, 0, 10)
  const h = k.mobile(glisse((t) => main(t).sub(main(0))))
  h.cylindre(c0, X, 0.0155, 0.48, CAPOT, 0.004, 20)
  for (const q of [-1, 1]) h.poignee(v(q * 0.15, c0.y, c0.z), X, 0.15, 0.0185)
  h.bloc(plan(c0.clone().add(v(0, 0, 0.012)), Z, Y), 0.05, 0.034, 0.04, 0.008, CHASSIS)
  return k.modele({ reglages: ['Résistance', 'Cale-pieds'], azimut: -62 })
}

/** Escalier roulant : les marches descendent, le corps reste en place. */
export function escalier(): Modele {
  const H = 0.2, L = 0.25, A = v(0, 0.31, -0.483)
  const sur = (q: number) => A.clone().add(v(0, q * H, q * L))
  const pas = (t: number): Cote['pied'] => {
    const appui = v(0.1, 0, -0.03), D = 0.62, haut = 3, bas = haut - 2 * D
    if (t < D) return { appui: appui.add(sur(haut - 2 * t)), dir: v(0.04, 0, 1), dessus: Y.clone() }
    const u = (t - D) / (1 - D), a = sur(bas), b = sur(haut), e = u * u * (3 - 2 * u), q = 0.55 * Math.sin(Math.PI * u) ** 1.5 * (1 - u * 0.7)
    const y = melange(a.y, b.y, Math.min(1, e * 1.25)) + 0.13 * Math.sin(Math.PI * u), z = melange(a.z, b.z, e) - 0.1 * Math.sin(Math.PI * u)
    return { appui: appui.add(v(0, y, z)), dir: v(0.04, -Math.sin(q), Math.cos(q)), dessus: v(0, Math.cos(q), Math.sin(q)) }
  }
  const G = v(0.33, 1.56, 0.36)
  const T = (t: number): Tronc => ({ bassin: v(0, 1.44 + 0.02 * Math.cos(2 * TOUR * (t - 0.05)), 0.02), penche: 0.2, lombaires: 0.02, thorax: 0.03, cou: -0.1, tete: -0.05, epaule: { haut: 0, avant: 0.01 } })
  const k = new Montage((t) => deuxCotes(T(t), (x) => ({ main: { prise: G.clone(), pouce: v(-0.2, 0.3, 1), dir: v(0.1, -0.8, 0.6) }, coude: v(0.5, -0.2, -1), pied: pas(x), genou: v(0.04, 0.3, 1) }), t))
  // Dix marches sur une boucle : on voit celles de la pente, les autres reviennent dans le bâti.
  const B = sur(4), bas = v(0, 0.18, B.z)
  const ou = (p: number) => { const q = ((p % 10) + 10) % 10; return q < 4 ? A.clone().lerp(B, q / 4) : q < 7 ? B.clone().lerp(bas, (q - 4) / 3) : bas.clone().lerp(A, (q - 7) / 3) }
  for (let i = 0; i < 10; i++) {
    const p0 = ou(i), m = k.mobile(glisse((t) => ou(i - 2 * t).sub(p0)))
    m.bloc(plan(p0.clone().add(v(0, -0.016, 0)), Y, Z), 0.5, L - 0.006, 0.032, 0.006, CAPOT)
    for (let j = 0; j < 6; j++) m.plaque(plan(p0.clone().add(v(0, 0.0002, -0.095 + j * 0.034)), Y, Z), 0.46, 0.008, 0.001, 0.0003, CAOUTCHOUC)
    m.bloc(plan(p0.clone().add(v(0, -0.012, -L / 2 + 0.004)), v(0, 0, -1), Y), 0.5, 0.026, 0.008, 0.003, CHASSIS)
    m.bloc(plan(p0.clone().add(v(0, -0.09, -L / 2 + 0.014)), v(0, 0, -1), Y), 0.48, 0.12, 0.008, 0.003, CAOUTCHOUC)
  }
  for (const s of [-1, 1]) {
    const x = s * 0.29
    // Flanc fermé, sous un limon orange.
    for (let i = 0; i < 12; i++) { const z = A.z - 0.12 + (i + 0.5) * 0.1025, y = A.y + ((z - A.z) / L) * H + 0.02; k.fixe.bloc(plan(v(x, (0.05 + y) / 2, z), X, Y), 0.1028, y - 0.05, 0.03, 0.001, CAPOT, undefined, 1, 1) }
    k.fixe.tube([v(x, 0.12, A.z - 0.16), v(x, A.y - 0.06, A.z - 0.15), v(x, B.y + 0.07, B.z + 0.09), v(x, B.y + 0.12, B.z + 0.2)], CHASSIS, { l: 0.045, h: 0.11, haut: X, conge: 0.1 })
    k.fixe.tube([v(s * 0.31, 0.06, B.z + 0.24), v(s * 0.31, 1.9, B.z + 0.16)], CHASSIS, { l: 0.06, h: 0.1, haut: Z, bouts: true })
    k.fixe.barre([v(s * 0.31, 0.32, A.z - 0.1), v(s * 0.33, 1.06, A.z + 0.02), v(s * 0.33, 1.44, 0.06), v(s * 0.33, 1.66, 0.61), v(s * 0.31, 1.68, B.z + 0.17)], 0.018, CHROME, 0.12, 18)
    k.fixe.poignee(v(s * G.x, G.y, G.z), v(0, 0.22, 0.55), 0.26, 0.021)
    k.fixe.patin(s * 0.28, A.z - 0.06); k.fixe.patin(s * 0.28, B.z + 0.22)
  }
  for (const z of [A.z - 0.06, B.z + 0.22]) k.fixe.tube([v(-0.31, 0.055, z), v(0.31, 0.055, z)], CHASSIS, { l: 0.06, h: 0.05 })
  k.fixe.bloc(plan(v(0, 0.72, B.z + 0.21), Z, Y), 0.56, 1.24, 0.06, 0.02, CAPOT)
  k.fixe.tube([v(-0.31, 1.84, B.z + 0.165), v(0.31, 1.84, B.z + 0.165)], CHASSIS, { l: 0.06, h: 0.06 })
  console3(k.fixe, v(0, 1.92, B.z + 0.13), v(0, 0.2, -1), 0.5, 0.32)
  return k.modele({ reglages: ['Vitesse'], azimut: -132, piedsLibres: true, cycle: 1.8 })
}
