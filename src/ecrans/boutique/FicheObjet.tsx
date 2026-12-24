import { useNavigate } from 'react-router'
import { contenu, manquants, objetBoutique, ouvert, possede, type Objet } from '../../catalogue/boutique.ts'
import { useAcces } from '../../db/acces.tsx'
import { euros, type Acces } from '../../domaine/premium.ts'
import type { Perso } from '../../mascotte/garderobe.ts'
import { Bouton, Feuille, Ligne } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { ImageObjet } from './ImageObjet.tsx'
import { useObtenir } from './obtenir.ts'

/** « À toi », un prix, ou « Avec le Premium ». */
export const etatObjet = (o: Objet, a: Acces): string => (possede(o.id, a) ? 'À toi' : o.mode === 'premium' ? 'Premium' : a.demandes.has(o.id) ? 'Demandé' : euros(o.prix))

/** Bouton qui fait ce qu'il dit : porter, payer, demander, ou passer au Premium. */
export function BoutonObjet({ o, className = '' }: { o: Objet; className?: string }) {
  const a = useAcces()
  const nav = useNavigate()
  const { payer, demander, occupe } = useObtenir()
  const c = `min-h-14 w-full ${className}`
  if (possede(o.id, a)) return null
  if (o.mode === 'premium') return <Bouton variante="principal" icone="couronne" className={c} onClick={() => void nav('/premium')}>Voir le Premium</Bouton>
  if (!a.compte) return <Bouton variante="principal" className={c} onClick={() => void nav('/moi/compte')}>Créer mon compte pour l’obtenir</Bouton>
  const demande = a.demandes.has(o.id)
    ? <p className="flex min-h-14 items-center justify-center gap-2 font-semibold"><Icone nom="horloge" className="text-accent-texte" />Demandé à Livio, réponse à venir</p>
    : <Bouton variante={a.vente ? 'second' : 'principal'} icone={a.vente ? 'cadeau' : undefined} className={c} disabled={!!occupe} onClick={() => demander(o.id)}>Demander à Livio</Bouton>
  if (!a.vente) return demande
  return <div className="grid gap-2"><Bouton variante="principal" className={c} onClick={() => payer(o.id)}>Acheter, {euros(o.prix)}</Bouton>{demande}</div>
}

export function FicheObjet({ o, perso, onFermer, onChoisir }: { o: Objet; perso: Perso; onFermer: () => void; onChoisir: (o: Objet) => void }) {
  const a = useAcces()
  const nav = useNavigate()
  const articles = o.tenue ? contenu(o.tenue.habits).map((id) => objetBoutique(id, a.config)!) : []
  const reste = o.tenue ? manquants(o.tenue.habits, a).length : 0
  const aToi = possede(o.id, a)
  return (
    <Feuille ouvert titre={o.nom} onFermer={onFermer} pied={<div className="grid gap-2"><BoutonObjet o={o} /><Bouton icone="cintre" variante={aToi ? 'principal' : 'second'} className="min-h-14 w-full" onClick={() => void nav(`/mascotte/tenue?essai=${encodeURIComponent(o.id)}`)}>{aToi ? 'Mettre' : 'Essayer en 3D'}</Bouton></div>}>
      <div className="vitrine mx-auto mb-4 grid place-items-center overflow-hidden rounded-l p-3"><ImageObjet o={o} perso={perso} className={o.tenue ? 'w-[210px]' : 'w-[170px]'} /></div>
      <p className="px-1"><strong className="chiffres text-[24px]">{aToi ? 'À toi' : o.mode === 'premium' ? 'Avec le Premium' : euros(o.prix)}</strong>{!aToi && o.mode === 'payant' && !a.vente && <span className="block text-[15px] text-encre-2">Le paiement n’est pas ouvert : c’est Livio qui offre les tenues.</span>}</p>
      {!!articles.length && (
        <>
          <p className="mt-3 mb-2 px-1 text-[15px] text-encre-2">{articles.length} articles exclusifs{!aToi && reste < articles.length ? `, il t’en manque ${reste}` : ''}. Chacun se porte aussi avec le reste de ta garde-robe.</p>
          <div className="groupe">{articles.map((x) => <Ligne key={x.id} onClick={() => onChoisir(x)} debut={<ImageObjet o={x} perso={perso} className="w-12 shrink-0" />} titre={x.nom} detail={ouvert(x.id, a) ? 'À toi' : etatObjet(x, a)} />)}</div>
        </>
      )}
    </Feuille>
  )
}
