import { assis, autre, CAPOT, CHASSIS, CHROME, direction, Matrix4, type Modele, Montage, point, type Pose, plan, tourne, v, Vector3, X, Y, Z } from './montage.ts'

/** Genou assis : hanche à `y`, cuisse horizontale. Le pied suit la rotation du genou. */
const TIBIA = 0.425
/** Appui de la semelle quand le tibia part du genou dans la direction `d`, pied à l'équerre vers `avant`. */
const piedLibre = (genou: Vector3, d: Vector3, avant: Vector3) => {
  const cheville = genou.clone().addScaledVector(d, TIBIA)
  return { appui: cheville.clone().addScaledVector(d, 0.078).addScaledVector(avant, 0.085), dir: avant, dessus: d.clone().negate() }
}

/** Extension de jambes : l'axe de la machine passe par le genou. */
export function extensionJambes(): Modele {
  const H = 0.66, KN = v(0.1, H + 0.01, 0.43)
  const d0 = v(0, -0.98, -0.2).normalize(), a0 = v(0, -0.2, 0.98).normalize()
  const m = tourne(KN, v(-1, 0, 0), 1.62)
  const p0 = piedLibre(KN, d0, a0)
  const k = new Montage((t): Pose => ({
    ...assis(H, -0.2), epaule: { haut: -0.01, avant: -0.01 },
    main: { prise: v(0.29, H - 0.03, 0.14), pouce: Z, dir: v(0.35, -0.9, 0) }, coude: v(0.5, 0, -1),
    pied: { appui: point(m(t), p0.appui), dir: direction(m(t), p0.dir), dessus: direction(m(t), p0.dessus) }, genou: direction(m(t), a0),
  }))
  const s = k.siege({ z: 0.115, h: 0.38, reglage: false, colonne: false, l: 0.42, affine: 0.95 })
  k.fixe.tube([v(0, 0.05, 0.1), v(0, s.dos.y, 0.12)], CHASSIS, { l: 0.09, h: 0.12, haut: Z })
  const d = k.dossier({ reglage: true, haut: 0.66 })
  k.mat(d, -0.36)
  k.fixe.molette(v(0.04, 0.5, -0.32), X)
  k.longeron([0, -0.5], [0, 0.66])
  k.longeron([-0.36, -0.44], [0.98, -0.44])
  k.longeron([-0.3, 0.6], [0.3, 0.6])
  for (const c of [-1, 1]) {
    k.fixe.barre([v(c * 0.12, s.dos.y - 0.02, 0.05), v(c * 0.29, s.dos.y - 0.02, 0.05), v(c * 0.29, H - 0.03, 0.06), v(c * 0.29, H - 0.03, 0.22)], 0.0125, CHROME, 0.03, 14)
    k.fixe.poignee(v(c * 0.29, H - 0.03, 0.14), Z, 0.14)
  }
  k.fixe.tube([v(0.04, 0.5, 0.12), v(0.27, 0.56, 0.2), v(0.27, KN.y, KN.z)], CHASSIS, { l: 0.05, h: 0.07, conge: 0.1, haut: Z })
  k.fixe.palier(v(0.27, KN.y, KN.z), X, 0.048, 0.05)
  const b = k.mobile(m)
  b.palier(v(0.325, KN.y, KN.z), X, 0.055, 0.05, CHASSIS)
  b.disque(v(0.36, KN.y, KN.z), X, 0.085, 0.012)
  const c = k.boudin(b, { centre: point(new Matrix4(), KN).addScaledVector(d0, 0.35).setX(0), vers: a0.clone().negate(), axe: X, rayon: 0.05, longueur: 0.36, reglage: true })
  k.levier(b, [v(0.325, KN.y, KN.z), v(0.325, KN.y - 0.15, KN.z + 0.02), v(0.26, c.y + 0.02, c.z + 0.01), v(0.2, c.y, c.z)], { l: 0.045, h: 0.04, conge: 0.08, haut: Z })
  b.molette(v(0.366, KN.y + 0.06, KN.z), X)
  k.tour({ x: 0.8, z: -0.3, plaques: 16 })
  b.cylindre(v(0.34, KN.y - 0.03, KN.z - 0.15), X, 0.011, 0.05, CHROME)
  b.tube([v(0.335, KN.y, KN.z), v(0.335, KN.y - 0.03, KN.z - 0.16)], CHASSIS, { l: 0.016, h: 0.045, haut: Y })
  k.tirer(v(0.345, KN.y + 0.02, KN.z + 0.15), m, { x: 0.345, z: 0.5 })
  b.tube([v(0.345, KN.y, KN.z), v(0.345, KN.y + 0.02, KN.z + 0.16)], CHASSIS, { l: 0.016, h: 0.045, haut: Y })
  return k.modele({ reglages: ['Dossier', 'Boudin', 'Départ'], azimut: -48, piedsLibres: true })
}

