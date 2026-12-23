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

type Note = [frequence: number, debut: number, duree: number, force: number, forme?: OscillatorType, vers?: number]
const SONS = {
  repos: [[660, 0, 0.32, 0.5, 'triangle'], [990, 0.16, 0.32, 0.5, 'triangle']],
  appui: [[420, 0, 0.045, 0.09, 'sine', 210]],
  valide: [[520, 0, 0.09, 0.2, 'triangle'], [780, 0.07, 0.16, 0.22, 'triangle']],
  record: [[523, 0, 0.14, 0.22, 'triangle'], [659, 0.09, 0.14, 0.22, 'triangle'], [784, 0.18, 0.14, 0.22, 'triangle'], [1047, 0.27, 0.42, 0.26, 'triangle']],
  message: [[640, 0, 0.09, 0.12, 'sine', 900]],
} satisfies Record<string, Note[]>
export type Son = keyof typeof SONS

let clics = true
/** Sons des boutons et des séries, selon le réglage. La fin de repos a le sien. */
export const reglerClics = (actif: boolean): void => { clics = actif }

export function jouer(son: Son): void {
  if (son !== 'repos' && !clics) return
  if (!ctx || ctx.state !== 'running') return
  const t = ctx.currentTime + 0.002
  for (const [f, d, duree, force, forme = 'sine', vers] of SONS[son] as Note[]) {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = forme
    o.frequency.setValueAtTime(f, t + d)
    if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + d + duree)
    g.gain.setValueAtTime(0, t + d)
    g.gain.linearRampToValueAtTime(force, t + d + 0.006)
    g.gain.exponentialRampToValueAtTime(0.001, t + d + duree)
    o.connect(g).connect(ctx.destination)
    o.start(t + d)
    o.stop(t + d + duree + 0.02)
  }
}

/** Un petit clic sur tout ce qui s'appuie. Un son plus précis (série, message) le remplace : `data-son="autre"`. */
export function ecouterAppuis(): void {
  addEventListener('pointerdown', preparerSon)
  // Sans cet écouteur, Safari n'applique jamais l'état « appuyé » : les boutons ne s'enfoncent pas.
  document.addEventListener('touchstart', () => {}, { passive: true })
  document.addEventListener('click', (e) => {
    const b = (e.target as Element | null)?.closest?.('button, a, [role=switch]')
    if (b && !b.closest('[data-son=autre]')) jouer('appui')
  }, true)
}
