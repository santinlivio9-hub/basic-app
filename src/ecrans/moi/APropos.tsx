import { EnTete, Ligne, PageSecondaire, Repere } from '../../ui/base.tsx'
import { Logo } from '../../ui/Logo.tsx'

export default function APropos() {
  return (
    <PageSecondaire>
      <EnTete titre="À propos" retour="/moi" />
      <div className="px-1"><Logo taille={72} />
      <p className="mt-4 text-lg font-semibold">Rato Track, version du {__VERSION__}</p>
      <p className="mt-3 max-w-[60ch]">Application indépendante, non affiliée à Basic-Fit, Matrix ou Technogym.</p>
      <p className="mt-3 max-w-[60ch] text-encre-2">Les noms de marques servent seulement à identifier les machines. Sans compte, tes données restent sur cet appareil. Le compte est facultatif et n’en garde qu’une copie privée.</p>
      <p className="mt-3 max-w-[60ch] text-encre-2">Les consignes sont générales. En cas de douleur, arrête le mouvement et demande conseil à un professionnel.</p>
      <p className="mt-3 max-w-[60ch] text-encre-2">Police de secours pour les chiffres : Nunito (licence OFL).</p>
      </div>
      <div className="groupe mt-6"><Ligne vers="/boutique/conditions" debut={<Repere icone="note" ton="gris" />} titre="Conditions de vente et vendeur" /></div>
    </PageSecondaire>
  )
}
