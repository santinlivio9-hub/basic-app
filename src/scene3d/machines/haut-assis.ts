import { assis, auSol, CAPOT, CHASSIS, CHROME, direction, melange, type Modele, Montage, type Pose, tenir, tourne, v, X, Y, Z } from './montage.ts'

/** Écarté des pectoraux : deux bras suspendus tournent autour d'axes verticaux, au-dessus des épaules. */
export function ecarte(): Modele {
  const P = v(0.1, 1.56, 0.03), G = v(0.67, 1.0, 0.05)
  const m = tourne(P, Y, -1.5)
  const k = new Montage((t): Pose => ({
    ...assis(0.545), epaule: { haut: -0.01, avant: melange(-0.015, 0.03, t) },
    main: tenir(m(t), G, Y, v(1, 0, 0.35)), coude: direction(m(t), v(0.1, -0.45, -1)), pied: auSol(0.15, 0.5), genou: v(0.1, 1, 0.6),
  }))
  k.siege()
  const d = k.dossier()
  k.mat(d, -0.5, { haut: 0.2 })
  k.longeron([0, -0.56], [0, 0.34])
  k.longeron([-0.42, -0.52], [0.98, -0.52])
  // Colonne arrière et potence.
  k.fixe.tube([v(0, 0.05, -0.47), v(0, 1.3, -0.42), v(0, 1.62, -0.3), v(0, 1.65, 0.05)], CHASSIS, { l: 0.08, h: 0.1, conge: 0.2, haut: Z, bouts: true })
  k.fixe.tube([v(-0.17, 1.65, 0.03), v(0.17, 1.65, 0.03)], CHASSIS, { l: 0.08, h: 0.07, bouts: true })
  const b = k.paire(m)
  b.palier(v(P.x, 1.585, P.z), Y, 0.046, 0.05, CAPOT)
  k.levier(b, [v(P.x, 1.53, P.z), v(0.72, 1.5, 0.045), v(0.745, 1.16, 0.05)], { l: 0.045, h: 0.05, conge: 0.14 })
  b.barre([v(0.745, 1.2, 0.05), v(0.745, 1.12, 0.05), v(0.67, 1.11, 0.05), v(0.67, 0.92, 0.05)], 0.0125, CHROME, 0.03, 14)
  b.poignee(G, Y, 0.16)
  b.molette(v(0.4, 1.545, 0.04), v(0, 1, 0))
  b.tube([v(P.x, 1.53, P.z), v(P.x + 0.02, 1.53, P.z - 0.18)], CHASSIS, { l: 0.05, h: 0.02 })
  k.tour({ x: 0.78, z: -0.5, plaques: 16 })
  k.tirerPaire(v(P.x + 0.02, 1.555, P.z - 0.17), m, { x: P.x - 0.01, y: 1.51, z: -0.42, sens: v(0, -1, 0), arrive: v(0, 0, -1), zc: -0.59 })
  return k.modele({ reglages: ['Siège', 'Bras'], azimut: -32 })
}

/** Développé épaules : deux bras pivotent derrière le dossier et se rapprochent en montant. */
export function developpeEpaules(): Modele {
  const P = v(0.44, 1.2, -0.52), G = v(0.36, 1.1, 0.13)
  const m = tourne(P, v(-1, -0.16, 0), 0.82)
  const k = new Montage((t): Pose => ({
    ...assis(0.545, -0.14), epaule: { haut: melange(0, 0.05, t), avant: 0 },
    main: { ...tenir(m(t), G, v(-1, 0, 0.12), v(0, 1, 0)), dir: v(0, 1, melange(0.25, 0.1, t)) }, coude: v(melange(0.8, 0.9, t), -0.5, 0.25), pied: auSol(0.15, 0.5), genou: v(0.1, 1, 0.6),
  }))
  k.siege()
  const d = k.dossier({ haut: 0.74 })
  k.mat(d, -0.5)
  k.longeron([0, -0.6], [0, 0.36])
  k.longeron([-0.5, -0.55], [0.98, -0.55])
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.36, 0.05, -0.55), v(s * 0.36, P.y + 0.05, P.z)], CHASSIS, { l: 0.05, h: 0.08, haut: Z, bouts: true })
    k.fixe.palier(v(s * 0.395, P.y, P.z), X, 0.042, 0.03)
  }
  k.fixe.tube([v(-0.36, 0.72, -0.54), v(0.36, 0.72, -0.54)], CHASSIS, { l: 0.05, h: 0.06 })
  const b = k.paire(m)
  b.palier(P, X, 0.05, 0.05, CHASSIS)
  k.levier(b, [P, v(0.47, 1.19, -0.2), v(0.47, 1.1, 0.02), v(0.47, 1.1, 0.16)], { l: 0.036, h: 0.06, conge: 0.2, haut: Y })
  b.barre([v(0.47, 1.1, 0.13), G.clone().add(v(-0.08, 0, 0.01))], 0.0125, CHROME)
  b.poignee(G, v(-1, 0, 0.12))
  b.cylindre(v(0.45, 1.19, -0.24), X, 0.011, 0.05, CHROME)
  k.tour({ x: 0.82, z: -0.34, plaques: 16 })
  k.tirerPaire(v(0.44, 1.19, -0.24), m, { x: 0.44, z: -0.285, zc: -0.45 })
  return k.modele({ reglages: ['Siège'], azimut: -36 })
}

