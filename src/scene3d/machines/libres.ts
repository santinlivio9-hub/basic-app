import type { Mouvement } from './montage.ts'
import { auSol, CAOUTCHOUC, CAPOT, CHASSIS, CHROME, debout, direction, glisse, Matrix4, melange, type Modele, Montage, MOUSSE, plan, type Pose, tenir, tourne, v, Vector3, X, Y, Z } from './montage.ts'
import { barreEZ } from './bancs.ts'
import { barre, epaule, haltere, montant, ratelier, sur } from './outils.ts'

/** Tapis de sol caoutchouté, sous les pieds. */
function dalle(k: Montage, l: number, p: number, z = 0) {
  k.fixe.bloc(plan(v(0, -0.008, z), Y, Z), l, p, 0.016, 0.006, CAPOT, undefined, 2, 1)
}

/** Curl debout : la charge suit l'avant-bras. */
function curl(x: number, pouce: Vector3, u0: Vector3, angle: number) {
  const E = v(0.215, 1.1, -0.02), u = u0.clone().normalize(), G = v(x, E.y, E.z).addScaledVector(u, 0.34)
  const m = tourne(E, v(-1, 0, 0), angle)
  const k = new Montage((t): Pose => ({ ...debout(0.915, -0.03, melange(0.04, -0.01, t)), epaule: { haut: 0, avant: 0.005 }, main: tenir(m(t), G, pouce, u), coude: v(0.25, -0.3, -1), pied: auSol(0.12, 0.08), genou: v(0.05, 0, 1) }))
  return { k, m, G }
}

export function halteres(): Modele {
  // Prise neutre le long du corps, puis paume vers le haut en montant.
  const E = v(0.215, 1.1, -0.02), u = v(0.12, -0.97, 0.2).normalize(), G = E.clone().addScaledVector(u, 0.34).add(v(0.012, 0, 0))
  const coude = tourne(E, v(-1, 0, 0), 2.05), poignet = tourne(G, u, (t) => -1.5 * Math.min(1, t * 1.5))
  const m: Mouvement = (t) => coude(t).multiply(poignet(t))
  const k = new Montage((t): Pose => ({ ...debout(0.915, -0.03, melange(0.04, -0.01, t)), epaule: { haut: 0, avant: 0.005 }, main: tenir(m(t), G, Z, u), coude: v(0.25, -0.3, -1), pied: auSol(0.12, 0.08), genou: v(0.05, 0, 1) }))
  haltere(k.paire(m), G, Z, 0.062)
  ratelier(k, -0.62)
  return k.modele({ azimut: -28 })
}

export function barreEz(): Modele {
  const { k, m, G } = curl(0.19, X, v(0, -0.95, 0.31), 2.0)
  barreEZ(k.mobile(m), v(0, G.y, G.z), v(0, 0, 0.35), [0.225])
  dalle(k, 1.5, 0.9, 0.05)
  return k.modele({ azimut: -28 })
}

/** Soulevé de terre : la barre monte à la verticale, contre les jambes. */
export function barreOlympique(): Modele {
  const B = v(0, 0.225, 0.155), haut = 0.775
  const m = glisse((t) => v(0, (haut - B.y) * t, melange(0, 0.0, t)))
  const k = new Montage((t): Pose => {
    // Les hanches montent d'abord : les genoux s'effacent avant le passage de la barre.
    const y = melange(B.y, haut, t), Sy = y + melange(0.632, 0.612, t) - 0.06 * t * (1 - t), hanche = 0.915 - 0.305 * (1 - t) ** 1.5
    const p = Math.acos(Math.min(1, (Sy - hanche) / 0.472)), S = v(0, Sy, B.z - melange(0.03, 0.175, t))
    return {
      bassin: S.addScaledVector(v(0, Math.cos(p), Math.sin(p)), -0.472), penche: p, lombaires: 0, thorax: 0, cou: -0.3 * (1 - t), tete: -0.15 * (1 - t), epaule: { haut: -0.01, avant: 0 },
      main: { prise: v(0.265, y, B.z), pouce: v(-1, 0, 0), dir: v(0, -1, 0) }, coude: v(0.6, 0, -1), pied: auSol(0.12, 0.11, 0.2), genou: v(0.1, 0.1, 1),
    }
  })
  barre(k.mobile(m), B, [0.225, 0.225])
  dalle(k, 0.86, 1.0, 0.05)
  for (const s of [-1, 1]) k.fixe.bloc(plan(v(s * 0.8, -0.006, 0.05), Y, Z), 0.7, 1.0, 0.02, 0.006, CAOUTCHOUC, undefined, 2, 1)
  return k.modele({ azimut: 132 })
}

