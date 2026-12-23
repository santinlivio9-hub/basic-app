import { useState } from 'react'
import { denoter, majCarte, noterCarte } from '../../db/messages.ts'
import type { Message } from '../../db/types.ts'
import type { Carte } from '../../domaine/ia.ts'
import { additionner, pour, REPAS } from '../../domaine/nutrition.ts'
import { annoncer } from '../../ui/Annonces.tsx'
import { AVerifier, Bouton, BoutonIcone, Feuille, Segments } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { Quantite } from '../manger/Quantite.tsx'
import { CHOIX_REPAS, entier } from '../manger/useNutrition.ts'

/** Un repas compris : on corrige chaque ligne, puis on valide. Rien n'est au carnet avant. */
export function CarteRepas({ q, carte, jour, portion, onNote }: { q: Message; carte: Carte; jour: string; portion: (id: string) => { nom: string; g: number } | undefined; onNote: (c: Carte) => void }) {
  const [ligne, ouvrir] = useState<number | null>(null)
  const note = !!q.fait, total = additionner(carte.plats.map((p) => pour(p, p.grammes)))
  const estime = carte.plats.some((p) => !p.id), p = ligne === null ? undefined : carte.plats[ligne]
  const changer = (c: Partial<Carte>) => void majCarte(q.id, { ...carte, ...c })
  return (
    <section aria-label="Repas à vérifier" data-univers="nutrition" className="groupe mt-2 mb-1 w-full max-w-[420px]">
      <ul>
        {carte.plats.map((x, i) => (
          <li key={`${i}${x.nom}`}>
            <button type="button" disabled={note} aria-label={`Corriger ${x.nom}`} onClick={() => ouvrir(i)} className="flex min-h-12 w-full items-center gap-2.5 px-4 py-2 text-left active:bg-surface-2">
              <span className="min-w-0 flex-1 leading-snug">{x.nom} <span className="tab text-encre-2">{entier(x.grammes)} g</span></span>
              <span className="tab shrink-0 text-encre-2">{x.id ? '' : '≈ '}{entier(pour(x, x.grammes).kcal)}</span>
              {!note && <Icone nom="crayon" taille={18} className="shrink-0 text-encre-2" />}
            </button>
          </li>
        ))}
      </ul>
      <div className="px-4 pt-3 pb-4">
        <p className="flex items-baseline justify-between gap-3"><span className="tab text-[15px] text-encre-2">{entier(total.p)} g prot., {entier(total.g)} g gluc., {entier(total.l)} g lip.</span><span className="shrink-0"><span className="chiffres text-[26px]">{entier(total.kcal)}</span> <span className="text-[14px] text-encre-2">kcal</span></span></p>
        {estime && !note && <AVerifier className="mt-2 text-[15px] leading-snug text-encre-2">« ≈ » : valeur estimée, absente du catalogue.</AVerifier>}
        {note ? (
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 font-semibold"><Icone nom="valide" taille={20} strokeWidth={2.8} className="text-accent-texte" />Noté {REPAS[carte.repas].vers}{carte.hier ? ', hier' : ''}</p>
            <Bouton className="px-4!" onClick={() => void denoter(q.id)}>Annuler</Bouton>
          </div>
        ) : (
          <>
            <div className="mt-3"><Segments nom="Repas" valeur={carte.repas} options={CHOIX_REPAS} onChange={(repas) => changer({ repas })} /></div>
            <Bouton variante="principal" icone="valide" className="mt-3 min-h-14 w-full" disabled={!carte.plats.length} onClick={() => void noterCarte(q.id, jour).then((c) => c && onNote(c))}>Noter{carte.hier ? ' pour hier' : ''}</Bouton>
          </>
        )}
      </div>
      {p && ligne !== null && <Ligne key={ligne} titre={p.nom} grammes={p.grammes} macros={p} portion={p.id ? portion(p.id) : undefined} onFermer={() => ouvrir(null)}
        onRetirer={() => { changer({ plats: carte.plats.filter((_, i) => i !== ligne) }); annoncer(`Retiré : ${p.nom}`, () => void majCarte(q.id, carte)) }} onGarder={(grammes) => changer({ plats: carte.plats.map((x, i) => (i === ligne ? { ...x, grammes } : x)) })} />}
    </section>
  )
}

function Ligne({ titre, grammes: depart, macros, portion, onFermer, onRetirer, onGarder }: { titre: string; grammes: number; macros: Parameters<typeof Quantite>[0]['macros']; portion: { nom: string; g: number } | undefined; onFermer: () => void; onRetirer: () => void; onGarder: (g: number) => void }) {
  const [grammes, peser] = useState(depart)
  return (
    <Feuille ouvert titre={titre} onFermer={onFermer} pied={
      <div className="flex gap-2.5">
        <BoutonIcone icone="corbeille" nom="Retirer" className="size-[56px]! text-alerte" onClick={() => { onRetirer(); onFermer() }} />
        <Bouton variante="principal" className="min-h-14 flex-1" onClick={() => { onGarder(grammes); onFermer() }}>Valider</Bouton>
      </div>
    }>
      <Quantite macros={macros} {...(portion && { portion })} grammes={grammes} onChange={peser} />
    </Feuille>
  )
}
