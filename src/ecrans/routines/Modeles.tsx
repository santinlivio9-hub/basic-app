import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { MODELES, realiser, type ModeleProgramme } from '../../catalogue/modeles.ts'
import { nouvelleRoutine } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { uid } from '../../domaine/seance.ts'
import { Bouton, EnTete, Ligne, PageSecondaire } from '../../ui/base.tsx'

export default function Modeles() {
  const [choisi, choisir] = useState<ModeleProgramme | null>(null)
  if (choisi) return <Apercu p={choisi} onRetour={() => choisir(null)} />
  return (
    <PageSecondaire>
      <EnTete titre="Programmes tout prêts" />
      {MODELES.map((p) => <Ligne key={p.id} onClick={() => choisir(p)} titre={<span className="text-xl">{p.nom}</span>} detail={p.resume} />)}
    </PageSecondaire>
  )
}

function Apercu({ p, onRetour }: { p: ModeleProgramme; onRetour: () => void }) {
  const d = useDonnees()
  const nav = useNavigate()
  const [occupe, setOccupe] = useState(false)
  const seances = useMemo(() => realiser(p, (id) => { const e = d.exercice(id); return !!e && d.faisable(e) }), [p, d])
  const ajouter = async () => {
    setOccupe(true)
    const dossier = { id: uid(), nom: p.nom, ordre: Date.now() }
    const t = Date.now()
    await db.transaction('rw', db.dossiers, db.routines, async () => {
      await db.dossiers.add(dossier)
      await db.routines.bulkAdd(seances.map((s, i) => ({ ...nouvelleRoutine(s.nom, s.exercices.map((e) => ({ uid: uid(), ...e, supersetId: null, note: '' })), dossier.id), ordre: t + i })))
    })
    void nav('/', { replace: true })
  }
  return (
    <PageSecondaire>
      <h1 className="pt-[calc(env(safe-area-inset-top)+20px)] text-3xl">{p.nom}</h1>
      <p className="mt-2 text-encre-2">{d.club.machines.length ? 'Exercices choisis parmi les machines cochées dans ton club. Tout reste modifiable.' : 'Coche les machines de ton club dans l’onglet Machines pour un programme adapté. Tout reste modifiable.'}</p>
      {seances.map((s) => (
        <section key={s.nom} className="mt-6">
          <h2 className="border-b border-trait pb-1.5 text-xl">{s.nom}</h2>
          <ol className="pt-1">{s.exercices.map((e) => <li key={e.exerciceId} className="flex items-baseline gap-3 py-1"><span className="chiffres w-7 text-xl text-accent-texte">{e.series.filter((x) => x !== 'echauffement').length}×</span>{d.exercice(e.exerciceId)?.nomFr}</li>)}</ol>
        </section>
      ))}
      <div className="sticky bottom-0 -mx-5 mt-6 grid grid-cols-[auto_1fr] gap-2 bg-fond px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
        <Bouton className="min-h-16" onClick={onRetour}>Retour</Bouton>
        <Bouton variante="principal" className="min-h-16 text-lg" disabled={occupe} onClick={() => void ajouter()}>Ajouter ces {seances.length} routines</Bouton>
      </div>
    </PageSecondaire>
  )
}
