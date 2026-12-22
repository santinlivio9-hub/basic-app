import { assis, auSol, CAOUTCHOUC, CAPOT, CHASSIS, CHROME, direction, glisse, melange, type Modele, Montage, plan, point, type Pose, tenir, tourne, v, X, Y, Z } from './montage.ts'

/** Abdominaux : le buste s'enroule en poussant un appui de poitrine, axe à hauteur des hanches. */
export function abdominaux(): Modele {
  const P = v(0, 0.72, 0.03)
  const m = tourne(P, X, 0.72)
  const G = v(0.13, 1.16, 0.25)
  const k = new Montage((t): Pose => ({
    ...assis(0.56, melange(-0.12, 0.12, t)), bassin: v(0, 0.56, 0), lombaires: melange(0, 0.28, t), thorax: melange(0.02, 0.34, t), cou: melange(0.06, 0.15, t),
    epaule: { haut: 0, avant: 0.02 }, main: tenir(m(t), G, v(-1, 0.3, 0), v(-0.1, 1, 0)), coude: v(0.7, -1, 0.2), pied: auSol(0.15, 0.46), genou: v(0.1, 1, 0.6),
  }))
  k.siege()
  const d = k.dossier({ bas: 0.03, haut: 0.3, l: 0.32 })
  k.mat(d, -0.4, { haut: 0.06 })
  k.longeron([0, -0.52], [0, 0.66])
  k.longeron([-0.42, -0.44], [0.98, -0.44])
  // Barre de calage des pieds.
  k.fixe.tube([v(0, 0.05, 0.6), v(0, 0.17, 0.6)], CHASSIS, { l: 0.05, h: 0.05, haut: Z })
  k.fixe.barre([v(-0.27, 0.17, 0.6), v(0.27, 0.17, 0.6)], 0.014, CHROME)
  for (const s of [-1, 1]) k.fixe.boudin(v(s * 0.15, 0.17, 0.6), X, 0.034, 0.18, CAOUTCHOUC, 24)
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.29, 0.05, -0.44), v(s * 0.29, P.y + 0.04, P.z - 0.12), v(s * 0.29, P.y, P.z)], CHASSIS, { l: 0.04, h: 0.075, haut: Z, conge: 0.1, bouts: true })
    k.fixe.palier(v(s * 0.316, P.y, P.z), X, 0.042, 0.03)
  }
  const b = k.mobile(m)
  const a = k.coussin(b, { centre: v(0, 1.02, 0.06), vers: v(0, -0.12, -1), haut: Y, l: 0.36, h: 0.16, e: 0.08, reglage: true, mou: 0.006 })
  for (const s of [-1, 1]) {
    b.palier(v(s * 0.366, P.y, P.z), X, 0.05, 0.05, CHASSIS)
    k.levier(b, [v(s * 0.37, P.y, P.z - 0.17), v(s * 0.37, P.y, P.z), v(s * 0.37, a.dos.y - 0.02, a.dos.z - 0.03), v(s * 0.3, a.dos.y, a.dos.z + 0.045), v(0, a.dos.y, a.dos.z + 0.045)], { conge: 0.1 })
    b.barre([v(s * 0.05, a.dos.y + 0.02, a.dos.z + 0.05), v(s * 0.05, G.y, G.z), v(s * 0.2, G.y + 0.035, G.z)], 0.0125, CHROME, 0.03, 14)
    b.poignee(v(s * G.x, G.y + 0.012, G.z), v(-s, -0.25, 0), 0.12)
  }
  b.bloc(plan(v(0, a.dos.y, a.dos.z + 0.012), Z, Y), 0.16, 0.08, 0.02, 0.004, CAPOT)
  k.tour({ x: 0.8, z: -0.36, plaques: 16 })
  const A = v(0.4, P.y, P.z - 0.16)
  b.cylindre(A, X, 0.011, 0.045, CHROME)
  k.tirer(A, m, { x: 0.4, z: -0.17 })
  return k.modele({ reglages: ['Siège', 'Appui'], azimut: -46 })
}

