import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import type { Seance } from '../../db/types.ts'
import { dureeLisible } from '../../domaine/chrono.ts'
import { dateLongue, grilleMois } from '../../domaine/dates.ts'
import { decaler } from '../../domaine/nutrition.ts'
import { Portrait } from '../../mascotte/Portrait.tsx'
import { Avatar } from '../../mascotte/Avatar.tsx'
import { BoutonIcone, Ligne, Section, Titre, Vide, Repere } from '../../ui/base.tsx'
import { Courbe } from '../../ui/Courbe.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { useNutrition } from '../manger/useNutrition.ts'

export default function Progres() {
  const d = useDonnees()
  const seances = useLiveQuery(async () => (await db.seances.where('etat').equals('terminee').toArray()).sort((a, b) => b.debut - a.debut))
  if (!seances) return null
  return (
    <>
      <Titre actions={<Avatar />}>Progrès</Titre>
      <Corps />
      {seances.length ? (
        <>
          <Calendrier seances={seances} />
          <div className="groupe mt-4"><Ligne vers="/records" debut={<Repere icone="record" ton="or" plein />} titre="Mes records" detail="Meilleure charge et 1RM estimé, par exercice" /><Ligne vers="/stats" debut={<Repere icone="barres" ton="bleu" />} titre="Statistiques" detail="Séries par muscle, équilibre, mois" /><Ligne vers="/bilan" debut={<Repere icone="partage" ton="bleu" />} titre="Bilan du mois" detail="Tes chiffres, en image à partager" /></div>
          <Section titre="Historique" droite={`${seances.length} ${seances.length > 1 ? 'séances' : 'séance'}`}><div className="groupe">
          {seances.map((s) => (
            <div key={s.id} className="[content-visibility:auto] [contain-intrinsic-size:auto_84px]">
              <Ligne vers={`/progres/${s.id}`} debut={<Repere icone="seance" ton="orange" />} titre={s.nom} detail={<><span className="block first-letter:uppercase">{dateLongue(s.debut)}, {dureeLisible((s.fin ?? s.debut) - s.debut)}</span><span className="block truncate">{s.exerciceIds.map((e) => d.exercice(e)?.nomFr ?? 'Exercice supprimé').join(', ')}</span></>} />
            </div>
          ))}
          </div></Section>
        </>
      ) : (
        <Vide titre="Rien à montrer encore" image={d.mascotte.visible && <Portrait humeur="explique" className="w-full" />}>Ta première séance terminée apparaîtra ici, avec ses charges et ses records.</Vide>
      )}
    </>
  )
}

/** Poids récent, puis l'accès aux autres mensurations. */
function Corps() {
  const x = useNutrition(useMaintenant(true, 60_000))
  if (!x) return null
  const points = x.serie('poids').filter((p) => p.jour >= decaler(x.jour, -90))
  return (
    <section aria-label="Mon corps" className="mb-4">
      {points.length > 1 && <div className="carte mb-3"><h2 className="mb-1 text-[17px] text-bleu">Poids, 3 mois</h2><Courbe points={points} unite="kg" nom="Poids" /></div>}
      <div className="groupe"><Ligne vers="/profil/mesures" debut={<Repere icone="regle" ton="bleu" />} titre="Poids et mensurations" detail={points.length ? 'Noter, et voir chaque courbe' : 'Note ton poids pour suivre sa courbe'} /></div>
    </section>
  )
}

const JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

function Calendrier({ seances }: { seances: Seance[] }) {
  const [m, setM] = useState(() => { const t = new Date(); return { a: t.getFullYear(), m: t.getMonth() } })
  const [jour, setJour] = useState<number | null>(null)
  const bouger = (v: number) => { const t = new Date(m.a, m.m + v, 1); setM({ a: t.getFullYear(), m: t.getMonth() }); setJour(null) }
  const duMois = seances.filter((s) => { const t = new Date(s.debut); return t.getFullYear() === m.a && t.getMonth() === m.m })
  const parJour = new Map<number, Seance[]>()
  for (const s of duMois) { const j = new Date(s.debut).getDate(); parJour.set(j, [...(parJour.get(j) ?? []), s]) }
  const t = new Date()
  const ceMois = t.getFullYear() === m.a && t.getMonth() === m.m
  return (
    <section aria-label="Calendrier" className="groupe">
      <div className="px-2 pb-2">
      <div className="flex items-center pt-1.5 pl-2">
        <h2 className="flex-1 text-[20px] first-letter:uppercase">{new Date(m.a, m.m, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h2>
        <BoutonIcone nu icone="retour" nom="Mois précédent" onClick={() => bouger(-1)} />
        <BoutonIcone nu icone="suivant" nom="Mois suivant" disabled={ceMois} onClick={() => bouger(1)} />
      </div>
      <table className="chiffres w-full table-fixed text-center text-[17px]">
        <thead><tr className="text-[13px] text-encre-2">{JOURS.map((j, i) => <th key={i} className="h-7 font-semibold">{j}</th>)}</tr></thead>
        <tbody>
          {grilleMois(m.a, m.m).map((sem, i) => (
            <tr key={i}>
              {sem.map((j, k) => {
                const fait = j ? parJour.get(j) : undefined
                const auj = ceMois && j === t.getDate()
                return (
                  <td key={k} className="h-12 p-0">
                    {j && (fait ? (
                      <button type="button" aria-label={`${j}, ${fait.map((s) => s.nom).join(', ')}`} aria-pressed={jour === j} onClick={() => setJour(jour === j ? null : j)} className="grid size-full min-h-12 place-items-center">
                        <span className={`grid size-10 place-items-center rounded-s plein ${jour === j ? 'outline-2 outline-offset-2 outline-encre' : ''}`}>{j}</span>
                      </button>
                    ) : (
                      <span className={`mx-auto grid size-10 place-items-center rounded-s ${auj ? 'outline-2 -outline-offset-2 outline-encre' : 'text-encre-2'}`}>{j}</span>
                    ))}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {jour && parJour.get(jour)?.map((s) => <Ligne key={s.id} vers={`/progres/${s.id}`} titre={s.nom} detail={dureeLisible((s.fin ?? s.debut) - s.debut)} />)}
    </section>
  )
}
