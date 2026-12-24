import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useAcces } from '../../db/acces.tsx'
import { useDonnees } from '../../db/donnees.tsx'
import { donnerFichier } from '../../db/sauvegarde.ts'
import { dureeLisible } from '../../domaine/chrono.ts'
import { texteRecord } from '../../domaine/records.ts'
import { bilanMois, moisApres, moisAvant, moisDe } from '../../domaine/stats.ts'
import { imageDefaut, Portrait } from '../../mascotte/Portrait.tsx'
import { Bouton, BoutonIcone, EnTete, Erreur, Ligne, PageSecondaire, Section, Vide } from '../../ui/base.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { VignetteExercice } from '../../ui/Images.tsx'
import { CartePremium } from '../boutique/Verrou.tsx'
import { nomMois, poidsLisible, useHistorique } from './lire.ts'

const MOIS = /^(20\d\d)-(0[1-9]|1[0-2])$/
export default function Bilan() {
  const d = useDonnees()
  const a = useAcces()
  const h = useHistorique()
  const ici = moisDe(useMaintenant(true, 60_000))
  const [params, poser] = useSearchParams()
  const lu = MOIS.exec(params.get('m') ?? '')
  const m = lu ? { a: Number(lu[1]), m: Number(lu[2]) - 1 } : ici
  const cle = `${m.a}-${String(m.m + 1).padStart(2, '0')}`
  const b = useMemo(() => (h ? bilanMois(h.seances, { a: m.a, m: m.m }, h.info, h.records) : null), [h, m.a, m.m])
  if (!h || !b) return null
  const aller = (x: typeof m) => poser({ m: `${x.a}-${String(x.m + 1).padStart(2, '0')}` }, { replace: true })
  const nom = (id: string) => d.exercice(id)?.nomFr ?? 'Exercice supprimé'
  // Un seul record par exercice : le plus récent du mois.
  const records = [...new Map(b.records.toReversed().map((r) => [r.exerciceId, r])).values()].toReversed()
  const courant = m.a === ici.a && m.m === ici.m
  return (
    <PageSecondaire>
      <EnTete titre="Bilan du mois" retour="/progres" />
      <div className="groupe mb-4 flex items-center pl-4">
        <h2 className="flex-1 text-[20px] first-letter:uppercase">{nomMois(m.a, m.m)}</h2>
        <BoutonIcone nu icone="retour" nom="Mois précédent" onClick={() => aller(moisAvant(m))} />
        <BoutonIcone nu icone="suivant" nom="Mois suivant" disabled={courant} onClick={() => aller(moisApres(m))} />
      </div>
      {!b.seances ? <Vide titre="Aucune séance ce mois-ci" image={d.mascotte.visible && <Portrait humeur="calme" className="w-full" />}>{courant ? 'La première séance terminée lancera ton bilan.' : 'Regarde un autre mois avec les flèches.'}</Vide> : (
        <>
          <section className="heros">
            <p className="font-semibold">{courant ? 'Jusqu’ici' : 'Tu as fait'}</p>
            <h3 className="mt-1 text-[44px] leading-none"><span className="chiffres">{b.seances}</span> {b.seances > 1 ? 'séances' : 'séance'}</h3>
            <p className="tab mt-2">{poidsLisible(b.volume)} au total, {b.series} {b.series > 1 ? 'séries' : 'série'}, {dureeLisible(b.dureeMs)} à la salle.</p>
          </section>
          <div className="groupe mt-4">
            {b.favori && <Ligne vers={`/exercices/${b.favori.exerciceId}`} debut={<VignetteExercice id={b.favori.exerciceId} />} titre={nom(b.favori.exerciceId)} detail={`Ton exercice du mois, ${b.favori.fois} fois`} />}
            {records.slice(0, 5).map((r) => <Ligne key={r.exerciceId} vers={`/exercices/${r.exerciceId}`} debut={<VignetteExercice id={r.exerciceId} />} titre={nom(r.exerciceId)} detail={texteRecord(r.record)} />)}
          </div>
          {a.premium
            ? <Image key={`${cle}/${b.seances}/${b.series}`} b={b} m={m} records={records.map((r) => nom(r.exerciceId))} />
            : <CartePremium pour="bilan" titre="En image, à partager" className="mt-4">Tes chiffres du mois avec ta mascotte dans sa tenue, au format story.</CartePremium>}
        </>
      )}
    </PageSecondaire>
  )
}

function Image({ b, m, records }: { b: ReturnType<typeof bilanMois>; m: { a: number; m: number }; records: string[] }) {
  const { mascotte } = useDonnees()
  const [image, poser] = useState<{ url: string; blob: Blob } | null>(null)
  const [erreur, signaler] = useState(false)
  // Dessinée une fois pour ces chiffres et cette tenue.
  useEffect(() => {
    let fini = false, url = ''
    void import('./imageBilan.ts').then(({ dessinerBilan }) => dessinerBilan(b, m, { perso: mascotte.perso, habits: mascotte.habits[mascotte.perso], fond: '' }, mascotte.visible, imageDefaut(mascotte.perso, 'fort'), records))
      .then((blob) => { if (!fini) poser({ url: (url = URL.createObjectURL(blob)), blob }) }, () => { if (!fini) signaler(true) })
    return () => { fini = true; if (url) URL.revokeObjectURL(url) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Section titre="À partager">
      {erreur ? <Erreur>L’image n’a pas pu être dessinée. Ferme les autres applis ouvertes, puis reviens ici.</Erreur> : (
        <>
          <div className="mx-auto aspect-[9/16] w-full max-w-[300px] overflow-hidden rounded-l bg-surface-2">{image ? <img src={image.url} alt={`Bilan de ${nomMois(m.a, m.m)} : ${b.seances} séances, ${poidsLisible(b.volume)} au total`} className="size-full object-cover" /> : <p role="status" className="grid size-full place-items-center text-encre-2">Je dessine…</p>}</div>
          <Bouton variante="principal" icone="partage" className="mt-4 min-h-[56px] w-full text-lg" disabled={!image} onClick={() => void donnerFichier(`rato-track-${m.a}-${String(m.m + 1).padStart(2, '0')}.png`, image!.blob, 'image/png')}>Partager l’image</Bouton>
        </>
      )}
    </Section>
  )
}
