import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { agir, lireProfil, useAmis, usePied, useProfil } from '../../amis/amis.ts'
import type { Personne, ProfilAmi as P } from '../../amis/types.ts'
import { Visage } from '../../amis/Visage.tsx'
import { messageErreur } from '../../compte/serveur.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { depuisPeu, parSemaineAmi, serieDeSemaines, volumeAmi } from '../../domaine/amis.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { dureeLisible } from '../../domaine/chrono.ts'
import { Bouton, BoutonIcone, EnTete, Erreur, Feuille, Ligne, PageSecondaire, Repere, Section } from '../../ui/base.tsx'
import { Colonnes } from '../../ui/Colonnes.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { VignetteMachine } from '../../ui/Vignette.tsx'
import { usePalmares } from '../records/Records.tsx'
import { BoutonLien, communs, compte, infoDe, tenter } from './morceaux.tsx'

/** Sa mascotte en pied, et sa photo dans une pastille s'il en a mis une. */
function Tenue({ p }: { p: Personne }) {
  const src = usePied(p)
  return <span className="relative block w-[132px] shrink-0"><img src={src} alt="" draggable={false} className="vivant h-[210px] w-full mask-r-from-85% object-contain object-bottom" />{p.v.startsWith('p') && <Visage p={p} className="absolute -right-3 bottom-2 size-16 outline-3 outline-fond" />}</span>
}

function Seances({ p, t }: { p: P; t: number }) {
  const d = useDonnees()
  const miens = usePalmares()?.meilleurs
  const [tout, ouvrir] = useState(false)
  const semaines = parSemaineAmi(p.jours ?? [], t), suite = serieDeSemaines(semaines)
  const meilleurs = (p.meilleurs ?? []).filter((m) => (m.nom || d.exercice(m.exerciceId)) && d.machine(m.machineId)?.sens !== 'assistance')
  if (!p.total) return <p className="mt-6 px-1 text-encre-2">{p.pseudo} n’a pas encore terminé de séance.</p>
  return (
    <>
      <Section titre="Régularité" ton="bleu" icone="calendrier" droite={suite > 1 ? `${suite} semaines d’affilée` : undefined}>
        <div data-univers="suivi"><Colonnes l={semaines.map((s) => ({ lundi: s.lundi, valeur: s.seances }))} nom="Séances par semaine" un="séance" detail={(i) => `${nombreFr(semaines[i]!.heures, 1)} h d’entraînement`} /></div>
      </Section>
      {meilleurs.length > 0 && (
        <Section titre="Ses meilleures charges" ton="or" icone="record">
          <div className="groupe">
            {meilleurs.slice(0, tout ? 60 : 5).map((m) => {
              const e = d.exercice(m.exerciceId), machine = d.machine(m.machineId), moi = miens?.find((x) => x.exerciceId === m.exerciceId)?.lourde
              return <Ligne key={m.exerciceId} vers={e ? `/exercices/${m.exerciceId}` : undefined} titre={e?.nomFr ?? m.nom} debut={machine && <VignetteMachine machine={machine} muscles={e?.muscles} className="-ml-1.5 h-14 w-16" />} detail={moi?.charge ? `Toi : ${moi.charge.etiquette} kg × ${moi.reps}` : e ? 'Toi : jamais fait' : 'Exercice perso'} droite={<span className="tab shrink-0 text-right leading-tight"><b className="chiffres text-[22px] text-or">{m.charge}</b><span className="block text-[15px] text-encre-2">kg × {m.reps}</span></span>} />
            })}
          </div>
          {meilleurs.length > 5 && !tout && <Bouton variante="discret" className="mt-1 w-full" onClick={() => ouvrir(true)}>Voir les {meilleurs.length} exercices</Bouton>}
        </Section>
      )}
      <Section titre="Ses séances" ton="orange" icone="seance" droite={compte(p.total, 'séance')}>
        <div className="groupe">{p.seances?.map((s) => { const v = volumeAmi(s, infoDe(d)); return <Ligne key={s.id} vers={`/amis/${p.id}/${encodeURIComponent(s.id)}`} debut={<Repere icone="seance" ton="orange" />} titre={s.nom || 'Séance'} detail={[depuisPeu(s.fin ?? s.debut, t), s.fin && dureeLisible(s.fin - s.debut), v > 0 && `${Math.round(v).toLocaleString('fr-FR')} kg`].filter(Boolean).join(', ')} /> })}</div>
      </Section>
    </>
  )
}

