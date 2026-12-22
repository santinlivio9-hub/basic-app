import { useState } from 'react'
import { useNavigate } from 'react-router'
import { chargeAVide } from '../../catalogue/charges.ts'
import { remplacements } from '../../catalogue/remplacements.ts'
import type { Exercice, Machine } from '../../catalogue/types.ts'
import { abandonnerSeance, agir, majReglage, majReglageExercice, remplacer, terminerSeance } from '../../db/actions.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { minutesSecondes } from '../../domaine/chrono.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { calculerDisques } from '../../domaine/disques.ts'
import { avecExercices, basculerSuperset, deplacer, nbValidees, supprimerSerie } from '../../domaine/seance.ts'
import type { ExerciceSeance, Fourchette, Seance, Serie, TypeSerie } from '../../domaine/types.ts'
import { Bouton, BoutonIcone, Champ, Feuille, Interrupteur, Ligne, Segments, Zone } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'

const TYPES: { v: TypeSerie; nom: string; detail: string }[] = [
  { v: 'normale', nom: 'Normale', detail: 'Compte pour la progression' },
  { v: 'echauffement', nom: 'Échauffement', detail: 'Exclue de tous les calculs' },
  { v: 'degressive', nom: 'Dégressive', detail: 'Enchaînée plus léger, sans repos avant' },
  { v: 'echec', nom: 'À l’échec', detail: 'Jusqu’à ne plus pouvoir' },
]

export function FeuilleSerie({ e, serie, nom, onFermer, onChange, onAnnuler }: { e: ExerciceSeance; serie: Serie; nom: string; onFermer: () => void; onChange: (p: Partial<Serie>) => void; onAnnuler: () => void }) {
  return (
    <Feuille ouvert titre={`Série ${nom}`} onFermer={onFermer}>
      <div role="radiogroup" aria-label="Type de série">
        {TYPES.map((t) => (
          <button key={t.v} type="button" role="radio" aria-checked={serie.type === t.v} onClick={() => { onChange({ type: t.v }); onFermer() }} className="flex min-h-14 w-full items-center gap-3 border-b border-trait py-2 text-left">
            <span className="flex-1"><span className="block font-semibold">{t.nom}</span><span className="block text-[15px] text-encre-2">{t.detail}</span></span>
            {serie.type === t.v && <Icone nom="valide" className="text-accent-texte" strokeWidth={2.8} />}
          </button>
        ))}
      </div>
      {e.parCote && (
        <div className="mt-4">
          <p className="mb-2 text-[15px] font-semibold">Côté travaillé</p>
          <Segments nom="Côté travaillé" valeur={serie.cote ?? 'deux'} options={[{ v: 'deux', nom: 'Les deux' }, { v: 'gauche', nom: 'Gauche seul' }, { v: 'droite', nom: 'Droite seul' }]} onChange={(v) => onChange({ cote: v === 'deux' ? null : v })} />
        </div>
      )}
      <div className="mt-4 grid grid-cols-1 gap-2">
        {serie.valideeLe !== null && <Bouton icone="retablir" onClick={onAnnuler}>Annuler la validation</Bouton>}
        <Bouton variante="danger" icone="corbeille" className="bg-surface-2" onClick={() => { void agir((s) => supprimerSerie(s, e.uid, serie.uid)); onFermer() }}>Supprimer la série</Bouton>
      </div>
    </Feuille>
  )
}

/** Petit réglage − / + pour les feuilles. */
export function Compteur({ nom, valeur, affiche, onChange, pas = 1, min = 0, max = 999 }: { nom: string; valeur: number; affiche?: string; onChange: (v: number) => void; pas?: number; min?: number; max?: number }) {
  return (
    <div role="group" aria-label={nom} className="flex min-h-14 items-center gap-1 border-b border-trait">
      <span className="flex-1 font-semibold">{nom}</span>
      <BoutonIcone icone="moins" nom={`${nom} : moins`} disabled={valeur <= min} onClick={() => onChange(Math.max(min, valeur - pas))} className="bg-surface-2" />
      <output className="chiffres w-16 text-center text-2xl">{affiche ?? valeur}</output>
      <BoutonIcone icone="plus" nom={`${nom} : plus`} disabled={valeur >= max} onClick={() => onChange(Math.min(max, valeur + pas))} className="bg-surface-2" />
    </div>
  )
}

