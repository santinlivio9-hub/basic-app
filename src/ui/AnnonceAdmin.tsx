import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { useAcces } from '../db/acces.tsx'
import { db } from '../db/base.ts'
import { annoncesVisibles } from '../domaine/premium.ts'
import { nomLocal } from '../essai.ts'
import { imageDefaut } from '../mascotte/Portrait.tsx'
import { BoutonIcone } from './base.tsx'

const CLE = nomLocal('fonte-annonces-vues')
const lireVues = (): number[] => { try { const l: unknown = JSON.parse(localStorage.getItem(CLE) ?? '[]'); return Array.isArray(l) ? l.filter((x) => typeof x === 'number') : [] } catch { return [] } }

/** Message de l'administrateur, une fois : fermé, il ne revient pas sur ce téléphone. */
export function AnnonceAdmin({ t }: { t: number }) {
  const a = useAcces()
  const [vues, voir] = useState(lireVues)
  const l = useLiveQuery(async () => (await db.compte.get('compte'))?.droits?.annonces ?? [])
  const x = annoncesVisibles(l, a.premium, vues, t)[0]
  if (!x) return null
  const fermer = () => {
    const n = [...vues, x.id].slice(-50)
    try { localStorage.setItem(CLE, JSON.stringify(n)) } catch { /* navigation privée */ }
    voir(n)
  }
  return (
    <section aria-label="Message de Livio" className="carte mb-3 flex items-start gap-3">
      <img src={imageDefaut('livio', 'tete')} alt="" width={192} height={192} className="size-12 shrink-0 rounded-full bg-surface-3" />
      <div className="min-w-0 flex-1"><h2 className="text-[18px] wrap-break-word">{x.titre}</h2><p className="mt-0.5 text-[15px] whitespace-pre-line wrap-break-word text-encre-2">{x.texte}</p></div>
      <BoutonIcone nu icone="croix" nom="Fermer le message" className="-mt-2 -mr-3" onClick={fermer} />
    </section>
  )
}
