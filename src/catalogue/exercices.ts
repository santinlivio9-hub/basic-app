import type { Fourchette } from '../domaine/types.ts'
import { FOURCHETTE_DEFAUT } from '../domaine/types.ts'
import type { Muscle } from './muscles.ts'
import { CONSEILS } from './conseils.ts'
import type { Exercice, Mesure } from './types.ts'

interface Options {
  avec?: string[]
  alias?: string[]
  mesure?: Mesure
  /** Paire d'haltères : la charge notée est celle d'un seul. */
  paire?: boolean
  parCote?: boolean
  repos?: number
  reps?: [number, number, number]
}

const ex = (id: string, nomFr: string, nomEn: string, machineId: string, principaux: Muscle[], secondaires: Muscle[] = [], o: Options = {}): Exercice => {
  const fourchette: Fourchette = o.reps ? { min: o.reps[0], max: o.reps[1], plafond: o.reps[2] } : FOURCHETTE_DEFAUT
  return {
    id, nomFr, nomEn, machineId, alias: o.alias ?? [], avec: o.avec ?? [], muscles: { principaux, secondaires },
    mesure: o.mesure ?? 'charge', facteurVolume: o.paire ? 2 : 1, parCote: o.parCote ?? false, reposS: o.repos ?? 90, fourchette,
    ...(CONSEILS[id] && { consignes: CONSEILS[id][0], erreurs: CONSEILS[id][1] }),
  }
}

const LEGER: Options = { repos: 60, reps: [12, 15, 20] }
const LOURD: Options = { repos: 150, reps: [6, 10, 12] }
const DUREE: Options = { mesure: 'duree', repos: 60 }
const CARDIO: Options = { mesure: 'cardio', repos: 0 }

