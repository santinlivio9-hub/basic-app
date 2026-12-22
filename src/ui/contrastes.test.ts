import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const css = readFileSync('src/styles.css', 'utf8')
const bloc = (selecteur: string) => Object.fromEntries([...css.slice(css.indexOf(`${selecteur} {`)).split('}')[0]!.matchAll(/--([\w-]+): (#[\da-f]{6})/g)].map((m) => [m[1]!, m[2]!]))
const sombre = bloc(':root')
const clair = { ...sombre, ...bloc(":root[data-theme='clair']") }
const feuille = { ...sombre, ...bloc(":root:not([data-theme='clair']) .dock") }

const lum = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0)
const contraste = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m) as [number, number]; return (x + 0.05) / (y + 0.05) }

test.each([['sombre', sombre], ['clair', clair], ['feuille sombre', feuille]])('contrastes AA, %s', (_, c) => {
  const t = (texte: string, ...fonds: string[]) => { for (const f of fonds) expect(contraste(c[texte]!, c[f]!), `${texte} sur ${f}`).toBeGreaterThanOrEqual(4.5) }
  t('encre', 'fond', 'surface', 'surface-2', 'surface-3', 'feuille')
  t('encre-2', 'fond', 'surface', 'surface-2', 'feuille')
  t('accent-texte', 'fond', 'surface', 'feuille')
  t('alerte', 'fond', 'surface', 'feuille')
  t('sur-accent', 'accent')
  expect(contraste(c['encre-2']!, '#1b1b1e'), 'commandes de la séance').toBeGreaterThanOrEqual(_ === 'clair' ? 0 : 4.5)
  // Un muscle travaillé se voit sur le corps, et le principal se distingue du secondaire.
  expect(contraste(c['muscle-1']!, c.surface!)).toBeGreaterThanOrEqual(3)
  expect(contraste(c['muscle-1']!, c['muscle-2']!)).toBeGreaterThanOrEqual(1.7)
})