/** Swing : les hanches lancent la charge, les bras restent tendus. */
export function kettlebells(): Modele {
  const corps = (t: number) => ({ bassin: v(0, melange(0.79, 0.912, t), melange(-0.24, -0.01, t)), penche: melange(1.0, -0.04, t), lombaires: 0, thorax: 0, cou: melange(-0.3, 0, t), tete: melange(-0.15, 0, t), epaule: { haut: 0, avant: 0.03 }, pied: auSol(0.2, 0.08, 0.3), genou: v(0.25, 0, 1) })
  const bras = (t: number) => { const a = melange(-0.42, 1.45, t); return v(0, -Math.cos(a), Math.sin(a)) }
  const G = (t: number) => { const S = epaule(corps(t)); return v(0.048, S.y, S.z).addScaledVector(bras(t), 0.625) }
  const cadre = (t: number) => new Matrix4().makeBasis(X, bras(t).negate(), X.clone().cross(bras(t).negate())).setPosition(G(t).setX(0))
  const inv = cadre(0).invert()
  const m: Mouvement = (t) => cadre(t).multiply(inv)
  const k = new Montage((t): Pose => ({ ...corps(t), main: { prise: G(t), pouce: v(-1, 0, 0), dir: bras(t) }, coude: v(1, 0.2, -0.3) }))
  const b = k.mobile(m), M = cadre(0), en = (x: number, y: number, z = 0) => v(x, y, z).applyMatrix4(M)
  cloche(b, en, bras(0))
  // Deux autres au sol.
  for (const [x, z] of [[0.62, 0.1], [0.62, -0.25]] as const) cloche(k.fixe, (a, c, d = 0) => v(x + (d ?? 0), 0.253 + c, z + a), v(0, -1, 0))
  dalle(k, 0.9, 0.9, 0.02)
  return k.modele({ azimut: -58 })
}
function cloche(p: ReturnType<Montage['mobile']>, en: (x: number, y: number, z?: number) => Vector3, bas: Vector3) {
  const R = 0.1
  const f: [number, number][] = Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 2 + (i / 12) * Math.PI * 0.93; return [Math.max(0.001, R * Math.cos(a)), R * Math.sin(a)] })
  f.splice(0, 3, [0.001, -0.088], [0.055, -0.088], [0.062, -0.08])
  p.revolution(en(0, -0.165), bas.clone().negate(), f, CAOUTCHOUC, 36)
  p.barre([en(-0.062, -0.1), en(-0.085, -0.03), en(-0.07, 0), en(0.07, 0), en(0.085, -0.03), en(0.062, -0.1)], 0.0165, CHROME, 0.03, 16)
  for (const s of [1, -1]) p.cylindre(en(0, -0.165, s * 0.0985), en(0, 0, s).sub(en(0, 0, 0)), 0.032, 0.006, CHASSIS, 0.002, 24)
}

