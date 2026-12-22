import { auSol, CAPOT, CHASSIS, CHROME, direction, glisse, melange, type Modele, Montage, plan, point, type Pose, REGLAGE, tenir, tourne, v, Vector3, X, Y, Z } from './montage.ts'
import { barre, epaule, haltere, montant, pietement, sur } from './outils.ts'

const COUCHE = -Math.PI / 2

/** Développé libre : la main part bras tendu au-dessus de l'épaule et descend à la poitrine. */
interface Libre { bassin: Vector3; penche: number; pied: Pose['pied']; genou: Vector3; haltere: boolean; poitrine: number }
function developpe(q: Libre) {
  const corps = { bassin: q.bassin, penche: q.penche, lombaires: 0, thorax: 0, cou: 0.06, tete: 0.04, pied: q.pied, genou: q.genou, epaule: { haut: -0.02, avant: 0 } }
  const S = epaule(corps), d = v(0, Math.cos(q.penche), Math.sin(q.penche))
  const a = v(q.haltere ? 0.2 : 0.33, S.y + (q.haltere ? 0.615 : 0.6), S.z + 0.02)
  const b = v(q.haltere ? 0.4 : 0.33, S.y + 0.15, S.z).addScaledVector(d, -q.poitrine)
  const g = (t: number) => a.clone().lerp(b, t)
  const k = new Montage((t): Pose => ({
    ...corps, epaule: { haut: -0.02, avant: melange(0.03, -0.02, t) },
    main: { prise: g(t), pouce: v(-1, 0, 0), dir: v(0, 1, 0.05) }, coude: v(1, -0.2, 0).addScaledVector(d, -0.7),
  }))
  return { k, g, m: glisse((t) => g(t).sub(a)), a }
}

function charger(r: ReturnType<typeof developpe>, avecHaltere: boolean, rayons = [0.225, 0.225]) {
  if (avecHaltere) haltere(r.k.paire(r.m), r.a, X, 0.068)
  else barre(r.k.mobile(r.m), v(0, r.a.y, r.a.z), rayons)
}

export function bancPlat(): Modele {
  const r = developpe({ bassin: v(0, 0.56, 0), penche: COUCHE, pied: auSol(0.24, 0.42, 0.3), genou: v(0.25, 1, 0.3), haltere: true, poitrine: 0.05 }), { k } = r
  const c = k.coussin(k.fixe, { centre: v(0, 0.54, -0.33), vers: Y, haut: v(0, 0, -1), l: 0.29, h: 1.14, e: 0.075, affine: 1, bombe: 0.004 })
  pietement(k, c.dos.y, -0.8, 0.16)
  charger(r, true)
  return k.modele({ azimut: -58 })
}