/** Leg curl assis : le boudin passe derrière les chevilles, une cale tient les cuisses. */
export function legCurlAssis(): Modele {
  const H = 0.66, KN = v(0.1, H + 0.01, 0.43)
  const d0 = v(0, -0.12, 0.99).normalize(), a0 = v(0, 0.99, 0.12).normalize()
  const m = tourne(KN, X, 1.72)
  const p0 = piedLibre(KN, d0, a0)
  const k = new Montage((t): Pose => ({
    ...assis(H, -0.2), epaule: { haut: -0.01, avant: 0.01 },
    main: { prise: v(0.2, H + 0.27, 0.36), pouce: v(-1, 0, 0), dir: v(0, 0.3, 1) }, coude: v(0.8, -0.8, -0.3),
    pied: { appui: point(m(t), p0.appui), dir: direction(m(t), p0.dir), dessus: direction(m(t), p0.dessus) }, genou: v(0, 1, 0.2),
  }))
  const s = k.siege({ z: 0.1, h: 0.34, reglage: false, colonne: false, l: 0.42, affine: 0.95 })
  k.fixe.tube([v(0, 0.05, 0.06), v(0, s.dos.y, 0.08)], CHASSIS, { l: 0.09, h: 0.12, haut: Z })
  const d = k.dossier({ reglage: true, haut: 0.66 })
  k.mat(d, -0.36)
  k.fixe.molette(v(0.04, 0.5, -0.32), X)
  k.longeron([0, -0.5], [0, 0.5])
  k.longeron([-0.36, -0.44], [0.98, -0.44])
  k.longeron([-0.34, 0.44], [0.4, 0.44])
  for (const x of [-0.3, 0.27]) {
    k.fixe.tube([v(x, 0.05, 0.44), v(x, KN.y + (x > 0 ? 0 : 0.12), KN.z), v(x, H + 0.2, 0.36)], CHASSIS, { l: 0.045, h: 0.07, conge: 0.1, haut: Z, bouts: true })
  }
  k.fixe.palier(v(0.27, KN.y, KN.z), X, 0.05, 0.055)
  // Cale-cuisses et poignées, sur la même traverse réglable.
  const g = k.boudin(k.fixe, { centre: v(0, H, 0.33), vers: v(0, -1, 0), axe: X, rayon: 0.05, longueur: 0.4, reglage: true })
  k.fixe.barre([v(-0.3, g.y, g.z), v(0.27, g.y, g.z)], 0.0125, CHROME)
  k.fixe.barre([v(-0.3, H + 0.18, 0.36), v(-0.3, H + 0.27, 0.36), v(0.27, H + 0.27, 0.36), v(0.27, H + 0.18, 0.36)], 0.0125, CHROME, 0.04, 14)
  for (const c of [-1, 1]) k.fixe.poignee(v(c * 0.2, H + 0.27, 0.36), X, 0.12)
  const b = k.mobile(m)
  b.palier(v(0.33, KN.y, KN.z), X, 0.055, 0.05, CHASSIS)
  b.disque(v(0.365, KN.y, KN.z), X, 0.085, 0.012)
  const c = k.boudin(b, { centre: KN.clone().addScaledVector(d0, 0.36).setX(0), vers: Y, axe: X, rayon: 0.05, longueur: 0.36, reglage: true })
  k.levier(b, [v(0.33, KN.y, KN.z), v(0.33, KN.y - 0.03, KN.z + 0.18), v(0.26, c.y, c.z - 0.02), v(0.2, c.y, c.z)], { l: 0.04, h: 0.045, conge: 0.08, haut: Y })
  k.tour({ x: 0.8, z: -0.3, plaques: 16 })
  const A = v(0.35, KN.y - 0.1, KN.z - 0.12)
  b.tube([v(0.35, KN.y, KN.z), A.clone()], CHASSIS, { l: 0.016, h: 0.05, haut: X })
  b.cylindre(A, X, 0.011, 0.045, CHROME)
  k.tirer(A, m, { x: 0.35, z: 0.4 })
  return k.modele({ reglages: ['Dossier', 'Boudin', 'Cale-cuisses'], azimut: -48, piedsLibres: true })
}

