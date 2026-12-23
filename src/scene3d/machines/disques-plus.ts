import { assis, auSol, CAPOT, CHASSIS, CHROME, direction, type Modele, melange, Montage, plan, point, type Pose, REGLAGE, tenir, tourne, v, X, Y, Z } from './montage.ts'

const GROS = [0.225, 0.225]

/** Développé couché guidé : allongé sur un banc plat, deux bras indépendants convergent au-dessus de la poitrine. */
export function developpeCouche(): Modele {
  const P = v(0.46, 0.66, -1.24), G = v(0.36, 0.705, -0.4)
  const m = tourne(P, v(-1, -0.22, 0), 0.5)
  const k = new Montage((t): Pose => ({
    bassin: v(0, 0.52, 0), penche: -Math.PI / 2, lombaires: 0, thorax: 0, cou: 0.06, tete: 0.04, epaule: { haut: -0.02, avant: melange(-0.02, 0.025, t) },
    main: { ...tenir(m(t), G, v(-1, 0, 0), v(0, 1, 0)), dir: v(0, 1, 0.05) }, coude: v(1, -0.3, 0.6), pied: auSol(0.23, 0.42, 0.26), genou: v(0.22, 1, 0.3),
  }))
  const c = k.coussin(k.fixe, { centre: v(0, 0.5, -0.33), vers: Y, haut: v(0, 0, -1), l: 0.29, h: 1.12, e: 0.075, affine: 1, bombe: 0.004 })
  const y = c.dos.y - 0.045
  k.fixe.tube([v(0, y, -0.86), v(0, y, 0.14)], CHASSIS, { l: 0.07, h: 0.07, bouts: true })
  for (const z of [0.06, -0.74]) k.fixe.tube([v(0, 0.05, z), v(0, y, z)], CHASSIS, { l: 0.07, h: 0.07, haut: Z })
  k.longeron([-0.27, 0.06], [0.27, 0.06])
  k.longeron([0, 0.06], [0, P.z], false)
  k.longeron([-0.6, P.z], [0.6, P.z])
  k.fixe.tube([v(-0.36, 0.36, P.z), v(0.36, 0.36, P.z)], CHASSIS, { l: 0.05, h: 0.07 })
  k.fixe.tube([v(0, 0.05, P.z), v(0, 0.36, P.z)], CHASSIS, { l: 0.05, h: 0.07, haut: Z })
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.38, 0.05, P.z), v(s * 0.38, P.y + 0.05, P.z)], CHASSIS, { l: 0.05, h: 0.09, haut: Z, bouts: true })
    k.fixe.palier(v(s * 0.412, P.y, P.z), X, 0.045, 0.03)
    // Butée qui arrête le bras au ras de la poitrine, et réserve de disques.
    k.fixe.tube([v(s * 0.38, 0.5, P.z + 0.02), v(s * 0.44, 0.585, P.z + 0.17)], CHASSIS, { l: 0.04, h: 0.045, haut: X })
    k.fixe.cylindre(v(s * 0.45, 0.603, P.z + 0.18), Y, 0.022, 0.03, CAPOT, 0.006, 18)
    k.reserve(v(s * 0.406, 0.3, P.z), v(s, 0, 0), [0.225])
  }
  const b = k.paire(m), x = 0.5
  b.palier(v(x - 0.035, P.y, P.z), X, 0.052, 0.045, CHASSIS)
  k.levier(b, [v(x, P.y, P.z), v(x, P.y + 0.03, -0.9), v(x + 0.02, 0.72, -0.62), v(x + 0.01, 0.71, -0.38)], { l: 0.038, h: 0.065, haut: Y, conge: 0.2 })
  // Double prise : barre droite à la main, poignée parallèle juste devant.
  b.barre([v(x + 0.005, 0.708, -0.4), v(0.27, 0.705, -0.4)], 0.0135, CHROME, 0, 14)
  b.poignee(G, X, 0.15)
  b.barre([v(x + 0.005, 0.71, -0.5), v(0.43, 0.71, -0.56), v(0.43, 0.71, -0.69), v(x + 0.015, 0.715, -0.72)], 0.0125, CHROME, 0.03, 14)
  b.poignee(v(0.43, 0.71, -0.625), Z, 0.11)
  b.barre([v(x, P.y + 0.04, -0.92), v(x + 0.05, P.y + 0.05, -0.92)], 0.026, CHASSIS, 0, 18)
  b.porteDisques(v(x + 0.05, P.y + 0.05, -0.92), X, GROS, 0.24)
  return k.modele({ azimut: -52 })
}

