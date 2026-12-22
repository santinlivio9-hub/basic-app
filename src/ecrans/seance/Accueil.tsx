import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { demarrerRoutine, demarrerSeance, seanceEnCours } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import type { Routine } from '../../db/types.ts'
import { dureeLisible } from '../../domaine/chrono.ts'
import { ilYA } from '../../domaine/dates.ts'
import { prochaineRoutine } from '../../domaine/routines.ts'
import { nbValidees } from '../../domaine/seance.ts'
import { Bouton, BoutonIcone, Ligne } from '../../ui/base.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { Logo } from '../../ui/Logo.tsx'

export function Accueil() {
  const d = useDonnees()
  const nav = useNavigate()
  const [lance, setLance] = useState(false)
  const t = useMaintenant(true, 60_000)
  const x = useLiveQuery(async () => {
    const [routines, dossiers, encours, faites] = await Promise.all([db.routines.orderBy('ordre').toArray(), db.dossiers.orderBy('ordre').toArray(), seanceEnCours(), db.seances.where('etat').equals('terminee').toArray()])
    return { routines, dossiers, encours, faites: faites.map(({ routineId, debut }) => ({ routineId, debut })) }
  })
  const prochaine = useMemo(() => (x ? prochaineRoutine(x.routines, x.faites) : null), [x])
  if (!x) return null

  const partir = async (f: () => Promise<string>) => {
    if (lance) return
    setLance(true)
    void navigator.storage?.persist?.()
    await f()
    void nav('/seance')
  }
  const derniere = (r: Routine) => {
    const debut = Math.max(0, ...x.faites.filter((s) => s.routineId === r.id).map((s) => s.debut))
    return debut ? ilYA(debut, t) : 'jamais faite'
  }
  const nom = (id: string) => d.exercice(id)?.nomFr ?? 'Exercice supprimé'
  const rappel = x.faites.length >= 5 && (!d.prefs.derniereSauvegarde || t - d.prefs.derniereSauvegarde > 30 * 86_400_000)

  return (
    <div className="flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-96px)] flex-col">
      <header className="-mt-1 mb-4 flex min-h-12 items-center justify-between">
        <h1 className="flex items-center gap-1.5 text-xl tracking-wide"><Logo taille={34} />FONTE<span className="sr-only"> : Séance</span></h1>
        {x.routines.length > 0 && <BoutonIcone icone="reglage" nom="Organiser les routines" className="-mr-3" onClick={() => void nav('/routines')} />}
      </header>

      {x.encours ? (
        <section className="mb-6">
          <h2 className="text-[34px] leading-none">{x.encours.nom}</h2>
          <p className="mt-2 mb-4 text-encre-2">Séance en cours depuis {dureeLisible(t - x.encours.debut)}, {x.encours.exercices.reduce((n, e) => n + nbValidees(e), 0)} séries faites</p>
          <Bouton variante="principal" className="min-h-[72px] w-full text-xl" onClick={() => void nav('/seance')}>Reprendre la séance</Bouton>
        </section>
      ) : prochaine ? (
        <section className="mb-6">
          <p className="text-encre-2">Prochaine séance, {derniere(prochaine)}</p>
          <h2 className="mt-1 text-[40px] leading-none">{prochaine.nom}</h2>
          <ol className="mt-4 mb-5">
            {prochaine.exercices.slice(0, 6).map((e) => (
              <li key={e.uid} className="flex items-baseline gap-3 py-1">
                <span className="chiffres w-7 text-xl text-accent-texte">{e.series.filter((s) => s !== 'echauffement').length}×</span>
                <span className="min-w-0 truncate">{nom(e.exerciceId)}</span>
              </li>
            ))}
            {prochaine.exercices.length > 6 && <li className="pl-10 text-encre-2">et {prochaine.exercices.length - 6} de plus</li>}
          </ol>
          <div className="flex gap-2">
            <Bouton variante="principal" className="min-h-[72px] flex-1 text-xl" disabled={!prochaine.exercices.length} onClick={() => void partir(() => demarrerRoutine(prochaine))}>Démarrer</Bouton>
            <Link to={`/routines/${prochaine.id}`} aria-label={`Modifier ${prochaine.nom}`} className="grid w-[72px] place-items-center rounded-m bg-surface active:bg-surface-2"><Icone nom="crayon" /></Link>
          </div>
        </section>
      ) : (
        <section className="mt-auto mb-6">
          <h2 className="text-[34px] leading-none">Par quoi on commence ?</h2>
          <p className="mt-3 mb-5 max-w-[36ch] text-encre-2">Prends un programme tout prêt, adapté aux machines de ton club, ou lance une séance et ajoute les machines au fur et à mesure.</p>
          <Bouton variante="principal" className="min-h-[72px] w-full text-xl" onClick={() => void nav('/modeles')}>Choisir un programme</Bouton>
        </section>
      )}

      {rappel && <Link to="/moi/donnees" className="mb-4 flex min-h-12 items-center gap-2 border-y border-trait py-2 text-[15px]"><Icone nom="info" taille={20} className="shrink-0 text-accent-texte" />{d.prefs.derniereSauvegarde ? `Dernière sauvegarde ${ilYA(d.prefs.derniereSauvegarde, t)}.` : 'Tes séances n’ont pas encore de sauvegarde.'} Sauvegarder</Link>}

      {[...x.dossiers, null].map((dos) => {
        const l = x.routines.filter((r) => r.dossierId === (dos?.id ?? null) && (x.encours || r.id !== prochaine?.id))
        if (!l.length) return null
        return (
          <section key={dos?.id ?? 'libres'} className="mb-5">
            <h2 className="border-b border-trait pb-1.5 text-[15px] text-encre-2">{dos?.nom ?? (x.dossiers.length ? 'Sans dossier' : 'Autres routines')}</h2>
            {l.map((r) => (
              <div key={r.id} className="flex items-center border-b border-trait">
                <Link to={`/routines/${r.id}`} className="min-h-16 min-w-0 flex-1 py-2.5 active:bg-surface">
                  <span className="block truncate font-semibold">{r.nom}</span>
                  <span className="block text-[15px] text-encre-2">{r.exercices.length} {r.exercices.length > 1 ? 'exercices' : 'exercice'}, {derniere(r)}</span>
                </Link>
                {!x.encours && r.exercices.length > 0 && <Bouton variante="discret" className="text-accent-texte" aria-label={`Démarrer ${r.nom}`} onClick={() => void partir(() => demarrerRoutine(r))}>Démarrer</Bouton>}
              </div>
            ))}
          </section>
        )
      })}

      <section className="border-t border-trait">
        {!x.encours && <Ligne onClick={() => void partir(() => demarrerSeance('Séance libre', []))} debut={<Icone nom="seance" className="text-encre-2" />} titre="Séance vide" detail="J’ajoute les machines au fur et à mesure" />}
        <Ligne vers="/routines/nouvelle" debut={<Icone nom="plus" className="text-encre-2" />} titre="Nouvelle routine" />
        {(prochaine || x.encours) && <Ligne vers="/modeles" debut={<Icone nom="liste" className="text-encre-2" />} titre="Programmes tout prêts" />}
        <Ligne vers="/partage" debut={<Icone nom="lien" className="text-encre-2" />} titre="Ajouter la routine d’un ami" />
      </section>
    </div>
  )
}
