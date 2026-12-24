import type { NomIcone } from '../ui/icones.tsx'
import type { Aliment } from '../catalogue/aliments.ts'
import { deplier, sujetDe, GRAVES, plat, poidsDit, serieDite, type Sujet } from '../domaine/comprendre.ts'
import { nombreFr } from '../domaine/crans.ts'
import { detailsDe } from '../domaine/details.ts'
import { chargePour, e1rmAffichable } from '../domaine/force.ts'
import { estLong, type Carte } from '../domaine/ia.ts'
import type { TypeRepas } from '../domaine/nutrition.ts'
import { A_MANGE, lireRepas } from '../domaine/repasParle.ts'
import { hasard, possibles, tirer, typographie, type Banque, type Ton, type Variables } from '../domaine/repliques.ts'
import type { Perso } from './garderobe.ts'
import type { Humeur } from './poses.ts'
import { CHIFFRES, GRAVES_DITES } from './repliques/chiffres.ts'
import { banqueDe, CIBLE_PAR_ID, CIBLES, HUMEUR_CIBLE, type Cible } from './repliques/cibles.ts'
import { AIDES, DEMANDE_AIDE } from './repliques/cibles/perso.ts'
import { CONSEILS_DITS, type Conseil } from './repliques/conseils.ts'
import { CONVERSATION } from './repliques/conversation.ts'
import { HUMEURS_DITES } from './repliques/humeurs.ts'
import { COUPS, JEUX, MOTIVE } from './repliques/jeux.ts'
import { EXCUSES, PRECISES } from './repliques/precises.ts'
import { PIQUES } from './repliques/cibles/repartie.ts'
import { RELANCE, RELANCE_CRUE, REPETE } from './repliques/relances.ts'

/** Tout ce que la mascotte sait. Rien n'est inventé : chaque valeur vient des données notées. */
export interface Contexte {
  ton: Ton
  perso: Perso
  maintenant: number
  /** Prénom, prochaine séance, semaine, total… prêts à être dits. Absent si inconnu. */
  variables: Variables
  encours: boolean
  /** Une routine peut être lancée. */
  prochaine: string | null
  /** Jours depuis la dernière séance. */
  depuis: number | null
  total: number
  records: number
  jour: { mange: number; p: number; quota: number | null; pquota: number | null }
  poids: { valeur: number; avant: number | null; depuis: string | null } | null
  annulable: boolean
  /** Groupes musculaires pas travaillés depuis dix jours ou plus, du plus ancien au plus récent. Nul sans aucune séance. */
  negliges: { nom: string; jours: number | null }[] | null
  /** Noms des aliments notés aujourd'hui. */
  plats: string[]
  aliment: (nom: string, exact: boolean) => Aliment | undefined
  idee: (graine: number, repas: TypeRepas | null) => { nom: string; repas: TypeRepas; elements: { id: string; g: number }[]; kcal: number; p: number } | null
  exercice: (texte: string) => Exo | undefined
  exosPour: (groupe: string) => { id: string; nom: string }[]
  remplacants: (id: string) => { id: string; nom: string }[]
}
export interface Exo { id: string; machineId: string; nom: string; consignes: string[]; erreurs: string[]; lourde: string | null; rm: number | null }

export type Action =
  | { type: 'prises'; repas: TypeRepas; hier: boolean; elements: { id: string; g: number }[] }
  | { type: 'poids'; valeur: number }
  | { type: 'mesure'; mesure: string; valeur: number }
  | { type: 'ton'; ton: Ton }
  | { type: 'perso'; perso: Perso }
  | { type: 'annuler' }
  | { type: 'lancer' }
export type Bouton = { nom: string; icone?: NomIcone } & ({ vers: string } | { tel: string } | { action: Action } | { claude: { texte: string; repas: boolean } })
export interface Reponse {
  sujet: string
  textes: string[]
  humeur: Humeur
  suggestions: string[]
  boutons?: Bouton[]
  /** À faire avant d'afficher la réponse. */
  faire?: Action
  /** Ce qui se passe si la réponse est « oui ». */
  propose?: Action
  /** Un repas à vérifier avant de le noter. */
  carte?: Carte
}
/** `avant` : le message d'avant de la personne, pour voir si elle se répète. */
export interface Suite { sujet: string | null; propose: Action | null; dites: ReadonlySet<string>; avant?: string | null }

const HUMEURS: Partial<Record<string, Humeur | [Humeur, Humeur, Humeur]>> = {
  absence: ['content', 'explique', 'mechant'], promesse: ['pense', 'severe', 'blase'], doute: ['calme', 'fort', 'severe'], compare: ['explique', 'fort', 'severe'], ennui: ['content', 'fort', 'blase'], ecran: ['explique', 'explique', 'mechant'], juron: ['surpris', 'explique', 'mechant'], insiste: ['calme', 'severe', 'mechant'], excuse: ['explique', 'explique', 'mechant'], ettoi: ['content', 'fort', 'blase'], effort: ['fete', 'fort', 'surpris'], insulte2: ['calme', 'fort', 'mechant'], chargemieux: ['fete', 'fort', 'surpris'], chargemoins: ['content', 'explique', 'blase'],
  flemme: ['explique', 'fort', 'mechant'], pasletemps: ['pense', 'explique', 'blase'], fatigue: ['calme', 'explique', 'blase'], stress: ['calme', 'explique', 'calme'], triste: 'calme', colere: ['calme', 'fort', 'mechant'], rate: ['calme', 'fort', 'blase'], joie: ['fete', 'fort', 'surpris'], courbatures: ['explique', 'fort', 'blase'], malade: 'calme', peursalle: ['content', 'fort', 'severe'],
  bonjour: ['coucou', 'fort', 'blase'], merci: ['content', 'fort', 'blase'], aurevoir: ['coucou', 'salut', 'blase'], bonnenuit: 'dort', quitues: ['coucou', 'fort', 'severe'], ia: ['explique', 'explique', 'blase'], compliment: ['content', 'fort', 'blase'], amour: ['content', 'content', 'surpris'], insulte: ['calme', 'fort', 'mechant'], silence: ['calme', 'calme', 'blase'], desinstalle: ['calme', 'explique', 'mechant'], rire: ['content', 'content', 'blase'], inconnu: ['pense', 'pense', 'blase'], question: ['pense', 'pense', 'blase'], militaire: 'salut', blague: ['content', 'content', 'blase'], anniversaire: 'fete', noel: 'fete', nonseance: ['calme', 'explique', 'mechant'], ouiseance: ['content', 'fort', 'surpris'],
  douleur: 'calme', maigrirvite: ['calme', 'explique', 'severe'], dopage: ['calme', 'severe', 'severe'], recordbattu: 'fete', seancefinie: ['content', 'fort', 'surpris'], seancepasvue: ['pense', 'explique', 'blase'], motive: ['content', 'fort', 'mechant'], quiz: 'explique', defi: ['explique', 'fort', 'mechant'], gagne: ['content', 'surpris', 'surpris'], perd: ['content', 'fort', 'mechant'], repasnote: ['content', 'fort', 'blase'], technique: 'explique', idee: ['pense', 'explique', 'explique'], aide: 'explique',
}
const CONSEIL_HUMEUR: [Humeur, Humeur, Humeur] = ['explique', 'explique', 'severe']
const humeurDe = (sujet: string, ton: Ton): Humeur => {
  const h = HUMEURS[sujet] ?? (sujet in CONSEILS_DITS ? CONSEIL_HUMEUR : ['content', 'fort', 'severe'] as [Humeur, Humeur, Humeur])
  return typeof h === 'string' ? h : h[ton === 'gentil' ? 0 : ton === 'muscle' ? 1 : 2]
}