export default function ProfilAmi() {
  const { id = '' } = useParams()
  const nav = useNavigate(), t = useMaintenant(true, 60_000)
  const garde = useProfil(id)
  const { e } = useAmis()
  const [erreur, setErreur] = useState<{ code?: string } | null>(null)
  const [feuille, ouvrir] = useState<'options' | 'retirer' | 'bloquer' | null>(null)
  // Relu quand le lien change : une demande acceptée ouvre ses séances.
  const lien = !e ? '' : e.amis.some((a) => a.id === id) ? 'amis' : e.envoyees.some((a) => a.id === id) ? 'envoyee' : e.recues.some((a) => a.id === id) ? 'recue' : ''
  useEffect(() => { let la = true; lireProfil(id).then(() => { if (la) setErreur(null) }, (x: { code?: string }) => { if (la) setErreur(x) }); return () => { la = false } }, [id, lien])
  if (garde === undefined) return null
  const perdu = erreur && erreur.code !== 'reseau' && erreur.code !== 'serveur'
  const p = perdu ? null : garde ?? e?.amis.find((a) => a.id === id) ?? e?.recues.find((a) => a.id === id) ?? e?.suggestions.find((a) => a.id === id)
  if (!p) return <PageSecondaire><EnTete titre={erreur ? 'Profil indisponible' : ''} retour="/amis" />{erreur ? <Erreur>{messageErreur(erreur)}</Erreur> : <p role="status" className="px-1 text-encre-2">Je charge le profil…</p>}</PageSecondaire>
  const plein = garde ?? null, etat = plein?.lien === 'moi' ? 'moi' : lien
  const partir = async (dit: string, quoi: string, donnees: Record<string, unknown>) => { ouvrir(null); if (await tenter(() => agir(quoi, donnees), dit)) void nav('/amis', { replace: true }) }
  return (
    <PageSecondaire>
      <EnTete titre="" retour="/amis" action={etat !== 'moi' && <BoutonIcone icone="points" nom="Options" onClick={() => ouvrir('options')} />} />
      <div className="-mt-3 flex items-end gap-4">
        <Tenue p={p} />
        <div className="mb-3 min-w-0 flex-1">
          <h1 className="grand-titre wrap-break-word">{p.pseudo}</h1>
          <p className="mt-1.5 leading-snug text-encre-2">{[etat === 'amis' ? (plein?.depuis && t - plein.depuis > 86_400_000 ? `Amis depuis ${depuisPeu(plein.depuis, t).replace('il y a ', '')}` : 'Amis') : etat === 'moi' ? 'Ce que voient tes amis' : 'Sur Rato Track', plein && communs(plein.communs)].filter(Boolean).join(', ')}</p>
          <BoutonLien p={p} lien={etat} className="mt-3 w-full" />
        </div>
      </div>
      {erreur && <p role="status" className="mt-3 px-1 text-[15px] text-encre-2">Pas de réponse du serveur : voici ce que j’avais gardé.</p>}
      {etat !== 'amis' && etat !== 'moi'
        ? <p className="carte mt-4">{etat === 'envoyee' ? `Quand ${p.pseudo} aura accepté, tu verras ici ses séances et ses records.` : `Ajoute ${p.pseudo} pour voir ses séances et ses records.`}</p>
        : plein?.partage === false ? <p className="carte mt-4">{p.pseudo} garde ses séances pour soi en ce moment.</p>
          : plein?.seances ? <Seances p={plein} t={t} /> : null}

      <Feuille ouvert={feuille === 'options'} titre={p.pseudo} onFermer={() => ouvrir(null)}>
        <div className="grid gap-2">
          {etat === 'amis' && <Bouton icone="moins" onClick={() => ouvrir('retirer')}>Retirer de mes amis</Bouton>}
          <Bouton icone="alerte" onClick={() => { ouvrir(null); void tenter(() => agir('signaler', { qui: p.id }), 'Signalé. La personne qui gère l’appli va regarder.') }}>Signaler son nom ou sa photo</Bouton>
          <Bouton variante="danger" icone="cadenas" onClick={() => ouvrir('bloquer')}>Bloquer</Bouton>
        </div>
      </Feuille>
      <Feuille ouvert={feuille === 'retirer'} titre={`Retirer ${p.pseudo} ?`} onFermer={() => ouvrir(null)} pied={<Bouton variante="danger" className="w-full" onClick={() => void partir(`${p.pseudo} n’est plus dans tes amis`, 'retirer', { qui: p.id })}>Retirer de mes amis</Bouton>}>
        <p>Vous ne verrez plus vos séances. Aucun message ne lui est envoyé, et tu pourras lui redemander plus tard.</p>
      </Feuille>
      <Feuille ouvert={feuille === 'bloquer'} titre={`Bloquer ${p.pseudo} ?`} onFermer={() => ouvrir(null)} pied={<Bouton variante="danger" className="w-full" onClick={() => void partir(`Tu as bloqué ${p.pseudo}`, 'bloquer', { qui: p.id, oui: true })}>Bloquer</Bouton>}>
        <p>Vous ne vous verrez plus du tout, et les bravos et commentaires échangés sont effacés. Aucun message ne lui est envoyé. Tu peux débloquer dans les réglages des amis.</p>
      </Feuille>
      {etat === 'moi' && <p className="mt-5 px-1 text-[15px]"><Link to="/amis/reglages" className="font-semibold text-accent-texte underline underline-offset-4">Changer ce que voient tes amis</Link></p>}
    </PageSecondaire>
  )
}
