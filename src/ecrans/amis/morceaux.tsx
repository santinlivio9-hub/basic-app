import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { agir, direBravo } from '../../amis/amis.ts'
import type { DansLeFil, Lien, Personne, RecordAmi, SeanceAmie } from '../../amis/types.ts'
import { Visage } from '../../amis/Visage.tsx'
import { messageErreur } from '../../compte/serveur.ts'
import { useDonnees, type Donnees } from '../../db/donnees.tsx'
import { depuisPeu, seriesAmi, volumeAmi } from '../../domaine/amis.ts'
import { dureeLisible } from '../../domaine/chrono.ts'
import { annoncer } from '../../ui/Annonces.tsx'
import { Bouton } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { jouer } from '../../ui/son.ts'
import { VignetteMachine } from '../../ui/Vignette.tsx'

export const compte = (n: number, un: string, plusieurs = `${un}s`) => `${n} ${n > 1 ? plusieurs : un}`

export const infoDe = (d: Donnees) => (e: string, m: string) => ({ facteur: d.exercice(e)?.facteurVolume ?? 1, parCote: d.exercice(e)?.parCote ?? false, sens: d.machine(m)?.sens ?? 'charge' })
/** Sur une machine d'assistance, plus lourd veut dire plus facile : ce n'est pas un record. */
export const vraisRecords = <T extends RecordAmi>(d: Donnees, l: readonly T[]): T[] => l.filter((r) => d.exercice(r.exerciceId) && d.machine(r.machineId)?.sens !== 'assistance')
export const communs = (n: number) => (n ? compte(n, 'ami en commun', 'amis en commun') : '')

/** Fait un geste et dit s'il a échoué. */
export async function tenter(f: () => Promise<unknown>, dit = ''): Promise<boolean> {
  try { await f(); if (dit) annoncer(dit); return true } catch (e) { annoncer(messageErreur(e)); return false }
}

/** Ajouter, accepter, ou l'état de la demande. */
export function BoutonLien({ p, lien, className = '' }: { p: Personne; lien: Lien; className?: string }) {
  const [occupe, occuper] = useState(false)
  if (lien === 'moi' || lien === 'amis') return null
  if (lien === 'envoyee') return <span className={`inline-flex min-h-12 items-center justify-center gap-1.5 px-2 text-[15px] font-semibold text-encre-2 ${className}`}><Icone nom="horloge" taille={18} />Demande envoyée</span>
  return (
    <Bouton variante="principal" icone={lien === 'recue' ? 'valide' : 'plus'} className={className} disabled={occupe} aria-label={`${lien === 'recue' ? 'Accepter' : 'Ajouter'} ${p.pseudo}`} onClick={async () => {
      occuper(true)
      await tenter(async () => { const r = await agir<{ lien: Lien }>('demander', { qui: p.id }); annoncer(r.lien === 'amis' ? `${p.pseudo} et toi êtes amis` : `Demande envoyée à ${p.pseudo}`) })
      occuper(false)
    }}>{lien === 'recue' ? 'Accepter' : 'Ajouter'}</Bouton>
  )
}