export function bancDeveloppe(): Modele {
  const r = developpe({ bassin: v(0, 0.56, 0), penche: COUCHE, pied: auSol(0.25, 0.42, 0.3), genou: v(0.25, 1, 0.3), haltere: false, poitrine: 0.13 }), { k } = r
  const c = k.coussin(k.fixe, { centre: v(0, 0.54, -0.33), vers: Y, haut: v(0, 0, -1), l: 0.29, h: 1.14, e: 0.075, affine: 1, bombe: 0.004 })
  k.fixe.tube([v(0, c.dos.y - 0.045, -0.86), v(0, c.dos.y - 0.045, 0.16)], CHASSIS, { l: 0.07, h: 0.07, bouts: true })
  k.fixe.tube([v(0, 0.05, 0.08), v(0, c.dos.y - 0.05, 0.08)], CHASSIS, { l: 0.07, h: 0.07, haut: Z })
  k.longeron([-0.27, 0.08], [0.27, 0.08]); k.longeron([0, 0.08], [0, -0.8], false)
  const zr = -0.74
  k.longeron([-0.62, zr], [0.62, zr])
  for (const s of [-1, 1]) {
    montant(k.fixe, s * 0.54, zr, 1.32)
    k.longeron([s * 0.54, zr - 0.3], [s * 0.54, zr + 0.42])
    // Crochets réglables et repose-barre bas.
    k.fixe.reglage(() => {
      k.fixe.tube([v(s * 0.54, 1.14, zr + 0.03), v(s * 0.54, 1.12, zr + 0.13), v(s * 0.54, 1.2, zr + 0.16)], REGLAGE, { l: 0.05, h: 0.022, haut: Y, conge: 0.03 })
      k.fixe.cylindre(v(s * 0.59, 1.14, zr), X, 0.016, 0.03, REGLAGE, 0.004, 18)
    })
    k.fixe.tube([v(s * 0.54, 0.72, zr + 0.03), v(s * 0.54, 0.71, zr + 0.42)], CHASSIS, { l: 0.045, h: 0.045, bouts: true })
    k.fixe.tube([v(s * 0.54, 0.7, zr + 0.36), v(s * 0.54, 0.05, zr + 0.36)], CHASSIS, { l: 0.045, h: 0.05, haut: Z })
    k.reserve(v(s * 0.576, 0.42, zr), v(s, 0, 0), [0.225])
  }
  k.fixe.tube([v(-0.54, 0.34, zr), v(0.54, 0.34, zr)], CHASSIS, { l: 0.05, h: 0.07 })
  charger(r, false)
  return k.modele({ reglages: ['Hauteur des supports'], azimut: -52 })
}

export function bancIncline(): Modele {
  const p = -0.92
  const r = developpe({ bassin: v(0, 0.56, 0), penche: p, pied: auSol(0.22, 0.46, 0.3), genou: v(0.2, 1, 0.3), haltere: true, poitrine: 0.05 }), { k } = r
  const s = k.siege({ incline: 0.2, h: 0.36, colonne: false, l: 0.32 })
  const d = k.dossier({ haut: 0.84, bas: 0.09, l: 0.29, affine: 1, reglage: true })
  k.longeron([0, -0.86], [0, 0.42]); k.longeron([-0.3, -0.8], [0.3, -0.8]); k.longeron([-0.13, 0.32], [0.13, 0.32])
  k.fixe.tube([v(0, 0.05, 0.3), v(0, s.dos.y - 0.03, s.dos.z), v(0, s.dos.y - 0.05, -0.2)], CHASSIS, { l: 0.07, h: 0.07, conge: 0.08 })
  k.fixe.tube([v(0, 0.05, -0.16), v(0, s.dos.y - 0.05, -0.16)], CHASSIS, { l: 0.07, h: 0.07, haut: Z })
  // Dossier sur charnière et secteur cranté.
  const u = v(0, 1, 0).transformDirection(d.M), n = v(0, 0, 1).transformDirection(d.M), D = (h: number, e: number) => d.dos.clone().addScaledVector(u, h).addScaledVector(n, -e)
  k.fixe.tube([D(-0.36, 0.03), D(0.3, 0.03)], CHASSIS, { l: 0.06, h: 0.05, bouts: true })
  k.fixe.palier(v(0, s.dos.y - 0.03, -0.17), X, 0.034, 0.1)
  k.fixe.tube([D(0.1, 0.05), v(0, 0.26, -0.66)], CHASSIS, { l: 0.045, h: 0.05, haut: Z })
  k.fixe.barre([v(0, 0.26, -0.66), v(0, 0.13, -0.6)], 0.016, CHROME)
  k.fixe.tube([v(0, 0.06, -0.74), v(0, 0.14, -0.6), v(0, 0.12, -0.3)], CHASSIS, { l: 0.05, h: 0.05, conge: 0.05 })
  for (let i = 0; i < 6; i++) k.fixe.cylindre(v(0, 0.165 - i * 0.003, -0.58 + i * 0.05), X, 0.008, 0.07, CHROME, 0.001, 12)
  k.fixe.molette(v(0.03, 0.22, -0.64), X)
  charger(r, true)
  return k.modele({ reglages: ['Dossier', 'Assise'], azimut: -52 })
}