/** Leg curl allongé : à plat ventre, l'axe passe par le genou. */
export function legCurlAllonge(): Modele {
  const y = 0.8
  // Tête vers -Z : le dos regarde le plafond.
  const KN = v(0.1, y - 0.03, 0.43)
  const d0 = v(0, -0.02, 1).normalize(), a0 = v(0, -1, -0.02)
  const m = tourne(KN, v(-1, 0, 0), 1.85)
  const p0 = piedLibre(KN, d0, a0)
  const G = v(0.2, y - 0.25, -0.5)
  const k = new Montage((t): Pose => ({
    bassin: v(0, y, 0), penche: -Math.PI / 2 - 0.06, torsion: { bassin: Math.PI }, lombaires: -0.03, thorax: -0.05, cou: -0.12, tete: -0.1,
    epaule: { haut: 0.01, avant: 0.01 }, main: { prise: autre(G), pouce: Z, dir: v(0, -1, -0.2) }, coude: v(-1, -0.1, 0.5),
    pied: { appui: autre(point(m(t), p0.appui)), dir: direction(m(t), p0.dir), dessus: direction(m(t), p0.dessus) }, genou: v(0, -1, 0),
  }))
  // Deux coussins en toit : hanches cassées, bas du dos au repos.
  const a = k.coussin(k.fixe, { centre: v(0, y, 0.16), vers: v(0, 1, 0.06), haut: v(0, 0.06, -1), l: 0.42, h: 0.4, bombe: 0.004 })
  const c = k.coussin(k.fixe, { centre: v(0, y, -0.35), vers: v(0, 1, -0.02), haut: v(0, -0.02, -1), l: 0.36, h: 0.56, bombe: 0.004, affine: 0.8 })
  k.fixe.tube([v(0, 0.05, -0.5), v(0, c.dos.y - 0.04, -0.42), v(0, a.dos.y - 0.04, 0.3)], CHASSIS, { l: 0.08, h: 0.08, conge: 0.12 })
  k.fixe.tube([v(0, 0.05, 0.2), v(0, a.dos.y - 0.04, 0.2)], CHASSIS, { l: 0.08, h: 0.1, haut: Z })
  k.longeron([0, -0.7], [0, 0.6])
  k.longeron([-0.3, -0.62], [0.3, -0.62])
  k.longeron([-0.36, 0.2], [0.98, 0.2])
  for (const s of [-1, 1]) {
    k.fixe.barre([v(0, c.dos.y - 0.03, -0.42), v(s * 0.2, c.dos.y - 0.03, -0.42), v(s * 0.2, G.y, -0.42), v(s * 0.2, G.y, -0.58)], 0.0125, CHROME, 0.03, 14)
    k.fixe.poignee(v(s * 0.2, G.y, -0.5), Z, 0.14)
  }
  k.fixe.tube([v(0.03, a.dos.y - 0.05, 0.25), v(0.28, a.dos.y - 0.05, 0.27), v(0.28, KN.y, KN.z)], CHASSIS, { l: 0.05, h: 0.07, conge: 0.08, haut: Z })
  k.fixe.palier(v(0.28, KN.y, KN.z), X, 0.048, 0.05)
  const b = k.mobile(m)
  b.palier(v(0.335, KN.y, KN.z), X, 0.055, 0.05, CHASSIS)
  b.disque(v(0.37, KN.y, KN.z), X, 0.085, 0.012)
  const r = k.boudin(b, { centre: KN.clone().addScaledVector(d0, 0.34).setX(0), vers: v(0, -1, 0), axe: X, rayon: 0.05, longueur: 0.36, reglage: true })
  k.levier(b, [v(0.335, KN.y, KN.z), v(0.335, KN.y + 0.02, KN.z + 0.15), v(0.27, r.y, r.z - 0.02), v(0.2, r.y, r.z)], { l: 0.04, h: 0.045, conge: 0.08, haut: Y })
  b.molette(v(0.376, KN.y - 0.06, KN.z), X)
  const A = v(0.355, KN.y - 0.08, KN.z + 0.14)
  b.tube([v(0.355, KN.y, KN.z), A.clone()], CHASSIS, { l: 0.016, h: 0.05, haut: X })
  b.cylindre(A, X, 0.011, 0.045, CHROME)
  k.tour({ x: 0.8, z: 0.1, plaques: 14 })
  k.tirer(A, m, { x: 0.355, z: 0.55 })
  return k.modele({ reglages: ['Boudin', 'Départ'], azimut: -52, piedsLibres: true })
}

