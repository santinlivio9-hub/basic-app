import { useEffect, useState, useSyncExternalStore } from 'react'

/** Heure courante, rafraîchie chaque seconde et dès que l'appli revient au premier plan. */
export function useMaintenant(actif = true, pas = 1000): number {
  const [t, setT] = useState(() => Date.now())
  useEffect(() => {
    if (!actif) return
    const maj = () => setT(Date.now())
    maj()
    const i = setInterval(maj, pas)
    document.addEventListener('visibilitychange', maj)
    return () => { clearInterval(i); document.removeEventListener('visibilitychange', maj) }
  }, [actif, pas])
  return t
}

/** Garde l'écran allumé si l'appareil le permet. Le verrou saute à chaque mise en arrière-plan : on le reprend. */
export function useEcranAllume(): void {
  useEffect(() => {
    let verrou: WakeLockSentinel | null = null
    let fini = false
    const prendre = async () => {
      if (document.visibilityState !== 'visible' || !('wakeLock' in navigator)) return
      try {
        const v = await navigator.wakeLock.request('screen')
        if (fini) void v.release()
        else verrou = v
      } catch { /* refusé (batterie faible, par exemple) : la séance continue sans */ }
    }
    void prendre()
    document.addEventListener('visibilitychange', prendre)
    return () => { fini = true; document.removeEventListener('visibilitychange', prendre); void verrou?.release() }
  }, [])
}

export function useMediaQuery(q: string): boolean {
  return useSyncExternalStore(
    (f) => { const m = matchMedia(q); m.addEventListener('change', f); return () => m.removeEventListener('change', f) },
    () => matchMedia(q).matches,
  )
}
