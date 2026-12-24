import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useAcces, useApercu, voirEnGratuit } from '../../db/acces.tsx'
import { relireDroits } from '../../db/synchro.ts'
import { premier } from '../../domaine/dates.ts'
import { economie, euros, LIMITES, VENTE_PREMIUM, type Formule } from '../../domaine/premium.ts'
import { FONDS } from '../../mascotte/Fond.tsx'
import { GESTES } from '../../mascotte/gestes.ts'
import { Portrait } from '../../mascotte/Portrait.tsx'
import { Bouton, Coche, EnTete, Interrupteur, Ligne, PageSecondaire, PiedDePage, Repere, Section } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { useObtenir } from './obtenir.ts'

/** Pourquoi on arrive ici, dit en tête de page. */
const POURQUOI: Record<string, string> = {
  routines: `Le gratuit s’arrête à ${LIMITES.routines} routines. Les tiennes restent, et tu en crées d’autres avec le Premium.`,
  exercices: `Le gratuit s’arrête à ${LIMITES.exercices} machines ajoutées à la main. Les tiennes restent, et tu en ajoutes d’autres avec le Premium.`,
  courbes: `Le gratuit montre les ${LIMITES.moisCourbes} derniers mois. Rien n’est effacé : le Premium affiche toute la période.`,
  mesures: 'Poids, masse grasse, cou, ventre et hanches sont gratuits. Le Premium ouvre les autres mesures.',
  coach: 'Le Coach construit ton programme et fait monter les charges à ta place.',
  stats: 'Le Premium montre toutes tes semaines, l’équilibre entre tes muscles et la comparaison des mois.',
  bilan: 'Le Premium fait du mois une image à partager, avec ta mascotte.',
}
const premiumFonds = FONDS.filter((f) => f.premium).length
/** Une valeur `true` donne une coche, `false` un tiret. */
const LIGNES: [nom: string, gratuit: string | boolean, premium: string | boolean][] = [
  ['Séances, repas, machines 3D, discussion', 'Illimité', 'Illimité'],
  ['Routines', String(LIMITES.routines), 'Illimité'],
  ['Machines ajoutées à la main', String(LIMITES.exercices), 'Illimité'],
  ['Courbes', `${LIMITES.moisCourbes} mois`, 'Tout'],
  ['Mensurations', '5', '11'],
  ['Séries par muscle', 'Cette semaine', 'Tout'],
  ['Équilibre et comparaison des mois', false, true],
  ['Coach', false, true],
  ['Image du mois à partager', false, true],
  ['Décors animés', false, `${premiumFonds}`],
  ['Gestes de la mascotte', false, `${GESTES.length}`],
  ['Tenue du mois, à garder', false, true],
]
const FORMULES: { id: Formule; nom: string; duree: string }[] = [{ id: 'mois', nom: 'Un mois', duree: 'par mois' }, { id: 'an', nom: 'Un an', duree: 'par an' }, { id: 'vie', nom: 'À vie', duree: 'une seule fois' }]
const jour = (t: number) => premier(new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }))

