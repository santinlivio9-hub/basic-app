import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { chargeAVide, chargesAVerifier } from '../../catalogue/charges.ts'
import { effortsDe, type Efforts, NIVEAUX, nommer } from '../../catalogue/chefs.ts'
import { effortsMachine } from '../../catalogue/efforts.ts'
import { MUSCLES } from '../../catalogue/muscles.ts'
import { NOMS_TYPES, NOMS_ZONES, referencesDe } from '../../catalogue/types.ts'
import { ajouterExercices, basculerMachine, seanceEnCours } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { nombreFr } from '../../domaine/crans.ts'
import { Apercu3D } from '../../ui/Apercu3D.tsx'
import { AVerifier, Bouton, BoutonIcone, EnTete, Feuille, Interrupteur, Ligne, PageSecondaire, Section, Repere } from '../../ui/base.tsx'
import { CarteCorps, COULEURS } from '../../ui/CarteCorps.tsx'
import { Icone } from '../../ui/icones.tsx'
import { usePhoto } from '../../ui/Vignette.tsx'
import { FeuilleReglages } from '../seance/Feuilles.tsx'

const liste = (m: (keyof typeof MUSCLES)[]) => m.map((x) => MUSCLES[x]).join(', ')

/** Écorché face et dos, avec la légende écrite : la couleur n'est jamais seule à parler. */
export function CarteMuscles({ efforts }: { efforts: Efforts }) {
  return (
    <section aria-label="Muscles travaillés" className="carte mt-3">
      <CarteCorps efforts={efforts} className="mx-auto w-full max-w-[380px]" />
      <dl className="mt-4 grid gap-3.5">
        {([3, 2, 1] as const).map((n) => {
          const noms = nommer(efforts, n)
          return noms.length > 0 && (
            <div key={n} className="flex gap-3">
              <span aria-hidden="true" className="mt-1 flex h-4 shrink-0 items-end gap-[3px]">{[1, 2, 3].map((i) => <span key={i} className="w-[5px] rounded-full" style={{ height: 4 + i * 4, background: i <= n ? COULEURS[n] : 'var(--surface-3)' }} />)}</span>
              <div><dt className="text-[15px] text-encre-2">{NIVEAUX[n]}</dt><dd className={`leading-snug ${n === 3 ? 'font-semibold' : ''}`}>{noms.join(', ')}</dd></div>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

/** Consignes et erreurs, pour une machine ou pour un exercice. */
export function Conseils({ consignes, erreurs }: { consignes: string[]; erreurs: string[] }) {
  return (
    <>
      {consignes.length > 0 && <Section titre="Bien faire"><ol className="carte grid gap-3">{consignes.map((c, i) => <li key={c} className="flex gap-3"><span className="chiffres w-4 shrink-0 text-xl leading-6 text-accent-texte">{i + 1}</span><span>{c}</span></li>)}</ol></Section>}
      {erreurs.length > 0 && <Section titre="À éviter"><ul className="carte grid gap-3">{erreurs.map((c) => <li key={c} className="flex gap-3"><Icone nom="croix" taille={20} strokeWidth={2.6} className="mt-0.5 shrink-0 text-alerte" />{c}</li>)}</ul></Section>}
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
      <h1 className="grand-titre mt-1">{m.nomFr}</h1>
      <p className="mt-1.5 text-encre-2">{[m.nomEn, NOMS_ZONES[m.zone], m.reference && `${m.marque} ${m.reference}`].filter(Boolean).join(', ')}</p>

      {!m.perso && m.modele3d && <div className="mt-4"><Apercu3D key={m.id} machine={m} /></div>}
      {photo && <img src={photo} alt={`Photo de ${m.nomFr}`} className="mt-4 max-h-96 w-full rounded-l object-cover" />}
      <CarteMuscles efforts={m.perso ? effortsDe(m.muscles) : effortsMachine(m.id)} />

      <div className="groupe mt-3">
        <Interrupteur debut={<Repere icone="epingle" ton="orange" />} titre="Dans mon club" detail={m.perso ? d.club.nom : m.statut === 'confirme' ? 'Citée par Basic-Fit, à confirmer sur place' : 'Présence en club à vérifier'} actif={d.machinesClub.has(m.id)} onChange={() => void basculerMachine(d.club.id, m.id)} />
        {m.reglages.length > 0 && (
          <Ligne onClick={() => ouvrir('reglages')} debut={<Repere icone="reglage" ton="bleu" />} titre="Mes réglages" detail={m.reglages.some((x) => r?.valeurs[x]) ? undefined : m.reglages.join(', ')} droite={
            <span className="flex items-baseline gap-3">{m.reglages.filter((x) => r?.valeurs[x]).map((x) => <span key={x} className="flex items-baseline gap-1 text-[15px] text-encre-2">{x}<b className="chiffres text-2xl text-encre">{r!.valeurs[x]}</b></span>)}<Icone nom="suivant" taille={18} strokeWidth={2.4} className="self-center text-encre-2" /></span>
          } />
        )}
        {crans.length > 0 && m.charges.mode !== 'corps' && <Ligne vers={`/machines/${m.id}/charges`} debut={<Repere icone="disque" ton="or" />} titre="Charges" detail={<>{resumeCharges}{chargesAVerifier(m, r) && <AVerifier className="mt-0.5">À vérifier sur la machine</AVerifier>}</>} />}
      </div>

      <Conseils consignes={m.consignes} erreurs={m.erreurs} />

      {exos.length > 0 && (
        <Section titre={exos.length > 1 ? 'Exercices' : 'Exercice'}>
          <div className="groupe">
            {exos.map((e) => (
              <div key={e.id} className="flex items-center">
                <div className="min-w-0 flex-1"><Ligne vers={`/exercices/${e.id}`} titre={e.nomFr} detail={liste(e.muscles.principaux)} droite={encours ? null : undefined} /></div>
                {encours && <Bouton icone="plus" className="mr-3 bg-surface-2 px-4!" aria-label={`Ajouter ${e.nomFr} à la séance`} onClick={async () => { await ajouterExercices([e.id]); void nav('/seance') }}>Séance</Bouton>}
              </div>
            ))}
          </div>
        </Section>
      )}
      <p className="mt-6 px-1 text-[15px] text-encre-2">{NOMS_TYPES[m.type]}.{!m.perso && referencesDe(m).length > 0 && <> Références Matrix de ce type : {referencesDe(m).map((r, i) => <span key={r}>{i > 0 && ', '}<span className="whitespace-nowrap">{r}</span></span>)}. Celle de ton club est sur la plaque de la machine.</>}</p>

      {feuille === 'reglages' && <FeuilleReglages machine={m} onFermer={() => ouvrir(null)} />}
      {feuille === 'supprimer' && (
        <Feuille ouvert titre="Supprimer cette machine ?" onFermer={() => ouvrir(null)}>
          <p className="mb-5 px-1">Les séances déjà faites avec elle sont gardées.</p>
          <div className="grid gap-2"><Bouton variante="danger" onClick={() => void supprimer()}>Supprimer</Bouton><Bouton variante="principal" onClick={() => ouvrir(null)}>Garder</Bouton></div>
        </Feuille>
      )}
    </PageSecondaire>
  )
}
