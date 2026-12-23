import { assis, auSol, CAPOT, CHASSIS, CHROME, debout, direction, glisse, Matrix4, melange, type Modele, Montage, os, plan, point, type Pose, REGLAGE, tenir, tourne, v, Vector3, X, Y, Z } from './montage.ts'

const GROS = [0.225, 0.225]

/** Bâti commun des développés à disques : deux montants arrière, une traverse et le siège. */
interface Presse { hanche: number; penche: number; P: Vector3; axe: Vector3; angle: number; G: Vector3; coude: Vector3; coudeFin?: Vector3; dir: Vector3; corne: Vector3; bras: Vector3[]; pouce?: Vector3; azimut: number; dossier?: number; epaule?: [number, number]; pied?: number }
function presse(q: Presse): Modele {
  const m = tourne(q.P, q.axe, q.angle)
  const pouce = q.pouce ?? v(-1, 0.12, 0)
  const k = new Montage((t): Pose => ({
    ...assis(q.hanche, q.penche), epaule: { haut: melange(-0.01, q.epaule?.[0] ?? -0.005, t), avant: melange(-0.02, q.epaule?.[1] ?? 0.03, t) },
    main: { ...tenir(m(t), q.G, pouce, q.dir), dir: q.dir }, coude: q.coude.clone().lerp(q.coudeFin ?? q.coude, t), pied: auSol(0.16, q.pied ?? 0.48), genou: v(0.1, 1, 0.6),
  }))
  k.siege({ incline: Math.max(0.03, -q.penche * 0.4) })
  const d = k.dossier({ haut: q.dossier ?? 0.74 })
  const zr = Math.min(q.P.z, d.dos.z - 0.1)
  k.mat(d, zr + 0.06)
  k.longeron([0, zr - 0.06], [0, 0.36])
  k.longeron([-0.56, zr], [0.56, zr])
  k.longeron([-0.3, 0.3], [0.3, 0.3])
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.34, 0.05, zr), v(s * 0.34, q.P.y * 0.55, zr), v(s * 0.34, q.P.y + 0.05, q.P.z)], CHASSIS, { l: 0.05, h: 0.085, haut: Z, conge: 0.2, bouts: true })
    k.fixe.palier(v(s * 0.372, q.P.y, q.P.z), X, 0.045, 0.03)
    k.reserve(v(s * 0.366, 0.42, zr), v(s, 0, 0), [0.225, 0.17])
  }
  k.fixe.tube([v(-0.34, q.P.y * 0.5, zr), v(0.34, q.P.y * 0.5, zr)], CHASSIS, { l: 0.05, h: 0.07 })
  const b = k.paire(m), x = 0.42
  b.palier(v(x, q.P.y, q.P.z), X, 0.052, 0.05, CHASSIS)
  const pts = q.bras.map((p) => v(p.x || x, p.y, p.z))
  k.levier(b, [v(x, q.P.y, q.P.z), ...pts], { l: 0.038, h: 0.065, conge: 0.18, haut: Y })
  const a = pouce.clone().normalize(), fin = pts.at(-1)!
  b.barre([q.G.clone().addScaledVector(a, 0.068), q.G.clone().addScaledVector(a, -0.085), fin], 0.0135, CHROME, 0.02, 14)
  b.poignee(q.G, a)
  b.porteDisques(q.corne, X, GROS, 0.24)
  b.barre([v(x, q.corne.y, q.corne.z), q.corne], 0.026, CHASSIS, 0, 18)
  return k.modele({ reglages: ['Siège'], azimut: q.azimut })
}

export const developpeIso = () => presse({ hanche: 0.545, penche: -0.18, P: v(0.4, 1.62, -0.42), axe: v(-1, -0.18, 0), angle: 0.44, G: v(0.36, 0.99, 0.13), dir: v(0, 0.35, 1), coude: v(1, -0.55, -0.6), corne: v(0.5, 1.27, -0.3), bras: [v(0, 1.35, -0.32), v(0.53, 1.0, -0.12), v(0.5, 0.985, 0.13)], azimut: -38 })
export const developpeIncline = () => presse({ hanche: 0.5, penche: -0.52, P: v(0.4, 1.0, -0.82), axe: v(-1, -0.14, 0), angle: 0.56, G: v(0.36, 1.05, -0.02), dir: v(0, 0.75, 0.66), coude: v(1, -0.6, -0.3), corne: v(0.5, 1.02, -0.52), bras: [v(0, 1.02, -0.5), v(0.475, 1.05, -0.24), v(0.475, 1.06, -0.02)], azimut: -42, dossier: 0.78 })
export const developpeDecline = () => presse({ hanche: 0.56, penche: -0.24, P: v(0.4, 1.72, -0.3), axe: v(-1, -0.18, 0), angle: 0.4, G: v(0.35, 0.86, 0.1), dir: v(0, -0.12, 1), coude: v(0.8, -0.1, -1), coudeFin: v(1, 0.1, -0.6), corne: v(0.5, 1.3, -0.24), bras: [v(0, 1.36, -0.26), v(0.56, 0.95, -0.14), v(0.53, 0.86, 0.1)], azimut: -38, epaule: [-0.03, 0.03] })
export const developpeEpaulesDisques = () => presse({ hanche: 0.545, penche: -0.16, P: v(0.4, 1.02, -0.7), axe: v(-1, -0.12, 0), angle: 0.62, G: v(0.34, 1.12, 0.1), dir: v(0, 1, 0.15), coude: v(0.8, -0.5, 0.25), coudeFin: v(0.9, -0.5, 0.25), corne: v(0.5, 1.03, -0.44), bras: [v(0, 1.04, -0.42), v(0.47, 1.1, -0.12), v(0.47, 1.12, 0.1)], azimut: -38, dossier: 0.76, epaule: [0.05, 0] })

/** Rowing convergent à disques, poitrine calée. */
export function rowingIso(): Modele {
  const P = v(0.36, 1.62, 0.5), G = v(0.26, 1.03, 0.59)
  const m = tourne(P, v(1, 0.08, 0), 0.57)
  const k = new Montage((t): Pose => ({
    ...assis(0.56, melange(0.05, 0.02, t)), epaule: { haut: melange(0.005, -0.012, t), avant: melange(0.035, -0.03, t) },
    main: { ...tenir(m(t), G, Y, Z), dir: v(0, 0, 1) }, coude: v(0.35, -1, -0.3), pied: auSol(0.17, 0.5), genou: v(0.1, 1, 0.6),
  }))
  k.siege({ z: 0.06, h: 0.38 })
  const a = k.coussin(k.fixe, { centre: v(0, 0.99, 0.05), vers: v(0, 0.06, -1), haut: Y, l: 0.24, h: 0.34, reglage: true })
  k.fixe.tube([v(0, 0.05, 0.86), v(0, 0.75, 0.72), v(0, a.dos.y, 0.42), a.dos], CHASSIS, { l: 0.06, h: 0.08, conge: 0.18, haut: Z })
  k.fixe.molette(v(0.03, a.dos.y, 0.36), X)
  k.longeron([0, -0.3], [0, 1.0])
  k.longeron([-0.56, 0.9], [0.56, 0.9])
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.3, 0.05, 0.9), v(s * 0.3, 1.3, 0.84), v(s * 0.3, P.y + 0.03, P.z)], CHASSIS, { l: 0.05, h: 0.085, haut: Z, conge: 0.2, bouts: true })
    k.fixe.palier(v(s * 0.332, P.y, P.z), X, 0.045, 0.03)
    k.reserve(v(s * 0.326, 0.42, 0.9), v(s, 0, 0), [0.225, 0.17])
  }
  k.fixe.tube([v(-0.3, 1.32, 0.83), v(0.3, 1.32, 0.83)], CHASSIS, { l: 0.05, h: 0.07 })
  const b = k.paire(m)
  b.palier(v(0.38, P.y, P.z), X, 0.052, 0.05, CHASSIS)
  k.levier(b, [v(0.38, P.y, P.z), v(0.385, 1.3, 0.5), v(0.36, 0.98, 0.6)], { conge: 0.2 })
  b.barre([v(0.36, 1.12, 0.57), v(0.26, 1.13, 0.59), v(0.26, 0.93, 0.59), v(0.36, 0.99, 0.6)], 0.0125, CHROME, 0.03, 14)
  b.poignee(G, Y, 0.14)
  b.barre([v(0.385, 1.3, 0.5), v(0.44, 1.3, 0.42)], 0.026, CHASSIS, 0, 18)
  b.porteDisques(v(0.44, 1.3, 0.42), X, GROS, 0.24)
  return k.modele({ reglages: ['Siège', 'Appui poitrine'], azimut: -128, azimutVisage: -35 })
}

