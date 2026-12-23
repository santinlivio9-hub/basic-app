import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { composer } from '../../catalogue/coach.ts'
import { GROUPES } from '../../catalogue/muscles.ts'
import { remplacements } from '../../catalogue/remplacements.ts'
import { seanceEnCours } from '../../db/actions.ts'
import { useAcces } from '../../db/acces.tsx'
import { annulerSaut, arreterProgramme, changerExercice, creerProgramme, demarrerCoach, prevoir, reprendreProgramme, sauterSeance, texteOu, useSuivi, type Prevu, type Suivi } from '../../db/coach.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { dureeEstimee, NIVEAUX_COACH, OBJECTIFS, type Niveau, type Objectif } from '../../domaine/coach.ts'
import { Portrait } from '../../mascotte/Portrait.tsx'
import { annoncer } from '../../ui/Annonces.tsx'
import { Bouton, Coche, EnTete, Feuille, Ligne, PageSecondaire, PiedDePage, Puce, Repere, Section, Segments } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'
import { compter } from '../seance/demarrage.ts'

export default function Coach() {
  const suivi = useSuivi()
  const [refaire, setRefaire] = useState(false)
  if (suivi === undefined) return null
  return suivi && !refaire ? <EnCours key={suivi.p.id} x={suivi} onRefaire={() => setRefaire(true)} /> : <Creation remplace={!!suivi} onFini={() => setRefaire(false)} />
}

function Choix<V extends string>({ nom, valeur, options, onChange }: { nom: string; valeur: V; options: [V, { nom: string; detail: string }][]; onChange: (v: V) => void }) {
  return (
    <div role="radiogroup" aria-label={nom} className="groupe">
      {options.map(([v, o]) => (
        <button key={v} type="button" role="radio" aria-checked={valeur === v} onClick={() => onChange(v)} className="flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-surface-2">
          <span className="min-w-0 flex-1"><span className="block font-semibold">{o.nom}</span><span className="block text-[15px] leading-snug text-encre-2">{o.detail}</span></span>
          <Coche actif={valeur === v} />
        </button>
      ))}
    </div>
  )
}

