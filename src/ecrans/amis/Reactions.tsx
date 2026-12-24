import { useEffect, useRef, useState, type FormEvent } from 'react'
import { agir } from '../../amis/amis.ts'
import type { Commentaire, SeanceDetail } from '../../amis/types.ts'
import { Visage } from '../../amis/Visage.tsx'
import { depuisPeu } from '../../domaine/amis.ts'
import { Bouton, BoutonIcone, Feuille, Section } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { compte, tenter } from './morceaux.tsx'

/** Bravos et commentaires d'une séance, la mienne ou celle d'un ami. `moi` : mon identifiant. */
export function Reactions({ s, moi, t, ecrire, onChange }: { s: SeanceDetail; moi: string; t: number; ecrire?: boolean; onChange: () => Promise<void> }) {
  const [texte, setTexte] = useState('')
  const [occupe, occuper] = useState(false)
  const [choisi, choisir] = useState<Commentaire | null>(null)
  const champ = useRef<HTMLInputElement>(null)
  const aMoi = s.auteur.id === moi
  useEffect(() => { if (ecrire) { champ.current?.scrollIntoView({ block: 'center' }); champ.current?.focus() } }, [ecrire])
  const envoyer = async (e: FormEvent) => {
    e.preventDefault()
    if (!texte.trim() || occupe) return
    occuper(true)
    if (await tenter(async () => { await agir('commenter', { qui: s.auteur.id, seance: s.id, texte: texte.trim() }); await onChange() })) setTexte('')
    occuper(false)
  }
  const faire = (dit: string, quoi: string, donnees: Record<string, unknown>) => async () => { choisir(null); await tenter(async () => { await agir(quoi, donnees); await onChange() }, dit) }
  return (
    <Section titre="Bravos et commentaires" ton="violet" icone="bulle">
      {s.bravos.length > 0 && (
        <div className="mb-3 flex items-center gap-3 px-1">
          <span className="flex">{s.bravos.slice(0, 5).map((p, i) => <Visage key={p.id} p={p} className={`size-9 outline-2 outline-fond ${i ? '-ml-2.5' : ''}`} />)}</span>
          <p className="min-w-0 text-[15px] leading-snug"><b>{s.bravos.slice(0, 2).map((p) => (p.id === moi ? 'Toi' : p.pseudo)).join(', ')}</b>{s.bravos.length > 2 ? ` et ${compte(s.bravos.length - 2, 'autre')}` : ''}<span className="text-encre-2"> {s.bravos.length > 1 ? 'ont dit bravo' : s.bravos[0]!.id === moi ? 'as dit bravo' : 'a dit bravo'}</span></p>
        </div>
      )}
      {s.commentaires.length > 0 && (
        <ul className="groupe mb-3">
          {s.commentaires.map((c) => (
            <li key={c.numero} className="flex items-start gap-3 py-3 pr-1 pl-4">
              <Visage p={c} className="size-10" />
              <div className="min-w-0 flex-1"><p className="text-[15px] leading-snug"><b>{c.id === moi ? 'Toi' : c.pseudo}</b> <span className="text-encre-2">{depuisPeu(c.le, t)}</span></p><p className="leading-snug wrap-break-word">{c.texte}</p></div>
              <BoutonIcone nu icone="points" nom={`Options du commentaire de ${c.id === moi ? 'toi' : c.pseudo}`} className="-my-1.5" onClick={() => choisir(c)} />
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={(e) => void envoyer(e)} className="flex items-center gap-2">
        <input ref={champ} aria-label="Ton commentaire" value={texte} maxLength={300} enterKeyHint="send" autoComplete="off" onChange={(e) => setTexte(e.target.value)} placeholder={aMoi ? 'Répondre' : `Un mot pour ${s.auteur.pseudo}`} className="creux min-h-[52px] min-w-0 flex-1 rounded-full border-2 border-transparent bg-surface px-5 text-[17px] placeholder:text-encre-2 focus:border-accent focus:outline-none" />
        <button type="submit" aria-label="Envoyer" disabled={occupe || !texte.trim()} className="touche-accent grid size-[52px] shrink-0 place-items-center rounded-full"><Icone nom="envoyer" /></button>
      </form>
      {choisi && (
        <Feuille ouvert titre={choisi.id === moi ? 'Ton commentaire' : `Commentaire de ${choisi.pseudo}`} onFermer={() => choisir(null)}>
          <p className="creux mb-4 rounded-m bg-surface px-4 py-3 wrap-break-word">{choisi.texte}</p>
          <div className="grid gap-2">
            {(choisi.id === moi || aMoi) && <Bouton variante="danger" icone="corbeille" onClick={() => void faire('Commentaire supprimé', 'effacer', { numero: choisi.numero })()}>Supprimer</Bouton>}
            {choisi.id !== moi && <>
              <Bouton icone="alerte" onClick={() => void faire('Signalé. La personne qui gère l’appli va regarder.', 'signaler', { qui: choisi.id, numero: choisi.numero })()}>Signaler</Bouton>
              <Bouton icone="cadenas" onClick={() => void faire(`Tu as bloqué ${choisi.pseudo}`, 'bloquer', { qui: choisi.id, oui: true })()}>Bloquer {choisi.pseudo}</Bouton>
              <p className="px-1 pt-1 text-[15px] text-encre-2">{choisi.pseudo} ne saura pas que ça vient de toi. Une personne bloquée ne voit plus rien de toi, et toi rien d’elle.</p>
            </>}
          </div>
        </Feuille>
      )}
    </Section>
  )
}
