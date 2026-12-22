import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { majPrefs } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { creerSauvegarde, donnerFichier, lireSauvegarde, restaurer, type Sauvegarde } from '../../db/sauvegarde.ts'
import { dateLongue } from '../../domaine/dates.ts'
import { Bouton, EnTete, Feuille, PageSecondaire } from '../../ui/base.tsx'

export default function EcranDonnees() {
  const nb = useLiveQuery(() => db.seances.count())
  const [protege, setProtege] = useState<boolean | null>(null)
  const [message, setMessage] = useState<{ t: string; erreur?: boolean } | null>(null)
  const [aRestaurer, setARestaurer] = useState<Sauvegarde | null>(null)
  useEffect(() => { void (async () => setProtege((await navigator.storage?.persisted?.()) ?? null))() }, [])

  const exporter = async () => {
    const s = await creerSauvegarde()
    if (!(await donnerFichier(`fonte-sauvegarde-${s.date.slice(0, 10)}.json`, JSON.stringify(s)))) return
    await majPrefs({ derniereSauvegarde: Date.now() })
    setMessage({ t: 'Sauvegarde créée. Garde-la dans Fichiers ou iCloud Drive.' })
  }
  const choisir = async (f: File | undefined) => {
    if (!f) return
    const l = lireSauvegarde(await f.text())
    if (l.ok) { setARestaurer(l.sauvegarde); setMessage(null) } else setMessage({ t: l.erreur, erreur: true })
  }
  const confirmer = async () => {
    try { await restaurer(aRestaurer!); setMessage({ t: 'Données restaurées.' }) } catch { setMessage({ t: 'La restauration a échoué. Tes données actuelles n’ont pas changé.', erreur: true }) }
    setARestaurer(null)
  }

  return (
    <PageSecondaire>
      <EnTete titre="Sauvegarde et restauration" retour="/moi" />
      <p>Tout est enregistré sur cet appareil, et nulle part ailleurs. Si tu supprimes l’appli ou changes de téléphone, seule une sauvegarde permet de tout retrouver.</p>
      <div className="mt-5 grid gap-2">
        <Bouton variante="principal" icone="partage" className="min-h-16 text-lg" onClick={() => void exporter()}>Exporter une sauvegarde</Bouton>
        <label className="flex min-h-14 cursor-pointer items-center justify-center rounded-m bg-surface font-semibold focus-within:outline-3 focus-within:outline-accent-texte">
          Restaurer une sauvegarde
          <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { void choisir(e.target.files?.[0]); e.target.value = '' }} />
        </label>
      </div>
      <p role="status" className={`min-h-6 py-3 ${message?.erreur ? 'text-alerte' : ''}`}>{message?.t}</p>

      <h2 className="mt-3 border-b border-trait pb-1.5 text-xl">Stockage</h2>
      <p className="py-3 text-encre-2">
        {protege === null ? 'Cet appareil ne dit pas si le stockage est protégé.' : protege ? 'Protégé : le système n’effacera pas tes données pour faire de la place.' : 'Pas encore protégé. Installe FONTE sur l’écran d’accueil, puis touche ce bouton.'}
      </p>
      {protege === false && <Bouton onClick={async () => setProtege((await navigator.storage?.persist?.()) ?? false)}>Demander la protection</Bouton>}

      {aRestaurer && (
        <Feuille ouvert titre="Remplacer tes données ?" onFermer={() => setARestaurer(null)}>
          <p>Sauvegarde du {dateLongue(Date.parse(aRestaurer.date))} : {aRestaurer.tables.seances!.length} séances et {aRestaurer.tables.routines?.length ?? 0} routines.</p>
          <p className="mt-2 mb-4 font-semibold">Elle remplace tout ce qui est dans l’appli, dont tes {nb} séances actuelles.</p>
          <div className="grid gap-2"><Bouton variante="danger" className="bg-surface-2" onClick={() => void confirmer()}>Tout remplacer</Bouton><Bouton variante="principal" onClick={() => setARestaurer(null)}>Annuler</Bouton></div>
        </Feuille>
      )}
    </PageSecondaire>
  )
}
