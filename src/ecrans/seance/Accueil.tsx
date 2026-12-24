import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useNavigate } from 'react-router'
import { useAmis } from '../../amis/amis.ts'
import { db } from '../../db/base.ts'
import { texteOu } from '../../db/coach.ts'
import { useDonnees } from '../../db/donnees.tsx'
import type { Seance } from '../../db/types.ts'
import { dureeLisible } from '../../domaine/chrono.ts'
import { dateLongue, debutJour, ilYA, jourDeSemaine, lundiDe } from '../../domaine/dates.ts'
import { nbValidees } from '../../domaine/seance.ts'
import { ESSAI } from '../../essai.ts'
import { Avatar } from '../../mascotte/Avatar.tsx'
import { Compagnon } from '../../mascotte/Compagnon.tsx'
import { Bouton, BoutonIcone, Ligne, Section, Titre, Repere } from '../../ui/base.tsx'
import { AnnonceAdmin } from '../../ui/AnnonceAdmin.tsx'
import { imageMachine } from '../../ui/Vignette.tsx'
import { Anneau } from '../../ui/Anneau.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { BoutonAmis, InvitationAmis, SectionAmis } from '../amis/SurAccueil.tsx'
import { entier, useNutrition, type Nutrition } from '../manger/useNutrition.ts'
import { usePalmares } from '../records/Records.tsx'
import { momentDe } from '../../mascotte/moment.ts'
import { compter, nbSeries, useDemarrage } from './demarrage.ts'

const JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const NOMS_JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

