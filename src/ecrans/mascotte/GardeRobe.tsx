import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { COLLECTIONS, contenu, manquants, objetBoutique, ouvert, visible, type Objet } from '../../catalogue/boutique.ts'
import { useAcces } from '../../db/acces.tsx'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { garderTenue, majMascotte, supprimerTenue } from '../../db/mascotte.ts'
import type { TenuePerso } from '../../db/types.ts'
import { decorPremium, Fond, FONDS } from '../../mascotte/Fond.tsx'
import { article, completer, PERSOS, RAYONS, TENUES, type Habits, type Look, type Perso, type Rayon } from '../../mascotte/garderobe.ts'
import { geste, GESTES, type Geste } from '../../mascotte/gestes.ts'
import { Case } from '../../mascotte/Planche.tsx'
import type { NomPose, NomVisage } from '../../mascotte/poses.ts'
import { Scene } from '../../mascotte/Scene.tsx'
import type { Plan } from '../../mascotte/studio.ts'
import { Bouton, BoutonIcone, Champ, Feuille, Puce, Segments } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { BoutonObjet, etatObjet } from '../boutique/FicheObjet.tsx'
import { ImageObjet } from '../boutique/ImageObjet.tsx'
import { euros } from '../../domaine/premium.ts'
import { useGeste } from './geste.ts'

type Vue = 'tenues' | Rayon | 'decor' | 'gestes'
const VUES: { v: Vue; nom: string }[] = [{ v: 'tenues', nom: 'Tenues' }, { v: 'hauts', nom: 'Hauts' }, { v: 'bas', nom: 'Bas' }, { v: 'chaussures', nom: 'Chaussures' }, { v: 'chapeaux', nom: 'Chapeaux' }, { v: 'lunettes', nom: 'Lunettes' }, { v: 'cheveux', nom: 'Cheveux' }, { v: 'couleurs', nom: 'Couleur' }, { v: 'barbe', nom: 'Barbe' }, { v: 'accessoires', nom: 'Accessoires' }, { v: 'mains', nom: 'En main' }, { v: 'decor', nom: 'Décor' }, { v: 'gestes', nom: 'Gestes' }]
const PLANS: Partial<Record<Vue, [Plan, number]>> = { chapeaux: ['tete', 1.35], lunettes: ['tete', 1.2], cheveux: ['tete', 1.3], couleurs: ['tete', 1.3], barbe: ['tete', 1.2], hauts: ['buste', 1.02], chaussures: ['jambes', 1] }
const REACTIONS: [NomPose, NomVisage][] = [['biceps', 'rire'], ['coucou', 'content'], ['pouce', 'content'], ['victoire', 'rire'], ['salut', 'neutre'], ['garde', 'mechant'], ['hausse', 'surpris']]
const auHasard = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!