/** High row : les bras partent d'un pivot au-dessus de la tête, on tire vers le bas et vers l'arrière. */
export function tirageHaut(): Modele {
  const P = v(0.4, 1.78, -0.42), G = v(0.29, 1.53, 0.3)
  const m = tourne(P, X, 0.6)
  const k = new Montage((t): Pose => ({
    ...assis(0.53, melange(0.02, -0.12, t)), thorax: melange(0, -0.08, t), cou: melange(0, 0.08, t), epaule: { haut: melange(0.045, -0.015, t), avant: melange(0.02, -0.03, t) },
    main: { prise: point(m(t), G), pouce: v(melange(-1, -0.35, t), melange(0.1, 0.6, t), melange(0, 0.5, t)), dir: v(0, melange(0.8, 0.75, t), melange(0.6, 0.5, t)) }, coude: v(0.75, -1, -0.35), pied: auSol(0.17, 0.44), genou: v(0.1, 1, 0.6),
  }))
  k.siege({ z: 0.06, h: 0.36 })
  const c = k.boudin(k.fixe, { centre: v(0, 0.55, 0.3), vers: v(0, -1, 0), axe: X, rayon: 0.055, longueur: 0.44, reglage: true })
  k.fixe.tube([v(0, 0.05, 0.7), v(0, c.y - 0.02, 0.66), v(0, c.y, c.z + 0.05)], CHASSIS, { l: 0.055, h: 0.065, haut: Z, conge: 0.09 })
  k.fixe.molette(v(0.03, 0.46, 0.67), X)
  k.longeron([0, -0.86], [0, 0.8])
  k.longeron([-0.3, 0.72], [0.3, 0.72])
  k.longeron([-0.58, -0.62], [0.58, -0.62])
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.33, 0.05, -0.62), v(s * 0.33, 1.2, -0.56), v(s * 0.33, P.y + 0.05, P.z)], CHASSIS, { l: 0.05, h: 0.09, haut: Z, conge: 0.2, bouts: true })
    k.fixe.palier(v(s * 0.362, P.y, P.z), X, 0.046, 0.03)
    k.reserve(v(s * 0.356, 0.34, -0.61), v(s, 0, 0), GROS)
    k.reserve(v(s * 0.356, 0.86, -0.585), v(s, 0, 0), [0.225])
  }
  k.fixe.tube([v(-0.33, 1.24, -0.555), v(0.33, 1.24, -0.555)], CHASSIS, { l: 0.05, h: 0.07 })
  k.fixe.tube([v(-0.33, 0.5, -0.597), v(0.33, 0.5, -0.597)], CHASSIS, { l: 0.05, h: 0.07 })
  const b = k.paire(m), x = 0.43
  b.palier(v(x - 0.02, P.y, P.z), X, 0.054, 0.05, CHASSIS)
  k.levier(b, [v(x, P.y + 0.05, -0.86), v(x, P.y, P.z), v(x, 1.79, -0.04), v(x, 1.58, 0.29)], { l: 0.04, h: 0.066, haut: Y, conge: 0.2 })
  b.porteDisques(v(x + 0.022, P.y + 0.045, -0.82), X, GROS, 0.24)
  // Poignée tournante : elle pend au bout du bras et suit la main.
  const axe = v(-1, 0.1, 0)
  b.cylindre(v(x - 0.03, 1.575, 0.295), X, 0.024, 0.03, CHROME, 0.004, 20)
  b.barre([v(x - 0.03, 1.575, 0.297), v(0.385, 1.545, 0.3), v(0.21, 1.538, 0.3)], 0.0125, CHROME, 0.02, 14)
  b.poignee(G, axe, 0.13)
  return k.modele({ reglages: ['Siège', 'Boudins'], azimut: -46 })
}

