import { useEffect, useState, type ReactNode } from 'react'
import { lireVendeur, messageErreur, type Vendeur } from '../../compte/serveur.ts'
import { JOURS_RENONCER } from '../../domaine/premium.ts'
import { Bouton, EnTete, Erreur, PageSecondaire, Section } from '../../ui/base.tsx'

// Un changement ici change aussi la date `CONDITIONS` de `supabase/functions/paiement/noyau.ts` : elle part avec chaque paiement.
const VERSION = '24 décembre 2026'

const Texte = ({ titre, children }: { titre: string; children: ReactNode }) => <Section titre={titre}><div className="carte grid gap-2.5 leading-relaxed">{children}</div></Section>
const Info = ({ nom, children }: { nom: string; children: ReactNode }) => <div><dt className="text-[15px] text-encre-2">{nom}</dt><dd className="font-semibold break-words whitespace-pre-line">{children}</dd></div>

/** Texte imposé par l'annexe de l'article D. 211-3 du code de la consommation (décret n° 2022-946) : ne pas le reformuler. */
const GARANTIE = [
  'Le consommateur dispose d’un délai de deux ans à compter de la fourniture du contenu numérique ou du service numérique pour obtenir la mise en œuvre de la garantie légale de conformité en cas d’apparition d’un défaut de conformité. Durant un délai d’un an à compter de la date de fourniture, le consommateur n’est tenu d’établir que l’existence du défaut de conformité et non la date d’apparition de celui-ci.',
  'La garantie légale de conformité emporte obligation de fournir toutes les mises à jour nécessaires au maintien de la conformité du contenu numérique ou du service numérique.',
  'La garantie légale de conformité donne au consommateur droit à la mise en conformité du contenu numérique ou du service numérique sans retard injustifié suivant sa demande, sans frais et sans inconvénient majeur pour lui.',
  'Le consommateur peut obtenir une réduction du prix en conservant le contenu numérique ou le service numérique ou il peut mettre fin au contrat en se faisant rembourser intégralement contre renoncement au contenu numérique ou au service numérique, si :\n1° Le professionnel refuse de mettre le contenu numérique ou le service numérique en conformité ;\n2° La mise en conformité du contenu numérique ou du service numérique est retardée de manière injustifiée ;\n3° La mise en conformité du contenu numérique ou du service numérique ne peut intervenir sans frais imposés au consommateur ;\n4° La mise en conformité du contenu numérique ou du service numérique occasionne un inconvénient majeur pour le consommateur ;\n5° La non-conformité du contenu numérique ou du service numérique persiste en dépit de la tentative de mise en conformité du professionnel restée infructueuse.',
  'Le consommateur a également droit à une réduction du prix ou à la résolution du contrat lorsque le défaut de conformité est si grave qu’il justifie que la réduction du prix ou la résolution du contrat soit immédiate. Le consommateur n’est alors pas tenu de demander la mise en conformité du contenu numérique ou du service numérique au préalable.',
  'Dans les cas où le défaut de conformité est mineur, le consommateur n’a droit à l’annulation du contrat que si le contrat ne prévoit pas le paiement d’un prix.',
  'Toute période d’indisponibilité du contenu numérique ou du service numérique en vue de sa remise en conformité suspend la garantie qui restait à courir jusqu’à la fourniture du contenu numérique ou du service numérique de nouveau conforme.',
  'Les droits mentionnés ci-dessus résultent de l’application des articles L. 224-25-1 à L. 224-25-31 du code de la consommation.',
  'Le professionnel qui fait obstacle de mauvaise foi à la mise en œuvre de la garantie légale de conformité encourt une amende civile d’un montant maximal de 300 000 euros, qui peut être porté jusqu’à 10 % du chiffre d’affaires moyen annuel (article L. 242-18-1 du code de la consommation).',
  'Le consommateur bénéficie, en outre, de la garantie légale des vices cachés en application des articles 1641 à 1649 du code civil, pendant une durée de deux ans à compter de la découverte du défaut. Cette garantie donne droit à une réduction de prix si le contenu numérique ou le service numérique est conservé ou à un remboursement intégral contre renonciation au contenu numérique ou au service numérique.',
]

