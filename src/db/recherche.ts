import { GROUPES } from '../catalogue/muscles.ts'
import { referencesDe, type Exercice, type Machine, type Zone } from '../catalogue/types.ts'
import { pertinence } from '../domaine/recherche.ts'
import type { Donnees } from './donnees.tsx'

const dansGroupe = (principaux: string[], groupe: string | null) => !groupe || GROUPES.find((g) => g.id === groupe)!.muscles.some((m) => principaux.includes(m))

/** Références lisibles avec ou sans tiret : « VS-S13 », « vss13 », « s13 ». */
const texteReferences = (m: Machine) => referencesDe(m).map((r) => `${r} ${r.replace('-', '')}`).join(' ')

/** Les résultats du club passent devant à pertinence comparable, et toujours quand on ne cherche rien. */
export function chercherMachines(d: Donnees, q: string, f: { groupe: string | null; zone: Zone | null; clubSeul: boolean }): Machine[] {
  return d.machines
    .filter((m) => (!f.zone || m.zone === f.zone) && (!f.clubSeul || d.machinesClub.has(m.id)) && dansGroupe(m.muscles.principaux, f.groupe))
    .map((m) => {
      const exos = d.exercices.filter((e) => e.machineId === m.id).map((e) => e.nomFr).join(' ')
      const s = pertinence(q, [{ texte: m.nomFr, poids: 1 }, { texte: `${m.nomEn} ${m.alias.join(' ')} ${texteReferences(m)}`, poids: 0.85 }, { texte: exos, poids: 0.5 }])
      return { m, s: s && s + (d.machinesClub.has(m.id) ? 0.25 : 0) }
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || (q ? a.m.nomFr.length - b.m.nomFr.length : 0))
    .map((x) => x.m)
}

export function chercherExercices(d: Donnees, q: string, groupe: string | null): Exercice[] {
  return d.exercices
    .filter((e) => dansGroupe(e.muscles.principaux, groupe))
    .map((e) => {
      const m = d.machine(e.machineId)
      const s = pertinence(q, [{ texte: e.nomFr, poids: 1 }, { texte: `${e.nomEn} ${e.alias.join(' ')}`, poids: 0.85 }, { texte: m ? `${m.nomFr} ${m.nomEn} ${m.alias.join(' ')}` : '', poids: 0.6 }])
      return { e, s: s && s + (d.faisable(e) ? 0.25 : 0) }
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || (q ? a.e.nomFr.length - b.e.nomFr.length : 0))
    .map((x) => x.e)
}
