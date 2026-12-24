import { useState } from 'react'
import type { Vendeur } from '../compte/serveur.ts'
import { annoncer } from '../ui/Annonces.tsx'
import { Bouton, Champ, Erreur, Interrupteur, Section, Zone } from '../ui/base.tsx'
import { Icone } from '../ui/icones.tsx'
import { useFaire, type Rate } from './commun.ts'
import { enregistrerVendeur, reglerEssai, type EtatVente } from './serveur.ts'

const VIDE: Vendeur = { nom: '', adresse: '', email: '', telephone: '', siret: '', mediateur: '' }
const NOMS: Record<keyof Vendeur, string> = { nom: 'nom', adresse: 'adresse', email: 'e-mail', telephone: 'téléphone', siret: 'SIRET', mediateur: 'médiateur' }

function Etape({ fait, titre, children }: { fait: boolean; titre: string; children: string }) {
  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${fait ? 'plein' : 'border-2 border-encre-2'}`}>{fait && <Icone nom="valide" taille={17} strokeWidth={3} />}</span>
      <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{titre}<span className="sr-only">{fait ? ' : fait' : ' : à faire'}</span></span><span className="block text-[15px] leading-snug text-encre-2">{children}</span></span>
    </li>
  )
}

/** Vendre les tenues et les articles : l'essayer sans argent, puis ce qu'il faut pour de vrai. */
export function Vente({ etat, rate, actif, onActif, onEtat }: { etat: EtatVente; rate: Rate; actif: boolean; onActif: (v: boolean) => void; onEtat: (e: EtatVente) => void }) {
  const { cle, webhook, testeur, stripe } = etat
  const [f, ecrire] = useState<Vendeur>({ ...VIDE, ...etat.vendeur })
  const [ouvert, ouvrir] = useState(false)
  const { occupe, erreur, faire } = useFaire(rate)
  const manque = (Object.keys(NOMS) as (keyof Vendeur)[]).filter((k) => !etat.vendeur[k])
  const champ = (k: keyof Vendeur) => ({ valeur: f[k], onChange: (v: string) => ecrire({ ...f, [k]: v }) })
  return (
    <Section titre="Vendre tenues et articles" droite={actif ? 'Ouvert' : 'Fermé'}>
      <p className="mb-3 px-1 text-[15px] text-encre-2">Tant que c’est fermé, les gens te demandent et tu offres. Une fois ouvert, « Demander à Livio » reste à côté d’« Acheter », et tu peux toujours offrir.</p>
      <div className="groupe">
        {cle === 'reelle'
          ? <Interrupteur actif={actif} onChange={(v) => (stripe || !v ? onActif(v) : annoncer('Il manque encore une étape, juste en dessous'))} titre="Vendre pour de vrai" detail={stripe ? 'De vraies cartes, de l’argent réel. Enregistre en bas de page.' : 'Bloqué : une étape manque ci-dessous.'} />
          : <Interrupteur actif={testeur} onChange={(oui) => (oui && cle === 'absente' ? annoncer('Il faut d’abord la clé d’essai de Stripe') : void faire(async () => { onEtat(await reglerEssai(oui)); annoncer(oui ? 'Essai ouvert, pour ton compte seulement' : 'Essai fermé, achats d’essai effacés') }))} titre="Essayer avec mon compte" detail={cle === 'absente' ? 'Il faut d’abord la clé d’essai de Stripe, ci-dessous.' : `Fausse carte, aucun argent. ${testeur ? 'Dans Rato Test, les articles payants se referment pour toi. Coupe pour tout retrouver.' : 'Les autres ne voient aucun changement.'}`} />}
      </div>
      {erreur && <Erreur>{erreur}</Erreur>}

      <h3 className="mt-5 mb-2 px-1 font-bold">Pour essayer</h3>
      <ol className="groupe">
        <Etape fait={cle !== 'absente'} titre="Clé d’essai de Stripe">Crée un compte sur stripe.com, copie la clé secrète qui commence par sk_test_, puis colle-la dans Supabase, Edge Functions, Secrets, sous le nom STRIPE_SECRET_KEY.</Etape>
        <Etape fait={testeur} titre="Ouvrir l’essai">Avec l’interrupteur ci-dessus, puis achète dans la boutique de Rato Test.</Etape>
      </ol>

      <h3 className="mt-5 mb-2 px-1 font-bold">Pour vendre pour de vrai</h3>
      <ol className="groupe">
        <Etape fait={!!etat.vendeur.siret} titre="Une activité déclarée">Fabriquer pour vendre demande un SIRET, même pour de petites sommes. La micro-entreprise se déclare gratuitement sur formalites.entreprises.gouv.fr.</Etape>
        <Etape fait={cle === 'reelle'} titre="Clé réelle de Stripe">Elle commence par sk_live_ et remplace la clé d’essai dans STRIPE_SECRET_KEY.</Etape>
        <Etape fait={webhook} titre="Confirmation de Stripe">Dans Stripe, Webhooks, ajoute l’adresse de la fonction « paiement », puis colle son secret (whsec_) dans STRIPE_WEBHOOK_SECRET.</Etape>
        <Etape fait={!manque.length} titre="Informations du vendeur">{manque.length ? `Il manque : ${manque.map((k) => NOMS[k]).join(', ')}.` : 'Complètes. Elles s’affichent à l’ouverture de la vente.'}</Etape>
      </ol>

      {!ouvert ? <Bouton icone="crayon" className="mt-3 w-full" onClick={() => ouvrir(true)}>Remplir les informations du vendeur</Bouton> : (
        <form className="carte mt-3" onSubmit={(e) => { e.preventDefault(); void faire(async () => { onEtat(await enregistrerVendeur(f)); annoncer('Informations enregistrées'); ouvrir(false) }) }}>
          <p className="mb-4 text-[15px] text-encre-2">La loi demande de les montrer aux acheteurs. Elles deviennent publiques à l’ouverture de la vente, pas avant. Si tu ne veux pas afficher ton adresse, une domiciliation la remplace.</p>
          <Champ nom="Nom et prénom" {...champ('nom')} autoComplete="name" />
          <Zone nom="Adresse" lignes={2} {...champ('adresse')} />
          <Champ nom="E-mail de contact" {...champ('email')} type="email" inputMode="email" />
          <Champ nom="Téléphone" {...champ('telephone')} type="tel" inputMode="tel" />
          <Champ nom="SIRET" {...champ('siret')} inputMode="numeric" aide="14 chiffres" />
          <Zone nom="Médiateur de la consommation" lignes={2} {...champ('mediateur')} placeholder="Nom, adresse et site" />
          <div className="grid grid-cols-2 gap-2"><Bouton onClick={() => { ecrire({ ...VIDE, ...etat.vendeur }); ouvrir(false) }}>Annuler</Bouton><Bouton type="submit" variante="principal" disabled={occupe}>{occupe ? 'Un instant…' : 'Enregistrer'}</Bouton></div>
        </form>
      )}
    </Section>
  )
}
