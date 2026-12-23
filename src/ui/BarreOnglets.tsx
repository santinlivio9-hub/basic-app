import { useEffect, useLayoutEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Icone } from './icones.tsx'

export interface Onglet {
  nom: string
  icone: string
  univers: 'muscu' | 'nutrition' | 'suivi'
  /** Écran à ouvrir ; sans lui, l'onglet fait une action. */
  vers?: string
  agir?: () => void
  /** Bouton central : son icône est posée sur une pastille de couleur. */
  vedette?: boolean
}

const Contenu = ({ o, actif }: { o: Onglet; actif?: boolean }) => (
  <>
    <span className={`grid h-[30px] place-items-center ${o.vedette ? 'plein w-[50px] rounded-full' : ''}`}><Icone nom={o.icone} taille={o.vedette ? 23 : 26} strokeWidth={actif || o.vedette ? 2.4 : 1.9} /></span>
    {o.nom}
  </>
)

const CASE = 'flex h-full min-w-0 flex-1 basis-0 flex-col items-center justify-center gap-0.5 text-[12px] leading-tight font-semibold'
const borner = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))

/** Barre d'onglets en verre. La loupe est un petit ressort : elle glisse vers l'onglet touché, ou suit le doigt qu'on fait courir sur la barre, puis ouvre l'onglet où on la lâche. */
export function BarreOnglets({ onglets, actif, dessus }: { onglets: Onglet[]; actif: number; dessus?: ReactNode }) {
  const piste = useRef<HTMLDivElement>(null)
  const cases = useRef<(HTMLElement | null)[]>([])
  const r = useRef({ x: 0, v: 0, g: 0, cible: 0, large: 0, doigt: null as { id: number; x0: number; glisse: boolean } | null, image: 0, avant: 0, ignorer: 0, actif })

  const peindre = () => {
    const { x, v, g, large } = r.current, s = piste.current?.style
    if (!s) return
    s.setProperty('--x', `${x.toFixed(2)}px`)
    s.setProperty('--l', `${large}px`)
    s.setProperty('--g', g.toFixed(3))
    s.setProperty('--e', Math.min(0.2, Math.abs(v) / 7000).toFixed(3))
  }
  const avancer = (t: number) => {
    const m = r.current
    const dt = Math.min(1 / 30, (t - m.avant) / 1000 || 1 / 60) / 3
    m.avant = t
    for (let i = 0; i < 3; i++) {
      m.v += (-(m.x - m.cible) * (m.doigt?.glisse ? 1400 : 560) - m.v * (m.doigt?.glisse ? 72 : 35)) * dt
      m.x += m.v * dt
      const gonfle = m.doigt || Math.abs(m.x - m.cible) > 8 ? 1 : 0
      m.g += (gonfle - m.g) * (1 - Math.exp(-dt * 16))
    }
    const fini = !m.doigt && Math.abs(m.x - m.cible) < 0.3 && Math.abs(m.v) < 4 && m.g < 0.01
    if (fini) { m.x = m.cible; m.v = 0; m.g = 0 }
    peindre()
    m.image = fini ? 0 : requestAnimationFrame(avancer)
  }
  const viser = (x: number) => {
    const m = r.current
    m.cible = x
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { m.x = x; m.v = 0; m.g = 0; return peindre() }
    if (!m.image) { m.avant = performance.now(); m.image = requestAnimationFrame(avancer) }
  }

  useLayoutEffect(() => {
    const m = r.current, p = piste.current!
    const mesurer = () => { m.large = p.clientWidth / onglets.length; m.x = m.cible = m.actif * m.large; m.v = 0; peindre() }
    mesurer()
    const o = new ResizeObserver(() => { if (Math.abs(p.clientWidth / onglets.length - m.large) > 0.1) mesurer() })
    o.observe(p)
    return () => { o.disconnect(); cancelAnimationFrame(m.image); m.image = 0 }
  }, [onglets.length])
  useEffect(() => { const m = r.current; if (m.actif === actif) return; m.actif = actif; if (!m.doigt) viser(actif * m.large) })

  const place = (e: PointerEvent) => { const b = piste.current!.getBoundingClientRect(); return borner(e.clientX - b.left, 0, b.width - 1) }
  const poser = (e: PointerEvent) => {
    if (!e.isPrimary || e.button) return
    const m = r.current
    m.ignorer = 0
    m.doigt = { id: e.pointerId, x0: e.clientX, glisse: false }
    viser(Math.floor(place(e) / m.large) * m.large)
  }
  const bouger = (e: PointerEvent<HTMLElement>) => {
    const m = r.current
    if (m.doigt?.id !== e.pointerId) return
    if (!m.doigt.glisse) {
      if (Math.abs(e.clientX - m.doigt.x0) < 7) return
      m.doigt.glisse = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    viser(borner(place(e) - m.large / 2, 0, m.large * (onglets.length - 1)))
  }
  const lacher = (e: PointerEvent) => {
    const m = r.current, d = m.doigt
    if (d?.id !== e.pointerId) return
    m.doigt = null
    const i = Math.floor(place(e) / m.large)
    const retour = e.type !== 'pointerup' || !onglets[i]!.vers
    viser((retour ? m.actif : i) * m.large)
    // Après un glissé, le navigateur ne clique sur rien : on ouvre l'onglet choisi.
    if (d.glisse && e.type === 'pointerup') { m.ignorer = e.timeStamp + 400; cases.current[i]?.click() }
  }

  return (
    <div className="fond-onglets pointer-events-none sticky bottom-0 z-30 px-3 pb-[max(calc(env(safe-area-inset-bottom)-8px),10px)] *:pointer-events-auto">
      <div className="relative mx-auto max-w-[460px]">{dessus}</div>
      <nav
        aria-label="Principale"
        className="verre mx-auto h-[66px] max-w-[460px] touch-none rounded-full px-[5px] select-none [-webkit-touch-callout:none]"
        onPointerDown={poser} onPointerMove={bouger} onPointerUp={lacher} onPointerCancel={lacher}
        onClickCapture={(e) => { if (e.isTrusted && e.timeStamp < r.current.ignorer) { e.preventDefault(); e.stopPropagation() } }}
      >
        <div ref={piste} className="relative h-full">
          <div className="onglets-base flex h-full">
            {onglets.map((o, i) => o.vers
              ? <Link key={o.nom} ref={(e) => { cases.current[i] = e }} to={o.vers} draggable={false} aria-current={i === actif ? 'page' : undefined} className={CASE}><Contenu o={o} /></Link>
              : <button key={o.nom} ref={(e) => { cases.current[i] = e }} type="button" data-univers={o.univers} onClick={o.agir} className={`${CASE} text-encre`}><Contenu o={o} /></button>)}
          </div>
          <div aria-hidden="true" className="loupe">
            <span className="loupe-fond" />
            <span className="absolute inset-0 overflow-hidden rounded-full">
              <span className="loupe-vue flex">
                {onglets.map((o) => <span key={o.nom} data-univers={o.univers} className={`${CASE} text-accent-texte`}><Contenu o={o} actif /></span>)}
              </span>
            </span>
            <span className="loupe-bord" />
          </div>
        </div>
      </nav>
    </div>
  )
}