/** Extension lombaire assise : le dos pousse un rouleau en arrière. */
export function extensionLombaire(): Modele {
  const P = v(0, 0.6, 0)
  const m = tourne(P, v(-1, 0, 0), 0.72)
  const k = new Montage((t): Pose => ({
    ...assis(0.6, melange(0.5, -0.22, t)), bassin: v(0, 0.6, 0), lombaires: 0.03, thorax: 0.05, cou: 0, epaule: { haut: 0, avant: 0.02 },
main: tenir(tourne(v(0, 0.6, 0), v(-1, 0, 0), 0.72)(t), v(0.0, 1.0, 0.41), v(0.5, 1, 0), v(-1, 0.4, -0.1)), coude: v(1, -0.7, 0.1),
    pied: { appui: v(0.14, 0.2, 0.62), dir: v(0.1, 0.35, 1), dessus: v(0, 1, -0.35) }, genou: v(0.12, 1, 0.3),
  }))
  k.siege({ reglage: true })
  k.longeron([0, -0.62], [0, 0.86])
  k.longeron([-0.42, -0.36], [0.98, -0.36])
  // Cale du bassin et repose-pieds.
  const c = k.coussin(k.fixe, { centre: v(0, 0.66, -0.02), vers: v(0, -0.1, 1), haut: Y, l: 0.3, h: 0.12, e: 0.06, mou: 0.005 })
  k.fixe.tube([v(0, 0.05, -0.36), v(0, c.dos.y - 0.08, c.dos.z - 0.07), v(0, c.dos.y, c.dos.z)], CHASSIS, { l: 0.06, h: 0.07, conge: 0.08, haut: Z })
  k.plateau(k.fixe, plan(v(0, 0.19, 0.6), v(0, 1, -0.35), v(0, 0.35, 1)), 0.46, 0.3)
  k.fixe.tube([v(0, 0.05, 0.6), v(0, 0.16, 0.62)], CHASSIS, { l: 0.08, h: 0.08, haut: Z })
  k.fixe.molette(v(0.045, 0.1, 0.61), X)
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.29, 0.05, -0.36), v(s * 0.29, P.y - 0.06, P.z - 0.2), v(s * 0.29, P.y, P.z)], CHASSIS, { l: 0.04, h: 0.075, haut: Z, conge: 0.12, bouts: true })
    k.fixe.palier(v(s * 0.316, P.y, P.z), X, 0.042, 0.03)
  }
  const b = k.mobile(m)
  const r = k.boudin(b, { centre: v(0, 0.98, 0.13), vers: v(0, -0.5, 0.87), axe: X, rayon: 0.065, longueur: 0.42 })
  for (const s of [-1, 1]) {
    b.palier(v(s * 0.366, P.y, P.z), X, 0.05, 0.05, CHASSIS)
    k.levier(b, [v(s * 0.37, P.y, P.z + 0.17), v(s * 0.37, P.y, P.z), v(s * 0.37, r.y - 0.02, r.z - 0.03), v(s * 0.24, r.y, r.z)], { conge: 0.1 })
  }
  b.molette(v(0.391, P.y + 0.1, P.z + 0.01), X)
  k.tour({ x: 0.8, z: -0.2, plaques: 18, broche: 8 })
  const A = v(0.4, P.y, P.z + 0.16)
  b.cylindre(A, X, 0.011, 0.045, CHROME)
  k.tirer(A, m, { x: 0.4, z: 0.2 })
  return k.modele({ reglages: ['Siège', 'Départ', 'Repose-pieds'], azimut: -132, mainsLibres: true })
}

