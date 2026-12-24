import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { lireSeanceAmi, useAmis, useProfil } from '../../amis/amis.ts'
import type { SeanceDetail } from '../../amis/types.ts'
import { Visage } from '../../amis/Visage.tsx'
import { ErreurServeur, messageErreur } from '../../compte/serveur.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { dateLongue } from '../../domaine/dates.ts'
import { minutesSecondes } from '../../domaine/chrono.ts'
import { nombreFr } from '../../domaine/crans.ts'
import type { SerieAmie } from '../../amis/types.ts'
import { EnTete, Erreur, PageSecondaire, Section } from '../../ui/base.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { VignetteMachine } from '../../ui/Vignette.tsx'
import { BoutonBravo, Chiffres, vraisRecords } from './morceaux.tsx'
import { Reactions } from './Reactions.tsx'

const texte = (s: SerieAmie) => (s.charge && s.reps ? `${s.charge.etiquette} × ${s.reps}` : [s.dureeS ? minutesSecondes(s.dureeS) : '', s.distanceKm ? `${nombreFr(s.distanceKm, 2)} km` : ''].filter(Boolean).join(' pour ') || (s.reps ? `${s.reps} reps` : ''))
const plus = (s: SerieAmie) => `${s.type === 'echauffement' ? ' éch.' : s.type === 'degressive' ? ' dég.' : s.type === 'echec' ? ' max' : ''}${s.cote ? (s.cote === 'gauche' ? ' G' : ' D') : ''}`

export default function SeanceAmi() {
  const { id = '', seance = '' } = useParams()
  const [params] = useSearchParams()
  const d = useDonnees(), t = useMaintenant(true, 60_000)
  const { e } = useAmis()
  const profil = useProfil(id)
  const [x, poser] = useState<SeanceDetail | null>(null)
  const [erreur, setErreur] = useState<unknown>(null)
  const charger = useCallback(async () => { poser(await lireSeanceAmi(id, seance)); setErreur(null) }, [id, seance])
  useEffect(() => { charger().catch(setErreur) }, [charger])
  // Ce qu'on a déjà sous la main s'affiche tout de suite, et sans réseau.
  const auteur = x?.auteur ?? e?.amis.find((a) => a.id === id)
  const fil = e?.fil.find((s) => s.id === seance && s.qui === id)
  const s = x ?? fil ?? profil?.seances?.find((y) => y.id === seance)
  const moi = e?.moi?.id ?? ''
  if (!s || !auteur) return <PageSecondaire><EnTete titre={erreur ? 'Séance introuvable' : ''} retour={`/amis/${id}`} />{erreur ? <Erreur>{messageErreur(erreur)}</Erreur> : <p role="status" className="px-1 text-encre-2">Je charge la séance…</p>}</PageSecondaire>
  const records = vraisRecords(d, x?.records ?? e?.records.filter((r) => r.seance === seance && r.qui === id) ?? [])
  const aDitBravo = x ? x.bravos.some((p) => p.id === moi) : false
  return (
    <PageSecondaire>
      <EnTete titre="" retour={`/amis/${id}`} />
      <Link to={`/amis/${id}`} className="-mx-1 flex min-h-14 items-center gap-3 rounded-m px-1 active:bg-surface-2"><Visage p={auteur} className="size-14" /><span className="min-w-0"><b className="block truncate text-[18px]">{auteur.pseudo}</b><span className="block text-[15px] text-encre-2 first-letter:uppercase">{dateLongue(s.debut)}</span></span></Link>
      <h1 className="grand-titre mt-3 mb-3.5">{s.nom || 'Séance'}</h1>
      <div className="carte"><Chiffres s={s} /></div>
      {id !== moi && moi && <div className="mt-3 flex"><BoutonBravo nom={auteur.pseudo} s={x ? { id: seance, qui: id, moi: aDitBravo, bravos: x.bravos.length } : fil ?? { id: seance, qui: id, moi: false, bravos: 0 }} onFait={charger} /></div>}
      {records.length > 0 && (
        <Section ton="or" titre={<span className="flex items-center gap-2"><Icone nom="record" />{records.length} {records.length > 1 ? 'records' : 'record'}</span>}>
          <ul className="groupe">{records.map((r) => <li key={r.exerciceId} className="px-4 py-3"><span className="block font-semibold">{d.exercice(r.exerciceId)!.nomFr}</span><span className="tab text-[15px] text-encre-2">{r.charge} kg × {r.reps}, avant {nombreFr(r.avant, 1)} kg</span></li>)}</ul>
        </Section>
      )}
      <Section titre="Séries">
        <div className="groupe">
          {s.exercices.map((y, i) => {
            const info = d.exercice(y.exerciceId), m = d.machine(y.machineId)
            const dedans = <>
              {m ? <VignetteMachine machine={m} muscles={info?.muscles} className="h-[60px] w-[72px] self-start" /> : <span className="grid h-[60px] w-[72px] shrink-0 place-items-center rounded-m bg-surface-2 text-orange"><Icone nom="haltere" /></span>}
              <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{info?.nomFr ?? y.nom ?? 'Exercice perso'}</span><span className="tab flex flex-wrap gap-x-4">{y.series.map((z, k) => <span key={k} className={z.type === 'echauffement' ? 'text-encre-2' : ''}>{texte(z)}{plus(z)}</span>)}</span></span>
            </>
            return info ? <Link key={i} to={`/exercices/${y.exerciceId}`} className="flex items-center gap-3 py-2.5 pr-4 pl-2.5 active:bg-surface-2">{dedans}</Link> : <div key={i} className="flex items-center gap-3 py-2.5 pr-4 pl-2.5">{dedans}</div>
          })}
          {!s.exercices.length && <p className="px-4 py-3 text-encre-2">Aucune série validée.</p>}
        </div>
      </Section>
      {x && moi ? <Reactions s={x} moi={moi} t={t} ecrire={params.get('ecrire') === '1'} onChange={charger} /> : erreur ? <p role="status" className="mt-6 px-1 text-[15px] text-encre-2">{erreur instanceof ErreurServeur && erreur.code !== 'reseau' ? messageErreur(erreur) : 'Bravos et commentaires s’afficheront quand le réseau revient.'}</p> : null}
    </PageSecondaire>
  )
}
