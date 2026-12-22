import { auSol, autre, CAPOT, CHASSIS, CHROME, debout, direction, Matrix4, melange, type Modele, Montage, point, type Pose, REGLAGE, tenir, tourne, v, X, Y, Z } from './montage.ts'

/** Rail percé et chariot de poulie réglable en hauteur, face à l'utilisateur. */
function rail(k: Montage, x: number, z: number, y: number, haut: number, s = 1) {
  for (const d of [-0.055, 0.055]) k.fixe.barre([v(x + d, 0.06, z), v(x + d, haut, z)], 0.0155, CHROME, 0, 16)
  for (const h of [0.09, haut - 0.03]) k.fixe.bloc(plaqueA(x, h, z), 0.19, 0.06, 0.06, 0.01, CHASSIS)
  k.fixe.reglage(() => {
    k.fixe.bloc(plaqueA(x, y, z), 0.17, 0.15, 0.055, 0.01, REGLAGE)
    k.fixe.cylindre(v(x + s * 0.1, y, z), X, 0.017, 0.04, REGLAGE, 0.004, 18)
  })
  for (const d of [-0.02, 0.02]) k.fixe.bloc(plaqueA(x + d, y, z - 0.055), 0.006, 0.07, 0.09, 0.003, CHASSIS)
}
const plaqueA = (x: number, y: number, z: number) => new Matrix4().setPosition(x, y, z)

/** Tirage de triceps à la poulie haute, barre droite. */
export function poulieHaute(): Modele {
  const E = v(0.215, 1.09, -0.02), u = v(0, 0.35, 0.94).normalize()
  const G = v(0.17, E.y, E.z).addScaledVector(u, 0.34)
  const m = tourne(E, X, 1.62)
  const k = new Montage((t): Pose => ({
    ...debout(0.915, -0.03, 0.13), epaule: { haut: 0, avant: 0.01 }, cou: -0.04,
    main: tenir(m(t), G, v(-1, 0, 0), u), coude: v(0.25, -0.3, -1), pied: auSol(0.12, 0.08), genou: v(0.05, 0, 1),
  }))
  const y = 1.96, z = 0.62
  k.tour({ x: 0, z: 0.86, plaques: 20, broche: 5, hauteur: 2.14 })
  rail(k, 0, z, y, 2.1)
  k.longeron([-0.44, 0.72], [0.44, 0.72])
  k.longeron([0, 0.72], [0, 1.1])
  k.fixe.tube([v(0, 2.11, z - 0.02), v(0, 2.11, 0.86)], CHASSIS, { l: 0.09, h: 0.05 })
  const b = k.mobile(m)
  const c = v(0, G.y, G.z)
  b.barre([v(-0.27, c.y, c.z), v(0.27, c.y, c.z)], 0.0135, CHROME, 0, 16)
  for (const s of [-1, 1]) { b.poignee(v(s * G.x, G.y, G.z), X, 0.13); b.cylindre(v(s * 0.275, c.y, c.z), X, 0.018, 0.014, CAPOT, 0.003, 18) }
  b.cylindre(c, X, 0.024, 0.06, CHROME, 0.004, 20)
  k.tirer(c, m, { x: 0, y, z: z - 0.075, arrive: Y, sens: Z, zc: 0.86, parLeHaut: true })
  // Accessoires rangés sur le montant.
  k.fixe.barre([v(0.19, 1.45, 0.8), v(0.24, 1.45, 0.78), v(0.24, 1.45, 0.7)], 0.008, CHROME, 0.02, 10)
  k.fixe.barre([v(0.24, 1.44, 0.71), v(0.2, 1.3, 0.71), v(0.28, 1.3, 0.71), v(0.24, 1.44, 0.71)], 0.007, CHROME, 0.01, 8)
  return k.modele({ reglages: ['Hauteur', 'Accessoire'], azimut: -128 })
}