/** Tirage horizontal : buste calé devant, deux bras pivotent en bas et reviennent vers le corps. */
export function tirageHorizontal(): Modele {
  const P = v(0.33, 0.42, 0.68), G = v(0.27, 1.0, 0.58)
  const m = tourne(P, v(-1, 0.12, 0), 0.72)
  const k = new Montage((t): Pose => ({
    ...assis(0.56, melange(0.05, 0.02, t)), epaule: { haut: melange(0.005, -0.012, t), avant: melange(0.035, -0.03, t) },
    main: { ...tenir(m(t), G, Y, v(0, 0, 1)), dir: v(0, melange(-0.05, 0.05, t), 1) }, coude: v(0.35, -1, -0.3), pied: auSol(0.17, 0.5), genou: v(0.1, 1, 0.6),
  }))
  k.siege({ z: 0.06, h: 0.38 })
  // Appui de poitrine et sa potence.
  const a = k.coussin(k.fixe, { centre: v(0, 0.98, 0.05), vers: v(0, 0.06, -1), haut: Y, l: 0.24, h: 0.34, reglage: true })
  k.fixe.tube([v(0, 0.05, 0.86), v(0, 0.75, 0.72), v(0, a.dos.y, 0.42), a.dos], CHASSIS, { l: 0.06, h: 0.08, conge: 0.18, haut: Z })
  k.fixe.molette(v(0.03, a.dos.y, 0.36), X)
  k.longeron([0, -0.3], [0, 1.0])
  k.longeron([-0.42, 0.86], [0.42, 0.86])
  k.longeron([0, 0.2], [0.98, 0.2], false)
  k.fixe.patin(0.93, 0.2)
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.26, 0.05, 0.86), v(s * 0.26, P.y + 0.03, P.z)], CHASSIS, { l: 0.045, h: 0.08, haut: Z, bouts: true })
    k.fixe.palier(v(s * 0.29, P.y, P.z), X, 0.042, 0.03)
  }
  const b = k.paire(m)
  b.palier(P, X, 0.05, 0.05, CHASSIS)
  k.levier(b, [v(0.35, 0.33, 0.69), P.clone().setX(0.35), v(0.36, 0.8, 0.66), v(0.34, 1.13, 0.6)], { conge: 0.25 })
  b.barre([v(0.34, 1.1, 0.6), v(0.27, 1.1, 0.58), v(0.27, 0.92, 0.58)], 0.0125, CHROME, 0.03, 14)
  b.poignee(G, Y, 0.15)
  b.tube([v(0.366, P.y, P.z), v(0.366, P.y, P.z + 0.17)], CHASSIS, { l: 0.016, h: 0.05, haut: Y, bouts: true })
  b.cylindre(v(0.38, P.y, P.z + 0.155), X, 0.011, 0.045, CHROME)
  k.tour({ x: 0.78, z: 0.38, plaques: 16 })
  k.tirerPaire(v(0.385, P.y, P.z + 0.155), m, { x: 0.385, z: 0.9 })
  return k.modele({ reglages: ['Siège', 'Appui poitrine'], azimut: -128 })
}