/** Adducteurs et abducteurs : deux berceaux tournent sous les hanches. */
export function adducteurs(): Modele {
  const H = 0.62, P = v(0.09, H, 0.02)
  const m = tourne(P, Y, -0.72)
  const ouvre = tourne(P, Y, 0.78)(1)
  const pied0 = { appui: v(0.13, 0.2, 0.52), dir: v(0.05, 0.2, 1), dessus: v(0, 1, -0.2) }
  const k = new Montage((t): Pose => {
    const M = m(t).multiply(ouvre)
    return {
      ...assis(H, -0.3), epaule: { haut: -0.01, avant: 0 },
      main: { prise: v(0.29, H + 0.02, 0.02), pouce: v(0, 0.2, 1), dir: v(0.3, -0.9, 0) }, coude: v(0.7, 0, -1),
      pied: { appui: point(M, pied0.appui), dir: direction(M, pied0.dir), dessus: pied0.dessus }, genou: direction(M, v(0, 1, 0.5)),
    }
  })
  const s = k.siege({ z: 0.03, h: 0.32, reglage: false, colonne: false, l: 0.36 })
  k.fixe.tube([v(0, 0.05, 0.02), v(0, s.dos.y, 0.02)], CHASSIS, { l: 0.1, h: 0.12, haut: Z })
  const d = k.dossier({ haut: 0.68 })
  k.mat(d, -0.42)
  k.longeron([0, -0.56], [0, 0.42])
  k.longeron([-0.36, -0.5], [0.98, -0.5])
  k.longeron([-0.3, 0.36], [0.3, 0.36])
  for (const c of [-1, 1]) {
    k.fixe.barre([v(c * 0.1, s.dos.y - 0.02, -0.06), v(c * 0.29, s.dos.y - 0.02, -0.06), v(c * 0.29, H + 0.005, -0.06), v(c * 0.29, H + 0.035, 0.1)], 0.0125, CHROME, 0.03, 14)
    k.fixe.poignee(v(c * 0.29, H + 0.02, 0.02), v(0, 0.2, 1), 0.13)
  }
  const b = k.paire(m)
  const en = (p: Vector3) => point(ouvre, p), dir = (q: Vector3) => direction(ouvre, q)
  // Coussin contre l'intérieur du genou, appui de mollet et cale-pied.
  const c = k.coussin(b, { centre: en(v(0.1, H + 0.0, 0.36)), vers: dir(X), haut: dir(Z), l: 0.16, h: 0.24, e: 0.06, reglage: true, recul: 0.13 })
  b.tube([v(P.x, 0.3, P.z), en(v(P.x, 0.3, 0.22)), en(v(P.x, 0.11, 0.33)), en(v(0.12, 0.12, 0.52))], CHASSIS, { l: 0.045, h: 0.06, conge: 0.1, bouts: true })
  b.palier(v(P.x, 0.3, P.z), Y, 0.045, 0.07, CAPOT)
  b.barre([en(v(P.x, 0.3, 0.18)), c.dos.clone().setY(0.42), c.dos], 0.014, CHROME, 0.05, 14)
  k.plateau(b, plan(point(ouvre, pied0.appui).addScaledVector(dir(pied0.dir), -0.03).add(v(0, -0.004, 0)), pied0.dessus, dir(pied0.dir)), 0.13, 0.3, 7)
  k.fixe.tube([v(-0.09, 0.22, P.z), v(0.09, 0.22, P.z)], CHASSIS, { l: 0.09, h: 0.06, bouts: true })
  k.tour({ x: 0.8, z: -0.3, plaques: 16 })
  const A = v(P.x + 0.15, 0.3, P.z + 0.02)
  b.tube([v(P.x, 0.3, P.z), A.clone()], CHASSIS, { l: 0.05, h: 0.014 })
  k.tirerPaire(A.clone().setY(0.315), m, { x: P.x + 0.14, y: 0.27, z: -0.26, sens: v(0, -1, 0), arrive: v(0, 0, -1), chape: false, zc: -0.41 })
  return k.modele({ reglages: ['Écartement', 'Sens des coussins'], azimut: -24 })
}