function Creation({ remplace, onFini }: { remplace: boolean; onFini: () => void }) {
  const d = useDonnees()
  const a = useAcces()
  const nav = useNavigate()
  const [objectif, setObjectif] = useState<Objectif>('muscle')
  const [niveau, setNiveau] = useState<Niveau>('debutant')
  const [jours, setJours] = useState('3')
  const [semaines, setSemaines] = useState('8')
  const [avant, mettreAvant] = useState<string[]>([])
  const [occupe, setOccupe] = useState(false)
  const [min, max] = NIVEAUX_COACH[niveau].jours
  const n = Number(jours)
  const seances = useMemo(
    () => composer({ objectif, niveau, jours: n, priorite: GROUPES.filter((g) => avant.includes(g.id)).flatMap((g) => g.muscles) }, (id) => { const e = d.exercice(id); return !!e && d.faisable(e) }, (id) => d.exercice(id)?.muscles.principaux ?? []),
    [objectif, niveau, n, avant, d],
  )
  const creer = async () => {
    setOccupe(true)
    await creerProgramme({ objectif, niveau, semaines: Number(semaines), seances })
    scrollTo(0, 0)
    onFini()
  }
  return (
    <PageSecondaire>
      <EnTete titre="Coach" retour="/routines" />
      <div className="mb-2 flex items-center gap-3">
        {d.mascotte.visible && <Portrait humeur="explique" className="-ml-2 w-[112px] shrink-0" />}
        <p className="text-[17px]">Dis-moi ton but. Je construis tes séances et je fais monter les charges d’une semaine à l’autre.</p>
      </div>
      <Section titre="Ton but"><Choix nom="Ton but" valeur={objectif} options={Object.entries(OBJECTIFS) as [Objectif, { nom: string; detail: string }][]} onChange={setObjectif} /></Section>
      <Section titre="Ton niveau"><Choix nom="Ton niveau" valeur={niveau} options={Object.entries(NIVEAUX_COACH) as [Niveau, { nom: string; detail: string }][]} onChange={(v) => { setNiveau(v); setJours(String(NIVEAUX_COACH[v].jours[1] === 6 ? 4 : NIVEAUX_COACH[v].jours[1])) }} /></Section>
      <Section titre="Séances par semaine">
        <Segments nom="Séances par semaine" valeur={jours} options={['2', '3', '4', '5', '6'].map((v) => ({ v, nom: v }))} onChange={setJours} />
        <p className="mt-2 px-1 text-[15px] text-encre-2">{n > max ? `C’est beaucoup pour ce niveau : ${min} à ${max} suffisent, le repos fait aussi progresser.` : n < min ? `${min} à ${max} donneraient plus de résultats à ce niveau.` : `Conseillé à ce niveau : ${min} à ${max}.`}</p>
      </Section>
      <Section titre="Durée"><Segments nom="Durée" valeur={semaines} options={['4', '8', '12'].map((v) => ({ v, nom: `${v} semaines` }))} onChange={setSemaines} /></Section>
      <Section titre="À mettre en avant" droite="2 au plus">
        <div className="flex flex-wrap gap-2">{GROUPES.map((g) => <Puce key={g.id} actif={avant.includes(g.id)} onClick={() => mettreAvant(avant.includes(g.id) ? avant.filter((x) => x !== g.id) : [...avant, g.id].slice(-2))}>{g.nom}</Puce>)}</div>
      </Section>

      <h2 className="mt-8 mb-1 text-[24px]">Ton programme</h2>
      <p className="text-encre-2">{d.club.machines.length ? 'Fait avec les machines cochées dans ton club.' : 'Coche les machines de ton club dans les réglages pour un programme adapté.'} Chaque exercice se change ensuite.</p>
      {seances.map((s) => (
        <Section key={s.nom} titre={s.nom} droite={`${dureeEstimee(objectif, s)} min environ`}>
          <ol className="carte grid gap-2">{s.exercices.map((e) => <li key={e.exerciceId} className="flex items-baseline gap-3"><span className="chiffres w-7 shrink-0 text-xl text-accent-texte">{e.series}×</span>{d.exercice(e.exerciceId)?.nomFr}</li>)}</ol>
        </Section>
      ))}
      <Explication />
      <PiedDePage>
        {a.premium
          ? <Bouton variante="principal" className="min-h-[60px] w-full text-lg" disabled={occupe} onClick={() => void creer()}>{remplace ? 'Remplacer mon programme' : 'Commencer ce programme'}</Bouton>
          : <Bouton variante="principal" icone="couronne" className="min-h-[60px] w-full text-lg" onClick={() => void nav('/premium?pour=coach')}>Commencer avec le Premium</Bouton>}
        {remplace && <Bouton className="mt-2 w-full" onClick={onFini}>Garder le mien</Bouton>}
      </PiedDePage>
    </PageSecondaire>
  )
}

const Explication = () => (
  <details className="group carte mt-6 py-0!">
    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">Comment les charges montent<Icone nom="bas" taille={18} strokeWidth={2.4} className="shrink-0 text-encre-2 transition-transform group-open:rotate-180" /></summary>
    <div className="grid gap-2 pb-4 text-[15px] text-encre-2">
      <p>La charge part de tes dernières séries. La première semaine, tu t’arrêtes 3 répétitions avant l’échec, puis un peu plus près chaque semaine.</p>
      <p>Si tu dépasses l’objectif deux séances de suite, ou si tu tiens tout un cycle, la charge monte de 2,5 à 5 %. Si tu rates, elle redescend.</p>
      <p>Une semaine sur quatre est légère : moitié moins de séries, charge plus basse.</p>
      <p>Repères de l’ACSM (2009) pour les adultes en bonne santé. Une douleur ou un problème de santé : vois un médecin avant.</p>
    </div>
  </details>
)