function LeVendeur() {
  const [v, poser] = useState<Vendeur | null | undefined>()
  const [erreur, dire] = useState('')
  const lire = () => { dire(''); void lireVendeur().then(poser, (e: unknown) => dire(messageErreur(e))) }
  useEffect(lire, [])
  if (erreur) return <><Erreur>{erreur}</Erreur><Bouton icone="retablir" onClick={lire}>Réessayer</Bouton></>
  if (v === undefined) return <p role="status" className="text-encre-2">Lecture…</p>
  if (!v?.nom) return <p>La vente n’est pas ouverte : rien ne se paie dans l’appli. Le nom, l’adresse et les contacts du vendeur s’afficheront ici avant la première vente.</p>
  return (
    <dl className="grid gap-2.5">
      <Info nom="Vendeur et éditeur">{v.nom}</Info><Info nom="Adresse">{v.adresse}</Info><Info nom="E-mail">{v.email}</Info><Info nom="Téléphone">{v.telephone}</Info><Info nom="SIRET">{v.siret}</Info><Info nom="Médiateur de la consommation">{v.mediateur}</Info>
    </dl>
  )
}

export default function Conditions() {
  return (
    <PageSecondaire>
      <EnTete titre="Conditions de vente" />
      <p className="-mt-1 px-1 text-[15px] text-encre-2">Version du {VERSION}</p>
      <Texte titre="Le vendeur">
        <LeVendeur />
        <p className="text-[15px] text-encre-2">Le site est hébergé par GitHub, Inc., 88 Colin P. Kelly Jr. St., San Francisco, CA 94107, États-Unis. Les comptes sont gardés à Paris, chez Supabase.</p>
      </Texte>
      <Texte titre="Ce qui se vend">
        <p>Des tenues et des articles pour habiller la mascotte de Rato Track. Ce sont des contenus numériques : rien n’est envoyé par la poste.</p>
        <p>Il faut un compte Rato Track et un navigateur à jour. Après une première ouverture avec du réseau, l’article marche aussi hors ligne. Il n’a aucune valeur en argent et ne se revend pas.</p>
        <p>Rien n’oblige à acheter : le carnet, les repas et les machines restent gratuits.</p>
      </Texte>
      <Texte titre="Prix et paiement">
        <p>Le prix affiché est en euros, toutes taxes comprises, sans frais en plus. Il se paie une seule fois : pas d’abonnement, pas de renouvellement.</p>
        <p>Le paiement se fait par carte sur la page de Stripe. La commande est ferme quand tu appuies sur « Payer » sur cette page. L’appli ne voit ni ne garde ton numéro de carte.</p>
      </Texte>
      <Texte titre="Livraison">
        <p>L’article s’ouvre dans la garde-robe dès que le paiement est confirmé, en général en quelques secondes. Il reste lié à ton compte, sans limite de durée tant que l’appli existe.</p>
      </Texte>
      <Texte titre={`${JOURS_RENONCER} jours pour changer d’avis`}>
        <p>Tu peux renoncer à un achat pendant {JOURS_RENONCER} jours après le paiement, sans donner de raison et sans frais, même si tu as déjà porté l’article.</p>
        <p>En ligne : Boutique, « Mes achats », « Renoncer à cet achat », puis « Confirmer la rétractation ». Un accusé de réception avec la date et l’heure s’affiche, et tu peux en garder une copie.</p>
        <p>Tu peux aussi écrire au vendeur, avec le modèle ci-dessous ou tes propres mots. Tu es remboursé en entier, sur la même carte, au plus tard {JOURS_RENONCER} jours après ta demande. L’article quitte alors ta garde-robe.</p>
        <p className="creux rounded-m bg-surface px-4 py-3 text-[15px] whitespace-pre-line">{'À l’attention de : (nom, adresse et e-mail du vendeur)\nJe vous notifie par la présente ma rétractation du contrat portant sur l’article ci-dessous :\nArticle :\nCommandé le :\nNom du client :\nAdresse du client :\nDate :\nSignature (seulement si ce formulaire est sur papier) :'}</p>
      </Texte>
      <Texte titre="Garantie légale">
        <div className="grid gap-2.5 rounded-m border-2 border-trait p-3.5 text-[15px] whitespace-pre-line">{GARANTIE.map((t) => <p key={t.slice(0, 40)}>{t}</p>)}</div>
      </Texte>
      <Texte titre="Avant 18 ans"><p>Il faut l’accord de tes parents pour acheter. Un parent peut demander le remboursement au vendeur.</p></Texte>
      <Texte titre="Un problème ?">
        <p>Écris d’abord au vendeur. Sans solution, tu peux saisir gratuitement le médiateur de la consommation indiqué plus haut. Le droit français s’applique, et tu gardes le droit d’aller devant un tribunal.</p>
      </Texte>
      <Texte titre="Tes données">
        <p>Pour payer, Stripe reçoit ce que tu tapes sur sa page (e-mail, carte) et un numéro de compte sans ton nom. Rato Track garde l’article, le prix et la date, le temps demandé par la loi pour les ventes.</p>
      </Texte>
    </PageSecondaire>
  )
}
