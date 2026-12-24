import { useState } from 'react'
import type { Lien, Personne } from '../../amis/types.ts'
import { Visage } from '../../amis/Visage.tsx'
import { agir } from '../../amis/amis.ts'
import { messageErreur } from '../../compte/serveur.ts'
import { codeLisible, lireCode } from '../../domaine/amis.ts'
import { annoncer } from '../../ui/Annonces.tsx'
import { Bouton, Champ, Erreur, Feuille } from '../../ui/base.tsx'
import { BoutonLien, communs } from './morceaux.tsx'

export const lienAmi = (code: string) => `${location.origin}${location.pathname}#/amis?code=${code}`
type Trouve = Personne & { communs: number; lien: Lien }

/** Envoyer son lien, donner son code, ou entrer celui d'un ami. `recu` : code arrivé par un lien. */
export function Inviter({ code, recu, onFermer }: { code: string; recu?: string | null; onFermer: () => void }) {
  const [texte, setTexte] = useState(recu ? codeLisible(recu) : '')
  const [trouve, setTrouve] = useState<Trouve | null>(null)
  const [erreur, setErreur] = useState('')
  const [occupe, occuper] = useState(false)
  const url = lienAmi(code)
  const copier = async () => { try { await navigator.clipboard.writeText(url); annoncer('Lien copié') } catch { annoncer(`Copie impossible. Ton code : ${codeLisible(code)}`) } }
  const partager = async () => {
    if (navigator.share) try { await navigator.share({ title: 'Rato Track', text: `Ajoute-moi sur Rato Track, mon code est ${codeLisible(code)}.`, url }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
    await copier()
  }
  const chercher = async () => {
    const c = lireCode(texte)
    if (!c) { setErreur('Un code fait 8 lettres et chiffres. Tu peux aussi coller le lien entier.'); return }
    occuper(true); setErreur('')
    try { setTrouve(await agir<Trouve>('chercher', { code: c })) } catch (e) { setTrouve(null); setErreur(messageErreur(e)) } finally { occuper(false) }
  }
  return (
    <Feuille ouvert titre="Inviter un ami" onFermer={onFermer}>
      {!recu && (
        <>
          <p className="px-1 text-encre-2">Envoie ton lien par WhatsApp ou Messages. Ton ami l’ouvre, crée son compte s’il n’en a pas, et tu reçois sa demande.</p>
          <p className="creux my-3.5 rounded-m bg-surface py-3.5 text-center"><span className="block text-[15px] text-encre-2">Ton code</span><span className="chiffres text-[34px] tracking-[0.08em] select-all">{codeLisible(code)}</span></p>
          <div className="mb-6 grid gap-2.5">
            <Bouton variante="principal" icone="partage" className="min-h-[60px] text-lg" onClick={() => void partager()}>Envoyer mon lien</Bouton>
            <Bouton icone="copie" onClick={() => void copier()}>Copier le lien</Bouton>
          </div>
        </>
      )}
      <form onSubmit={(e) => { e.preventDefault(); void chercher() }}>
        <Champ nom="Le code ou le lien de ton ami" valeur={texte} onChange={(v) => { setTexte(v); setTrouve(null) }} autoCapitalize="characters" autoCorrect="off" spellCheck={false} placeholder="K7QM PX4T" />
        {erreur && <Erreur>{erreur}</Erreur>}
        {trouve
          ? <div className="carte flex items-center gap-3"><Visage p={trouve} className="size-14" /><span className="min-w-0 flex-1"><b className="block truncate">{trouve.pseudo}</b><span className="block text-[15px] text-encre-2">{trouve.lien === 'amis' ? 'Déjà dans tes amis' : communs(trouve.communs) || 'Sur Rato Track'}</span></span><BoutonAjout t={trouve} code={lireCode(texte)!} onFait={onFermer} /></div>
          : <Bouton type="submit" variante={recu ? 'principal' : 'second'} className="w-full" disabled={occupe || !texte.trim()}>{occupe ? 'Je cherche…' : 'Trouver mon ami'}</Bouton>}
      </form>
    </Feuille>
  )
}

/** Avec un code, on peut demander même à quelqu'un qui ne se montre pas dans les suggestions. */
function BoutonAjout({ t, code, onFait }: { t: Trouve; code: string; onFait: () => void }) {
  const [occupe, occuper] = useState(false)
  if (t.lien !== '') return <BoutonLien p={t} lien={t.lien} />
  return <Bouton variante="principal" icone="plus" disabled={occupe} onClick={async () => {
    occuper(true)
    try { const r = await agir<{ lien: Lien }>('demander', { code }); annoncer(r.lien === 'amis' ? `${t.pseudo} et toi êtes amis` : `Demande envoyée à ${t.pseudo}`); onFait() } catch (e) { annoncer(messageErreur(e)); occuper(false) }
  }}>Ajouter</Bouton>
}