/** Tirage vertical à disques : deux leviers basculent au-dessus de la tête. */
export function tirageVerticalDisques(): Modele {
  const P = v(0.3, 1.78, 0.62), G = v(0.31, 1.68, 0.12)
  const m = tourne(P, v(-1, 0, 0), 0.86)
  const k = new Montage((t): Pose => ({
    ...assis(0.545, melange(-0.04, -0.12, t)), thorax: melange(-0.02, -0.08, t), cou: melange(0.02, 0.08, t), epaule: { haut: melange(0.05, -0.012, t), avant: 0, dedans: melange(0.02, 0, t) },
    main: { ...tenir(m(t), G, v(-1, 0, 0), Y), dir: v(0.05, 1, melange(0.12, 0.3, t)) }, coude: v(melange(0.9, 0.6, t), -0.5, melange(0.35, -0.2, t)), pied: auSol(0.16, 0.42), genou: v(0.1, 1, 0.6),
  }))
  k.siege({ z: 0.06, h: 0.36 })
  const c = k.boudin(k.fixe, { centre: v(0, 0.56, 0.3), vers: v(0, -1, 0), axe: X, rayon: 0.055, longueur: 0.44, reglage: true })
  k.fixe.tube([v(0, c.y, 0.68), v(0, c.y + 0.0, c.z + 0.06)], CHASSIS, { l: 0.05, h: 0.05 })
  k.fixe.molette(v(0.03, c.y, 0.56), X)
  k.longeron([0, -0.42], [0, 0.98])
  k.longeron([-0.5, 0.74], [0.5, 0.74])
  k.longeron([-0.36, -0.36], [0.36, -0.36])
  k.fixe.tube([v(0, 0.05, 0.74), v(0, 1.78, 0.68)], CHASSIS, { l: 0.09, h: 0.1, haut: Z, bouts: true })
  k.fixe.tube([v(-0.25, P.y, P.z), v(0.25, P.y, P.z)], CHASSIS, { l: 0.07, h: 0.08 })
  for (const s of [-1, 1]) { k.fixe.palier(v(s * 0.262, P.y, P.z), X, 0.046, 0.03); k.reserve(v(s * 0.05, 0.42, 0.73), v(s, 0, 0), [0.225, 0.17]) }
  const b = k.paire(m)
  b.palier(P, X, 0.052, 0.045, CHASSIS)
  k.levier(b, [v(0.31, 1.7, 0.92), P.clone().setX(0.31), v(0.36, 1.84, 0.36), v(0.42, 1.72, 0.12)], { haut: Y, conge: 0.2 })
  b.barre([v(0.42, 1.71, 0.12), v(0.42, 1.68, 0.12), v(0.23, 1.68, 0.12)], 0.0125, CHROME, 0.02, 14)
  b.poignee(G, X, 0.13)
  b.porteDisques(v(0.33, 1.7, 0.9), X, GROS, 0.24)
  return k.modele({ reglages: ['Siège', 'Boudins'], azimut: 138 })
}

/** Rowing en T : la barre pivote au sol, derrière les pieds. */
export function rowingT(): Modele {
  const P = v(0, 0.12, -1.0), G = v(0.14, 0.62, 0.26)
  const m = tourne(P, v(-1, 0, 0), 0.27)
  const k = new Montage((t): Pose => ({
    bassin: v(0, 0.84, -0.3), penche: melange(0.98, 0.9, t), lombaires: 0, thorax: -0.03, cou: -0.35, tete: -0.2, epaule: { haut: 0, avant: melange(0.04, -0.03, t) },
    main: { ...tenir(m(t), G, v(-1, 0, 0), v(0, -1, 0)), dir: v(0, -1, melange(0, 0.12, t)) }, coude: v(0.5, 0.4, -1), pied: auSol(0.17, -0.04, 0.16, 0.1), genou: v(0.12, 0, 1),
  }))
  k.longeron([-0.36, -1.02], [0.36, -1.02])
  k.longeron([0, -1.02], [0, 0.72])
  k.longeron([-0.36, 0.62], [0.36, 0.62])
  k.plateau(k.fixe, plan(v(0.18, 0.1, -0.09), Y, Z), 0.2, 0.36)
  k.plateau(k.fixe, plan(v(-0.18, 0.1, -0.09), Y, Z), 0.2, 0.36)
  k.fixe.tube([v(-0.24, 0.05, -0.09), v(0.24, 0.05, -0.09)], CHASSIS, { l: 0.1, h: 0.04 })
  for (const s of [-1, 1]) k.fixe.bloc(new Matrix4().setPosition(s * 0.05, 0.1, P.z), 0.014, 0.12, 0.1, 0.005, CHASSIS)
  k.fixe.cylindre(P, X, 0.012, 0.13, CHROME)
  // Repose-barre à l'avant.
  k.fixe.tube([v(0, 0.05, 0.5), v(0, 0.36, 0.5)], CHASSIS, { l: 0.05, h: 0.06, haut: Z })
  const b = k.mobile(m), u = v(0, 0.36, 1.42).normalize(), en = (d: number) => P.clone().addScaledVector(u, d)
  b.palier(P, X, 0.045, 0.07, CHASSIS)
  b.tube([en(0), en(1.62)], CHASSIS, { l: 0.045, h: 0.06, bouts: true })
  const h = en(1.32)
  b.barre([h, v(0, G.y - 0.06, G.z), v(0, G.y, G.z)], 0.016, CHASSIS, 0.03, 14)
  b.barre([v(-0.3, G.y, G.z), v(0.3, G.y, G.z)], 0.0135, CHROME, 0, 16)
  for (const s of [-1, 1]) { b.poignee(v(s * G.x, G.y, G.z), X, 0.14); b.cylindre(v(s * 0.305, G.y, G.z), X, 0.018, 0.014, CAPOT, 0.003, 18) }
  b.porteDisques(en(1.62), u, [0.225, 0.225, 0.17], 0.3)
  return k.modele({ reglages: ['Prise'], azimut: 142 })
}

