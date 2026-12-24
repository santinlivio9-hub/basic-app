import { useCallback, useEffect, useState } from 'react'
import { ARTICLES, COLLECTIONS, nomObjet, type Objet } from '../catalogue/boutique.ts'
import { ImageObjet } from '../ecrans/boutique/ImageObjet.tsx'
import { annoncer } from '../ui/Annonces.tsx'
import { BoutonIcone, Bouton, Coche, Erreur, Feuille, Puce, Section, Segments } from '../ui/base.tsx'
import { date, ilYA, nomDe, nombre, useFaire, type Rate } from './commun.ts'
import { lireDroits, offrir, repondre, retirer, type Demande, type DroitsAdmin, type Membre } from './serveur.ts'

const DUREES: [number, string][] = [[30, '1 mois'], [90, '3 mois'], [365, '1 an'], [0, 'À vie']]
const basculer = (l: string[], v: string) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v])

export function Offrir({ membres, depart, rate, onFermer, onFait }: { membres: Membre[]; depart: string[]; rate: Rate; onFermer: () => void; onFait: () => Promise<void> }) {
  const [quoi, choisirQuoi] = useState<'premium' | 'objets'>('premium')
  const [jours, setJours] = useState(30)
  const [objets, setObjets] = useState<string[]>([])
  // L'administrateur a déjà tout.
  const possibles = membres.filter((m) => !m.hote)
  const [cibles, setCibles] = useState(depart)
  const { occupe, erreur, setErreur, faire } = useFaire(rate)
  const partir = () => {
    if (quoi === 'objets' && !objets.length) return setErreur('Choisis au moins un article.')
    if (!cibles.length) return setErreur('Choisis au moins une personne.')
    void faire(async () => {
      for (const o of quoi === 'premium' ? ['premium'] : objets) await offrir(cibles, o, quoi === 'premium' ? jours : 0)
      annoncer(`Offert à ${nombre(cibles.length, 'personne')}`)
      onFermer()
      await onFait()
    })
  }
  const Choix = ({ o }: { o: Objet }) => (
    <li className="flex"><button type="button" role="checkbox" aria-checked={objets.includes(o.id)} onClick={() => setObjets(basculer(objets, o.id))} className={`touche-carte relative flex w-full flex-col overflow-hidden rounded-m text-center ${objets.includes(o.id) ? 'outline-3 -outline-offset-3 outline-accent' : ''}`}>
      <span className="vitrine block w-full p-1"><ImageObjet o={o} perso="livio" className={o.tenue ? 'mx-auto w-[78%]' : ''} /></span>
      <span className="grid w-full flex-1 place-items-center px-1.5 py-1.5 text-[13px] leading-tight font-semibold hyphens-auto" lang="fr">{o.nom}</span>
      {objets.includes(o.id) && <span className="absolute top-1.5 right-1.5"><Coche actif /></span>}
    </button></li>
  )
  return (
    <Feuille ouvert titre="Offrir" onFermer={onFermer} pied={<>{erreur && <Erreur>{erreur}</Erreur>}<Bouton variante="principal" icone="cadeau" className="w-full" disabled={occupe} onClick={partir}>{occupe ? 'Un instant…' : cibles.length ? `Offrir à ${nombre(cibles.length, 'personne')}` : 'Offrir'}</Bouton></>}>
      <Segments nom="Quoi" valeur={quoi} options={[{ v: 'premium', nom: 'Premium' }, { v: 'objets', nom: 'Tenues et articles' }]} onChange={choisirQuoi} />
      {quoi === 'premium' ? (
        <>
          <div className="mt-4 flex flex-wrap gap-2">{DUREES.map(([j, nom]) => <Puce key={j} actif={jours === j} onClick={() => setJours(j)}>{nom}</Puce>)}</div>
          <p className="mt-3 px-1 text-[15px] text-encre-2">Si la personne a déjà le Premium, la durée s’ajoute.</p>
        </>
      ) : (
        <>
          <Section titre="Tenues entières"><ul className="grid grid-cols-3 gap-2.5">{COLLECTIONS.map((o) => <Choix key={o.id} o={o} />)}</ul></Section>
          <Section titre="Articles seuls"><ul className="grid grid-cols-3 gap-2.5">{ARTICLES.map((o) => <Choix key={o.id} o={o} />)}</ul></Section>
        </>
      )}
      <Section titre="Pour qui" droite={possibles.length > 1 && <button type="button" className="min-h-12 px-2 font-semibold text-accent-texte" onClick={() => setCibles(cibles.length === possibles.length ? [] : possibles.map((m) => m.id))}>{cibles.length === possibles.length ? 'Personne' : 'Tout le monde'}</button>}>
        <div className="groupe">{possibles.map((m) => <button key={m.id} type="button" role="checkbox" aria-checked={cibles.includes(m.id)} onClick={() => setCibles(basculer(cibles, m.id))} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-surface-2"><Coche actif={cibles.includes(m.id)} /><span className="min-w-0"><span className="block font-semibold">{nomDe(m)}</span><span className="block text-[15px] break-words text-encre-2">{m.premium ? 'Premium' : 'Gratuit'}</span></span></button>)}</div>
        {!possibles.length && <p className="px-1 text-encre-2">Personne d’autre n’est encore inscrit.</p>}
      </Section>
    </Feuille>
  )
}

/** Ce que les gens ont demandé depuis la boutique ou la page Premium. */
export function Demandes({ l, rate, onChange }: { l: Demande[]; rate: Rate; onChange: () => Promise<void> }) {
  const { occupe, erreur, faire } = useFaire(rate)
  if (!l.length) return null
  const dire = (d: Demande, accord: boolean) => void faire(async () => { await repondre(d.id, accord); annoncer(accord ? `Offert à ${d.nom}` : 'Demande refusée'); await onChange() })
  return (
    <Section titre="Demandes" droite={nombre(l.length, 'en attente', 'en attente')}>
      <ul className="groupe">{l.map((d) => (
        <li key={d.id} className="px-4 py-3">
          <p><span className="block font-semibold break-words">{nomObjet(d.objet)}</span><span className="block text-[15px] break-words text-encre-2">{d.nom}, {ilYA(d.le)}</span></p>
          <div className="mt-2.5 grid grid-cols-2 gap-2"><Bouton disabled={occupe} aria-label={`Refuser ${nomObjet(d.objet)} à ${d.nom}`} onClick={() => dire(d, false)}>Refuser</Bouton><Bouton variante="principal" icone="cadeau" disabled={occupe} aria-label={`Offrir ${nomObjet(d.objet)} à ${d.nom}`} onClick={() => dire(d, true)}>Offrir</Bouton></div>
        </li>
      ))}</ul>
      {erreur && <Erreur>{erreur}</Erreur>}
    </Section>
  )
}

const SOURCES = { offert: 'Offert', achat: 'Acheté', mois: 'Tenue du mois', essai: 'Acheté pour essayer, sans argent' }
/** Dans la fiche d'une personne : ce qu'elle a, et ce qu'on peut reprendre. */
export function SesDroits({ m, rate, onChange, onOffrir }: { m: Membre; rate: Rate; onChange: () => Promise<void>; onOffrir: () => void }) {
  const [d, poser] = useState<DroitsAdmin | null>(null)
  const { occupe, erreur, faire } = useFaire(rate)
  const lire = useCallback(() => lireDroits(m.id).then(poser, rate), [m.id, rate])
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void lire() }, [m.id])
  if (m.hote) return <Section titre="Premium"><p className="px-1 text-[15px] text-encre-2">Un administrateur a tout, sans limite.</p></Section>
  const reprendre = (objet: string) => void faire(async () => { await retirer(m.id, objet); annoncer('Retiré'); await Promise.all([lire(), onChange()]) })
  const valable = (x: string | null) => (x && Date.parse(x) > Date.now() ? x : null)
  const offert = d && (valable(d.offert_jusqua) || (d.a_vie && d.a_vie_source === 'offert'))
  const etat = !d ? 'Lecture…' : d.a_vie ? `À vie, ${d.a_vie_source === 'achat' ? 'acheté' : 'offert'}` : valable(d.abo_jusqua) ? `Abonnement payé jusqu’au ${date(d.abo_jusqua!)}` : valable(d.offert_jusqua) ? `Offert jusqu’au ${date(d.offert_jusqua!)}` : 'Compte gratuit'
  return (
    <Section titre="Premium et tenues">
      <div className="groupe">
        <div className="flex min-h-14 items-center gap-3 py-1.5 pr-1.5 pl-4"><span className="min-w-0 flex-1"><span className="block font-semibold">Premium</span><span className="block text-[15px] text-encre-2">{etat}</span></span>{offert && <BoutonIcone nu icone="corbeille" nom="Retirer le Premium offert" disabled={occupe} onClick={() => reprendre('premium')} />}</div>
        {d?.objets.map((o) => <div key={o.objet} className="flex min-h-14 items-center gap-3 py-1.5 pr-1.5 pl-4"><span className="min-w-0 flex-1"><span className="block font-semibold break-words">{nomObjet(o.objet)}</span><span className="block text-[15px] text-encre-2">{SOURCES[o.source]}, {ilYA(o.le)}</span></span>{o.source !== 'achat' && <BoutonIcone nu icone="corbeille" nom={`Retirer ${nomObjet(o.objet)}`} disabled={occupe} onClick={() => reprendre(o.objet)} />}</div>)}
      </div>
      <Bouton icone="cadeau" className="mt-3 w-full" onClick={onOffrir}>Offrir quelque chose</Bouton>
      {erreur && <Erreur>{erreur}</Erreur>}
    </Section>
  )
}
