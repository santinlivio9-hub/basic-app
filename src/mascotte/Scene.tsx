import { Component, lazy, Suspense, useState, type ComponentProps, type ReactNode } from 'react'
import { Fond } from './Fond.tsx'
import { Attente } from './Portrait.tsx'

const Vue3D = lazy(() => import('./Vue3D.tsx'))

class Filet extends Component<{ onErreur: () => void; children: ReactNode }, { tombe: boolean }> {
  override state = { tombe: false }
  static getDerivedStateFromError() { return { tombe: true } }
  override componentDidCatch() { this.props.onErreur() }
  override render() { return this.state.tombe ? null : this.props.children }
}

/** La mascotte dans son décor. Son image est là tout de suite ; la 3D prend sa place une fois prête, ou jamais si elle ne s'ouvre pas. */
export function Scene({ className = '', marge = 'inset-0', children, ...p }: Omit<ComponentProps<typeof Vue3D>, 'onEchec'> & { className?: string; children?: ReactNode; marge?: string }) {
  const [echec, setEchec] = useState(false)
  const [pret, setPret] = useState(false)
  const rater = () => setEchec(true)
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Fond id={p.look.fond} className="vivant absolute inset-0 size-full" />
      <div className={`absolute ${marge}`}>
        {echec
          ? <button type="button" aria-label="Toucher la mascotte" onClick={p.onToucher} className="block size-full"><Attente plan={p.plan === 'pied' ? 'pied' : 'buste'} /></button>
          : (
            <>
              <div className={`absolute inset-0 transition-opacity delay-100 duration-200 ${pret ? 'opacity-0' : ''}`}><Attente plan={p.plan} {...(p.zoom && { zoom: p.zoom })} /></div>
              <div className="absolute inset-0"><Filet onErreur={rater}><Suspense fallback={null}><Vue3D {...p} onPret={() => setPret(true)} onEchec={rater} /></Suspense></Filet></div>
            </>
          )}
      </div>
      {children}
    </div>
  )
}