export function BoutonBravo({ s, nom, onFait }: { s: Pick<DansLeFil, 'id' | 'qui' | 'moi' | 'bravos'>; nom: string; onFait?: () => Promise<void> }) {
  // Le bouton répond tout de suite ; en cas de refus du serveur, il revient en arrière.
  const [voulu, vouloir] = useState<boolean | null>(null)
  const oui = voulu ?? s.moi, n = s.bravos + (oui === s.moi ? 0 : oui ? 1 : -1)
  return (
    <button type="button" data-son="autre" aria-pressed={oui} aria-label={`Bravo à ${nom}${n ? `, ${n} en tout` : ''}`} onClick={async () => { if (voulu !== null) return; if (!oui) jouer('valide'); vouloir(!oui); await tenter(async () => { await direBravo(s.qui, s.id, !oui); await onFait?.() }); vouloir(null) }} className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 font-semibold ${oui ? 'plein' : 'touche'}`}>
      <Icone nom="pouce" taille={21} fill={oui ? 'currentColor' : 'none'} />Bravo{n > 0 && <span className="tab">{n}</span>}
    </button>
  )
}

export function Chiffres({ s }: { s: SeanceAmie }) {
  const d = useDonnees(), v = volumeAmi(s, infoDe(d))
  return (
    <dl className="flex gap-6">
      {[s.fin ? { n: 'Durée', v: dureeLisible(s.fin - s.debut) } : null, v > 0 ? { n: 'Volume', v: `${Math.round(v).toLocaleString('fr-FR')} kg` } : null, { n: 'Séries', v: String(seriesAmi(s)) }].map((x) => x && <div key={x.n}><dt className="text-[13px] text-encre-2">{x.n}</dt><dd className="chiffres text-[21px] leading-tight whitespace-nowrap">{x.v}</dd></div>)}
    </dl>
  )
}

/** Une séance dans le fil : qui, quoi, les premiers exercices, les records, puis bravo et commentaires. */
export function CarteSeance({ s, qui, records, t }: { s: DansLeFil; qui: Personne; records: readonly RecordAmi[]; t: number }) {
  const d = useDonnees(), nav = useNavigate()
  const vers = `/amis/${s.qui}/${encodeURIComponent(s.id)}`, r = vraisRecords(d, records), reste = s.exercices.length - 3
  return (
    <article className="carte p-4!" aria-label={`${s.nom}, ${qui.pseudo}`}>
      <Link to={`/amis/${s.qui}`} className="-m-1 mb-2 flex min-h-12 items-center gap-3 rounded-m p-1 active:bg-surface-2"><Visage p={qui} /><span className="min-w-0"><span className="block truncate leading-tight font-bold">{qui.pseudo}</span><span className="block text-[15px] text-encre-2">{depuisPeu(s.fin ?? s.debut, t)}</span></span></Link>
      <Link to={vers} className="block rounded-m active:brightness-110">
        <h3 className="mb-2 text-[22px] wrap-break-word">{s.nom || 'Séance'}</h3>
        <Chiffres s={s} />
        <ul className="mt-3 grid gap-1.5">
          {s.exercices.slice(0, 3).map((e, i) => { const x = d.exercice(e.exerciceId), m = d.machine(e.machineId); return (
            <li key={i} className="flex items-center gap-3">{m ? <VignetteMachine machine={m} muscles={x?.muscles} className="h-11 w-[54px]" /> : <span className="grid h-11 w-[54px] shrink-0 place-items-center rounded-m bg-surface-2 text-orange"><Icone nom="haltere" taille={22} /></span>}<span className="min-w-0 text-[15px] leading-snug">{compte(e.series.filter((y) => y.type !== 'echauffement').length, 'série')}, {x?.nomFr ?? e.nom ?? 'exercice perso'}</span></li>
          ) })}
        </ul>
        {reste > 0 && <p className="mt-1.5 text-[15px] text-encre-2">et {compte(reste, 'autre exercice', 'autres exercices')}</p>}
        {r.length > 0 && <p className="mt-3 flex items-start gap-1.5 text-[15px] leading-snug font-semibold text-or"><Icone nom="record" taille={19} fill="currentColor" className="mt-px" /><span>{r.length > 1 ? `${r.length} records, dont ` : 'Record : '}{d.exercice(r[0]!.exerciceId)!.nomFr} à {r[0]!.charge} kg × {r[0]!.reps}</span></p>}
      </Link>
      <div className="mt-3.5 flex gap-2.5">
        <BoutonBravo s={s} nom={qui.pseudo} />
        <button type="button" aria-label={`Commenter${s.commentaires ? `, ${compte(s.commentaires, 'commentaire')}` : ''}`} onClick={() => void nav(`${vers}?ecrire=1`)} className="touche flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 font-semibold"><Icone nom="bulle" taille={21} />{s.commentaires ? compte(s.commentaires, 'mot') : 'Commenter'}</button>
      </div>
    </article>
  )
}

/** Quelqu'un dans une liste. */
export function LignePersonne({ p, detail, droite, vers = `/amis/${p.id}` }: { p: Personne; detail?: ReactNode; droite?: ReactNode; vers?: string }) {
  return (
    <div className="flex items-center gap-2 pr-3">
      <Link to={vers} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2 pl-4 active:brightness-110">
        <Visage p={p} />
        <span className="min-w-0 flex-1"><span className="block truncate leading-snug font-semibold">{p.pseudo}</span>{detail && <span className="block text-[15px] leading-snug text-encre-2">{detail}</span>}</span>
        {droite === undefined && <Icone nom="suivant" taille={18} strokeWidth={2.4} className="mr-1 shrink-0 text-encre-2" />}
      </Link>
      {droite}
    </div>
  )
}
