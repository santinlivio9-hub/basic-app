import { useState } from 'react'
import { Link } from 'react-router'
import { ARTICLES, COLLECTIONS, collectionsDe, objetBoutique, possede, tenueDuMois, visible, type Objet } from '../../catalogue/boutique.ts'
import { useAcces } from '../../db/acces.tsx'
import { useDonnees } from '../../db/donnees.tsx'
import { euros, JOURS_RENONCER } from '../../domaine/premium.ts'
import type { Tenue } from '../../mascotte/garderobe.ts'
import { EnTete, Ligne, PageSecondaire, Repere, Section } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { etatObjet, FicheObjet } from './FicheObjet.tsx'
import { ImageObjet } from './ImageObjet.tsx'

export default function Boutique() {
  const a = useAcces()
  const { perso } = useDonnees().mascotte
  const [choisi, choisir] = useState<Objet | null>(null)
  const lire = (o: Objet) => objetBoutique(o.id, a.config)!
  const tenues = COLLECTIONS.map(lire).filter((o) => visible(o.id, a))
  const articles = ARTICLES.map(lire).filter((o) => visible(o.id, a))
  const avecPremium = articles.filter((o) => o.mode === 'premium')
  const seuls = articles.filter((o) => o.mode === 'payant' && !collectionsDe(o.id).length)
  const mois = tenueDuMois(a.config, Date.now())
  return (
    <PageSecondaire>
      <EnTete titre="Boutique" retour="/profil" />
      {!a.premium && (
        <Link to="/premium" className="heros flex items-center gap-3 appuyable">
          <Icone nom="couronne" taille={34} strokeWidth={2.1} className="shrink-0" />
          <span className="min-w-0 flex-1"><span className="block text-[22px] leading-tight font-extrabold">Premium</span><span className="block text-[15px] font-semibold">Coach, statistiques, décors et une tenue offerte par mois</span></span>
          <Icone nom="suivant" taille={20} strokeWidth={2.6} className="shrink-0" />
        </Link>
      )}
      {mois && (
        <button type="button" onClick={() => choisir(lire(mois))} className={`touche-carte mt-3 flex w-full items-center gap-3 overflow-hidden rounded-l text-left ${a.premium ? 'mt-0!' : ''}`}>
          <span className="vitrine grid w-[112px] shrink-0 place-items-center py-2"><ImageObjet o={mois} perso={perso} className="w-[84px]" /></span>
          <span className="min-w-0 flex-1 py-3 pr-4"><span className="block text-[15px] font-semibold text-or">Tenue du mois</span><span className="block text-[20px] leading-tight font-extrabold">{mois.nom}</span><span className="mt-1 block text-[15px] text-encre-2">{a.premium ? 'Offerte, elle reste à toi' : 'Offerte aux abonnés, à garder pour toujours'}</span></span>
        </button>
      )}
      <Section titre="Tenues exclusives">
        <ul className="grid grid-cols-2 gap-3">
          {tenues.map((o) => (
            <li key={o.id}>
              <button type="button" onClick={() => choisir(o)} className="touche-carte flex w-full flex-col overflow-hidden rounded-l text-left">
                <span className="vitrine grid w-full place-items-center px-4 pt-3 pb-1"><ImageObjet o={o as Objet & { tenue: Tenue }} perso={perso} className="w-full max-w-[150px]" /></span>
                <span className="flex w-full flex-wrap items-baseline justify-between gap-x-2 px-3.5 pt-2 pb-3"><span className="font-bold">{o.nom}</span><Etat o={o} /></span>
              </button>
            </li>
          ))}
        </ul>
      </Section>
      <Rangee titre="Compris dans le Premium" l={avecPremium} onChoisir={choisir} />
      <Rangee titre="À l’unité" l={seuls} onChoisir={choisir} />
      <p className="mt-5 px-1 text-[15px] text-encre-2">Tout ce qui était déjà dans la garde-robe reste gratuit. {a.vente ? `Une tenue achetée reste à toi, à partir de ${euros(Math.min(...[...tenues, ...articles].filter((o) => o.mode === 'payant').map((o) => o.prix)))}. Tu peux aussi la demander à Livio.` : 'Le paiement n’est pas ouvert : tu fais une demande, Livio offre.'}</p>
      {(!!a.vente || !!a.achats.length) && (
        <div className="groupe mt-4">
          <Ligne vers="/boutique/achats" debut={<Repere icone="sac" ton="violet" />} titre="Mes achats" detail={`Reçus, et ${JOURS_RENONCER} jours pour changer d’avis`} />
          <Ligne vers="/boutique/conditions" debut={<Repere icone="note" ton="gris" />} titre="Conditions de vente et vendeur" />
        </div>
      )}
      {choisi && <FicheObjet o={choisi} perso={perso} onFermer={() => choisir(null)} onChoisir={choisir} />}
    </PageSecondaire>
  )
}

function Etat({ o }: { o: Objet }) {
  const a = useAcces()
  const aToi = possede(o.id, a)
  return <span className={`flex items-center gap-1 text-[15px] font-semibold ${aToi ? 'text-accent-texte' : 'text-encre-2'}`}>{aToi ? <Icone nom="valide" taille={16} strokeWidth={3} /> : o.mode === 'premium' && <Icone nom="couronne" taille={16} />}{etatObjet(o, a)}</span>
}

function Rangee({ titre, l, onChoisir }: { titre: string; l: Objet[]; onChoisir: (o: Objet) => void }) {
  const { perso } = useDonnees().mascotte
  if (!l.length) return null
  return (
    <Section titre={titre}>
      <ul className="grid grid-cols-3 gap-2.5">
        {l.map((o) => (
          <li key={o.id} className="flex">
            <button type="button" onClick={() => onChoisir(o)} className="touche-carte flex w-full flex-col overflow-hidden rounded-m text-center">
              <span className="vitrine block w-full p-1"><ImageObjet o={o} perso={perso} /></span>
              <span className="grid flex-1 place-items-center px-1.5 pt-1.5 text-[13px] leading-tight font-semibold hyphens-auto" lang="fr">{o.nom}</span>
              <span className="grid place-items-center pt-0.5 pb-2"><Etat o={o} /></span>
            </button>
          </li>
        ))}
      </ul>
    </Section>
  )
}