/** Élévation latérale : les coudes poussent deux boudins autour d'un axe à hauteur d'épaule. */
export function elevationLaterale(): Modele {
  const E0 = v(0.2, 1.0, -0.075)
  const coude = E0.clone().add(v(0.075, -0.3, 0.06))
  const G = coude.clone().add(v(-0.03, 0, 0.335))
  const m = tourne(E0, Z, 1.2)
  const k = new Montage((t): Pose => ({
    ...assis(0.545), epaule: { haut: 0, avant: 0 },
    main: tenir(m(t), G, Y, Z), coude: direction(m(t), v(0.35, -1, -0.5)), pied: auSol(0.15, 0.5), genou: v(0.1, 1, 0.6),
  }))
  k.siege()
  const d = k.dossier({ l: 0.27, haut: 0.62 })
  k.mat(d, -0.5)
  k.longeron([0, -0.56], [0, 0.34])
  k.longeron([-0.42, -0.5], [0.98, -0.5])
  k.fixe.tube([v(-0.27, E0.y, -0.33), v(0.27, E0.y, -0.33)], CHASSIS, { l: 0.06, h: 0.08, bouts: true })
  k.fixe.tube([v(0, 0.05, -0.5), v(0, E0.y + 0.06, -0.36)], CHASSIS, { l: 0.075, h: 0.09, haut: Z, bouts: true })
  const b = k.paire(m)
  b.palier(v(E0.x, E0.y, -0.27), Z, 0.045, 0.05, CHASSIS)
  k.levier(b, [v(E0.x, E0.y, -0.245), v(0.37, 0.9, -0.2), v(0.385, 0.72, -0.12)], { l: 0.03, h: 0.055, conge: 0.1, haut: Z })
  const c = k.boudin(b, { centre: v(0.2, 0.79, -0.02), vers: v(-1, 0.1, 0), axe: Z, rayon: 0.05, longueur: 0.18, mou: 0.007 })
  b.barre([v(c.x, c.y, c.z - 0.09), v(c.x, c.y, -0.17)], 0.0125, CHROME)
  b.barre([v(c.x, c.y, c.z + 0.08), v(0.33, 0.72, 0.25), v(G.x, G.y + 0.1, G.z), v(G.x, G.y - 0.07, G.z)], 0.011, CHROME, 0.04, 14)
  b.poignee(G, Y, 0.13)
  b.tube([v(E0.x, E0.y, -0.3), v(E0.x + 0.05, E0.y - 0.19, -0.3)], CHASSIS, { l: 0.02, h: 0.045, haut: X })
  k.tour({ x: 0.8, z: -0.42, plaques: 14, broche: 4 })
  k.tirerPaire(v(E0.x + 0.05, E0.y - 0.18, -0.315), m, { x: E0.x - 0.03, z: -0.36, zc: -0.53 })
  return k.modele({ reglages: ['Siège'], azimut: -30 })
}

/** Curl au pupitre et extension des triceps partagent le même bâti : seuls changent la prise et le sens. */
function pupitre(biceps: boolean): Modele {
  const E = v(0.18, 0.86, 0.34)
  const w = biceps ? v(0, -0.62, 0.8) : v(0, 0.93, -0.12)
  const u = w.normalize()
  const pouce = biceps ? v(1, 0, 0) : v(0, -u.z, u.y).negate()
  const paume = u.clone().cross(pouce)
  const G = E.clone().addScaledVector(u, 0.339).addScaledVector(paume, 0.03)
  const m = tourne(E, v(biceps ? -1 : 1, 0, 0), biceps ? 1.95 : 1.95)
  const k = new Montage((t): Pose => ({
    ...assis(0.56, 0.1), bassin: v(0, 0.56, -0.02), lombaires: 0.03, thorax: 0.05, epaule: { haut: 0, avant: 0.035 },
    main: tenir(m(t), G, pouce, u), coude: v(0.12, -1, 0.25), pied: auSol(0.17, 0.48), genou: v(0.12, 1, 0.6),
  }))
  k.siege({ z: 0.04, h: 0.36 })
  const a = k.coussin(k.fixe, { centre: v(0, 0.89, 0.265), vers: v(0, 0.9, 0.42), haut: v(0, 0.42, -0.9), l: 0.5, h: 0.2, e: 0.06, bombe: 0.002, mou: 0.014, recul: 0.1 })
  k.longeron([0, -0.3], [0, 0.84])
  k.longeron([-0.42, 0.76], [0.98, 0.76])
  k.fixe.tube([v(0, 0.05, 0.76), v(0, 0.55, 0.62), a.dos], CHASSIS, { l: 0.07, h: 0.09, conge: 0.2, haut: Z })
  k.fixe.tube([v(-0.33, 0.78, 0.4), v(-0.2, 0.62, 0.42), v(0, 0.58, 0.44), v(0.2, 0.62, 0.42), v(0.33, 0.78, 0.4)], CHASSIS, { l: 0.05, h: 0.06, conge: 0.15 })
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.33, 0.77, 0.4), v(s * 0.33, E.y + 0.02, E.z)], CHASSIS, { l: 0.03, h: 0.07, haut: Z })
    k.fixe.palier(v(s * 0.335, E.y, E.z), X, 0.04, 0.036)
  }
  const b = k.mobile(m)
  const L = (r: number, x: number) => E.clone().addScaledVector(u, r).addScaledVector(paume, 0.03 * (r / 0.339)).setX(x)
  for (const s of [-1, 1]) {
    b.palier(v(s * 0.385, E.y, E.z), X, 0.046, 0.04, CHASSIS)
    k.levier(b, [L(biceps ? -0.04 : -0.2, s * 0.385), L(0.2, s * 0.385), L(0.35, s * 0.36)], { l: 0.028, h: 0.055, haut: paume })
  }
  if (biceps) {
    b.barre([L(0.339, -0.37), L(0.339, 0.37)], 0.0125, CHROME, 0, 14)
    for (const s of [-1, 1]) b.poignee(v(s * G.x, G.y, G.z), X, 0.14)
  } else {
    b.barre([L(0.41, -0.37), L(0.41, 0.37)], 0.0125, CHROME, 0, 14)
    for (const s of [-1, 1]) {
      const g = v(s * G.x, G.y, G.z)
      b.barre([g.clone().addScaledVector(pouce, 0.075), g.clone().addScaledVector(pouce, -0.075)], 0.0125, CHROME)
      b.barre([g.clone().addScaledVector(pouce, -0.07), g.clone().addScaledVector(pouce, -0.07).addScaledVector(u, 0.071), L(0.41, s * G.x)], 0.0115, CHROME, 0.02)
      b.poignee(g, pouce, 0.13)
    }
  }
  k.tour({ x: 0.8, z: 0.6, plaques: 14, broche: 5 })
  k.tirer(L(biceps ? 0.17 : -0.17, 0.385), m, { x: 0.385, z: biceps ? 0.42 : 0.42, zc: 0.69 })
  return k.modele({ reglages: ['Siège'], azimut: biceps ? -48 : -52, liaison: 0.5 })
}
export const curlBiceps = () => pupitre(true)
export const extensionTriceps = () => pupitre(false)

