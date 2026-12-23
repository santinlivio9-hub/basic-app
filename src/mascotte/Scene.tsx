import { Component, lazy, Suspense, useState, type ComponentProps, type ReactNode } from 'react'
import { Fond } from './Fond.tsx'
import { imageDefaut } from './Portrait.tsx'

const Vue3D = lazy(() => import('./Vue3D.tsx'))

class Filet extends Component<{ onErreur: () => void; children: ReactNode }, { tombe: boolean }> {
  override state = { tombe: false }
  static getDerivedStateFromError() { return { tombe: true } }
  override componentDidCatch() { this.props.onErreur() }
  override render() { return this.state.tombe ? null : this.props.children }
}

/** La mascotte dans son décor. Si la 3D ne s'ouvre pas, une image la remplace. */
export function Scene({ className = '', marge = 'inset-0', children, ...p }: Omit<ComponentProps<typeof Vue3D>, 'onEchec'> & { className?: string; children?: ReactNode; marge?: string }) {
  const [echec, setEchec] = useState(false)
  const rater = () => setEchec(true)
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Fond id={p.look.fond} className="absolute inset-0 size-full" />
      <div className={`absolute ${marge}`}>
        {echec
          ? <button type="button" aria-label="Toucher la mascotte" onClick={p.onToucher} className="grid size-full items-end justify-items-center"><img src={imageDefaut(p.look.perso, 'calme')} alt="" className="max-h-full object-contain" /></button>
          : <Filet onErreur={rater}><Suspense fallback={null}><Vue3D {...p} onEchec={rater} /></Suspense></Filet>}
      </div>
      {children}
    </div>
  )
}