export function ReglagesProgression({ f, onChange }: { f: Fourchette; onChange: (f: Fourchette) => void }) {
  return (
    <>
      <Compteur nom="Répétitions mini" valeur={f.min} min={1} max={f.max - 1} onChange={(min) => onChange({ ...f, min })} />
      <Compteur nom="Répétitions maxi" valeur={f.max} min={f.min + 1} max={40} onChange={(max) => onChange({ ...f, max, plafond: Math.max(max, f.plafond) })} />
      <Compteur nom="Plafond avant de monter" valeur={f.plafond} min={f.max} max={50} onChange={(plafond) => onChange({ ...f, plafond })} />
    </>
  )
}

export function FeuilleExercice({ e, onFermer, onFiche }: { e: ExerciceSeance; onFermer: () => void; onFiche: () => void }) {
  const [note, setNote] = useState(e.note)
  const maj = (p: Partial<ExerciceSeance>) => agir((s) => avecExercices(s, s.exercices.map((x) => (x.uid === e.uid ? { ...x, ...p } : x))))
  const fermer = () => { if (note !== e.note) void maj({ note }); onFermer() }
  return (
    <Feuille ouvert titre="Réglages de l’exercice" onFermer={fermer} pied={<Bouton variante="principal" className="w-full" onClick={fermer}>OK</Bouton>}>
      <Compteur nom="Repos" valeur={e.reposS} affiche={e.reposS ? minutesSecondes(e.reposS) : 'Aucun'} pas={15} max={600} onChange={(reposS) => { void maj({ reposS }); void majReglageExercice(e.exerciceId, { reposS }) }} />
      <ReglagesProgression f={e.fourchette} onChange={(fourchette) => { void maj({ fourchette }); void majReglageExercice(e.exerciceId, { fourchette }) }} />
      <Interrupteur titre="Un bras ou une jambe à la fois" detail="Répétitions notées par côté, volume compté deux fois" actif={e.parCote} onChange={(parCote) => { void maj({ parCote }); void majReglageExercice(e.exerciceId, { parCote }) }} />
      <div className="mt-4"><Zone nom="Note" valeur={note} onChange={setNote} lignes={2} placeholder="Prise neutre, épaule droite sensible…" /></div>
      <div className="grid gap-2">
        <Bouton icone="info" className="bg-surface-2" onClick={() => { if (note !== e.note) void maj({ note }); onFiche() }}>Voir la fiche de la machine</Bouton>
        <Bouton variante="danger" icone="corbeille" className="bg-surface-2" onClick={() => { void agir((s) => avecExercices(s, s.exercices.filter((x) => x.uid !== e.uid))); onFermer() }}>Retirer de la séance</Bouton>
      </div>
    </Feuille>
  )
}

export function FeuilleReglages({ machine, onFermer }: { machine: Machine; onFermer: () => void }) {
  const d = useDonnees()
  const [v, setV] = useState<Record<string, string>>(d.reglage(machine.id)?.valeurs ?? {})
  const garder = () => { void majReglage(d.club.id, machine.id, { valeurs: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x.trim()]).filter(([, x]) => x)) }); onFermer() }
  return (
    <Feuille ouvert titre="Mes réglages" onFermer={onFermer} pied={<Bouton variante="principal" className="w-full" onClick={garder}>Garder</Bouton>}>
      <p className="mb-3 text-encre-2">{machine.nomFr}, {d.club.nom}</p>
      <div className="grid grid-cols-2 gap-x-3">
        {machine.reglages.map((r) => <Champ key={r} nom={r} valeur={v[r] ?? ''} onChange={(x) => setV({ ...v, [r]: x })} maxLength={8} placeholder="–" />)}
      </div>
    </Feuille>
  )
}

