interface R { id: string; dossierId: string | null; ordre: number }
interface S { routineId: string | null; debut: number }

/** Prochaine routine : celle qui suit la dernière faite, dans le même dossier, en boucle. Sinon la première. */
export function prochaineRoutine<T extends R>(routines: T[], seances: S[]): T | null {
  const tri = [...routines].sort((a, b) => a.ordre - b.ordre)
  const derniere = seances.filter((s) => tri.some((r) => r.id === s.routineId)).sort((a, b) => b.debut - a.debut)[0]
  const faite = tri.find((r) => r.id === derniere?.routineId)
  if (!faite) return tri[0] ?? null
  const groupe = tri.filter((r) => r.dossierId === faite.dossierId)
  return groupe[(groupe.indexOf(faite) + 1) % groupe.length]!
}