/** Curl à la poulie basse. */
export function poulieBasse(): Modele {
  const E = v(0.215, 1.09, -0.03), u = v(0, -0.94, 0.34).normalize()
  const G = v(0.2, E.y, E.z).addScaledVector(u, 0.34)
  const m = tourne(E, v(-1, 0, 0), 1.85)
  const k = new Montage((t): Pose => ({
    ...debout(0.915, -0.06, melange(0.05, 0.0, t)), epaule: { haut: 0, avant: 0.01 },
    main: tenir(m(t), G, X, u), coude: v(0.25, -0.3, -1), pied: auSol(0.12, 0.05), genou: v(0.05, 0, 1),
  }))
  const y = 0.17, z = 0.62
  k.tour({ x: 0, z: 0.86, plaques: 20, broche: 5, hauteur: 2.14 })
  rail(k, 0, z, y + 0.02, 2.1)
  k.longeron([-0.44, 0.72], [0.44, 0.72])
  k.longeron([0, 0.72], [0, 1.1])
  k.fixe.tube([v(0, 2.11, z - 0.02), v(0, 2.11, 0.86)], CHASSIS, { l: 0.09, h: 0.05 })
  const b = k.mobile(m), c = v(0, G.y, G.z)
  b.barre([v(-0.3, c.y, c.z), v(0.3, c.y, c.z)], 0.0135, CHROME, 0, 16)
  for (const s of [-1, 1]) { b.poignee(v(s * G.x, G.y, G.z), X, 0.13); b.cylindre(v(s * 0.305, c.y, c.z), X, 0.018, 0.014, CAPOT, 0.003, 18) }
  b.cylindre(c, X, 0.024, 0.06, CHROME, 0.004, 20)
  k.tirer(c, m, { x: 0, y, z: z - 0.075, chape: false })
  return k.modele({ reglages: ['Accessoire'], azimut: -128 })
}

/** Écarté debout entre deux poulies. */
export function visAVis(): Modele {
  const S = v(0.17, 1.36, 0.06), r0 = v(0.93, -0.02, 0.05).normalize()
  const g = (t: number) => point(tourne(S, v(0, 1, 0.12), -1.42 * t)(1), S.clone().addScaledVector(r0, 0.6)).add(v(melange(0, -0.02, t), 0, 0))
  const poulie = v(1.17, 1.72, -0.06)
  const k = new Montage((t): Pose => ({
    ...debout(0.89, -0.02, 0.2), cou: -0.08, epaule: { haut: -0.01, avant: melange(-0.02, 0.04, t) },
    main: { prise: g(t), pouce: v(0, 1, 0.1), dir: direction(tourne(S, Y, -1.42 * t)(1), v(1, 0, melange(0.35, 0.2, t))) }, coude: direction(tourne(S, Y, -1.1 * t)(1), v(0.1, -0.5, -1)),
    pied: { appui: v(0.11, 0, 0.32), dir: v(0.08, 0, 1), dessus: Y.clone() }, genou: v(0.05, 0, 1),
    droite: { pied: { appui: v(-0.12, 0, -0.16), dir: v(-0.15, 0, 1), dessus: Y.clone() }, genou: v(-0.05, 0, 1) },
  }))
  const P = k.tour({ x: 1.42, z: -0.2, plaques: 18, broche: 4, hauteur: 2.14 })
  const Q = k.tour({ x: -1.42, z: -0.2, plaques: 18, broche: 4, hauteur: 2.14 })
  for (const s of [-1, 1]) {
    rail(k, s * 1.26, -0.06 - 0.0, 1.72, 2.1, -s)
    k.longeron([s * 1.2, -0.5], [s * 1.2, 0.5])
    k.longeron([s * 1.15, -0.2], [s * 1.7, -0.2])
    k.fixe.tube([v(s * 1.42, 2.1, -0.2), v(s * 1.2, 2.16, -0.1), v(s * 1.05, 2.2, -0.06), v(0, 2.2, -0.06)], CHASSIS, { l: 0.08, h: 0.06, conge: 0.12 })
    k.fixe.poignee(v(s * 0.35, 2.12, -0.06), X, 0.16)
    k.fixe.barre([v(s * 0.24, 2.18, -0.06), v(s * 0.24, 2.12, -0.06), v(s * 0.46, 2.12, -0.06), v(s * 0.46, 2.18, -0.06)], 0.013, CHROME, 0.03, 12)
  }
  const e = k.etrier(g, () => v(0, 1, 0.1), poulie)
  const f = k.etrier((t) => autre(g(t)), () => v(0, 1, 0.1), autre(poulie))
  k.tirer(e.attache, e.m, { x: 1.17, y: 1.72, z: -0.06, arrive: X, sens: v(0, -1, 0), zc: -0.31, pile: P })
  k.tirer(f.attache, f.m, { x: -1.17, y: 1.72, z: -0.06, arrive: v(-1, 0, 0), sens: v(0, -1, 0), zc: -0.31, pile: Q })
  return k.modele({ reglages: ['Hauteur', 'Accessoire'], azimut: -22 })
}
