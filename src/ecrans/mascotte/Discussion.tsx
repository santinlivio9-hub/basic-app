import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { db } from '../../db/base.ts'
import { useAcces } from '../../db/acces.tsx'
import { useDonnees } from '../../db/donnees.tsx'
import { majMascotte } from '../../db/mascotte.ts'
import { ErreurServeur } from '../../compte/serveur.ts'
import { ajouterMessages, effacerMessages, executer, noterCarte } from '../../db/messages.ts'
import type { Message } from '../../db/types.ts'
import { sujetDe } from '../../domaine/comprendre.ts'
import { dateLongue, joursEntre } from '../../domaine/dates.ts'
import { lireCollage, type Carte, type PlatCarte } from '../../domaine/ia.ts'
import { repasDeLHeure } from '../../domaine/nutrition.ts'
import { tempo } from '../../domaine/rythme.ts'
import { graineDe, tirer, TONS_MASCOTTE } from '../../domaine/repliques.ts'
import { humeurDe, situations } from '../../domaine/situation.ts'
import { direNote, ouvrir, repondre, sansIA, vautIA, type Action, type Bouton as BoutonDit, type Reponse } from '../../mascotte/discussion.ts'
import { PERSOS, type Look } from '../../mascotte/garderobe.ts'
import { HUMEURS, type Humeur } from '../../mascotte/poses.ts'
import { ACCUEIL } from '../../mascotte/repliques/accueil.ts'
import { CHIFFRES } from '../../mascotte/repliques/chiffres.ts'
import { geste } from '../../mascotte/gestes.ts'
import { Scene } from '../../mascotte/Scene.tsx'
import { Bouton, BoutonIcone, Coche, Feuille, Segments } from '../../ui/base.tsx'
import { Icone } from '../../ui/icones.tsx'
import { annoncer } from '../../ui/Annonces.tsx'
import { reduirePhoto } from '../../ui/photo.ts'
import { jouer } from '../../ui/son.ts'
import { CarteRepas } from './CarteRepas.tsx'
import { interroger, useIA } from './ia.ts'
import { MonClaude } from './MonClaude.tsx'
import { AccordIA, ReglageIA } from './ReglageIA.tsx'
import { useContexte } from './useContexte.ts'
import { useGeste } from './geste.ts'

/** Au-delà, c'est une nouvelle conversation : la mascotte reprend la parole. */
const PAUSE = 4 * 3_600_000
const versMessages = (r: Reponse, perso: Message['perso']): Omit<Message, 'id' | 't'>[] => r.textes.map((texte, i, l) => ({
  de: 'mascotte', texte, ...(perso && { perso }), humeur: r.humeur, sujet: r.sujet,
  ...(i === l.length - 1 && { suggestions: r.suggestions, ...(r.boutons?.length && { boutons: r.boutons }), ...(r.propose && { propose: r.propose }), ...(r.carte && { carte: r.carte }) }),
}))

/** La hauteur libre au-dessus du clavier de l'iPhone, qui recouvre la page au lieu de la réduire. */
function useZoneVisible() {
  const [z, setZ] = useState({ h: window.innerHeight, y: 0, clavier: false })
  useEffect(() => {
    const v = window.visualViewport
    if (!v) return
    let haut = v.height
    const maj = () => { haut = Math.max(haut, v.height); setZ({ h: v.height, y: v.offsetTop, clavier: v.height < haut * 0.75 }) }
    maj()
    v.addEventListener('resize', maj); v.addEventListener('scroll', maj)
    return () => { v.removeEventListener('resize', maj); v.removeEventListener('scroll', maj) }
  }, [])
  return z
}