/** Rotation du buste : le buste reste calé, l'assise tourne avec les jambes. */
export function rotationBuste(): Modele {
  const C = v(0, 0, 0), a0 = -0.75
  const m = tourne(C, Y, 1.5)
  const abs = (t: number) => a0 + 1.5 * t
  const k = new Montage((t): Pose => {
    const R = tourne(C, Y, abs(t))(1)
    const pied = (s: number) => ({ appui: point(R, v(s * 0.13, 0.2, 0.42)), dir: direction(R, v(s * 0.08, 0, 1)), dessus: v(0, 1, 0) })
    return {
      ...assis(0.62, 0), torsion: { bassin: abs(t), lombaires: -abs(t) * 0.45, thorax: -abs(t) * 0.55 }, epaule: { haut: 0, avant: 0.03 },
      main: { prise: v(0.2, 1.16, 0.38), pouce: Y, dir: v(-0.2, 0, 1) }, coude: v(0.8, -0.8, -0.1),
      pied: pied(1), genou: direction(R, v(0.1, 1, 0.5)),
      droite: { pied: pied(-1), genou: direction(R, v(-0.1, 1, 0.5)) },
    }
  })
  const R0 = tourne(C, Y, a0)(1)
  k.longeron([0, -0.5], [0, 0.8])
  k.longeron([-0.42, -0.42], [0.98, -0.42])
  k.fixe.cylindre(v(0, 0.11, 0), Y, 0.13, 0.1, CHASSIS, 0.01, 32)
  k.fixe.cylindre(v(0, 0.17, 0), Y, 0.15, 0.02, CAPOT, 0.004, 32)
  // Appui de poitrine fixe, mât avant et poignées.
  const a = k.coussin(k.fixe, { centre: v(0, 1.08, 0.05), vers: v(0, 0, -1), haut: Y, l: 0.26, h: 0.2, recul: 0.2 })
  k.fixe.tube([v(0, 0.05, 0.72), v(0, a.dos.y, 0.66), v(0, a.dos.y, a.dos.z)], CHASSIS, { l: 0.06, h: 0.08, conge: 0.12, haut: Z })
  k.fixe.barre([v(-0.2, 1.24, 0.38), v(-0.2, 1.06, 0.38), v(0.2, 1.06, 0.38), v(0.2, 1.24, 0.38)], 0.0125, CHROME, 0.03, 14)
  for (const s of [-1, 1]) k.fixe.poignee(v(s * 0.2, 1.16, 0.38), Y, 0.14)
  k.fixe.tube([v(0, 1.06, 0.38), v(0, a.dos.y, 0.38)], CHASSIS, { l: 0.05, h: 0.05, haut: Z })
  const b = k.mobile(m)
  const en = (x: number, y: number, z: number) => point(R0, v(x, y, z)), di = (x: number, y: number, z: number) => direction(R0, v(x, y, z))
  const s = k.coussin(b, { centre: en(0, 0.6, 0.07), vers: Y, haut: di(0, 0, 1), l: 0.36, h: 0.36, recul: 0.16 })
  b.tube([v(0, 0.18, 0), v(0, s.dos.y, 0)], CHASSIS, { l: 0.09, h: 0.09, haut: di(0, 0, 1) })
  b.tube([v(0, 0.24, 0), en(0, 0.24, 0.3), en(0, 0.17, 0.44)], CHASSIS, { l: 0.06, h: 0.05, conge: 0.06 })
  k.plateau(b, plan(en(0, 0.198, 0.4), Y, di(0, 0, 1)), 0.42, 0.26)
  for (const c of [-1, 1]) {
    const g = k.coussin(b, { centre: en(c * 0.1, 0.56, 0.33), vers: di(-c, 0, 0), haut: di(0, 0, 1), l: 0.12, h: 0.16, e: 0.05, recul: 0.2 })
    b.barre([g.dos.clone(), g.dos.clone().addScaledVector(di(c, 0, 0), 0.03).setY(0.5), en(c * 0.2, 0.42, 0.2), en(0, 0.42, 0.04)], 0.014, CHROME, 0.04, 14)
  }
  b.disque(v(0, 0.3, 0), Y, 0.13, 0.014)
  k.fixe.molette(v(0, 0.21, 0.145), Z)
  k.tour({ x: 0.8, z: -0.34, plaques: 14, broche: 4 })
  const A = v(-0.02, 0.3, -0.16).applyMatrix4(tourne(C, Y, 0.35)(1))
  b.tube([v(0, 0.3, 0), A], CHASSIS, { l: 0.05, h: 0.016 })
  k.tirer(A.clone().setY(0.315), m, { x: 0.3, y: 0.27, z: -0.2, sens: v(0, -1, 0), arrive: X, chape: false })
  return k.modele({ reglages: ['Départ'], azimut: -24 })
}

