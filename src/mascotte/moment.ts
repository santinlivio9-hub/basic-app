import type { Donnees } from '../db/donnees.tsx'
import { debutJour, joursEntre, lundiDe } from '../domaine/dates.ts'
import type { RecordDate } from '../domaine/records.ts'
import type { Variables } from '../domaine/repliques.ts'
import { nbValidees } from '../domaine/seance.ts'
import type { Moment } from '../domaine/situation.ts'
import { entier, type Nutrition } from '../ecrans/manger/useNutrition.ts'
import { compter, type Demarrage } from '../ecrans/seance/demarrage.ts'

/** Où on en est dans la journée, et les mots pour le dire. */
export function momentDe(t: number, d: Donnees, x: Demarrage, n: Nutrition, record: RecordDate | undefined): { moment: Moment; variables: Variables } {
  const { encours, prochaine } = x
  const depuis = x.faites[0] ? joursEntre(x.faites[0].debut, t) : null
  const semaine = x.faites.filter((s) => debutJour(s.debut) >= lundiDe(t)).length
  const { l, total } = n.duJour(n.jour)
  const manque = n.besoins ? n.besoins.p - total.p : 0
  return {
    moment: { heure: new Date(t).getHours(), encours: !!encours, depuis, semaine, record: record ? joursEntre(record.date, t) : null, quota: !!n.besoins, repasNotes: l.length, proteinesManquantes: manque },
    variables: {
      prenom: n.profil.prenom, moi: d.mascotte.perso === 'livio' ? 'Livio' : 'Rato', seance: encours?.nom, faites: encours && compter(encours.exercices.reduce((a, e) => a + nbValidees(e), 0), 'série faite', 'séries faites'),
      prochaine: prochaine?.nom, jours: depuis, semaine, exercice: record && (d.exercice(record.exerciceId)?.nomFr ?? 'Exercice supprimé'), record: record && `${record.record.charge.etiquette} kg × ${record.record.reps}`, prot: n.besoins && entier(manque),
    },
  }
}
