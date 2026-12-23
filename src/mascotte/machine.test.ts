import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { MODELES_3D } from '../scene3d/machines/index.ts'
import { APPUI, PRISE, resoudre } from '../scene3d/mannequin/squelette.ts'
import { verifier } from './degager.ts'
import { LOOK_DEFAUT } from './garderobe.ts'
import { PLANTE, placer, POING, TETE } from './machine.ts'
import { DERRIERE_PRIS, DOS_PRIS, TETES } from './tetes.ts'
import { pourMachine } from './vestiaire.ts'

const cotes = ['G', 'D'] as const
const miroir = (p: Vector3, c: 'G' | 'D') => (c === 'G' ? p.clone() : new Vector3(-p.x, p.y, p.z))

describe.each(Object.keys(MODELES_3D))('mascotte sur %s', (id) => {
  const m = MODELES_3D[id]!()
  it('mains sur les poignées, pieds sur les appuis', () => {
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const s = resoudre(m.poser(t).pose), x = placer(s)
      for (const c of cotes) {
        expect(miroir(POING, c).applyMatrix4(x[`main${c}`]).distanceTo(PRISE.clone().applyMatrix4(s.os[`main${c}`])), `main ${c} à ${t}`).toBeLessThan(0.01)
        expect(miroir(PLANTE, c).applyMatrix4(x[`pied${c}`]).distanceTo(APPUI.clone().applyMatrix4(s.os[`pied${c}`])), `pied ${c} à ${t}`).toBeLessThan(0.01)
      }
    }
  })
  // Échoue après une modification de machine : relancer `npm run tetes`.
  it('la tête ne traverse ni barre, ni dossier, ni sol', () => {
    const r = verifier(m, TETES[id] ?? TETE)
    expect(r.dur).toBeLessThan(0.006)
    expect(r.mou).toBeLessThan(0.032)
    expect(r.sol).toBeLessThan(0.005)
  })
})

describe('ce que la mascotte pose avant de s’installer', () => {
  const avec = (h: object) => ({ ...LOOK_DEFAUT.rato, habits: { ...LOOK_DEFAUT.rato.habits, ...h } })
  const dossier = [...DOS_PRIS][0]!
  it('le sac contre un dossier, l’haltère toujours', () => {
    expect(pourMachine(avec({ accessoires: 'sac' }), dossier).look.habits.accessoires).toBe('rien')
    expect(pourMachine(avec({ mains: 'haltere' }), 'barre-traction').pose).toHaveLength(1)
    expect(pourMachine(avec({}), dossier).pose).toEqual([])
  })
  it('la cape seulement si quelque chose est derrière', () => {
    const libre = Object.keys(MODELES_3D).find((id) => !DERRIERE_PRIS.has(id))!
    expect(pourMachine(avec({ accessoires: 'cape' }), libre).look.habits.accessoires).toBe('cape')
  })
})