/** Low row : poitrine calée, les bras pivotent près du sol, on tire vers les hanches. */
export function rowingBas(): Modele {
  const P = v(0.4, 0.22, 0.4), G = v(0.25, 0.92, 0.53)
  const m = tourne(P, v(-1, 0, 0), 0.6)
  const k = new Montage((t): Pose => ({
    ...assis(0.54, melange(0.06, 0, t)), epaule: { haut: melange(0, -0.02, t), avant: melange(0.035, -0.035, t) },
    main: { ...tenir(m(t), G, Y, Z), dir: v(0, melange(-0.1, 0.1, t), 1) }, coude: v(0.35, -0.6, -1), pied: auSol(0.17, 0.5), genou: v(0.1, 1, 0.6),
  }))
  k.siege({ z: 0.05, h: 0.38 })
  const a = k.coussin(k.fixe, { centre: v(0, 0.98, 0.04), vers: v(0, 0.08, -1), haut: Y, l: 0.22, h: 0.3, reglage: true })
  k.fixe.tube([v(0, 0.05, 0.86), v(0, 0.62, 0.82), v(0, a.dos.y, 0.5), a.dos], CHASSIS, { l: 0.06, h: 0.085, conge: 0.2, haut: Z })
  k.fixe.molette(v(0.03, a.dos.y, 0.36), X)
  // Prise fixe, pour se tenir d'une main quand l'autre tire.
  k.fixe.barre([v(0, 0.86, 0.66), v(0, 1.12, 0.52), v(0, 1.2, 0.46)], 0.0135, CHROME, 0.04, 14)
  k.longeron([0, -0.34], [0, 1.0])
  k.longeron([-0.58, 0.92], [0.58, 0.92])
  for (const s of [-1, 1]) {
    k.longeron([s * 0.34, P.z - 0.06], [s * 0.34, 0.92], false)
    k.fixe.tube([v(s * 0.34, 0.05, P.z), v(s * 0.34, P.y + 0.04, P.z)], CHASSIS, { l: 0.045, h: 0.09, haut: Z, bouts: true })
    k.fixe.palier(v(s * 0.37, P.y, P.z), X, 0.044, 0.03)
    k.fixe.tube([v(s * 0.3, 0.05, 0.92), v(s * 0.3, 0.62, 0.9)], CHASSIS, { l: 0.05, h: 0.07, haut: Z, bouts: true })
    k.reserve(v(s * 0.326, 0.5, 0.905), v(s, 0, 0), [0.17, 0.17])
  }
  k.fixe.tube([v(-0.3, 0.45, 0.9), v(0.3, 0.45, 0.9)], CHASSIS, { l: 0.05, h: 0.06 })
  const b = k.paire(m), x = 0.42
  b.palier(v(x - 0.01, P.y, P.z), X, 0.052, 0.05, CHASSIS)
  k.levier(b, [v(x, P.y, P.z), v(x, 0.56, 0.52), v(0.37, 0.93, 0.545)], { l: 0.04, h: 0.066, conge: 0.2 })
  // Bras porte-disques, vers l'avant : il monte quand on tire.
  k.levier(b, [v(x, 0.5, 0.505), v(x, 0.5, 0.68)], { l: 0.04, h: 0.06, haut: Y })
  b.porteDisques(v(x + 0.022, 0.5, 0.65), X, GROS, 0.24)
  b.barre([v(0.37, 0.99, 0.545), v(0.25, 0.995, 0.53), v(0.25, 0.845, 0.53), v(0.37, 0.85, 0.54)], 0.0125, CHROME, 0.03, 14)
  b.poignee(G, Y, 0.12)
  return k.modele({ reglages: ['Siège', 'Appui poitrine'], azimut: -132 })
}