function EnCours({ x, onRefaire }: { x: Suivi; onRefaire: () => void }) {
  const { p, ou, seance } = x
  const d = useDonnees()
  const nav = useNavigate()
  const lance = useRef(false)
  const encours = useLiveQuery(async () => !!(await seanceEnCours()))
  const prevus = useLiveQuery(() => Promise.all(seance.exercices.map((e) => prevoir(d, p, ou.n, e))), [d, p, ou.n, seance])
  const [change, changer] = useState<Prevu | null>(null)
  const demarrer = async () => {
    if (lance.current) return
    lance.current = true
    try { if (!encours) await demarrerCoach(x) } finally { lance.current = false }
    void nav('/seance')
  }
  const sauter = () => { void sauterSeance(p, ou.n); annoncer(`${seance.nom} : sautée`, () => void annulerSaut(p)) }
  const arreter = () => { void arreterProgramme(p); annoncer('Programme arrêté', () => void reprendreProgramme(p)) }
  const legere = prevus?.[0]?.c.legere
  return (
    <PageSecondaire>
      <EnTete titre="Coach" retour="/routines" />
      {ou.fini ? (
        <section className="heros">
          <p className="font-semibold">Programme terminé</p>
          <h2 className="mt-1 text-[34px]">{compter(ou.faites, 'séance faite', 'séances faites')}</h2>
          <p className="mt-1.5 mb-4">Bien joué. Repars pour un cycle : je reprends tes charges là où tu les as laissées.</p>
          <Bouton variante="heros" className="min-h-[60px] w-full text-xl" onClick={onRefaire}>Nouveau programme</Bouton>
        </section>
      ) : (
        <section className="heros">
          <p className="font-semibold">{texteOu(x)}</p>
          <h2 className="mt-1 text-[36px]">{seance.nom}</h2>
          <p className="mt-1.5 mb-4">{legere ? 'Semaine légère : on récupère. ' : ''}{compter(seance.exercices.length, 'exercice')}, {dureeEstimee(p.objectif, prevus ? { ...seance, exercices: prevus.map((y) => ({ ...y.x, series: y.c.series })) } : seance)} min environ</p>
          <Bouton variante="heros" icone="lecture" className="min-h-[60px] w-full text-xl" onClick={() => void demarrer()}>{encours ? 'Reprendre la séance en cours' : 'Démarrer'}</Bouton>
        </section>
      )}

      <Avancement x={x} />

      {!ou.fini && (
        <Section titre="Au programme">
          <div className="groupe">
            {seance.exercices.map((e, i) => {
              const info = d.exercice(e.exerciceId), m = info && d.machine(info.machineId), y = prevus?.[i]
              return (
                <Ligne key={e.exerciceId} onClick={() => y && changer(y)} titre={info?.nomFr ?? 'Exercice supprimé'} debut={m && <VignetteMachine machine={m} muscles={info.muscles} className="-ml-1.5 h-14 w-16" />}
                  detail={y ? <span className="tab">{y.c.series} × {y.presc?.reps ?? y.c.reps}{y.presc?.charge ? ` à ${y.presc.charge.etiquette} kg` : y.presc ? ', charge à trouver' : ''}{y.presc?.monte && <b className="text-accent-texte"> ↑</b>}</span> : ' '} />
              )
            })}
          </div>
          <Bouton icone="suivant" className="mt-3 w-full" onClick={sauter}>Sauter cette séance</Bouton>
        </Section>
      )}
      <Section titre="La semaine">
        <div className="groupe">{p.seances.map((s, i) => <div key={s.nom} className="px-4 py-3"><p className="flex items-center gap-2 font-semibold">{s.nom}{!ou.fini && i === ou.jour && <span className="rounded-full bg-surface-3 px-2.5 py-0.5 text-[13px] text-accent-texte">Prochaine</span>}</p><p className="text-[15px] leading-snug text-encre-2">{s.exercices.map((e) => d.exercice(e.exerciceId)?.nomFr).join(', ')}</p></div>)}</div>
      </Section>
      <Explication />
      <div className="groupe mt-4">
        <Ligne onClick={onRefaire} debut={<Repere icone="retablir" ton="orange" />} titre="Refaire un programme" detail="Autre but, autre rythme" />
        {!ou.fini && <Ligne onClick={arreter} debut={<Repere icone="croix" ton="gris" />} titre="Arrêter ce programme" detail="Tes séances restent dans l’historique" />}
      </div>
      {change && <FeuilleExo y={change} x={x} onFermer={() => changer(null)} />}
    </PageSecondaire>
  )
}

