import { useId, type ReactNode, type SVGProps } from 'react'

const TRAIT = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const CREUX = { ...TRAIT, stroke: '#000' } as const

/** Les objets : des formes pleines, dessinées ici. `t` : ce qu'on y creuse, par un masque. */
const PLEINS = {
  // Onglets
  accueil: { p: <path d="M10.700 3.100a2 2 0 0 1 2.600 0l8 6.900c.9.8.4 2.200-.8 2.200H20v6.900a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6.900h-.5c-1.200 0-1.700-1.400-.8-2.200z" />, t: <path d="M9.700 22v-5.600a2.300 2.300 0 0 1 4.600 0V22z" /> },
  // Carnet à spirale : la routine s'y écrit.
  routines: { p: <><rect x="4" y="3.600" width="16" height="17.800" rx="2.600" /><rect x="7.200" y="1.800" width="2.200" height="4" rx="1.100" /><rect x="14.600" y="1.800" width="2.200" height="4" rx="1.100" /></>, t: <path d="M7.400 10.200l1.300 1.300 2.200-2.600M7.400 15.900l1.300 1.300 2.200-2.600M13.600 10.500H17M13.600 16.200H17" {...CREUX} strokeWidth="1.700" /> },
  seance: { p: <><path d="M7 10.400h10v3.200H7z" /><rect x="4.600" y="4.600" width="4" height="14.800" rx="1.500" /><rect x="15.400" y="4.600" width="4" height="14.800" rx="1.500" /><rect x="1.400" y="7.600" width="2.600" height="8.800" rx="1.200" /><rect x="20" y="7.600" width="2.600" height="8.800" rx="1.200" /></> },
  manger: { p: <><path d="M5.200 2.400c.6 0 1 .4 1 1v4.400h.9V3.400a1 1 0 0 1 2 0v4.400h.9V3.400a1 1 0 0 1 2 0v5.500c0 1.900-1 3.200-2.500 3.700l.4 7.600a1.700 1.700 0 0 1-3.400 0l.4-7.600c-1.600-.5-2.700-1.800-2.700-3.700V3.400c0-.6.4-1 1-1z" /><path d="M18.900 3.200v17a1.600 1.600 0 0 1-3.200 0v-5.400h-1c-.6 0-1-.4-1-1 0-5.500 1.200-9.400 3.700-11.200.7-.5 1.500-.1 1.500.6z" /></> },
  progres: { p: <><rect x="3" y="13" width="4.800" height="8" rx="1.400" /><rect x="9.600" y="8.400" width="4.800" height="12.600" rx="1.400" /><rect x="16.200" y="3" width="4.800" height="18" rx="1.400" /></> },
  // Personnes
  amis: { p: <><circle cx="8.400" cy="7.800" r="4.200" /><path d="M8.400 13.400c4.200 0 7.100 2.600 7.500 6 .1.900-.6 1.600-1.500 1.600h-12c-.9 0-1.600-.7-1.500-1.600.4-3.400 3.300-6 7.500-6z" /><path d="M14.500 3.900a3.900 3.900 0 1 1-.4 7.500 6.600 6.600 0 0 0 .4-7.500zM15.300 13.300c.4 0 .8-.1 1.200-.1 3.700 0 6.300 2.500 6.700 5.700.1.900-.6 1.700-1.500 1.700h-3.400c.6-2.800-.6-5.500-3-7.300z" /></> },
  ajouter: { p: <><circle cx="9.200" cy="7.600" r="4.300" /><path d="M9.200 13.300c1.700 0 3.200.4 4.400 1.200a5.800 5.800 0 0 0 .5 6.500H3.200c-.9 0-1.600-.7-1.500-1.600.4-3.500 3.300-6.100 7.500-6.100z" /><path d="M18.300 14v7.200M14.700 17.600h7.200" {...TRAIT} strokeWidth="2.500" /></> },
  pouce: { p: <><rect x="2.400" y="10" width="4.400" height="11" rx="1.400" /><path d="M8.300 11.300l3.300-7.700c.3-.7 1-1.100 1.700-1 1.700.2 2.700 1.700 2.400 3.400l-.6 3.300h4a2.500 2.500 0 0 1 2.400 2.900l-1.100 6.500a2.700 2.700 0 0 1-2.700 2.300h-7.500a1.900 1.900 0 0 1-1.900-1.900z" /></> },
  // Objets
  record: { p: <path d="M12 3.500l2.600 5.300 5.800.8-4.200 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.200-4.100 5.800-.8z" stroke="currentColor" strokeWidth="1.700" strokeLinejoin="round" /> },
  couronne: { p: <><path d="M3.600 16.200L2 7.600c-.2-1 .9-1.700 1.700-1.100l4 2.900 3.200-5.600a1.250 1.250 0 0 1 2.200 0l3.200 5.600 4-2.900c.8-.6 1.900.1 1.700 1.100l-1.600 8.600z" /><rect x="3.600" y="17.700" width="16.800" height="3.300" rx="1.400" /></> },
  cintre: { p: <><path d="M9.500 6.300A2.500 2.500 0 1 1 12 9.200v2" {...TRAIT} strokeWidth="2.200" /><path d="M12 10.300l9 5.900c1.300.9.700 3-.9 3H3.900c-1.600 0-2.200-2.100-.9-3z" /></>, t: <path d="M12 13.300l4.700 3.200H7.300z" /> },
  crayon: { p: <path d="M16.400 2.900a2.200 2.200 0 0 1 3.100 0l1.600 1.600a2.200 2.200 0 0 1 0 3.100L9.300 19.400l-5.600 1.900c-.6.2-1.200-.4-1-1l1.900-5.600z" />, t: <path d="M14 5.300l4.700 4.700" {...CREUX} strokeWidth="1.500" /> },
  corbeille: { p: <><path d="M9.300 5.200v-.6a1.700 1.700 0 0 1 1.700-1.700h2a1.700 1.700 0 0 1 1.700 1.700v.6" {...TRAIT} strokeWidth="1.900" /><rect x="3.500" y="4.700" width="17" height="3.200" rx="1.300" /><path d="M5.200 9.300h13.600l-.9 10.300a2.300 2.300 0 0 1-2.300 2.100H8.400a2.300 2.300 0 0 1-2.300-2.100z" /></>, t: <path d="M10 12.200v6M14 12.200v6" {...CREUX} strokeWidth="1.700" /> },
  dossier: { p: <path d="M2.500 6.600a2.200 2.200 0 0 1 2.200-2.200h4.200c.6 0 1.200.3 1.600.7l1.500 1.700h7.300a2.200 2.200 0 0 1 2.200 2.200v8.400a2.200 2.200 0 0 1-2.200 2.200H4.700a2.200 2.200 0 0 1-2.200-2.200z" /> },
  copie: { p: <><path d="M6.400 16.500H5.200A2.200 2.200 0 0 1 3 14.300V5.200A2.200 2.200 0 0 1 5.200 3h9.100a2.200 2.200 0 0 1 2.200 2.200v1.200H9.600a3.200 3.200 0 0 0-3.200 3.200z" /><rect x="8" y="8" width="13" height="13" rx="2.400" /></> },
  photo: { p: <path d="M8.300 4.900c.4-.6 1-.9 1.700-.9h4c.7 0 1.300.3 1.700.9l1 1.500h2.500a2.300 2.300 0 0 1 2.300 2.300v9a2.300 2.300 0 0 1-2.300 2.300H4.800a2.300 2.300 0 0 1-2.300-2.300v-9a2.300 2.300 0 0 1 2.300-2.300h2.500z" />, t: <circle cx="12" cy="13" r="3.500" {...CREUX} strokeWidth="1.800" /> },
  bulle: { p: <path d="M12 3.600c5.100 0 9.100 3.300 9.100 7.700S17.100 19 12 19c-.9 0-1.800-.1-2.600-.3l-4.300 2c-.7.3-1.400-.3-1.200-1l.9-3.500c-1.200-1.300-1.900-3-1.900-4.900 0-4.400 4-7.700 9.100-7.700z" />, t: <path d="M8 11.300h.01M12 11.300h.01M16 11.300h.01" {...CREUX} strokeWidth="2.500" /> },
  telephone: { p: <path d="M7.200 3.800l2.700.5 1.200 3.900-2 1.600a12.500 12.500 0 0 0 5.100 5.100l1.600-2 3.900 1.200.5 2.700c.2 1.700-1 3.200-2.700 3.200C10.300 20 4 13.700 4 6.500c0-1.700 1.500-2.900 3.200-2.700z" stroke="currentColor" strokeWidth="1.400" strokeLinejoin="round" /> },
  cadenas: { p: <><path d="M7.900 11V7.800a4.100 4.100 0 0 1 8.200 0V11" {...TRAIT} strokeWidth="2.400" /><rect x="4.200" y="10" width="15.600" height="11.200" rx="2.800" /></>, t: <path d="M12 14.300v2.600" {...CREUX} strokeWidth="2.200" /> },
  cadeau: { p: <><path d="M12 7c-1.600-4.200-5.400-4.700-5.400-2.300C6.600 6.300 8.800 7 12 7zM12 7c1.600-4.200 5.400-4.700 5.400-2.300C17.400 6.300 15.200 7 12 7z" {...TRAIT} strokeWidth="1.900" /><rect x="2.600" y="7" width="18.800" height="4.700" rx="1.300" /><path d="M4.200 13.100h15.600v6.200a2.200 2.200 0 0 1-2.200 2.200H6.400a2.200 2.200 0 0 1-2.200-2.200z" /></>, t: <path d="M12 7v15" {...CREUX} strokeWidth="1.700" /> },
  cle: { p: <><circle cx="8.200" cy="15.800" r="5.700" /><path d="M11.500 12.500L20 4M16.400 7.600l3 3" {...TRAIT} strokeWidth="2.800" /></>, t: <circle cx="7.200" cy="16.800" r="1.900" /> },
  courrier: { p: <><path d="M2.600 8.700l8.400 5.200c.6.4 1.400.4 2 0l8.400-5.200v8.500a2.600 2.600 0 0 1-2.600 2.600H5.200a2.600 2.600 0 0 1-2.600-2.600z" /><path d="M5.200 4.200h13.600c1.300 0 2.300.9 2.500 2.100L12 12.100 2.700 6.300c.2-1.200 1.200-2.100 2.500-2.100z" /></> },
  // Chronomètre
  horloge: { p: <><circle cx="12" cy="13.700" r="8.500" /><rect x="9.200" y="1.300" width="5.600" height="2.700" rx="1.200" /><rect x="10.900" y="3" width="2.200" height="3" /><path d="M18.700 4.300l2 2a.9.9 0 0 1 0 1.300l-.9.9-3.300-3.300.9-.9a.9.9 0 0 1 1.300 0z" /></>, t: <path d="M12 9.200V14l2.900 2" {...CREUX} strokeWidth="1.900" /> },
  disque: { p: <circle cx="12" cy="12" r="9.700" />, t: <><circle cx="12" cy="12" r="2.100" /><circle cx="12" cy="12" r="6.200" {...CREUX} strokeWidth="1.400" /></> },
  nuage: { p: <path d="M7.200 19.800a5.300 5.300 0 0 1-.9-10.500 6.500 6.500 0 0 1 12.400 1.300 4.700 4.700 0 0 1-.8 9.200z" /> },
  oeil: { p: <path d="M12 4.800c5.400 0 8.900 4 10.200 6.200.4.6.4 1.400 0 2-1.300 2.200-4.800 6.200-10.200 6.200S3.100 15.200 1.800 13a2 2 0 0 1 0-2C3.100 8.800 6.600 4.800 12 4.800z" />, t: <circle cx="12" cy="12" r="3.200" {...CREUX} strokeWidth="1.900" /> },
  cube: { p: <><path d="M12 2.300l8.300 4.600L12 11.500 3.700 6.900z" /><path d="M3 8.500l8.100 4.500v9L4 18a2 2 0 0 1-1-1.700zM21 8.500L12.900 13v9l7.100-4a2 2 0 0 0 1-1.700z" /></> },
  de: { p: <rect x="3.300" y="3.300" width="17.400" height="17.400" rx="4.200" />, t: <path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" {...CREUX} strokeWidth="2.900" /> },
  etincelle: { p: <><path d="M10.500 3.200c.3-.9 1.500-.9 1.800 0l1.500 4.500a1 1 0 0 0 .6.6l4.500 1.500c.9.3.9 1.500 0 1.800l-4.500 1.500a1 1 0 0 0-.6.6l-1.500 4.500c-.3.9-1.500.9-1.800 0L9 13.700a1 1 0 0 0-.6-.6l-4.500-1.500c-.9-.3-.9-1.500 0-1.800l4.500-1.500a1 1 0 0 0 .6-.6z" /><path d="M18.900 15.200l1 2.700 2.700 1-2.700 1-1 2.700-1-2.700-2.700-1 2.700-1z" /></> },
  roue: { p: <path d="M10.300 2.300h3.400l.6 2.700 1.700.7 2.300-1.500 2.400 2.400-1.500 2.300.7 1.700 2.700.6v3.400l-2.700.6-.7 1.700 1.500 2.300-2.400 2.400-2.300-1.500-1.700.7-.6 2.700h-3.400l-.6-2.700-1.700-.7-2.300 1.500-2.400-2.400 1.500-2.300-.7-1.700-2.700-.6v-3.400l2.700-.6.7-1.700-1.500-2.300 2.400-2.400L8 5.700 9.700 5z" stroke="currentColor" strokeLinejoin="round" transform="translate(1.200 .1) scale(.9)" />, t: <circle cx="12" cy="11.900" r="3.200" /> },
  info: { p: <circle cx="12" cy="12" r="9.800" />, t: <><path d="M12 11.300v5.200" {...CREUX} strokeWidth="2.500" /><circle cx="12" cy="7.400" r="1.500" /></> },
  alerte: { p: <path d="M12 4.200l8.500 15h-17z" stroke="currentColor" strokeWidth="2.600" strokeLinejoin="round" />, t: <><path d="M12 9.500V14" {...CREUX} strokeWidth="2.300" /><circle cx="12" cy="17.300" r="1.350" /></> },
  lecture: { p: <path d="M7 4.900c0-1.300 1.400-2.100 2.500-1.400l10.300 7c1 .7 1 2.200 0 2.900l-10.300 7C8.400 21.100 7 20.300 7 19z" /> },
  pause: { p: <><rect x="5.600" y="4" width="4.600" height="16" rx="1.600" /><rect x="13.800" y="4" width="4.600" height="16" rx="1.600" /></> },
} satisfies Record<string, { p: ReactNode; t?: ReactNode }>

/** Les gestes : au trait, un peu épais. */
const TRAITS = {
  sortie: <path d="M13.5 4H6v16h7.500M10.5 12H20M16.5 8.500L20 12l-3.5 3.5" />,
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
  partage: <path d="M12 14.5V4M8.2 7.5L12 3.8l3.8 3.7M6 11H5v9h14v-9h-1" />,
  lien: <path d="M9.5 14.5l5-5M8 11.5l-2.3 2.3a3.2 3.2 0 0 0 4.5 4.5l2.3-2.3M16 12.5l2.3-2.3a3.2 3.2 0 0 0-4.5-4.5L11.5 8" />,
  effacer: <><path d="M9 6h10.5v12H9l-5-6z" /><path d="M12 9.8l4.4 4.4M16.4 9.8L12 14.2" /></>,
  retablir: <path d="M5 5v5h5M5.5 9.7A7.5 7.5 0 1 1 5 14.5" />,
  envoyer: <path d="M12 19.500V5M5.8 11L12 4.800l6.2 6.2" />,
  filtre: <path d="M4 7h16M7 12h10M10 17h4" />,
  reglage: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>,
} satisfies Record<string, ReactNode>

export type NomIcone = keyof typeof PLEINS | keyof typeof TRAITS

/** Un objet est plein, un geste est au trait. Une liste n'en a pas : elle montre une vraie image, ou rien. */
export function Icone({ nom, taille = 24, strokeWidth = 2.2, fill, ...p }: { nom: NomIcone; taille?: number } & Omit<SVGProps<SVGSVGElement>, 'ref'>) {
  const id = useId()
  const plein: { p: ReactNode; t?: ReactNode } | null = nom in PLEINS ? PLEINS[nom as keyof typeof PLEINS] : null
  if (!plein) return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill={fill ?? 'none'} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0" {...p}>
      {TRAITS[nom as keyof typeof TRAITS]}
    </svg>
  )
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0" {...p}>
      {plein.t ? <><mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><path d="M0 0h24v24H0z" fill="#fff" /><g fill="#000">{plein.t}</g></mask><g mask={`url(#${id})`}>{plein.p}</g></> : plein.p}
    </svg>
  )
}