export function FeuilleRemplacement({ s, e, info, onFermer }: { s: Seance; e: ExerciceSeance; info: Exercice; onFermer: () => void }) {
  const d = useDonnees()
  const liste = remplacements(info, d.exercices, { machinesClub: d.machinesClub, exclus: new Set(s.exerciceIds) })
  return (
    <Feuille ouvert titre="Machine occupée" onFermer={onFermer}>
      <p className="mb-1 text-encre-2">{liste.length ? 'Mêmes muscles, autre machine. Les séries déjà faites sont gardées.' : 'Aucun équivalent dans le catalogue pour cet exercice.'}</p>
      {liste.map((x) => {
        const m = d.machine(x.machineId)!
        return <Ligne key={x.id} debut={<VignetteMachine machine={m} muscles={x.muscles} className="size-16 bg-fond" />} titre={x.nomFr} detail={`${m.nomFr}${!d.faisable(x) && d.club.machines.length ? ', pas cochée dans ton club' : ''}`} onClick={() => { void remplacer(e, x.id); onFermer() }} />
      })}
    </Feuille>
  )
}

const TAILLES: Record<string, number> = { '25': 92, '20': 88, '15': 78, '10': 66, '5': 52, '2.5': 42, '1.25': 34 }

export function FeuilleDisques({ machine, cible, onFermer }: { machine: Machine; cible: number; onFermer: () => void }) {
  const d = useDonnees()
  const vide = chargeAVide(machine, d.reglage(machine.id))
  const [saisie, setSaisie] = useState(vide === null ? '' : nombreFr(vide, 2))
  const n = Number(saisie.replace(',', '.'))
  const base = saisie !== '' && Number.isFinite(n) && n >= 0 ? n : (vide ?? 0)
  const r = calculerDisques(cible, base, d.club.disques)
  const garder = () => { if (base !== (vide ?? 0) || (vide === null && saisie !== '')) void majReglage(d.club.id, machine.id, { vide: base }); onFermer() }
  return (
    <Feuille ouvert titre="Disques à mettre" onFermer={garder} pied={<Bouton variante="principal" className="w-full" onClick={garder}>OK</Bouton>}>
      <p className="text-encre-2">Pour {nombreFr(cible, 2)} kg, de chaque côté :</p>
      <div className="my-3 flex h-28 items-center">
        <span className="h-3 w-8 bg-encre-2" />
        {r.parCote.map((x, i) => <span key={i} className="chiffres mr-1 grid w-11 place-items-center rounded-s bg-encre text-[17px] text-fond" style={{ height: TAILLES[String(x)] ?? 60 }}>{nombreFr(x, 2)}</span>)}
        <span className="h-3 flex-1 bg-encre-2" />
      </div>
      <p className="mb-4 font-semibold">{r.parCote.length ? r.parCote.map((x) => nombreFr(x, 2)).join(' + ') : 'Aucun disque'}{!r.exact && <span className="block font-normal text-alerte">Impossible au kilo près : ce montage fait {nombreFr(r.total, 2)} kg.</span>}</p>
      <Champ nom="Charge à vide (barre ou chariot), en kg" inputMode="decimal" valeur={saisie} onChange={setSaisie} placeholder="Inconnue" aide={vide === null ? 'Pas connue pour cette machine : pour l’instant, seuls les disques sont comptés.' : 'Enregistrée pour cette machine dans ton club.'} />
      <p className="text-sm text-encre-2">Disques de ton club : {d.club.disques.map((x) => nombreFr(x, 2)).join(', ')} kg. Modifiable dans Moi, Mon club.</p>
    </Feuille>
  )
}