export default function GardeRobe() {
  const { mascotte: m } = useDonnees()
  const acces = useAcces()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [vue, voir] = useState<Vue>(() => { const v = params.get('vue'); return VUES.some((x) => x.v === v) ? v as Vue : 'tenues' })
  const [annulables, empiler] = useState<Look[]>([])
  const { etat, jouer, reagir } = useGeste({ pose: 'hanches', visage: 'content' })
  const [nomme, nommer] = useState<{ image: Blob | null } | null>(null)
  const [achat, acheter] = useState(false)
  const tenues = useLiveQuery(() => db.tenues.toArray())
  const capture = useRef<(() => Promise<Blob | null>) | null>(null)
  const portes = m.habits[m.perso]
  const sauve = useMemo<Look>(() => ({ perso: m.perso, habits: { ...portes }, fond: m.fond }), [m.perso, portes, m.fond])
  // Ce qu'on n'a pas encore s'essaie sans être enregistré.
  const [essai, essayer] = useState<Look | null>(() => {
    const o = objetBoutique(params.get('essai') ?? '', acces.config)
    return o ? { ...sauve, habits: { ...sauve.habits, ...(o.tenue ? o.tenue.habits : { [o.rayon!]: o.id.split('/')[1] }) } } : null
  })
  const look = essai ?? sauve, { habits } = look
  // Ce qui est déjà porté reste, même quand l'abonnement s'arrête.
  const fermes = (l: Look) => manquants(l.habits, acces).filter((o) => sauve.habits[o.rayon!] !== o.id.split('/')[1])
  const decorFerme = (l: Look) => decorPremium(l.fond) && !acces.premium && l.fond !== sauve.fond
  const manque = essai ? fermes(essai) : []
  const fondManque = !!essai && decorFerme(essai)

  const poser = (l: Look) => majMascotte({ perso: l.perso, fond: l.fond, habits: { ...m.habits, [l.perso]: l.habits } })
  const changer = (p: Partial<Look>) => {
    const l = { ...look, ...p }
    if (l.perso === look.perso && (fermes(l).length || decorFerme(l))) return essayer(l)
    essayer(null)
    empiler((q) => [...q.slice(-29), sauve])
    void poser(l)
  }
  // Une tenue demandée par la boutique et déjà à soi se met pour de bon.
  const premier = useRef(!!essai)
  useEffect(() => { if (premier.current && essai) { premier.current = false; if (!manque.length && !fondManque) changer(essai) } }) // eslint-disable-line react-hooks/exhaustive-deps
  const mettre = (h: Partial<Habits>) => { changer({ habits: { ...habits, ...h } }); reagir(PLANS[vue]?.[0] === 'tete' ? 'hanches' : 'pouce', 'content', 1500, true) }
  const favori = acces.premium ? geste(m.geste) : undefined
  const toucher = () => { if (favori) jouer(favori); else reagir(...auHasard(REACTIONS), 1900) }
  const hasard = () => {
    const h = Object.fromEntries((Object.keys(RAYONS) as Rayon[]).filter((r) => !['cheveux', 'couleurs', 'barbe'].includes(r)).map((r) => [r, ['chapeaux', 'lunettes', 'accessoires', 'mains'].includes(r) && Math.random() < 0.5 ? 'rien' : auHasard(RAYONS[r].filter((x) => ouvert(`${r}/${x.id}`, acces))).id]))
    changer({ habits: { ...sauve.habits, ...h } })
    reagir('pouce', 'content', 1500, true)
  }
  const finir = () => {
    if (window.history.state?.idx > 0) void nav(-1); else void nav('/', { replace: true })
  }
  const [plan, zoom] = PLANS[vue] ?? ['pied', 1.06]
  const prevoir = useMemo(() => aPrevoir(vue), [vue])
  const portee = (h: Partial<Habits>) => (Object.keys(h) as Rayon[]).every((r) => habits[r] === h[r])
  /** Tenue entière qui ouvre tout ce qui manque : souvent moins chère que les articles un par un. */
  const collection = manque.length ? COLLECTIONS.find((c) => manque.every((o) => contenu(c.tenue.habits).includes(o.id)) && visible(c.id, acces)) : undefined
  const offres: Objet[] = [...(collection && manque.some((o) => o.mode === 'payant') ? [objetBoutique(collection.id, acces.config)!] : []), ...manque]
  const cadenas = (ids: string[]) => ids.some((id) => !ouvert(id, acces))

  return (
    <main className="fixed inset-0 flex flex-col bg-fond">
      <h1 className="sr-only">Garde-robe</h1>
      <Scene look={look} prevoir={prevoir} pose={etat.pose} visage={etat.visage} saut={etat.saut} tour={etat.tour} plan={plan} zoom={zoom} onToucher={toucher} capture={(f) => { capture.current = f }} marge="inset-x-0 top-[calc(env(safe-area-inset-top)+60px)] bottom-5" className="min-h-0 flex-1">
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 px-4 pt-[calc(env(safe-area-inset-top)+8px)] *:pointer-events-auto">
          <div className="grid gap-2">
            <BoutonIcone icone="retablir" nom="Annuler le dernier changement" disabled={!annulables.length && !essai} onClick={() => { if (essai) return essayer(null); void poser(annulables.at(-1)!); empiler((p) => p.slice(0, -1)) }} />
            <BoutonIcone icone="de" nom="Tenue au hasard" onClick={hasard} />
          </div>
          <div className="w-[168px]"><Segments nom="Personnage" valeur={m.perso} options={PERSOS} onChange={(perso) => { changer({ perso, habits: m.habits[perso], fond: m.fond }); reagir('coucou', 'content', 1800, true) }} /></div>
          <Bouton variante="principal" onClick={finir}>Terminé</Bouton>
        </div>
        {essai && (manque.length > 0 || fondManque) && (
          <div role="status" className="verre absolute inset-x-3 bottom-8 mx-auto flex max-w-[520px] items-center gap-2 rounded-[26px] py-1.5 pr-1.5 pl-4">
            <span className="min-w-0 flex-1 leading-tight"><span className="block text-[13px] text-encre-2">Essai, pas encore à toi</span><span className="block truncate font-bold">{collection?.nom ?? (manque.length > 1 ? `${manque.length} articles` : manque[0]?.nom) ?? `Décor ${FONDS.find((f) => f.id === essai.fond)?.nom}`}</span></span>
            <BoutonIcone icone="croix" nom="Retirer l’essai" onClick={() => essayer(null)} />
            <Bouton variante="principal" className="px-5!" onClick={() => (manque.length ? acheter(true) : void nav('/premium'))}>Obtenir</Bouton>
          </div>
        )}
      </Scene>

      <section className="dock relative -mt-5 flex h-[47dvh] min-h-[300px] flex-col">
        <div role="group" aria-label="Rayons" className="defile flex shrink-0 gap-2 px-4 pt-4">
          {VUES.map((x) => <Puce key={x.v} actif={vue === x.v} onClick={() => voir(x.v)}>{x.nom}</Puce>)}
        </div>
        <div key={vue} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+20px)]">
          {vue === 'tenues' && (
            <>
              <Bouton icone="plus" className="mb-3 w-full" disabled={!!essai} onClick={() => void (async () => nommer({ image: (await capture.current?.()) ?? null }))()}>Garder cette tenue</Bouton>
              {!!tenues?.length && <Groupe nom="Mes tenues">{tenues.map((t) => <MaTenue key={t.id} t={t} onMettre={() => mettre(completer(t.habits))} />)}</Groupe>}
              {FAMILLES.map((f) => (
                <Groupe key={f} nom={f} {...(f === 'Exclusives' && { suite: <Link to="/boutique" className="flex min-h-12 items-center gap-1 px-1 text-[15px] font-semibold text-accent-texte">Boutique<Icone nom="suivant" taille={16} strokeWidth={2.6} /></Link> })}>{TENUES.map((t, i) => t.famille === f && (f !== 'Exclusives' || visible(`collection/${t.id}`, acces)) && <Choix key={t.id} nom={t.nom} actif={portee(t.habits)} ferme={cadenas(contenu(t.habits))} onClick={() => mettre(t.habits)}><Case perso={m.perso} planche="tenues" i={i} n={TENUES.length} /></Choix>)}</Groupe>
              ))}
            </>
          )}
          {vue === 'decor' && <div className="grid grid-cols-3 gap-2.5">{[...FONDS].sort((x, y) => Number(!!y.premium) - Number(!!x.premium)).map((f) => <Choix key={f.id} nom={f.nom} actif={look.fond === f.id} ferme={!!f.premium && !acces.premium} onClick={() => changer({ fond: f.id })}><Fond id={f.id} className="aspect-square w-full" /></Choix>)}</div>}
          {vue === 'gestes' && <ChoixGeste acces={acces.premium} valeur={favori?.id} onJouer={jouer} onHasard={() => reagir(...auHasard(REACTIONS), 1900)} />}
          {vue in RAYONS && <div className="grid grid-cols-4 gap-2.5">{RAYONS[vue as Rayon].map((a, i, l) => visible(`${vue}/${a.id}`, acces) && <Choix key={a.id} nom={a.nom} actif={habits[vue as Rayon] === a.id} ferme={!ouvert(`${vue}/${a.id}`, acces)} onClick={() => mettre({ [vue]: a.id })}><Case perso={m.perso} planche={vue} i={i} n={l.length} /></Choix>)}</div>}
        </div>
      </section>
      {achat && <Obtenir offres={offres} perso={m.perso} onFermer={() => acheter(false)} />}
      {nomme && <Nommer onFermer={() => nommer(null)} onGarder={(nom) => { void garderTenue(nom, m.perso, habits, nomme.image); nommer(null) }} />}
    </main>
  )
}