/** Presse inclinée à 45° : dos couché, chariot sur deux rails. */
export function presseInclinee(): Modele {
  const d = v(0, 0.707, 0.707), h = v(0, 0.707, -0.707), H = v(0, 0.36, 0)
  const A = v(0.13, 0, 0).add(H).addScaledVector(d, 0.6).addScaledVector(h, 0.13)
  const m = glisse(d.clone().multiplyScalar(0.3))
  const k = new Montage((t): Pose => ({
    bassin: H.clone(), penche: -0.92, lombaires: 0.05, thorax: 0.03, cou: 0.16, tete: 0.1, epaule: { haut: -0.01, avant: 0 },
    main: { prise: v(0.3, 0.36, 0.1), pouce: v(0, 0.3, 1), dir: v(0.3, -1, 0.3) }, coude: v(0.8, 0, -0.6),
    pied: { appui: point(m(t), A), dir: h.clone().add(v(0.1, 0, 0)), dessus: d.clone().negate() }, genou: v(0.25, 1, -0.4),
  }))
  const s = k.siege({ z: 0.03, h: 0.32, incline: 0.35, colonne: false, reglage: false, l: 0.42, affine: 1 })
  const a = k.dossier({ haut: 0.78, bas: 0.08, l: 0.36, affine: 0.85, reglage: true })
  k.fixe.tube([v(0, 0.05, -0.62), v(0, a.dos.y + 0.02, a.dos.z - 0.12), a.dos], CHASSIS, { l: 0.07, h: 0.08, haut: Z, conge: 0.08 })
  k.fixe.tube([v(0, 0.05, 0.02), v(0, s.dos.y, 0.02)], CHASSIS, { l: 0.1, h: 0.1, haut: Z })
  k.longeron([0, -0.72], [0, 1.5])
  k.longeron([-0.42, -0.2], [0.42, -0.2])
  k.longeron([-0.42, 1.44], [0.42, 1.44])
  const b = k.mobile(m)
  const face = v(0, 0, 0).add(H).addScaledVector(d, 0.6).addScaledVector(h, 0.12)
  k.plateau(b, plan(face, d.clone().negate(), h), 0.62, 0.42, 11)
  for (const c of [-1, 1]) {
    // Rail, montants et butées de sécurité.
    const R = (q: number) => v(c * 0.36, 0.1, 0.3).addScaledVector(d, q)
    k.fixe.tube([R(-0.02), R(1.62)], CHASSIS, { l: 0.05, h: 0.07, bouts: true })
    k.fixe.barre([R(0.1).addScaledVector(h, 0.06), R(1.55).addScaledVector(h, 0.06)], 0.017, CHROME, 0, 16)
    for (const q of [0.1, 1.55]) k.fixe.tube([R(q), R(q).addScaledVector(h, 0.075)], CHASSIS, { l: 0.03, h: 0.04, haut: d })
    k.fixe.tube([v(c * 0.36, 0.05, 1.44), R(1.6)], CHASSIS, { l: 0.05, h: 0.07, haut: Z })
    k.fixe.tube([v(c * 0.36, 0.05, -0.2), v(c * 0.36, 0.3, -0.1), v(c * 0.36, 0.32, 0.22)], CHASSIS, { l: 0.04, h: 0.05, conge: 0.1, haut: Z })
    k.fixe.barre([v(c * 0.36, 0.3, 0.0), v(c * 0.3, 0.335, 0.02), v(c * 0.3, 0.39, 0.2)], 0.0125, CHROME, 0.02, 14)
    k.fixe.poignee(v(c * 0.3, 0.36, 0.1), v(0, 0.3, 1), 0.12)
    k.fixe.reglage(() => { k.fixe.bloc(plan(R(0.42).addScaledVector(h, 0.02), d, h), 0.075, 0.05, 0.04, 0.006, REGLAGE); k.fixe.barre([R(0.42).add(v(c * 0.03, 0, 0)), R(0.42).add(v(c * 0.1, 0.02, 0)), R(0.36).add(v(c * 0.13, 0.05, 0))], 0.009, REGLAGE, 0.02, 10) })
    // Chariot : guides sur le rail et porte-disques.
    const q = 0.62
    for (const e of [0, 0.22]) b.bloc(plan(R(q + e).addScaledVector(h, 0.075), h, d), 0.075, 0.1, 0.05, 0.01, CAPOT)
    b.tube([R(q - 0.03).addScaledVector(h, 0.115), R(q + 0.26).addScaledVector(h, 0.115)], CHASSIS, { l: 0.05, h: 0.05, bouts: true })
    b.tube([R(q + 0.12).addScaledVector(h, 0.115), v(c * 0.2, 0, 0).add(face).addScaledVector(d, 0.05).addScaledVector(h, 0.06)], CHASSIS, { l: 0.05, h: 0.06 })
    b.porteDisques(R(q + 0.1).addScaledVector(h, 0.16).add(v(c * 0.03, 0, 0)), v(c, 0, 0), [0.225, 0.225, 0.225], 0.3)
    b.tube([R(q + 0.1).addScaledVector(h, 0.115), R(q + 0.1).addScaledVector(h, 0.19)], CHASSIS, { l: 0.05, h: 0.07, haut: d })
  }
  return k.modele({ reglages: ['Dossier', 'Sécurités'], azimut: -62 })
}

