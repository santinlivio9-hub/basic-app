import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { garderTenue, majMascotte, supprimerTenue } from '../../db/mascotte.ts'
import type { TenuePerso } from '../../db/types.ts'
import { Fond, FONDS } from '../../mascotte/Fond.tsx'
import { completer, PERSOS, RAYONS, TENUES, type Habits, type Look, type Perso, type Rayon } from '../../mascotte/garderobe.ts'
import type { NomPose, NomVisage } from '../../mascotte/poses.ts'
import { Scene } from '../../mascotte/Scene.tsx'
import type { Plan } from '../../mascotte/studio.ts'
import { Bouton, BoutonIcone, Champ, Feuille, Puce, Segments } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'

type Vue = 'tenues' | Rayon | 'decor'
const VUES: { v: Vue; nom: string }[] = [{ v: 'tenues', nom: 'Tenues' }, { v: 'hauts', nom: 'Hauts' }, { v: 'bas', nom: 'Bas' }, { v: 'chaussures', nom: 'Chaussures' }, { v: 'chapeaux', nom: 'Chapeaux' }, { v: 'lunettes', nom: 'Lunettes' }, { v: 'cheveux', nom: 'Cheveux' }, { v: 'couleurs', nom: 'Couleur' }, { v: 'barbe', nom: 'Barbe' }, { v: 'accessoires', nom: 'Accessoires' }, { v: 'mains', nom: 'En main' }, { v: 'decor', nom: 'Décor' }]
const PLANS: Partial<Record<Vue, [Plan, number]>> = { chapeaux: ['tete', 1.35], lunettes: ['tete', 1.2], cheveux: ['tete', 1.3], couleurs: ['tete', 1.3], barbe: ['tete', 1.2], hauts: ['buste', 1.02], chaussures: ['jambes', 1] }
const REACTIONS: [NomPose, NomVisage][] = [['biceps', 'rire'], ['coucou', 'content'], ['pouce', 'content'], ['victoire', 'rire'], ['salut', 'neutre'], ['garde', 'mechant'], ['hausse', 'surpris']]
const auHasard = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!

/** Une case de planche : toutes les images d'un rayon tiennent dans un seul fichier, six par ligne. */
function Case({ perso, planche, i, n }: { perso: Perso; planche: string; i: number; n: number }) {
  const lignes = Math.ceil(n / 6)
  return <span aria-hidden="true" className="block w-full" style={{ aspectRatio: planche === 'tenues' ? '180 / 262' : '180 / 190', backgroundImage: `url(${import.meta.env.BASE_URL}mascottes/images/garde-${perso}-${planche}.webp)`, backgroundSize: `600% ${lignes * 100}%`, backgroundPosition: `${(i % 6) * 20}% ${lignes > 1 ? (Math.floor(i / 6) * 100) / (lignes - 1) : 0}%` }} />
}

