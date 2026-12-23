import { useLiveQuery } from 'dexie-react-hooks'
import { createContext, use, useMemo, type ReactNode } from 'react'
import { cransDe } from '../catalogue/charges.ts'
import { EXERCICES } from '../catalogue/exercices.ts'
import { MACHINES } from '../catalogue/machines.ts'
import { materiel } from '../catalogue/remplacements.ts'
import type { Exercice, Machine } from '../catalogue/types.ts'
import { completer } from '../mascotte/garderobe.ts'
import type { Charge } from '../domaine/types.ts'
import { db, MASCOTTE_DEFAUT, PREFS_DEFAUT } from './base.ts'
import type { Club, MachinePerso, Prefs, ReglageExercice, ReglageMachine, ReglageMascotte } from './types.ts'

export interface Donnees {
  prefs: Prefs
  mascotte: ReglageMascotte
  clubs: Club[]
  club: Club
  machines: (Machine | MachinePerso)[]
  exercices: Exercice[]
  machine: (id: string) => Machine | MachinePerso | undefined
  exercice: (id: string) => Exercice | undefined
  reglage: (machineId: string) => ReglageMachine | undefined
  reglageExercice: (id: string) => ReglageExercice | undefined
  crans: (machineId: string) => Charge[]
  machinesClub: ReadonlySet<string>
  /** Tout le matériel de l'exercice est coché dans le club. */
  faisable: (e: Exercice) => boolean
}

type Brut = Pick<Donnees, 'prefs' | 'clubs' | 'mascotte'> & { mp: MachinePerso[]; ep: Exercice[]; rm: ReglageMachine[]; re: ReglageExercice[] }

export async function lireBrut(): Promise<Brut> {
  const [prefs, clubs, mp, ep, rm, re, mascotte] = await Promise.all([
    db.prefs.get('prefs'), db.clubs.toArray(), db.machinesPerso.toArray(), db.exercicesPerso.toArray(), db.reglagesMachine.toArray(), db.reglagesExercice.toArray(), db.mascotte.get('mascotte'),
  ])
  return { prefs: { ...PREFS_DEFAUT, ...prefs }, clubs, mp, ep, rm, re, mascotte: { ...MASCOTTE_DEFAUT, ...mascotte, ...(mascotte && { habits: { livio: completer(mascotte.habits.livio), rato: completer(mascotte.habits.rato) } }) } }
}

export function assembler({ prefs, clubs, mp, ep, rm, re, mascotte }: Brut): Donnees {
  const club = clubs.find((c) => c.id === prefs.clubActifId) ?? clubs[0] ?? { id: 'club-1', nom: 'Mon club', machines: [], disques: [] }
  const machines = [...mp, ...MACHINES]
  const exercices = [...ep, ...EXERCICES]
  const mm = new Map(machines.map((m) => [m.id, m]))
  const me = new Map(exercices.map((e) => [e.id, e]))
  const mr = new Map(rm.filter((r) => r.clubId === club.id).map((r) => [r.machineId, r]))
  const mre = new Map(re.map((r) => [r.exerciceId, r]))
  const machinesClub = new Set(club.machines)
  const cache = new Map<string, Charge[]>()
  return {
    prefs, mascotte, clubs, club, machines, exercices, machinesClub,
    machine: (id) => mm.get(id),
    exercice: (id) => me.get(id),
    reglage: (id) => mr.get(id),
    reglageExercice: (id) => mre.get(id),
    crans: (id) => {
      const m = mm.get(id)
      if (!m) return []
      let c = cache.get(id)
      if (!c) cache.set(id, (c = cransDe(m, mr.get(id))))
      return c
    },
    faisable: (e) => materiel(e).every((x) => machinesClub.has(x)),
  }
}

export const lireDonnees = async (): Promise<Donnees> => assembler(await lireBrut())

const Contexte = createContext<Donnees | null>(null)

export function FournisseurDonnees({ children, attente }: { children: ReactNode; attente: ReactNode }) {
  const brut = useLiveQuery(lireBrut)
  const valeur = useMemo(() => (brut ? assembler(brut) : null), [brut])
  if (!valeur) return attente
  return <Contexte value={valeur}>{children}</Contexte>
}

export function useDonnees(): Donnees {
  const d = use(Contexte)
  if (!d) throw new Error('useDonnees hors de FournisseurDonnees')
  return d
}