/** Articles du rayon ouvert, dans l'ordre où on les voit. */
const aPrevoir = (vue: Vue) => (vue === 'tenues'
  ? FAMILLES.flatMap((f) => TENUES.filter((t) => t.famille === f)).flatMap((t) => (Object.keys(t.habits) as Rayon[]).map((r) => ({ rayon: r, l: article(r, t.habits[r]!).l })))
  : vue in RAYONS ? RAYONS[vue as Rayon].map((a) => ({ rayon: vue as Rayon, l: a.l })) : [])

/** Les exclusives d'abord : c'est la nouveauté. */
const FAMILLES = [...new Set(TENUES.map((t) => t.famille))].sort((a, b) => Number(b === 'Exclusives') - Number(a === 'Exclusives'))

/** Ce qui manque pour garder l'essai, la tenue entière d'abord. */
function Obtenir({ offres, perso, onFermer }: { offres: Objet[]; perso: Perso; onFermer: () => void }) {
  const acces = useAcces()
  const [choisi, choisir] = useState(offres[0]!)
  return (
    <Feuille ouvert titre="Obtenir" onFermer={onFermer} pied={<BoutonObjet o={choisi} />}>
      <div role="radiogroup" aria-label="Ce que tu veux obtenir" className="grid gap-2">
        {offres.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={choisi.id === o.id} onClick={() => choisir(o)} className={`touche-carte flex items-center gap-3 rounded-l p-2 pr-4 text-left ${choisi.id === o.id ? 'outline-3 -outline-offset-3 outline-accent' : ''}`}>
            <span className="vitrine grid w-16 shrink-0 place-items-center rounded-m p-1"><ImageObjet o={o} perso={perso} className={o.tenue ? 'w-10' : 'w-14'} /></span>
            <span className="min-w-0 flex-1"><span className="block font-bold">{o.nom}</span><span className="block text-[15px] text-encre-2">{o.tenue ? `Tenue entière, ${contenu(o.tenue.habits).length} articles` : 'Cet article seul'}</span></span>
            <span className="chiffres text-[17px]">{o.mode === 'premium' ? 'Premium' : acces.demandes.has(o.id) ? etatObjet(o, acces) : euros(o.prix)}</span>
          </button>
        ))}
      </div>
      {!acces.config.paiement && <p className="mt-3 px-1 text-[15px] text-encre-2">Le paiement n’est pas ouvert : c’est Livio qui offre les tenues.</p>}
    </Feuille>
  )
}

