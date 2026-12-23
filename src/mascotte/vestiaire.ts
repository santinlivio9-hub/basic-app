import { article, type Look } from './garderobe.ts'
import { DERRIERE_PRIS, DOS_PRIS } from './tetes.ts'

/** Ce que la mascotte pose avant de s'installer : l'objet tenu en main, et ce qui gênerait le dos. */
export function pourMachine(look: Look, machine: string): { look: Look; pose: string[] } {
  const main = article('mains', look.habits.mains), dos = article('accessoires', look.habits.accessoires)
  const f = dos.l[0]?.f
  const tient = main.l.some((m) => m.main || m.f === 'haltere')
  const gene = (f === 'sac' || !!f?.startsWith('ailes')) ? DOS_PRIS.has(machine) : f === 'cape' && DERRIERE_PRIS.has(machine)
  return {
    look: { ...look, habits: { ...look.habits, ...(tient ? { mains: 'rien' } : {}), ...(gene ? { accessoires: 'rien' } : {}) } },
    pose: [...(tient ? [main.nom] : []), ...(gene ? [dos.nom] : [])],
  }
}
