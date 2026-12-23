import { article, completer, LOOK_DEFAUT, PERSOS, RAYONS, TENUES, type Habits, type Perso, type Rayon } from '../mascotte/garderobe.ts'

/** Une ligne telle que le serveur la donne : le compagnon (deux tenues) ou une tenue gardée (une seule). */
export interface LigneMascotte { user_id: string; nom_table: string; perso: unknown; habits: unknown; nom: unknown }
export interface Porte { perso: Perso; habits: Habits; /** Vrai si la tenue n'a jamais été changée. */ origine: boolean }
export interface Mascottes { actif: Perso; portees: Porte[]; gardees: (Porte & { nom: string })[] }

const objet = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : {})
const estPerso = (x: unknown): x is Perso => x === 'livio' || x === 'rato'
export const memeTenue = (a: Habits, b: Habits) => (Object.keys(RAYONS) as Rayon[]).every((r) => a[r] === b[r])
const lire = (perso: Perso, x: unknown): Porte => {
  const o = objet(x), habits = Object.keys(o).length ? completer(o as Partial<Habits>) : LOOK_DEFAUT[perso].habits
  return { perso, habits, origine: memeTenue(habits, LOOK_DEFAUT[perso].habits) }
}

/** Range les lignes par personne. Le contenu vient des téléphones : une ligne abîmée donne la tenue d'origine, jamais une panne. */
export function lireLignes(lignes: LigneMascotte[]): Map<string, Mascottes> {
  const r = new Map<string, Mascottes>()
  for (const l of lignes) {
    const m = r.get(l.user_id) ?? { actif: 'livio', portees: PERSOS.map((p) => lire(p.v, null)), gardees: [] }
    r.set(l.user_id, m)
    if (l.nom_table === 'mascotte') {
      m.actif = estPerso(l.perso) ? l.perso : 'livio'
      m.portees = PERSOS.map((p) => lire(p.v, objet(l.habits)[p.v]))
    } else if (l.nom_table === 'tenues' && estPerso(l.perso)) m.gardees.push({ ...lire(l.perso, l.habits), nom: typeof l.nom === 'string' && l.nom.trim() ? l.nom.trim().slice(0, 60) : 'Sans nom' })
  }
  return r
}
export const personnalisee = (m: Mascottes | undefined) => !!m && (m.gardees.length > 0 || m.portees.some((p) => !p.origine))

/** Le nom de la tenue si c'en est une toute faite, puis ce qui a été changé ou ajouté dessus. */
export function decrire({ perso, habits }: Porte): string {
  const t = TENUES.find((x) => (Object.keys(x.habits) as Rayon[]).every((r) => x.habits[r] === habits[r]))
  const visage: Rayon[] = ['cheveux', 'couleurs', 'barbe'], base = LOOK_DEFAUT[perso].habits
  const vetements = (Object.keys(RAYONS) as Rayon[]).filter((r) => !visage.includes(r) && habits[r] !== 'rien').map((r) => article(r, habits[r]).nom)
  const tete = visage.filter((r) => habits[r] !== base[r]).map((r) => `${r === 'couleurs' ? 'cheveux ' : ''}${article(r, habits[r]).nom.toLowerCase()}`)
  return [...(t ? [t.nom] : vetements), ...tete].join(', ')
}
