import type { Theme } from '../db/types.ts'
import { nomLocal } from '../essai.ts'

export function appliquerTheme(t: Theme): void {
  const clair = t === 'clair' || (t === 'systeme' && matchMedia('(prefers-color-scheme: light)').matches)
  document.documentElement.dataset.theme = clair ? 'clair' : 'sombre'
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', clair ? '#fff8f1' : '#0e0a0d')
  try { localStorage.setItem(nomLocal('fonte-theme'), t) } catch { /* stockage refusé */ }
}
