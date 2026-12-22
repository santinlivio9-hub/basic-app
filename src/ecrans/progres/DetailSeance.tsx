import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { enregistrerRoutine, nouvelleRoutine, planDepuisSeance, refaireSeance, seanceEnCours } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { bilan, precedenteIdentique, type InfoExercice } from '../../domaine/bilan.ts'
import { dureeLisible } from '../../domaine/chrono.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { dateCourte, dateLongue } from '../../domaine/dates.ts'
import type { RecordBattu } from '../../domaine/records.ts'
import { Bouton, EnTete, Feuille, PageSecondaire } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { texteSerie } from '../machines/FicheExercice.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'

const kg = (n: number) => Math.round(n).toLocaleString('fr-FR')
const ecart = (n: number, unite: string) => (n === 0 ? 'identique' : `${n > 0 ? '+' : '−'}${Math.abs(n).toLocaleString('fr-FR')} ${unite}`)

function texteRecord(r: RecordBattu): string {
  if (r.type === 'charge') return `Charge record : ${r.charge.etiquette} kg, avant ${nombreFr(r.avant, 0)}`
  if (r.type === 'e1rm') return `1RM estimé : ${nombreFr(r.valeur, 0)} kg, avant ${nombreFr(r.avant, 0)}`
  return `${r.reps} répétitions à ${r.charge.etiquette} kg, avant ${r.avant}`
}