/** Squat guidé : le dos glisse sur un chariot incliné. */
export function hackSquat(): Modele {
  const a = 0.42, u = v(0, Math.cos(a), -Math.sin(a)), n = v(0, Math.sin(a), Math.cos(a))
  const H = v(0, 1.0, -0.08), D = 0.42
  const m = glisse(u.clone().multiplyScalar(-D))
  const np = v(0, 0.9, -0.44).normalize(), hp = v(0, 0.44, 0.9).normalize()
  const A = v(0.16, 0.255, 0.42)
  const T = (y: number, z: number, x = 0) => H.clone().addScaledVector(u, y).addScaledVector(n, z).setX(x)
  const k = new Montage((t): Pose => ({
    bassin: point(m(t), H), penche: -a, lombaires: 0, thorax: 0.02, cou: 0.12, tete: 0.05, epaule: { haut: 0, avant: 0.02 },
    main: { prise: point(m(t), T(0.52, 0.2, 0.27)), pouce: direction(m(t), v(-0.2, 0.2, 1)), dir: u.clone() }, coude: v(0.7, -1, 0.2),
    pied: { appui: A.clone(), dir: v(0.2, hp.y, hp.z), dessus: np.clone() }, genou: v(0.25, 0.4, 1),
  }))
  k.longeron([-0.4, -0.95], [-0.4, 0.8]); k.longeron([0.4, -0.95], [0.4, 0.8])
  k.longeron([-0.4, 0.7], [0.4, 0.7], false); k.longeron([-0.4, -0.85], [0.4, -0.85], false)
  k.plateau(k.fixe, plan(v(0, 0.23, 0.37), np, hp), 0.66, 0.46, 13)
  for (const c of [-1, 1]) k.fixe.tube([v(c * 0.2, 0.05, 0.6), v(c * 0.2, 0.24, 0.5)], CHASSIS, { l: 0.05, h: 0.06, haut: Z })
  const b = k.mobile(m)
  const dos = k.coussin(b, { centre: T(0.32, 0), vers: n, haut: u, l: 0.34, h: 0.62, affine: 0.9 })
  for (const c of [-1, 1]) {
    // Rails fixes, de part et d'autre du chariot.
    const R = (q: number) => T(q, -0.2, c * 0.33)
    k.fixe.barre([R(-0.68), R(0.84)], 0.02, CHROME, 0, 18)
    k.fixe.tube([R(-0.7).addScaledVector(n, -0.07), R(0.88).addScaledVector(n, -0.07)], CHASSIS, { l: 0.05, h: 0.06, bouts: true })
    for (const q of [-0.67, 0.83]) k.fixe.tube([R(q).addScaledVector(n, -0.07), R(q).addScaledVector(n, 0.02)], CHASSIS, { l: 0.05, h: 0.04, haut: u })
    k.fixe.tube([R(0.8).addScaledVector(n, -0.09), v(c * 0.38, 0.05, -0.85)], CHASSIS, { l: 0.05, h: 0.07, haut: Z })
    k.fixe.tube([R(-0.66).addScaledVector(n, -0.07), v(c * 0.38, 0.05, R(-0.66).z + 0.02)], CHASSIS, { l: 0.05, h: 0.07, haut: Z })
    k.fixe.reglage(() => { k.fixe.cylindre(R(-0.42).addScaledVector(n, 0.0), u, 0.034, 0.05, REGLAGE, 0.006, 20) })
    for (const q of [0.02, 0.52]) b.cylindre(R(q), u, 0.034, 0.1, CAPOT, 0.006, 22)
    b.tube([R(-0.02).addScaledVector(n, 0.045), R(0.6).addScaledVector(n, 0.045)], CHASSIS, { l: 0.045, h: 0.04, bouts: true })
    k.coussin(b, { centre: T(0.4, 0.0, c * 0.13), vers: u.clone().negate(), haut: n, l: 0.12, h: 0.24, e: 0.07, reglage: true, recul: 0.3 })
    b.barre([T(0.6, -0.12, c * 0.3), T(0.6, 0.02, c * 0.27), T(0.52, 0.2, c * 0.27)], 0.0125, CHROME, 0.04, 14)
    b.barre([T(0.52, 0.13, c * 0.285), T(0.52, 0.27, c * 0.255)], 0.0125, CHROME)
    b.poignee(T(0.52, 0.2, c * 0.27), direction(new Matrix4(), v(-c * 0.2, 0.2, 1)), 0.13)
    b.porteDisques(T(0.16, -0.21, c * 0.37), v(c, 0, 0), [0.225, 0.225, 0.225], 0.3)
  }
  for (const q of [0.06, 0.56]) b.tube([T(q, -0.17, -0.33), T(q, -0.17, 0.33)], CHASSIS, { l: 0.05, h: 0.04, haut: u })
  b.bloc(plan(dos.dos, n, u), 0.2, 0.5, 0.016, 0.004, CAPOT)
  b.barre([T(0.6, -0.12, -0.3), T(0.6, -0.16, 0), T(0.6, -0.12, 0.3)], 0.0125, CHROME)
  return k.modele({ reglages: ['Épaulières', 'Sécurités'], azimut: -52 })
}

/** Squat pendulaire : le chariot décrit un arc autour d'un axe placé derrière. */
export function pendulumSquat(): Modele {
  const P = v(0, 1.2, -1.15), H = v(0, 0.98, -0.02), p0 = -0.3, W = 0.4
  const m = tourne(P, X, W)
  const u = v(0, Math.cos(p0), Math.sin(p0)), n = v(0, -Math.sin(p0), Math.cos(p0))
  const T = (y: number, z: number, x = 0) => H.clone().addScaledVector(u, y).addScaledVector(n, z).setX(x)
  const np = v(0, 0.96, -0.28).normalize(), hp = v(0, 0.28, 0.96).normalize()
  const k = new Montage((t): Pose => ({
    bassin: point(m(t), H), penche: p0 + W * t, lombaires: 0, thorax: 0.02, cou: 0.06, tete: 0.02, epaule: { haut: 0, avant: 0.02 },
    main: tenir(m(t), T(0.52, 0.2, 0.27), v(-0.2, 0.1, 1), u), coude: v(0.7, -1, 0.2),
    pied: { appui: v(0.16, 0.21, 0.3), dir: v(0.2, hp.y, hp.z), dessus: np.clone() }, genou: v(0.25, 0.4, 1),
  }))
  k.longeron([-0.42, -1.3], [-0.42, 0.62]); k.longeron([0.42, -1.3], [0.42, 0.62])
  k.longeron([-0.42, 0.52], [0.42, 0.52], false); k.longeron([-0.42, -1.2], [0.42, -1.2], false)
  k.plateau(k.fixe, plan(v(0, 0.195, 0.25), np, hp), 0.7, 0.46, 13)
  for (const c of [-1, 1]) k.fixe.tube([v(c * 0.2, 0.05, 0.4), v(c * 0.2, 0.19, 0.32)], CHASSIS, { l: 0.05, h: 0.06, haut: Z })
  const b = k.mobile(m)
  const dos = k.coussin(b, { centre: T(0.32, 0), vers: n, haut: u, l: 0.34, h: 0.62, affine: 0.9 })
  b.bloc(plan(dos.dos, n, u), 0.2, 0.5, 0.016, 0.004, CAPOT)
  for (const c of [-1, 1]) {
    k.fixe.tube([v(c * 0.42, 0.05, -0.62), v(c * 0.42, P.y, P.z), v(c * 0.42, 0.05, -1.25)], CHASSIS, { l: 0.05, h: 0.08, haut: Z, conge: 0.03 })
    k.fixe.palier(v(c * 0.385, P.y, P.z), X, 0.05, 0.03)
    k.fixe.reglage(() => { k.fixe.barre([v(c * 0.42, 0.62, -0.88), v(c * 0.3, 0.62, -0.88)], 0.02, REGLAGE, 0, 16) })
    b.palier(v(c * 0.34, P.y, P.z), X, 0.056, 0.05, CHASSIS)
    k.levier(b, [v(c * 0.34, P.y, P.z), T(0.5, -0.24, c * 0.34), T(0.5, -0.17, c * 0.2)], { l: 0.045, h: 0.075, haut: Y, conge: 0.06 })
    k.levier(b, [v(c * 0.34, P.y - 0.03, P.z), T(0.1, -0.24, c * 0.34), T(0.1, -0.17, c * 0.2)], { l: 0.04, h: 0.06, haut: Y, conge: 0.06 })
    k.coussin(b, { centre: T(0.4, 0.0, c * 0.13), vers: u.clone().negate(), haut: n, l: 0.12, h: 0.24, e: 0.07, recul: 0.3 })
    b.barre([T(0.6, -0.12, c * 0.3), T(0.6, 0.02, c * 0.27), T(0.52, 0.2, c * 0.27)], 0.0125, CHROME, 0.04, 14)
    b.barre([T(0.52, 0.13, c * 0.285), T(0.52, 0.27, c * 0.255)], 0.0125, CHROME)
    b.poignee(T(0.52, 0.2, c * 0.27), v(-c * 0.2, 0.1, 1), 0.13)
    b.porteDisques(T(0.42, -0.42, c * 0.37), v(c, 0, 0), [0.225, 0.225], 0.26)
  }
  b.tube([T(-0.02, -0.18), T(0.66, -0.18)], CHASSIS, { l: 0.09, h: 0.05, bouts: true })
  b.tube([T(0.5, -0.19, -0.3), T(0.5, -0.19, 0.3)], CHASSIS, { l: 0.05, h: 0.06, haut: u })
  b.barre([T(0.6, -0.12, -0.3), T(0.6, -0.15, 0), T(0.6, -0.12, 0.3)], 0.0125, CHROME)
  return k.modele({ reglages: ['Butée'], azimut: -56 })
}

