import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { majPrefs } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { creerSauvegarde, donnerFichier, lireSauvegarde, restaurer, type Sauvegarde } from '../../db/sauvegarde.ts'
import { dateLongue } from '../../domaine/dates.ts'
import { Bouton, EnTete, Erreur, Feuille, PageSecondaire, Section } from '../../ui/base.tsx'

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
      <EnTete titre="Sauvegarde" retour="/moi" />
      <p className="px-1">Tout est enregistré sur cet appareil, et nulle part ailleurs. Si tu supprimes l’appli ou changes de téléphone, seule une sauvegarde permet de tout retrouver.</p>
      <div className="mt-5 grid gap-2">
        <Bouton variante="principal" icone="partage" className="min-h-[60px] text-lg" onClick={() => void exporter()}>Exporter une sauvegarde</Bouton>
        <label className="flex min-h-14 cursor-pointer items-center justify-center rounded-m touche bg-surface-2 font-semibold focus-within:outline-3 focus-within:outline-accent-texte active:bg-surface-2">
          Restaurer une sauvegarde
          <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { void choisir(e.target.files?.[0]); e.target.value = '' }} />
        </label>
      </div>
      <div role="status" className="min-h-6 px-1 pt-3">{message?.erreur ? <Erreur>{message.t}</Erreur> : message?.t}</div>

      <Section titre="Stockage" className="mt-2!">
      <div className="carte">
      <p className="text-encre-2">
        {protege === null ? 'Cet appareil ne dit pas si le stockage est protégé.' : protege ? 'Protégé : le système n’effacera pas tes données pour faire de la place.' : 'Pas encore protégé. Installe FONTE sur l’écran d’accueil, puis touche ce bouton.'}
      </p>
      {protege === false && <Bouton className="mt-3 w-full bg-surface-2" onClick={async () => setProtege((await navigator.storage?.persist?.()) ?? false)}>Demander la protection</Bouton>}
      </div>
      </Section>

      {aRestaurer && (
        <Feuille ouvert titre="Remplacer tes données ?" onFermer={() => setARestaurer(null)}>
          <p className="px-1">Sauvegarde du {dateLongue(Date.parse(aRestaurer.date))} : {aRestaurer.tables.seances!.length} séances et {aRestaurer.tables.routines?.length ?? 0} routines.</p>
          <p className="mt-2 mb-5 px-1 font-semibold">Elle remplace tout ce qui est dans l’appli, dont tes {nb} séances actuelles.</p>
          <div className="grid gap-2"><Bouton variante="danger" onClick={() => void confirmer()}>Tout remplacer</Bouton><Bouton variante="principal" onClick={() => setARestaurer(null)}>Annuler</Bouton></div>
        </Feuille>
      )}
    </PageSecondaire>
  )
}