export function bancDecline(): Modele {
  const p = COUCHE - 0.28, g = v(0.12, 0.92, 0.36)
  const d = v(0, -0.86, 0.5).normalize(), av = v(0, 0.35, 1).normalize()
  const ch = g.clone().addScaledVector(d, 0.425)
  const r = developpe({ bassin: v(0, 0.72, 0), penche: p, pied: { appui: ch.clone().addScaledVector(d, 0.078).addScaledVector(av, 0.085), dir: av, dessus: d.clone().negate() }, genou: v(0.05, 1, 0.2), haltere: false, poitrine: 0.14 }), { k } = r
  const u = v(0, Math.cos(p), Math.sin(p)), n = v(0, -Math.sin(p), Math.cos(p))
  const c = k.coussin(k.fixe, { centre: v(0, 0.72, 0).addScaledVector(u, 0.36), vers: n, haut: u, l: 0.3, h: 1.0, e: 0.075, affine: 1, bombe: 0.004 })
  const en = (q: number) => c.dos.clone().addScaledVector(u, q).addScaledVector(n, -0.035)
  k.fixe.tube([en(0.5), en(-0.56), v(0, 0.6, 0.3)], CHASSIS, { l: 0.07, h: 0.07, conge: 0.1, bouts: true })
  k.fixe.tube([v(0, 0.05, 0.24), v(0, en(-0.5).y, 0.2)], CHASSIS, { l: 0.07, h: 0.08, haut: Z })
  k.fixe.tube([v(0, 0.05, -0.7), en(0.32)], CHASSIS, { l: 0.07, h: 0.07, haut: Z })
  k.longeron([0, -0.92], [0, 0.66]); k.longeron([-0.3, 0.6], [0.3, 0.6])
  // Boudins : un sous les genoux, un sur les chevilles.
  k.fixe.tube([v(0, 0.05, 0.34), v(0, 0.76, 0.34)], CHASSIS, { l: 0.05, h: 0.06, haut: Z, bouts: true })
  k.boudin(k.fixe, { centre: v(0, 0.9, 0.29), vers: v(0, 1, 0.35), axe: X, rayon: 0.055, longueur: 0.42, recul: 0.22 })
  const b = k.boudin(k.fixe, { centre: v(0, ch.y + 0.07, ch.z), vers: v(0, -0.4, -1), axe: X, rayon: 0.05, longueur: 0.4, reglage: true })
  k.fixe.barre([v(0, 0.34, 0.36), v(0, 0.36, 0.66), v(0, b.y, b.z)], 0.017, CHROME, 0.06, 16)
  // Supports de barre derrière la tête.
  const zr = r.a.z - 0.17
  k.longeron([-0.6, zr], [0.6, zr])
  for (const s of [-1, 1]) {
    montant(k.fixe, s * 0.54, zr, r.a.y + 0.06)
    k.longeron([s * 0.54, zr - 0.3], [s * 0.54, zr + 0.42])
    k.fixe.tube([v(s * 0.54, r.a.y - 0.06, zr + 0.03), v(s * 0.54, r.a.y - 0.08, zr + 0.12), v(s * 0.54, r.a.y, zr + 0.15)], CHASSIS, { l: 0.05, h: 0.022, haut: Y, conge: 0.03 })
  }
  charger(r, false)
  return k.modele({ reglages: ['Cale-pieds'], azimut: -58, piedsLibres: true })
}

/** Accroupissement barre sur les trapèzes : le dos se place sous la barre. */
function squat(B0: Vector3, D: number, pied: Pose['pied'], fin = 0.52, ouvre = 0.38) {
  const p = (t: number) => melange(0.1, fin, t)
  const m = glisse(v(0, -D, 0))
  const k = new Montage((t): Pose => {
    const q = p(t), b = point(m(t), B0), u = v(0, Math.cos(q), Math.sin(q)), n = v(0, -Math.sin(q), Math.cos(q))
    return {
      bassin: b.clone().addScaledVector(u, -0.465).addScaledVector(n, 0.133), penche: q, lombaires: 0, thorax: 0, cou: -0.05 - 0.2 * t, tete: -0.1 * t, epaule: { haut: 0.01, avant: -0.03 },
      main: { prise: v(ouvre, b.y, b.z), pouce: v(-1, 0, 0), dir: v(0, 1, melange(0.35, 0.1, t)) }, coude: v(0.35, -1, melange(-0.5, -1, t)), pied, genou: v(0.35, 0.1, 1),
    }
  })
  return { k, m }
}

