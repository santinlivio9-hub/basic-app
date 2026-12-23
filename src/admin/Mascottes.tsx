import { useEffect, useMemo, useRef, useState } from 'react'
import type { Studio } from '../mascotte/photo.ts'
import { Bouton, Feuille, Section } from '../ui/base.tsx'
import { decrire, lireLignes, personnalisee, type Mascottes, type Porte } from './mascottes.ts'
import { lireMascottes } from './serveur.ts'

type Rate = (x: unknown) => void

// Un seul appareil photo 3D pour toute la page, une photo à la fois. Chaque tenue n'est photographiée qu'une fois.
const photos = new Map<string, Promise<string>>()
let studio: Studio | null = null, tour: Promise<unknown> = Promise.resolve(), repos: ReturnType<typeof setTimeout> | undefined
function photographier({ perso, habits }: Porte): Promise<string> {
  const cle = JSON.stringify([perso, habits])
  const deja = photos.get(cle)
  if (deja) return deja
  const prise = tour.then(async () => {
    clearTimeout(repos)
    try {
      studio ??= new (await import('../mascotte/photo.ts')).Studio()
      const k = await studio.prendre({ look: { perso, habits, fond: '' }, plan: 'pied', pose: 'hanches', visage: 'content', l: 340, h: 540 })
      const b = await new Promise<Blob | null>((ok) => k.toBlob(ok, 'image/webp', 0.88))
      if (!b) throw new Error('image')
      return URL.createObjectURL(b)
    } finally { repos = setTimeout(() => { studio?.fermer(); studio = null }, 20_000) }
  })
  photos.set(cle, prise)
  // Une photo ratée se retente à la prochaine ouverture.
  tour = prise.catch(() => { photos.delete(cle) })
  return prise
}

function Photo({ p, titre, actif = false }: { p: Porte; titre: string; actif?: boolean }) {
  const [src, setSrc] = useState<string | null>(p.origine ? `${import.meta.env.BASE_URL}mascottes/images/${p.perso}-pied.webp` : null)
  const [ratee, setRatee] = useState(false)
  const cadre = useRef<HTMLElement>(null)
  useEffect(() => {
    if (p.origine) return
    let la = true
    // La 3D ne travaille que pour ce qui est à l'écran.
    const o = new IntersectionObserver((l) => {
      if (!l.some((x) => x.isIntersecting)) return
      o.disconnect()
      photographier(p).then((u) => { if (la) setSrc(u) }, () => { if (la) setRatee(true) })
    }, { rootMargin: '200px' })
    o.observe(cadre.current!)
    return () => { la = false; o.disconnect() }
  }, [p])
  const detail = p.origine ? 'Tenue d’origine' : decrire(p)
  return (
    <figure ref={cadre} className="min-w-0">
      <div className="creux relative grid aspect-[34/54] place-items-center overflow-hidden rounded-m bg-surface">
        {src ? <img src={src} alt={`${titre} : ${detail}`} width={340} height={540} draggable={false} className="absolute inset-0 size-full object-contain [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_84%,transparent)]" /> : <span role="status" className="px-3 text-center text-[15px] text-encre-2">{ratee ? 'Image impossible sur cet appareil' : 'Habillage…'}</span>}
      </div>
      <figcaption className="mt-2 px-1">
        <span className="block leading-snug font-semibold break-words">{titre}</span>
        {actif && <span className="block text-[15px] font-semibold text-accent-texte">Son compagnon</span>}
        <span className="block text-[15px] leading-snug break-words text-encre-2">{detail}</span>
      </figcaption>
    </figure>
  )
}

const NOMS = { livio: 'Livio', rato: 'Rato' }
function Tenues({ m }: { m: Mascottes }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">{m.portees.map((p) => <Photo key={p.perso} p={p} titre={NOMS[p.perso]} actif={m.actif === p.perso} />)}</div>
      {m.gardees.length > 0 && <>
        <p className="mt-4 mb-2 px-1 font-semibold">Tenues gardées</p>
        <div className="grid grid-cols-3 gap-2.5">{m.gardees.map((p, i) => <Photo key={i} p={p} titre={p.nom} />)}</div>
      </>}
    </>
  )
}

/** Lit les tenues à l'ouverture. `null` : lecture en cours. */
function useMascottes(id: string | undefined, rate: Rate) {
  const [l, setL] = useState<Map<string, Mascottes> | null>(null)
  const [panne, setPanne] = useState(false)
  const [essai, setEssai] = useState(0)
  useEffect(() => {
    let la = true
    lireMascottes(id).then((x) => { if (la) { setL(lireLignes(x)); setPanne(false) } }, (x) => { if (la) { setPanne(true); rate(x) } })
    return () => { la = false }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [id, essai])
  return { l, panne, reessayer: () => { setPanne(false); setEssai(essai + 1) } }
}
const Etat = ({ panne, reessayer }: { panne: boolean; reessayer: () => void }) => (panne ? <><p className="mb-2 px-1 text-encre-2">Les tenues n’ont pas pu être lues.</p><Bouton onClick={reessayer}>Réessayer</Bouton></> : <p role="status" className="px-1 text-encre-2">Lecture…</p>)

/** Dans la fiche d'une personne. */
export function SesMascottes({ id, rate }: { id: string; rate: Rate }) {
  const { l, panne, reessayer } = useMascottes(id, rate)
  const m = l?.get(id)
  return <Section titre="Ses mascottes">{!l ? <Etat panne={panne} reessayer={reessayer} /> : m && personnalisee(m) ? <Tenues m={m} /> : <p className="px-1 text-encre-2">Livio et Rato ont encore leur tenue d’origine.</p>}</Section>
}

/** Tout le monde à la suite : ceux qui ont changé quelque chose d'abord, les autres en une ligne. */
export function Galerie({ personnes, rate, onFermer }: { personnes: { id: string; nom: string }[]; rate: Rate; onFermer: () => void }) {
  const { l, panne, reessayer } = useMascottes(undefined, rate)
  const [avec, sans] = useMemo(() => [personnes.filter((p) => personnalisee(l?.get(p.id))), personnes.filter((p) => !personnalisee(l?.get(p.id)))], [personnes, l])
  return (
    <Feuille ouvert titre="Les mascottes de chacun" onFermer={onFermer}>
      {!l ? <Etat panne={panne} reessayer={reessayer} /> : <>
        {avec.map((p) => <section key={p.id} aria-label={p.nom} className="mb-7"><h3 className="mb-2.5 px-1 text-[20px] font-bold break-words">{p.nom}</h3><Tenues m={l.get(p.id)!} /></section>)}
        {sans.length > 0 && <p className="px-1 text-encre-2">Encore en tenue d’origine : {sans.map((p) => p.nom).join(', ')}.</p>}
      </>}
    </Feuille>
  )
}