/** Squat à levier : deux boudins d'épaules au bout d'un bras articulé à l'avant. */
export function squatLevier(): Modele {
  const P = v(0, 0.9, 1.35), D = 0.36
  const m = tourne(P, v(-1, 0, 0), D)
  // Le bassin suit l'épaule en gardant le dos presque droit.
  const E = v(0, 1.36, 0.03)
  const k = new Montage((t): Pose => {
    const e = point(m(t), E), p = melange(0.06, 0.4, t), dir = v(0, Math.cos(p), Math.sin(p))
    return {
      bassin: e.addScaledVector(dir, -0.45), penche: p, lombaires: 0, thorax: 0, cou: -0.1 * t, tete: -0.1 * t, epaule: { haut: 0, avant: 0.01 },
      main: tenir(m(t), v(0.24, 1.42, 0.3), v(-0.2, 0, 1), Y), coude: v(0.6, -1, 0.1), pied: auSol(0.17, 0.16, 0.25, 0.1), genou: v(0.3, 0, 1),
    }
  })
  k.longeron([-0.42, -0.4], [-0.42, 1.5]); k.longeron([0.42, -0.4], [0.42, 1.5])
  k.longeron([-0.42, 1.35], [0.42, 1.35], false); k.longeron([-0.42, -0.3], [0.42, -0.3], false)
  k.plateau(k.fixe, plan(v(0, 0.1, 0.08), Y, Z), 0.76, 0.6, 15)
  const b = k.mobile(m)
  for (const c of [-1, 1]) {
    k.fixe.tube([v(c * 0.42, 0.05, 1.42), v(c * 0.42, P.y + 0.04, P.z)], CHASSIS, { l: 0.05, h: 0.09, haut: Z, bouts: true })
    k.fixe.tube([v(c * 0.42, 0.05, 0.85), v(c * 0.42, 0.62, 1.36)], CHASSIS, { l: 0.045, h: 0.06, haut: Z })
    k.fixe.palier(v(c * 0.386, P.y, P.z), X, 0.05, 0.03)
    b.palier(v(c * 0.34, P.y, P.z), X, 0.056, 0.05, CHASSIS)
    const r = k.boudin(b, { centre: v(c * 0.14, 1.33, 0.02), vers: v(0, -1, 0), axe: v(0, 0, 1), rayon: 0.05, longueur: 0.24, reglage: true, mou: 0.016 })
    b.barre([v(r.x, r.y, r.z + 0.1), v(r.x, r.y, 0.36)], 0.0125, CHROME)
    k.levier(b, [v(c * 0.34, P.y, P.z), v(c * 0.34, 1.3, 0.7), v(c * 0.34, r.y, 0.36), v(c * 0.06, r.y, 0.36)], { l: 0.05, h: 0.07, haut: Y, conge: 0.1 })
    b.barre([v(c * 0.3, r.y, 0.37), v(c * 0.255, 1.42, 0.37), v(c * 0.23, 1.42, 0.22)], 0.0125, CHROME, 0.03, 14)
    b.poignee(v(c * 0.24, 1.42, 0.3), v(-c * 0.2, 0, 1), 0.12)
    b.porteDisques(v(c * 0.365, 1.28, 0.72), v(c, 0, 0), [0.225, 0.225], 0.26)
    k.reserve(v(c * 0.446, 0.42, 1.38), v(c, 0, 0), [0.225])
  }
  return k.modele({ reglages: ['Épaulières'], azimut: -48, azimutVisage: -30 })
}

/** Squat à la ceinture : la charge tire sur les hanches, entre les pieds. */
export function beltSquat(): Modele {
  const y0 = 0.24, H = 1.14, D = 0.33
  const bassin = (t: number) => v(0, H - D * t, melange(-0.02, -0.2, t))
  const pose = (t: number): Pose => ({
    bassin: bassin(t), penche: melange(0.06, 0.42, t), lombaires: 0, thorax: 0, cou: -0.12 * t, tete: -0.1 * t, epaule: { haut: 0, avant: melange(0, 0.02, t) },
    main: { prise: v(0.2, 1.22, 0.46), pouce: v(-1, 0, 0), dir: v(0, 0.1, 1) }, coude: v(0.5, -1, -0.2), pied: auSol(0.21, 0.06, 0.32, y0), genou: v(0.4, 0, 1),
  })
  const k = new Montage(pose)
  k.longeron([-0.44, -0.6], [-0.44, 0.72]); k.longeron([0.44, -0.6], [0.44, 0.72])
  k.longeron([-0.44, 0.6], [0.44, 0.6], false); k.longeron([-0.44, -0.5], [0.44, -0.5], false)
  for (const c of [-1, 1]) {
    k.plateau(k.fixe, plan(v(c * 0.26, y0, 0.02), Y, Z), 0.3, 0.7, 15)
    for (const z of [-0.28, 0.3]) k.fixe.tube([v(c * 0.28, 0.05, z), v(c * 0.28, y0 - 0.04, z)], CHASSIS, { l: 0.05, h: 0.05, haut: Z })
    k.fixe.tube([v(c * 0.28, 0.05, 0.6), v(c * 0.28, 1.05, 0.56), v(c * 0.28, 1.22, 0.46)], CHASSIS, { l: 0.045, h: 0.06, haut: Z, conge: 0.1 })
    k.fixe.poignee(v(c * 0.2, 1.22, 0.46), X, 0.13)
  }
  k.fixe.barre([v(-0.29, 1.22, 0.46), v(0.29, 1.22, 0.46)], 0.0135, CHROME, 0, 16)
  // Ceinture autour des hanches.
  const suit = (t: number) => new Matrix4().makeTranslation(bassin(t)).multiply(new Matrix4().makeRotationX(melange(0.06, 0.42, t) - 0.06)).multiply(new Matrix4().makeTranslation(bassin(0).negate()))
  const c = k.mobile(suit), B = bassin(0)
  // Portée haut sur les hanches, au-dessus du pli de l'aine.
  const tour = Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return v(0.176 * Math.sin(a), B.y + 0.1 + 0.012 * Math.cos(a), B.z + 0.004 + 0.135 * Math.cos(a)) })
  c.tube(tour, CAPOT, { l: 0.012, h: 0.075, haut: Y, conge: 0.01 })
  c.reglage(() => { c.bloc(plan(v(0, B.y + 0.112, B.z + 0.143), Z, Y), 0.05, 0.06, 0.014, 0.004, REGLAGE) })
  // Levier sous la plateforme, articulé à l'arrière, et sangle verticale.
  const L = v(0, 0.17, -0.55), W = 0.3, F = v(0, 0.42, 0.13)
  const bras = tourne(L, X, W)
  const b = k.mobile(bras)
  b.palier(L, X, 0.05, 0.09, CHASSIS)
  k.levier(b, [L, v(0, 0.36, 0.05), v(0, 0.44, 0.3)], { l: 0.05, h: 0.06, haut: Y })
  b.cylindre(F, X, 0.02, 0.07, CHROME)
  for (const s of [-1, 1]) k.fixe.tube([v(s * 0.075, 0.05, -0.5), v(s * 0.075, 0.2, -0.55)], CHASSIS, { l: 0.025, h: 0.08, haut: Z })
  // La sangle relie le crochet du levier à la boucle avant.
  const boucle = v(0, B.y + 0.085, B.z + 0.146)
  const sangle = (t: number) => { const a = point(bras(t), F), z = point(suit(t), boucle); return { a, z } }
  const s0 = sangle(0), l0 = s0.a.distanceTo(s0.z)
  const cadre = (t: number) => { const { a, z } = sangle(t), e = z.clone().sub(a); return new Matrix4().makeTranslation(a).multiply(new Matrix4().makeRotationX(Math.atan2(e.z, e.y))).multiply(new Matrix4().makeScale(1, e.length() / l0, 1)) }
  const inv = cadre(0).invert()
  const g = k.mobile((t) => cadre(t).multiply(inv))
  g.barre([s0.a, s0.z], 0.008, CAPOT, 0, 10)
  b.porteDisques(v(0, 0.44, 0.3), v(0, 0.1, 1), [0.17, 0.17], 0.2)
  return k.modele({ reglages: ['Ceinture'], azimut: -40 })
}

