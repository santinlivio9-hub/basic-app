import type { ReactNode, SVGProps } from 'react'

const T: Record<string, ReactNode> = {
  // Onglets
  accueil: <path d="M4 11.2L12 4.5l8 6.7V19a1 1 0 0 1-1 1h-4.6v-5.4H9.6V20H5a1 1 0 0 1-1-1z" />,
  routines: <><path d="M10 6h10M10 12h10M10 18h10" /><path d="M4 6l1 1 1.8-2M4 12l1 1 1.8-2M4 18l1 1 1.8-2" /></>,
  seance: <><path d="M3 9.5v5M6.5 7v10M17.5 7v10M21 9.5v5M6.5 12h11" /></>,
  machines: <><path d="M5 20V4h9M5 20h4M14 4v5" /><path d="M10.5 9h7v3h-7zM10.5 14.5h7v3h-7z" /></>,
  manger: <><path d="M6 3.8v5.4a2.6 2.6 0 0 0 5.2 0V3.8M8.6 3.8v16.4" /><path d="M17.6 13.6V20.2M17.6 13.6h-2.4c0-5.4.7-8.6 2.4-9.8z" /></>,
  progres: <><path d="M4 20h16" /><path d="M5 15l4.5-4.5 3.5 3L19.5 6" /><path d="M15 6h4.5v4.5" /></>,
  moi: <><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.6-3.8 3.4-6 7-6s6.4 2.2 7 6" /></>,
  // Actions
  plus: <path d="M12 5v14M5 12h14" />,
  moins: <path d="M5 12h14" />,
  valide: <path d="M5 12.5l4.6 4.6L19.5 7" />,
  croix: <path d="M6 6l12 12M18 6L6 18" />,
  retour: <path d="M14.5 5.5L8 12l6.5 6.5" />,
  suivant: <path d="M9.5 5.5L16 12l-6.5 6.5" />,
  haut: <path d="M5.5 14.5L12 8l6.5 6.5" />,
  bas: <path d="M5.5 9.5L12 16l6.5-6.5" />,
  points: <><circle cx="5.5" cy="12" r="1.2" fill="currentColor" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /><circle cx="18.5" cy="12" r="1.2" fill="currentColor" /></>,
  echange: <path d="M4 8.5h14.5L15 5M20 15.5H5.5L9 19" />,
  recherche: <><circle cx="10.8" cy="10.8" r="6" /><path d="M15.3 15.3L20 20" /></>,
  note: <path d="M5 5h14M5 10h14M5 15h8" />,
  liste: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" strokeWidth="3" /></>,
  corbeille: <path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.3 10.5v5.5M13.7 10.5v5.5" />,
  partage: <path d="M12 14.5V4M8.2 7.5L12 3.8l3.8 3.7M6 11H5v9h14v-9h-1" />,
  copie: <><path d="M9 9h10v11H9z" /><path d="M6 15H5V4h10v2" /></>,
  dossier: <path d="M3.5 6h6l2 2.5h9V19h-17z" />,
  lien: <path d="M9.5 14.5l5-5M8 11.5l-2.3 2.3a3.2 3.2 0 0 0 4.5 4.5l2.3-2.3M16 12.5l2.3-2.3a3.2 3.2 0 0 0-4.5-4.5L11.5 8" />,
  disque: <><circle cx="12" cy="12" r="8.3" /><circle cx="12" cy="12" r="2.2" /></>,
  crayon: <path d="M5 19l.8-3.8L16 5l3 3L8.8 18.2zM14 7l3 3" />,
  horloge: <><circle cx="12" cy="12.5" r="7.7" /><path d="M12 8.2v4.5l3 1.8" /></>,
  effacer: <><path d="M9 6h10.5v12H9l-5-6z" /><path d="M12 9.8l4.4 4.4M16.4 9.8L12 14.2" /></>,
  retablir: <path d="M5 5v5h5M5.5 9.7A7.5 7.5 0 1 1 5 14.5" />,
  record: <path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8z" />,
  info: <><circle cx="12" cy="12" r="8.3" /><path d="M12 11v5" /><path d="M12 8h.01" strokeWidth="2.6" /></>,
  lecture: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />,
  pause: <path d="M8.5 6v12M15.5 6v12" />,
  cube: <><path d="M12 3.8l7 4v8.4l-7 4-7-4V7.8z" /><path d="M5 7.8l7 4 7-4M12 11.8v8.4" /></>,
  alerte: <><path d="M12 4.2l8.6 15H3.4z" /><path d="M12 10v4.2" /><path d="M12 16.8h.01" strokeWidth="2.6" /></>,
  de: <><rect x="4.5" y="4.5" width="15" height="15" rx="3.6" /><path d="M8.7 8.7h.01M15.3 8.7h.01M12 12h.01M8.7 15.3h.01M15.3 15.3h.01" strokeWidth="2.7" /></>,
  cintre: <path d="M9.6 6.9A2.4 2.4 0 1 1 12 9.3v1.9M12 11.2l8.2 5.3c.9.6.5 2-.6 2H4.4c-1.1 0-1.5-1.4-.6-2z" />,
  bulle: <><path d="M12 4.5c4.7 0 8.3 3 8.3 6.9s-3.6 6.9-8.3 6.9c-1 0-2-.1-2.9-.4L4.8 20l1.1-3.6c-1.4-1.3-2.2-3-2.2-5 0-3.9 3.6-6.9 8.3-6.900z" /><path d="M8.5 11.400h.01M12 11.400h.01M15.5 11.400h.01" strokeWidth="2.4" /></>,
  telephone: <path d="M7.200 3.800l2.700.500 1.200 3.900-2 1.600a12.500 12.500 0 0 0 5.100 5.100l1.600-2 3.900 1.200.500 2.700c.200 1.700-1 3.200-2.700 3.200C10.300 20 4 13.700 4 6.500c0-1.700 1.500-2.900 3.200-2.700z" />,
  oeil: <><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" /><circle cx="12" cy="12" r="3" /></>,
  courrier: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3.800 7.200L12 13l8.200-5.800" /></>,
  cle: <><circle cx="8" cy="15.500" r="4.500" /><path d="M11.300 12.300L20 3.600M16 7.600l3 3" /></>,
  envoyer: <path d="M12 19.500V5M5.8 11L12 4.800l6.2 6.2" />,
  filtre: <path d="M4 7h16M7 12h10M10 17h4" />,
  roue: <><circle cx="12" cy="12" r="5.9" /><circle cx="12" cy="12" r="2.1" /><path strokeWidth="3" strokeLinecap="butt" d="M12 6.2V3.4M12 17.8v2.8M6.2 12H3.4M17.8 12h2.8M7.9 7.9l-2-2M16.1 16.1l2 2M7.9 16.1l-2 2M16.1 7.9l2-2" /></>,
  reglage: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>,
}

export type NomIcone = keyof typeof T

export function Icone({ nom, taille = 24, ...p }: { nom: string; taille?: number } & Omit<SVGProps<SVGSVGElement>, 'ref'>) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0" {...p}>
      {T[nom]}
    </svg>
  )
}
