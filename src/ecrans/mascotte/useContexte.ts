import { useMemo } from 'react'
import { ALIMENTS } from '../../catalogue/aliments.ts'
import { GROUPES } from '../../catalogue/muscles.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { groupesNegliges, volumeSeance } from '../../domaine/bilan.ts'
import { dateLongue, ilYA, joursEntre } from '../../domaine/dates.ts'
import { tempsDe } from '../../domaine/nutrition.ts'
import { texteRecord } from '../../domaine/records.ts'
import { estTravail } from '../../domaine/types.ts'
import { construireContexte } from '../../mascotte/contexte.ts'
import { momentDe } from '../../mascotte/moment.ts'
import { useMaintenant } from '../../ui/hooks.ts'
import { entier, useNutrition } from '../manger/useNutrition.ts'
import { usePalmares } from '../records/Records.tsx'
import { compter, useDemarrage } from '../seance/demarrage.ts'

/** Tout ce que la mascotte peut consulter, à jour. Nul tant que la base n'a pas répondu. */
export function useContexte(annulable: boolean) {
  const d = useDonnees()
  const t = useMaintenant(true, 30_000)
  const x = useDemarrage(t), n = useNutrition(t), p = usePalmares()
  return useMemo(() => {
    if (!x || !n || !p) return null
    const m = momentDe(t, d, x, n, p.records[0])
    const s = x.faites[0]
    const { total, l: prises } = n.duJour(n.jour)
    const pesees = n.serie('poids'), poids = pesees.at(-1), avant = pesees.length > 1 ? pesees[0]! : null
    const record = p.records[0]
    const volume = s ? volumeSeance(s, (e, id) => ({ facteur: d.exercice(e)?.facteurVolume ?? 1, sens: d.machine(id)?.sens ?? 'charge' })) : 0
    const contexte = construireContexte(d, [...n.alimentsPerso, ...ALIMENTS], {
      maintenant: t, encours: !!x.encours, prochaine: x.prochaine?.exercices.length ? x.prochaine.nom : null, depuis: s ? joursEntre(s.debut, t) : null, total: x.faites.length, records: p.records.length, meilleurs: p.meilleurs, annulable,
      negliges: s ? groupesNegliges(x.faites, GROUPES, (id) => d.exercice(id)?.muscles.principaux ?? [], t) : null,
      plats: [...new Set(prises.map((q) => n.aliment(q.alimentId)?.nom ?? q.nom))],
      jour: { mange: total.kcal, p: total.p, quota: n.besoins?.kcal ?? null, pquota: n.besoins?.p ?? null },
      poids: poids ? { valeur: poids.valeur, avant: avant?.valeur ?? null, depuis: avant && ilYA(tempsDe(avant.jour), t) } : null,
      variables: {
        ...m.variables, semaine: compter(m.moment.semaine, 'séance'), total: x.faites.length, heurenette: new Date(t).toLocaleTimeString('fr-FR', { hour: 'numeric', minute: '2-digit' }).replace(':', ' h '), datelongue: dateLongue(t),
        derniere: s?.nom, quand: s && ilYA(s.debut, t), seriesd: s && compter(s.exercices.flatMap((e) => e.series).filter(estTravail).length, 'série'), volumed: volume ? entier(volume) : null,
        nbrecords: p.records.length ? compter(p.records.length, 'record') : null, exorecord: record && (d.exercice(record.exerciceId)?.nomFr ?? 'Exercice supprimé'), texterecord: record && texteRecord(record.record),
      },
    })
    return { contexte, moment: m, jour: n.jour, aliment: n.aliment, lancer: () => x.prochaine && x.lancer(x.prochaine) }
    // Les fonctions de `x` changent à chaque rendu ; ses données, non.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [d, t, x?.faites, x?.encours, x?.prochaine, n, p, annulable])
}
