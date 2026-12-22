import { Box3, Matrix4, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { MACHINES } from '../../catalogue/machines.ts'
import { distanceCorps, volumesCorps, volumesPieds } from '../mannequin/formes.ts'
import { maillerCorps } from '../mannequin/maillage.ts'
import { angleEntre, APPUI, PRISE, resoudre, type Os } from '../mannequin/squelette.ts'
import { MODELES_3D } from './index.ts'

const TEMPS = [0, 0.25, 0.5, 0.75, 1]
const position = (m: Matrix4) => new Vector3().setFromMatrixPosition(m)

/** Points répartis sur toutes les faces d'une géométrie, tous les 3 cm environ. `mou` : appartient à un coussin. */
function semer(g: ReturnType<ReturnType<(typeof MODELES_3D)[string]>['fixe']['geometrie']>) {
  const p = g.attributes.position!, m = g.attributes.matiere!, idx = g.index!
  const r: { p: Vector3; mou: boolean }[] = []
  for (let i = 0; i < idx.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromBufferAttribute(p, idx.getX(i + k))) as [Vector3, Vector3, Vector3]
    const mou = Math.abs(m.getX(idx.getX(i)) - 0.72) < 1e-3
    const n = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / 0.03))
    for (let u = 0; u <= n; u++) for (let w = 0; w <= n - u; w++) r.push({ p: a.clone().multiplyScalar(1 - (u + w) / n).addScaledVector(b, u / n).addScaledVector(c, w / n), mou })
  }
  return r
}

const plusPres = (l: Vector3[], q: Vector3) => l.reduce((m, p) => Math.min(m, p.distanceTo(q)), 9)

