import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { ordonnerDossiers, ordonnerRoutines, renommerDossier, supprimerDossier } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import type { Dossier } from '../../db/types.ts'
import { deplacer } from '../../domaine/seance.ts'
import { Bouton, BoutonIcone, Champ, EnTete, Feuille, PageSecondaire } from '../../ui/base.tsx'

export default function Organiser() {
  const routines = useLiveQuery(() => db.routines.orderBy('ordre').toArray())
  const dossiers = useLiveQuery(() => db.dossiers.orderBy('ordre').toArray())
  const [edite, editer] = useState<Dossier | null>(null)
  if (!routines || !dossiers) return null
  const bougerDossier = (i: number, v: number) => void ordonnerDossiers(deplacer(dossiers, i, i + v))
  return (
    <PageSecondaire>
      <EnTete titre="Organiser" retour="/routines" />
      <p className="mb-5 px-1 text-encre-2">L’ordre compte : la « prochaine séance » suit celle que tu viens de faire dans le même dossier.</p>
      {[...dossiers, null].map((dos, i) => {
        const l = routines.filter((r) => r.dossierId === (dos?.id ?? null))
        if (!dos && !l.length) return null
        const bouger = (k: number, v: number) => {
          const ordre = deplacer(l, k, k + v)
          void ordonnerRoutines([...routines.filter((r) => r.dossierId !== (dos?.id ?? null)), ...ordre])
        }
        return (
          <section key={dos?.id ?? 'libres'} className="mb-6">
            <div className="mb-1 flex min-h-12 items-center pl-1">
              <h2 className="min-w-0 flex-1 truncate text-[20px]">{dos?.nom ?? 'Sans dossier'}</h2>
              {dos && <><BoutonIcone nu icone="crayon" nom={`Modifier le dossier ${dos.nom}`} onClick={() => editer(dos)} /><BoutonIcone nu icone="haut" nom={`Monter le dossier ${dos.nom}`} disabled={i === 0} onClick={() => bougerDossier(i, -1)} /><BoutonIcone nu icone="bas" nom={`Descendre le dossier ${dos.nom}`} disabled={i === dossiers.length - 1} onClick={() => bougerDossier(i, 1)} /></>}
            </div>
            {l.length > 0 && <div className="groupe">{l.map((r, k) => (
              <div key={r.id} className="flex min-h-14 items-center pr-1 pl-4">
                <span className="min-w-0 flex-1 truncate font-semibold">{r.nom}</span>
                <BoutonIcone nu icone="haut" nom={`Monter ${r.nom}`} disabled={k === 0} onClick={() => bouger(k, -1)} />
                <BoutonIcone nu icone="bas" nom={`Descendre ${r.nom}`} disabled={k === l.length - 1} onClick={() => bouger(k, 1)} />
              </div>
            ))}</div>}
            {!l.length && <p className="px-1 py-2 text-encre-2">Dossier vide</p>}
          </section>
        )
      })}
      {edite && <EditerDossier d={edite} onFermer={() => editer(null)} />}
    </PageSecondaire>
  )
}

function EditerDossier({ d, onFermer }: { d: Dossier; onFermer: () => void }) {
  const [nom, setNom] = useState(d.nom)
  return (
    <Feuille ouvert titre="Dossier" onFermer={onFermer}>
      <Champ nom="Nom" valeur={nom} onChange={setNom} maxLength={40} />
      <div className="grid gap-2">
        <Bouton variante="principal" disabled={!nom.trim()} onClick={() => { void renommerDossier(d.id, nom); onFermer() }}>Renommer</Bouton>
        <Bouton variante="danger" icone="corbeille" onClick={() => { void supprimerDossier(d.id); onFermer() }}>Supprimer le dossier, garder les routines</Bouton>
      </div>
    </Feuille>
  )
}
