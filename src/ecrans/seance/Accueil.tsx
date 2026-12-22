import { Link, useNavigate } from 'react-router'
import { useDonnees } from '../../db/donnees.tsx'
import type { Seance } from '../../db/types.ts'
import { dureeLisible } from '../../domaine/chrono.ts'
import { dateLongue, debutJour, ilYA, jourDeSemaine } from '../../domaine/dates.ts'
import { nbValidees } from '../../domaine/seance.ts'
import { Bouton, BoutonIcone, Ligne, Section, Titre } from '../../ui/base.tsx'
import { imageMachine } from '../../ui/Vignette.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { usePalmares } from '../records/Records.tsx'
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
    <Section titre="Cette semaine" ton="bleu" droite={n ? compter(n, 'séance') : 'pas encore de séance'}>
      <ol className="carte grid grid-cols-7 px-3!">
        {dates.map((x, i) => (
          <li key={i} aria-label={`${NOMS_JOURS[i]} ${x.getDate()}, ${parJour[i] ? compter(parJour[i]!, 'séance') : 'repos'}`} className="grid justify-items-center gap-2">
            <span aria-hidden="true" className={`text-[13px] font-semibold ${i === auj ? 'text-encre' : 'text-encre-2'}`}>{JOURS[i]}</span>
            <span aria-hidden="true" className={`chiffres grid size-10 place-items-center rounded-s ${parJour[i] ? 'plein' : 'creux bg-surface-2 text-encre-2'} ${i === auj ? 'outline-2 outline-offset-2 outline-encre' : ''} ${i === auj && !parJour[i] ? 'text-encre' : ''}`}>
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
  const dernier = usePalmares()?.records[0]
  if (!x) return null
  const { encours, prochaine: p } = x
  const derniere = x.faites[0]
  const nom = (id: string) => d.exercice(id)?.nomFr ?? 'Exercice supprimé'
  const machine = p?.exercices.map((e) => d.machine(d.exercice(e.exerciceId)?.machineId ?? '')).find((m) => m?.modele3d)
  const premiere = machine ? imageMachine(machine) : null
  const rappel = x.faites.length >= 5 && (!d.prefs.derniereSauvegarde || t - d.prefs.derniereSauvegarde > 30 * 86_400_000)

  return (
    <>
      <Titre surtitre={<span className="inline-block first-letter:uppercase">{dateLongue(t)}</span>} actions={<BoutonIcone icone="roue" nom="Réglages" onClick={() => void nav('/moi')} />}>Aujourd’hui</Titre>

      {encours ? (
        <section className="heros">
          <p className="font-semibold">Séance en cours</p>
          <h2 className="mt-1 text-[36px]">{encours.nom}</h2>
          <p className="tab mt-1.5 mb-5">Depuis {dureeLisible(t - encours.debut)}, {compter(encours.exercices.reduce((n, e) => n + nbValidees(e), 0), 'série faite', 'séries faites')}</p>
          <Bouton variante="heros" icone="lecture" className="min-h-[60px] w-full text-xl" onClick={() => void nav('/seance')}>Reprendre la séance</Bouton>
        </section>
      ) : p ? (
        <section className="heros">
          <div className="flex">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Prochaine séance</p>
              <h2 className="mt-1 mb-2.5 text-[38px] wrap-break-word">{p.nom}</h2>
              <p className="leading-snug">{compter(p.exercices.length, 'exercice')}<br />{compter(nbSeries(p), 'série')}<br />{x.derniereFois(p)}</p>
            </div>
            {premiere && <img src={premiere} alt="" width={640} height={512} className="-mt-3 -mr-4 h-[158px] w-[190px] shrink-0 object-contain drop-shadow-[0_10px_12px_#6b1d0066]" />}
          </div>
          <p className="mt-2 mb-4 line-clamp-2 text-[15px] leading-snug">{p.exercices.map((e) => nom(e.exerciceId)).join(', ')}</p>
          <div className="flex gap-2.5">
            <Bouton variante="heros" icone="lecture" className="min-h-[60px] flex-1 text-xl" disabled={!p.exercices.length} onClick={() => x.lancer(p)}>Démarrer</Bouton>
            <button type="button" aria-label={`Modifier ${p.nom}`} onClick={() => void nav(`/routines/${p.id}`)} className="touche-sombre grid size-[60px] shrink-0 place-items-center rounded-m"><Icone nom="crayon" /></button>
          </div>
        </section>
      ) : (
        <section className="heros">
          <h2 className="text-[34px]">Par quoi on commence ?</h2>
          <p className="mt-2 mb-5">Prends un programme tout prêt, adapté aux machines de ton club, ou lance une séance et ajoute les machines au fur et à mesure.</p>
          <div className="grid gap-3.5">
            <Bouton variante="heros" className="min-h-[60px] text-xl" onClick={() => void nav('/modeles')}>Choisir un programme</Bouton>
            <button type="button" className="min-h-12 rounded-m font-bold underline decoration-2 underline-offset-4" onClick={x.libre}>Séance libre</button>
          </div>
        </section>
      )}

      {rappel && (
        <div className="groupe mt-3">
          <Ligne vers="/moi/donnees" debut={<Icone nom="info" className="shrink-0 text-accent-texte" />} titre="Sauvegarder mes séances" detail={d.prefs.derniereSauvegarde ? `Dernière sauvegarde ${ilYA(d.prefs.derniereSauvegarde, t)}` : 'Elles n’existent que sur cet appareil'} />
        </div>
      )}

      {dernier && (
        <Link to="/records" className="carte mt-4 flex items-center gap-4 active:brightness-110">
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-or">Dernier record</span>
            <span className="mt-1 block text-[20px] leading-tight font-bold">{nom(dernier.exerciceId)}</span>
            <span className="mt-0.5 block text-[15px] text-encre-2">{dernier.record.type === 'e1rm' ? 'en 1RM estimé' : dernier.record.type === 'charge' ? 'jamais aussi lourd' : 'jamais autant de répétitions'}, {ilYA(dernier.date, t)}</span>
          </span>
          <span className="shrink-0 text-right leading-none"><span className="chiffres text-[38px]">{dernier.record.charge.etiquette}</span><span className="mt-1 block text-[15px] font-semibold text-encre-2">kg × {dernier.record.reps}</span></span>
        </Link>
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
