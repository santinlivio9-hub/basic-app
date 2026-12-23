import { majPrefs } from '../../db/actions.ts'
import { Bouton, Feuille, Interrupteur, Repere } from '../../ui/base.tsx'
import { useIA } from './ia.ts'

/** Rien tant que l'IA n'est pas branchée : pas de réglage qui ne fait rien. */
export function ReglageIA() {
  const { pret, voulue } = useIA()
  return pret && <Interrupteur debut={<Repere icone="bulle" ton="violet" />} titre="Réponses de l’IA" detail="Repas compliqués, photos et longs messages, lus par Claude" actif={voulue === true} onChange={(ia) => void majPrefs({ ia })} />
}

export function AccordIA({ nom }: { nom: string }) {
  const choisir = (ia: boolean) => void majPrefs({ ia })
  return (
    <Feuille ouvert titre={`${nom} peut demander à Claude`} onFermer={() => choisir(false)} pied={<div className="grid gap-2"><Bouton variante="principal" className="min-h-14" onClick={() => choisir(true)}>Activer</Bouton><Bouton onClick={() => choisir(false)}>Non merci</Bouton></div>}>
      <p>Pour un repas compliqué, une photo ou un long message, une IA répond quand la base ne suffit pas. Le reste marche comme avant, sans réseau.</p>
      <p className="mt-3">Dans ce cas, ton message ou ta photo part chez Anthropic, l’entreprise de Claude, avec les derniers messages et tes chiffres du jour (calories, repas notés, séances). Jamais ton nom, ton poids ni tes mensurations.</p>
      <p className="mt-3 text-encre-2">Tu peux changer d’avis dans les réglages.</p>
    </Feuille>
  )
}
