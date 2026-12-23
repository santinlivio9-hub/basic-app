import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { creerDossier, demarrerRoutine, dupliquerRoutine, enregistrerRoutine, majReglageExercice, nouvelleRoutine, seriesDefaut, supprimerRoutine } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { donnerFichier } from '../../db/sauvegarde.ts'
import { lienPartage, versPartage } from '../../db/partage.ts'
import type { Routine, RoutineExercice } from '../../db/types.ts'
import { minutesSecondes } from '../../domaine/chrono.ts'
import { basculerSuperset, deplacer, normaliserSupersets, uid } from '../../domaine/seance.ts'
import type { TypeSerie } from '../../domaine/types.ts'
import { AVerifier, Bouton, BoutonIcone, CHAMP, EnTete, Feuille, Interrupteur, Ligne, PageSecondaire, PiedDePage, Vide, Zone, Repere } from '../../ui/base.tsx'
import { ChoixExercice } from '../../ui/ChoixExercice.tsx'
import { Icone } from '../../ui/icones.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'
import { useLimite, useReste } from '../boutique/limite.ts'
import { Compteur, ReglagesProgression } from '../seance/Feuilles.tsx'

export default function EcranRoutine() {
  const { id } = useParams()
  const r = useLiveQuery(async () => (id && id !== 'nouvelle' ? ((await db.routines.get(id)) ?? null) : undefined), [id])
  const [brouillon] = useState(() => nouvelleRoutine('', []))
  const reste = useReste('routines')
  if (id === 'nouvelle') return reste && (reste.place ? <Editeur r={brouillon} nouvelle /> : <Navigate to="/premium?pour=routines" replace />)
  if (r === undefined) return null
  return r ? <Editeur key={r.id} r={r} /> : <Navigate to="/routines" replace />
}

