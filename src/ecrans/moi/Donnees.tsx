import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { majPrefs } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { lireCopie, listeCopies, restaurerAvecFilet, texteCopie, type Copie } from '../../db/copies.ts'
import { creerSauvegarde, donnerFichier, lireSauvegarde, type Lecture, type Sauvegarde } from '../../db/sauvegarde.ts'
import { dateLongue, quand } from '../../domaine/dates.ts'
import { Bouton, EnTete, Erreur, Feuille, Ligne, PageSecondaire, Repere, Section } from '../../ui/base.tsx'

const nombre = (n: number, un: string, des = `${un}s`) => `${n} ${n > 1 ? des : un}`
const resume = (seances: number, routines: number, repas: number) => [seances && nombre(seances, 'séance'), routines && nombre(routines, 'routine'), repas && nombre(repas, 'aliment noté', 'aliments notés')].filter(Boolean).join(', ') || 'Réglages et mesures'
const nomFichier = (t: string | number) => `rato-track-sauvegarde-${new Date(t).toISOString().slice(0, 10)}.json`

export default function EcranDonnees() {
  const nb = useLiveQuery(() => db.seances.count())
  const copies = useLiveQuery(listeCopies)
  const compte = useLiveQuery(async () => (await db.compte.get('compte')) ?? null)
  const [protege, setProtege] = useState<boolean | null>(null)
  const [message, setMessage] = useState<{ t: string; erreur?: boolean } | null>(null)
  const [aRestaurer, setARestaurer] = useState<{ s: Sauvegarde; copie?: Copie } | null>(null)
  useEffect(() => { void (async () => setProtege((await navigator.storage?.persisted?.()) ?? null))() }, [])

  const exporter = async () => {
    const s = await creerSauvegarde()
    if (!(await donnerFichier(nomFichier(s.date), JSON.stringify(s)))) return
    await majPrefs({ derniereSauvegarde: Date.now() })
    setMessage({ t: 'Fichier créé. Garde-le dans Fichiers ou iCloud Drive.' })
  }
  const proposer = (l: Lecture, copie?: Copie) => { if (l.ok) { setARestaurer({ s: l.sauvegarde, copie }); setMessage(null) } else setMessage({ t: l.erreur, erreur: true }) }
  const confirmer = async () => {
    try { await restaurerAvecFilet(aRestaurer!.s); setMessage({ t: 'Données restaurées. Ce qu’il y avait avant est gardé dans la liste.' }) } catch { setMessage({ t: 'La restauration a échoué. Tes données actuelles n’ont pas changé.', erreur: true }) }
    setARestaurer(null)
  }
  const T = aRestaurer?.s.tables

  return (
    <PageSecondaire>
      <EnTete titre="Sauvegarde" retour="/moi" />
      <p className="px-1">L’appli copie ton carnet toute seule : chaque jour où tu l’ouvres, après chaque changement et quand tu la quittes.</p>
      <div role="status" className="px-1 pt-2 empty:hidden">{message?.erreur ? <Erreur>{message.t}</Erreur> : message?.t}</div>

      <Section titre="Copies automatiques" icone="bouclier" ton="vert" className="mt-5!">
        <div className="groupe">
          {copies?.map((c) => (
            <Ligne key={c.id} onClick={() => void lireCopie(c.id).then((l) => proposer(l, c))} debut={<Repere icone={c.cause === 'avant' ? 'retablir' : 'horloge'} ton={c.cause === 'avant' ? 'gris' : 'vert'} />} titre={<span className="block first-letter:uppercase">{quand(c.t)}</span>} detail={<>{c.cause === 'avant' && <span className="block">Juste avant une restauration</span>}{resume(c.seances, c.routines, c.repas)}</>} />
          ))}
          {copies && !copies.length && <p className="p-4 text-encre-2">La première se fera dès que tu auras noté quelque chose.</p>}
        </div>
        <p className="mt-2 px-1 text-[15px] text-encre-2">Elles rattrapent une erreur, mais restent dans ce téléphone : si tu le changes ou si tu supprimes l’appli, il faut une copie ailleurs.</p>
      </Section>

      <Section titre="Copie ailleurs" icone="nuage" ton="violet">
        <div className="groupe">
          {compte?.connecte
            ? <Ligne vers="/moi/compte" debut={<Repere icone="nuage" ton="violet" />} titre="En ligne, automatique" detail={compte.souci === 'session' ? 'Session expirée, reconnecte-toi' : compte.derniere ? `Dernier échange ${quand(compte.derniere)}` : 'Premier échange en cours'} />
            : <Ligne vers="/moi/compte" debut={<Repere icone="nuage" ton="violet" />} titre="En ligne, automatique" detail="Avec un compte gratuit, ton carnet te suit sur un autre téléphone" />}
        </div>
        <div className="mt-3 grid gap-2.5">
          <Bouton variante={compte?.connecte ? 'second' : 'principal'} icone="partage" className="min-h-[56px] text-lg" onClick={() => void exporter()}>Exporter une sauvegarde</Bouton>
          <label className="touche flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold focus-within:outline-3 focus-within:outline-accent-texte">
            Restaurer un fichier
            <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void f.text().then((t) => proposer(lireSauvegarde(t))); e.target.value = '' }} />
          </label>
        </div>
      </Section>

      <Section titre="Stockage">
        <div className="carte">
          <p className="text-encre-2">
            {protege === null ? 'Cet appareil ne dit pas si le stockage est protégé.' : protege ? 'Protégé : le système n’effacera pas tes données pour faire de la place.' : 'Pas encore protégé. Installe Rato Track sur l’écran d’accueil, puis touche ce bouton.'}
          </p>
          {protege === false && <Bouton className="mt-3 w-full" onClick={async () => setProtege((await navigator.storage?.persist?.()) ?? false)}>Demander la protection</Bouton>}
        </div>
      </Section>

      {aRestaurer && T && (
        <Feuille ouvert titre="Remplacer tes données ?" onFermer={() => setARestaurer(null)}>
          <p className="px-1">{aRestaurer.copie ? `Copie faite ${quand(aRestaurer.copie.t)}` : `Sauvegarde du ${dateLongue(Date.parse(aRestaurer.s.date))}`} : {resume(T.seances!.length, T.routines?.length ?? 0, T.prises?.length ?? 0)}.</p>
          <p className="mt-2 mb-5 px-1 font-semibold">Elle remplace tout ce qui est dans l’appli, dont tes {nb} séances actuelles. Une copie de l’état actuel est gardée avant.</p>
          <div className="grid gap-2">
            <Bouton variante="danger" onClick={() => void confirmer()}>Tout remplacer</Bouton>
            {aRestaurer.copie && <Bouton icone="partage" onClick={async () => { const t = await texteCopie(aRestaurer.copie!.id); if (t) await donnerFichier(nomFichier(aRestaurer.copie!.t), t) }}>Exporter cette copie</Bouton>}
            <Bouton variante="principal" onClick={() => setARestaurer(null)}>Annuler</Bouton>
          </div>
        </Feuille>
      )}
    </PageSecondaire>
  )
}
