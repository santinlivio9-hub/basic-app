import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { MODELES, realiser, type ModeleProgramme } from '../../catalogue/modeles.ts'
import { ajouterProgramme } from '../../db/actions.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { useLimite, useReste } from '../boutique/limite.ts'
import { useAcces } from '../../db/acces.tsx'
import { LIMITES, resteACreer } from '../../domaine/premium.ts'
import { Bouton, BoutonIcone, EnTete, Ligne, PageSecondaire, PiedDePage, Section, Repere } from '../../ui/base.tsx'

export default function Modeles() {
  const [choisi, choisir] = useState<ModeleProgramme | null>(null)
  if (choisi) return <Apercu p={choisi} onRetour={() => choisir(null)} />
  return (
    <PageSecondaire>
      <EnTete titre="Programmes" retour="/routines" />
      <div className="groupe">{MODELES.map((p) => <Ligne key={p.id} onClick={() => choisir(p)} debut={<Repere icone="calendrier" ton="orange" />} titre={<span className="text-[20px]">{p.nom}</span>} detail={p.resume} />)}</div>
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