function Editeur({ r, nouvelle }: { r: Routine; nouvelle?: boolean }) {
  const d = useDonnees()
  const nav = useNavigate()
  const [nom, setNom] = useState(r.nom)
  const [feuille, ouvrir] = useState<'ajout' | 'menu' | 'dossier' | 'supprimer' | { uid: string } | null>(null)
  const encours = useLiveQuery(() => db.seances.where('etat').equals('en_cours').count())
  const maj = (p: Partial<Routine>) => enregistrerRoutine({ ...r, nom: nom.trim() || 'Ma routine', ...p })
  const majExo = (u: string, p: Partial<RoutineExercice>) => maj({ exercices: r.exercices.map((e) => (e.uid === u ? { ...e, ...p } : e)) })

  // Le nom s'enregistre après une courte pause de frappe.
  useEffect(() => {
    if (nouvelle || nom === r.nom || !nom.trim()) return
    const t = setTimeout(() => void enregistrerRoutine({ ...r, nom: nom.trim() }), 400)
    return () => clearTimeout(t)
  }, [nom, r, nouvelle])

  const ajouter = async (ids: string[]) => {
    await maj({ exercices: [...r.exercices, ...ids.map((id) => ({ uid: uid(), exerciceId: id, series: seriesDefaut(d.exercice(id)!), supersetId: null, note: '' }))] })
    if (nouvelle) void nav(`/routines/${r.id}`, { replace: true })
  }
  const choisi = typeof feuille === 'object' && feuille ? r.exercices.find((e) => e.uid === feuille.uid) : undefined

  return (
    <PageSecondaire>
      <EnTete titre="" retour="/routines" action={!nouvelle && <BoutonIcone icone="points" nom="Actions sur la routine" onClick={() => ouvrir('menu')} />} />
      <h1 className="sr-only">{nouvelle ? 'Nouvelle routine' : `Routine ${r.nom}`}</h1>
      <input aria-label="Nom de la routine" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Nom de la routine" maxLength={60} className="grand-titre mb-3 min-h-14 w-full rounded-m bg-transparent placeholder:text-encre-2 focus:bg-surface focus:px-3 focus:outline-none" />

      <ol className="groupe">
        {r.exercices.map((e, i) => {
          const info = d.exercice(e.exerciceId)
          const m = info && d.machine(info.machineId)
          const suite = r.exercices[i + 1]
          const lie = !!e.supersetId && e.supersetId === suite?.supersetId
          const n = e.series.filter((s) => s !== 'echauffement').length
          const f = d.reglageExercice(e.exerciceId)?.fourchette ?? info?.fourchette
          return (
            <li key={e.uid}>
              <button type="button" onClick={() => ouvrir({ uid: e.uid })} className="flex min-h-[84px] w-full items-center gap-3 py-2.5 pr-4 pl-2.5 text-left active:bg-surface-2">
                {m && <VignetteMachine machine={m} muscles={info.muscles} className="h-16 w-[76px]" />}
                <span className="min-w-0 flex-1">
                  <span className="block leading-snug font-semibold">{info?.nomFr ?? 'Exercice supprimé'}</span>
                  <span className="tab block text-[15px] text-encre-2">
                    {info?.mesure === 'cardio' ? 'Cardio' : `${info?.mesure === 'charge' && f ? `${n} × ${f.min} à ${f.max}` : `${n} ${n > 1 ? 'séries' : 'série'}`}${e.series.length > n ? ', échauffement' : ''}`}
                  </span>
                  {info && !d.faisable(info) && d.club.machines.length > 0 && <AVerifier className="text-[15px] text-encre-2">Pas cochée dans ton club</AVerifier>}
                </span>
                <Icone nom="suivant" taille={18} strokeWidth={2.4} className="shrink-0 text-encre-2" />
              </button>
              {lie && <p className="flex items-center gap-2 px-4 pb-3 text-[15px] font-semibold text-accent-texte"><Icone nom="lien" taille={16} />En supersérie avec</p>}
            </li>
          )
        })}
      </ol>
      {!r.exercices.length && <Vide titre="Aucun exercice">Ajoute les machines dans l’ordre où tu les fais.</Vide>}

      <PiedDePage className="grid grid-cols-[auto_1fr] gap-2">
        <Bouton icone="plus" variante={r.exercices.length ? 'second' : 'principal'} className={`min-h-[60px] ${r.exercices.length ? '' : 'col-span-2 text-lg'}`} onClick={() => ouvrir('ajout')}>{r.exercices.length ? 'Exercice' : 'Ajouter des exercices'}</Bouton>
        {r.exercices.length > 0 && (encours ? <Bouton variante="principal" className="min-h-[60px] text-lg" onClick={() => void nav('/seance')}>Reprendre la séance</Bouton> : <Bouton variante="principal" className="min-h-[60px] text-lg" onClick={async () => { await demarrerRoutine(r); void nav('/seance') }}>Démarrer</Bouton>)}
      </PiedDePage>

      <ChoixExercice ouvert={feuille === 'ajout'} onFermer={() => ouvrir(null)} onChoisir={(ids) => void ajouter(ids)} />
      {choisi && (
        <FeuilleRoutineExercice
          e={choisi} index={r.exercices.indexOf(choisi)} total={r.exercices.length}
          lie={!!choisi.supersetId && choisi.supersetId === r.exercices[r.exercices.indexOf(choisi) + 1]?.supersetId}
          onFermer={() => ouvrir(null)}
          onChange={(p) => void majExo(choisi.uid, p)}
          onDeplacer={(v) => { const i = r.exercices.indexOf(choisi); void maj({ exercices: normaliserSupersets(deplacer(r.exercices, i, i + v)) }) }}
          onLier={() => void maj({ exercices: basculerSuperset(r.exercices, r.exercices.indexOf(choisi)) })}
          onRetirer={() => { ouvrir(null); void maj({ exercices: normaliserSupersets(r.exercices.filter((x) => x.uid !== choisi.uid)) }) }}
        />
      )}
      {feuille === 'menu' && <Menu r={r} onFermer={() => ouvrir(null)} onDossier={() => ouvrir('dossier')} onSupprimer={() => ouvrir('supprimer')} />}
      {feuille === 'dossier' && <ChoixDossier r={r} onFermer={() => ouvrir(null)} />}
      {feuille === 'supprimer' && (
        <Feuille ouvert titre="Supprimer cette routine ?" onFermer={() => ouvrir(null)}>
          <p className="mb-5 px-1">Les séances déjà faites restent dans ton historique.</p>
          <div className="grid gap-2">
            <Bouton variante="danger" onClick={() => { void supprimerRoutine(r.id); void nav('/routines', { replace: true }) }}>Supprimer « {r.nom} »</Bouton>
            <Bouton variante="principal" onClick={() => ouvrir(null)}>Garder</Bouton>
          </div>
        </Feuille>
      )}
    </PageSecondaire>
  )
}

