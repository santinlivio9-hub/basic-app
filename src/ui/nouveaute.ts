import { useSyncExternalStore } from 'react'

/**
 * Suivi des nouvelles versions. Rien ne s'installe tout seul (pas de rechargement en pleine série),
 * mais l'appli cherche souvent et le dit dès qu'elle trouve, pendant le téléchargement compris.
 */
export type EtatVersion = 'a-jour' | 'recherche' | 'telechargement' | 'prete' | 'injoignable' | 'inconnu'
interface Suivi { etat: EtatVersion; /** Bandeau repoussé par « Plus tard » : horodatage. */ repousse: number }

const TOUTES_LES = 3 * 60_000, ENTRE_DEUX = 20_000, PLUS_TARD = 30 * 60_000
let suivi: Suivi = { etat: 'inconnu', repousse: 0 }
let fiche: ServiceWorkerRegistration | undefined
let dernier = 0
const abonnes = new Set<() => void>()
const dire = (s: Partial<Suivi>) => { suivi = { ...suivi, ...s }; abonnes.forEach((f) => f()) }

export const useVersion = () => useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f) }, () => suivi)
export const repousser = () => dire({ repousse: Date.now() })

/** Une installation qui suit une version déjà en place est une mise à jour ; la toute première n'en est pas une. */
function suivre(r: ServiceWorkerRegistration) {
  const w = r.installing
  if (!w || !r.active) return
  dire({ etat: 'telechargement' })
  w.addEventListener('statechange', () => {
    if (w.state === 'installed') dire({ etat: 'prete' })
    // Téléchargement coupé : la prochaine recherche recommence.
    else if (w.state === 'redundant' && suivi.etat === 'telechargement') { dernier = 0; dire({ etat: 'injoignable' }) }
  })
}

/** Cherche une nouvelle version. `force` : demandé par un appui, sans attendre l'intervalle. */
export async function chercher(force = false) {
  if (!fiche || (!force && Date.now() - dernier < ENTRE_DEUX)) return
  if (suivi.etat === 'telechargement' || suivi.etat === 'prete' || suivi.etat === 'recherche') return
  dernier = Date.now()
  if (force) dire({ etat: 'recherche', repousse: 0 })
  try {
    await fiche.update()
    if (fiche.waiting && fiche.active) dire({ etat: 'prete' })
    else if (!fiche.installing) dire({ etat: 'a-jour' })
  } catch { dire({ etat: 'injoignable' }) }
}

/** Installe la version prête et recharge la page. */
export function installer() {
  let parti = false
  const recharger = () => { if (!parti) { parti = true; location.reload() } }
  navigator.serviceWorker.addEventListener('controllerchange', recharger)
  fiche?.waiting?.postMessage({ type: 'SKIP_WAITING' })
  // iOS oublie parfois de prévenir la page.
  setTimeout(recharger, 4000)
}

export async function surveillerVersion() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  try { fiche = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL, updateViaCache: 'none' }) } catch { return }
  if (!fiche) return
  const r = fiche
  r.addEventListener('updatefound', () => suivre(r))
  if (r.waiting && r.active) dire({ etat: 'prete' })
  else if (r.installing) suivre(r)
  const voir = () => {
    if (document.visibilityState !== 'visible') return
    if (suivi.repousse && Date.now() - suivi.repousse > PLUS_TARD) dire({ repousse: 0 })
    if (navigator.onLine) void chercher()
  }
  voir()
  for (const e of ['pageshow', 'focus', 'online', 'hashchange']) window.addEventListener(e, voir)
  document.addEventListener('visibilitychange', voir)
  setInterval(voir, TOUTES_LES)
}
