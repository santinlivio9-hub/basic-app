import { useState } from 'react'
import { demandePourClaude, lireCollage, type PlatCarte } from '../../domaine/ia.ts'
import { annoncer } from '../../ui/Annonces.tsx'
import { Bouton, classeBouton, Erreur, Feuille } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'

async function versFichier(photo: string): Promise<File> {
  const o = Uint8Array.from(atob(photo.slice(photo.indexOf(',') + 1)), (c) => c.charCodeAt(0))
  return new File([o], 'repas.jpg', { type: 'image/jpeg' })
}

/** Sans clé : la question part dans l'appli Claude de la personne, et la réponse revient par un collage. */
export function MonClaude({ texte, repas, photo, onFermer, onRepas }: { texte: string; repas: boolean; photo?: string; onFermer: () => void; onRepas: (l: PlatCarte[]) => void }) {
  const [colle, coller] = useState('')
  const [erreur, setErreur] = useState('')
  const demande = demandePourClaude(texte, repas)
  const copier = () => navigator.clipboard?.writeText(demande).then(() => annoncer('Question copiée'), () => {})
  const envoyerPhoto = async () => {
    void copier()
    const files = [await versFichier(photo!)]
    if (navigator.canShare?.({ files })) await navigator.share({ files, text: demande }).catch(() => {})
    else window.open('https://claude.ai/new', '_blank', 'noreferrer')
  }
  const lire = (t: string) => {
    const l = lireCollage(t)
    if (l) onRepas(l); else setErreur('Je ne trouve pas les lignes du repas. Copie toute la réponse de Claude, avec les barres « | ».')
  }
  const presse = async () => {
    try { const t = await navigator.clipboard.readText(); coller(t); lire(t) } catch { setErreur('Le collage direct est bloqué : appuie longtemps dans le cadre, puis « Coller ».') }
  }
  return (
    <Feuille ouvert titre="Demander à mon Claude" onFermer={onFermer} pied={repas ? <Bouton variante="principal" className="min-h-14 w-full" onClick={() => (colle.trim() ? lire(colle) : void presse())}>{colle.trim() ? 'Lire la réponse' : 'Coller la réponse'}</Bouton> : undefined}>
      <p>{repas ? 'Ton appli Claude fait le calcul avec ton abonnement. Tu rapportes sa réponse ici, tu vérifies, et c’est noté.' : 'Ta question s’ouvre dans ton appli Claude, avec ton abonnement.'}</p>
      <h3 className="mt-4 mb-2 font-semibold">{repas ? '1. Envoie la demande' : 'Envoie la question'}</h3>
      {photo
        ? <Bouton icone="partage" className="min-h-14 w-full" onClick={() => void envoyerPhoto()}>Envoyer la photo à Claude</Bouton>
        : <a href={`https://claude.ai/new?q=${encodeURIComponent(demande)}`} target="_blank" rel="noreferrer" onClick={() => void copier()} className={classeBouton('second', 'min-h-14 w-full')}><Icone nom="lien" taille={22} />Ouvrir Claude</a>}
      <p className="mt-2 text-[15px] leading-snug text-encre-2">{photo ? 'Choisis Claude dans la liste. La demande est aussi copiée : colle-la si elle n’apparaît pas.' : 'La demande est aussi copiée : colle-la si le message est vide.'}</p>
      {repas && (
        <>
          <h3 className="mt-5 mb-2 font-semibold">2. Copie sa réponse, puis reviens ici</h3>
          <textarea aria-label="Réponse de Claude" value={colle} onChange={(e) => { coller(e.target.value); setErreur('') }} rows={3} placeholder="Nom | grammes | kcal | …" className="creux w-full resize-none rounded-m border-2 border-transparent bg-surface px-4 py-3 text-[16px] placeholder:text-encre-2 focus:border-accent focus:outline-none" />
          {erreur && <Erreur>{erreur}</Erreur>}
        </>
      )}
    </Feuille>
  )
}
