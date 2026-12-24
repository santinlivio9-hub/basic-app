import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { nomObjet, objetBoutique } from '../../catalogue/boutique.ts'
import { messageErreur } from '../../compte/serveur.ts'
import { useAcces } from '../../db/acces.tsx'
import { useDonnees } from '../../db/donnees.tsx'
import { donnerFichier } from '../../db/sauvegarde.ts'
import { euros, JOURS_RENONCER, renoncable, type Achat } from '../../domaine/premium.ts'
import { annoncer } from '../../ui/Annonces.tsx'
import { Bouton, EnTete, Erreur, Feuille, Ligne, PageSecondaire, Section, Vide } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { accuse, enCours, moment, oublierAchat, rendreAchat, verifierAchat, type Verdict } from './achat.ts'
import { ImageObjet } from './ImageObjet.tsx'
import { useObtenir } from './obtenir.ts'

/** Le paiement qu'on vient de quitter : payé, encore en attente, ou abandonné. */
function Retour({ v, occupe, onRefaire, onOublier }: { v: Verdict; occupe: boolean; onRefaire: () => void; onOublier: () => void }) {
  const nav = useNavigate()
  const nom = nomObjet(v.objet)
  if (v.etat === 'paye') {
    return (
      <section className="heros" aria-label="Achat" role="status">
        <p className="flex items-center gap-2 text-[22px] font-extrabold"><Icone nom="valide" strokeWidth={3.2} />C’est à toi</p>
        <p className="mt-1 font-semibold">{nom}</p>
        <Bouton variante="heros" icone="cintre" className="mt-3.5 w-full" onClick={() => void nav(`/mascotte/tenue?essai=${encodeURIComponent(v.objet)}`)}>Mettre</Bouton>
      </section>
    )
  }
  const [titre, texte] = {
    attente: ['Paiement en vérification', 'La banque n’a pas encore confirmé. Tu ne paieras pas deux fois : l’article arrive dès la confirmation.'],
    ouvert: ['Paiement pas terminé', 'Rien n’a été débité. Tu peux reprendre là où tu en étais.'],
    annule: ['Paiement abandonné', 'Rien n’a été débité.'],
    panne: ['Je n’ai pas pu vérifier', `${v.motif ?? ''} Si tu as payé, rien n’est perdu : l’article arrivera.`],
  }[v.etat]!
  return (
    <section className="carte" aria-label="Achat" role="status">
      <p className="font-bold">{titre}</p>
      <p className="mt-1 text-[15px] text-encre-2">{nom}. {texte}</p>
      <div className="mt-3 grid gap-2">
        {v.etat === 'ouvert' && <Bouton variante="principal" onClick={() => void nav(`/boutique/payer?objet=${encodeURIComponent(v.objet)}`)}>Reprendre</Bouton>}
        {(v.etat === 'attente' || v.etat === 'panne') && <Bouton icone="retablir" disabled={occupe} onClick={onRefaire}>{occupe ? 'Vérification…' : 'Vérifier maintenant'}</Bouton>}
        {v.etat === 'ouvert' && <Bouton onClick={onOublier}>Laisser tomber</Bouton>}
      </div>
    </section>
  )
}

function Renoncer({ a, onFermer }: { a: Achat; onFermer: () => void }) {
  const [part, partir] = useState(false)
  const [erreur, dire] = useState('')
  const confirmer = async () => {
    if (part) return
    dire('')
    partir(true)
    try { await rendreAchat(a.id); annoncer('Rétractation reçue, achat remboursé'); onFermer() } catch (e) { dire(messageErreur(e)); partir(false) }
  }
  return (
    <Feuille ouvert titre="Renoncer à cet achat ?" onFermer={onFermer} pied={<>{erreur && <Erreur>{erreur}</Erreur>}<Bouton variante="danger" className="min-h-14 w-full" disabled={part} onClick={() => void confirmer()}>{part ? 'Un instant…' : 'Confirmer la rétractation'}</Bouton></>}>
      <p className="px-1 text-[17px] font-semibold">{nomObjet(a.objet)}, {euros(a.centimes)}</p>
      <p className="mt-1.5 px-1 text-encre-2">Payé le {moment(a.le)}. Tu n’as pas de raison à donner. L’article quitte ta garde-robe. {a.essai ? 'C’est un essai : aucun argent n’a bougé.' : 'Tu es remboursé en entier sur ta carte, en général sous 5 à 10 jours ouvrés.'}</p>
    </Feuille>
  )
}

export default function MesAchats() {
  const a = useAcces()
  const { actualiser, occupe } = useObtenir()
  const [verdict, poser] = useState<Verdict | null>(null)
  const [cherche, chercher] = useState(() => !!enCours())
  const [rendre, choisir] = useState<Achat | null>(null)
  const verifier = async () => { chercher(true); poser(await verifierAchat()); chercher(false) }
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (enCours()) void verifier() }, [])
  const maintenant = Date.now()
  return (
    <PageSecondaire>
      <EnTete titre="Mes achats" retour="/boutique" />
      {verdict ? <Retour v={verdict} occupe={cherche} onRefaire={() => void verifier()} onOublier={() => { oublierAchat(); poser(null) }} /> : cherche && <p role="status" className="carte">Je vérifie ton paiement…</p>}
      {a.achats.length ? (
        <Section titre="Payés">
          <ul className="grid gap-3">{a.achats.map((x) => (
            <li key={x.id} className="groupe">
              <Ligne debut={<Achete id={x.objet} />} titre={nomObjet(x.objet)} detail={<>Payé le {moment(x.le, true)}{x.essai && <span className="block">Essai, sans argent</span>}{x.rembourse && <span className="block font-semibold text-encre">Remboursé le {moment(x.rembourse, true)}</span>}</>} droite={<span className="chiffres self-start text-[17px]">{euros(x.centimes)}</span>} />
              {x.rembourse
                ? <Ligne titre="Garder l’accusé de réception" onClick={() => void donnerFichier('rato-track-retractation.txt', accuse(x), 'text/plain')} droite={<Icone nom="partage" taille={20} className="text-encre-2" />} />
                : renoncable(x, maintenant) && <Ligne titre="Renoncer à cet achat" detail={`Tu as ${JOURS_RENONCER} jours après le paiement. Remboursé en entier.`} onClick={() => choisir(x)} />}
            </li>
          ))}</ul>
        </Section>
      ) : !verdict && !cherche && <Vide titre="Aucun achat">Ce que tu achètes dans la boutique s’affiche ici, avec sa date et de quoi changer d’avis.</Vide>}
      {a.compte && <Bouton icone="retablir" className="mt-4 w-full" disabled={!!occupe} onClick={actualiser}>Retrouver mes achats</Bouton>}
      <div className="groupe mt-4"><Ligne vers="/boutique/conditions" titre="Conditions de vente et vendeur" /></div>
      {rendre && <Renoncer a={rendre} onFermer={() => choisir(null)} />}
    </PageSecondaire>
  )
}

/** Ce qui a été acheté, sur la mascotte du moment. Le Premium n'a pas d'image. */
function Achete({ id }: { id: string }) {
  const a = useAcces()
  const { perso } = useDonnees().mascotte
  const o = objetBoutique(id, a.config)
  return o ? <span className="vitrine grid h-16 w-14 shrink-0 place-items-center overflow-hidden rounded-m"><ImageObjet o={o} perso={perso} className="w-11" /></span> : null
}