/** Tractions assistées : la plateforme, reliée au contrepoids, porte les genoux. */
export function tractionsAssistees(): Modele {
  const D = 0.5, m = glisse(v(0, D, 0)), G = v(0.33, 2.08, 0.06)
  const k = new Montage((t): Pose => ({
    bassin: v(0, melange(1.03, 1.03 + D, t), -0.03), penche: melange(0.02, -0.1, t), lombaires: 0, thorax: -0.04, cou: -0.05, tete: -0.03, epaule: { haut: melange(0.05, -0.02, t), avant: 0 },
    main: { prise: G.clone(), pouce: v(-1, 0, 0.1), dir: v(0, 1, 0.1) }, coude: v(1, -0.6, melange(0.5, 0.1, t)),
    pied: { appui: v(0.1, melange(0.53, 0.53 + D, t), -0.58), dir: v(0, -0.75, -0.65), dessus: v(0, 0.65, -0.75) }, genou: v(0.05, -0.2, 1),
  }))
  k.longeron([-0.42, -0.5], [-0.42, 0.62])
  k.longeron([0.42, -0.5], [0.42, 0.62])
  k.longeron([-0.42, 0.48], [0.98, 0.48], false)
  k.fixe.patin(0.93, 0.48)
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.42, 0.05, 0.48), v(s * 0.42, 1.95, 0.48), v(s * 0.42, 2.1, 0.36), v(s * 0.42, 2.12, 0.06)], CHASSIS, { l: 0.07, h: 0.09, conge: 0.14, haut: Z, bouts: true })
    k.fixe.barre([v(s * 0.1, 2.08, 0.06), v(s * 0.42, 2.08, 0.06)], 0.014, CHROME)
    k.fixe.poignee(v(s * G.x, G.y, G.z), v(-s, 0, 0.0), 0.13)
    // Barres de dips et marchepieds.
    k.fixe.barre([v(s * 0.42, 1.12, 0.46), v(s * 0.42, 1.12, 0.05)], 0.018, CHROME)
    k.fixe.poignee(v(s * 0.42, 1.12, 0.13), Z, 0.16, 0.021)
    k.plateau(k.fixe, plan(v(s * 0.33, 0.3, 0.3), Y, Z), 0.14, 0.24, 6)
    k.fixe.tube([v(s * 0.42, 0.275, 0.46), v(s * 0.42, 0.275, 0.2)], CHASSIS, { l: 0.04, h: 0.04 })
  }
  k.fixe.barre([v(-0.1, 2.08, 0.06), v(-0.1, 2.08, 0.42), v(-0.1, 2.0, 0.48)], 0.014, CHROME, 0.04)
  k.fixe.barre([v(0.1, 2.08, 0.06), v(0.1, 2.08, 0.42), v(0.1, 2.0, 0.48)], 0.014, CHROME, 0.04)
  k.fixe.tube([v(-0.42, 1.98, 0.48), v(0.42, 1.98, 0.48)], CHASSIS, { l: 0.07, h: 0.08 })
  k.fixe.tube([v(0, 0.05, 0.48), v(0, 1.95, 0.48)], CHASSIS, { l: 0.07, h: 0.09, haut: Z })
  for (const x of [-0.055, 0.055]) k.fixe.barre([v(x, 0.12, 0.42), v(x, 1.9, 0.42)], 0.012, CHROME)
  const b = k.mobile(m)
  const c = k.coussin(b, { centre: v(0, 0.62, -0.02), vers: Y, haut: Z, l: 0.4, h: 0.3, e: 0.07, recul: 0.2 })
  b.tube([v(0, c.dos.y - 0.02, -0.14), v(0, c.dos.y - 0.02, 0.38)], CHASSIS, { l: 0.08, h: 0.05, bouts: true })
  b.bloc(plan(v(0, c.dos.y + 0.02, 0.42), Z, Y), 0.17, 0.2, 0.05, 0.01, CAPOT)
  k.tour({ x: 0.8, z: 0.3, plaques: 18, broche: 7 })
  k.tirer(v(0, c.dos.y - 0.045, 0.3), m, { x: 0, z: 0.255, zc: 0.4, sens: X, y: 0.13 })
  return k.modele({ reglages: ['Plateforme', 'Poignées'], azimut: 152, piedsLibres: true })
}

