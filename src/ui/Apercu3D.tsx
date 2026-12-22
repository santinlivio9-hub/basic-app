import { Component, lazy, Suspense, useState, type ReactNode } from 'react'
import type { Machine } from '../catalogue/types.ts'
import { Icone } from './icones.tsx'
import { imageMachine } from './Vignette.tsx'

const Visionneuse = lazy(() => import('../scene3d/Visionneuse.tsx'))

function webglDisponible(): boolean {
  try {
    const g = document.createElement('canvas').getContext('webgl2')
    g?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!g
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
  const image = (
    <div className="relative aspect-[1/1.02] w-full overflow-hidden rounded-l bg-surface">
      <img src={imageMachine(machine)!} alt={`${machine.nomFr}, position de départ`} width={640} height={512} className="absolute inset-x-0 top-1 w-full" />
      {etat === '3d'
        ? <p role="status" className="absolute inset-x-0 bottom-5 text-center text-encre-2">Ouverture de la 3D</p>
        : etat === 'echec'
          ? <p role="status" className="absolute inset-x-4 bottom-4 text-center text-[15px] text-encre-2">La 3D ne s’ouvre pas sur cet appareil. L’image montre la position de départ.</p>
          : <button type="button" onClick={() => passer(webglDisponible() ? '3d' : 'echec')} className="absolute inset-x-3 bottom-3 flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-surface-2 font-semibold active:bg-surface-3"><Icone nom="cube" taille={20} />Voir le mouvement en 3D</button>}
    </div>
  )
  if (etat !== '3d') return image
  return <Filet onErreur={() => passer('echec')}><Suspense fallback={image}><Visionneuse machine={machine} onEchec={() => passer('echec')} /></Suspense></Filet>
}