export default function GardeRobe() {
  const { mascotte: m } = useDonnees()
  const nav = useNavigate()
  const [vue, voir] = useState<Vue>('tenues')
  const [annulables, empiler] = useState<Look[]>([])
  const [etat, animer] = useState<{ pose: NomPose; visage: NomVisage; saut: number }>({ pose: 'hanches', visage: 'content', saut: 0 })
  const [nomme, nommer] = useState<{ image: Blob | null } | null>(null)
  const tenues = useLiveQuery(() => db.tenues.toArray())
  const capture = useRef<(() => Promise<Blob | null>) | null>(null)
  const minuteur = useRef(0)
  const habits = m.habits[m.perso]
  const look = useMemo<Look>(() => ({ perso: m.perso, habits: { ...habits }, fond: m.fond }), [m.perso, habits, m.fond])

  const calmer = (ms: number) => { clearTimeout(minuteur.current); minuteur.current = window.setTimeout(() => animer((e) => ({ ...e, pose: 'hanches', visage: 'content' })), ms) }
  useEffect(() => () => clearTimeout(minuteur.current), [])
  const poser = (l: Look) => majMascotte({ perso: l.perso, fond: l.fond, habits: { ...m.habits, [l.perso]: l.habits } })
  const changer = (l: Partial<Look>) => { empiler((p) => [...p.slice(-29), look]); void poser({ ...look, ...l }) }
  const mettre = (h: Partial<Habits>) => { changer({ habits: { ...habits, ...h } }); animer((e) => ({ pose: PLANS[vue]?.[0] === 'tete' ? 'hanches' : 'pouce', visage: 'content', saut: e.saut + 1 })); calmer(1500) }
  const toucher = () => { const [pose, visage] = auHasard(REACTIONS); animer((e) => ({ ...e, pose, visage })); calmer(1900) }
  const hasard = () => {
    const h = Object.fromEntries((Object.keys(RAYONS) as Rayon[]).filter((r) => !['cheveux', 'couleurs', 'barbe'].includes(r)).map((r) => [r, ['chapeaux', 'lunettes', 'accessoires', 'mains'].includes(r) && Math.random() < 0.5 ? 'rien' : auHasard(RAYONS[r]).id]))
    mettre(h)
  }
  const finir = () => {
    if (window.history.state?.idx > 0) void nav(-1); else void nav('/', { replace: true })
  }
  const [plan, zoom] = PLANS[vue] ?? ['pied', 1.06]
  const portee = (h: Partial<Habits>) => (Object.keys(h) as Rayon[]).every((r) => habits[r] === h[r])

  return (
    <main className="fixed inset-0 flex flex-col bg-fond">
      <h1 className="sr-only">Garde-robe</h1>
      <Scene look={look} pose={etat.pose} visage={etat.visage} saut={etat.saut} plan={plan} zoom={zoom} onToucher={toucher} capture={(f) => { capture.current = f }} marge="inset-x-0 top-[calc(env(safe-area-inset-top)+60px)] bottom-5" className="min-h-0 flex-1">
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 px-4 pt-[calc(env(safe-area-inset-top)+8px)] *:pointer-events-auto">
          <div className="grid gap-2">
            <BoutonIcone icone="retablir" nom="Annuler le dernier changement" disabled={!annulables.length} onClick={() => { void poser(annulables.at(-1)!); empiler((p) => p.slice(0, -1)) }} />
            <BoutonIcone icone="de" nom="Tenue au hasard" onClick={hasard} />
          </div>
          <div className="w-[168px]"><Segments nom="Personnage" valeur={m.perso} options={PERSOS} onChange={(perso) => { changer({ perso, habits: m.habits[perso] }); animer((e) => ({ pose: 'coucou', visage: 'content', saut: e.saut + 1 })); calmer(1800) }} /></div>
          <Bouton variante="principal" onClick={finir}>Terminé</Bouton>
        </div>
      </Scene>

      <section className="dock relative -mt-5 flex h-[47dvh] min-h-[300px] flex-col">
        <div role="group" aria-label="Rayons" className="defile flex shrink-0 gap-2 px-4 pt-4">
          {VUES.map((x) => <Puce key={x.v} actif={vue === x.v} onClick={() => voir(x.v)}>{x.nom}</Puce>)}
        </div>
        <div key={vue} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+20px)]">
          {vue === 'tenues' && (
            <>
              <Bouton icone="plus" className="mb-3 w-full" onClick={() => void (async () => nommer({ image: (await capture.current?.()) ?? null }))()}>Garder cette tenue</Bouton>
              {!!tenues?.length && <Groupe nom="Mes tenues">{tenues.map((t) => <MaTenue key={t.id} t={t} onMettre={() => mettre(completer(t.habits))} />)}</Groupe>}
              {[...new Set(TENUES.map((t) => t.famille))].map((f) => (
                <Groupe key={f} nom={f}>{TENUES.map((t, i) => t.famille === f && <Choix key={t.id} nom={t.nom} actif={portee(t.habits)} onClick={() => mettre(t.habits)}><Case perso={m.perso} planche="tenues" i={i} n={TENUES.length} /></Choix>)}</Groupe>
              ))}
            </>
          )}
          {vue === 'decor' && <div className="grid grid-cols-3 gap-2.5">{FONDS.map((f) => <Choix key={f.id} nom={f.nom} actif={m.fond === f.id} onClick={() => changer({ fond: f.id })}><Fond id={f.id} className="aspect-square w-full" /></Choix>)}</div>}
          {vue in RAYONS && <div className="grid grid-cols-4 gap-2.5">{RAYONS[vue as Rayon].map((a, i, l) => <Choix key={a.id} nom={a.nom} actif={habits[vue as Rayon] === a.id} onClick={() => mettre({ [vue]: a.id })}><Case perso={m.perso} planche={vue} i={i} n={l.length} /></Choix>)}</div>}
        </div>
      </section>
      {nomme && <Nommer onFermer={() => nommer(null)} onGarder={(nom) => { void garderTenue(nom, m.perso, habits, nomme.image); nommer(null) }} />}
    </main>
  )
}

const Groupe = ({ nom, children }: { nom: string; children: React.ReactNode }) => <section className="mb-4"><h2 className="mb-2 px-1 text-[17px]">{nom}</h2><div className="grid grid-cols-4 gap-2.5">{children}</div></section>

function Choix({ nom, actif, onClick, children }: { nom: string; actif: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={actif} onClick={onClick} className="touche-carte relative flex flex-col rounded-m bg-surface-2 text-center">
      <span className="block overflow-hidden rounded-t-m">{children}</span>
      <span className="grid flex-1 place-items-center px-1 pt-1 pb-2 text-[13px] leading-tight font-semibold hyphens-auto" lang="fr">{nom}</span>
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