export function FeuillePlan({ s, onFermer, onAjouter }: { s: Seance; onFermer: () => void; onAjouter: () => void }) {
  const d = useDonnees()
  const bouger = (i: number, vers: number) => void agir((x) => avecExercices(x, deplacer(x.exercices, i, vers)))
  return (
    <Feuille ouvert titre="Plan de la séance" onFermer={onFermer} pied={<Bouton icone="plus" className="w-full bg-surface-2" onClick={onAjouter}>Ajouter un exercice</Bouton>}>
      <ol>
        {s.exercices.map((e, i) => {
          const suite = s.exercices[i + 1]
          const lie = !!e.supersetId && e.supersetId === suite?.supersetId
          return (
            <li key={e.uid}>
              <div className="flex items-center">
                <button type="button" onClick={() => { void agir((x) => ({ ...x, exerciceActif: e.uid })); onFermer() }} className="min-h-14 min-w-0 flex-1 text-left">
                  <span className={`block truncate font-semibold ${e.uid === s.exerciceActif ? 'text-accent-texte' : ''}`}>{d.exercice(e.exerciceId)?.nomFr}</span>
                  <span className="block text-[15px] text-encre-2">{nbValidees(e)} sur {e.series.length} séries</span>
                </button>
                <BoutonIcone icone="haut" nom="Monter" disabled={i === 0} onClick={() => bouger(i, i - 1)} />
                <BoutonIcone icone="bas" nom="Descendre" disabled={!suite} onClick={() => bouger(i, i + 1)} />
              </div>
              {suite && (
                <button type="button" aria-pressed={lie} onClick={() => void agir((x) => avecExercices(x, basculerSuperset(x.exercices, i)))} className={`flex min-h-12 w-full items-center gap-2 text-[15px] ${lie ? 'font-semibold text-accent-texte' : 'text-encre-2'}`}>
                  <span className={`h-px flex-1 ${lie ? 'bg-accent' : 'bg-trait'}`} /><Icone nom="lien" taille={18} />{lie ? 'En supersérie' : 'Lier en supersérie'}<span className={`h-px flex-1 ${lie ? 'bg-accent' : 'bg-trait'}`} />
                </button>
              )}
            </li>
          )
        })}
      </ol>
      {!s.exercices.length && <p className="py-4 text-encre-2">Aucun exercice pour l’instant.</p>}
    </Feuille>
  )
}

export function FeuilleFin({ s, onFermer }: { s: Seance; onFermer: () => void }) {
  const nav = useNavigate()
  const [sur, setSur] = useState(false)
  const faites = s.exercices.reduce((n, e) => n + nbValidees(e), 0)
  const reste = s.exercices.reduce((n, e) => n + e.series.length, 0) - faites
  const finir = async () => { const id = await terminerSeance(); if (id) void nav(`/progres/${id}?fin=1`, { replace: true }) }
  const abandonner = async () => { await abandonnerSeance(); void nav('/', { replace: true }) }
  return (
    <Feuille ouvert titre={sur ? 'Supprimer cette séance ?' : 'Terminer la séance ?'} onFermer={onFermer}>
      {sur ? (
        <>
          <p className="mb-4">{faites ? `${faites} ${faites > 1 ? 'séries validées seront perdues' : 'série validée sera perdue'}. ` : ''}C’est définitif.</p>
          <div className="grid gap-2">
            <Bouton variante="danger" className="bg-surface-2" onClick={() => void abandonner()}>Supprimer la séance</Bouton>
            <Bouton variante="principal" onClick={() => setSur(false)}>Garder</Bouton>
          </div>
        </>
      ) : (
        <>
          <p className="mb-4">{faites ? `${faites} ${faites > 1 ? 'séries enregistrées' : 'série enregistrée'}.` : 'Aucune série validée : il n’y a rien à enregistrer.'}{faites > 0 && reste > 0 && ` ${reste} non ${reste > 1 ? 'validées seront ignorées' : 'validée sera ignorée'}.`}</p>
          <div className="grid gap-2">
            {faites > 0 && <Bouton variante="principal" className="min-h-16 text-lg" onClick={() => void finir()}>Terminer et enregistrer</Bouton>}
            <Bouton className="bg-surface-2" onClick={onFermer}>Continuer</Bouton>
            <Bouton variante="danger" onClick={() => setSur(true)}>Supprimer la séance</Bouton>
          </div>
        </>
      )}
    </Feuille>
  )
}
