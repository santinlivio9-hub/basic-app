import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { GROUPES } from '../../catalogue/muscles.ts'
import { useAcces } from '../../db/acces.tsx'
import { useDonnees } from '../../db/donnees.tsx'
import { dureeLisible } from '../../domaine/chrono.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { dateCourte, lundiDe } from '../../domaine/dates.ts'
import { bilanMois, equilibre, moisAvant, moisDe, parSemaine, type Balance, type Semaine } from '../../domaine/stats.ts'
import { Portrait } from '../../mascotte/Portrait.tsx'
import { BoutonIcone, EnTete, Ligne, PageSecondaire, Puce, Section, Vide } from '../../ui/base.tsx'
import { Colonnes } from '../../ui/Colonnes.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { VignetteMachine } from '../../ui/Vignette.tsx'
import { CartePremium } from '../boutique/Verrou.tsx'
import { nomMois, poidsLisible, useHistorique } from './lire.ts'

/** Repère de volume : environ 10 séries par muscle et par semaine (docs/conseils-sources.md). */
const REPERE = 10
const SEMAINES = 12

export default function Stats() {
  const d = useDonnees()
  const a = useAcces()
  const nav = useNavigate()
  const h = useHistorique()
  const t = useMaintenant(true, 60_000)
  const lundi = lundiDe(t)
  const [recul, reculer] = useState(0)
  const [groupe, choisir] = useState('pectoraux')
  const semaines = useMemo(() => (h ? parSemaine(h.seances, SEMAINES, lundi, GROUPES, h.musclesDe, h.info) : []), [h, lundi])
  if (!h) return null
  const s = semaines[SEMAINES - 1 - recul]!
  const favoris = h.meilleurs.filter((m) => m.rm).toSorted((x, y) => y.rmLe - x.rmLe).slice(0, 5)
  return (
    <PageSecondaire>
      <EnTete titre="Statistiques" retour="/progres" />
      {!h.seances.length ? <Vide titre="Rien à compter encore" image={d.mascotte.visible && <Portrait humeur="explique" className="w-full" />}>Termine une première séance : tes séries par muscle s’afficheront ici.</Vide> : (
        <>
          <section aria-label="Séries par muscle" className="carte">
            <div className="-mt-1.5 -mr-2 mb-1 flex items-center">
              <div className="min-w-0 flex-1"><h2 className="text-[20px]">Séries par muscle</h2><p className="text-[15px] text-encre-2">{recul === 0 ? 'Cette semaine' : recul === 1 ? 'La semaine dernière' : `Semaine du ${dateCourte(s.lundi)}`}</p></div>
              <BoutonIcone nu icone="retour" nom="Semaine précédente" disabled={recul === SEMAINES - 1} onClick={() => { if (a.premium) reculer(recul + 1); else void nav('/premium?pour=stats') }} />
              <BoutonIcone nu icone="suivant" nom="Semaine suivante" disabled={!recul} onClick={() => reculer(recul - 1)} />
            </div>
            <Barres s={s} />
            <p className="mt-3 text-[13px] text-encre-2">Un muscle qui aide compte pour une demi-série. Le trait marque {REPERE} séries, un bon repère par semaine.</p>
          </section>

          {!a.premium ? <CartePremium pour="stats" titre="Aller plus loin" className="mt-4">Tes {SEMAINES} dernières semaines, l’équilibre entre tes muscles et la comparaison avec le mois d’avant.</CartePremium> : (
            <>
              <Section titre={`${SEMAINES} semaines`} droite="séries">
                <div className="defile -mx-4 mb-3 flex gap-2 px-4">{GROUPES.map((g) => <Puce key={g.id} actif={g.id === groupe} onClick={() => choisir(g.id)}>{g.nom}</Puce>)}</div>
                <Colonnes key={groupe} nom="Séries par semaine" un="série" repere={REPERE} l={semaines.map((s) => ({ lundi: s.lundi, valeur: s.groupes[groupe]! }))} />
              </Section>
              <Equilibre l={equilibre(h.seances.filter((x) => x.debut >= semaines[SEMAINES - 4]!.lundi), h.musclesDe)} />
              <Comparer h={h} t={t} />
            </>
          )}
          {favoris.length > 0 && (
            <Section titre="Courbes de 1RM">
              <div className="groupe">{favoris.map((m) => { const e = d.exercice(m.exerciceId), k = e && d.machine(e.machineId); return e && <Ligne key={e.id} vers={`/exercices/${e.id}`} debut={k && <VignetteMachine machine={k} muscles={e.muscles} className="-ml-1.5 h-14 w-16" />} titre={e.nomFr} detail={`1RM estimé ${nombreFr(m.rm!, 0)} kg`} /> })}</div>
            </Section>
          )}
        </>
      )}
    </PageSecondaire>
  )
}

