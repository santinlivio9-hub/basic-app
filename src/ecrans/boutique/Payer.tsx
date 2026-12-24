import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { contenu, objetBoutique, possede } from '../../catalogue/boutique.ts'
import { messageErreur } from '../../compte/serveur.ts'
import { useAcces } from '../../db/acces.tsx'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { ageDe, jourDe } from '../../domaine/nutrition.ts'
import { euros, JOURS_RENONCER } from '../../domaine/premium.ts'
import { Bouton, Coche, EnTete, Erreur, Ligne, PageSecondaire, PiedDePage, Repere, Vide } from '../../ui/base.tsx'
import { payerObjet } from './achat.ts'
import { ImageObjet } from './ImageObjet.tsx'

function Accord({ actif, onChange, children }: { actif: boolean; onChange: (v: boolean) => void; children: string }) {
  return <button type="button" role="checkbox" aria-checked={actif} onClick={() => onChange(!actif)} className="flex min-h-15 w-full items-center gap-3 px-4 py-3 text-left leading-snug font-semibold"><Coche actif={actif} /><span className="min-w-0 flex-1">{children}</span></button>
}

/** Ce qu'on achète, son prix et ses droits, avant la page de paiement. Rien n'est coché d'avance. */
export default function Payer() {
  const a = useAcces()
  const nav = useNavigate()
  const { perso } = useDonnees().mascotte
  const [params] = useSearchParams()
  const naissance = useLiveQuery(async () => (await db.compte.get('compte'))?.fiche?.naissance ?? null)
  const [conditions, accepter] = useState(false)
  const [parents, accorder] = useState(false)
  const [part, partir] = useState(false)
  const [erreur, dire] = useState('')
  const o = objetBoutique(params.get('objet') ?? '', a.config)
  if (!o || o.mode !== 'payant' || !a.vente || possede(o.id, a)) {
    return (
      <PageSecondaire>
        <EnTete titre="Acheter" retour="/boutique" />
        <Vide titre={!o || o.mode !== 'payant' ? 'Cet article n’est pas en vente' : a.vente ? 'Tu l’as déjà' : 'Le paiement n’est pas ouvert'}><Link to="/boutique" className="font-semibold text-accent-texte underline">Retour à la boutique</Link></Vide>
      </PageSecondaire>
    )
  }
  const mineur = !!naissance && ageDe(naissance, jourDe(Date.now())) < 18
  const n = o.tenue ? contenu(o.tenue.habits).length : 0
  const payer = async () => {
    if (part) return
    if (!conditions || (mineur && !parents)) return dire(conditions ? 'Avant 18 ans, il faut l’accord de tes parents.' : 'Coche les conditions de vente pour continuer.')
    dire('')
    partir(true)
    try { await payerObjet(o.id, parents) } catch (e) { dire(messageErreur(e)); partir(false) }
  }
  return (
    <PageSecondaire>
      <EnTete titre="Avant de payer" retour="/boutique" />
      {a.vente === 'essai' && (
        <section className="carte mb-3" aria-label="Essai">
          <p className="font-bold">Essai : rien ne sera débité</p>
          <p className="mt-1 text-[15px] text-encre-2">Sur la page de paiement, tape la fausse carte <span className="tab font-semibold whitespace-nowrap text-encre">4242 4242 4242 4242</span>, une date à venir et trois chiffres au hasard. N’y mets jamais ta vraie carte.</p>
        </section>
      )}
      <div className="carte flex items-center gap-4">
        <span className="vitrine grid w-24 shrink-0 place-items-center overflow-hidden rounded-m p-1.5"><ImageObjet o={o} perso={perso} className="w-20" /></span>
        <span className="min-w-0 flex-1"><span className="block text-[20px] leading-tight font-extrabold">{o.nom}</span><span className="block text-[15px] text-encre-2">{o.tenue ? `Tenue entière, ${n} ${n > 1 ? 'articles exclusifs' : 'article exclusif'}` : 'Un article'}</span><span className="chiffres mt-1.5 block text-[26px]">{euros(o.prix)}</span><span className="block text-[15px] text-encre-2">Toutes taxes comprises, payé une seule fois</span></span>
      </div>
      {/* L’accord avant le détail : sinon il reste caché derrière le bouton. */}
      <div className="groupe mt-3">
        <Ligne vers="/boutique/conditions" debut={<Repere icone="note" ton="gris" />} titre="Lire les conditions de vente" />
        <Accord actif={conditions} onChange={accepter}>J’ai lu et j’accepte les conditions de vente.</Accord>
        {mineur && <Accord actif={parents} onChange={accorder}>J’ai moins de 18 ans : mes parents sont d’accord pour cet achat.</Accord>}
      </div>
      <div className="groupe mt-3">
        <Ligne debut={<Repere icone="cintre" ton="violet" />} titre="À toi tout de suite" detail="Un contenu numérique pour ta mascotte, dans Rato Track. Il suit ton compte et marche ensuite sans réseau." />
        <Ligne debut={<Repere icone="retablir" ton="vert" />} titre={`${JOURS_RENONCER} jours pour changer d’avis`} detail="Tu rends l’achat depuis « Mes achats », sans donner de raison. Tu es remboursé en entier." />
        <Ligne debut={<Repere icone="cadenas" ton="gris" />} titre="Carte jamais vue par l’appli" detail="On paie sur la page sécurisée de Stripe." />
      </div>
      <PiedDePage>
        {erreur && <Erreur>{erreur}</Erreur>}
        <Bouton variante="principal" className="min-h-[60px] w-full text-lg" disabled={part} onClick={() => void payer()}>{part ? 'Ouverture du paiement…' : `Payer ${euros(o.prix)}`}</Bouton>
        <Bouton variante="discret" className="mt-1 w-full" onClick={() => void nav('/boutique')}>Pas maintenant</Bouton>
      </PiedDePage>
    </PageSecondaire>
  )
}