/** Élévation frontale avec un disque tenu à deux mains. */
export function disquesLibres(): Modele {
  const corps = { ...debout(0.915, -0.03, 0.0), pied: auSol(0.12, 0.08), genou: v(0.05, 0, 1), epaule: { haut: 0, avant: 0.02 } }
  const S = epaule(corps), a0 = 0.66, W = 0.96
  const m = tourne(v(0, S.y, S.z), v(-1, 0, 0), W)
  const u = v(0, -Math.cos(a0), Math.sin(a0)), haut = v(0, Math.sin(a0), Math.cos(a0))
  const C = v(0, S.y, S.z).addScaledVector(u, 0.56)
  const k = new Montage((t): Pose => ({ ...corps, main: tenir(m(t), C.clone().setX(0.212), haut, u), coude: direction(m(t), v(1, 0, -0.1).addScaledVector(haut, -0.5)) }))
  k.mobile(m).disque(C, u, 0.225, 0.036)
  // Arbre à disques.
  const z = -0.62
  k.longeron([-0.34, z], [0.34, z]); k.longeron([0, z - 0.26], [0, z + 0.26])
  k.fixe.tube([v(0, 0.05, z), v(0, 1.08, z)], CHASSIS, { l: 0.075, h: 0.075, haut: Z, bouts: true })
  for (const [y, l] of [[0.34, [0.225, 0.225]], [0.83, [0.17, 0.17]]] as const) for (const s of [-1, 1]) k.fixe.porteDisques(v(s * 0.04, y, z), v(s, 0, 0), [...l], 0.2)
  k.fixe.porteDisques(v(0, 0.6, z + 0.04), Z, [0.14], 0.14)
  return k.modele({ azimut: -34 })
}

/** Traction complète, bras tendus au départ. */
export function barreTraction(): Modele {
  const D = 0.46, G = v(0.33, 2.2, 0.04), F = -0.52
  // Le corps recule dès le départ : le visage passe derrière la barre, pas à travers.
  const recul = (t: number) => Math.sin(Math.min(1, t / 0.45) * Math.PI / 2)
  const k = new Montage((t): Pose => ({
    bassin: v(0, 1.155 + D * t, melange(0, -0.1, recul(t))), penche: melange(0.02, -0.17, recul(t)), lombaires: 0, thorax: -0.05, cou: -0.05, tete: -0.05, epaule: { haut: melange(0.05, -0.02, t), avant: 0 },
    main: { prise: G.clone(), pouce: v(-1, 0, 0), dir: v(0, 1, 0.1) }, coude: v(1, -0.6, melange(0.5, 0.05, t)),
    pied: { appui: v(0.06, 0.49 + D * t, -0.36), dir: v(0.05, -0.75, 0.3), dessus: v(0, 0.3, 0.75) }, genou: v(0.02, -0.1, 1),
  }))
  for (const s of [-1, 1]) {
    k.longeron([s * 0.62, -0.7], [s * 0.62, 0.55])
    montant(k.fixe, s * 0.62, F, 2.3, 0.08)
    k.fixe.tube([v(s * 0.62, 2.26, F - 0.02), v(s * 0.62, 2.26, 0.1)], CHASSIS, { l: 0.06, h: 0.07, bouts: true })
    k.fixe.tube([v(s * 0.62, 1.95, F + 0.01), v(s * 0.62, 2.23, F + 0.28)], CHASSIS, { l: 0.04, h: 0.05 })
    k.fixe.tube([v(s * 0.62, 0.05, 0.3), v(s * 0.62, 0.6, F + 0.03)], CHASSIS, { l: 0.05, h: 0.06, haut: Z })
    k.fixe.poignee(v(s * G.x, G.y, G.z), X, 0.15)
    k.fixe.barre([v(s * 0.45, 2.2, 0.04), v(s * 0.52, 2.14, 0.12)], 0.0155, CHROME, 0, 14)
    k.fixe.barre([v(s * 0.1, 2.2, 0.04), v(s * 0.1, 2.2, 0.27)], 0.0155, CHROME, 0, 14); k.fixe.poignee(v(s * 0.1, 2.2, 0.19), v(0, 0, 1), 0.12)
  }
  k.fixe.barre([v(-0.6, 2.225, 0.04), v(-0.5, 2.2, 0.04), v(0.5, 2.2, 0.04), v(0.6, 2.225, 0.04)], 0.0155, CHROME, 0.05, 18)
  k.fixe.tube([v(-0.62, 2.24, F), v(0.62, 2.24, F)], CHASSIS, { l: 0.06, h: 0.07 })
  k.longeron([-0.62, F], [0.62, F], false)
  return k.modele({ azimut: 148, piedsLibres: true })
}