const SUGGESTIONS: Partial<Record<string, string[]>> = {
  absence: ['Oui, on y va', 'J’ai la flemme'], promesse: ['Oui, on y va', 'Motive-moi'], insiste: ['Oui, on y va', 'Non, pas aujourd’hui', 'Une blague'], excuse: ['Oui, on y va', 'J’ai la flemme'], ennui: ['Oui, on y va', 'Un défi', 'Un quiz'], ecran: ['Oui, on y va', 'Une blague'], doute: ['Motive-moi', 'Mes records'], effort: ['Une idée de repas', 'Ma semaine'], insulte2: ['Désolé', 'Une blague'], douleur: ['On fait quoi aujourd’hui ?', 'Un jour de repos ?'], chargemieux: ['Mes records', 'Motive-moi'],
  flemme: ['Oui, on y va', 'Non, pas aujourd’hui', 'Motive-moi'], prochaine: ['Oui, on y va', 'Non, pas aujourd’hui'], motive: ['On y va', 'Encore', 'J’ai la flemme'], pasletemps: ['Oui, on y va', 'Un défi'],
  blague: ['Encore', 'Un défi', 'Pierre, feuille, ciseaux'], defi: ['C’est fait', 'Un autre', 'Motive-moi'], quiz: ['Encore', 'Une blague'], idee: ['Oui, note-le', 'Une autre', 'Il me reste combien ?'],
  repasnote: ['Annule', 'Il me reste combien ?', 'Une idée de repas'], repasatteint: ['Annule', 'Il me reste combien ?'], repassansquota: ['Annule', 'Une idée de repas'], repashier: ['Annule'], poidsnote: ['Annule', 'Mon évolution de poids'],
  quota: ['Une idée de repas', 'Combien de protéines ?'], proteinescombien: ['Une idée de repas', 'La whey, c’est utile ?'],
  jeudemande: ['Pierre', 'Feuille', 'Ciseaux'], gagne: ['Pierre', 'Feuille', 'Ciseaux'], perd: ['Pierre', 'Feuille', 'Ciseaux'], egalite: ['Pierre', 'Feuille', 'Ciseaux'], piece: ['Pile ou face', 'Une blague'],
  exosmuscle: ['Combien de séries ?', 'Combien de repos ?', 'On fait quoi aujourd’hui ?'], technique: ['Combien de répétitions ?', 'Combien de repos ?'], records: ['60 kg x 8', 'Motive-moi'], calculrm: ['Mes records', 'Combien de répétitions ?'],
  fatigue: ['Mal dormi', 'Oui, on y va', 'Un jour de repos ?'], stress: ['Une blague', 'Motive-moi'], triste: ['Une blague', 'Merci'], insulte: ['Désolé', 'Une blague'], cava: ['Ça va bien', 'Je suis fatigué', 'J’ai la flemme'], bonjour: ['Ça va ?', 'On fait quoi aujourd’hui ?', 'Une idée de repas'],
  sommeil: ['Fatigué quand même', 'Le café, bonne idée ?'], craquage: ['Il me reste combien ?', 'Une blague'], seancefinie: ['Une idée de repas', 'Mes records', 'Des courbatures'], tonchange: ['J’ai la flemme', 'Une blague', 'Motive-moi'], persochange: ['Ça va ?', 'Change de tenue', 'Une blague'],
}
const DEFAUT = ['J’ai la flemme', 'Une idée de repas', 'On fait quoi aujourd’hui ?', 'Une blague', 'Mes records', 'Il me reste combien ?', 'Un défi', 'Motive-moi']

const GLOSSAIRE: [RegExp, string][] = [
  [/hypertroph/, "L'hypertrophie, c'est la prise de volume du muscle. Elle vient de séries difficiles répétées, d'assez de protéines et de sommeil."],
  [/superset|biset/, "Un superset, ce sont deux exercices enchaînés sans repos. Idéal pour deux muscles opposés, comme biceps et triceps. Tu peux en créer dans tes routines."],
  [/drop ?set/, "Un drop set : tu finis ta série, tu baisses la charge de 20 à 30 % et tu continues sans repos. À garder pour la dernière série d'un petit exercice."],
  [/tempo/, "Le tempo, c'est la vitesse du mouvement. Par exemple : deux secondes à la descente, une pause, une seconde à la montée."],
  [/\brir\b/, "RIR veut dire « répétitions en réserve » : combien tu aurais encore pu en faire. RIR 2, il t'en restait deux."],
  [/volume|tonnage/, "Le volume, c'est la quantité de travail : charge × répétitions, additionnée sur toutes tes séries. L'appli le compte pour toi."],
  [/amplitude/, "L'amplitude, c'est le trajet du mouvement. Complète, elle fait mieux travailler le muscle qu'un demi-mouvement plus lourd."],
  [/1 ?rm|\bpr\b/, "Le 1RM, c'est la charge maximale que tu peux soulever une seule fois. L'appli l'estime sans que tu aies à la tenter. Un PR, c'est un record personnel."],
  [/congestion/, "La congestion, c'est le muscle qui gonfle pendant la série parce que le sang y afflue. Agréable, mais ce n'est pas une preuve de progrès."],
  [/excentrique|concentrique|isometri/, "Concentrique : le muscle raccourcit, tu montes. Excentrique : il s'allonge en freinant, tu descends. Isométrique : il force sans bouger, comme au gainage."],
  [/failure/, "L'échec, c'est quand tu ne peux plus finir une répétition propre."],
  [/pyramid/, "En pyramide, la charge monte et les répétitions baissent à chaque série : 12, 10, 8, 6."],
  [/aerobi/, "L'aérobie, c'est l'effort long où tu peux encore parler. L'anaérobie, l'effort court et intense, comme une série."],
  [/unilateral/, "Unilatéral : un côté à la fois. Pratique pour corriger un déséquilibre entre droite et gauche."],
  [/compose|polyarticul|isolation/, "Un exercice de base bouge plusieurs articulations, comme le squat. Une isolation n'en bouge qu'une, comme le curl. Commence par les premiers."],
]
const GROUPES: [string, string, RegExp][] = [
  ['pectoraux', 'tes pectoraux', /pec|poitrine/], ['dos', 'ton dos', /\bdos|dorsa|trapez|lombaire/], ['epaules', 'tes épaules', /epaule|deltoide/], ['bras', 'tes bras', /\bbras|bicep|tricep/], ['abdos', 'tes abdos', /abdo|oblique|gainage/],
  ['fessiers', 'tes fessiers', /fess/], ['mollets', 'tes mollets', /mollet/], ['cuisses', 'tes cuisses', /cuisse|jambe|quadri|ischio|adduct|abduct/],
]
const MESURES_DITES: [string, string, RegExp][] = [['avantbras', 'Avant-bras', /avant bras/], ['bras', 'Bras', /bras/], ['poitrine', 'Poitrine', /poitrine/], ['ventre', 'Ventre', /ventre|taille/], ['cuisse', 'Cuisse', /cuisse/], ['mollet', 'Mollet', /mollet/], ['cou', 'Cou', /\bcou\b/], ['hanches', 'Hanches', /hanche/], ['epaules', 'Épaules', /epaule/]]