/** Fessiers : debout, buste appuyé, une jambe pousse vers l'arrière. */
export function fessiers(): Modele {
  const P = v(0.3, 0.93, -0.12)
  const m = tourne(P, X, 0.95)
  const A0 = v(0.12, 0.5, 0.1)
  const k = new Montage((t): Pose => ({
    bassin: v(0, 0.95, -0.12), penche: 0.62, lombaires: -0.05, thorax: 0.03, cou: -0.25, tete: -0.1, epaule: { haut: 0, avant: 0.02 },
    main: { prise: v(0.17, 1.12, 0.62), pouce: Y, dir: v(0, 0.1, 1) }, coude: v(0.5, -1, 0),
    pied: { appui: point(m(t), A0), dir: direction(m(t), v(0.02, -0.25, 1)), dessus: direction(m(t), v(0, 1, 0.25)) }, genou: direction(tourne(P, X, 0.5)(t), v(0.12, 0.3, 1)),
    droite: { pied: { appui: v(-0.12, 0.1, 0.02), dir: v(-0.08, 0, 1), dessus: Y.clone() }, genou: v(-0.1, 0, 1) },
  }))
  k.longeron([-0.05, -0.62], [-0.05, 0.98])
  k.longeron([-0.36, 0.9], [0.36, 0.9])
  k.longeron([-0.36, -0.3], [0.98, -0.3])
  k.plateau(k.fixe, plan(v(-0.13, 0.1, 0), Y, Z), 0.26, 0.42)
  k.fixe.tube([v(-0.13, 0.05, 0), v(-0.13, 0.08, 0)], CHASSIS, { l: 0.12, h: 0.12, haut: Z })
  const a = k.coussin(k.fixe, { centre: v(0, 1.31, 0.13), vers: v(0, 0.5, -0.85), haut: v(0, 0.85, 0.5), l: 0.26, h: 0.24, reglage: true, recul: 0.22 })
  k.fixe.tube([v(-0.05, 0.05, 0.9), v(-0.03, 0.75, 0.78), a.dos], CHASSIS, { l: 0.07, h: 0.09, conge: 0.2, haut: Z })
  k.fixe.molette(v(0.0, 0.7, 0.79), X)
  k.fixe.barre([v(-0.17, 1.2, 0.62), v(-0.17, 1.02, 0.62), v(-0.04, 0.8, 0.76), v(0.17, 1.02, 0.62), v(0.17, 1.2, 0.62)], 0.0125, CHROME, 0.04, 14)
  for (const s of [-1, 1]) k.fixe.poignee(v(s * 0.17, 1.12, 0.62), Y, 0.14)
  k.fixe.tube([v(0.3, 0.05, -0.3), v(0.3, 0.8, -0.16), v(0.3, P.y + 0.03, P.z)], CHASSIS, { l: 0.045, h: 0.09, conge: 0.1, haut: Z, bouts: true })
  k.fixe.palier(v(0.336, P.y, P.z), X, 0.05, 0.035)
  const b = k.mobile(m)
  b.palier(v(0.385, P.y, P.z), X, 0.055, 0.05, CHASSIS)
  b.disque(v(0.42, P.y, P.z), X, 0.1, 0.012)
  const f = v(0.02, -0.25, 1).normalize()
  k.levier(b, [v(0.385, P.y, P.z), v(0.385, 0.6, 0.05), v(0.385, 0.44, 0.09), v(0.2, 0.44, 0.09)], { conge: 0.07 })
  k.plateau(b, plan(A0.clone().addScaledVector(f, -0.03), v(0, 1, 0.25), f), 0.15, 0.32, 8)
  const A = v(0.41, P.y - 0.02, P.z + 0.15)
  b.tube([v(0.41, P.y, P.z), A.clone()], CHASSIS, { l: 0.016, h: 0.05, haut: Y })
  b.cylindre(A, X, 0.011, 0.045, CHROME)
  k.tour({ x: 0.82, z: -0.16, plaques: 16 })
  k.tirer(A.clone().setX(0.43), tourne(P, X, 0.95), { x: 0.43, y: 1.36, z: -0.02, sens: v(0, 0, -1), arrive: Y, zc: -0.16, parLeHaut: true, chape: false })
  k.fixe.tube([v(0.3, P.y, P.z - 0.02), v(0.3, 1.36, P.z - 0.02), v(0.4, 1.36, -0.02)], CHASSIS, { l: 0.03, h: 0.05, haut: Z, conge: 0.05 })
  return k.modele({ reglages: ['Appui poitrine', 'Plateforme'], azimut: -132 })
}

