/* Page de travail pour les images des mascottes, jamais chargée par l'appli. Pilotée par scripts/images-mascottes.mjs. */
import { article, LOOK_DEFAUT, RAYONS, TENUES, type Habits, type Perso, type Rayon } from './garderobe.ts'
import { TENUES_EXCLUSIVES } from './exclusifs.ts'
import { Studio, type Prise } from './photo.ts'
import { HUMEURS, type Humeur } from './poses.ts'
import type { Plan } from './studio.ts'

type Demande = Omit<Prise, 'look'> & { perso: Perso; habits?: Partial<Habits>; qualite?: number }
const s = new Studio()
const look = (perso: Perso, habits?: Partial<Habits>) => ({ perso, fond: '', habits: { ...LOOK_DEFAUT[perso].habits, ...habits } })
const webp = (k: HTMLCanvasElement, q = 0.86) => { document.title = JSON.stringify(s.mesures); return k.toDataURL('image/webp', q) }

/** Une planche : toutes les pièces d'un rayon, six par ligne. */
async function planche({ perso, rayon, debut = 0, nombre = 999 }: { perso: Perso; rayon: Rayon | 'tenues'; debut?: number; nombre?: number }): Promise<string> {
  const L = 180, H = rayon === 'tenues' ? 262 : 190
  const plan = { hauts: 'haut', bas: 'jambes', chaussures: 'chaussures', chapeaux: 'tete', lunettes: 'tete', cheveux: 'tete', couleurs: 'tete', barbe: 'tete', accessoires: 'haut', mains: 'haut', tenues: 'pied' }[rayon] as Plan
  const tout = rayon === 'tenues' ? TENUES.map((t) => t.habits) : RAYONS[rayon].map((a) => ({ hauts: 'debardeur-noir', bas: 'jogging-gris', chaussures: 'baskets-blanches', chapeaux: 'rien', lunettes: 'rien', accessoires: 'rien', mains: 'rien', ...(rayon === 'accessoires' ? { hauts: 'tshirt-blanc' } : {}), [rayon]: a.id }))
  const l = tout.slice(debut, debut + nombre)
  const k = document.createElement('canvas')
  k.width = L * 6; k.height = H * Math.ceil(l.length / 6)
  const x = k.getContext('2d')!
  for (const [i, h] of l.entries()) x.drawImage(await s.prendre({ look: look(perso, h), plan, l: L, h: H, pose: rayon === 'mains' && article('mains', (h as Habits).mains).l.some((m) => m.main && m.f !== 'kettlebell') ? 'tient' : 'repos', azimut: rayon === 'chaussures' ? 28 : rayon === 'accessoires' && /^(sac|cape$|ailes)/.test(article('accessoires', (h as Habits).accessoires).l[0]?.f ?? '') ? 200 : 12, zoom: plan === 'tete' ? 1.12 : rayon === 'accessoires' || rayon === 'mains' ? 1.28 : 1 }), (i % 6) * L, Math.floor(i / 6) * H)
  return webp(k, 0.8)
}
/** Les tenues exclusives en grand, quatre par ligne, pour la boutique. */
async function vitrine(perso: Perso): Promise<string> {
  const L = 330, H = 480, k = document.createElement('canvas')
  k.width = L * 4; k.height = H * Math.ceil(TENUES_EXCLUSIVES.length / 4)
  const x = k.getContext('2d')!
  for (const [i, t] of TENUES_EXCLUSIVES.entries()) x.drawImage(await s.prendre({ look: look(perso, t.habits), plan: 'pied', l: L, h: H, pose: 'hanches', visage: 'fier', azimut: 14 }), (i % 4) * L, Math.floor(i / 4) * H)
  return webp(k, 0.84)
}
Object.assign(window, {
  rendre: async (q: Demande | { humeur: Humeur; perso: Perso } | { rayon: Rayon | 'tenues'; perso: Perso; debut?: number; nombre?: number } | { vitrine: Perso }) => {
    if ('vitrine' in q) return vitrine(q.vitrine)
    if ('rayon' in q) return planche(q)
    if ('humeur' in q) return webp(await s.prendre({ look: look(q.perso), pose: HUMEURS[q.humeur][0], visage: HUMEURS[q.humeur][1], plan: 'buste', l: 400, h: 440 }), 0.84)
    return webp(await s.prendre({ ...q, look: look(q.perso, q.habits) }), q.qualite)
  },
  modeles: { humeurs: Object.keys(HUMEURS), rayons: ['tenues', ...Object.keys(RAYONS)] },
  pret: true,
})