function FeuilleRoutineExercice({ e, index, total, lie, onFermer, onChange, onDeplacer, onLier, onRetirer }: { e: RoutineExercice; index: number; total: number; lie: boolean; onFermer: () => void; onChange: (p: Partial<RoutineExercice>) => void; onDeplacer: (v: number) => void; onLier: () => void; onRetirer: () => void }) {
  const d = useDonnees()
  const info = d.exercice(e.exerciceId)
  const r = d.reglageExercice(e.exerciceId)
  const f = r?.fourchette ?? info?.fourchette
  const repos = r?.reposS ?? info?.reposS ?? 90
  const compte = (t: TypeSerie) => e.series.filter((s) => s === t).length
  // Ordre naturel : échauffement, normales, à l'échec, dégressives.
  const regler = (t: TypeSerie, n: number) => {
    const c = { echauffement: compte('echauffement'), normale: compte('normale'), echec: compte('echec'), degressive: compte('degressive'), [t]: n }
    onChange({ series: (['echauffement', 'normale', 'echec', 'degressive'] as const).flatMap((x) => Array<TypeSerie>(c[x]).fill(x)) })
  }
  return (
    <Feuille ouvert titre={info?.nomFr ?? 'Exercice'} onFermer={onFermer} pied={<Bouton variante="principal" className="w-full" onClick={onFermer}>OK</Bouton>}>
      <div className="groupe">
      {info?.mesure === 'charge' && <Compteur nom="Échauffement" valeur={compte('echauffement')} max={5} onChange={(n) => regler('echauffement', n)} />}
      <Compteur nom="Séries normales" valeur={compte('normale')} min={e.series.length === compte('normale') ? 1 : 0} max={12} onChange={(n) => regler('normale', n)} />
      {info?.mesure === 'charge' && (
        <>
          <Compteur nom="Séries à l’échec" valeur={compte('echec')} max={5} onChange={(n) => regler('echec', n)} />
          <Compteur nom="Séries dégressives" valeur={compte('degressive')} max={5} onChange={(n) => regler('degressive', n)} />
          {f && <ReglagesProgression f={f} onChange={(fourchette) => void majReglageExercice(e.exerciceId, { fourchette })} />}
        </>
      )}
      <Compteur nom="Repos" valeur={repos} affiche={repos ? minutesSecondes(repos) : 'Aucun'} pas={15} max={600} onChange={(reposS) => void majReglageExercice(e.exerciceId, { reposS })} />
      {info && <Interrupteur titre="Un bras ou une jambe à la fois" actif={r?.parCote ?? info.parCote} onChange={(parCote) => void majReglageExercice(e.exerciceId, { parCote })} />}
      {index < total - 1 && <Interrupteur titre="Supersérie avec le suivant" detail="On alterne, repos en fin de tour" actif={lie} onChange={onLier} />}
      </div>
      <div className="mt-5"><Zone nom="Note" lignes={2} valeur={e.note} onChange={(note) => onChange({ note })} /></div>
      <div className="grid grid-cols-2 gap-2">
        <Bouton icone="haut" disabled={index === 0} onClick={() => onDeplacer(-1)}>Monter</Bouton>
        <Bouton icone="bas" disabled={index === total - 1} onClick={() => onDeplacer(1)}>Descendre</Bouton>
        <Bouton variante="danger" icone="corbeille" className="col-span-2" onClick={onRetirer}>Retirer de la routine</Bouton>
      </div>
    </Feuille>
  )
}

function Menu({ r, onFermer, onDossier, onSupprimer }: { r: Routine; onFermer: () => void; onDossier: () => void; onSupprimer: () => void }) {
  const [message, setMessage] = useState('')
  const limite = useLimite()
  const lien = async () => {
    const url = await lienPartage(r)
    if (navigator.share) { try { await navigator.share({ title: `Routine ${r.nom}`, url }); return onFermer() } catch (e) { if ((e as Error).name === 'AbortError') return } }
    try { await navigator.clipboard.writeText(url); setMessage('Lien copié.') } catch { setMessage(url) }
  }
  const fichier = async () => { if (await donnerFichier(`routine-${r.nom.toLowerCase().replace(/[^\p{L}\d]+/gu, '-')}.json`, JSON.stringify(await versPartage(r)))) onFermer() }
  return (
    <Feuille ouvert titre={r.nom} onFermer={onFermer}>
      <div className="groupe">
      <Ligne onClick={() => void lien()} debut={<Repere icone="lien" ton="violet" />} titre="Partager par lien" droite={null} />
      <Ligne onClick={() => void fichier()} debut={<Repere icone="partage" ton="violet" />} titre="Partager en fichier" droite={null} />
      <Ligne onClick={() => void limite('routines').then((oui) => { if (oui) { void dupliquerRoutine(r); onFermer() } })} debut={<Repere icone="copie" ton="orange" />} titre="Dupliquer" detail="La copie arrive juste après, dans Routines" droite={null} />
      <Ligne onClick={onDossier} debut={<Repere icone="dossier" ton="bleu" />} titre="Ranger dans un dossier" droite={null} />
      <Ligne onClick={onSupprimer} debut={<span className="repere text-alerte"><Icone nom="corbeille" taille={23} /></span>} titre={<span className="text-alerte">Supprimer</span>} droite={null} />
      </div>
      <p role="status" className="min-h-6 px-1 pt-3 break-all">{message}</p>
    </Feuille>
  )
}

function ChoixDossier({ r, onFermer }: { r: Routine; onFermer: () => void }) {
  const dossiers = useLiveQuery(() => db.dossiers.orderBy('ordre').toArray()) ?? []
  const [nom, setNom] = useState('')
  const ranger = (dossierId: string | null) => { void enregistrerRoutine({ ...r, dossierId }); onFermer() }
  const creer = async () => ranger(await creerDossier(nom))
  return (
    <Feuille ouvert titre="Ranger dans un dossier" onFermer={onFermer}>
      <div className="groupe">{[{ id: null, nom: 'Sans dossier' }, ...dossiers].map((x) => <Ligne key={x.id ?? 'aucun'} titre={x.nom} onClick={() => ranger(x.id)} droite={r.dossierId === x.id ? <Icone nom="valide" className="text-accent-texte" strokeWidth={2.8} /> : null} />)}</div>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (nom.trim()) void creer() }}>
        <input aria-label="Nom du nouveau dossier" placeholder="Nouveau dossier" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={40} className={`${CHAMP} min-w-0 flex-1`} />
        <Bouton type="submit" variante="principal" disabled={!nom.trim()}>Créer</Bouton>
      </form>
    </Feuille>
  )
}