export const EXERCICES: Exercice[] = [
  // Machines guidées
  ex('developpe-assis', 'Développé assis', 'Chest press', 'developpe-assis', ['pectoraux'], ['triceps', 'epaules_avant'], { repos: 120, alias: ['chest press machine', 'machine chest press'] }),
  ex('ecarte-machine', 'Écarté à la machine', 'Pec fly', 'ecarte', ['pectoraux'], ['epaules_avant'], { alias: ['butterfly', 'pec deck'] }),
  ex('oiseau-machine', 'Oiseau à la machine', 'Rear delt fly', 'ecarte', ['epaules_arriere'], ['milieu_dos', 'trapezes'], { ...LEGER, alias: ['reverse fly machine', 'rear delt reverse fly'] }),
  ex('developpe-epaules-machine', 'Développé épaules', 'Shoulder press', 'developpe-epaules', ['epaules_avant', 'epaules_cote'], ['triceps'], { repos: 120, alias: ['shoulder press machine'] }),
  ex('tirage-poitrine', 'Tirage vertical, prise large', 'Lat pulldown', 'tirage-vertical', ['dorsaux'], ['biceps', 'milieu_dos'], { repos: 120, alias: ['tirage poitrine', 'lat pulldown machine'] }),
  ex('tirage-serre', 'Tirage vertical, prise serrée', 'Close-grip lat pulldown', 'tirage-vertical', ['dorsaux'], ['biceps', 'milieu_dos'], { repos: 120 }),
  ex('tirage-supination', 'Tirage vertical, paumes vers toi', 'Reverse-grip lat pulldown', 'tirage-vertical', ['dorsaux', 'biceps'], ['milieu_dos'], { repos: 120 }),
  ex('rowing-assis', 'Tirage horizontal assis', 'Seated row', 'tirage-horizontal', ['milieu_dos', 'dorsaux'], ['biceps', 'epaules_arriere'], { repos: 120, alias: ['seated row machine', 'rowing assis'] }),
  ex('rowing-assis-large', 'Tirage horizontal, coudes ouverts', 'Wide-grip seated row', 'tirage-horizontal', ['milieu_dos', 'epaules_arriere'], ['trapezes', 'biceps']),
  ex('presse', 'Presse à cuisses', 'Leg press', 'presse-cuisses', ['quadriceps', 'fessiers'], ['ischios', 'adducteurs'], { repos: 150, alias: ['leg press machine', 'seated leg press'] }),
  ex('presse-une-jambe', 'Presse à une jambe', 'Single-leg press', 'presse-cuisses', ['quadriceps', 'fessiers'], ['ischios', 'adducteurs'], { parCote: true, repos: 120 }),
  ex('mollets-presse', 'Mollets à la presse', 'Calf press', 'presse-cuisses', ['mollets'], [], { ...LEGER, alias: ['calf press machine'] }),
  ex('extension-jambes', 'Extension de jambes', 'Leg extension', 'extension-jambes', ['quadriceps'], [], { alias: ['leg extension machine'] }),
  ex('extension-une-jambe', 'Extension à une jambe', 'Single-leg extension', 'extension-jambes', ['quadriceps'], [], { parCote: true }),
  ex('leg-curl-allonge', 'Leg curl allongé', 'Lying leg curl', 'leg-curl-allonge', ['ischios'], ['mollets'], { alias: ['prone leg curl', 'lying leg curl machine'] }),
  ex('leg-curl-assis', 'Leg curl assis', 'Seated leg curl', 'leg-curl-assis', ['ischios'], ['mollets'], { alias: ['seated leg curl machine'] }),
  ex('adducteurs', 'Adducteurs', 'Hip adduction', 'adducteurs-abducteurs', ['adducteurs'], [], { ...LEGER, alias: ['hip adduction machine'] }),
  ex('abducteurs', 'Abducteurs', 'Hip abduction', 'adducteurs-abducteurs', ['abducteurs'], ['fessiers'], { ...LEGER, alias: ['hip abduction machine'] }),
  ex('crunch-machine', 'Crunch à la machine', 'Machine crunch', 'abdominaux', ['abdominaux'], ['obliques'], { ...LEGER, alias: ['crunch machine', 'abdominal crunch'] }),
  ex('tractions-assistees', 'Tractions assistées', 'Assisted pull-up', 'tractions-assistees', ['dorsaux'], ['biceps', 'milieu_dos'], { repos: 120, alias: ['pull up assisted', 'chin up assisted'] }),
  ex('dips-assistes', 'Dips assistés', 'Assisted dip', 'tractions-assistees', ['triceps', 'pectoraux'], ['epaules_avant'], { repos: 120, alias: ['triceps dip assisted', 'chest dip assisted'] }),
  ex('extension-lombaire', 'Extension lombaire', 'Back extension machine', 'extension-lombaire', ['lombaires'], ['fessiers'], LEGER),
  ex('fessiers-machine', 'Extension de hanche', 'Glute kickback machine', 'fessiers', ['fessiers'], ['ischios'], { parCote: true, repos: 60, alias: ['glute kickback'] }),
  ex('curl-machine', 'Curl à la machine', 'Machine bicep curl', 'curl-biceps', ['biceps'], ['avant_bras'], { alias: ['bicep curl machine', 'arm curl'] }),
  ex('triceps-machine', 'Triceps à la machine', 'Seated triceps press', 'triceps-assis', ['triceps'], ['pectoraux'], { alias: ['seated dip machine', 'triceps press machine'] }),
  ex('elevation-laterale-machine', 'Élévation latérale à la machine', 'Machine lateral raise', 'elevation-laterale-machine', ['epaules_cote'], ['trapezes'], { ...LEGER, alias: ['lateral raise machine'] }),
  ex('extension-triceps-machine', 'Extension triceps au pupitre', 'Machine triceps extension', 'extension-triceps', ['triceps'], [], { ...LEGER, alias: ['triceps extension machine'] }),
  ex('presse-mollets', 'Mollets à la machine', 'Calf press machine', 'presse-mollets', ['mollets'], [], { ...LEGER, alias: ['calf press machine', 'calf extension machine'] }),
  ex('rotation-buste-machine', 'Rotation du buste à la machine', 'Rotary torso', 'rotation-buste-machine', ['obliques'], ['abdominaux'], { ...LEGER, parCote: true, alias: ['torso rotation'] }),
  ex('extension-hanche-debout', 'Extension de hanche debout', 'Standing hip extension', 'multi-hanche', ['fessiers'], ['ischios'], { ...LEGER, parCote: true, alias: ['multi hip extension'] }),

  // Poulies
  ex('extension-triceps-corde', 'Extension triceps, corde', 'Triceps rope pushdown', 'poulie-haute', ['triceps'], [], { alias: ['corde', 'triceps rope pushdown', 'pushdown'] }),
  ex('extension-triceps-barre', 'Extension triceps, barre', 'Triceps pushdown', 'poulie-haute', ['triceps'], [], { alias: ['triceps pushdown', 'barre droite', 'barre v'] }),
  ex('extension-triceps-un-bras', 'Extension triceps à un bras', 'Single-arm triceps pushdown', 'poulie-haute', ['triceps'], [], { parCote: true, repos: 60 }),
  ex('extension-triceps-nuque', 'Extension triceps au-dessus de la tête', 'Overhead cable triceps extension', 'poulie-haute', ['triceps'], [], { alias: ['overhead triceps extension', 'corde nuque'] }),
  ex('pull-over-poulie', 'Pull-over à la poulie', 'Straight-arm pulldown', 'poulie-haute', ['dorsaux'], ['triceps', 'abdominaux'], { alias: ['straight arm lat pulldown', 'tirage bras tendus'] }),
  ex('face-pull', 'Tirage visage', 'Face pull', 'poulie-haute', ['epaules_arriere'], ['trapezes', 'milieu_dos'], { ...LEGER, alias: ['face pull'] }),
  ex('crunch-poulie', 'Crunch à la poulie', 'Cable crunch', 'poulie-haute', ['abdominaux'], ['obliques'], { ...LEGER, alias: ['cable crunch', 'crunch à genoux'] }),
  ex('curl-poulie', 'Curl à la poulie basse', 'Cable curl', 'poulie-basse', ['biceps'], ['avant_bras'], { alias: ['bicep curl cable'] }),
  ex('curl-marteau-corde', 'Curl marteau, corde', 'Rope hammer curl', 'poulie-basse', ['biceps', 'avant_bras'], [], { alias: ['hammer curl cable'] }),
  ex('rowing-poulie-basse', 'Tirage à la poulie basse', 'Seated cable row', 'poulie-basse', ['milieu_dos', 'dorsaux'], ['biceps', 'lombaires'], { repos: 120, alias: ['seated cable row', 'barre v'] }),
  ex('elevation-laterale-poulie', 'Élévation latérale à la poulie', 'Cable lateral raise', 'poulie-basse', ['epaules_cote'], ['trapezes'], { ...LEGER, parCote: true, alias: ['lateral raise cable'] }),
  ex('pull-through', 'Tirage entre les jambes', 'Cable pull-through', 'poulie-basse', ['fessiers'], ['ischios'], { alias: ['cable pull through'] }),
  ex('kickback-poulie', 'Extension de hanche à la poulie', 'Cable glute kickback', 'poulie-basse', ['fessiers'], ['ischios'], { parCote: true, repos: 60 }),
  ex('abduction-poulie', 'Abduction à la poulie', 'Cable hip abduction', 'poulie-basse', ['abducteurs'], ['fessiers'], { ...LEGER, parCote: true }),
  ex('adduction-poulie', 'Adduction à la poulie', 'Cable hip adduction', 'poulie-basse', ['adducteurs'], [], { ...LEGER, parCote: true }),
  ex('ecarte-poulie', 'Écarté au vis-à-vis', 'Cable fly', 'vis-a-vis', ['pectoraux'], ['epaules_avant'], { alias: ['cable fly crossovers', 'cable crossover'] }),
  ex('ecarte-poulie-bas', 'Écarté du bas vers le haut', 'Low-to-high cable fly', 'vis-a-vis', ['pectoraux', 'epaules_avant'], [], { alias: ['low cable fly'] }),
  ex('ecarte-poulie-haut', 'Écarté du haut vers le bas', 'High-to-low cable fly', 'vis-a-vis', ['pectoraux'], ['triceps'], { alias: ['high cable fly'] }),
  ex('curl-vis-a-vis', 'Curl bras ouverts au vis-à-vis', 'Overhead cable curl', 'vis-a-vis', ['biceps'], [], { repos: 60 }),
  ex('triceps-vis-a-vis', 'Extension triceps croisée', 'Cross-cable triceps extension', 'vis-a-vis', ['triceps'], [], { repos: 60 }),
  ex('oiseau-vis-a-vis', 'Oiseau au vis-à-vis', 'Cable rear delt fly', 'vis-a-vis', ['epaules_arriere'], ['milieu_dos'], { ...LEGER, alias: ['reverse fly cable'] }),
  ex('rotation-buste', 'Rotation du buste', 'Cable woodchop', 'vis-a-vis', ['obliques'], ['abdominaux'], { ...LEGER, parCote: true, alias: ['woodchopper', 'cable twist'] }),
  ex('pallof', 'Anti-rotation (Pallof)', 'Pallof press', 'vis-a-vis', ['obliques', 'abdominaux'], [], { ...LEGER, parCote: true, alias: ['pallof press'] }),
  ex('developpe-vis-a-vis', 'Développé au vis-à-vis', 'Cable chest press', 'vis-a-vis', ['pectoraux'], ['triceps', 'epaules_avant']),
  ex('rowing-un-bras-poulie', 'Tirage à un bras à la poulie', 'Single-arm cable row', 'vis-a-vis', ['dorsaux', 'milieu_dos'], ['biceps'], { parCote: true }),

  // Charges à disques
  ex('rowing-iso', 'Rowing iso-latéral', 'Iso-lateral row', 'rowing-iso', ['milieu_dos', 'dorsaux'], ['biceps', 'epaules_arriere'], { repos: 120, alias: ['iso lateral row machine'] }),
  ex('rowing-iso-un-bras', 'Rowing iso-latéral à un bras', 'Single-arm iso-lateral row', 'rowing-iso', ['milieu_dos', 'dorsaux'], ['biceps'], { parCote: true }),
  ex('developpe-iso', 'Développé iso-latéral', 'Iso-lateral chest press', 'developpe-iso', ['pectoraux'], ['triceps', 'epaules_avant'], { repos: 120, alias: ['iso lateral chest press machine'] }),
  ex('developpe-incline-disques', 'Développé incliné à disques', 'Plate-loaded incline press', 'developpe-incline-disques', ['pectoraux', 'epaules_avant'], ['triceps'], { repos: 120, alias: ['incline chest press machine'] }),
  ex('presse-inclinee', 'Presse inclinée', '45° leg press', 'presse-inclinee', ['quadriceps', 'fessiers'], ['ischios', 'adducteurs'], { repos: 150, alias: ['leg press horizontal', 'leg press 45'] }),
  ex('mollets-presse-inclinee', 'Mollets à la presse inclinée', 'Calf press on leg press', 'presse-inclinee', ['mollets'], [], LEGER),
  ex('hack-squat', 'Hack squat', 'Hack squat', 'hack-squat', ['quadriceps'], ['fessiers', 'adducteurs'], { repos: 150, alias: ['hack squat machine'] }),
  ex('hip-thrust-machine', 'Hip thrust à la machine', 'Machine hip thrust', 'hip-thrust', ['fessiers'], ['ischios'], { repos: 120, alias: ['hip thrust machine'] }),
  ex('mollets-assis', 'Mollets assis', 'Seated calf raise', 'mollets-assis', ['mollets'], [], { ...LEGER, alias: ['seated calf raise'] }),
  ex('developpe-decline-disques', 'Développé décliné à disques', 'Plate-loaded decline press', 'developpe-decline-disques', ['pectoraux'], ['triceps', 'epaules_avant'], { repos: 120, alias: ['decline chest press machine'] }),
  ex('developpe-epaules-disques', 'Développé épaules à disques', 'Plate-loaded shoulder press', 'developpe-epaules-disques', ['epaules_avant', 'epaules_cote'], ['triceps'], { repos: 120, alias: ['seated shoulder press machine'] }),
  ex('tirage-vertical-disques', 'Tirage vertical à disques', 'Plate-loaded lat pulldown', 'tirage-vertical-disques', ['dorsaux'], ['milieu_dos', 'biceps', 'epaules_arriere'], { repos: 120, alias: ['plate loaded lat pulldown'] }),
  ex('rowing-t', 'Rowing en T', 'T-bar row', 'rowing-t', ['milieu_dos', 'dorsaux'], ['biceps', 'epaules_arriere', 'lombaires'], { ...LOURD, alias: ['t bar row'] }),
  ex('pendulum-squat', 'Squat pendulaire', 'Pendulum squat', 'pendulum-squat', ['quadriceps'], ['fessiers', 'adducteurs'], { repos: 150, alias: ['pendulum squat machine'] }),
  ex('belt-squat', 'Squat à la ceinture', 'Belt squat', 'belt-squat', ['quadriceps', 'fessiers'], ['adducteurs'], { repos: 150, alias: ['belt squat machine'] }),
  ex('squat-levier', 'Squat à levier', 'Lever squat', 'squat-levier', ['quadriceps', 'fessiers'], ['adducteurs', 'ischios'], { ...LOURD, alias: ['v squat', 'squat machine'] }),
  ex('leg-curl-genoux', 'Leg curl à genoux', 'Kneeling leg curl', 'leg-curl-genoux', ['ischios'], ['mollets'], { parCote: true, alias: ['kneeling leg curl machine'] }),
  ex('mollets-debout', 'Mollets debout', 'Standing calf raise', 'mollets-debout', ['mollets'], [], { ...LEGER, alias: ['standing calf raise machine'] }),
  ex('developpe-couche-machine', 'Développé couché à la machine', 'Supine bench press', 'developpe-couche-machine', ['pectoraux'], ['triceps', 'epaules_avant'], { repos: 120, alias: ['supine press', 'supine bench press', 'supine allongé', 'développé couché guidé allongé'] }),
  ex('tirage-haut-disques', 'Tirage haut à disques', 'High row', 'tirage-haut-disques', ['dorsaux', 'milieu_dos'], ['biceps', 'epaules_arriere'], { repos: 120, alias: ['high row', 'iso lateral high row machine'] }),
  ex('rowing-bas-disques', 'Rowing bas à disques', 'Low row', 'rowing-bas-disques', ['dorsaux', 'milieu_dos'], ['biceps', 'epaules_arriere'], { repos: 120, alias: ['low row', 'iso lateral low row machine'] }),
  ex('curl-biceps-disques', 'Curl surélevé à disques', 'Elevated biceps curl', 'curl-biceps-disques', ['biceps'], ['avant_bras'], { alias: ['elevated biceps curl'] }),
  ex('extension-jambes-inclinee', 'Extension de jambes inclinée', 'Reclining leg extension', 'extension-jambes-inclinee', ['quadriceps'], [], { alias: ['reclining leg extension'] }),
  ex('hip-thrust-debout', 'Hip thrust debout', 'Standing hip thrust', 'hip-thrust-debout', ['fessiers'], ['ischios'], { repos: 120, alias: ['standing hip thrust'] }),
  ex('reverse-hyper', 'Extension de hanche inversée', 'Reverse hyperextension', 'reverse-hyper', ['fessiers', 'lombaires'], ['ischios'], { ...LEGER, alias: ['reverse hyperextension'] }),

  // Smith, cage et bancs
  ex('squat-smith', 'Squat guidé', 'Smith machine squat', 'smith', ['quadriceps', 'fessiers'], ['adducteurs', 'ischios'], { repos: 150, alias: ['squat smith machine'] }),
  ex('developpe-couche-smith', 'Développé couché guidé', 'Smith machine bench press', 'smith', ['pectoraux'], ['triceps', 'epaules_avant'], { avec: ['banc-plat'], repos: 120, alias: ['bench press smith machine'] }),
  ex('developpe-incline-smith', 'Développé incliné guidé', 'Smith machine incline press', 'smith', ['pectoraux', 'epaules_avant'], ['triceps'], { avec: ['banc-incline'], repos: 120, alias: ['incline bench press smith machine'] }),
  ex('fentes-smith', 'Fentes guidées', 'Smith machine lunge', 'smith', ['quadriceps', 'fessiers'], ['ischios'], { parCote: true, repos: 120 }),
  ex('hip-thrust-smith', 'Hip thrust guidé', 'Smith machine hip thrust', 'smith', ['fessiers'], ['ischios'], { avec: ['banc-plat'], repos: 120 }),
  ex('mollets-smith', 'Mollets debout guidés', 'Smith machine calf raise', 'smith', ['mollets'], [], { ...LEGER, alias: ['standing calf raise smith'] }),
  ex('squat', 'Squat à la barre', 'Barbell squat', 'cage-squat', ['quadriceps', 'fessiers'], ['adducteurs', 'lombaires', 'ischios'], { ...LOURD, alias: ['squat barbell', 'back squat'] }),
  ex('squat-avant', 'Squat avant', 'Front squat', 'cage-squat', ['quadriceps'], ['fessiers', 'abdominaux'], { ...LOURD, alias: ['front squat'] }),
  ex('developpe-militaire', 'Développé militaire', 'Overhead press', 'cage-squat', ['epaules_avant', 'epaules_cote'], ['triceps', 'abdominaux'], { ...LOURD, alias: ['overhead press barbell', 'standing military press'] }),
  ex('developpe-couche', 'Développé couché', 'Bench press', 'banc-developpe', ['pectoraux'], ['triceps', 'epaules_avant'], { ...LOURD, alias: ['bench press barbell'] }),
  ex('developpe-couche-serre', 'Développé couché prise serrée', 'Close-grip bench press', 'banc-developpe', ['triceps', 'pectoraux'], ['epaules_avant'], { ...LOURD, alias: ['bench press close grip'] }),
  ex('curl-pupitre', 'Curl au pupitre', 'Preacher curl', 'pupitre', ['biceps'], ['avant_bras'], { avec: ['barre-ez'], alias: ['preacher curl barbell'] }),
  ex('extension-banc-lombaires', 'Extension au banc à lombaires', 'Back extension', 'banc-lombaires', ['lombaires', 'fessiers'], ['ischios'], { repos: 60, reps: [10, 15, 20], alias: ['back extension hyperextension'] }),
  ex('sit-up-banc', 'Relevé de buste au banc', 'Decline sit-up', 'banc-abdos', ['abdominaux'], ['obliques'], { repos: 60, reps: [10, 15, 25], alias: ['sit up', 'decline crunch'] }),
  ex('ghr', 'Relevé de buste aux ischios', 'Glute ham raise', 'banc-ghd', ['ischios'], ['fessiers', 'mollets'], { repos: 120, reps: [5, 10, 12], alias: ['glute ham raise'] }),

  // Haltères
  ex('developpe-halteres', 'Développé couché, haltères', 'Dumbbell bench press', 'halteres', ['pectoraux'], ['triceps', 'epaules_avant'], { avec: ['banc-plat'], paire: true, repos: 120, alias: ['bench press dumbbell'] }),
  ex('developpe-incline-halteres', 'Développé incliné, haltères', 'Incline dumbbell press', 'halteres', ['pectoraux', 'epaules_avant'], ['triceps'], { avec: ['banc-incline'], paire: true, repos: 120, alias: ['incline bench press dumbbell'] }),
  ex('developpe-decline-halteres', 'Développé décliné, haltères', 'Decline dumbbell press', 'halteres', ['pectoraux'], ['triceps'], { avec: ['banc-decline'], paire: true, repos: 120, alias: ['decline bench press dumbbell'] }),
  ex('ecarte-halteres', 'Écarté couché, haltères', 'Dumbbell fly', 'halteres', ['pectoraux'], ['epaules_avant'], { avec: ['banc-plat'], paire: true, alias: ['chest fly dumbbell'] }),
  ex('ecarte-incline-halteres', 'Écarté incliné, haltères', 'Incline dumbbell fly', 'halteres', ['pectoraux', 'epaules_avant'], [], { avec: ['banc-incline'], paire: true, alias: ['incline chest fly dumbbell'] }),
  ex('pull-over-haltere', 'Pull-over, haltère', 'Dumbbell pullover', 'halteres', ['dorsaux', 'pectoraux'], ['triceps'], { avec: ['banc-plat'], alias: ['pullover dumbbell'] }),
  ex('rowing-haltere', 'Rowing à un bras, haltère', 'One-arm dumbbell row', 'halteres', ['dorsaux', 'milieu_dos'], ['biceps', 'epaules_arriere'], { avec: ['banc-plat'], parCote: true, alias: ['dumbbell row', 'bûcheron'] }),
  ex('rowing-poitrine-halteres', 'Rowing poitrine appuyée, haltères', 'Chest-supported dumbbell row', 'halteres', ['milieu_dos', 'dorsaux'], ['biceps', 'epaules_arriere'], { avec: ['banc-incline'], paire: true, alias: ['chest supported incline row dumbbell'] }),
  ex('developpe-epaules-halteres', 'Développé épaules assis, haltères', 'Seated dumbbell shoulder press', 'halteres', ['epaules_avant', 'epaules_cote'], ['triceps'], { avec: ['banc-incline'], paire: true, repos: 120, alias: ['shoulder press dumbbell', 'seated shoulder press'] }),
  ex('elevation-laterale', 'Élévation latérale', 'Dumbbell lateral raise', 'halteres', ['epaules_cote'], ['trapezes'], { ...LEGER, paire: true, alias: ['lateral raise dumbbell'] }),
  ex('elevation-frontale', 'Élévation frontale', 'Dumbbell front raise', 'halteres', ['epaules_avant'], ['epaules_cote'], { ...LEGER, paire: true, alias: ['front raise dumbbell'] }),
  ex('oiseau-halteres', 'Oiseau, haltères', 'Dumbbell reverse fly', 'halteres', ['epaules_arriere'], ['milieu_dos', 'trapezes'], { ...LEGER, paire: true, alias: ['rear delt reverse fly dumbbell', 'bent over reverse fly'] }),
  ex('haussement-epaules', 'Haussement d’épaules', 'Dumbbell shrug', 'halteres', ['trapezes'], ['avant_bras'], { ...LEGER, paire: true, alias: ['shrug dumbbell', 'shrugs'] }),
  ex('curl-halteres', 'Curl, haltères', 'Dumbbell curl', 'halteres', ['biceps'], ['avant_bras'], { paire: true, repos: 60, alias: ['bicep curl dumbbell'] }),
  ex('curl-incline', 'Curl incliné, haltères', 'Incline dumbbell curl', 'halteres', ['biceps'], [], { avec: ['banc-incline'], paire: true, repos: 60, alias: ['seated incline curl dumbbell'] }),
  ex('curl-marteau', 'Curl marteau', 'Hammer curl', 'halteres', ['biceps', 'avant_bras'], [], { paire: true, repos: 60, alias: ['hammer curl dumbbell'] }),
  ex('curl-concentre', 'Curl concentré', 'Concentration curl', 'halteres', ['biceps'], [], { avec: ['banc-plat'], parCote: true, repos: 60, alias: ['concentration curl'] }),
  ex('triceps-haltere-nuque', 'Extension triceps, haltère', 'Overhead dumbbell extension', 'halteres', ['triceps'], [], { alias: ['triceps extension dumbbell'] }),
  ex('kickback-triceps', 'Kickback triceps', 'Triceps kickback', 'halteres', ['triceps'], [], { ...LEGER, parCote: true, alias: ['triceps kickback dumbbell'] }),
  ex('fentes-halteres', 'Fentes, haltères', 'Dumbbell lunge', 'halteres', ['quadriceps', 'fessiers'], ['ischios', 'adducteurs'], { paire: true, parCote: true, repos: 120, alias: ['lunge dumbbell', 'walking lunge'] }),
  ex('fentes-bulgares', 'Fentes bulgares', 'Bulgarian split squat', 'halteres', ['quadriceps', 'fessiers'], ['adducteurs', 'ischios'], { avec: ['banc-plat'], paire: true, parCote: true, repos: 120, alias: ['bulgarian split squat'] }),
  ex('goblet-squat', 'Squat goblet', 'Goblet squat', 'halteres', ['quadriceps', 'fessiers'], ['adducteurs', 'abdominaux'], { alias: ['goblet squat'] }),
  ex('souleve-roumain-halteres', 'Soulevé roumain, haltères', 'Dumbbell Romanian deadlift', 'halteres', ['ischios', 'fessiers'], ['lombaires'], { paire: true, repos: 120, alias: ['romanian deadlift dumbbell'] }),
  ex('flexion-poignets', 'Flexion des poignets', 'Wrist curl', 'halteres', ['avant_bras'], [], { ...LEGER, paire: true, avec: ['banc-plat'], alias: ['seated palms up wrist curl'] }),

  // Barres
  ex('souleve-de-terre', 'Soulevé de terre', 'Deadlift', 'barre-olympique', ['ischios', 'fessiers', 'lombaires'], ['quadriceps', 'trapezes', 'avant_bras'], { repos: 180, reps: [5, 8, 10], alias: ['deadlift barbell'] }),
  ex('souleve-roumain', 'Soulevé roumain', 'Romanian deadlift', 'barre-olympique', ['ischios', 'fessiers'], ['lombaires', 'avant_bras'], { ...LOURD, alias: ['romanian deadlift barbell', 'rdl'] }),
  ex('rowing-barre', 'Rowing buste penché', 'Bent-over row', 'barre-olympique', ['milieu_dos', 'dorsaux'], ['biceps', 'lombaires'], { ...LOURD, alias: ['bent over row barbell'] }),
  ex('hip-thrust-barre', 'Hip thrust à la barre', 'Barbell hip thrust', 'barre-olympique', ['fessiers'], ['ischios', 'quadriceps'], { avec: ['banc-plat'], repos: 120, alias: ['hip thrust barbell'] }),
  ex('haussement-barre', 'Haussement d’épaules à la barre', 'Barbell shrug', 'barre-olympique', ['trapezes'], ['avant_bras'], { ...LEGER, alias: ['shrug barbell'] }),
  ex('curl-barre-ez', 'Curl à la barre EZ', 'EZ-bar curl', 'barre-ez', ['biceps'], ['avant_bras'], { alias: ['ez bar biceps curl', 'bicep curl barbell'] }),
  ex('barre-front', 'Barre au front', 'Skull crusher', 'barre-ez', ['triceps'], [], { avec: ['banc-plat'], alias: ['skullcrusher barbell', 'lying triceps extension'] }),
  ex('tirage-menton', 'Tirage menton', 'Upright row', 'barre-ez', ['epaules_cote', 'trapezes'], ['biceps'], { alias: ['upright row barbell'] }),

  // Kettlebells et disques
  ex('swing', 'Swing', 'Kettlebell swing', 'kettlebells', ['fessiers', 'ischios'], ['lombaires', 'abdominaux'], { repos: 60, reps: [12, 20, 25], alias: ['kettlebell swing'] }),
  ex('squat-kettlebell', 'Squat, kettlebell', 'Kettlebell goblet squat', 'kettlebells', ['quadriceps', 'fessiers'], ['adducteurs'], { alias: ['kettlebell goblet squat'] }),
  ex('russian-twist', 'Rotation russe', 'Russian twist', 'disques', ['obliques'], ['abdominaux'], { ...LEGER, avec: ['tapis-sol'], alias: ['russian twist weighted'] }),
  ex('elevation-disque', 'Élévation frontale, disque', 'Plate front raise', 'disques', ['epaules_avant'], ['epaules_cote'], { ...LEGER, alias: ['plate front raise'] }),

  // Poids du corps
  ex('tractions', 'Tractions', 'Pull-up', 'barre-traction', ['dorsaux'], ['biceps', 'milieu_dos', 'avant_bras'], { repos: 150, reps: [5, 10, 12], alias: ['pull up'] }),
  ex('tractions-supination', 'Tractions, paumes vers toi', 'Chin-up', 'barre-traction', ['dorsaux', 'biceps'], ['milieu_dos'], { repos: 150, reps: [5, 10, 12], alias: ['chin up'] }),
  ex('releve-jambes-barre', 'Relevé de jambes suspendu', 'Hanging leg raise', 'barre-traction', ['abdominaux'], ['obliques', 'avant_bras'], { repos: 60, alias: ['hanging leg raise'] }),
  ex('dips', 'Dips', 'Dip', 'barres-dips', ['triceps', 'pectoraux'], ['epaules_avant'], { repos: 120, reps: [6, 12, 15], alias: ['triceps dip', 'chest dip'] }),
  ex('releve-genoux', 'Relevé de genoux', 'Captain’s chair knee raise', 'chaise-romaine', ['abdominaux'], ['obliques'], { repos: 60, reps: [10, 15, 20], alias: ['knee raise parallel bars'] }),
  ex('pompes', 'Pompes', 'Push-up', 'tapis-sol', ['pectoraux'], ['triceps', 'epaules_avant', 'abdominaux'], { repos: 60, reps: [8, 20, 25], alias: ['push up'] }),
  ex('crunch-sol', 'Crunch au sol', 'Crunch', 'tapis-sol', ['abdominaux'], ['obliques'], { repos: 45, reps: [12, 20, 30], alias: ['crunch'] }),
  ex('pont-fessier', 'Pont fessier', 'Glute bridge', 'tapis-sol', ['fessiers'], ['ischios'], { repos: 60, reps: [12, 20, 25], alias: ['glute bridge'] }),
  ex('gainage', 'Gainage', 'Plank', 'tapis-sol', ['abdominaux'], ['obliques', 'lombaires'], { ...DUREE, alias: ['plank', 'planche'] }),
  ex('gainage-lateral', 'Gainage latéral', 'Side plank', 'tapis-sol', ['obliques'], ['abdominaux', 'abducteurs'], { ...DUREE, parCote: true, alias: ['side plank'] }),

  // Cardio
  ex('course-tapis', 'Course sur tapis', 'Treadmill run', 'tapis-course', ['quadriceps', 'mollets'], ['ischios', 'fessiers'], { ...CARDIO, alias: ['treadmill', 'running'] }),
  ex('marche-inclinee', 'Marche inclinée', 'Incline walk', 'tapis-course', ['fessiers', 'mollets'], ['quadriceps', 'ischios'], { ...CARDIO, alias: ['incline treadmill walk', 'walking'] }),
  ex('velo-droit', 'Vélo droit', 'Upright bike', 'velo-droit', ['quadriceps'], ['mollets', 'fessiers'], { ...CARDIO, alias: ['cycling', 'spinning'] }),
  ex('velo-semi-allonge', 'Vélo semi-allongé', 'Recumbent bike', 'velo-semi-allonge', ['quadriceps'], ['fessiers', 'mollets'], CARDIO),
  ex('elliptique', 'Elliptique', 'Elliptical', 'elliptique', ['quadriceps', 'fessiers'], ['ischios', 'dorsaux'], { ...CARDIO, alias: ['elliptical trainer'] }),
  ex('rameur', 'Rameur', 'Rowing machine', 'rameur', ['milieu_dos', 'quadriceps'], ['dorsaux', 'fessiers', 'biceps'], CARDIO),
  ex('escalier', 'Escalier', 'Stair climber', 'escalier', ['fessiers', 'quadriceps'], ['mollets', 'ischios'], { ...CARDIO, alias: ['stair machine', 'stairmaster'] }),
]