/** Curl biceps surélevé : bras posés à hauteur d'épaule sur un appui haut, disques à l'avant du levier. */
export function curlSureleve(): Modele {
  const E = v(0.2, 1.0, 0.345), u = v(0, 0.16, 0.987).normalize(), pouce = v(1, 0, 0), paume = u.clone().cross(pouce)
  const G = E.clone().addScaledVector(u, 0.339).addScaledVector(paume, 0.03)
  const m = tourne(E, v(-1, 0, 0), 1.62)
  const k = new Montage((t): Pose => ({
    ...assis(0.52, 0.03), bassin: v(0, 0.52, -0.02), thorax: 0.03, cou: -0.02, tete: -0.02, epaule: { haut: 0.01, avant: 0.045 },
    main: tenir(m(t), G, pouce, u), coude: v(0.1, -1, 0.1), pied: auSol(0.18, 0.46), genou: v(0.12, 1, 0.6),
  }))
  k.siege({ z: 0.04, h: 0.36 })
  const a = k.coussin(k.fixe, { centre: v(0, 1.0, 0.262), vers: v(0, 1, -0.24), haut: v(0, -0.24, -1), l: 0.54, h: 0.14, e: 0.06, bombe: 0.002, mou: 0.004, recul: 0.12 })
  k.longeron([0, -0.34], [0, 0.94])
  k.longeron([-0.4, 0.86], [0.4, 0.86])
  k.longeron([-0.3, -0.28], [0.3, -0.28])
  k.fixe.tube([v(0, 0.05, 0.74), v(0, 0.66, 0.66), v(0, a.dos.y - 0.05, a.dos.z + 0.02), a.dos], CHASSIS, { l: 0.07, h: 0.09, conge: 0.16, haut: Z })
  k.fixe.tube([v(-0.35, 0.9, E.z), v(-0.24, 0.8, 0.4), v(0, 0.76, 0.47), v(0.24, 0.8, 0.4), v(0.35, 0.9, E.z)], CHASSIS, { l: 0.05, h: 0.06, conge: 0.12 })
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.35, 0.88, E.z), v(s * 0.35, E.y + 0.02, E.z)], CHASSIS, { l: 0.03, h: 0.07, haut: Z })
    k.fixe.palier(v(s * 0.356, E.y, E.z), X, 0.04, 0.036)
    k.reserve(v(s * 0.035, 0.42, 0.7), v(s, 0, 0), [0.17, 0.17])
  }
  const b = k.mobile(m)
  const L = (r: number, x: number) => E.clone().addScaledVector(u, r).addScaledVector(paume, 0.03 * Math.min(1, r / 0.339)).setX(x)
  for (const s of [-1, 1]) {
    b.palier(v(s * 0.405, E.y, E.z), X, 0.046, 0.04, CHASSIS)
    k.levier(b, [L(-0.04, s * 0.405), L(0.24, s * 0.405), L(0.46, s * 0.36)], { l: 0.03, h: 0.056, haut: paume })
    b.poignee(v(s * G.x, G.y, G.z), X, 0.14)
    b.porteDisques(L(0.45, s * 0.385), v(s, 0, 0), [0.17, 0.17], 0.2)
  }
  b.barre([L(0.339, -0.385), L(0.339, 0.385)], 0.0125, CHROME, 0, 14)
  b.tube([L(0.45, -0.36), L(0.45, 0.36)], CHASSIS, { l: 0.04, h: 0.05 })
  return k.modele({ reglages: ['Siège'], azimut: -50 })
}

