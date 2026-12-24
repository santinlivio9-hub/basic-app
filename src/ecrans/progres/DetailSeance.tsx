import { useLiveQuery } from 'dexie-react-hooks'
import { lazy, Suspense, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { enregistrerRoutine, nouvelleRoutine, planDepuisSeance, refaireSeance, rouvrirSeance, seanceEnCours, supprimerSeance } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { bilan, precedenteIdentique, type InfoExercice } from '../../domaine/bilan.ts'
import { dureeLisible } from '../../domaine/chrono.ts'
import { dateCourte, dateLongue } from '../../domaine/dates.ts'
import { texteRecord } from '../../domaine/records.ts'
import { graineDe, tirer } from '../../domaine/repliques.ts'
import { Portrait } from '../../mascotte/Portrait.tsx'
import { FIN } from '../../mascotte/repliques/seance.ts'
import { Bouton, EnTete, Feuille, PageSecondaire, Section } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { useLimite } from '../boutique/limite.ts'
import { texteSerie } from '../machines/FicheExercice.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'

const MesReactions = lazy(() => import('../amis/MesReactions.tsx'))
const kg = (n: number) => Math.round(n).toLocaleString('fr-FR')
const ecart = (n: number, unite: string) => (n === 0 ? 'identique' : `${n > 0 ? '+' : '−'}${Math.abs(n).toLocaleString('fr-FR')} ${unite}`)

export default function DetailSeance() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const fin = params.get('fin') === '1'
  const d = useDonnees()
  const nav = useNavigate()
  const [feuille, ouvrir] = useState<'supprimer' | null>(null)
  const [message, setMessage] = useState('')
  const limite = useLimite()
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
      {fin && <p className="mb-1 flex items-center gap-2 text-[17px] font-semibold text-accent-texte"><Icone nom="valide" taille={22} strokeWidth={3} />Séance terminée</p>}
      <h1 className="grand-titre mt-1">{s.nom}</h1>
      <p className="mt-1.5 mb-4 text-encre-2 first-letter:uppercase">{dateLongue(s.debut)}</p>

      {fin && d.mascotte.visible && (
        <div className="-mt-2 mb-1 flex items-end gap-1">
          <Portrait humeur={b.records.length ? 'fete' : d.mascotte.ton === 'gentil' ? 'content' : d.mascotte.ton === 'muscle' ? 'fort' : 'surpris'} className="-ml-3 w-[140px] shrink-0" />
          <p className="bulle bulle-gauche mb-5 min-w-0 flex-1 p-4 text-[17px] leading-snug font-semibold text-pretty">{tirer(FIN[b.records.length ? 'record' : b.series ? 'finie' : 'vide'], d.mascotte.ton, d.mascotte.perso, { seriesd: b.series > 1 ? `${b.series} séries` : 'Une série', nbrecords: b.records.length > 1 ? `${b.records.length} records` : 'Un record' }, graineDe(s.id))}</p>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-3">
        <div className="heros col-span-2">
          <dt className="font-semibold">Volume</dt>
          <dd className="chiffres text-[46px] leading-tight">{kg(b.volume)}<span className="text-xl font-semibold tracking-normal"> kg</span></dd>
          {ba && <dd className="tab text-[15px]">{ecart(Math.round(b.volume - ba.volume), 'kg')}</dd>}
        </div>
        {[
          { n: 'Durée', v: dureeLisible(b.dureeMs), c: ba && ecart(Math.round((b.dureeMs - ba.dureeMs) / 60000), 'min') },
          { n: 'Séries', v: String(b.series), c: ba && (b.series === ba.series ? 'identique' : `${b.series > ba.series ? '+' : '−'}${Math.abs(b.series - ba.series)}`) },
        ].map((l) => <div key={l.n} className="carte"><dt className="text-[15px] text-encre-2">{l.n}</dt><dd className="chiffres text-[30px] leading-tight whitespace-nowrap">{l.v}</dd>{l.c && <dd className="tab text-[15px] text-encre-2">{l.c}</dd>}</div>)}
      </dl>
      {avant && <p className="mt-2 px-1 text-[15px] text-encre-2">Comparé à la même séance du {dateCourte(avant.debut)}.</p>}

      {b.records.length > 0 && (
        <Section ton="or" titre={<span className="flex items-center gap-2"><Icone nom="record" className="text-or" />{b.records.length} {b.records.length > 1 ? 'records' : 'record'}</span>}>
          <ul className="groupe">{b.records.map((r, i) => <li key={i} className="px-4 py-3"><span className="block font-semibold">{d.exercice(r.exerciceId)?.nomFr}</span><span className="tab text-[15px] text-encre-2">{texteRecord(r.record)}</span></li>)}</ul>
        </Section>
      )}

      <Section titre="Séries">
        <div className="groupe">
        {s.exercices.map((e) => {
          const info = d.exercice(e.exerciceId)
          const m = d.machine(e.machineId)
          return (
            <Link key={e.uid} to={`/exercices/${e.exerciceId}`} className="flex items-center gap-3 py-2.5 pr-4 pl-2.5 active:bg-surface-2">
              {m && <VignetteMachine machine={m} muscles={info?.muscles} className="h-[60px] w-[72px] self-start" />}
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-semibold">{info?.nomFr ?? 'Exercice supprimé'}</span>
                <span className="tab flex flex-wrap gap-x-4">{e.series.map((y) => <span key={y.uid} className={y.type === 'echauffement' ? 'text-encre-2' : ''}>{texteSerie(y)}{y.type === 'echauffement' ? ' éch.' : y.type === 'degressive' ? ' dég.' : y.type === 'echec' ? ' max' : ''}{y.cote ? (y.cote === 'gauche' ? ' G' : ' D') : ''}</span>)}</span>
                {e.note && <span className="block text-[15px] text-encre-2">{e.note}</span>}
              </span>
            </Link>
          )
        })}
        </div>
      </Section>

      {!fin && <Suspense fallback={null}><MesReactions seance={s.id} /></Suspense>}

      <div className="mt-6 grid gap-2">
        {fin && <Bouton variante="principal" className="min-h-[60px] text-lg" onClick={() => void nav('/', { replace: true })}>Fini</Bouton>}
        {fin && differe && <Bouton icone="retablir" onClick={async () => { await enregistrerRoutine({ ...x.routine!, exercices: plan }); setMessage(`« ${x.routine!.nom} » suit maintenant cette séance.`) }}>Mettre à jour la routine</Bouton>}
        {!fin && !x.encours && <Bouton variante="principal" className="min-h-[60px] text-lg" onClick={async () => { await refaireSeance(s); void nav('/seance') }}>Refaire cette séance</Bouton>}
        {(!s.routineId || !x.routine) && <Bouton icone="liste" onClick={async () => { if (!(await limite('routines'))) return; const r = nouvelleRoutine(s.nom === 'Séance libre' ? 'Ma routine' : s.nom, plan); await enregistrerRoutine(r); void nav(`/routines/${r.id}`) }}>En faire une routine</Bouton>}
        {!x.encours && <Bouton icone="crayon" onClick={async () => { await rouvrirSeance(s); void nav('/seance') }}>Corriger cette séance</Bouton>}
        <Bouton variante="danger" icone="corbeille" onClick={() => ouvrir('supprimer')}>Supprimer</Bouton>
      </div>
      <p role="status" className="min-h-6 pt-3">{message}</p>

      {feuille === 'supprimer' && (
        <Feuille ouvert titre="Supprimer cette séance ?" onFermer={() => ouvrir(null)}>
          <p className="mb-5 px-1">Ses charges ne compteront plus dans tes records ni dans la progression. C’est définitif.</p>
          <div className="grid gap-2"><Bouton variante="danger" onClick={() => { void supprimerSeance(s.id); void nav('/progres', { replace: true }) }}>Supprimer</Bouton><Bouton variante="principal" onClick={() => ouvrir(null)}>Garder</Bouton></div>
        </Feuille>
      )}
    </PageSecondaire>
  )
}