export function smith(): Modele {
  const B = v(0, 1.4, -0.11), { k, m } = squat(B, 0.42, auSol(0.17, 0.2, 0.3), 0.42)
  const zr = B.z
  for (const s of [-1, 1]) {
    k.longeron([s * 0.66, -0.62], [s * 0.66, 0.62])
    k.fixe.tube([v(s * 0.66, 0.05, -0.42), v(s * 0.66, 2.12, -0.42)], CHASSIS, { l: 0.07, h: 0.09, haut: Z })
    k.fixe.tube([v(s * 0.66, 0.05, 0.36), v(s * 0.66, 1.98, 0.3), v(s * 0.66, 2.14, 0.12), v(s * 0.66, 2.15, -0.45)], CHASSIS, { l: 0.07, h: 0.09, haut: Z, conge: 0.14 })
    k.fixe.barre([v(s * 0.62, 0.07, zr), v(s * 0.62, 2.12, zr)], 0.0155, CHROME, 0, 18)
    for (const y of [0.09, 2.09]) k.fixe.bloc(plan(v(s * 0.635, y, zr), Y, Z), 0.08, 0.07, 0.045, 0.008, CAPOT)
    // Montant à crans : la barre s'y accroche.
    k.fixe.tube([v(s * 0.66, 0.1, zr - 0.1), v(s * 0.66, 2.1, zr - 0.1)], CHASSIS, { l: 0.012, h: 0.06, haut: Z })
    for (let y = 0.4; y < 2; y += 0.1) k.fixe.cylindre(v(s * 0.652, y, zr - 0.085), X, 0.009, 0.026, CHROME, 0.002, 12)
    k.fixe.reglage(() => {
      k.fixe.bloc(plan(v(s * 0.62, 0.62, zr), Y, Z), 0.06, 0.09, 0.06, 0.01, REGLAGE)
      k.fixe.cylindre(v(s * 0.58, 0.62, zr), X, 0.014, 0.05, REGLAGE, 0.004, 16)
    })
    k.reserve(v(s * 0.7, 0.5, -0.42), v(s, 0, 0), [0.225, 0.225]); k.reserve(v(s * 0.7, 1.0, -0.42), v(s, 0, 0), [0.17])
  }
  for (const [y, z] of [[2.1, -0.42], [0.09, -0.42], [2.14, 0.1]] as const) k.fixe.tube([v(-0.66, y, z), v(0.66, y, z)], CHASSIS, { l: 0.06, h: 0.07 })
  const b = k.mobile(m)
  b.cylindre(B, X, 0.014, 1.22, CHROME, 0.002, 18)
  for (const s of [-1, 1]) {
    b.cylindre(v(s * 0.38, B.y, B.z), X, 0.0148, 0.32, CAPOT, 0, 18)
    b.cylindre(v(s * 0.62, B.y, B.z), Y, 0.034, 0.13, CAPOT, 0.008, 24)
    b.porteDisques(v(s * 0.74, B.y, B.z), v(s, 0, 0), [0.225, 0.225], 0.36)
    b.cylindre(v(s * 0.69, B.y, B.z), X, 0.02, 0.12, CHROME, 0.003, 18)
    b.reglage(() => { b.tube([v(s * 0.575, B.y, B.z), v(s * 0.575, B.y + 0.02, B.z - 0.075)], REGLAGE, { l: 0.014, h: 0.03 }) })
  }
  return k.modele({ reglages: ['Hauteur de barre', 'Sécurités'], azimut: -36 })
}

