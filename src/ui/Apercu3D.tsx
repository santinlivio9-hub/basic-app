import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import type { Machine } from '../catalogue/types.ts'
import { Icone } from './icones.tsx'
import { imageMachine } from './Vignette.tsx'

const charger = () => import('../scene3d/Visionneuse.tsx')
const Visionneuse = lazy(charger)

let ok3D = false
function webglDisponible(): boolean {
  if (ok3D) return true
  try {
    const g = document.createElement('canvas').getContext('webgl2')
    g?.getExtension('WEBGL_lose_context')?.loseContext()
    return (ok3D = !!g)
  } catch {
    return false
  }
}

class Filet extends Component<{ onErreur: () => void; children: ReactNode }, { tombe: boolean }> {
  override state = { tombe: false }
  static getDerivedStateFromError() { return { tombe: true } }
  override componentDidCatch() { this.props.onErreur() }
  override render() { return this.state.tombe ? null : this.props.children }
}

/** Haut de la fiche : une image, et la 3D seulement si on la demande. */
export function Apercu3D({ machine }: { machine: Machine }) {
  const [etat, passer] = useState<'image' | '3d' | 'echec'>('image')
  // Le code et le maillage de la machine se préparent pendant qu'on lit la fiche ; rien n'est dessiné avant l'appui.
  useEffect(() => {
    let la = true, t = setTimeout(() => void charger().then(() => import('../scene3d/assemblage.ts')).then((m) => { if (la) t = setTimeout(() => m.preparer(machine.modele3d!), 400) }).catch(() => undefined), 400)
    return () => { la = false; clearTimeout(t) }
  }, [machine])
  const image = (
    <div className="relative aspect-[1/1.02] w-full overflow-hidden carte p-0!">
      <img src={imageMachine(machine)!} alt={`${machine.nomFr}, position de départ`} width={640} height={512} className="absolute inset-x-0 top-1 w-full" />
      {etat === '3d'
        ? <p role="status" className="absolute inset-x-0 bottom-5 text-center text-encre-2">Ouverture de la 3D</p>
        : etat === 'echec'
          ? <p role="status" className="absolute inset-x-4 bottom-4 text-center text-[15px] text-encre-2">La 3D ne s’ouvre pas sur cet appareil. L’image montre la position de départ.</p>
          : <button type="button" onClick={() => passer(webglDisponible() ? '3d' : 'echec')} className="absolute inset-x-3 bottom-3 flex min-h-[52px] items-center justify-center gap-2 rounded-full verre font-semibold"><Icone nom="cube" taille={20} />Voir le mouvement en 3D</button>}
    </div>
  )
  if (etat !== '3d') return image
  return <Filet onErreur={() => passer('echec')}><Suspense fallback={image}><Visionneuse machine={machine} onEchec={() => passer('echec')} /></Suspense></Filet>
}