/** Hip thrust : le dos pivote sur l'appui, les hanches poussent un boudin. */
export function hipThrust(): Modele {
  const S = v(0, 0.5, -0.42), p0 = -0.82, W = 0.68
  const m = tourne(S, v(-1, 0, 0), W)
  const hanche = (t: number) => { const p = p0 - W * t; return S.clone().addScaledVector(v(0, Math.cos(p), Math.sin(p)), -0.4) }
  const k = new Montage((t): Pose => ({
    bassin: hanche(t), penche: p0 - W * t, lombaires: 0.02, thorax: 0.04, cou: 0.25, tete: 0.2, epaule: { haut: 0, avant: 0 },
    main: tenir(m(t), v(0.27, 0.4, 0.02), v(-1, 0, 0), v(0, -0.7, 0.7)), coude: v(0.8, 0.2, -0.5), pied: auSol(0.16, melange(0.52, 0.52, t), 0.16, 0.06), genou: v(0.12, 1, 0.3),
  }))
  k.longeron([-0.52, -0.72], [-0.52, 0.78]); k.longeron([0.52, -0.72], [0.52, 0.78])
  k.longeron([-0.52, 0.66], [0.52, 0.66], false); k.longeron([-0.52, -0.62], [0.52, -0.62], false)
  k.plateau(k.fixe, plan(v(0, 0.06, 0.46), Y, Z), 0.76, 0.42, 11)
  const b = k.mobile(m)
  const n = v(0, -Math.sin(p0), Math.cos(p0)), d = k.coussin(b, { centre: S.clone().add(v(0, 0.0, 0)), vers: n, haut: v(0, Math.cos(p0), Math.sin(p0)), l: 0.5, h: 0.17, e: 0.09, bombe: 0.01, mou: 0.006 })
  b.tube([v(-0.45, S.y, S.z), v(-0.4, d.dos.y - 0.02, d.dos.z - 0.03), v(0.4, d.dos.y - 0.02, d.dos.z - 0.03), v(0.45, S.y, S.z)], CHASSIS, { l: 0.045, h: 0.05, haut: n, conge: 0.05 })
  const h0 = hanche(0)
  const r = k.boudin(b, { centre: h0.clone().add(v(0, 0.045, -0.02)), vers: n.clone().negate(), axe: X, rayon: 0.06, longueur: 0.4, reglage: true, mou: 0.004 })
  for (const c of [-1, 1]) {
    k.fixe.tube([v(c * 0.52, 0.05, S.z - 0.12), v(c * 0.52, S.y + 0.04, S.z)], CHASSIS, { l: 0.05, h: 0.08, haut: Z, bouts: true })
    k.fixe.palier(v(c * 0.486, S.y, S.z), X, 0.046, 0.03)
    b.palier(v(c * 0.45, S.y, S.z), X, 0.05, 0.04, CHASSIS)
    k.levier(b, [v(c * 0.45, S.y, S.z), v(c * 0.45, r.y + 0.04, r.z), v(c * 0.45, r.y + 0.03, r.z + 0.36)], { l: 0.04, h: 0.06, haut: Y, conge: 0.1 })
    b.barre([v(c * 0.2, r.y, r.z), v(c * 0.45, r.y + 0.03, r.z)], 0.014, CHROME)
    b.barre([v(c * 0.45, 0.47, 0.03), v(c * 0.43, 0.4, 0.02), v(c * 0.2, 0.4, 0.02)], 0.0125, CHROME, 0.02, 14)
    b.poignee(v(c * 0.27, 0.4, 0.02), X, 0.11)
    b.porteDisques(v(c * 0.475, r.y + 0.035, r.z + 0.3), v(c, 0, 0), [0.225, 0.225], 0.26)
  }
  return k.modele({ reglages: ['Plateforme', 'Ceinture'], azimut: -58 })
}

/** Mollets assis : les genoux soulèvent un levier, l'avant du pied reste sur la cale. */
export function molletsAssis(): Modele {
  const A = v(0.11, 0.17, 0.42)
  const pose = (t: number): Pose => {
    const f = melange(0.32, -0.62, t)
    return {
      ...assis(0.56, 0.02), epaule: { haut: 0, avant: 0.02 },
      main: tenir(m(t), v(0.13, 0.98, 0.42), Y, v(0, 0, 1)), coude: v(0.5, -1, -0.2),
      pied: { appui: A.clone(), dir: v(0.05, Math.sin(f), Math.cos(f)), dessus: v(0, Math.cos(f), -Math.sin(f)) }, genou: v(0.02, 1, 0.8),
    }
  }
  const P = v(0, 0.52, 0.98)
  // Le levier monte juste assez pour suivre le genou.
  let angle: (t: number) => number = () => 0
  const m = (t: number) => tourne(P, X, angle)(t)
  const y = (t: number) => { const q = os({ ...pose(0), pied: pose(t).pied }, 'tibiaG').sub(P); return Math.atan2(q.y, -q.z) }
  const y0 = y(0), courbe = [0, 0.25, 0.5, 0.75, 1].map((t) => y(t) - y0)
  angle = (t) => { const i = Math.min(3, Math.floor(t * 4)), f = t * 4 - i; return melange(courbe[i]!, courbe[i + 1]!, f) }
  const k = new Montage(pose)
  k.siege({ z: 0.02, h: 0.34, reglage: false })
  k.longeron([0, -0.34], [0, 1.08])
  k.longeron([-0.36, 0.98], [0.36, 0.98])
  k.longeron([-0.3, -0.26], [0.3, -0.26])
  k.fixe.tube([v(-0.24, A.y - 0.06, A.z - 0.02), v(0.24, A.y - 0.06, A.z - 0.02)], CHASSIS, { l: 0.05, h: 0.045 })
  k.fixe.cylindre(v(0, A.y - 0.022, A.z), X, 0.022, 0.48, CAPOT, 0.004, 24)
  k.fixe.tube([v(0, 0.05, A.z - 0.02), v(0, A.y - 0.06, A.z - 0.02)], CHASSIS, { l: 0.06, h: 0.07, haut: Z })
  for (const c of [-1, 1]) k.fixe.tube([v(c * 0.07, 0.05, 0.98), v(c * 0.07, P.y + 0.03, P.z)], CHASSIS, { l: 0.03, h: 0.08, haut: Z, bouts: true })
  k.fixe.cylindre(P, X, 0.014, 0.2, CHROME)
  const b = k.mobile(m), KN = os(pose(0), 'tibiaG')
  b.palier(P, X, 0.045, 0.08, CHASSIS)
  const c = k.coussin(b, { centre: v(0, KN.y, KN.z - 0.06), vers: v(0, -1, 0.05), haut: v(0, 0.05, 1), l: 0.4, h: 0.13, e: 0.07, reglage: true, recul: 0.2 })
  k.levier(b, [P, v(0, c.dos.y + 0.1, 0.72), v(0, c.dos.y + 0.05, c.dos.z)], { l: 0.05, h: 0.06, haut: Y })
  b.tube([v(0, c.dos.y + 0.08, c.dos.z), c.dos], CHASSIS, { l: 0.06, h: 0.06, haut: Z })
  b.barre([v(0, c.dos.y + 0.09, 0.52), v(0.13, 0.87, 0.46), v(0.13, 1.06, 0.4)], 0.0125, CHROME, 0.03, 14)
  b.barre([v(0, c.dos.y + 0.09, 0.52), v(-0.13, 0.87, 0.46), v(-0.13, 1.06, 0.4)], 0.0125, CHROME, 0.03, 14)
  for (const s of [-1, 1]) { b.poignee(v(s * 0.13, 0.98, 0.42), Y, 0.13); b.porteDisques(v(s * 0.03, c.dos.y + 0.1, 0.7), v(s, 0, 0), [0.225], 0.2) }
  return k.modele({ reglages: ['Appui cuisses'], azimut: -52 })
}