function ChoixGeste({ acces, valeur, onJouer, onHasard }: { acces: boolean; valeur: string | undefined; onJouer: (g: Geste) => void; onHasard: () => void }) {
  const nav = useNavigate()
  const l: (Geste | null)[] = [null, ...GESTES]
  return (
    <>
      <p className="mb-3 px-1 text-[15px] text-encre-2">Ce que fait ta mascotte quand tu la touches, ici et dans la discussion.{acces ? '' : ' Appuie pour voir ; pour en garder un, il faut le Premium.'}</p>
      <div className="grid grid-cols-2 gap-2.5">
        {l.map((g) => {
          const actif = valeur === g?.id
          return (
            <button key={g?.id ?? 'hasard'} type="button" aria-pressed={actif} onClick={() => { if (g) onJouer(g); else onHasard(); if (acces || !g) void majMascotte({ geste: g?.id ?? '' }) }} className={`touche-carte flex min-h-14 items-center gap-2 rounded-m px-3.5 text-left font-semibold ${actif ? 'outline-3 -outline-offset-3 outline-accent' : ''}`}>
              <span className="min-w-0 flex-1">{g?.nom ?? 'Au hasard'}</span>
              {g && !acces ? <><Icone nom="cadenas" taille={18} className="text-or" /><span className="sr-only">Premium</span></> : actif && <Icone nom="valide" taille={18} strokeWidth={3.2} className="text-accent-texte" />}
            </button>
          )
        })}
      </div>
      {!acces && <Bouton icone="couronne" className="mt-3 w-full" onClick={() => void nav('/premium')}>Voir le Premium</Bouton>}
    </>
  )
}