/** Extension de jambes inclinée : même axe au genou, mais le dossier bascule loin en arrière. */
export function extensionInclinee(): Modele {
  const H = 0.62, KN = v(0.1, H + 0.03, 0.43), T = 0.425
  const d0 = v(0, -0.97, -0.24).normalize(), a0 = v(0, -0.24, 0.97).normalize()
  const m = tourne(KN, v(-1, 0, 0), 1.6)
  const ch = KN.clone().addScaledVector(d0, T), appui = ch.clone().addScaledVector(d0, 0.078).addScaledVector(a0, 0.085)
  const p = -0.78
  const k = new Montage((t): Pose => ({
    ...assis(H, p), thorax: 0.03, cou: 0.2, tete: 0.12, epaule: { haut: -0.01, avant: -0.01 },
    main: { prise: v(0.3, H - 0.02, 0.0), pouce: v(0, 0.1, 1), dir: v(0.3, -1, 0.1) }, coude: v(0.7, 0.1, -1),
    pied: { appui: point(m(t), appui), dir: direction(m(t), a0), dessus: direction(m(t), d0.clone().negate()) }, genou: direction(m(t), a0),
  }))
  const s = k.siege({ z: 0.14, h: 0.34, reglage: false, colonne: false, l: 0.42, affine: 0.95, incline: 0.08 })
  k.fixe.tube([v(0, 0.05, 0.14), v(0, s.dos.y, 0.14)], CHASSIS, { l: 0.09, h: 0.12, haut: Z })
  const d = k.dossier({ reglage: true, haut: 0.74, bas: 0.1 })
  // Dossier à cinq positions : un secteur percé et sa goupille.
  k.fixe.tube([v(0, 0.05, -0.62), v(0, d.dos.y - 0.1, d.dos.z - 0.1), d.dos], CHASSIS, { l: 0.06, h: 0.08, haut: Z, conge: 0.07 })
  k.fixe.reglage(() => { for (let i = 0; i < 5; i++) k.fixe.cylindre(v(0.034, 0.2 + i * 0.055, -0.605 + i * 0.016), X, 0.011, 0.012, REGLAGE, 0.002, 16) })
  k.fixe.molette(v(0.04, 0.31, -0.573), X)
  k.longeron([0, -0.74], [0, 0.66])
  k.longeron([-0.36, -0.66], [0.36, -0.66])
  k.longeron([-0.36, 0.6], [0.36, 0.6])
  for (const c of [-1, 1]) {
    k.fixe.barre([v(c * 0.1, s.dos.y - 0.02, 0.02), v(c * 0.3, s.dos.y - 0.02, -0.03), v(c * 0.3, H - 0.03, -0.085), v(c * 0.3, H - 0.012, 0.08)], 0.0125, CHROME, 0.03, 14)
    k.fixe.poignee(v(c * 0.3, H - 0.02, 0), v(0, 0.1, 1), 0.13)
    k.fixe.tube([v(c * 0.04, 0.46, 0.14), v(c * 0.27, 0.52, 0.22), v(c * 0.27, KN.y, KN.z)], CHASSIS, { l: 0.05, h: 0.07, conge: 0.1, haut: Z })
    k.fixe.palier(v(c * 0.27, KN.y, KN.z), X, 0.048, 0.05)
    k.reserve(v(c * 0.3, 0.2, -0.66), v(c, 0, 0), [0.17])
    k.fixe.tube([v(c * 0.28, 0.05, -0.66), v(c * 0.28, 0.24, -0.66)], CHASSIS, { l: 0.045, h: 0.05, haut: Z, bouts: true })
  }
  const b = k.mobile(m)
  const c = k.boudin(b, { centre: KN.clone().addScaledVector(d0, 0.34).setX(0), vers: a0.clone().negate(), axe: X, rayon: 0.052, longueur: 0.38, reglage: true })
  for (const i of [-1, 1]) {
    const x = i * 0.325
    b.palier(v(x, KN.y, KN.z), X, 0.055, 0.05, CHASSIS)
    k.levier(b, [v(x, KN.y, KN.z), v(x, KN.y - 0.18, KN.z + 0.0), v(i * 0.29, c.y + 0.02, c.z + 0.01), v(i * 0.2, c.y, c.z)], { l: 0.042, h: 0.045, conge: 0.08, haut: Z })
    b.porteDisques(v(i * 0.348, KN.y - 0.23, KN.z - 0.005), v(i, 0, 0), [0.17, 0.17], 0.2)
  }
  return k.modele({ reglages: ['Dossier', 'Boudin'], azimut: -52, piedsLibres: true })
}

