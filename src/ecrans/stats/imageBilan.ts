import { dureeLisible } from '../../domaine/chrono.ts'
import type { BilanMois, Mois } from '../../domaine/stats.ts'
import type { Look } from '../../mascotte/garderobe.ts'
import { nomMois, poidsLisible } from './lire.ts'

const L = 1080, H = 1920
// L'image part hors de l'appli : elle garde les couleurs de « Braise », quel que soit le thème du téléphone.
const C = { fond: '#140d10', carte: '#2a2125', encre: '#fff6ee', encre2: '#c9b8b2', orange: '#ff8a1f', or: '#ffd25a' }

/** Image verticale du mois, au format d'une story. Le haut et le bas restent libres : les applis y posent leurs boutons. */
export async function dessinerBilan(b: BilanMois, { a, m }: Mois, look: Look, visible: boolean, secours: string, records: string[]): Promise<Blob> {
  await Promise.all(['800', '900', '600'].map((g) => document.fonts.load(`${g} 80px Figtree`))).catch(() => undefined)
  const k = document.createElement('canvas')
  k.width = L; k.height = H
  const x = k.getContext('2d')!
  const police = (graisse: number, t: number) => { x.font = `${graisse} ${t}px Figtree, system-ui, sans-serif` }
  const ecrire = (t: string, px: number, py: number, graisse: number, taille: number, couleur: string, align: CanvasTextAlign = 'left', large = L - 160) => {
    let n = taille
    police(graisse, n)
    while (x.measureText(t).width > large && n > 20) police(graisse, (n -= 2))
    x.fillStyle = couleur; x.textAlign = align; x.fillText(t, px, py)
  }
  const boite = (px: number, py: number, l: number, h: number, r: number, couleur: string) => { x.fillStyle = couleur; x.beginPath(); x.roundRect(px, py, l, h, r); x.fill() }

  x.fillStyle = C.fond; x.fillRect(0, 0, L, H)
  const lueur = x.createRadialGradient(780, 560, 40, 780, 560, 900)
  lueur.addColorStop(0, '#e2590f'); lueur.addColorStop(0.45, '#7a2a0a88'); lueur.addColorStop(1, '#140d1000')
  x.fillStyle = lueur; x.fillRect(0, 0, L, 1400)

  if (visible) {
    const image = await mascotte(look, secours)
    if (image) { const h = 860, l = (image.width / image.height) * h; x.drawImage(image, 1062 - l + (l - 560) / 2, 270, l, h) }
  }
  const mois = nomMois(a, m, false)
  ecrire('Mon mois de muscu', 80, 330, 600, 44, C.encre, 'left', 520)
  ecrire(mois[0]!.toUpperCase() + mois.slice(1), 74, 460, 900, 132, C.encre, 'left', visible ? 500 : 900)
  ecrire(String(a), 80, 530, 800, 56, C.orange)
  ecrire(String(b.seances), 70, 870, 900, 300, C.encre, 'left', 460)
  ecrire(b.seances > 1 ? 'séances' : 'séance', 84, 950, 800, 60, C.encre)

  // Trois chiffres, puis le calendrier et le meilleur record.
  const cases: [string, string][] = [[poidsLisible(b.volume), 'au total'], [dureeLisible(b.dureeMs), 'à la salle'], [String(b.series), b.series > 1 ? 'séries' : 'série']]
  cases.forEach(([v, t], i) => { const px = 80 + i * 313; boite(px, 1120, 294, 190, 40, C.carte); ecrire(v, px + 147, 1218, 900, 66, C.encre, 'center', 254); ecrire(t, px + 147, 1272, 600, 34, C.encre2, 'center', 254) })

  const jours = new Date(a, m + 1, 0).getDate(), fait = new Set(b.jours), pas = 920 / 16
  for (let j = 1; j <= jours; j++) {
    const px = 80 + ((j - 1) % 16) * pas, py = 1350 + Math.floor((j - 1) / 16) * 62
    boite(px, py, pas - 10, 52, 14, fait.has(j) ? C.orange : C.carte)
    ecrire(String(j), px + (pas - 10) / 2, py + 35, 800, 24, fait.has(j) ? '#241005' : C.encre2, 'center')
  }
  if (records.length) {
    ecrire(records.length > 1 ? `${records.length} records battus` : '1 record battu', 80, 1550, 900, 50, C.or)
    records.slice(0, 2).forEach((r, i) => ecrire(r, 80, 1602 + i * 46, 600, 34, C.encre))
  } else ecrire(b.series ? 'Chaque série compte.' : '', 80, 1550, 800, 44, C.encre)
  ecrire('Rato Track', 1000, 1712, 800, 34, C.encre2, 'right')
  return new Promise((ok, ko) => k.toBlob((r) => (r ? ok(r) : ko(new Error('image'))), 'image/png'))
}

/** La mascotte dans sa tenue, en 3D ; à défaut, son image habituelle. */
async function mascotte(look: Look, secours: string): Promise<HTMLCanvasElement | HTMLImageElement | null> {
  try {
    const { Studio } = await import('../../mascotte/photo.ts')
    const s = new Studio()
    try { return await s.prendre({ look: { ...look, fond: '' }, pose: 'biceps', visage: 'content', l: 760, h: 860, azimut: -14 }) } finally { s.fermer() }
  } catch {
    const i = new Image()
    i.src = secours
    return i.decode().then(() => i, () => null)
  }
}