export function cageSquat(): Modele {
  const B = v(0, 1.4, -0.13), { k, m } = squat(B, 0.46, auSol(0.18, 0.15, 0.35), 0.56)
  for (const s of [-1, 1]) {
    for (const z of [-0.62, 0.52]) montant(k.fixe, s * 0.56, z, 2.2, 0.075)
    k.longeron([s * 0.56, -0.8], [s * 0.56, 0.75])
    k.fixe.tube([v(s * 0.56, 2.17, -0.66), v(s * 0.56, 2.17, 0.56)], CHASSIS, { l: 0.07, h: 0.07, bouts: true })
    k.fixe.reglage(() => {
      // Barres de sécurité et crochets.
      k.fixe.tube([v(s * 0.56, 0.72, -0.58), v(s * 0.56, 0.72, 0.6)], REGLAGE, { l: 0.045, h: 0.05, bouts: true })
      k.fixe.tube([v(s * 0.56, 1.36, 0.49), v(s * 0.56, 1.35, 0.4), v(s * 0.56, 1.43, 0.37)], REGLAGE, { l: 0.055, h: 0.022, haut: Y, conge: 0.03 })
    })
    k.reserve(v(s * 0.6, 0.45, -0.62), v(s, 0, 0), [0.225, 0.225]); k.reserve(v(s * 0.6, 1.0, -0.62), v(s, 0, 0), [0.225])
  }
  for (const y of [0.34, 2.17]) k.fixe.tube([v(-0.56, y, -0.62), v(0.56, y, -0.62)], CHASSIS, { l: 0.06, h: 0.07 })
  k.fixe.barre([v(-0.56, 2.15, 0.52), v(0.56, 2.15, 0.52)], 0.016, CHROME, 0, 18)
  barre(k.mobile(m), B)
  return k.modele({ reglages: ['Hauteur des supports', 'Sécurités'], azimut: -34 })
}

/** Fût de barre coudée, de -0,6 à 0,6 m autour de `c`. `av` est le sens des creux. */
export function barreEZ(p: ReturnType<Montage['mobile']>, c: Vector3, av: Vector3, rayons = [0.17]) {
  const en = (x: number, d: number) => c.clone().add(v(x, 0, 0)).addScaledVector(av, d)
  for (const s of [1, -1]) {
    p.barre([en(0, 0.03), en(s * 0.06, 0.03), en(s * 0.13, 0), en(s * 0.25, 0.03), en(s * 0.33, 0), en(s * 0.42, 0)], 0.014, CHROME, 0.02, 16)
    p.porteDisques(en(s * 0.42, 0), v(s, 0, 0), rayons, 0.2)
  }
}

export function pupitreCurl(): Modele {
  const E = v(0.18, 0.86, 0.34), u = v(0, -0.53, 0.85).normalize(), paume = v(0, -u.z, u.y).negate()
  const G = E.clone().addScaledVector(u, 0.339).addScaledVector(paume, 0.03)
  const m = tourne(E, v(-1, 0, 0), 1.75)
  const k = new Montage((t): Pose => ({
    bassin: v(0, 0.56, -0.02), penche: 0.1, lombaires: 0.03, thorax: 0.05, cou: 0.1, tete: 0.05, epaule: { haut: 0, avant: 0.035 },
    main: tenir(m(t), G, X, u), coude: v(0.12, -1, 0.25), pied: auSol(0.2, 0.42), genou: v(0.2, 1, 0.6),
  }))
  k.siege({ z: 0.04, h: 0.36 })
  const a = k.coussin(k.fixe, { centre: v(0, 0.84, 0.355), vers: v(0, 0.86, 0.5), haut: v(0, 0.5, -0.86), l: 0.56, h: 0.24, e: 0.06, bombe: 0.002, mou: 0.003, recul: 0.1 })
  k.longeron([0, -0.3], [0, 0.78]); k.longeron([-0.36, 0.7], [0.36, 0.7]); k.longeron([-0.27, -0.22], [0.27, -0.22])
  k.fixe.tube([v(0, 0.05, 0.62), v(0, 0.55, 0.52), a.dos], CHASSIS, { l: 0.07, h: 0.09, conge: 0.15, haut: Z })
  k.fixe.bloc(a.M.clone().setPosition(a.dos), 0.3, 0.16, 0.014, 0.004, CAPOT)
  for (const s of [-1, 1]) {
    k.fixe.tube([v(0, 0.5, 0.53), v(s * 0.3, 0.56, 0.6), v(s * 0.3, 0.74, 0.66)], CHASSIS, { l: 0.035, h: 0.045, conge: 0.08, haut: Z })
    k.fixe.tube([v(s * 0.3, 0.72, 0.655), v(s * 0.3, 0.73, 0.71), v(s * 0.3, 0.79, 0.73)], CHASSIS, { l: 0.04, h: 0.018, haut: Y, conge: 0.02 })
  }
  barreEZ(k.mobile(m), v(0, G.y, G.z), paume.clone().multiplyScalar(0.3))
  return k.modele({ reglages: ['Siège'], azimut: -50 })
}