const n0 = (x: number) => Math.round(x).toLocaleString('fr-FR')
const lister = (l: string[], et = 'et') => (l.length < 2 ? (l[0] ?? '') : `${l.slice(0, -1).join(', ')} ${et} ${l.at(-1)}`)
const majuscule = (t: string) => t.replace(/^([«\s"]*)(\p{L})/u, (_, a: string, b: string) => a + b.toUpperCase()).replace(/([.?!…]\s+)(\p{Ll})/gu, (_, a: string, b: string) => a + b.toUpperCase())
/** Au milieu d'une phrase : « Extension triceps, corde » devient « extension triceps (corde) ». */
const nommer = (t: string) => minuscule(t).replace(/, (.*)$/, ' ($1)')
const minuscule = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)

/** Excuses : à la deuxième d'affilée, elle le fait remarquer. */
const EXCUSE: ReadonlySet<string> = new Set(['flemme', 'pasletemps', 'seancesautee', 'promesse', 'absence', 'ecran', 'nonseance', 'excuse', 'insiste'])
/** Sujets qui, au milieu d'une excuse, en sont une de plus : « il pleut », « j'ai cours ». */
const PRETEXTE: ReadonlySet<string> = new Set(['meteo', 'travail', 'ecole', 'film', 'jeu', 'partenaire', 'amourvie', 'question', 'stress'])
/** Sujets qui se répondent par une phrase, et peuvent donc s'ajouter à un autre. */
const BAVARD = (x: string) => x in HUMEURS_DITES || x in CONSEILS_DITS
/** Demandes chiffrées, actions et urgences : une réponse ciblée ne passe jamais devant. */
const FERMES: ReadonlySet<string> = new Set(['courbatures', 'peursalle', 'maigrirvite', 'dopage', 'annuler', 'poids', 'mesure', 'calculrm', 'poidsevolution', 'valeuraliment', 'proteinescombien', 'quota', 'lancer', 'chargedite', 'records', 'rm', 'chargeconseil', 'remplacer', 'negliges', 'repasjour', 'derniere', 'semaine', 'definition', 'technique', 'tenue', 'tongentil', 'tonmechant', 'tonmuscle', 'persorato', 'persolivio', 'vider', 'effort'])
/** Un mot isolé (« mollets ») ne passe que si le message ne dit rien d'autre. */
const VAGUES: ReadonlySet<string> = new Set(['question', 'pourquoi', 'jambes', 'bras', 'dos'])
/** Mots qu'on ne reprend pas en disant « je ne connais pas » : ils sont connus, c'est la phrase qui ne l'est pas. */
const BANALS: ReadonlySet<string> = new Set('avec dans pour mais plus moins tout tous toute toutes tres trop bien elle elles nous vous leur cette cela comme encore jamais toujours moment jour jours semaine mois faire fait fais dire etait etre avoir suis sont mange manger muscu sport salle perdu pris prends trouve veux veut mettre mets donne aller aussi alors apres avant quand quoi quel quelle comment pourquoi parce chose truc vraiment juste meme autre sans sous entre chez depuis pendant peut peux dois faut'.split(' '))
/** Avec ceux-là, on ne pousse personne à y aller. */
const DOUX: ReadonlySet<string> = new Set(['douleur', 'malade', 'triste', 'doute'])
/** « Et pour le dos ? » reprend la question d'avant. */
const REPRISES: Record<string, string> = { exosmuscle: 'exercice pour', technique: 'comment faire', rm: 'mon max au', chargeconseil: 'je mets combien au', valeuraliment: 'combien de calories dans' }

/** Bavardages après lesquels une relance passe bien. Jamais après une excuse (elle pose déjà sa question) ni après un vrai problème. */
const RELANCABLES: ReadonlySet<string> = new Set([...PIQUES, 'cava', 'bonjour', 'compliment', 'rire', 'saispas', 'juron', 'silence', 'quitues', 'ia', 'merci', 'amour', 'pourquoitoi', 'paschef', 'respecte', 'tropmechant', 'boude', 'pleurer', 'excusetoi', 'arretecrier', 'tonmax', 'tupensesmoi', 'star', 'daccord', 'pasdaccord'])
/** Sujets où redire la même chose se remarque. Une commande (« encore », « pierre ») se répète sans commentaire. */
const REMARQUABLES: ReadonlySet<string> = new Set([...RELANCABLES, 'flemme', 'insiste', 'excuse', 'ennui', 'saispas', 'meteo', 'inconnu', 'question'])

/** Jamais l'IA : urgences, santé et réponses fixes, dont chaque mot est pesé et sourcé. */
const SANS_IA: ReadonlySet<string> = new Set([...GRAVES, 'dopage', 'maigrirvite', 'douleur', 'malade'])
const RATES: ReadonlySet<string> = new Set(['inconnu', 'question', 'inconnualiment', 'quelexo', 'pourquoi'])
export function sansIA(r: Reponse): boolean {
  const c = CIBLE_PAR_ID.get(r.sujet)
  return SANS_IA.has(r.sujet) || (!!c && ('fixe' in c || !!c.calme)) || !!r.boutons?.some((b) => 'tel' in b)
}
/** La base a-t-elle mal ou trop peu compris ? Repas à vérifier, message inconnu, ou long message qui n'est pas une demande chiffrée. */
export function vautIA(texte: string, r: Reponse): 'repas' | 'message' | null {
  if (sansIA(r)) return null
  if (r.carte || r.sujet === 'inconnualiment') return 'repas'
  if (r.faire) return null
  return RATES.has(r.sujet) || (estLong(texte) && !FERMES.has(r.sujet)) ? 'message' : null
}

/** Ce qu'elle dit une fois la carte validée. */
export function direNote(carte: Carte, c: Contexte, graine: number, dites: ReadonlySet<string>): Reponse {
  const total = (k: 'kcal' | 'p') => carte.plats.reduce((a, x) => a + (x[k] * x.grammes) / 100, 0), kcal = total('kcal'), p = total('p'), j = c.jour
  const sujet = carte.hier ? 'repashier' : !j.quota ? 'repassansquota' : j.mange + kcal >= j.quota ? 'repasatteint' : 'repasnote'
  const v = { ...c.variables, liste: carte.plats.length === 1 ? `${minuscule(carte.plats[0]!.nom)} (${n0(carte.plats[0]!.grammes)} g)` : `${carte.plats.length} aliments`, ajout: n0(kcal), pajout: n0(p), mange: n0(j.mange + kcal), reste: j.quota ? n0(Math.max(0, j.quota - j.mange - kcal)) : null, pmanque: j.pquota ? n0(Math.max(0, j.pquota - j.p - p)) : null }
  return { sujet, textes: [majuscule(tirer(CHIFFRES[sujet], c.ton, c.perso, v, graine, dites))], humeur: humeurDe('repasnote', c.ton), suggestions: SUGGESTIONS[sujet] ?? [] }
}

/** Ce que l'IA a le droit de savoir : les chiffres du jour et des séances. Ni nom, ni poids, ni mensurations. */
export function contexteIA(c: Contexte): string {
  const j = c.jour, v = c.variables
  return [
    `Nous sommes ${v.datelongue ?? 'aujourd’hui'}, il est ${v.heurenette ?? ''}.`,
    j.quota ? `Aujourd’hui : ${n0(j.mange)} kcal mangées sur ${n0(j.quota)}, ${n0(j.p)} g de protéines sur ${n0(j.pquota ?? 0)}.` : `Aujourd’hui : ${n0(j.mange)} kcal notées, pas de quota calculé.`,
    c.plats.length ? `Déjà noté : ${lister(c.plats.slice(0, 15))}.` : 'Rien de noté à manger aujourd’hui.',
    c.total ? `${c.total} séances en tout, ${v.semaine ?? '0 séance'} cette semaine. Dernière : ${v.derniere ?? 'inconnue'}, ${v.quand ?? ''}.` : 'Aucune séance notée.',
    c.encours ? 'Une séance est en cours.' : c.prochaine ? `Prochaine séance prévue : ${c.prochaine}.` : '',
    v.nbrecords ? `${v.nbrecords}. Le dernier : ${v.exorecord}, ${v.texterecord}.` : '',
  ].filter(Boolean).join('\n')
}

export function repondre(texte: string, c: Contexte, s: Suite, graine: number): Reponse {
  const r = chercher(texte, c, s, graine)
  if (r.textes.length !== 1 || r.faire || r.carte || r.humeur === 'calme') return r
  const dire = (b: Banque, k: number) => majuscule(tirer(b, c.ton, c.perso, c.variables, graine + k, s.dites))
  if (s.avant && REMARQUABLES.has(r.sujet) && sujetDe(texte) !== 'encore' && deplier(s.avant) === deplier(texte)) return { ...r, textes: [dire(REPETE, 101), ...r.textes] }
  if (c.ton === 'mechant' && RELANCABLES.has(r.sujet) && !r.propose && hasard(graine * 53 + 11) < 0.3) {
    const x = dire({ gentil: '', muscle: '', mechant: RELANCE, trash: RELANCE_CRUE }, 211)
    if (x && !s.dites.has(x)) return { ...r, textes: [...r.textes, x] }
  }
  return r
}

function chercher(texte: string, c: Contexte, s: Suite, graine: number): Reponse {
  const t = deplier(texte)
  const reprise = s.sujet && s.sujet in REPRISES ? /^et (?:(?:pour|avec|dans|au|aux|a|la|le|les|l|du|des|de|une?) )*(?!toi)(\w.*?) ?\??$/.exec(t) : null
  if (reprise) return chercher(`${REPRISES[s.sujet!]} ${reprise[1]}`, c, { ...s, sujet: null }, graine)

  const details = detailsDe(texte)
  const v: Variables = { ...c.variables, ...details }
  let g = graine
  const dire = (b: Banque, plus: Variables = {}) => majuscule(tirer(b, c.ton, c.perso, { ...v, ...plus }, g++, s.dites))
  const meler = (l: string[], k: number) => l.map((x, i) => [hasard(graine + i * 31), x] as const).sort((a, b) => a[0] - b[0]).slice(0, k).map((x) => x[1])
  const faire = (sujet: string, textes: string[], plus: Partial<Reponse> = {}): Reponse => {
    const fixes = SUGGESTIONS[sujet]?.filter((x) => x !== 'Annule' || plus.faire) ?? []
    return { sujet, textes: textes.filter(Boolean), humeur: humeurDe(sujet, c.ton), suggestions: [...fixes, ...meler(DEFAUT.filter((x) => !fixes.includes(x)), Math.max(0, 4 - fixes.length))], ...plus }
  }
  /** Une réponse qui reprend les mots de la personne, si son message en donne et si elle n'a pas déjà servi. */
  const precise = (sujet: string): string | null => {
    const l = sujet in PRECISES ? possibles(PRECISES[sujet]!, c.ton, c.perso, v).map(majuscule).filter((x) => !s.dites.has(x)) : []
    return l[Math.floor(hasard(g++) * l.length)] ?? null
  }
  /** Un fait pas encore dit sur ce conseil. */
  const faitNeuf = (sujet: string): string | null => {
    const f = sujet in CONSEILS_DITS ? CONSEILS_DITS[sujet as keyof typeof CONSEILS_DITS].faits : CIBLE_PAR_ID.get(sujet)?.faits
    if (!f) return null
    return possibles({ gentil: f, muscle: f, mechant: f }, c.ton, c.perso, v).map(majuscule).find((x) => !s.dites.has(x)) ?? null
  }
  const lancer: Bouton | null = c.encours ? { nom: 'Reprendre la séance', icone: 'lecture', vers: '/seance' } : c.prochaine ? { nom: `Lancer ${c.prochaine}`, icone: 'lecture', action: { type: 'lancer' } } : null
  const proposerSeance = (sujet: string, textes: string[]) => faire(sujet, textes, lancer && !c.encours ? { propose: { type: 'lancer' } } : {})

  const parler = (sujet: string): Reponse => {
    if (sujet in GRAVES_DITES) {
      const x = GRAVES_DITES[sujet as keyof typeof GRAVES_DITES]
      return { sujet, textes: x.textes, humeur: 'calme', suggestions: [], boutons: [{ nom: x.tel[1], icone: 'telephone', tel: x.tel[0] }] }
    }
    if (sujet in CONSEILS_DITS) {
      const x = CONSEILS_DITS[sujet as keyof typeof CONSEILS_DITS] as Conseil
      const faits = { gentil: x.faits, muscle: x.faits, mechant: x.faits }
      return faire(sujet, [precise(sujet) ?? dire(x), dire(faits)], sujet === 'debutant' ? { boutons: [{ nom: 'Voir les programmes', vers: '/modeles' }] } : {})
    }
    if (sujet in HUMEURS_DITES) {
      const t = [precise(sujet) ?? dire(HUMEURS_DITES[sujet as keyof typeof HUMEURS_DITES])]
      return ['flemme', 'pasletemps', 'cavabien', 'seancesautee', 'absence', 'promesse', 'ennui', 'ecran', 'insiste'].includes(sujet) ? proposerSeance(sujet, t) : faire(sujet, t)
    }
    return faire(sujet, [dire(CONVERSATION[sujet as keyof typeof CONVERSATION] ?? CONVERSATION.inconnu)])
  }

  const cibler = (x: Cible): Reponse => {
    const fixe = 'fixe' in x, f = x.faits
    const r = faire(x.id, [dire(banqueDe(x)), f ? dire({ gentil: f, muscle: f, mechant: f }) : ''], { humeur: HUMEUR_CIBLE(x, c.ton) })
    return { ...r, suggestions: fixe && x.calme ? (x.suite ?? []) : [...(x.suite ?? []), ...r.suggestions.filter((y) => !x.suite?.includes(y))].slice(0, 4), ...(x.bouton && { boutons: [{ nom: x.bouton[0], vers: x.bouton[1] }] }) }
  }
  /** La réponse ciblée qui convient, s'il y en a une. À quelqu'un qui a mal ou qui va mal, seulement celles qui ne poussent pas. */
  const cibleDe = (brut: Sujet | null): Cible | null => {
    if (brut && FERMES.has(brut)) return CIBLES.find((x) => !x.faible && x.motif.test(t) && (x.id === 'avecourbatures' || x.id === 'pasdecourbature') && brut === 'courbatures') ?? null
    const doux = !!brut && DOUX.has(brut) && brut !== 'doute'
    return CIBLES.find((x) => !x.faible && (!doux || x.calme) && x.motif.test(t)) ?? (brut === null || VAGUES.has(brut) ? CIBLES.find((x) => x.faible && x.motif.test(t)) : null) ?? null
  }

  const j = c.jour
  const chiffresJour = (ajout = 0, p = 0) => ({
    mange: n0(j.mange + ajout), quota: j.quota && n0(j.quota), pquota: j.pquota && n0(j.pquota), pmange: n0(j.p + p),
    reste: j.quota ? n0(Math.max(0, j.quota - j.mange - ajout)) : null, pmanque: j.pquota ? n0(Math.max(0, j.pquota - j.p - p)) : null,
  })
  Object.assign(v, { pmanque: chiffresJour().pmanque })

  const noter = (r: { elements: { id: string; g: number }[]; repas: TypeRepas; hier: boolean }, liste: string, kcal: number, p: number, inconnus: string[]): Reponse => {
    const plus = { liste, ajout: n0(kcal), pajout: n0(p), ...chiffresJour(kcal, p) }
    const sujet = r.hier ? 'repashier' : !j.quota ? 'repassansquota' : j.mange + kcal >= j.quota ? 'repasatteint' : 'repasnote'
    return faire(sujet, [dire(CHIFFRES[sujet], plus), inconnus.length ? dire(CHIFFRES.inconnualiment, { inconnus: lister(inconnus) }) : '', details.verres ? precise('alcool') ?? '' : ''], { faire: { type: 'prises', ...r }, humeur: humeurDe('repasnote', c.ton) })
  }

  /** « J'ai mangé 200 g de riz » : nul si aucun aliment n'est reconnu. */
  const repas = (exige: boolean): Reponse | null => {
    const r = lireRepas(texte, c.maintenant, c.aliment)
    if (!r.items.length) return exige && r.inconnus.length ? faire('inconnualiment', [dire(CHIFFRES.inconnualiment, { inconnus: lister(r.inconnus) })], { boutons: [{ nom: 'Ouvrir Manger', vers: '/manger' }] }) : null
    if (r.aValider) return faire('repascarte', [dire(CHIFFRES.repascarte), r.inconnus.length ? dire(CHIFFRES.carteinconnus, { inconnus: lister(r.inconnus) }) : ''], {
      humeur: 'explique', suggestions: ['Oui, note-le'], carte: { repas: r.repas, hier: r.hier, plats: r.items.map(({ aliment: a, g }) => ({ id: a.id, nom: a.nom, grammes: g, kcal: a.kcal, p: a.p, g: a.g, l: a.l })) },
    })
    const total = (k: 'kcal' | 'p') => r.items.reduce((a, x) => a + (x.aliment[k] * x.g) / 100, 0)
    return noter({ elements: r.items.map((x) => ({ id: x.aliment.id, g: x.g })), repas: r.repas, hier: r.hier }, lister(r.items.map((x) => `${minuscule(x.aliment.nom)} (${n0(x.g)} g)`)), total('kcal'), total('p'), r.inconnus)
  }

  /** Le message parle de deux choses : « j'ai mal dormi et j'ai la flemme ». On répond aux deux, sans pousser quelqu'un qui a mal ou n'a pas dormi. */
  const avecSuite = (r: Reponse): Reponse => {
    if (!BAVARD(r.sujet)) return r
    const autre = texte.split(/[,.;!\n]| (?:et|mais|parce que|car|donc|en plus|du coup) /i).map((x) => sujetDe(x)).find((x) => x && x !== r.sujet && BAVARD(x) && !GRAVES.has(x))
    if (!autre || ((DOUX.has(r.sujet) || details.peudormi || /(mal|pas|peu|rien) dormi/.test(t)) && EXCUSE.has(autre)) || (EXCUSE.has(r.sujet) && EXCUSE.has(autre))) return r
    const q = parler(autre)
    return q.propose && !r.propose ? { ...q, textes: [r.textes[0]!, q.textes[0]!] } : { ...r, textes: r.propose ? [q.textes[0]!, r.textes[0]!] : [...r.textes, q.textes[0]!] }
  }

  const brut = sujetDe(texte)
  if (brut && GRAVES.has(brut)) return parler(brut)
  if (brut === 'dopage' || brut === 'maigrirvite') return parler(brut)

  const sure = CIBLES.find((x) => x.avant && x.motif.test(t))
  if (sure) return cibler(sure)
  // « Combien font 12 x 8 ? »
  const op = /^(?:combien (?:font|fait)|(?:ça|ca) fait combien|calcule)? ?:? ?(\d+(?:[.,]\d+)?) ?(\+|-|−|\/|÷|×|\*|x|plus|moins|fois|divisé par|divise par) ?(\d+(?:[.,]\d+)?)[ =?]*$/i.exec(texte.trim())
  if (op && (/^(combien|ça|ca|calcule)|=/i.test(texte.trim()) || (/[+\-−÷*/]|plus|moins|divis/i.test(op[2]!) && !/16 ?\/ ?8/.test(op[0])))) {
    const a = Number(op[1]!.replace(',', '.')), b = Number(op[3]!.replace(',', '.')), s1 = op[2]!.toLowerCase()
    const x = /\+|plus/.test(s1) ? a + b : /-|−|moins/.test(s1) ? a - b : /\/|÷|divis/.test(s1) ? a / b : a * b
    if (Number.isFinite(x)) return faire('calcul', [dire(CHIFFRES.calcul, { resultat: nombreFr(Math.round(x * 100) / 100, 2) })])
  }

  // Un repas raconté passe avant le reste, sauf si la phrase est une question ou une plainte.
  const mange = A_MANGE.test(t) && !/\b(rien|pas|trop|n importe|comme|combien|faim)\b/.test(t) && !texte.includes('?')
  if (mange) {
    const r = repas(/\b(mang|bu|bouff|avale|devor|grignot|note|ajoute)/.test(t) && !['poids', 'alcool', 'craquage'].includes(brut ?? ''))
    if (r) return r
  } else if (!brut && !texte.includes('?')) {
    const l = lireRepas(texte, c.maintenant, c.aliment)
    if (l.items.length && !l.inconnus.length) return repas(false)!
  } else if (( /^\d/.test(t)) && !texte.includes('?') && /\d/.test(t) && !/\b(kg|kilos?|rep\w*|series?|cm|x)\b/.test(t)) {
    const r = repas(false)
    if (r) return r
  }

  if (brut === 'oui' && s.propose) {
    if (s.propose.type === 'lancer') return faire('ouiseance', [dire(CONVERSATION.ouiseance)], { boutons: lancer ? [lancer] : [], suggestions: [] })
    if (s.propose.type === 'prises') {
      const a = s.propose.elements.map((e) => ({ x: c.aliment(`#${e.id}`, true), g: e.g })).filter((e) => e.x)
      const total = (k: 'kcal' | 'p') => a.reduce((y, e) => y + (e.x![k] * e.g) / 100, 0)
      return noter({ elements: s.propose.elements, repas: s.propose.repas, hier: false }, lister(a.map((e) => `${minuscule(e.x!.nom)} (${n0(e.g)} g)`)), total('kcal'), total('p'), [])
    }
  }
  if (brut === 'non' && s.propose?.type === 'lancer') return faire('nonseance', [dire(CONVERSATION.nonseance)])

  // Une excuse de plus, un prétexte précis, ou une insulte de trop.
  const enExcuse = !!s.sujet && EXCUSE.has(s.sujet)
  if (brut && !BAVARD(brut) && brut === 'non' && enExcuse) return proposerSeance('insiste', [dire(HUMEURS_DITES.insiste)])
  if (brut === 'flemme' || brut === 'pasletemps' || brut === 'seancesautee' || (enExcuse && (brut === null || PRETEXTE.has(brut) || EXCUSE.has(brut)))) {
    const x = EXCUSES.find(([m]) => m.test(t))
    if (x && !details.dispo) {
      const l = possibles(x[1], c.ton, c.perso, v).map(majuscule).filter((y) => !s.dites.has(y))
      if (l.length) return proposerSeance('excuse', [l[Math.floor(hasard(g++) * l.length)]!])
    }
    if (enExcuse && brut && EXCUSE.has(brut) && !Object.keys(details).length) return proposerSeance('insiste', [dire(HUMEURS_DITES.insiste)])
  }
  // Déjà en mode méchant, « insulte-moi » veut dire « envoie la suite ».
  if (brut === 'tonmechant' && c.ton === 'mechant' && !/\bmode\b/.test(t)) return cibler(CIBLE_PAR_ID.get('clash')!)
  // Deuxième pique de suite : une réponse visée si le message en a une nouvelle, sinon on monte d'un cran.
  if (brut === 'insulte' && s.sujet && PIQUES.has(s.sujet)) {
    const x = cibleDe(brut)
    return x && x.id !== s.sujet ? cibler(x) : faire('insulte2', [dire(CONVERSATION.insulte2)])
  }
  // « Pourquoi ? » après un conseil : un autre fait sur le même sujet, s'il en reste.
  if (brut === 'pourquoi' && t.length < 14 && s.sujet && (s.sujet in CONSEILS_DITS || CIBLE_PAR_ID.has(s.sujet))) {
    const f = faitNeuf(s.sujet)
    if (f) return faire(s.sujet, [f])
  }
  // « Où je change mon mot de passe ? » : le bon écran.
  if (DEMANDE_AIDE.test(t) && !brut?.startsWith('ton') && brut !== 'tenue') {
    const x = AIDES.find(([m]) => m.test(t))
    if (x) return faire('aideappli', [typographie(x[1])], { humeur: 'explique', boutons: [{ nom: x[2], vers: x[3] }] })
  }
  const redite = brut === 'encore' && s.sujet ? CIBLE_PAR_ID.get(s.sujet) : null
  const cible = redite && !redite.calme ? redite : brut === 'encore' ? null : cibleDe(brut)
  if (cible) return cibler(cible)
  // Rien de clair, mais le nom d'un exercice ou d'un aliment : autant dire ce qu'on en sait.
  if (brut === null || brut === 'question') {
    const mots = t.replace(/\?/g, '').split(' ').filter((x) => x.length > 3)
    if (mots.length && mots.length <= 4) {
      const e = c.exercice(texte), nom = e ? plat(e.nom).split(' ') : []
      if (e?.consignes.length && mots.every((m) => nom.some((w) => w.startsWith(m.replace(/s$/, ''))))) return chercher(`comment faire ${texte}`, c, s, graine)
      const l = lireRepas(texte, c.maintenant, c.aliment)
      if (l.items.length === 1 && !l.inconnus.length) return chercher(`combien de calories dans ${texte}`, c, s, graine)
    }
    // « Le skyr, c'est bien ? » : ses vrais chiffres. Riche en protéines : 20 % de l'énergie au moins (règlement CE 1924/2006).
    if (/\b(biens?|bon|bonne|bons|mauvais\w*|sain\w*|utile|interdit|peux|droit|grossir|aime|adore|bois)\b/.test(t)) {
      const net = t.replace(/\?/g, ' ').replace(/\b(est ce que|est ce qu|c est|ce soir|ce midi|je|j|on|peux|peut|ai|le droit|droit|manger|boire|bois|mange|aime|adore|bien|bon|bonne|bons|mauvais\w*|sain\w*|utile|interdit|font|fait|fais|faire|grossir|pour|la|sante|muscu|trop|tres|vraiment|pas|ca|est|sont|si)\b/g, ' ').replace(/\s+/g, ' ').trim()
      const a = net && net.length < 30 ? lireRepas(net, c.maintenant, c.aliment) : null, x = a?.items[0]
      if (x && a.items.length === 1 && !a.inconnus.length) {
        const r = x.g / 100, riche = x.aliment.kcal > 0 && (x.aliment.p * 4) / x.aliment.kcal >= 0.2
        return faire('avisaliment', [dire(CHIFFRES.avisaliment, { aliment: x.aliment.nom, alimentmin: minuscule(x.aliment.nom), g: x.g, kcal: n0(x.aliment.kcal * r), p: nombreFr(x.aliment.p * r, 1), jugement: riche ? 'C’est riche en protéines.' : x.aliment.p * r >= 20 ? 'Avec ça, ton repas est déjà complet en protéines.' : 'Ajoute une source de protéines à côté.' })])
      }
    }
    v.mot = brut === null ? texte.replace(/(^|[^\p{L}])(?:[cdjlmnst]|qu)['’]/giu, '$1').split(/[^\p{L}-]+/u).filter((x) => x.length > 3 && x.length < 20 && !BANALS.has(deplier(x))).sort((a, b) => b.length - a.length)[0] : null
  }

  const REDITES = new Set(['blague', 'defi', 'quiz', 'idee', 'motive', 'exosmuscle', 'jeudemande'])
  const sujet: Sujet | 'blague' | null = brut === 'encore' ? ((s.sujet && (REDITES.has(s.sujet) || faitNeuf(s.sujet)) ? s.sujet : 'blague') as Sujet) : brut

  switch (sujet) {
    case null: return faire('inconnu', [precise('inconnu') ?? dire(CONVERSATION.inconnu)])
    case 'annuler': return c.annulable ? faire('annule', [dire(CHIFFRES.annule)], { faire: { type: 'annuler' }, suggestions: meler(DEFAUT, 4) }) : faire('rienannuler', [dire(CHIFFRES.rienannuler)])
    case 'poids': {
      const p = poidsDit(texte)
      return p === null ? parler('inconnu') : faire('poidsnote', [dire(CHIFFRES.poidsnote, { poids: nombreFr(p, 1) })], { faire: { type: 'poids', valeur: p } })
    }
    case 'mesure': {
      const m = MESURES_DITES.find((x) => x[2].test(t)), val = Number(/(\d{2,3}(?:\.\d+)?)(?!.*\d)/.exec(t)?.[1])
      return m && val ? faire('mesurenote', [dire(CHIFFRES.mesurenote, { mesure: m[1], valeur: nombreFr(val, 1) })], { faire: { type: 'mesure', mesure: m[0], valeur: val } }) : parler('inconnu')
    }
    case 'poidsevolution': {
      const p = c.poids
      if (!p) return faire(sujet, [dire(CHIFFRES.pasdepoids)])
      const poids = nombreFr(p.valeur, 1)
      if (p.avant === null) return faire(sujet, [dire(CHIFFRES.poidsseul, { poids })])
      const e = p.valeur - p.avant
      return faire(sujet, [dire(CHIFFRES.poidsevolution, { poids, poidsavant: nombreFr(p.avant, 1), depuispoids: p.depuis, ecart: `${e > 0 ? '+' : e < 0 ? '−' : ''}${nombreFr(Math.abs(e), 1)}` })], { boutons: [{ nom: 'Voir la courbe', vers: '/profil/mesures' }] })
    }
    case 'calculrm': {
      const x = serieDite(texte)
      if (!x) return faire('quelexo', [dire(CHIFFRES.quelexo)])
      const rm = e1rmAffichable(x.charge, x.reps)
      const plus = { charge: nombreFr(x.charge, 1), reps: x.reps }
      return rm === null ? faire(sujet, [dire(CHIFFRES.rmtrop, plus)]) : faire(sujet, [dire(CHIFFRES.calculrm, { ...plus, rm: n0(rm), pour5: n0(chargePour(rm, 5)), pour8: n0(chargePour(rm, 8)), pour10: n0(chargePour(rm, 10)) })])
    }
    case 'rm': case 'chargeconseil': {
      const e = c.exercice(texte)
      if (!e) return faire('quelexo', [dire(CHIFFRES.quelexo)], { suggestions: ['60 kg x 8', 'Mes records', 'Combien de répétitions ?'] })
      if (!e.lourde) return faire(sujet, [dire(CHIFFRES.exojamais, { exo: nommer(e.nom) })], { boutons: [{ nom: 'Voir l’exercice', vers: `/exercices/${e.id}` }] })
      const plus = { exo: nommer(e.nom), lourde: e.lourde, rm: e.rm && n0(e.rm), pour8: e.rm && n0(chargePour(e.rm, 8)), pour10: e.rm && n0(chargePour(e.rm, 10)) }
      return faire(sujet, [dire(e.rm ? (sujet === 'rm' ? CHIFFRES.rm : CHIFFRES.chargeexo) : CHIFFRES.lourdexo, plus)], { boutons: [{ nom: 'Voir l’exercice', vers: `/exercices/${e.id}` }] })
    }
    case 'valeuraliment': {
      const net = (/\bdans\b(.*)/.exec(t)?.[1] ?? t.replace(/^.*?\b(?:calories?|kcal|prot(?:eine)?s?|glucides?|lipides?|macros?)\b ?(?:pour|dans|d|du|des|de la|de l|de|contient)?/, ' ')).replace(/\?/g, ' ')
      const a = lireRepas(net, c.maintenant, c.aliment).items[0]
      if (!a) return faire('inconnualiment', [dire(CHIFFRES.inconnualiment, { inconnus: net.trim() || 'cet aliment' })], { boutons: [{ nom: 'Chercher dans Manger', vers: '/manger' }] })
      const q = (k: 'kcal' | 'p' | 'g' | 'l') => (k === 'kcal' ? n0 : (x: number) => nombreFr(x, 1))((a.aliment[k] * a.g) / 100)
      return faire(sujet, [dire(CHIFFRES.valeur, { aliment: a.aliment.nom, g: a.g, kcal: q('kcal'), p: q('p'), gl: q('g'), l: q('l') })])
    }
    case 'quota': case 'proteinescombien': {
      if (!j.quota || !j.pquota) return faire(sujet, [dire(CHIFFRES.pasdequota)], { boutons: [{ nom: 'Remplir mon profil', vers: '/profil' }] })
      if (sujet === 'quota') return faire(sujet, [dire(j.mange >= j.quota ? CHIFFRES.quotaatteint : CHIFFRES.quota, chiffresJour())])
      return faire(sujet, [dire(j.p >= j.pquota ? CHIFFRES.proteinesok : CHIFFRES.proteinescombien, chiffresJour())])
    }
    case 'idee': {
      const voulu: TypeRepas | null = /petit ?dej|matin/.test(t) ? 'petit-dejeuner' : /\bmidi|dejeuner/.test(t) ? 'dejeuner' : /gouter|collation|encas|creux/.test(t) ? 'collation' : /\bsoir|diner/.test(t) ? 'diner' : null
      const i = c.idee(graine, voulu)
      if (!i) return parler('question')
      const action: Action = { type: 'prises', repas: i.repas, hier: false, elements: i.elements }
      return faire(sujet, [dire(CHIFFRES.idee, { repas: i.nom, kcalrepas: n0(i.kcal), prepas: n0(i.p) })], { propose: action, boutons: [{ nom: 'Voir les recettes', vers: '/manger/idees' }] })
    }
    case 'lancer': return c.encours ? faire(sujet, [dire(CHIFFRES.encours)], { boutons: [lancer!], suggestions: [] }) : lancer ? faire('ouiseance', [dire(CONVERSATION.ouiseance)], { boutons: [lancer], suggestions: [] }) : faire(sujet, [dire(CHIFFRES.aucuneroutine)], { boutons: [{ nom: 'Choisir un programme', vers: '/modeles' }] })
    case 'prochaine': return c.encours ? faire(sujet, [dire(CHIFFRES.encours)], { boutons: [lancer!], suggestions: [] }) : c.prochaine ? { ...proposerSeance(sujet, [dire(CHIFFRES.prochaine)]), boutons: [lancer!] } : faire(sujet, [dire(CHIFFRES.aucuneroutine)], { boutons: [{ nom: 'Choisir un programme', vers: '/modeles' }] })
    case 'seancefinie': return c.depuis === 0 ? faire(sujet, [dire(CHIFFRES.seancefinie)]) : faire('seancepasvue', [dire(CHIFFRES.seancepasvue)])
    case 'negliges': return c.negliges === null ? faire(sujet, [dire(CHIFFRES.aucuneseance)]) : c.negliges.length ? faire(sujet, [dire(CHIFFRES.negliges, { muscles: lister(c.negliges.slice(0, 3).map((x) => `${minuscule(x.nom)} (${x.jours === null ? 'jamais' : `${x.jours} jours`})`)) })], { boutons: [{ nom: 'Voir mes progrès', vers: '/progres' }] }) : faire(sujet, [dire(CHIFFRES.negligesok)])
    case 'repasjour': return c.plats.length ? faire(sujet, [dire(CHIFFRES.repasjour, { plats: lister(c.plats.map(minuscule)), ...chiffresJour() })], { boutons: [{ nom: 'Ouvrir Manger', vers: '/manger' }] }) : faire(sujet, [dire(CHIFFRES.repasjourvide)], { boutons: [{ nom: 'Ouvrir Manger', vers: '/manger' }] })
    case 'derniere': return c.depuis === null ? faire(sujet, [dire(CHIFFRES.aucuneseance)]) : faire(sujet, [dire(CHIFFRES.derniere)], { boutons: [{ nom: 'Voir mes séances', vers: '/progres' }] })
    case 'semaine': return c.total ? faire(sujet, [dire(CHIFFRES.semaine)], { boutons: [{ nom: 'Voir mes progrès', vers: '/progres' }] }) : faire(sujet, [dire(CHIFFRES.aucuneseance)])
    case 'records': return c.records ? faire(sujet, [dire(CHIFFRES.records)], { boutons: [{ nom: 'Tous mes records', icone: 'record', vers: '/records' }] }) : faire(sujet, [dire(CHIFFRES.aucunrecord)])
    case 'programme': return faire(sujet, [dire(CHIFFRES.programme)], { boutons: [{ nom: 'Voir les programmes', vers: '/modeles' }, { nom: 'Voir le Coach', vers: '/coach' }] })
    case 'chargedite': {
      const charge = /\d{2,3}/.exec(t)![0], e = c.exercice(texte), avant = Number(/[\d,.]+/.exec(e?.lourde ?? '')?.[0].replace(',', '.'))
      if (e?.lourde && avant) {
        const mieux = Number(charge) > avant
        return faire(mieux ? 'chargemieux' : 'chargemoins', [dire(mieux ? CHIFFRES.chargemieux : CHIFFRES.chargemoins, { charge, exo: nommer(e.nom), lourde: e.lourde })], { boutons: [{ nom: 'Voir l’exercice', vers: `/exercices/${e.id}` }] })
      }
      return faire(sujet, [dire(CHIFFRES.chargedite, { charge })], { suggestions: [`${charge} kg x 1`, `${charge} kg x 5`, `${charge} kg x 8`] })
    }
    case 'definition': { const x = GLOSSAIRE.find((z) => z[0].test(t)); return x ? faire(sujet, [typographie(x[1])]) : parler('question') }
    case 'recordbattu': return faire(sujet, [dire(CHIFFRES.recordbattu)])
    case 'technique': {
      const e = c.exercice(texte)
      if (!e || !e.consignes.length) return faire('quelexo', [dire(CHIFFRES.quelexo)], { boutons: [{ nom: 'Toutes les machines', vers: '/machines' }] })
      return faire(sujet, [dire(CHIFFRES.technique, { exo: nommer(e.nom), consignes: e.consignes.slice(0, 3).join(' ') }), e.erreurs[0] ? dire(CHIFFRES.erreur, { erreur: e.erreurs[0] }) : ''], { boutons: [{ nom: 'Voir la fiche', vers: `/exercices/${e.id}` }] })
    }
    case 'exosmuscle': {
      const x = GROUPES.find((z) => z[2].test(t)) ?? GROUPES.find((z) => z[0] === 'pectoraux')!
      const l = meler(c.exosPour(x[0]).map((e) => e.nom), 3)
      return faire(sujet, [dire(CHIFFRES.exosmuscle, { muscle: x[1], exos: lister(l.map(nommer), 'ou') })], { boutons: [{ nom: 'Voir les machines', vers: `/machines?m=${x[0]}` }] })
    }
    case 'remplacer': {
      const e = c.exercice(texte)
      const l = e ? c.remplacants(e.id) : []
      return l.length ? faire(sujet, [dire(CHIFFRES.remplacer, { exos: lister(l.slice(0, 3).map((x) => nommer(x.nom)), 'ou') })], { boutons: [{ nom: `Voir ${l[0]!.nom}`, vers: `/exercices/${l[0]!.id}` }] }) : faire(sujet, [dire(CHIFFRES.remplacerquoi)])
    }
    case 'tongentil': case 'tonmuscle': case 'tonmechant': {
      const ton = sujet.slice(3) as Ton
      return faire('tonchange', [majuscule(tirer(CHIFFRES.tonchange, ton, c.perso, v, g++, s.dites))], { faire: { type: 'ton', ton }, humeur: ton === 'gentil' ? 'coucou' : ton === 'muscle' ? 'fort' : 'mechant' })
    }
    case 'persorato': case 'persolivio': {
      const perso = sujet.slice(5) as Perso
      return faire('persochange', [majuscule(tirer(CHIFFRES.persochange, c.ton, perso, v, g++, s.dites))], { faire: { type: 'perso', perso }, humeur: 'coucou' })
    }
    case 'tenue': return faire(sujet, [dire(CHIFFRES.tenue)], { boutons: [{ nom: 'Ouvrir la garde-robe', icone: 'cintre', vers: '/mascotte/tenue' }] })
    case 'blague': return faire('blague', [dire(JEUX.avantblague), dire(JEUX.blague)])
    case 'defi': return faire('defi', [dire(JEUX.avantdefi), dire(JEUX.defi)])
    case 'quiz': return faire('quiz', [dire(JEUX.avantquiz), dire(JEUX.quiz)])
    case 'motive': return faire('motive', [dire(MOTIVE)])
    case 'piece': return faire('piece', [dire(JEUX.piece, { face: hasard(graine) < 0.5 ? 'pile' : 'face' })])
    case 'jeu': {
      const coup = /pierre/.test(t) && !/feuille/.test(t) ? 0 : /feuille/.test(t) && !/pierre/.test(t) ? 1 : /ciseaux/.test(t) && !/pierre/.test(t) ? 2 : -1
      if (coup < 0) return faire('jeudemande', [dire(JEUX.jeudemande)])
      const moi = Math.floor(hasard(graine * 7 + 13) * 3)
      const issue = moi === coup ? 'egalite' : (coup - moi + 3) % 3 === 1 ? 'gagne' : 'perd'
      return faire(issue, [dire(JEUX[issue], { coup: COUPS[moi] })])
    }
    default: return avecSuite(parler(sujet))
  }
}

/** Premier message d'une conversation, à partir de ce que la mascotte dit déjà sur l'accueil. */
export const ouvrir = (texte: string, humeur: Humeur, graine: number): Reponse => ({ sujet: 'ouverture', textes: [typographie(texte)], humeur, suggestions: DEFAUT.map((x, i) => [hasard(graine + i * 17), x] as const).sort((a, b) => a[0] - b[0]).slice(0, 4).map((x) => x[1]) })
export const SUGGESTIONS_TOUTES = [...new Set([...DEFAUT, ...Object.values(SUGGESTIONS).flat()])] as string[]
