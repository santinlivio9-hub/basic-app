export const MUSCLES = {
  pectoraux: 'Pectoraux',
  epaules_avant: 'Épaules (avant)',
  epaules_cote: 'Épaules (côté)',
  epaules_arriere: 'Épaules (arrière)',
  trapezes: 'Trapèzes',
  dorsaux: 'Grand dorsal',
  milieu_dos: 'Milieu du dos',
  lombaires: 'Lombaires',
  biceps: 'Biceps',
  triceps: 'Triceps',
  avant_bras: 'Avant-bras',
  abdominaux: 'Abdominaux',
  obliques: 'Obliques',
  fessiers: 'Fessiers',
  quadriceps: 'Quadriceps',
  ischios: 'Ischio-jambiers',
  adducteurs: 'Adducteurs',
  abducteurs: 'Abducteurs',
  mollets: 'Mollets',
} as const

export type Muscle = keyof typeof MUSCLES

/** Regroupements courts pour les filtres. */
export const GROUPES: { id: string; nom: string; muscles: Muscle[] }[] = [
  { id: 'pectoraux', nom: 'Pectoraux', muscles: ['pectoraux'] },
  { id: 'dos', nom: 'Dos', muscles: ['dorsaux', 'milieu_dos', 'trapezes', 'lombaires'] },
  { id: 'epaules', nom: 'Épaules', muscles: ['epaules_avant', 'epaules_cote', 'epaules_arriere'] },
  { id: 'bras', nom: 'Bras', muscles: ['biceps', 'triceps', 'avant_bras'] },
  { id: 'abdos', nom: 'Abdos', muscles: ['abdominaux', 'obliques'] },
  { id: 'cuisses', nom: 'Cuisses', muscles: ['quadriceps', 'ischios', 'adducteurs', 'abducteurs'] },
  { id: 'fessiers', nom: 'Fessiers', muscles: ['fessiers'] },
  { id: 'mollets', nom: 'Mollets', muscles: ['mollets'] },
]
