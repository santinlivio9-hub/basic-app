const JOUR = 86_400_000
export const debutJour = (t: number): number => new Date(t).setHours(0, 0, 0, 0)
/** 0 pour lundi, 6 pour dimanche. */
export const jourDeSemaine = (t: number): number => (new Date(t).getDay() + 6) % 7

/** round : un changement d'heure rend certains jours longs de 23 ou 25 h. */
export const joursEntre = (avant: number, apres: number): number => Math.round((debutJour(apres) - debutJour(avant)) / JOUR)
export function lundiDe(t: number): number {
  const d = new Date(debutJour(t))
  d.setDate(d.getDate() - jourDeSemaine(t))
  return d.getTime()
}

/** « aujourd’hui », « hier », « il y a 5 jours », « il y a 3 semaines ». */
export function ilYA(t: number, maintenant: number): string {
  const j = joursEntre(t, maintenant)
  if (j <= 0) return 'aujourd’hui'
  if (j === 1) return 'hier'
  if (j < 14) return `il y a ${j} jours`
  if (j < 60) return `il y a ${Math.floor(j / 7)} semaines`
  return `il y a ${Math.floor(j / 30.4)} mois`
}

/** En français, le premier du mois se dit « 1er ». */
export const premier = (t: string): string => t.replace(/(^|\s)1(?=\s\p{L})/u, '$11er')
export const dateLongue = (t: number): string => premier(new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', ...(new Date(t).getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) }))
export const dateCourte = (t: number): string => premier(new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', ...(new Date(t).getFullYear() === new Date().getFullYear() ? {} : { year: '2-digit' }) }))

/** Jours d'un mois en semaines commençant le lundi ; null hors du mois. */
export function grilleMois(annee: number, mois: number): (number | null)[][] {
  const decalage = (new Date(annee, mois, 1).getDay() + 6) % 7
  const jours = new Date(annee, mois + 1, 0).getDate()
  const cases = [...Array<null>(decalage).fill(null), ...Array.from({ length: jours }, (_, i) => i + 1)]
  while (cases.length % 7) cases.push(null)
  return Array.from({ length: cases.length / 7 }, (_, i) => cases.slice(i * 7, i * 7 + 7))
}
/** « aujourd'hui à 18:02 », « hier à 9:15 », « le 12 déc. à 20:40 ». */
export function quand(t: number, maintenant = Date.now()): string {
  const j = joursEntre(t, maintenant)
  return `${j === 0 ? 'aujourd’hui' : j === 1 ? 'hier' : `le ${dateCourte(t)}`} à ${new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
}