/** Hip thrust debout : on pousse un rouleau vers l'avant avec les hanches, mains sur les poignées. */
export function hipThrustDebout(): Modele {
  const P = v(0, 0.2, -0.04), S = 0.1, W = 0.284, p0 = 0.55
  const h0 = v(0, 0.96, -0.22), m = tourne(P, X, W)
  // Le rouleau roule sur l'aine quand le buste se redresse : le bassin avance un peu plus que le levier.
  const hanche = (t: number) => point(m(t), h0).add(v(0, 0, 0.035 * Math.sin(Math.min(1, t * 1.15) * Math.PI / 2)))
  const k = new Montage((t): Pose => ({
    bassin: hanche(t), penche: melange(p0, 0.03, t), lombaires: melange(0.02, 0, t), thorax: melange(0.05, 0.02, t), cou: melange(-0.2, -0.02, t), tete: melange(-0.12, 0, t),
    main: { prise: v(0.27, 1.16, 0.36), pouce: v(-0.25, 1, 0.1), dir: v(0, 0, 1) }, coude: v(0.7, -1, -0.3), pied: auSol(0.17, 0.06, 0.16, S), genou: v(0.1, 0.1, 1),
  }))
  k.longeron([-0.52, 0.62], [0.52, 0.62])
  k.longeron([-0.36, -0.5], [0.36, -0.5])
  k.longeron([-0.3, -0.5], [-0.3, 0.62], false); k.longeron([0.3, -0.5], [0.3, 0.62], false)
  k.plateau(k.fixe, plan(v(0, S, -0.08), Y, Z), 0.54, 0.6, 13)
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.3, 0.05, 0.62), v(s * 0.3, 0.9, 0.58), v(s * 0.3, 1.02, 0.5)], CHASSIS, { l: 0.05, h: 0.08, haut: Z, conge: 0.1, bouts: true })
    // Poignées à plusieurs hauteurs.
    k.fixe.barre([v(s * 0.3, 0.86, 0.58), v(s * 0.3, 0.9, 0.42), v(s * 0.295, 1.05, 0.35), v(s * 0.25, 1.24, 0.37), v(s * 0.16, 1.27, 0.38), v(0, 1.27, 0.38)], 0.0145, CHROME, 0.04, 16)
    k.fixe.poignee(v(s * 0.27, 1.16, 0.36), v(-s * 0.25, 1, 0.1), 0.14)
    k.fixe.palier(v(s * 0.345, P.y, P.z), X, 0.046, 0.03)
    k.fixe.tube([v(s * 0.31, 0.05, P.z), v(s * 0.31, P.y + 0.04, P.z)], CHASSIS, { l: 0.045, h: 0.09, haut: Z, bouts: true })
    k.reserve(v(s * 0.326, 0.55, 0.6), v(s, 0, 0), GROS)
  }
  k.fixe.tube([v(-0.3, 0.72, 0.588), v(0.3, 0.72, 0.588)], CHASSIS, { l: 0.05, h: 0.07 })
  // Butée d'amplitude : un secteur à crans.
  k.fixe.reglage(() => { for (let i = 0; i < 6; i++) k.fixe.cylindre(v(0.345, P.y + 0.09 * Math.cos(i * 0.32 + 0.2), P.z + 0.09 * Math.sin(i * 0.32 + 0.2)), X, 0.009, 0.018, REGLAGE, 0.002, 14) })
  const b = k.mobile(m)
  const r = k.boudin(b, { centre: h0.clone().add(v(0, 0.03, 0)), vers: v(0, 0, -1), axe: X, rayon: 0.065, longueur: 0.4, reglage: true, mou: 0.014 })
  for (const s of [-1, 1]) {
    const x = s * 0.4
    b.palier(v(s * 0.39, P.y, P.z), X, 0.052, 0.045, CHASSIS)
    k.levier(b, [v(x, P.y, P.z), v(x, 0.62, 0.02), v(x, r.y, r.z)], { l: 0.04, h: 0.066, conge: 0.2 })
    b.barre([v(s * 0.2, r.y, r.z), v(x, r.y, r.z)], 0.016, CHROME)
    k.levier(b, [v(x, P.y, P.z), v(x, 0.3, -0.56)], { l: 0.04, h: 0.06, haut: Y })
    b.porteDisques(v(s * 0.422, 0.295, -0.53), v(s, 0, 0), GROS, 0.24)
  }
  return k.modele({ reglages: ['Amplitude', 'Rouleau'], azimut: -50 })
}