/** Extension au banc à lombaires, corps à 45°. */
export function bancLombaires(): Modele {
  const H = v(0, 1.0, 0.05), a = 0.78, l = v(0, Math.cos(a), Math.sin(a)), n = v(0, -Math.sin(a), Math.cos(a))
  const ch = H.clone().addScaledVector(l, -0.845).setX(0.12)
  const pied = { appui: ch.clone().addScaledVector(l, -0.078).addScaledVector(n, 0.085), dir: n.clone().add(v(0.1, 0, 0)), dessus: l.clone() }
  const corps = (t: number) => ({ bassin: H.clone(), penche: melange(1.8, 0.76, t), lombaires: melange(0.06, 0, t), thorax: melange(0.12, -0.03, t), cou: 0, tete: 0, pied, genou: v(0, 0.2, 1) })
  const k = new Montage((t): Pose => ({ ...corps(t), epaule: { haut: 0, avant: 0.03 }, main: sur(corps(t), 'thorax', v(-0.03, 0.13, 0.19), v(0.5, 1, 0), v(-1, 0.4, -0.1)), coude: direction(tourne(v(0, 0, 0), X, melange(1.8, 0.76, t))(1), v(1, -0.8, 0.2)) }))
  for (const s of [-1, 1]) {
    const c = k.coussin(k.fixe, { centre: H.clone().addScaledVector(l, -0.2).setX(s * 0.115), vers: n.clone().negate(), haut: l, l: 0.17, h: 0.25, e: 0.09, reglage: true, bombe: 0.012 })
    k.fixe.tube([c.dos, v(s * 0.06, c.dos.y - 0.12, c.dos.z - 0.03)], CHASSIS, { l: 0.05, h: 0.05, haut: Z })
  }
  k.fixe.tube([v(0, 0.05, 0.5), v(0, 0.66, 0.26), v(0, 0.7, 0.2)], CHASSIS, { l: 0.13, h: 0.07, haut: Z })
  k.longeron([0, -0.86], [0, 0.72]); k.longeron([-0.34, 0.6], [0.34, 0.6]); k.longeron([-0.3, -0.78], [0.3, -0.78])
  k.fixe.tube([v(0, 0.52, 0.34), v(0, 0.24, -0.38), v(0, 0.05, -0.6)], CHASSIS, { l: 0.06, h: 0.07, conge: 0.1 })
  k.plateau(k.fixe, plan(pied.appui.clone().setX(0).addScaledVector(n, -0.05), l, n), 0.46, 0.3)
  k.fixe.tube([pied.appui.clone().setX(0).addScaledVector(l, -0.03), v(0, 0.12, -0.6)], CHASSIS, { l: 0.07, h: 0.07, haut: Z })
  const b = k.boudin(k.fixe, { centre: ch.clone().setX(0).addScaledVector(l, 0.09), vers: n, axe: X, rayon: 0.05, longueur: 0.4 })
  k.fixe.barre([v(0, b.y, b.z), v(0, b.y - 0.02, b.z - 0.08), pied.appui.clone().setX(0).addScaledVector(n, -0.17).addScaledVector(l, -0.02)], 0.016, CHROME, 0.04, 14)
  for (const s of [-1, 1]) { k.fixe.barre([v(s * 0.05, 0.62, 0.3), v(s * 0.36, 0.62, 0.32), v(s * 0.36, 0.72, 0.42)], 0.0125, CHROME, 0.04, 14); k.fixe.poignee(v(s * 0.36, 0.69, 0.39), v(0, 1, 1), 0.11) }
  k.fixe.molette(v(0.066, 0.6, 0.31), X)
  return k.modele({ reglages: ['Hauteur d’appui'], azimut: 128, mainsLibres: true })
}

