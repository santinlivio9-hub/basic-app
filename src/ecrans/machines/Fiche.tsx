import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { chargeAVide, chargesAVerifier } from '../../catalogue/charges.ts'
import { MUSCLES } from '../../catalogue/muscles.ts'
import { NOMS_TYPES, NOMS_ZONES, referencesDe } from '../../catalogue/types.ts'
import { ajouterExercices, basculerMachine, seanceEnCours } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { nombreFr } from '../../domaine/crans.ts'
import { Apercu3D } from '../../ui/Apercu3D.tsx'
import { Bouton, BoutonIcone, EnTete, Feuille, Interrupteur, Ligne, PageSecondaire } from '../../ui/base.tsx'
import { CarteCorps, teintesDe } from '../../ui/CarteCorps.tsx'
import { Icone } from '../../ui/icones.tsx'
import { usePhoto } from '../../ui/Vignette.tsx'
import { FeuilleReglages } from '../seance/Feuilles.tsx'

const liste = (m: (keyof typeof MUSCLES)[]) => m.map((x) => MUSCLES[x]).join(', ')

export function Legende({ principaux, secondaires }: { principaux: (keyof typeof MUSCLES)[]; secondaires: (keyof typeof MUSCLES)[] }) {
  return (
    <dl className="grid gap-3 self-center">
      <div><dt className="flex items-center gap-2 text-sm text-encre-2"><span className="size-3.5 rounded-s bg-[var(--muscle-1)]" />Principaux</dt><dd className="font-semibold">{liste(principaux)}</dd></div>
      {secondaires.length > 0 && <div><dt className="flex items-center gap-2 text-sm text-encre-2"><span className="size-3.5 rounded-s bg-[var(--muscle-2)]" />Secondaires</dt><dd>{liste(secondaires)}</dd></div>}
    </dl>
  )
}

/** Consignes et erreurs, pour une machine ou pour un exercice. */
export function Conseils({ consignes, erreurs }: { consignes: string[]; erreurs: string[] }) {
  return (
    <>
      {consignes.length > 0 && <section className="mt-6"><h2 className="mb-2 text-xl">Bien faire</h2><ol className="grid gap-2">{consignes.map((c, i) => <li key={c} className="flex gap-3"><span className="chiffres w-4 shrink-0 text-xl leading-6 text-accent-texte">{i + 1}</span><span>{c}</span></li>)}</ol></section>}
      {erreurs.length > 0 && <section className="mt-6"><h2 className="mb-2 text-xl">À éviter</h2><ul className="grid gap-2">{erreurs.map((c) => <li key={c} className="flex gap-2.5"><Icone nom="croix" taille={20} className="mt-0.5 shrink-0 text-alerte" />{c}</li>)}</ul></section>}
    </>
  )
}