/** Une case par séance, une ligne par semaine de quatre : pleine si faite, barrée si sautée. */
function Avancement({ x: { p, ou } }: { x: Suivi }) {
  const passees = Math.min(ou.n, ou.total)
  return (
    <Section titre="Avancement" droite={`${ou.faites} sur ${ou.total}`}>
      <div className="carte">
        <div role="img" aria-label={`${ou.faites} séances faites sur ${ou.total}, semaine ${Math.min(ou.semaine + 1, p.semaines)} sur ${p.semaines}`} className="grid gap-1" style={{ gridTemplateColumns: `repeat(${p.semaines}, minmax(0, 1fr))` }}>
          {Array.from({ length: p.semaines }, (_, s) => (
            <span key={s} className="grid gap-1">
              {p.seances.map((_, j) => { const n = s * p.seances.length + j; return <span key={j} className={`h-3 rounded-[4px] ${p.sautees.includes(n) ? 'border-2 border-encre-2/50' : n < passees ? 'bg-accent' : n === ou.n ? 'border-2 border-accent' : 'bg-surface-3'}`} /> })}
              <span className={`text-center text-[12px] ${s === ou.semaine ? 'font-bold text-encre' : 'text-encre-2'}`}>{s + 1}</span>
            </span>
          ))}
        </div>
        <p className="mt-2 text-[13px] text-encre-2">Une colonne par semaine. Semaines légères : {Array.from({ length: p.semaines / 4 }, (_, i) => (i + 1) * 4).join(', ')}.</p>
      </div>
    </Section>
  )
}

function FeuilleExo({ y, x, onFermer }: { y: Prevu; x: Suivi; onFermer: () => void }) {
  const d = useDonnees()
  const nav = useNavigate()
  const e = d.exercice(y.x.exerciceId)
  const liste = e ? remplacements(e, d.exercices, { machinesClub: d.machinesClub, exclus: new Set(x.seance.exercices.map((z) => z.exerciceId)), nombre: 5 }) : []
  return (
    <Feuille ouvert titre={e?.nomFr ?? 'Exercice supprimé'} onFermer={onFermer}>
      <p className="px-1">{y.c.series} séries de {y.presc?.reps ?? y.c.reps}{y.presc?.charge ? ` à ${y.presc.charge.etiquette} kg` : ''}. {y.presc?.raison}</p>
      {e && <Bouton className="mt-3 w-full" onClick={() => void nav(`/exercices/${e.id}`)}>Voir la fiche</Bouton>}
      {liste.length > 0 && <h3 className="mt-5 mb-2 px-1 text-[17px]">Remplacer pour tout le programme</h3>}
      <div className="groupe">{liste.map((r) => { const m = d.machine(r.machineId)!; return <Ligne key={r.id} debut={<VignetteMachine machine={m} muscles={r.muscles} className="h-14 w-16" />} titre={r.nomFr} detail={`${m.nomFr}${!d.faisable(r) && d.club.machines.length ? ', pas cochée dans ton club' : ''}`} onClick={() => { void changerExercice(x.p, x.ou.jour, y.x.exerciceId, r.id); onFermer() }} /> })}</div>
    </Feuille>
  )
}
