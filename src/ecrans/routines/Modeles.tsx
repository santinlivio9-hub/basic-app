import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { MODELES, realiser, type ModeleProgramme } from '../../catalogue/modeles.ts'
import { ajouterProgramme } from '../../db/actions.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { useLimite, useReste } from '../boutique/limite.ts'
import { useAcces } from '../../db/acces.tsx'
import { LIMITES, resteACreer } from '../../domaine/premium.ts'
import { BandeMachines } from '../../ui/BandeMachines.tsx'
import { Bouton, BoutonIcone, EnTete, PageSecondaire, PiedDePage, Section } from '../../ui/base.tsx'

export default function Modeles() {
  const d = useDonnees()
  const [choisi, choisir] = useState<ModeleProgramme | null>(null)
  if (choisi) return <Apercu p={choisi} onRetour={() => choisir(null)} />
  return (
    <PageSecondaire>
      <EnTete titre="Programmes" retour="/routines" />
      <ul className="grid gap-3">{MODELES.map((p) => (
        <li key={p.id}>
          <button type="button" onClick={() => choisir(p)} className="carte block w-full text-left appuyable">
            <span className="block text-[24px] leading-tight font-extrabold">{p.nom}</span>
            <span className="mt-1 mb-3 block text-[15px] leading-snug text-encre-2">{p.resume}</span>
            <BandeMachines exercices={realiser(p, (id) => { const e = d.exercice(id); return !!e && d.faisable(e) })[0]!.exercices.map((e) => e.exerciceId)} />
          </button>
        </li>
      ))}</ul>
    </PageSecondaire>
  )
}

function Apercu({ p, onRetour }: { p: ModeleProgramme; onRetour: () => void }) {
  const d = useDonnees()
  const nav = useNavigate()
  const [occupe, setOccupe] = useState(false)
  const seances = useMemo(() => realiser(p, (id) => { const e = d.exercice(id); return !!e && d.faisable(e) }), [p, d])
  const reste = useReste('routines')
  const limite = useLimite()
  const acces = useAcces()
  const trop = !!reste && resteACreer(acces, 'routines', reste.deja) < seances.length
  const ajouter = async () => {
    if (!(await limite('routines', seances.length))) return
    setOccupe(true)
    await ajouterProgramme(p.nom, seances)
    void nav('/routines', { replace: true })
  }
  return (
    <PageSecondaire>
      <div className="pt-[calc(env(safe-area-inset-top)+6px)] pb-2"><BoutonIcone icone="retour" nom="Retour" onClick={onRetour} /></div>
      <h1 className="grand-titre mt-1">{p.nom}</h1>
      <p className="mt-1.5 text-encre-2">{d.club.machines.length ? 'Exercices choisis parmi les machines cochées dans ton club. Tout reste modifiable.' : 'Coche les machines de ton club dans Réglages, « Mon club », pour un programme adapté. Tout reste modifiable.'}</p>
      {seances.map((s) => (
        <Section key={s.nom} titre={s.nom}>
          <ol className="carte grid gap-2">{s.exercices.map((e) => <li key={e.exerciceId} className="flex items-baseline gap-3"><span className="chiffres w-7 text-xl text-accent-texte">{e.series.filter((x) => x !== 'echauffement').length}×</span>{d.exercice(e.exerciceId)?.nomFr}</li>)}</ol>
        </Section>
      ))}
      {trop && <p className="mt-4 px-1 text-[15px] text-encre-2">Le gratuit va jusqu’à {LIMITES.routines} routines, tu en as déjà {reste!.deja}. Supprimes-en, ou passe au Premium.</p>}
      <PiedDePage>
        <Bouton variante="principal" className="min-h-[60px] w-full text-lg" disabled={occupe} onClick={() => void ajouter()}>Ajouter ces {seances.length} routines</Bouton>
      </PiedDePage>
    </PageSecondaire>
  )
}