/** Triceps assis : on pousse deux bras vers le bas, le long du buste. */
export function tricepsAssis(): Modele {
  const P = v(0.33, 0.8, -0.56), G = v(0.31, 0.86, 0.09)
  const m = tourne(P, X, 0.56)
  const k = new Montage((t): Pose => ({
    ...assis(0.56, -0.05), epaule: { haut: melange(0.02, -0.03, t), avant: melange(-0.02, 0, t) },
    main: { ...tenir(m(t), G, Z, v(0.6, -0.8, 0)), pouce: v(0, 0, 1).transformDirection(m(t)) }, coude: v(0.4, 0.15, -1), pied: auSol(0.15, 0.5), genou: v(0.1, 1, 0.6),
  }))
  k.siege()
  const d = k.dossier({ haut: 0.62, l: 0.3 })
  k.mat(d, -0.4)
  k.longeron([0, -0.78], [0, 0.34])
  k.longeron([-0.42, -0.6], [0.98, -0.6])
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.265, 0.05, -0.6), v(s * 0.265, P.y + 0.04, P.z)], CHASSIS, { l: 0.045, h: 0.08, haut: Z, bouts: true })
    k.fixe.palier(v(s * 0.292, P.y, P.z), X, 0.042, 0.03)
  }
  k.fixe.tube([v(-0.265, 0.5, -0.585), v(0.265, 0.5, -0.585)], CHASSIS, { l: 0.05, h: 0.06 })
  const b = k.paire(m)
  b.palier(P, X, 0.05, 0.05, CHASSIS)
  k.levier(b, [v(0.35, 0.78, -0.85), P.clone().setX(0.35), v(0.4, 0.84, -0.2), v(0.4, 0.86, 0.17)], { haut: Y, conge: 0.2 })
  b.barre([v(0.4, 0.86, 0.165), v(0.31, 0.86, 0.165), v(0.31, 0.86, 0.01)], 0.0125, CHROME, 0.02, 14)
  b.poignee(G, Z, 0.14)
  b.cylindre(v(0.35, 0.78, -0.84), X, 0.011, 0.05, CHROME)
  b.molette(v(0.418, 0.84, -0.2), X)
  k.tour({ x: 0.84, z: -0.6, plaques: 16 })
  k.tirerPaire(v(0.35, 0.78, -0.84), m, { x: 0.35, z: -0.885, zc: -0.7 })
  return k.modele({ reglages: ['Siège', 'Poignées'], azimut: -40 })
}