/** Mollets debout : épaules sous les appuis, montée sur la pointe des pieds. */
export function molletsDebout(): Modele {
  const A = v(0.1, 0.17, 0.1)
  const pied = (t: number) => { const f = melange(0.34, -0.66, t); return { appui: A.clone(), dir: v(0.05, Math.sin(f), Math.cos(f)), dessus: v(0, Math.cos(f), -Math.sin(f)) } }
  // Jambes tendues : le bassin monte avec la cheville.
  const cheville = (t: number) => { const p = pied(t); return A.clone().addScaledVector(p.dir.clone().normalize(), -0.085).addScaledVector(p.dessus, 0.078) }
  const z = 0.02, bassin = (t: number) => { const c = cheville(t); return v(0, c.y + Math.sqrt(0.849 ** 2 - (c.z - z) ** 2) + 0.005, z) }
  const m = glisse((t) => bassin(t).sub(bassin(0)))
  const k = new Montage((t): Pose => ({ ...debout(1, 0, 0.03), bassin: bassin(t), epaule: { haut: 0, avant: 0.01 }, main: tenir(m(t), v(0.26, bassin(0).y + 0.42, 0.27), v(-0.1, 0, 1), Y), coude: v(0.6, -1, 0), pied: pied(t), genou: v(0, 0, 1) }))
  k.longeron([-0.4, -0.5], [-0.4, 0.75]); k.longeron([0.4, -0.5], [0.4, 0.75])
  k.longeron([-0.4, 0.6], [0.4, 0.6], false)
  k.fixe.cylindre(v(0, A.y - 0.022, A.z), X, 0.022, 0.5, CAPOT, 0.004, 24)
  k.fixe.tube([v(-0.4, A.y - 0.062, A.z - 0.02), v(0.4, A.y - 0.062, A.z - 0.02)], CHASSIS, { l: 0.05, h: 0.045 })
  for (const c of [-1, 1]) k.fixe.tube([v(c * 0.38, 0.05, A.z + 0.03), v(c * 0.38, A.y - 0.03, A.z + 0.03)], CHASSIS, { l: 0.05, h: 0.06, haut: Z })
  for (const x of [-0.1, 0.1]) k.fixe.barre([v(x, 0.06, 0.6), v(x, 2.0, 0.6)], 0.021, CHROME, 0, 18)
  k.fixe.tube([v(-0.2, 2.02, 0.6), v(0.2, 2.02, 0.6)], CHASSIS, { l: 0.09, h: 0.06, bouts: true })
  k.fixe.tube([v(0, 0.05, 0.7), v(0, 2.0, 0.68)], CHASSIS, { l: 0.08, h: 0.08, haut: Z })
  const b = k.mobile(m), h = bassin(0).y + 0.5
  for (const x of [-0.1, 0.1]) for (const y of [h - 0.12, h + 0.12]) b.cylindre(v(x, y, 0.6), Y, 0.036, 0.07, CAPOT, 0.006, 22)
  b.bloc(plan(v(0, h, 0.56), Z, Y), 0.32, 0.32, 0.02, 0.008, CHASSIS)
  for (const c of [-1, 1]) {
    const r = k.coussin(b, { centre: v(c * 0.14, h - 0.1, 0.03), vers: v(0, -1, 0), haut: Z, l: 0.12, h: 0.26, e: 0.08, reglage: true, recul: 0.3 })
    k.levier(b, [v(c * 0.14, h, 0.55), v(c * 0.14, r.dos.y + 0.03, 0.4), v(c * 0.14, r.dos.y + 0.03, -0.06)], { l: 0.045, h: 0.05, haut: Y, conge: 0.08 })
    const yy = bassin(0).y + 0.42
    b.barre([v(c * 0.14, r.dos.y + 0.03, 0.4), v(c * 0.255, yy, 0.38), v(c * 0.265, yy, 0.2)], 0.0125, CHROME, 0.04, 14)
    b.poignee(v(c * 0.26, yy, 0.27), v(-c * 0.1, 0, 1), 0.12)
    b.porteDisques(v(c * 0.16, h - 0.02, 0.6), v(c, 0, 0), [0.225, 0.225], 0.26)
  }
  return k.modele({ reglages: ['Épaulières'], azimut: -48 })
}

