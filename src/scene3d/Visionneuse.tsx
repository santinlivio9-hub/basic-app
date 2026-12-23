import { useEffect, useRef, useState } from 'react'
import type { Machine } from '../catalogue/types.ts'
import { majPrefs } from '../db/actions.ts'
import { useDonnees } from '../db/donnees.tsx'
import type { Prefs } from '../db/types.ts'
import type { Look, Perso } from '../mascotte/garderobe.ts'
import { pourMachine } from '../mascotte/vestiaire.ts'
import { Segments } from '../ui/base.tsx'
import { Icone } from '../ui/icones.tsx'
import { imageMachine } from '../ui/Vignette.tsx'
import { preparer } from './assemblage.ts'
import type { Vue } from './decor.ts'
import { Theatre } from './theatre.ts'

const VUES: { v: Vue; nom: string }[] = [{ v: 'trois-quarts', nom: '3/4' }, { v: 'face', nom: 'Face' }, { v: 'profil', nom: 'Profil' }, { v: 'dessus', nom: 'Dessus' }]
const QUI: { v: Prefs['corps3d']; nom: string }[] = [{ v: 'ecorche', nom: 'Écorché' }, { v: 'livio', nom: 'Livio' }, { v: 'rato', nom: 'Rato' }]
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const classe = (actif: boolean) => `flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-3 font-semibold ${actif ? 'plein' : 'touche'}`

/** La machine animée. Un seul canvas, posé à la demande par la fiche et retiré avec elle. */
export default function Visionneuse({ machine, onEchec }: { machine: Machine; onEchec: () => void }) {
  const [vue, changerVue] = useState<Vue>('trois-quarts')
  const [libre, liberer] = useState(false)
  const [lecture, lire] = useState(() => !calme())
  const [reglages, montrer] = useState(false)
  const [present, estPresent] = useState('')
  const [{ reglages: aRegler, charge }] = useState(() => preparer(machine.modele3d!).modele)
  const [attendu, attendre] = useState<Perso | null>(null)
  const [rate, rater] = useState(false)
  const { prefs, mascotte } = useDonnees()
  const qui = prefs.corps3d, perso = qui === 'ecorche' ? null : qui
  const habille = (p: Perso): Look => ({ perso: p, fond: mascotte.fond, habits: mascotte.habits[p] })
  const look = perso && habille(perso), tenue = JSON.stringify(look)
  const pose = look ? pourMachine(look, machine.modele3d!).pose : []
  const cadre = useRef<HTMLDivElement>(null)
  const theatre = useRef<Theatre | null>(null)
  const echouer = useRef(onEchec), autres = useRef<(Look | null)[]>([])
  useEffect(() => { echouer.current = onEchec; autres.current = [habille('livio'), habille('rato'), null].filter((l) => l?.perso !== look?.perso) })

  useEffect(() => {
    let t: Theatre
    try { t = new Theatre(machine, cadre.current!, { onTourne: () => liberer(true), onPret: estPresent, onAttente: attendre, onRate: () => rater(true), onEchec: () => echouer.current() }) } catch { echouer.current(); return }
    theatre.current = t
    // Hors de l'écran, plus rien n'est dessiné.
    const o = new IntersectionObserver(([e]) => t.voir(e!.isIntersecting))
    o.observe(cadre.current!)
    return () => { o.disconnect(); theatre.current = null; t.fermer() }
  }, [machine])
  useEffect(() => { rater(false); void theatre.current?.installer(JSON.parse(tenue) as Look | null) }, [machine, tenue])
  useEffect(() => { theatre.current?.lire(lecture) }, [machine, lecture])
  useEffect(() => { theatre.current?.regler(reglages) }, [machine, reglages])
  // Une fois la première image affichée, les autres s'habillent en coulisse.
  const ouvert = !!present
  useEffect(() => { if (ouvert) void theatre.current?.devancer(autres.current) }, [ouvert])

  return (
    <div data-pret={ouvert} data-occupant={present}>
      <div ref={cadre} role="img" aria-label={`${machine.nomFr} en 3D, mouvement en boucle`} className="relative aspect-[1/1.02] w-full overflow-hidden carte p-0!">
        {!ouvert && <img src={imageMachine(machine)!} alt="" width={640} height={512} className="absolute inset-x-0 top-1 w-full" />}
        {(attendu || !ouvert) && <p role="status" className="absolute inset-x-0 bottom-4 text-center text-[15px] font-semibold text-encre-2">{attendu ? `${attendu === 'livio' ? 'Livio' : 'Rato'} s’installe` : 'Ouverture de la 3D'}</p>}
      </div>
      <div className="mt-2 grid gap-2">
        <Segments nom="Sur la machine" valeur={qui} options={QUI} onChange={(corps3d) => void majPrefs({ corps3d })} />
        {rate && <p role="status" className="px-1 text-[15px] text-encre-2">Sa tenue ne s’est pas chargée. Vérifie le réseau et touche de nouveau son nom.</p>}
        {pose.length > 0 && present === perso && <p className="px-1 text-[15px] text-encre-2">Posé à côté pour l’exercice : {pose.join(', ').toLowerCase()}.</p>}
        <Segments nom="Vue" valeur={libre ? ('' as Vue) : vue} options={VUES} onChange={(v) => { liberer(false); changerVue(v); theatre.current?.cadrer(v) }} />
        <div className="flex gap-2">
          <button type="button" className={classe(false)} onClick={() => lire(!lecture)}><Icone nom={lecture ? 'pause' : 'lecture'} taille={20} />{lecture ? 'Pause' : 'Lecture'}</button>
          {aRegler.length > 0 && <button type="button" aria-pressed={reglages} className={classe(reglages)} onClick={() => montrer(!reglages)}><Icone nom="reglage" taille={20} />Réglages</button>}
        </div>
        {reglages && <p className="px-1 text-[15px] text-encre-2">En orange, à régler avant de commencer : {aRegler.join(', ').toLowerCase()}.{charge !== 'autre' && ' La broche de la pile règle la charge.'}</p>}
      </div>
    </div>
  )
}