export function barresDips(): Modele {
  const y = 1.24, D = 0.3, G = v(0.29, y, 0.02)
  const k = new Montage((t): Pose => ({
    bassin: v(0, 1.4 - D * t, melange(-0.03, -0.14, t)), penche: melange(0.08, 0.42, t), lombaires: 0, thorax: 0.02, cou: melange(0, -0.2, t), tete: 0, epaule: { haut: melange(-0.015, 0.035, t), avant: 0 },
    main: { prise: G.clone(), pouce: v(0, 0, 1), dir: v(0.35, -1, 0) }, coude: v(0.35, 0.3, -1),
    pied: { appui: v(0.07, 0.72 - D * t, melange(-0.36, -0.42, t)), dir: v(0.05, -0.8, 0.0), dessus: v(0, 0, 1) }, genou: v(0.02, -0.1, 1),
  }))
  for (const s of [-1, 1]) {
    k.longeron([s * 0.34, -0.5], [s * 0.34, 0.56])
    for (const z of [-0.36, 0.42]) k.fixe.tube([v(s * 0.34, 0.05, z), v(s * 0.31, y - 0.03, z)], CHASSIS, { l: 0.06, h: 0.07, haut: Z })
    k.fixe.barre([v(s * 0.29, y, -0.44), v(s * 0.29, y, 0.5)], 0.019, CHROME, 0, 20)
    for (const z of [-0.36, 0.42]) k.fixe.bloc(plan(v(s * 0.3, y - 0.01, z), Y, Z), 0.07, 0.07, 0.05, 0.008, CAPOT)
    k.fixe.poignee(v(s * G.x, G.y, G.z), Z, 0.18, 0.0205)
    for (const z of [-0.445, 0.505]) k.fixe.cylindre(v(s * 0.29, y, z), Z, 0.023, 0.014, CAPOT, 0.004, 18)
    k.fixe.tube([v(s * 0.335, 0.34, -0.36), v(s * 0.335, 0.34, 0.42)], CHASSIS, { l: 0.045, h: 0.05 })
  }
  k.longeron([-0.34, 0.42], [0.34, 0.42], false)
  k.fixe.tube([v(-0.335, 0.34, 0.42), v(0.335, 0.34, 0.42)], CHASSIS, { l: 0.05, h: 0.06 })
  k.plateau(k.fixe, plan(v(0, 0.385, 0.42), Y, Z), 0.5, 0.14, 5)
  return k.modele({ azimut: -34, piedsLibres: true })
}