/** Leg curl à genoux : buste appuyé, une jambe après l'autre. */
export function legCurlGenoux(): Modele {
  const y = 0.92, KN = v(0.1, 0.53, 0.1)
  const m = tourne(KN, X, 1.15)
  const d0 = v(0, -0.75, -0.66).normalize(), a0 = v(0, -0.66, 0.75).normalize()
  const ch = KN.clone().addScaledVector(d0, 0.425), app = ch.clone().addScaledVector(d0, 0.078).addScaledVector(a0, 0.085)
  const k = new Montage((t): Pose => ({
    bassin: v(0, y, -0.06), penche: 1.05, lombaires: 0, thorax: -0.05, cou: -0.35, tete: -0.2, epaule: { haut: 0, avant: 0.03 },
    main: { prise: v(0.16, 0.98, 0.72), pouce: v(0, 1, 0.1), dir: v(-0.1, 0.1, 1) }, coude: v(0.4, -1, -0.1),
    pied: { appui: point(m(t), app), dir: direction(m(t), a0), dessus: direction(m(t), d0.clone().negate()) }, genou: v(0.02, -0.4, 1),
    droite: { pied: { appui: v(-app.x, app.y, app.z), dir: a0.clone(), dessus: d0.clone().negate() }, genou: v(-0.02, -0.4, 1) },
  }))
  k.longeron([0, -0.62], [0, 0.96])
  k.longeron([-0.36, 0.86], [0.36, 0.86]); k.longeron([-0.5, 0.3], [0.5, 0.3])
  k.longeron([-0.3, -0.54], [0.3, -0.54])
  const n = v(0, Math.sin(1.05), -Math.cos(1.05)), h = v(0, Math.cos(1.05), Math.sin(1.05))
  const a = k.coussin(k.fixe, { centre: v(0, y, -0.06).addScaledVector(h, 0.36), vers: n, haut: h, l: 0.27, h: 0.34, recul: 0.22 })
  k.fixe.tube([v(0, 0.05, 0.86), v(0, a.dos.y - 0.1, 0.66), a.dos], CHASSIS, { l: 0.07, h: 0.08, haut: Z, conge: 0.12 })
  const g = k.coussin(k.fixe, { centre: v(0, 0.55, 0.08), vers: v(0, 0.15, -1), haut: v(0, 1, 0.15), l: 0.36, h: 0.2, e: 0.07, recul: 0.2 })
  k.fixe.tube([v(0, 0.05, 0.3), v(0, g.dos.y, g.dos.z + 0.06), g.dos], CHASSIS, { l: 0.08, h: 0.08, haut: Z, conge: 0.04 })
  k.fixe.barre([v(-0.16, 1.05, 0.725), v(-0.16, 0.86, 0.71), v(0.16, 0.86, 0.71), v(0.16, 1.05, 0.725)], 0.0125, CHROME, 0.03, 14)
  for (const c of [-1, 1]) k.fixe.poignee(v(c * 0.16, 0.98, 0.72), v(0, 1, 0.1), 0.13)
  k.fixe.tube([v(0.3, 0.05, 0.3), v(0.3, KN.y + 0.04, KN.z)], CHASSIS, { l: 0.045, h: 0.08, haut: Z, bouts: true })
  k.fixe.palier(v(0.33, KN.y, KN.z), X, 0.046, 0.03)
  const b = k.mobile(m)
  b.palier(v(0.375, KN.y, KN.z), X, 0.052, 0.045, CHASSIS)
  const r = k.boudin(b, { centre: KN.clone().addScaledVector(d0, 0.35), vers: a0, axe: X, rayon: 0.05, longueur: 0.17, reglage: true })
  k.levier(b, [KN.clone().addScaledVector(d0, -0.14).setX(0.375), v(0.375, KN.y, KN.z), v(0.375, r.y - 0.0, r.z), v(0.17, r.y, r.z)], { l: 0.04, h: 0.055, haut: Y, conge: 0.05 })
  b.porteDisques(KN.clone().addScaledVector(d0, 0.25).setX(0.4), X, [0.17, 0.17], 0.2)
  return k.modele({ reglages: ['Boudin'], azimut: 128, piedsLibres: true })
}

/** Reverse hyper : à plat ventre, les jambes balancent vers l'arrière. */
export function reverseHyper(): Modele {
  const y = 1.02, H = v(0.088, y, 0)
  const L = v(0, y, 0.0), a0 = -0.04, W = 1.4
  // Tête vers -Z, jambes vers +Z.
  const m = tourne(L, v(-1, 0, 0), W)
  const d0 = v(0, -Math.cos(a0), Math.sin(a0)), av0 = v(0, -Math.sin(a0) * -1, -Math.cos(a0)).normalize()
  const ch = v(-0.1, H.y, 0).addScaledVector(d0, 0.835), app = ch.clone().addScaledVector(d0, 0.078).addScaledVector(av0, 0.085)
  const k = new Montage((t): Pose => ({
    bassin: v(0, y, 0), penche: -Math.PI / 2, torsion: { bassin: Math.PI }, lombaires: 0, thorax: -0.04, cou: -0.2, tete: -0.1, epaule: { haut: 0.01, avant: 0.01 },
    main: { prise: v(-0.23, y - 0.24, -0.5), pouce: Z, dir: v(0, -1, -0.1) }, coude: v(-1, -0.1, 0.4),
    pied: { appui: point(m(t), app), dir: direction(m(t), av0), dessus: direction(m(t), d0.clone().negate()) }, genou: direction(m(t), av0),
  }))
  const a = k.coussin(k.fixe, { centre: v(0, y, -0.4), vers: Y, haut: v(0, 0, -1), l: 0.4, h: 0.5, bombe: 0.004, affine: 0.8, recul: 0.2 })
  k.longeron([-0.36, -0.85], [-0.36, 0.5]); k.longeron([0.36, -0.85], [0.36, 0.5])
  k.longeron([-0.36, -0.72], [0.36, -0.72], false)
  const b = k.mobile(m)
  for (const c of [-1, 1]) {
    k.fixe.tube([v(c * 0.36, 0.05, -0.72), v(c * 0.3, a.dos.y - 0.052, -0.5)], CHASSIS, { l: 0.05, h: 0.07, haut: Z })
    k.fixe.tube([v(c * 0.36, 0.05, 0.3), v(c * 0.36, y - 0.05, 0.02), v(c * 0.36, y + 0.02, 0)], CHASSIS, { l: 0.05, h: 0.07, haut: Z, conge: 0.05, bouts: true })
    k.fixe.tube([v(c * 0.3, a.dos.y - 0.052, -0.52), v(c * 0.34, a.dos.y - 0.052, 0.03)], CHASSIS, { l: 0.05, h: 0.05 })
    k.fixe.palier(v(c * 0.392, y - 0.02, 0), X, 0.046, 0.03)
    k.fixe.barre([v(c * 0.3, a.dos.y - 0.05, -0.42), v(c * 0.23, y - 0.24, -0.42), v(c * 0.23, y - 0.24, -0.58)], 0.0125, CHROME, 0.03, 14)
    k.fixe.poignee(v(c * 0.23, y - 0.24, -0.5), Z, 0.13)
    b.palier(v(c * 0.435, y, 0), X, 0.052, 0.045, CHASSIS)
  }
  k.fixe.tube([v(-0.3, a.dos.y - 0.052, -0.5), v(0.3, a.dos.y - 0.052, -0.5)], CHASSIS, { l: 0.05, h: 0.05 })
  k.fixe.tube([v(-0.31, a.dos.y - 0.052, -0.28), v(0.31, a.dos.y - 0.052, -0.28)], CHASSIS, { l: 0.05, h: 0.05 })
  const r = k.boudin(b, { centre: v(0, y, 0).addScaledVector(d0, 0.76), vers: av0, axe: X, rayon: 0.05, longueur: 0.36, reglage: true })
  for (const c of [-1, 1]) k.levier(b, [v(c * 0.435, y, 0), v(c * 0.435, r.y, r.z), v(c * 0.18, r.y, r.z)], { l: 0.035, h: 0.055, conge: 0.06 })
  for (const c of [-1, 1]) b.porteDisques(v(c * 0.455, y, 0).addScaledVector(d0, 0.5).setX(c * 0.455), v(c, 0, 0), [0.225, 0.17], 0.22)
  return k.modele({ reglages: ['Boudin'], azimut: -58, piedsLibres: true })
}
