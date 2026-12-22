let ctx: AudioContext | null = null

/**
 * iOS n'autorise le son qu'après un appui : on prépare le contexte au premier toucher.
 * Le mode « ambient » évite de couper la musique en cours.
 */
export function preparerSon(): void {
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } }
    if (nav.audioSession) nav.audioSession.type = 'ambient'
    ctx ??= new AudioContext()
    if (ctx.state !== 'running') void ctx.resume()
  } catch { /* pas de son sur cet appareil : le signal visuel suffit */ }
}

/** Deux notes brèves, montantes. */
export function sonnerFinRepos(): void {
  if (!ctx || ctx.state !== 'running') return
  const t = ctx.currentTime
  ;[[660, 0], [990, 0.16]].forEach(([f, d]) => {
    const o = ctx!.createOscillator()
    const g = ctx!.createGain()
    o.type = 'triangle'
    o.frequency.value = f!
    g.gain.setValueAtTime(0, t + d!)
    g.gain.linearRampToValueAtTime(0.5, t + d! + 0.01)
    g.gain.exponentialRampToValueAtTime(0.001, t + d! + 0.3)
    o.connect(g).connect(ctx!.destination)
    o.start(t + d!)
    o.stop(t + d! + 0.32)
  })
}