/** Contrôle un quart des machines : les quatre fichiers de test tournent en parallèle. */
export const controler = (part: number) => describe.each(Object.keys(MODELES_3D).filter((_, i) => i % 4 === part))('modèle 3D %s', { timeout: 20_000 }, (id) => {
  const m = MODELES_3D[id]!()
  const poses = TEMPS.map((t) => ({ t, i: m.poser(t), s: resoudre(m.poser(t).pose), c: m.contacts(t) }))

  it('correspond à une machine du catalogue, avec les mêmes réglages', () => {
    const l = MACHINES.filter((x) => x.modele3d === id)
    expect(l).toHaveLength(1)
    expect(l[0]!.reglages).toEqual(expect.arrayContaining(m.reglages))
  })

  it('garde les mains et les pieds en contact, à moins de 1 cm', () => {
    for (const { t, s, c } of poses) for (const [cote, x] of [['G', 1], ['D', -1]] as const) {
      const main = PRISE.clone().applyMatrix4(s.os[`main${cote}`])
      const pied = APPUI.clone().applyMatrix4(s.os[`pied${cote}`])
      const S = new Vector3(x, 1, 1)
      expect(main.distanceTo((x < 0 && c.mainD) || c.main.clone().multiply(S)), `main ${cote} à t = ${t}`).toBeLessThan(0.01)
      expect(pied.distanceTo((x < 0 && c.piedD) || c.pied.clone().multiply(S)), `pied ${cote} à t = ${t}`).toBeLessThan(0.01)
    }
  })

  it('a bien une poignée dans chaque main et un appui sous chaque pied', () => {
    const fixe = semer(m.fixe.geometrie()), mobiles = m.mobiles.map((p) => semer(p.geometrie()))
    for (const { t, i, s } of poses.filter((x) => x.t % 0.5 === 0)) {
      const tout = [...fixe.map((q) => q.p), ...mobiles.flatMap((l, k) => l.map((q) => q.p.clone().applyMatrix4(i.mobiles[k]!)))]
      for (const cote of ['G', 'D'] as const) {
        const main = PRISE.clone().applyMatrix4(s.os[`main${cote}`]), pied = APPUI.clone().applyMatrix4(s.os[`pied${cote}`])
        if (!m.mainsLibres) expect(plusPres(tout, main), `poignée ${cote} à t = ${t}`).toBeLessThan(0.035)
        if (!m.piedsLibres && Math.abs(pied.y) > 0.01) expect(plusPres(tout, pied), `appui ${cote} à t = ${t}`).toBeLessThan(0.03)
      }
    }
  })

  it('ne déforme aucun os et ne plie aucune articulation à l’envers', () => {
    for (const { t, s } of poses) {
      const angle = (a: Os, b: Os, c: Os) => (angleEntre(position(s.os[a]), position(s.os[b]), position(s.os[c])) * 180) / Math.PI
      expect(s.manque, `membre trop court à t = ${t}`).toBeLessThan(0.006)
      expect(position(s.os.brasG).distanceTo(position(s.os.avantBrasG))).toBeCloseTo(0.318, 4)
      expect(position(s.os.tibiaG).distanceTo(position(s.os.piedG))).toBeCloseTo(0.425, 4)
      for (const [nom, v] of [['coude', angle('brasG', 'avantBrasG', 'mainG')], ['genou', angle('cuisseG', 'tibiaG', 'piedG')]] as const) {
        expect(v, `${nom} à t = ${t}`).toBeGreaterThan(33)
        expect(v, `${nom} à t = ${t}`).toBeLessThan(179)
      }
    }
  })

  if (m.charge !== 'autre') it('garde une longueur de câble constante et une pile qui monte sans à-coup', () => {
    const longueur = (l: Vector3[]) => l.reduce((s, p, i) => (i ? s + p.distanceTo(l[i - 1]!) : 0), 0)
    const repos = m.poser(0)
    expect(repos.levee).toBeCloseTo(0, 6)
    for (const { t, i } of poses) i.cables.forEach((c, k) => expect(Math.abs(longueur(c) - longueur(repos.cables[k]!)), `câble ${k} à t = ${t}`).toBeLessThan(0.001))
    for (let k = 1; k < poses.length; k++) expect(poses[k]!.i.levee).toBeGreaterThan(poses[k - 1]!.i.levee)
    expect(poses.at(-1)!.i.levee).toBeGreaterThan(0.06)
    // Tous les câbles tirent la même pile, à la même hauteur.
    for (const { i } of poses) for (const c of i.cables) expect(c.at(-1)!.y).toBeCloseTo(i.cables[0]!.at(-1)!.y, 3)
  })

  it('le corps repose sur les coussins sans traverser la machine', () => {
    const fixe = semer(m.fixe.geometrie())
    const mobiles = m.mobiles.map((p) => semer(p.geometrie()))
    for (const { t, i, s, c } of poses.filter((x) => x.t % 0.5 === 0)) {
      const corps = [...volumesCorps(s.os), ...volumesPieds(s.os)]
      const mains = [c.main, c.mainD ?? c.main.clone().multiply(new Vector3(-1, 1, 1))]
      let dur = { d: 1, p: new Vector3() }, mou = { d: 1, p: new Vector3() }
      // Loin de tous les os, rien ne peut toucher le corps : on évite le calcul complet.
      const boite = new Box3().setFromPoints(Object.values(s.os).map(position)).expandByScalar(0.35)
      const voir = (p: Vector3, estMou: boolean) => {
        if (!boite.containsPoint(p)) return
        if (mains.some((q) => q.distanceTo(p) < 0.1)) return
        const d = distanceCorps(corps, p.x, p.y, p.z)
        if (estMou) { if (d < mou.d) mou = { d, p: p.clone() } } else if (d < dur.d) dur = { d, p: p.clone() }
      }
      for (const q of fixe) voir(q.p, q.mou)
      mobiles.forEach((l, k) => { for (const q of l) voir(q.p.clone().applyMatrix4(i.mobiles[k]!), q.mou) })
      const ou = (x: { d: number; p: Vector3 }) => `${(x.d * 100).toFixed(1)} cm en ${x.p.toArray().map((n) => n.toFixed(2)).join(', ')} à t = ${t}`
      expect(dur.d, `pièce dure : ${ou(dur)}`).toBeGreaterThan(-0.006)
      expect(mou.d, `coussin trop enfoncé : ${ou(mou)}`).toBeGreaterThan(-0.024)
      if (mou.d < 1) expect(mou.d, `coussin non touché : ${ou(mou)}`).toBeLessThan(0)
      for (let x = -0.5; x <= 0.5; x += 0.04) for (let z = -1.3; z <= 1.3; z += 0.04) expect(distanceCorps(corps, x, -0.012, z), `corps sous le sol en ${x.toFixed(2)}, ${z.toFixed(2)} à t = ${t}`).toBeGreaterThan(0)
    }
  })

  it('tient dans le budget de 95 000 triangles', () => {
    const corps = maillerCorps(resoudre(m.poser(m.liaison).pose), { principaux: [], secondaires: [] })
    const total = m.fixe.triangles + m.mobiles.reduce((s, p) => s + p.triangles, 0) + corps.index!.count / 3 + m.poser(0).cables.reduce((s, c) => s + (c.length - 1) * 12, 0)
    expect(total).toBeLessThan(95_000)
    // Chaque sommet suit au moins un os, et ses poids font 1.
    const w = corps.attributes.skinWeight!
    for (let i = 0; i < w.count; i += 97) expect(w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i)).toBeCloseTo(1, 4)
  })
})