/** Presse à mollets : jambes tendues, seule la cheville travaille. */
export function presseMollets(): Modele {
  const H = 0.6
  // Le plateau pivote autour de l'axe des chevilles : le bassin ne bouge pas.
  const ch = v(0.11, H + 0.02, 0.845), avant = v(0, 0.93, -0.37).normalize()
  const m = tourne(ch, X, 0.62)
  const dess = v(0, -avant.z, avant.y).negate()
  const app = ch.clone().addScaledVector(avant, 0.085).addScaledVector(dess, -0.078)
  const k = new Montage((t): Pose => ({
    ...assis(H, -0.35), epaule: { haut: -0.01, avant: 0 },
    main: { prise: v(0.3, H - 0.02, 0.12), pouce: Z, dir: v(0.35, -0.9, 0) }, coude: v(0.6, 0, -1),
    pied: { appui: point(m(t), app), dir: direction(m(t), avant), dessus: direction(m(t), dess) }, genou: v(0.1, 1, 0),
  }))
  const s = k.siege({ z: 0.1, h: 0.42, reglage: false, colonne: false })
  k.fixe.tube([v(0, 0.05, 0.06), v(0, s.dos.y, 0.06)], CHASSIS, { l: 0.09, h: 0.12, haut: Z })
  const d = k.dossier({ haut: 0.7, reglage: true })
  k.mat(d, -0.5)
  k.longeron([0, -0.62], [0, 1.16])
  k.longeron([-0.36, -0.56], [0.36, -0.56])
  k.longeron([-0.36, 1.1], [0.98, 1.1])
  for (const c of [-1, 1]) {
    k.fixe.barre([v(c * 0.12, s.dos.y - 0.02, 0.03), v(c * 0.3, s.dos.y - 0.02, 0.03), v(c * 0.3, H - 0.02, 0.04), v(c * 0.3, H - 0.02, 0.2)], 0.0125, CHROME, 0.03, 14)
    k.fixe.poignee(v(c * 0.3, H - 0.02, 0.12), Z, 0.14)
    k.fixe.tube([v(c * 0.3, 0.05, 1.1), v(c * 0.3, 0.35, 1.02), v(c * 0.3, ch.y, ch.z)], CHASSIS, { l: 0.045, h: 0.08, conge: 0.15, haut: Z, bouts: true })
    k.fixe.palier(v(c * 0.265, ch.y, ch.z), X, 0.04, 0.03)
  }
  const b = k.mobile(m)
  const R = new Matrix4().makeBasis(X, avant, dess).setPosition(app.clone().setX(0).addScaledVector(avant, -0.03))
  k.plateau(b, R, 0.42, 0.3)
  for (const c of [-1, 1]) k.levier(b, [v(c * 0.23, ch.y, ch.z), v(c * 0.23, ch.y - 0.02, ch.z + 0.1), v(c * 0.17, ch.y + 0.06, ch.z + 0.09)], { l: 0.02, h: 0.05, conge: 0.04, haut: Y })
  b.tube([v(0, ch.y, ch.z + 0.13), v(0, ch.y + 0.24, ch.z + 0.1)], CHASSIS, { l: 0.05, h: 0.04, haut: Z, bouts: true })
  b.cylindre(v(0, ch.y + 0.23, ch.z + 0.13), X, 0.011, 0.05, CHROME)
  k.tour({ x: 0.8, z: 0.9, plaques: 16, broche: 8 })
  k.tirer(v(0, ch.y + 0.23, ch.z + 0.13), m, { x: 0, y: ch.y + 0.2, z: ch.z - 0.02 + 0.0, sens: X, arrive: v(0, 0, -1), chape: false })
  return k.modele({ reglages: ['Dossier'], azimut: -55 })
}