export default function DetailSeance() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const fin = params.get('fin') === '1'
  const d = useDonnees()
  const nav = useNavigate()
  const [feuille, ouvrir] = useState<'supprimer' | null>(null)
  const [message, setMessage] = useState('')
  const x = useLiveQuery(async () => {
    const [s, toutes, encours] = await Promise.all([db.seances.get(id), db.seances.where('etat').equals('terminee').toArray(), seanceEnCours()])
    const routine = s?.routineId ? await db.routines.get(s.routineId) : undefined
    return { s: s ?? null, toutes, encours: !!encours, routine }
  }, [id])
  const calcul = useMemo(() => {
    if (!x?.s) return null
    const info: InfoExercice = (e, m) => ({ facteur: d.exercice(e)?.facteurVolume ?? 1, sens: d.machine(m)?.sens ?? 'charge' })
    const avant = precedenteIdentique(x.s, x.toutes)
    return { b: bilan(x.s, x.toutes, info), avant, ba: avant && bilan(avant, [], info) }
  }, [x, d])

  if (!x) return null
  const { s } = x
  if (!s || !calcul) return <Navigate to="/progres" replace />
  if (s.etat === 'en_cours') return <Navigate to="/seance" replace />
  const { b, avant, ba } = calcul
  const plan = planDepuisSeance(s)
  const differe = x.routine && JSON.stringify(x.routine.exercices.map((e) => [e.exerciceId, e.series])) !== JSON.stringify(plan.map((e) => [e.exerciceId, e.series]))

  return (
    <PageSecondaire>
      {fin ? <div className="h-[calc(env(safe-area-inset-top)+28px)]" /> : <EnTete titre="" retour="/progres" />}
      {fin && <p className="text-lg font-semibold text-accent-texte">Séance terminée</p>}
      <h1 className="text-[34px] leading-none">{s.nom}</h1>
      <p className="mt-2 text-encre-2 first-letter:uppercase">{dateLongue(s.debut)}</p>

      <dl className="mt-5 grid grid-cols-[1fr_1.35fr_0.7fr] gap-3 border-y border-trait py-3">
        {[
          { n: 'Durée', v: dureeLisible(b.dureeMs), c: ba && ecart(Math.round((b.dureeMs - ba.dureeMs) / 60000), 'min') },
          { n: 'Volume', v: `${kg(b.volume)} kg`, c: ba && ecart(Math.round(b.volume - ba.volume), 'kg') },
          { n: 'Séries', v: String(b.series), c: ba && (b.series === ba.series ? 'identique' : `${b.series > ba.series ? '+' : '−'}${Math.abs(b.series - ba.series)}`) },
        ].map((l) => <div key={l.n}><dt className="text-[15px] text-encre-2">{l.n}</dt><dd className="chiffres text-[28px] leading-tight whitespace-nowrap">{l.v}</dd>{l.c && <dd className="tab text-sm text-encre-2">{l.c}</dd>}</div>)}
      </dl>
      {avant && <p className="mt-2 text-sm text-encre-2">Comparé à la même séance du {dateCourte(avant.debut)}.</p>}

      {b.records.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-1 flex items-center gap-2 text-xl"><Icone nom="record" className="text-accent-texte" />{b.records.length} {b.records.length > 1 ? 'records' : 'record'}</h2>
          <ul>{b.records.map((r, i) => <li key={i} className="border-b border-trait py-2"><span className="block font-semibold">{d.exercice(r.exerciceId)?.nomFr}</span><span className="tab text-encre-2">{texteRecord(r.record)}</span></li>)}</ul>
        </section>
      )}

      <section className="mt-6">
        <h2 className="border-b border-trait pb-1.5 text-xl">Séries</h2>
        {s.exercices.map((e) => {
          const info = d.exercice(e.exerciceId)
          const m = d.machine(e.machineId)
          return (
            <Link key={e.uid} to={`/exercices/${e.exerciceId}`} className="flex gap-3 border-b border-trait py-3 active:bg-surface">
              {m && <VignetteMachine machine={m} muscles={info?.muscles} className="size-14 bg-surface" />}
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{info?.nomFr ?? 'Exercice supprimé'}</span>
                <span className="tab flex flex-wrap gap-x-4 text-[17px]">{e.series.map((y) => <span key={y.uid} className={y.type === 'echauffement' ? 'text-encre-2' : ''}>{texteSerie(y)}{y.type === 'echauffement' ? ' éch.' : y.type === 'degressive' ? ' dég.' : y.type === 'echec' ? ' max' : ''}{y.cote ? (y.cote === 'gauche' ? ' G' : ' D') : ''}</span>)}</span>
                {e.note && <span className="block text-[15px] text-encre-2">{e.note}</span>}
              </span>
            </Link>
          )
        })}
      </section>

      <div className="mt-6 grid gap-2">
        {fin && <Bouton variante="principal" className="min-h-16 text-lg" onClick={() => void nav('/', { replace: true })}>Fini</Bouton>}
        {fin && differe && <Bouton icone="retablir" onClick={async () => { await enregistrerRoutine({ ...x.routine!, exercices: plan }); setMessage(`« ${x.routine!.nom} » suit maintenant cette séance.`) }}>Mettre à jour la routine</Bouton>}
        {!fin && !x.encours && <Bouton variante="principal" className="min-h-16 text-lg" onClick={async () => { await refaireSeance(s); void nav('/seance') }}>Refaire cette séance</Bouton>}
        {(!s.routineId || !x.routine) && <Bouton icone="liste" onClick={async () => { const r = nouvelleRoutine(s.nom === 'Séance libre' ? 'Ma routine' : s.nom, plan); await enregistrerRoutine(r); void nav(`/routines/${r.id}`) }}>En faire une routine</Bouton>}
        {!x.encours && <Bouton icone="crayon" onClick={async () => { await db.seances.update(s.id, { etat: 'en_cours', exerciceActif: s.exercices[0]?.uid ?? null }); void nav('/seance') }}>Corriger cette séance</Bouton>}
        <Bouton variante="danger" icone="corbeille" className="bg-transparent" onClick={() => ouvrir('supprimer')}>Supprimer</Bouton>
      </div>
      <p role="status" className="min-h-6 pt-3">{message}</p>

      {feuille === 'supprimer' && (
        <Feuille ouvert titre="Supprimer cette séance ?" onFermer={() => ouvrir(null)}>
          <p className="mb-4">Ses charges ne compteront plus dans tes records ni dans la progression. C’est définitif.</p>
          <div className="grid gap-2"><Bouton variante="danger" className="bg-surface-2" onClick={() => { void db.seances.delete(s.id); void nav('/progres', { replace: true }) }}>Supprimer</Bouton><Bouton variante="principal" onClick={() => ouvrir(null)}>Garder</Bouton></div>
        </Feuille>
      )}
    </PageSecondaire>
  )
}