/** Glute ham : le corps gainé pivote autour des genoux. */
export function bancGhd(): Modele {
  const K = v(0.1, 0.86, 0.1), p = (t: number) => melange(1.38, 0.12, t)
  const d = v(0, -0.06, -1).normalize(), av = v(0, -1, 0.06).normalize(), ch = K.clone().addScaledVector(d, 0.425)
  const pied = { appui: ch.clone().addScaledVector(d, 0.078).addScaledVector(av, 0.085), dir: av, dessus: d.clone().negate() }
  const corps = (t: number) => { const q = p(t); return { bassin: v(0, K.y, K.z).add(v(0, Math.cos(q), Math.sin(q)).multiplyScalar(0.428)).add(v(0, 0.005, 0)), penche: q, lombaires: 0, thorax: 0, cou: -0.05, tete: -0.05, pied, genou: v(0, -0.6, 1) } }
  const k = new Montage((t): Pose => ({ ...corps(t), epaule: { haut: 0, avant: 0.03 }, main: sur(corps(t), 'thorax', v(-0.03, 0.13, 0.19), v(0.5, 1, 0), v(-1, 0.4, -0.1)), coude: direction(tourne(v(0, 0, 0), X, p(t))(1), v(1, -0.8, 0.2)) }))
  for (const s of [-1, 1]) k.coussin(k.fixe, { centre: v(s * 0.115, K.y, K.z - 0.02), vers: Y, haut: Z, l: 0.19, h: 0.26, e: 0.13, bombe: 0.025, recul: 0.25 })
  const y = K.y - 0.21
  k.fixe.bloc(plan(v(0, y - 0.006, 0.08), Y, Z), 0.42, 0.22, 0.02, 0.006, CHASSIS)
  k.fixe.tube([v(0, 0.05, 0.12), v(0, y - 0.01, 0.08)], CHASSIS, { l: 0.09, h: 0.11, haut: Z })
  k.longeron([0, -0.86], [0, 0.72]); k.longeron([-0.36, 0.62], [0.36, 0.62]); k.longeron([-0.36, -0.78], [0.36, -0.78])
  k.fixe.tube([v(0, 0.05, -0.62), v(0, 1.0, -0.54)], CHASSIS, { l: 0.07, h: 0.08, haut: Z, bouts: true })
  k.fixe.tube([v(0, 0.48, 0.08), v(0, 0.48, -0.56)], CHASSIS, { l: 0.05, h: 0.07 })
  k.fixe.reglage(() => { k.fixe.bloc(plan(v(0, ch.y - 0.04, -0.52), Z, Y), 0.1, 0.16, 0.12, 0.01, REGLAGE) })
  k.plateau(k.fixe, plan(pied.appui.clone().setX(0).addScaledVector(av, -0.03), d.clone().negate(), av), 0.46, 0.32)
  for (const [vers, dy] of [[v(0, -1, 0), 0], [v(0, 1, 0), 0]] as const) {
    const b = k.boudin(k.fixe, { centre: v(0, ch.y + dy, ch.z + 0.08), vers, axe: X, rayon: 0.045, longueur: 0.42 })
    for (const s of [-1, 1]) k.fixe.barre([v(s * 0.2, b.y, b.z), v(s * 0.25, b.y, b.z), v(s * 0.25, ch.y - 0.04, -0.46), v(0, ch.y - 0.04, -0.5)], 0.0125, CHROME, 0.03, 12)
  }
  for (const s of [-1, 1]) { k.fixe.barre([v(s * 0.05, y - 0.05, 0.12), v(s * 0.3, y - 0.05, 0.2), v(s * 0.3, y + 0.12, 0.34)], 0.0135, CHROME, 0.05, 14); k.fixe.poignee(v(s * 0.3, y + 0.09, 0.315), v(0, 0.17, 0.14), 0.11) }
  return k.modele({ reglages: ['Repose-pieds'], azimut: 132, mainsLibres: true })
}

