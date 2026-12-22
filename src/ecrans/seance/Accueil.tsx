import { useNavigate } from 'react-router'
import { useDonnees } from '../../db/donnees.tsx'
import type { Seance } from '../../db/types.ts'
import { dureeLisible } from '../../domaine/chrono.ts'
import { dateLongue, debutJour, ilYA, jourDeSemaine } from '../../domaine/dates.ts'
import { nbValidees } from '../../domaine/seance.ts'
import { BandeMachines } from '../../ui/BandeMachines.tsx'
import { Bouton, BoutonIcone, Ligne, Section, Titre } from '../../ui/base.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { compter, nbSeries, useDemarrage } from './demarrage.ts'

const JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const NOMS_JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

/** Les sept jours en cours : pleins avec une coche s'il y a eu une séance, cerclé pour aujourd'hui. */
function Semaine({ faites, t }: { faites: Seance[]; t: number }) {
  const auj = jourDeSemaine(t)
  const lundi = new Date(debutJour(t))
  lundi.setDate(lundi.getDate() - auj)
  const dates = JOURS.map((_, i) => { const x = new Date(lundi); x.setDate(lundi.getDate() + i); return x })
  const parJour = dates.map((x) => faites.filter((s) => debutJour(s.debut) === x.getTime()).length)
  const n = parJour.reduce((a, b) => a + b, 0)
  return (
    <Section titre="Cette semaine" droite={n ? compter(n, 'séance') : 'pas encore de séance'}>
      <ol className="carte grid grid-cols-7">
        {dates.map((x, i) => (
          <li key={i} aria-label={`${NOMS_JOURS[i]} ${x.getDate()}, ${parJour[i] ? compter(parJour[i]!, 'séance') : 'repos'}`} className="grid justify-items-center gap-2">
            <span aria-hidden="true" className={`text-[13px] font-semibold ${i === auj ? 'text-encre' : 'text-encre-2'}`}>{JOURS[i]}</span>
            <span aria-hidden="true" className={`chiffres grid size-9 place-items-center rounded-full ${parJour[i] ? 'bg-accent text-sur-accent' : 'text-encre-2'} ${i === auj ? 'outline-2 outline-offset-2 outline-encre' : ''} ${i === auj && !parJour[i] ? 'text-encre' : ''}`}>
              {parJour[i] ? <Icone nom="valide" taille={20} strokeWidth={3.2} /> : x.getDate()}
            </span>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function Accueil() {
  const d = useDonnees()
  const nav = useNavigate()
  const t = useMaintenant(true, 60_000)
  const x = useDemarrage(t)
  if (!x) return null
  const { encours, prochaine: p } = x
  const derniere = x.faites[0]
  const nom = (id: string) => d.exercice(id)?.nomFr ?? 'Exercice supprimé'
  const rappel = x.faites.length >= 5 && (!d.prefs.derniereSauvegarde || t - d.prefs.derniereSauvegarde > 30 * 86_400_000)

  return (
    <>
      <Titre surtitre={<span className="inline-block first-letter:uppercase">{dateLongue(t)}</span>} actions={<BoutonIcone icone="roue" nom="Réglages" onClick={() => void nav('/moi')} />}>Aujourd’hui</Titre>

      {encours ? (
        <section className="carte p-5">
          <p className="text-[15px] font-semibold text-accent-texte">Séance en cours</p>
          <h2 className="mt-1 text-[30px]">{encours.nom}</h2>
          <p className="tab mt-1.5 mb-5 text-encre-2">Depuis {dureeLisible(t - encours.debut)}, {compter(encours.exercices.reduce((n, e) => n + nbValidees(e), 0), 'série faite', 'séries faites')}</p>
          <Bouton variante="principal" icone="lecture" className="min-h-[60px] w-full text-xl" onClick={() => void nav('/seance')}>Reprendre la séance</Bouton>
        </section>
      ) : p ? (
        <section className="carte p-5">
          <p className="text-[15px] text-encre-2">Prochaine séance, {x.derniereFois(p)}</p>
          <h2 className="mt-1 mb-4 text-[32px]">{p.nom}</h2>
          <BandeMachines exercices={p.exercices.map((e) => e.exerciceId)} />
          <p className="mt-3 text-[15px]"><span className="font-semibold">{compter(p.exercices.length, 'exercice')}, {compter(nbSeries(p), 'série')}</span></p>
          <p className="mb-5 line-clamp-2 text-[15px] text-encre-2">{p.exercices.map((e) => nom(e.exerciceId)).join(', ')}</p>
          <div className="flex gap-2">
            <Bouton variante="principal" icone="lecture" className="min-h-[60px] flex-1 text-xl" disabled={!p.exercices.length} onClick={() => x.lancer(p)}>Démarrer</Bouton>
            <BoutonIcone icone="crayon" nom={`Modifier ${p.nom}`} className="size-[60px] bg-surface-2" onClick={() => void nav(`/routines/${p.id}`)} />
          </div>
        </section>
      ) : (
        <section className="carte p-5">
          <h2 className="text-[30px]">Par quoi on commence ?</h2>
          <p className="mt-2 mb-5 text-encre-2">Prends un programme tout prêt, adapté aux machines de ton club, ou lance une séance et ajoute les machines au fur et à mesure.</p>
          <div className="grid gap-2">
            <Bouton variante="principal" className="min-h-[60px] text-xl" onClick={() => void nav('/modeles')}>Choisir un programme</Bouton>
            <Bouton className="min-h-14 bg-surface-2" onClick={x.libre}>Séance libre</Bouton>
          </div>
        </section>
      )}

      {rappel && (
        <div className="groupe mt-3">
          <Ligne vers="/moi/donnees" debut={<Icone nom="info" className="shrink-0 text-accent-texte" />} titre="Sauvegarder mes séances" detail={d.prefs.derniereSauvegarde ? `Dernière sauvegarde ${ilYA(d.prefs.derniereSauvegarde, t)}` : 'Elles n’existent que sur cet appareil'} />
        </div>
      )}

      <Semaine faites={x.faites} t={t} />

      {derniere && (
        <Section titre="Dernière séance">
          <div className="groupe">
            <Ligne vers={`/progres/${derniere.id}`} titre={derniere.nom} detail={<span className="block first-letter:uppercase">{ilYA(derniere.debut, t)}, {dureeLisible((derniere.fin ?? derniere.debut) - derniere.debut)}, {compter(derniere.exercices.length, 'exercice')}</span>} />
          </div>
        </Section>
      )}
    </>
  )
}
