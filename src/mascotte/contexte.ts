import { EXEMPLES, type Aliment } from '../catalogue/aliments.ts'
import { CONSEILS } from '../catalogue/conseils.ts'
import { GROUPES } from '../catalogue/muscles.ts'
import { remplacements } from '../catalogue/remplacements.ts'
import type { Donnees } from '../db/donnees.tsx'
import { chercherExercices } from '../db/recherche.ts'
import { plat } from '../domaine/comprendre.ts'
import { adapter } from '../domaine/menus.ts'
import { repasDeLHeure, REPAS } from '../domaine/nutrition.ts'
import type { Palmares } from '../domaine/records.ts'
import { normaliser } from '../domaine/recherche.ts'
import { hasard } from '../domaine/repliques.ts'
import type { Contexte } from './discussion.ts'

/** Retrouve un aliment sans deviner : chaque mot doit commencer un mot de son nom. */
export function chercheurAliments(tous: readonly Aliment[]) {
  const l = tous.map((a) => ({ a, nom: normaliser(a.nom), mots: normaliser(a.nom).split(' ') }))
  return (q: string, exact: boolean): Aliment | undefined => {
    if (q.startsWith('#')) return tous.find((a) => a.id === q.slice(1))
    const n = normaliser(q)
    const trouve = l.find((x) => x.nom === n)
    if (trouve || exact) return trouve?.a
    const mots = n.split(' ').filter((m) => !/^(a|au|aux|de|du|des|la|le|les|l|d|et|en)$/.test(m)).map((m) => (m.length > 3 ? m.replace(/[sx]$/, '') : m))
    if (!mots.length || mots.every((m) => m.length < 3)) return undefined
    return l.filter((x) => mots.every((m) => x.mots.some((w) => (m.length < 4 ? w === m : w.startsWith(m)))))
      .sort((x, y) => Number(!!y.a.perso) - Number(!!x.a.perso) || x.nom.length - y.nom.length)[0]?.a
  }
}

const VIDES = new Set('comment on fait faire fais le la les l un une des du de d a au aux en sur pour avec mon ma mes ton ta je j ai tu te me m est es ce c cette qu que quoi quel quelle est elle il occupe occupee prise pris casse cassee panne hs machine appareil exercice exo remplace remplacer remplacement place alternative combien mets mettre charge poids lourd kilos kg max maximum rm 1rm 1 technique consigne consignes execution bien bonne bon mouvement explique moi utilise utiliser marche regle regler realise execute conseil dois faut peux stp svp y par quand par pas'.split(' '))

export function trouverExercice(d: Donnees, texte: string, faits: ReadonlySet<string> = new Set()) {
  const mots = plat(texte).replace(/[?.]/g, ' ').split(' ').filter((m) => m.length > 2 && !VIDES.has(m) && chercherExercices(d, m, null).length)
  if (!mots.length) return undefined
  const l = chercherExercices(d, mots.join(' '), null)
  // À pertinence proche, celui qu'on fait déjà.
  return l.slice(0, 4).find((e) => faits.has(e.id)) ?? l[0]
}

export interface Matiere extends Omit<Contexte, 'aliment' | 'idee' | 'exercice' | 'exosPour' | 'remplacants' | 'ton' | 'perso' | 'records'> {
  meilleurs: Palmares[]
  records: number
}

/** Assemble ce que la mascotte peut consulter : le catalogue, les aliments, et l'historique. */
export function construireContexte(d: Donnees, tous: readonly Aliment[], m: Matiere): Contexte {
  const { meilleurs, ...reste } = m
  const aliment = chercheurAliments(tous)
  const parExo = new Map(meilleurs.map((p) => [p.exerciceId, p]))
  const faits = new Set(parExo.keys())
  const trier = (l: { id: string; nomFr: string }[]) => l.map((e) => ({ id: e.id, nom: e.nomFr }))
  return {
    ...reste, ton: d.mascotte.ton, perso: d.mascotte.perso, aliment,
    idee: (graine, voulu) => {
      const repas = voulu ?? repasDeLHeure(m.maintenant)
      const l = EXEMPLES.filter((e) => e.repas === repas)
      const e = l[Math.floor(hasard(graine) * l.length)]
      const q = { kcal: m.jour.quota ?? 2200, p: m.jour.pquota ?? 130 }
      const a = e && adapter(e, { kcal: q.kcal * REPAS[repas].part, p: q.p * REPAS[repas].part }, (id) => aliment(`#${id}`, true))
      return a ? { nom: e.nom, repas, elements: a.elements.map((x) => ({ id: x.alimentId, g: x.g })), kcal: a.total.kcal, p: a.total.p } : null
    },
    exercice: (texte) => {
      const e = trouverExercice(d, texte, faits)
      if (!e) return undefined
      const machine = d.machine(e.machineId), p = parExo.get(e.id)
      return { id: e.id, machineId: e.machineId, nom: e.nomFr, consignes: e.consignes ?? CONSEILS[e.id]?.[0] ?? machine?.consignes ?? [], erreurs: e.erreurs ?? CONSEILS[e.id]?.[1] ?? machine?.erreurs ?? [], lourde: p ? `${p.lourde.charge!.etiquette} kg × ${p.lourde.reps}` : null, rm: p?.rm ?? null }
    },
    exosPour: (groupe) => {
      const muscles: string[] = GROUPES.find((g) => g.id === groupe)?.muscles ?? []
      const l = d.exercices.filter((e) => e.mesure === 'charge' && muscles.includes(e.muscles.principaux[0] ?? ''))
      const club = l.filter((e) => d.faisable(e))
      return trier(club.length >= 3 ? club : l)
    },
    remplacants: (id) => {
      const e = d.exercice(id)
      return e ? trier(remplacements(e, d.exercices, { machinesClub: d.machinesClub, exclus: new Set() })) : []
    },
  }
}