const Groupe = ({ nom, suite, children }: { nom: string; suite?: React.ReactNode; children: React.ReactNode }) => <section className="mb-4"><div className="flex items-center justify-between"><h2 className="mb-2 px-1 text-[17px]">{nom}</h2>{suite}</div><div className="grid grid-cols-4 gap-2.5">{children}</div></section>

function Choix({ nom, actif, ferme, onClick, children }: { nom: string; actif: boolean; ferme?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={actif} onClick={onClick} className="touche-carte relative flex flex-col rounded-m text-center">
      <span className="block overflow-hidden rounded-t-m">{children}</span>
      <span className="grid flex-1 place-items-center px-1 pt-1 pb-2 text-[13px] leading-tight font-semibold hyphens-auto" lang="fr">{nom}</span>
      {ferme && !actif && <span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-surface-3 text-or"><Icone nom="cadenas" taille={14} strokeWidth={2.6} /><span className="sr-only">À débloquer</span></span>}
      {actif && <><span className="pointer-events-none absolute inset-0 rounded-m border-3 border-accent" /><span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full plein"><Icone nom="valide" taille={14} strokeWidth={3.4} /></span></>}
    </button>
  )
}

function MaTenue({ t, onMettre }: { t: TenuePerso; onMettre: () => void }) {
  const [sur, demander] = useState(false)
  const url = useMemo(() => (t.image ? URL.createObjectURL(t.image) : null), [t.image])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  return (
    <div className="relative">
      <Choix nom={t.nom} actif={false} onClick={onMettre}>{url ? <img src={url} alt="" className="aspect-[180/262] w-full object-cover" /> : <span className="grid aspect-[180/262] place-items-center"><Icone nom="cintre" taille={40} className="text-encre-2" /></span>}</Choix>
      <button type="button" aria-label={`Supprimer ${t.nom}`} onClick={() => demander(true)} className="absolute -top-1 -right-1 grid size-12 place-items-center"><span className="grid size-8 place-items-center rounded-full bg-surface-3"><Icone nom="croix" taille={16} strokeWidth={2.6} /></span></button>
      <Feuille ouvert={sur} titre={`Supprimer ${t.nom} ?`} onFermer={() => demander(false)} pied={<Bouton variante="danger" icone="corbeille" className="min-h-14 w-full" onClick={() => void supprimerTenue(t.id)}>Supprimer</Bouton>}>Les vêtements restent dans la garde-robe.</Feuille>
    </div>
  )
}

function Nommer({ onFermer, onGarder }: { onFermer: () => void; onGarder: (nom: string) => void }) {
  const [nom, ecrire] = useState('')
  return (
    <Feuille ouvert titre="Garder cette tenue" onFermer={onFermer} pied={<Bouton variante="principal" className="min-h-14 w-full" disabled={!nom.trim()} onClick={() => onGarder(nom)}>Garder</Bouton>}>
      <Champ nom="Nom de la tenue" valeur={nom} onChange={ecrire} maxLength={24} placeholder="Jour de jambes" enterKeyHint="done" onKeyDown={(e) => { if (e.key === 'Enter' && nom.trim()) onGarder(nom) }} />
    </Feuille>
  )
}