/** Relevé de buste sur banc incliné. */
export function bancAbdos(): Modele {
  const H = v(0, 0.62, 0), p0 = -1.9
  const g = v(0.12, 0.86, 0.35), d = v(0, -0.88, 0.47).normalize(), av = v(0, 0.47, 0.88).normalize(), ch = g.clone().addScaledVector(d, 0.425)
  const pied = { appui: ch.clone().addScaledVector(d, 0.078).addScaledVector(av, 0.085), dir: av, dessus: d.clone().negate() }
  const corps = (t: number) => ({ bassin: H.clone(), penche: melange(p0, -0.62, t), lombaires: melange(0, 0.34, t), thorax: melange(0.02, 0.36, t), cou: melange(0.1, 0.12, t), tete: 0.06, pied, genou: v(0.05, 1, 0.2) })
  const k = new Montage((t): Pose => ({ ...corps(t), epaule: { haut: 0, avant: 0.03 }, main: sur(corps(t), 'thorax', v(-0.03, 0.13, 0.19), v(0.5, 1, 0), v(-1, 0.4, -0.1)), coude: direction(tourne(v(0, 0, 0), X, melange(p0, 0, t))(1), v(1, -0.8, 0.2)) }))
  const u = v(0, Math.cos(p0), Math.sin(p0)), n = v(0, -Math.sin(p0), Math.cos(p0))
  const c = k.coussin(k.fixe, { centre: H.clone().addScaledVector(u, 0.4), vers: n, haut: u, l: 0.3, h: 0.9, e: 0.075, affine: 1, bombe: 0.004 })
  const en = (q: number) => c.dos.clone().addScaledVector(u, q).addScaledVector(n, -0.035)
  k.fixe.tube([en(0.5), en(-0.55)], CHASSIS, { l: 0.07, h: 0.07, bouts: true })
  k.fixe.tube([v(0, 0.05, 0.3), v(0, 0.76, 0.28)], CHASSIS, { l: 0.07, h: 0.08, haut: Z, bouts: true })
  k.fixe.tube([en(-0.5), v(0, en(-0.5).y - 0.02, 0.28)], CHASSIS, { l: 0.05, h: 0.06 })
  k.fixe.tube([v(0, 0.05, -0.66), en(0.3)], CHASSIS, { l: 0.06, h: 0.07, haut: Z })
  k.longeron([0, -0.9], [0, 0.66]); k.longeron([-0.3, 0.58], [0.3, 0.58]); k.longeron([-0.3, -0.82], [0.3, -0.82])
  const b1 = k.boudin(k.fixe, { centre: v(0, 0.775, 0.2), vers: v(0, 0.77, -0.64), axe: X, rayon: 0.05, longueur: 0.42, reglage: true, recul: 0.14 })

  k.fixe.barre([v(0, 0.72, 0.28), v(0, b1.y, b1.z)], 0.017, CHROME)
  const b2 = k.boudin(k.fixe, { centre: v(0, ch.y + 0.07, ch.z), vers: v(0, -0.45, -0.9), axe: X, rayon: 0.05, longueur: 0.4, reglage: true })
  k.fixe.barre([v(0, 0.3, 0.3), v(0, 0.34, 0.66), v(0, b2.y, b2.z)], 0.017, CHROME, 0.06, 16)
  k.fixe.molette(v(0.035, 0.42, 0.29), X)
  return k.modele({ reglages: ['Boudins'], azimut: -62, mainsLibres: true, piedsLibres: true })
}