export default function Premium() {
  const a = useAcces()
  const apercu = useApercu()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [f, choisir] = useState<Formule>('an')
  const { payer, demander, gerer, actualiser, occupe } = useObtenir()
  const { prix } = a.config
  const paiement = VENTE_PREMIUM && a.vente === 'reel'
  const demandee = FORMULES.find((x) => a.demandes.has(`premium/${x.id}`))
  const retour = params.has('merci')

  // Au retour du paiement, le serveur peut mettre quelques secondes à confirmer.
  useEffect(() => {
    if (!retour || a.premium) return
    let n = 0
    const i = setInterval(() => { if (++n > 8) clearInterval(i); else void relireDroits().catch(() => {}) }, 2000)
    return () => clearInterval(i)
  }, [retour, a.premium])

  return (
    <PageSecondaire>
      <EnTete titre="" retour="/boutique" />
      <div className="-mt-2 mb-4 flex items-end gap-3">
        <Portrait humeur={a.premium ? 'fete' : 'fort'} className="-ml-2 w-[132px] shrink-0" />
        <div className="mb-3 min-w-0"><p className="flex items-center gap-1.5 font-bold text-or"><Icone nom="couronne" taille={20} />Rato Track</p><h1 className="grand-titre">Premium</h1></div>
      </div>

      {a.premium ? (
        <section className="heros" aria-label="Mon Premium">
          <p className="flex items-center gap-2 text-[22px] font-extrabold"><Icone nom="valide" strokeWidth={3.2} />Actif</p>
          <p className="mt-1 font-semibold">{a.hote ? 'Tu es l’administrateur : tout est ouvert.' : a.vie ? 'À vie. Rien à renouveler.' : a.abonne ? `Prochain renouvellement le ${jour(a.jusqua!)}.` : `Jusqu’au ${jour(a.jusqua!)}. Ensuite, retour au gratuit, sans rien perdre.`}</p>
          {a.abonne && paiement && <Bouton variante="heros" className="mt-3.5 w-full" disabled={!!occupe} onClick={gerer}>Gérer ou arrêter l’abonnement</Bouton>}
        </section>
      ) : retour ? <p role="status" className="carte">Paiement reçu. J’attends la confirmation, quelques secondes…</p>
        : <p className="carte text-[17px]">{POURQUOI[params.get('pour') ?? ''] ?? 'Le carnet, les repas et les machines restent gratuits. Le Premium ajoute de quoi aller plus loin.'}</p>}

      <Section titre="Gratuit ou Premium">
        <table className="groupe w-full table-fixed text-[15px]">
          <thead><tr className="h-12 text-left"><th className="w-[50%] pl-4"><span className="sr-only">Fonction</span></th><th className="px-1 text-center font-semibold text-encre-2">Gratuit</th><th className="pr-2 text-center font-bold text-or">Premium</th></tr></thead>
          <tbody>{LIGNES.map(([nom, g, p]) => <tr key={nom} className="border-t border-trait"><th scope="row" className="py-3 pr-2 pl-4 text-left leading-snug font-semibold">{nom}</th><Valeur v={g} /><Valeur v={p} fort /></tr>)}</tbody>
        </table>
      </Section>

      {a.premium && (
        <Section titre="À toi">
          <div className="groupe">
            <Ligne vers="/coach" debut={<Repere icone="haltere" ton="orange" />} titre="Coach" detail="Ton programme, semaine par semaine" />
            <Ligne vers="/stats" debut={<Repere icone="barres" ton="bleu" />} titre="Statistiques" detail="Muscles, équilibre et mois" />
            <Ligne vers="/bilan" debut={<Repere icone="partage" ton="or" />} titre="Bilan du mois" detail="L’image à partager" />
            <Ligne vers="/mascotte/tenue?vue=decor" debut={<Repere icone="cintre" ton="violet" />} titre="Décors et gestes" detail="Dans la garde-robe" />
          </div>
        </Section>
      )}

      {!a.premium && !retour && (
        <Section titre="Choisir">
          <div role="radiogroup" aria-label="Formule" className="grid gap-2.5">
            {FORMULES.map((x) => (
              <button key={x.id} type="button" role="radio" aria-checked={f === x.id} onClick={() => choisir(x.id)} className={`touche-carte flex min-h-[72px] items-center gap-3 rounded-l px-4 text-left ${f === x.id ? 'outline-3 -outline-offset-3 outline-accent' : ''}`}>
                <Coche actif={f === x.id} />
                <span className="min-w-0 flex-1"><span className="block text-[17px] font-bold">{x.nom}</span><span className="block text-[15px] text-encre-2">{x.id === 'an' && economie(prix) ? `${euros(Math.round(prix.an / 12))} par mois, ${economie(prix)} % de moins` : x.id === 'vie' ? 'Pour toujours' : 'Sans engagement'}</span></span>
                <span className="text-right"><span className="chiffres block text-[20px]">{euros(prix[x.id])}</span><span className="block text-[13px] text-encre-2">{x.duree}</span></span>
              </button>
            ))}
          </div>
        </Section>
      )}

      <Section titre="Questions">
        <div className="groupe">
          {[
            ['Et si j’arrête ?', 'Tu gardes tes séances, tes routines, tes mesures et les tenues reçues. Seule la création au-delà des limites s’arrête.'],
            ['Comment on paie ?', paiement ? 'Par carte, sur la page sécurisée de Stripe. L’appli ne voit jamais ton numéro de carte. L’abonnement se renouvelle seul et s’arrête d’ici, quand tu veux.' : 'Le Premium ne se vend pas pour l’instant. Tu fais une demande, Livio la voit et t’offre l’accès s’il est d’accord.'],
            ['Pourquoi un compte ?', 'L’accès suit ton compte : tu le retrouves si tu changes de téléphone. Il marche ensuite sans réseau.'],
          ].map(([q, r]) => <details key={q} className="group px-4"><summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">{q}<Icone nom="bas" taille={18} strokeWidth={2.4} className="shrink-0 text-encre-2 transition-transform group-open:rotate-180" /></summary><p className="pb-4 text-encre-2">{r}</p></details>)}
        </div>
      </Section>
      {a.compte && <Bouton icone="retablir" className="mt-4 w-full" disabled={!!occupe} onClick={actualiser}>Retrouver mes achats</Bouton>}
      {(a.hote || apercu) && <div className="groupe mt-4"><Interrupteur debut={<Repere icone="oeil" ton="gris" />} titre="Voir comme un compte gratuit" detail="Sur ce téléphone seulement, pour l’administrateur" actif={apercu} onChange={voirEnGratuit} /></div>}

      {!a.premium && !retour && (
        <PiedDePage>
          {!a.compte ? <Bouton variante="principal" className="min-h-[60px] w-full text-lg" onClick={() => void nav('/moi/compte')}>Créer mon compte d’abord</Bouton>
            : demandee && !paiement ? <p className="flex min-h-[60px] items-center justify-center gap-2 font-semibold"><Icone nom="horloge" className="text-accent-texte" />Demandé à Livio : Premium, {demandee.nom.toLowerCase()}</p>
              : <Bouton variante="principal" className="min-h-[60px] w-full text-lg" disabled={!!occupe} onClick={() => (paiement ? payer : demander)(`premium/${f}`)}>{paiement ? `${f === 'vie' ? 'Acheter' : 'S’abonner'}, ${euros(prix[f])}` : 'Demander à Livio'}</Bouton>}
        </PiedDePage>
      )}
    </PageSecondaire>
  )
}

function Valeur({ v, fort }: { v: string | boolean; fort?: boolean }) {
  return <td className={`px-1 text-center ${fort ? 'pr-2 font-bold' : 'text-encre-2'}`}>{v === true ? <><Icone nom="valide" taille={20} strokeWidth={3.2} className="mx-auto text-or" /><span className="sr-only">Oui</span></> : v === false ? <><span aria-hidden="true">–</span><span className="sr-only">Non</span></> : v}</td>
}