export default function Discussion() {
  const { mascotte: m } = useDonnees()
  const nav = useNavigate()
  const { state } = useLocation() as { state: { texte?: string; humeur?: Humeur } | null }
  const messages = useLiveQuery(() => db.messages.orderBy('t').toArray())
  const x = useContexte(!!messages?.some((q) => q.fait))
  const zone = useZoneVisible()
  const [texte, ecrire] = useState('')
  const [etat, passer] = useState<'lit' | 'ecrit' | null>(null)
  const reflechit = etat !== null
  const [reaction, reagir] = useState<Humeur | null>(null)
  const [feuille, montrer] = useState<'ton' | 'effacer' | null>(null)
  const liste = useRef<HTMLDivElement>(null)
  const champ = useRef<HTMLTextAreaElement>(null)
  const pellicule = useRef<HTMLInputElement>(null)
  const [photo, joindre] = useState<string | null>(null)
  const [claude, demander] = useState<{ texte: string; repas: boolean; photo?: string } | null>(null)
  const ia = useIA()
  const ouvert = useRef(false)
  /** La réponse en train de s'écrire. `presser` affiche le reste tout de suite. */
  const enCours = useRef<{ fin: Promise<void>; presser: () => void } | null>(null)
  const present = useRef({ x, m, ia })
  useEffect(() => { present.current = { x, m, ia } })
  const dernier = messages?.at(-1)
  const parlant = dernier?.de === 'mascotte' ? dernier : null

  const agir = (a: Action) => (a.type === 'lancer' ? Promise.resolve(void x?.lancer()) : x ? executer(a, x.jour, x.aliment) : Promise.resolve(undefined))
  /** Lit, écrit, puis affiche un message à la fois. Quitter l'écran ou répondre par-dessus affiche la suite aussitôt : rien ne se perd. */
  const dire = (recu: string, l: Omit<Message, 'id' | 't'>[], urgent = false): Promise<void> => {
    let vite = false, reveiller = () => {}
    const attendre = (ms: number) => (vite || !ms ? Promise.resolve() : new Promise<void>((ok) => { const n = setTimeout(ok, ms); reveiller = () => { clearTimeout(n); ok() } }))
    const t = tempo(recu, l.map((q) => q.texte), urgent)
    const jouee = (async () => {
      if (recu) { passer('lit'); await attendre(t.lire) }
      for (const [i, q] of l.entries()) {
        if (vite) { await ajouterMessages(l.slice(i)); break }
        passer('ecrit')
        await attendre(t.ecrire[i]!)
        await ajouterMessages([q])
        jouer('message')
        if (i < l.length - 1) { passer('lit'); await attendre(urgent ? 0 : 380) }
      }
    })().finally(() => { enCours.current = null; passer(null) })
    enCours.current = { fin: jouee, presser: () => { vite = true; reveiller() } }
    return jouee
  }
  useEffect(() => {
    const presser = () => enCours.current?.presser()
    window.addEventListener('pagehide', presser)
    return () => { window.removeEventListener('pagehide', presser); presser() }
  }, [])

  const file = useRef<Promise<void>>(Promise.resolve())
  /** Une chose à la fois : la réponse en cours s'affiche d'abord, dans l'ordre. */
  const enFile = (f: () => Promise<void>) => {
    enCours.current?.presser()
    file.current = file.current.then(async () => { enCours.current?.presser(); await enCours.current?.fin; await f() }).catch(() => passer(null))
  }
  const envoyer = (t: string) => {
    const image = photo ?? undefined
    if ((!t.trim() && !image) || !x || !messages) return
    ecrire('')
    joindre(null)
    passer('lit')
    enFile(() => traiter(t.trim(), image))
  }
  /** Le repas validé est au carnet : elle réagit. */
  const apresNote = async (c: Carte) => {
    const { x, m } = present.current
    const dites = new Set((await db.messages.orderBy('t').reverse().limit(60).toArray()).flatMap((q) => (q.de === 'mascotte' ? [q.texte] : [])))
    if (x) void dire('', versMessages(direNote(c, x.contexte, graineDe(`${Date.now()}`), dites), m.perso))
  }
  /** La réponse rapportée de son appli Claude. */
  const rapporter = async (plats: PlatCarte[]) => {
    const { x, m } = present.current
    if (x) await dire('', versMessages({ sujet: 'repascarte', textes: [tirer(CHIFFRES.repascarte, m.ton, m.perso, {}, Date.now())], humeur: 'explique', suggestions: ['Oui, note-le'], carte: { repas: repasDeLHeure(Date.now()), hier: false, plats } }, m.perso))
  }
  const traiter = async (t: string, image?: string) => {
    const { x, m, ia } = present.current
    if (!x) return passer(null)
    passer('lit')
    // Relus dans la base : la réponse précédente vient peut-être d'être affichée d'un coup.
    const avant = await db.messages.orderBy('t').toArray(), d = avant.at(-1), parlant = d?.de === 'mascotte' ? d : null
    const dites = new Set(avant.slice(-60).flatMap((q) => (q.de === 'mascotte' ? [q.texte] : [])))
    const collage = image ? null : lireCollage(t)
    if (collage) return rapporter(collage)
    const aNoter = parlant?.carte && !parlant.fait ? parlant : null
    if (aNoter && !image && sujetDe(t) === 'oui') {
      await ajouterMessages([{ de: 'moi', texte: t }])
      const c = await noterCarte(aNoter.id, x.jour)
      return c ? apresNote(c) : passer(null)
    }
    const dit = image && !t ? null : repondre(t, x.contexte, { sujet: parlant?.sujet ?? null, propose: parlant?.propose ?? null, dites, avant: avant.findLast((q) => q.de === 'moi')?.texte ?? null }, graineDe(`${t}${Date.now()}`))
    let r: Reponse = !dit || (image && !sansIA(dit)) ? { sujet: 'photo', textes: [tirer(CHIFFRES[ia.active ? 'photoratee' : 'photorecue'], m.ton, m.perso, {}, Date.now())], humeur: 'explique', suggestions: [] } : dit
    // Corriger un repas pas encore validé (« non, il y en avait trois ») demande de comprendre la phrase : c'est aussi pour l'IA.
    const quoi = sansIA(r) ? null : image ? 'repas' : vautIA(t, r) ?? (aNoter && ia.active && !r.faire ? 'repas' : null)
    await ajouterMessages([{ de: 'moi', texte: t, ...(image && { photo: image }) }])
    let deIA = false
    if (quoi && ia.active) {
      passer('ecrit')
      try {
        const q = await interroger(t, image, x.contexte, avant, x.aliment)
        if (q) {
          deIA = true
          r = { sujet: 'ia', textes: q.textes, humeur: q.humeur in HUMEURS ? (q.humeur as Humeur) : 'content', suggestions: q.carte ? ['Oui, note-le'] : [], ...(q.carte && { carte: q.carte }) }
        }
      } catch (e) { if (e instanceof ErreurServeur && e.code === 'limite') annoncer('Limite de l’IA atteinte pour aujourd’hui : je réponds avec ma base') }
    }
    if (quoi && !deIA) r = { ...r, boutons: [...(r.boutons ?? []), { nom: 'Demander à mon Claude', icone: 'bulle', claude: { texte: t, repas: quoi === 'repas' } }] }
    const fait = r.faire ? await agir(r.faire) : undefined
    const l = versMessages(r, r.faire?.type === 'perso' ? r.faire.perso : m.perso)
    if (fait) l[0]!.fait = fait
    if (deIA) for (const q of l) q.ia = true
    // Le message suivant n'attend pas la fin de celui-ci : il le presse.
    void dire(deIA ? '' : t, l, r.boutons?.some((b) => 'tel' in b))
  }

  // Elle ouvre la conversation, avec la phrase lue sur l'accueil quand on vient de là.
  useEffect(() => {
    if (!messages || !x) return
    if (ouvert.current && messages.length) return
    if (enCours.current) return
    ouvert.current = true
    const s = situations(x.moment.moment)[0]!
    const deja = messages.some((q) => q.texte === state?.texte)
    if (state?.texte ? deja : dernier && Date.now() - dernier.t < PAUSE) return
    const venu = state?.texte && !deja ? state.texte : null
    const g = graineDe(`${x.jour}${s}`) + messages.length
    const l = versMessages(ouvrir(venu ?? tirer(ACCUEIL[s], m.ton, m.perso, x.moment.variables, g), (venu && state?.humeur) || humeurDe(s, m.ton), g), m.perso)
    // La phrase déjà lue sur l'accueil est là d'office ; une nouvelle s'écrit.
    if (venu) void ajouterMessages(l); else void dire('', l)
  }, [messages, x, state, dernier, m.ton, m.perso])

  // Le dernier message reste visible, clavier ouvert ou non.
  useLayoutEffect(() => { liste.current?.scrollTo({ top: liste.current.scrollHeight }) }, [messages?.length, etat, zone.h])
  useEffect(() => {
    if (!reaction) return
    const t = setTimeout(() => reagir(null), 2200)
    return () => clearTimeout(t)
  }, [reaction])

  const choisirPhoto = async (f: File | undefined) => {
    if (!f) return
    try { joindre((await reduirePhoto(f, 1024)).toDataURL('image/jpeg', 0.8)); champ.current?.focus() } catch { annoncer('Cette photo ne s’ouvre pas') }
  }
  // Le champ grandit avec le message.
  useLayoutEffect(() => { const c = champ.current; if (c) { c.style.height = '0'; c.style.height = `${Math.min(132, Math.max(52, c.scrollHeight + 4))}px` } }, [texte])
  const toucher = (b: BoutonDit, avant?: Message) => { if ('claude' in b) demander({ ...b.claude, ...(avant?.photo && { photo: avant.photo }) }); else if ('vers' in b) void nav(b.vers); else if ('action' in b) void agir(b.action) }

  const habits = m.habits[m.perso]
  const look = useMemo<Look>(() => ({ perso: m.perso, habits: { ...habits }, fond: m.fond }), [m.perso, habits, m.fond])
  const g = useGeste({ pose: 'hanches', visage: 'content' })
  const favori = useAcces().premium ? geste(m.geste) : undefined
  const [pose, visage] = g.etat.actif ? [g.etat.pose, g.etat.visage] as const : HUMEURS[reflechit ? 'pense' : (reaction ?? parlant?.humeur ?? 'calme')]
  const parole = useMemo(() => (parlant ? { id: parlant.id, duree: Math.min(5, 0.6 + parlant.texte.length / 22) } : undefined), [parlant?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const ton = TONS_MASCOTTE.find((t) => t.v === m.ton)!
  const nom = m.perso === 'livio' ? 'Livio' : 'Rato'

  return (
    <main className="fixed inset-x-0 top-0 flex flex-col bg-fond" style={{ height: zone.h, transform: `translateY(${zone.y}px)` }}>
      <h1 className="sr-only">Discussion avec {nom}</h1>
      <Scene look={look} pose={pose} visage={visage} plan={zone.clavier ? 'tete' : 'buste'} zoom={zone.clavier ? 1.35 : 1.1} {...(parole && { parole })} saut={g.etat.saut} tour={g.etat.tour} onToucher={() => favori ? g.jouer(favori) : reagir((['content', 'fort', 'surpris', 'coucou', 'blase'] as const)[Math.floor(Math.random() * 5)]!)} marge="inset-x-0 top-[env(safe-area-inset-top)] bottom-4" className={zone.clavier ? 'h-[26%] shrink-0' : 'h-[40%] shrink-0'}>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between px-4 pt-[calc(env(safe-area-inset-top)+8px)] *:pointer-events-auto">
          <div className="grid gap-2">
            <BoutonIcone icone="retour" nom="Retour" onClick={() => { if (window.history.state?.idx > 0) void nav(-1); else void nav('/', { replace: true }) }} />
          </div>
          <div className="grid justify-items-end gap-2">
            <Bouton aria-label={`Ton de ${nom} : ${ton.nom}`} className="px-4! text-[15px]" onClick={() => montrer('ton')}>{ton.nom}<Icone nom="bas" taille={16} strokeWidth={2.6} /></Bouton>
            {!zone.clavier && <BoutonIcone icone="cintre" nom={`Habiller ${nom}`} onClick={() => void nav('/mascotte/tenue')} />}
            {!zone.clavier && <BoutonIcone icone="corbeille" nom="Effacer la discussion" onClick={() => montrer('effacer')} />}
          </div>
        </div>
      </Scene>

      <section aria-label="Messages" className="dock relative -mt-5 flex min-h-0 flex-1 flex-col">
        <div ref={liste} role="log" aria-busy={reflechit} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-5 pb-3 [mask-image:linear-gradient(transparent,#000_26px)]">
          {messages?.map((q, i) => <Bulle key={q.id} q={q} avant={messages[i - 1]} fin={i === messages.length - 1} onBouton={(b) => toucher(b, messages.slice(0, i).findLast((y) => y.de === 'moi'))}>{q.carte && x && <CarteRepas q={q} carte={q.carte} jour={x.jour} portion={(id) => x.aliment(id)?.portion} onNote={(c) => enFile(() => apresNote(c))} />}</Bulle>)}
          {etat === 'ecrit' && <p aria-label={`${nom} écrit`} className="bulle flex h-11 w-[74px] items-center justify-center gap-1.5 bg-surface-2">{[0, 1, 2].map((i) => <span key={i} className="point size-2 rounded-full bg-encre-2" style={{ animationDelay: `${i * 130}ms` }} />)}</p>}
        </div>
        {!!parlant?.suggestions?.length && !reflechit && (
          <div role="group" aria-label="Réponses rapides" className="defile flex shrink-0 gap-2 px-4 pt-1 pb-2">
            {parlant.suggestions.map((s) => <button key={s} type="button" onClick={() => envoyer(s)} className="touche min-h-12 shrink-0 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap">{s}</button>)}
          </div>
        )}
        {photo && (
          <div className="flex shrink-0 items-center gap-3 px-4 pt-1 pb-2">
            <img src={photo} alt="Photo à envoyer" className="size-16 rounded-m object-cover" />
            <p className="min-w-0 flex-1 text-[15px] leading-snug text-encre-2">Ajoute un mot si tu veux : poids, sauce, ce qui ne se voit pas.</p>
            <BoutonIcone icone="croix" nom="Retirer la photo" onClick={() => joindre(null)} />
          </div>
        )}
        <form onSubmit={(e) => { e.preventDefault(); envoyer(texte) }} className={`flex shrink-0 items-end gap-2 px-4 pt-1 ${zone.clavier ? 'pb-2.5' : 'pb-[calc(env(safe-area-inset-bottom)+12px)]'}`}>
          <input ref={pellicule} type="file" accept="image/*" aria-label="Photo du repas" className="hidden" onChange={(e) => { void choisirPhoto(e.target.files?.[0]); e.target.value = '' }} />
          <BoutonIcone icone="photo" nom="Joindre une photo" className="size-[52px]!" onClick={() => pellicule.current?.click()} />
          <textarea ref={champ} rows={1} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); envoyer(texte) } }} aria-label={`Écrire à ${nom}`} value={texte} onChange={(e) => ecrire(e.target.value)} maxLength={2000} enterKeyHint="send" autoComplete="off" placeholder="J’ai mangé 200 g de riz…" className="creux min-h-[52px] min-w-0 flex-1 resize-none rounded-[20px] py-[11px] leading-[26px] border-2 border-transparent bg-surface-2 px-4 text-[17px] placeholder:text-encre-2 focus:border-accent focus:outline-none" />
          {/* Le champ garde la main : le clavier reste ouvert d'un message à l'autre. */}
          <button type="submit" data-son="autre" aria-label="Envoyer" disabled={!texte.trim() && !photo} onPointerDown={(e) => e.preventDefault()} className="touche-accent grid size-[52px] shrink-0 place-items-center rounded-full"><Icone nom="envoyer" strokeWidth={2.8} /></button>
        </form>
      </section>

      <Feuille ouvert={feuille === 'ton'} titre="Qui te répond ?" onFermer={() => montrer(null)}>
        <Segments nom="Personnage" valeur={m.perso} options={PERSOS} onChange={(perso) => void majMascotte({ perso })} />
        <div role="radiogroup" aria-label="Ton" className="groupe mt-4">
          {TONS_MASCOTTE.map((t) => (
            <button key={t.v} type="button" role="radio" aria-checked={t.v === m.ton} onClick={() => { void majMascotte({ ton: t.v }); reagir(t.v === 'gentil' ? 'coucou' : t.v === 'muscle' ? 'fort' : 'mechant'); montrer(null) }} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-surface-2">
              <span className="min-w-0 flex-1"><span className="block font-semibold">{t.nom}</span><span className="block text-[15px] leading-snug text-encre-2">{t.detail}</span></span><Coche actif={t.v === m.ton} />
            </button>
          ))}
        </div>
        {ia.pret && <div className="groupe mt-4"><ReglageIA /></div>}
      </Feuille>
      {ia.pret && ia.voulue === null && <AccordIA nom={nom} />}
      {claude && <MonClaude {...claude} onFermer={() => demander(null)} onRepas={(l) => { demander(null); enFile(() => rapporter(l)) }} />}
      <Feuille ouvert={feuille === 'effacer'} titre="Effacer la discussion ?" onFermer={() => montrer(null)} pied={<Bouton variante="danger" icone="corbeille" className="min-h-14 w-full" onClick={() => { const c = enCours.current; c?.presser(); void Promise.resolve(c?.fin).then(effacerMessages); montrer(null) }}>Effacer</Bouton>}>
        Les repas et le poids déjà notés restent dans ton carnet.
      </Feuille>
    </main>
  )
}

