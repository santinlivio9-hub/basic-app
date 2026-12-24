import type { AccueilAmis, SeanceAmie } from '../amis/types.ts'
import { joursEntre, lundiDe } from './dates.ts'

/** Le code d'un ami, dans un lien ou recopié à la main (espaces, tirets et minuscules acceptés). Nul si ce n'en est pas un. */
export function lireCode(texte: string): string | null {
  const c = (/[?&]code=([\w-]+)/.exec(texte)?.[1] ?? texte).toUpperCase().replace(/[\s-]/g, '')
  return /^[A-HJ-NP-Z2-9]{8}$/.test(c) ? c : null
}
/** Plus facile à dicter en deux morceaux. */
export const codeLisible = (c: string): string => `${c.slice(0, 4)} ${c.slice(4)}`

/** Séances et heures par semaine, la dernière étant celle en cours. */
export function parSemaineAmi(jours: readonly (readonly [number, number])[], maintenant: number, nombre = 12): { lundi: number; seances: number; heures: number }[] {
  const cette = lundiDe(maintenant)
  const l = Array.from({ length: nombre }, (_, i) => { const d = new Date(cette); d.setDate(d.getDate() - 7 * (nombre - 1 - i)); return { lundi: d.getTime(), seances: 0, heures: 0 } })
  for (const [debut, duree] of jours) {
    const s = l.find((x) => x.lundi === lundiDe(debut))
    if (s) { s.seances++; s.heures += duree / 3_600_000 }
  }
  return l
}
/** Semaines d'affilée avec au moins une séance. Celle en cours compte si elle a la sienne, et ne casse rien sinon. */
export function serieDeSemaines(l: readonly { seances: number }[]): number {
  let i = l.length - 1, n = 0
  if (i >= 0 && !l[i]!.seances) i--
  for (; i >= 0 && l[i]!.seances; i--) n++
  return n
}

type Info = (exerciceId: string, machineId: string) => { facteur: number; parCote: boolean; sens: string }
/** Même calcul que pour mes séances, avec ce que mon catalogue sait de l'exercice. */
export function volumeAmi(s: SeanceAmie, info: Info): number {
  let v = 0
  for (const e of s.exercices) {
    const i = info(e.exerciceId, e.machineId)
    if ((e.sens ?? i.sens) === 'assistance') continue
    for (const x of e.series) if (x.type !== 'echauffement' && x.charge && x.reps) v += x.charge.exact * x.reps * i.facteur * (i.parCote && !x.cote ? 2 : 1)
  }
  return v
}
export const seriesAmi = (s: SeanceAmie): number => s.exercices.reduce((n, e) => n + e.series.filter((x) => x.type !== 'echauffement').length, 0)

/** Ce que je n'ai pas encore vu : demandes reçues, bravos, commentaires et demandes acceptées. */
export function aVoir(e: AccueilAmis | null | undefined): number {
  if (!e?.moi) return 0
  const { vu } = e.moi
  return e.recues.length + e.nouvelles.filter((n) => n.neuf).length + e.amis.filter((a) => a.demande && a.depuis > vu).length
}

/** Court, pour un fil : « à l’instant », « il y a 12 min », « il y a 3 h », puis « hier », « il y a 4 j ». */
export function depuisPeu(t: number, maintenant: number): string {
  const min = Math.floor((maintenant - t) / 60_000)
  if (min < 1) return 'à l’instant'
  if (min < 60) return `il y a ${min} min`
  const j = joursEntre(t, maintenant)
  if (j <= 0 || min < 360) return `il y a ${Math.floor(min / 60)} h`
  return j === 1 ? 'hier' : j < 14 ? `il y a ${j} j` : `il y a ${Math.floor(j / 7)} sem.`
}

/** Qui a dit bravo, en deux morceaux : les noms, puis la suite de la phrase. */
export function ditBravo(gens: readonly { id: string; pseudo: string }[], moi: string): [qui: string, suite: string] {
  const avec = gens.some((p) => p.id === moi), noms = [...(avec ? ['Toi'] : []), ...gens.filter((p) => p.id !== moi).map((p) => p.pseudo)]
  if (noms.length === 1) return avec ? ['Tu', 'as dit bravo'] : [noms[0]!, 'a dit bravo']
  const reste = noms.length - 2
  const qui = reste > 0 ? `${noms[0]}, ${noms[1]} et ${reste} autre${reste > 1 ? 's' : ''}` : noms.join(' et ')
  return [qui, avec ? 'avez dit bravo' : 'ont dit bravo']
}
