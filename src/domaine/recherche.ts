/** Minuscules, sans accents, ligatures dépliées, ponctuation remplacée par des espaces. */
export function normaliser(t: string): string {
  return t
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** Distance d'édition avec transposition, abandonnée dès qu'elle dépasse `max`. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let avant: number[] = []
  let ligne = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const suiv = [i]
    for (let j = 1; j <= b.length; j++) {
      const cout = a[i - 1] === b[j - 1] ? 0 : 1
      let v = Math.min(suiv[j - 1]! + 1, ligne[j]! + 1, ligne[j - 1]! + cout)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, avant[j - 2]! + 1)
      suiv.push(v)
    }
    avant = ligne
    ligne = suiv
    if (Math.min(...ligne) > max) return max + 1
  }
  return ligne[b.length]!
}

/** Une référence (« vs-s13 ») se tape juste : aucune faute tolérée dès qu'il y a un chiffre. */
const tolerance = (mot: string) => (/\d/.test(mot) ? 0 : mot.length >= 8 ? 2 : mot.length >= 4 ? 1 : 0)

/** Mots vides ignorés dans la requête (« presse à cuisses »). */
const VIDES = new Set(['a', 'au', 'aux', 'de', 'des', 'du', 'la', 'le', 'les', 'l', 'd', 'et', 'en'])

function scoreMot(mot: string, champ: string[]): number {
  let max = 0
  const tol = tolerance(mot)
  for (const m of champ) {
    if (m === mot) return 1
    if (m.startsWith(mot)) max = Math.max(max, 0.9)
    else if (tol && max < 0.6) {
      if (distance(mot, m, tol) <= tol) max = 0.6
      // Faute dans un mot pas encore fini de taper.
      else if (m.length > mot.length && distance(mot, m.slice(0, mot.length), tol) <= Math.max(1, tol - 1)) max = Math.max(max, 0.45)
    }
  }
  return max
}

export interface Champ {
  texte: string
  poids: number
}

/** 0 si un mot de la requête ne se retrouve nulle part, sinon un score croissant avec la pertinence. */
export function pertinence(requete: string, champs: Champ[]): number {
  const mots = normaliser(requete).split(' ').filter((m) => m && !VIDES.has(m))
  if (!mots.length) return 1
  const prets = champs.map((c) => ({ mots: normaliser(c.texte).split(' '), poids: c.poids }))
  let total = 0
  for (const mot of mots) {
    const max = Math.max(...prets.map((c) => scoreMot(mot, c.mots) * c.poids))
    if (max <= 0) return 0
    total += max
  }
  return total / mots.length
}