/** Les sept jours en cours : pleins avec une coche s'il y a eu une séance, cerclé pour aujourd'hui. */
function Semaine({ faites, t }: { faites: Seance[]; t: number }) {
  const auj = jourDeSemaine(t)
  const lundi = new Date(lundiDe(t))
  const dates = JOURS.map((_, i) => { const x = new Date(lundi); x.setDate(lundi.getDate() + i); return x })
  const parJour = dates.map((x) => faites.filter((s) => debutJour(s.debut) === x.getTime()).length)
  const n = parJour.reduce((a, b) => a + b, 0)
  return (
    <Section titre="Cette semaine" ton="bleu" icone="calendrier" droite={n ? compter(n, 'séance') : 'pas encore de séance'}>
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

/** Ce qu'il reste à manger, ou l'invitation à calculer son quota. */
function Calories({ n, seul }: { n: Nutrition; seul: boolean }) {
  const b = n.besoins
  const { total } = n.duJour(n.jour)
  const reste = b ? b.kcal - total.kcal : 0
  const bloc = seul ? 'col-span-2 flex items-center gap-5' : 'flex flex-col'
  if (!b) return (
    <Link to="/profil" data-univers="nutrition" className={`carte p-4! appuyable ${seul ? 'col-span-2' : 'flex flex-col'}`}>
      <span className="flex items-center gap-1.5 font-bold text-vert"><Icone nom="flamme" taille={20} strokeWidth={2.3} />Calories</span>
      <span className="mt-1.5 block text-[20px] leading-tight font-bold">Calcule ton quota du jour</span>
      <span className="mt-1.5 block text-[15px] text-encre-2">Sèche, maintien ou prise de masse</span>
    </Link>
  )
  return (
    <Link to="/manger" data-univers="nutrition" className={`carte p-4! appuyable ${bloc}`}>
      {!seul && <span className="mb-2.5 flex items-center gap-1.5 font-bold text-vert"><Icone nom="flamme" taille={20} strokeWidth={2.3} />Calories</span>}
      <span className={seul ? '' : 'mx-auto'}>
        <Anneau part={total.kcal / b.kcal} taille={124} trait={14} nom={`${entier(total.kcal)} kilocalories sur ${entier(b.kcal)}`}>
          <span className="chiffres block text-[29px]">{entier(Math.abs(reste))}</span>
          <span className="mt-1 block text-[13px] font-semibold text-encre-2">{reste >= 0 ? 'restantes' : 'en plus'}</span>
        </Anneau>
      </span>
      {seul && <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5 font-bold text-vert"><Icone nom="flamme" taille={20} strokeWidth={2.3} />Calories</span><span className="tab mt-1 block text-[20px] font-bold">{entier(total.kcal)} sur {entier(b.kcal)}</span><span className="tab mt-1 block text-[15px] text-encre-2">Protéines : {entier(total.p)} sur {entier(b.p)} g</span></span>}
    </Link>
  )
}

export function Accueil() {
  const d = useDonnees()
  const nav = useNavigate()
  const t = useMaintenant(true, 60_000)
  const x = useDemarrage(t)
  const dernier = usePalmares()?.records[0]
  const n = useNutrition(t)
  const compte = useLiveQuery(async () => !!(await db.compte.get('compte'))?.connecte)
  // Deux secondes et demie : l'ouverture passe d'abord.
  const amis = useAmis(2500)
  if (!x || !n) return null
  const { encours, prochaine: p } = x
  const derniere = x.faites[0]
  const nom = (id: string) => d.exercice(id)?.nomFr ?? 'Exercice supprimé'
  const machine = p?.exercices.map((e) => d.machine(d.exercice(e.exerciceId)?.machineId ?? '')).find((m) => m?.modele3d)
  const premiere = machine ? imageMachine(machine) : null
  // Avec un compte, la copie en ligne suffit : inutile de réclamer un fichier.
  const rappel = x.faites.length >= 5 && compte === false && (!d.prefs.derniereSauvegarde || t - d.prefs.derniereSauvegarde > 30 * 86_400_000)

  return (
    <>
      <Titre surtitre={<span className="inline-block first-letter:uppercase">{dateLongue(t)}{ESSAI && ' · test'}</span>} actions={<><BoutonAmis v={amis} /><BoutonIcone icone="roue" nom="Réglages" onClick={() => void nav('/moi')} /><Avatar /></>}>{n.profil.prenom ? `Salut ${n.profil.prenom}` : 'Aujourd’hui'}</Titre>

      <AnnonceAdmin t={t} />
      {d.mascotte.visible && (
        <Compagnon jour={n.jour} {...momentDe(t, d, x, n, dernier)} />
      )}

      {encours ? (
        <section className="heros">
          <p className="font-semibold">Séance en cours</p>
          <h2 className="mt-1 text-[36px]">{encours.nom}</h2>
          <p className="tab mt-1.5 mb-5">Depuis {dureeLisible(t - encours.debut)}, {compter(encours.exercices.reduce((n, e) => n + nbValidees(e), 0), 'série faite', 'séries faites')}</p>
          <Bouton variante="heros" icone="lecture" className="min-h-[60px] w-full text-xl" onClick={() => void nav('/seance')}>Reprendre la séance</Bouton>
        </section>
      ) : x.coach ? (
        <section className="heros">
          <p className="flex items-center gap-1.5 font-semibold"><Icone nom="couronne" taille={18} />{texteOu(x.coach)}</p>
          <h2 className="mt-1 mb-1.5 text-[38px] wrap-break-word">{x.coach.seance.nom}</h2>
          <p className="mb-4 line-clamp-2 text-[15px] leading-snug">{x.coach.seance.exercices.map((e) => nom(e.exerciceId)).join(', ')}</p>
          <div className="flex gap-2.5">
            <Bouton variante="heros" icone="lecture" className="min-h-[60px] flex-1 text-xl" onClick={x.lancerCoach}>Démarrer</Bouton>
            <button type="button" aria-label="Voir mon programme" onClick={() => void nav('/coach')} className="touche-sombre grid size-[60px] shrink-0 place-items-center rounded-full"><Icone nom="liste" /></button>
          </div>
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
            <button type="button" aria-label={`Modifier ${p.nom}`} onClick={() => void nav(`/routines/${p.id}`)} className="touche-sombre grid size-[60px] shrink-0 place-items-center rounded-full"><Icone nom="crayon" /></button>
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

      <InvitationAmis v={amis} />

      {rappel && (
        <div className="groupe mt-3">
          <Ligne vers="/moi/donnees" debut={<Repere icone="bouclier" ton="vert" />} titre="Mettre mes séances à l’abri" detail={d.prefs.derniereSauvegarde ? `Dernière sauvegarde ${ilYA(d.prefs.derniereSauvegarde, t)}` : 'Elles n’existent que sur cet appareil'} />
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Calories n={n} seul={!dernier} />
        {dernier && (
          <Link to="/records" className="carte flex flex-col p-4! appuyable">
            <span className="flex items-center gap-1.5 font-bold text-or"><Icone nom="record" taille={20} fill="currentColor" />Dernier record</span>
            <span className="my-auto block py-2">
              <span className="block leading-none whitespace-nowrap"><span className="chiffres text-[40px]">{dernier.record.charge.etiquette}</span> <span className="text-[15px] font-semibold text-encre-2">kg × {dernier.record.reps}</span></span>
              <span className="mt-2 block leading-tight font-semibold">{nom(dernier.exerciceId)}</span>
            </span>
            <span className="block text-[15px] text-encre-2">{ilYA(dernier.date, t)}</span>
          </Link>
        )}
      </div>

      <Semaine faites={x.faites} t={t} />
      <SectionAmis v={amis} t={t} />

      {derniere && (
        <Section titre="Dernière séance" ton="orange" icone="horloge">
          <div className="groupe">
            <Ligne vers={`/progres/${derniere.id}`} debut={<Repere icone="seance" ton="orange" />} titre={derniere.nom} detail={<span className="block first-letter:uppercase">{ilYA(derniere.debut, t)}, {dureeLisible((derniere.fin ?? derniere.debut) - derniere.debut)}, {compter(derniere.exercices.length, 'exercice')}</span>} />
          </div>
        </Section>
      )}
    </>
  )
}
