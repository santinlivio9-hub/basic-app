import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { ALIMENTS, type Aliment } from '../../catalogue/aliments.ts'
import { db } from '../../db/base.ts'
import { PROFIL_DEFAUT } from '../../db/nutrition.ts'
import { additionner, ageDe, calculerBesoins, decaler, jourDe, metabolismeBase, observer, pour, REPAS, type TypeRepas } from '../../domaine/nutrition.ts'
import { SIGNES_REPAS } from '../../ui/reperes.ts'

const PAR_ID = new Map(ALIMENTS.map((a) => [a.id, a]))

/** Profil, mesures, repas récents et quota du jour. Nul tant que la base n'a pas répondu. */
export function useNutrition(t: number) {
  const jour = jourDe(t)
  const brut = useLiveQuery(async () => {
    const [profil, mesures, prises, alimentsPerso, repasPerso] = await Promise.all([
      db.profil.get('profil'), db.mesures.orderBy('jour').toArray(), db.prises.where('jour').aboveOrEqual(decaler(jour, -60)).sortBy('ajouteLe'), db.alimentsPerso.toArray(), db.repasPerso.orderBy('id').toArray(),
    ])
    return { profil: { ...PROFIL_DEFAUT, ...profil }, mesures, prises, alimentsPerso, repasPerso }
  }, [jour])
  return useMemo(() => {
    if (!brut) return null
    const { profil, mesures, prises, alimentsPerso } = brut
    const serie = (type: string) => mesures.filter((m) => m.type === type)
    const poids = serie('poids').at(-1)?.valeur ?? null
    const graisse = serie('graisse').at(-1)?.valeur ?? null
    const apports = new Map<string, number>()
    for (const p of prises) apports.set(p.jour, (apports.get(p.jour) ?? 0) + pour(p, p.grammes).kcal)
    const base = profil.sexe && profil.tailleCm && profil.naissance && poids ? metabolismeBase({ poids, tailleCm: profil.tailleCm, age: ageDe(profil.naissance, jour), sexe: profil.sexe, graisse }) : null
    const observation = base ? observer(serie('poids'), apports, jour, base) : null
    const perso = new Map<string, Aliment>(alimentsPerso.map((a) => [a.id, a]))
    return {
      ...brut, jour, serie, poids, graisse, apports, observation,
      besoins: calculerBesoins(profil, poids, graisse, jour, observation),
      aliment: (id: string): Aliment | undefined => perso.get(id) ?? PAR_ID.get(id),
      duJour: (j: string) => { const l = prises.filter((p) => p.jour === j); return { l, total: additionner(l.map((p) => pour(p, p.grammes))) } },
    }
  }, [brut, jour])
}
export type Nutrition = NonNullable<ReturnType<typeof useNutrition>>

export const entier = (n: number): string => Math.round(n).toLocaleString('fr-FR')
export const CHOIX_REPAS = (Object.keys(REPAS) as TypeRepas[]).map((v) => ({ v, nom: REPAS[v].court, icone: SIGNES_REPAS[v].icone }))
export const OBJECTIFS = { seche: 'Sèche', maintien: 'Maintien', masse: 'Prise de masse' } as const
