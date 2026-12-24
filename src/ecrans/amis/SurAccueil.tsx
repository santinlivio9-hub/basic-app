import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { VueAmis } from '../../amis/amis.ts'
import { Visage } from '../../amis/Visage.tsx'
import { aVoir, depuisPeu, seriesAmi } from '../../domaine/amis.ts'
import { dureeLisible } from '../../domaine/chrono.ts'
import { nomLocal } from '../../essai.ts'
import { Bouton, BoutonIcone, Ligne, Repere, Section } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'

/** Les amis en haut de l'accueil, avec le nombre de choses à voir. */
export function BoutonAmis({ v }: { v: VueAmis }) {
  const n = aVoir(v.e)
  return (
    <Link to="/amis" aria-label={n ? `Amis, ${n} à voir` : 'Amis'} className="touche relative grid size-12 shrink-0 place-items-center rounded-full">
      <Icone nom="amis" />
      {n > 0 && <span data-univers="amis" aria-hidden="true" className="plein tab absolute -top-1 -right-1 grid h-[22px] min-w-[22px] place-items-center rounded-full px-1 text-[13px] leading-none font-bold">{n > 9 ? '9+' : n}</span>}
    </Link>
  )
}

const CLE = nomLocal('fonte-amis-plus-tard')
const lire = () => { try { return localStorage.getItem(CLE) === 'oui' } catch { return false } }

/** Une fois, à qui a un compte sans avoir activé les amis. */
export function InvitationAmis({ v }: { v: VueAmis }) {
  const nav = useNavigate()
  const [tard, attendre] = useState(lire)
  if (tard || !v.connecte || !v.e || v.e.moi) return null
  return (
    <section aria-label="Amis" data-univers="amis" className="carte relative mt-3 pr-12!">
      <div className="flex items-start gap-3"><Repere icone="amis" ton="violet" /><div className="min-w-0 flex-1"><h2 className="text-[20px]">Ajoute tes potes</h2><p className="mt-0.5 text-[15px] leading-snug text-encre-2">Vois leurs séances et leurs records, dis-leur bravo. Jamais le poids ni les repas.</p></div></div>
      <Bouton variante="principal" icone="amis" className="mt-3 w-full" onClick={() => void nav('/amis')}>Activer les amis</Bouton>
      <BoutonIcone nu icone="croix" nom="Plus tard" className="absolute top-1 right-1" onClick={() => { try { localStorage.setItem(CLE, 'oui') } catch { /* navigation privée */ } attendre(true) }} />
    </section>
  )
}

/** Les deux dernières séances des amis, et une demande qui attend. */
export function SectionAmis({ v, t }: { v: VueAmis; t: number }) {
  const { e } = v
  if (!e?.moi || (!e.fil.length && !e.recues.length)) return null
  const qui = new Map(e.amis.map((a) => [a.id, a]))
  const r = e.recues[0]
  return (
    <Section titre="Tes amis" ton="violet" icone="amis" droite={<Link to="/amis" className="cible font-semibold text-violet">Tout voir</Link>}>
      <div className="groupe">
        {r && <Ligne vers="/amis" debut={<Visage p={r} />} titre={e.recues.length > 1 ? `${e.recues.length} demandes d’ami` : `${r.pseudo} veut t’ajouter`} detail="Appuie pour répondre" />}
        {e.fil.slice(0, 2).map((s) => { const p = qui.get(s.qui); return p && <Ligne key={s.qui + s.id} vers={`/amis/${s.qui}/${encodeURIComponent(s.id)}`} debut={<Visage p={p} />} titre={`${p.pseudo}, ${s.nom || 'séance'}`} detail={[depuisPeu(s.fin ?? s.debut, t), s.fin && dureeLisible(s.fin - s.debut), `${seriesAmi(s)} séries`].filter(Boolean).join(', ')} /> })}
      </div>
    </Section>
  )
}
