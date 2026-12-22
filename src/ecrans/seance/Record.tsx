import { useEffect } from 'react'
import { nombreFr } from '../../domaine/crans.ts'
import { texteRecord, type RecordBattu } from '../../domaine/records.ts'
import type { Charge } from '../../domaine/types.ts'
import { Feuille } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { ExplicationRM, TableauCharges } from '../records/TableauCharges.tsx'

/** Annonce posée par-dessus le haut de la séance, quelques secondes. Rien ne bouge en dessous, un appui la ferme. */
export function AnnonceRecord({ records, onFermer }: { records: RecordBattu[]; onFermer: () => void }) {
  useEffect(() => {
    const t = setTimeout(onFermer, 6000)
    return () => clearTimeout(t)
    // Un nouveau record relance le délai, pas un nouveau rendu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records])
  return (
    <div role="status" data-univers="records" className="fixed inset-x-3 top-[calc(env(safe-area-inset-top)+6px)] z-40 mx-auto max-w-[616px] animate-[descend_240ms_var(--ease-net)]">
      <button type="button" onClick={onFermer} className="heros flex w-full items-center gap-3.5 py-3.5! text-left">
        <Icone nom="record" taille={44} fill="currentColor" strokeWidth={1.4} />
        <span className="min-w-0 flex-1">
          <span className="block text-[22px] leading-tight font-extrabold">{records.length > 1 ? `${records.length} records battus` : 'Record battu'}</span>
          {records.map((r) => <span key={r.type} className="tab block text-[15px] leading-snug font-medium">{texteRecord(r)}</span>)}
        </span>
      </button>
    </div>
  )
}

export function FeuilleRM({ serie, texte, meilleur, crans, nom, onFermer, onChoisir }: { serie: number; texte: string | null; meilleur: number; crans: Charge[]; nom: string; onFermer: () => void; onChoisir?: (reps: number, charge: Charge) => void }) {
  return (
    <Feuille ouvert titre="1RM et charges conseillées" onFermer={onFermer}>
      <div data-univers="records">
        <dl className="mb-4 grid grid-cols-2 gap-3">
          <div className="carte"><dt className="text-[15px] font-semibold text-or">Cette série</dt><dd className="chiffres text-[34px] leading-tight">{serie ? nombreFr(serie, 0) : '–'}<span className="text-[17px] font-medium text-encre-2"> kg</span></dd><dd className="text-[15px] text-encre-2">{texte ?? 'Plus de 12 rép.'}</dd></div>
          <div className="carte"><dt className="text-[15px] font-semibold text-or">Ton meilleur</dt><dd className="chiffres text-[34px] leading-tight">{meilleur ? nombreFr(meilleur, 0) : '–'}<span className="text-[17px] font-medium text-encre-2"> kg</span></dd><dd className="text-[15px] text-encre-2">{meilleur ? 'séries validées' : 'Pas encore de série'}</dd></div>
        </dl>
        {onChoisir && <p className="mb-2 px-1 text-[15px] text-encre-2">Touche une ligne pour remplir la série {nom}.</p>}
        <TableauCharges rm={Math.max(serie, meilleur)} crans={crans} onChoisir={onChoisir} />
        <ExplicationRM />
      </div>
    </Feuille>
  )
}