/** Relevé de genoux, avant-bras posés, dos calé. */
export function chaiseRomaine(): Modele {
  const H = v(0, 1.18, 0), G = v(0.27, 1.38, 0.33)
  const corps = (t: number) => ({ bassin: H.clone(), penche: melange(0, -0.02, t), lombaires: melange(0, 0.02, t), thorax: melange(0, 0.03, t), cou: 0.02, tete: 0.04 })
  const k = new Montage((t): Pose => {
    const a = melange(0.12, 1.75, t), kn = v(0.09, H.y, H.z).add(v(0, -Math.cos(a), Math.sin(a)).multiplyScalar(0.43)), b = melange(-0.12, -0.12, t)
    const d = v(0, -Math.cos(b), Math.sin(b)), av = v(0, -0.35, 1).normalize()
    return { ...corps(t), epaule: { haut: 0.03, avant: 0.01 }, main: { prise: G.clone(), pouce: Y, dir: Z }, coude: v(0.2, -1, -0.2), pied: { appui: kn.addScaledVector(d, 0.5).addScaledVector(av, 0.085), dir: av, dessus: d.clone().negate() }, genou: v(0.02, 0.4, 1) }
  })
  const d = k.dossier({ bas: 0.05, haut: 0.62, l: 0.28 })
  k.longeron([-0.3, -0.62], [-0.3, 0.6]); k.longeron([0.3, -0.62], [0.3, 0.6]); k.longeron([-0.3, -0.42], [0.3, -0.42], false)
  k.fixe.tube([v(0, 0.05, -0.42), v(0, 1.2, -0.3), v(0, 1.96, -0.26)], CHASSIS, { l: 0.08, h: 0.1, haut: Z, conge: 0.2, bouts: true })
  for (const q of [-0.16, 0.16]) k.fixe.tube([v(0, d.dos.y + q, d.dos.z), v(0, d.dos.y + q, -0.28)], CHASSIS, { l: 0.07, h: 0.05 })
  for (const s of [-1, 1]) {
    const a = k.coussin(k.fixe, { centre: v(s * 0.27, 1.38, 0.12), vers: Y, haut: Z, l: 0.13, h: 0.3, e: 0.06, recul: 0.25 })
    k.fixe.tube([v(0, a.dos.y - 0.08, -0.29), v(s * 0.27, a.dos.y - 0.08, -0.22), v(s * 0.27, a.dos.y - 0.03, 0.34)], CHASSIS, { l: 0.05, h: 0.06, conge: 0.1 })
    k.fixe.tube([v(s * 0.27, a.dos.y - 0.05, 0.12), v(s * 0.27, a.dos.y, 0.12)], CHASSIS, { l: 0.06, h: 0.12, haut: Z })
    k.fixe.barre([v(s * 0.27, a.dos.y - 0.03, 0.33), v(s * 0.27, 1.46, 0.33)], 0.0135, CHROME, 0, 14)
    k.fixe.poignee(v(s * G.x, G.y, G.z), Y, 0.14)
    k.fixe.barre([v(0, 1.94, -0.26), v(s * 0.36, 1.96, -0.2), v(s * 0.5, 1.9, -0.12)], 0.0155, CHROME, 0.08, 16); k.fixe.poignee(v(s * 0.43, 1.93, -0.16), v(s * 0.14, -0.06, 0.08), 0.12)
    k.plateau(k.fixe, plan(v(s * 0.3, 0.3, 0.32), Y, Z), 0.16, 0.24, 6)
    k.fixe.tube([v(s * 0.3, 0.05, 0.32), v(s * 0.3, 0.26, 0.32)], CHASSIS, { l: 0.05, h: 0.06, haut: Z })
  }
  return k.modele({ azimut: -32, piedsLibres: true })
}

/** Crunch : les épaules se décollent, le bas du dos reste au sol. */
export function tapisSol(): Modele {
  const p = -Math.PI / 2, corps = (t: number) => ({ bassin: v(0, 0.14, 0), penche: p + 0.02, lombaires: melange(0, 0.16, t), thorax: melange(0, 0.42, t), cou: melange(0.02, 0.2, t), tete: melange(0.02, 0.1, t), pied: auSol(0.13, 0.52, 0.12, 0.012), genou: v(0.08, 1, 0.2) })
  const k = new Montage((t): Pose => ({ ...corps(t), epaule: { haut: 0.02, avant: 0 }, main: sur(corps(t), 'tete', v(0.2, 0.09, 0.0), v(0, 0.2, -1), v(-0.7, 1, 0.1)), coude: v(1, melange(0.25, 0.3, t), -0.4) }))
  k.fixe.bloc(plan(v(0, 0.005, -0.2), Y, Z), 0.62, 1.86, 0.014, 0.005, MOUSSE, undefined, 3, 2)
  for (let i = 0; i < 18; i++) k.fixe.plaque(plan(v(0, 0.0123, -1.05 + i * 0.1), Y, Z), 0.56, 0.006, 0.0008, 0.0002, CAPOT)
  for (const z of [-1.12, 0.72]) k.fixe.bloc(plan(v(0, 0.0125, z), Y, Z), 0.62, 0.012, 0.002, 0.0008, CHASSIS, undefined, 1, 1)
  return k.modele({ azimut: -62, mainsLibres: true })
}