function Bulle({ q, avant, fin, onBouton, children }: { children?: ReactNode; q: Message; avant: Message | undefined; fin: boolean; onBouton: (b: BoutonDit) => void }) {
  const moi = q.de === 'moi'
  const suite = avant?.de === q.de
  const jour = (!avant || joursEntre(avant.t, q.t) !== 0) && joursEntre(q.t, Date.now()) !== 0
  return (
    <>
      {jour && <p className="mt-3 mb-1 text-center text-[13px] text-encre-2 first-letter:uppercase">{dateLongue(q.t)}</p>}
      <div className={`flex flex-col ${moi ? 'items-end' : 'items-start'} ${suite ? 'mt-1.5' : 'mt-3'} ${fin ? 'animate-[bulle_200ms_var(--ease-net)]' : ''}`}>
        {q.photo && <img src={q.photo} alt="Photo envoyée" className={`max-h-56 max-w-[70%] rounded-[22px] object-cover ${q.texte ? 'mb-1.5' : ''}`} />}
        {q.texte && <p className={`max-w-[84%] px-4 py-2.5 text-[17px] leading-snug wrap-break-word ${moi ? 'plein rounded-[22px] rounded-br-[7px] font-medium' : 'bulle rounded-bl-[7px]! bg-surface-2'}`}>{q.texte}</p>}
        {q.ia && !suite && <p className="mt-1 px-2 text-[13px] text-encre-2">Réponse de l’IA</p>}
        {children}
        {q.boutons?.map((b) => ('tel' in b
          ? <a key={b.nom} href={`tel:${b.tel}`} className="touche-accent mt-2.5 mb-1 flex min-h-[52px] items-center gap-2 rounded-full px-5 font-bold"><Icone nom="telephone" taille={22} />{b.nom}</a>
          : <Bouton key={b.nom} variante={fin && 'action' in b ? 'principal' : 'second'} {...(b.icone && { icone: b.icone })} className="mt-2.5 mb-1 max-w-full" onClick={() => onBouton(b)}>{b.nom}</Bouton>))}
      </div>
    </>
  )
}