function Barres({ s }: { s: Semaine }) {
  const max = Math.max(REPERE * 1.5, ...Object.values(s.groupes))
  return (
    <ul className="grid gap-2">
      {GROUPES.map((g) => {
        const n = s.groupes[g.id]!
        return (
          <li key={g.id} className="grid grid-cols-[92px_1fr_40px] items-center gap-2">
            <span className="text-[15px] font-semibold">{g.nom}</span>
            <span aria-hidden="true" className="relative block h-5 rounded-[6px] bg-surface-3"><span className="block h-full rounded-[6px] bg-accent transition-[width] duration-200" style={{ width: `${(n / max) * 100}%` }} /><span className="absolute -inset-y-0.5 w-0.5 rounded-full bg-encre" style={{ left: `${(REPERE / max) * 100}%` }} /></span>
            <span className="chiffres text-right text-[18px]">{nombreFr(n, 1)}</span>
          </li>
        )
      })}
    </ul>
  )
}

function lireBalance({ a, b, na, nb }: Balance): string {
  if (!na || !nb) return `Rien sur « ${(na ? b : a).toLowerCase()} » depuis 4 semaines.`
  const [fort, r] = na >= nb ? [a, na / nb] : [b, nb / na]
  return r < 1.25 ? 'Bien réparti.' : `${fort} : ${nombreFr(r, 1)} fois plus de séries.`
}
function Equilibre({ l }: { l: Balance[] }) {
  return (
    <Section titre="Équilibre" droite="4 dernières semaines">
      <div className="carte grid gap-5">
        {l.filter((x) => x.na + x.nb > 0).map((x) => (
          <div key={x.id}>
            <p className="flex justify-between gap-3 font-semibold"><span>{x.a} <span className="chiffres">{x.na}</span></span><span><span className="chiffres">{x.nb}</span> {x.b}</span></p>
            <div aria-hidden="true" className="my-1.5 flex h-4 gap-0.5 overflow-hidden rounded-[6px]"><span className="bg-accent" style={{ width: `${(x.na / (x.na + x.nb)) * 100}%` }} /><span className="flex-1 bg-encre-2" /></div>
            <p className="text-[15px] text-encre-2">{lireBalance(x)}</p>
          </div>
        ))}
        {!l.some((x) => x.na + x.nb > 0) && <p className="text-encre-2">Aucune série ces 4 dernières semaines.</p>}
      </div>
    </Section>
  )
}

const signe = (n: number, texte: (v: number) => string) => (Math.abs(n) < 1e-9 ? 'pareil' : `${n > 0 ? '+' : '−'}${texte(Math.abs(n))}`)
function Comparer({ h, t }: { h: NonNullable<ReturnType<typeof useHistorique>>; t: number }) {
  const ici = moisDe(t), jour = new Date(t).getDate(), avant = moisAvant(ici)
  const x = bilanMois(h.seances, ici, h.info, h.records), y = bilanMois(h.seances, avant, h.info, h.records, jour)
  const n = (v: number) => nombreFr(v, 0)
  const lignes: [string, number, number, (v: number) => string][] = [
    ['Séances', x.seances, y.seances, n], ['Séries', x.series, y.series, n], ['Volume', x.volume, y.volume, poidsLisible], ['Durée', x.dureeMs, y.dureeMs, dureeLisible], ['Records', x.records.length, y.records.length, n],
  ]
  return (
    <Section titre="Ce mois et le précédent" droite={`au ${jour} du mois`}>
      <table className="groupe tab w-full table-fixed text-[15px]">
        <thead><tr className="h-12 text-right text-encre-2"><th className="w-[28%] pl-4"><span className="sr-only">Mesure</span></th><th className="px-1 font-semibold first-letter:uppercase">{nomMois(avant.a, avant.m, false)}</th><th className="px-1 font-bold text-encre first-letter:uppercase">{nomMois(ici.a, ici.m, false)}</th><th className="pr-4 font-semibold">Écart</th></tr></thead>
        <tbody>{lignes.map(([nom, v, w, f]) => <tr key={nom} className="border-t border-trait text-right"><th scope="row" className="py-3 pl-4 text-left font-semibold">{nom}</th><td className="px-1 text-encre-2">{f(w)}</td><td className="px-1 font-bold">{f(v)}</td><td className="pr-4">{signe(v - w, f)}</td></tr>)}</tbody>
      </table>
    </Section>
  )
}