/** Multi-hanche : debout de profil, la cuisse pousse un rouleau vers l'extérieur. */
export function multiHanche(): Modele {
  const P = v(0.1, 0.99, -0.02)
  const m = tourne(P, Z, 0.75)
  const app = v(0.13, 0.16, 0.13)
  const k = new Montage((t): Pose => ({
    bassin: v(-0.02, 0.99, 0), penche: 0.02, lombaires: 0, thorax: 0, cou: 0, tete: 0, epaule: { haut: 0, avant: 0.01 },
    main: { prise: v(0.25, 1.16, 0.34), pouce: v(-1, 0, 0), dir: v(0, 0, 1) }, coude: v(0.6, -1, -0.3),
    pied: { appui: point(m(t), app), dir: v(0.05, 0, 1), dessus: direction(m(t), Y) }, genou: v(0.05, 0, 1),
    droite: { pied: { appui: v(-0.1, 0.1, 0.09), dir: v(-0.08, 0, 1), dessus: Y.clone() }, genou: v(-0.05, 0, 1) },
  }))
  k.longeron([-0.1, -0.5], [-0.1, 0.62])
  k.longeron([-0.42, 0.56], [0.98, 0.56])
  k.longeron([-0.36, -0.44], [0.36, -0.44])
  k.plateau(k.fixe, plan(v(-0.12, 0.1, 0.05), Y, Z), 0.24, 0.42)
  k.fixe.tube([v(-0.1, 0.05, 0.05), v(-0.1, 0.08, 0.05)], CHASSIS, { l: 0.12, h: 0.12, haut: Z })
  k.fixe.tube([v(0, 0.05, 0.56), v(0, 1.0, 0.46), v(0, 1.16, 0.36)], CHASSIS, { l: 0.07, h: 0.09, conge: 0.12, haut: Z, bouts: true })
  k.fixe.barre([v(-0.35, 1.16, 0.34), v(0.35, 1.16, 0.34)], 0.014, CHROME, 0, 16)
  for (const s of [-1, 1]) k.fixe.poignee(v(s * 0.25, 1.16, 0.34), X, 0.15)
  k.fixe.palier(v(P.x, P.y, 0.4), Z, 0.05, 0.05)
  k.fixe.tube([v(0, P.y, 0.45), v(P.x, P.y, 0.44)], CHASSIS, { l: 0.05, h: 0.06 })
  const b = k.mobile(m)
  b.palier(v(P.x, P.y, 0.345), Z, 0.055, 0.05, CHASSIS)
  b.disque(v(P.x, P.y, 0.31), Z, 0.1, 0.012)
  const r = k.boudin(b, { centre: v(0.11, 0.6, 0.02), vers: v(-1, 0, 0), axe: Z, rayon: 0.05, longueur: 0.26, reglage: true })
  k.levier(b, [v(P.x, P.y, 0.34), v(r.x, 0.75, 0.33), v(r.x, 0.5, 0.33)], { l: 0.05, h: 0.035, conge: 0.1, haut: X })
  b.barre([v(r.x, r.y, 0.13), v(r.x, r.y, 0.34)], 0.0125, CHROME)
  const A = v(P.x + 0.16, P.y - 0.02, 0.33)
  b.tube([v(P.x, P.y, 0.33), A.clone()], CHASSIS, { l: 0.016, h: 0.05, haut: Y })
  b.cylindre(A, Z, 0.011, 0.045, CHROME)
  k.tour({ x: 0.82, z: 0.5, plaques: 16 })
  k.tirer(v(A.x, A.y, 0.355), m, { x: 0.3, z: 0.355, zc: 0.355, sens: X })
  return k.modele({ reglages: ['Plateforme', 'Bras'], azimut: 28, piedsLibres: true })
}