export default function Fiche() {
  const { id = '' } = useParams()
  const d = useDonnees()
  const nav = useNavigate()
  const [feuille, ouvrir] = useState<'reglages' | 'supprimer' | null>(null)
  const encours = useLiveQuery(async () => (await seanceEnCours()) ?? null)
  const m = d.machine(id)
  const photo = usePhoto(m && 'photo' in m ? m.photo : undefined)
  if (!m) return <Navigate to="/machines" replace />
  const r = d.reglage(m.id)
  const crans = d.crans(m.id)
  const exos = d.exercices.filter((e) => e.machineId === m.id || e.avec.includes(m.id))
  const vide = chargeAVide(m, r)
  const resumeCharges =
    m.charges.mode === 'disques'
      ? `${vide === null ? 'Charge à vide inconnue' : `${nombreFr(vide, 2)} kg à vide`}, puis de ${nombreFr(r?.pas ?? m.charges.pas, 2)} en ${nombreFr(r?.pas ?? m.charges.pas, 2)} kg`
      : `${crans[0]?.etiquette} à ${crans.at(-1)?.etiquette} kg, ${crans.length} crans${r?.appoint ? `, appoint de ${nombreFr(r.appoint.exact)} kg` : ''}`

  const supprimer = async () => {
    await db.transaction('rw', db.machinesPerso, db.exercicesPerso, db.clubs, db.seances, async () => {
      await db.machinesPerso.delete(m.id)
      await db.clubs.toCollection().modify((c) => { c.machines = c.machines.filter((x) => x !== m.id) })
      // Un exercice déjà fait garde son nom dans l'historique.
      for (const e of exos.filter((x) => x.perso)) if (!(await db.seances.where('exerciceIds').equals(e.id).count())) await db.exercicesPerso.delete(e.id)
    })
    void nav('/machines', { replace: true })
  }

  return (
    <PageSecondaire>
      <EnTete titre="" retour="/machines" action={m.perso && <><BoutonIcone icone="crayon" nom="Modifier la machine" onClick={() => void nav(`/machines/${m.id}/modifier`)} /><BoutonIcone icone="corbeille" nom="Supprimer la machine" onClick={() => ouvrir('supprimer')} /></>} />
      <h1 className="text-[32px]">{m.nomFr}</h1>
      <p className="mt-1 text-encre-2">{[m.nomEn, NOMS_ZONES[m.zone], m.reference && `${m.marque} ${m.reference}`].filter(Boolean).join(', ')}</p>
      {!m.perso && <p className="mt-1 flex items-center gap-1.5 text-[15px] text-encre-2"><Icone nom={m.statut === 'confirme' ? 'valide' : 'info'} taille={18} />{m.statut === 'confirme' ? 'Citée par Basic-Fit, à confirmer dans ton club' : 'Présence en club à vérifier'}</p>}

      {!m.perso && m.modele3d && <div className="mt-4"><Apercu3D key={m.id} machine={m} /></div>}
      {photo && <img src={photo} alt={`Photo de ${m.nomFr}`} className="mt-4 max-h-80 w-full rounded-m object-cover" />}

      <div className="mt-4 border-t border-trait">
        <Interrupteur titre="Dans mon club" detail={d.club.nom} actif={d.machinesClub.has(m.id)} onChange={() => void basculerMachine(d.club.id, m.id)} />
        {m.reglages.length > 0 && (
          <Ligne onClick={() => ouvrir('reglages')} titre="Mes réglages" detail={m.reglages.some((x) => r?.valeurs[x]) ? undefined : m.reglages.join(', ')} droite={
            <span className="flex items-baseline gap-3">{m.reglages.filter((x) => r?.valeurs[x]).map((x) => <span key={x} className="flex items-baseline gap-1 text-sm text-encre-2">{x}<b className="chiffres text-2xl text-encre">{r!.valeurs[x]}</b></span>)}<Icone nom="suivant" taille={20} className="self-center text-encre-2" /></span>
          } />
        )}
        {crans.length > 0 && m.charges.mode !== 'corps' && <Ligne vers={`/machines/${m.id}/charges`} titre="Charges" detail={<>{resumeCharges}{chargesAVerifier(m, r) && <span className="block text-alerte">À vérifier sur la machine</span>}</>} />}
      </div>

      <section className="mt-6 grid grid-cols-[1fr_1.1fr] gap-4">
        <CarteCorps teintes={teintesDe(m.muscles)} className="w-full" />
        <Legende {...m.muscles} />
      </section>

      <Conseils consignes={m.consignes} erreurs={m.erreurs} />

      {exos.length > 0 && (
        <section className="mt-6">
          <h2 className="border-b border-trait pb-1.5 text-xl">{exos.length > 1 ? 'Exercices' : 'Exercice'}</h2>
          {exos.map((e) => (
            <div key={e.id} className="flex items-center border-b border-trait">
              <div className="min-w-0 flex-1 [&>a]:border-0"><Ligne vers={`/exercices/${e.id}`} titre={e.nomFr} detail={liste(e.muscles.principaux)} droite={encours ? null : undefined} /></div>
              {encours && <Bouton variante="discret" icone="plus" className="px-3 text-accent-texte" aria-label={`Ajouter ${e.nomFr} à la séance`} onClick={async () => { await ajouterExercices([e.id]); void nav('/seance') }}>Séance</Bouton>}
            </div>
          ))}
        </section>
      )}
      <p className="mt-4 text-sm text-encre-2">{NOMS_TYPES[m.type]}</p>
      {!m.perso && referencesDe(m).length > 0 && <p className="mt-1 text-sm text-encre-2">Références Matrix de ce type : {referencesDe(m).map((r, i) => <span key={r}>{i > 0 && ', '}<span className="whitespace-nowrap">{r}</span></span>)}. Celle de ton club est sur la plaque de la machine.</p>}

      {feuille === 'reglages' && <FeuilleReglages machine={m} onFermer={() => ouvrir(null)} />}
      {feuille === 'supprimer' && (
        <Feuille ouvert titre="Supprimer cette machine ?" onFermer={() => ouvrir(null)}>
          <p className="mb-4">Les séances déjà faites avec elle sont gardées.</p>
          <div className="grid gap-2"><Bouton variante="danger" className="bg-surface-2" onClick={() => void supprimer()}>Supprimer</Bouton><Bouton variante="principal" onClick={() => ouvrir(null)}>Garder</Bouton></div>
        </Feuille>
      )}
    </PageSecondaire>
  )
}
