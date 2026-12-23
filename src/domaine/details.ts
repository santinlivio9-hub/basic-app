import { plat } from './comprendre.ts'

/** Ce que la personne a vraiment écrit, prêt à être redit : « ton genou », « 4 h », « lundi », « le McDo ». Absent si rien n'est dit. */
export interface Details {
  /** Partie du corps citée, avec son déterminant. */
  zone?: string
  /** Heures de sommeil, selon qu'elles suffisent ou non (repère : 7 h). */
  peudormi?: string
  biendormi?: string
  /** Temps sans séance : « 2 semaines ». */
  ecart?: string
  /** Report : « demain », « lundi ». */
  quand?: string
  /** Aliment plaisir : « le McDo ». */
  plaisir?: string
  verres?: string
  /** Effort hors carnet : « 30 pompes », « 5 km ». */
  effort?: string
  /** Temps disponible : « 20 min ». */
  dispo?: string
  /** Matière d'un examen : « les maths », « l'anglais ». */
  matiere?: string
  /** Personne citée : « ton pote », « ta sœur ». */
  qui?: string
}

const ZONES: [RegExp, string][] = [
  [/\bepaules\b/, 'tes épaules'], [/\bepaule\b/, 'ton épaule'], [/\bgenoux\b/, 'tes genoux'], [/\bgenou\b/, 'ton genou'], [/\bpoignets\b/, 'tes poignets'], [/\bpoignet\b/, 'ton poignet'], [/\bcoudes\b/, 'tes coudes'], [/\bcoude\b/, 'ton coude'],
  [/\bchevilles\b/, 'tes chevilles'], [/\bcheville\b/, 'ta cheville'], [/\b(nuque|cou)\b/, 'ta nuque'], [/\b(lombaires?|bas du dos)\b/, 'ton bas du dos'], [/\bdos\b/, 'ton dos'], [/\bhanches\b/, 'tes hanches'], [/\bhanche\b/, 'ta hanche'], [/\bavant bras\b/, 'ton avant-bras'], [/\bbras\b/, 'ton bras'],
  [/\bcuisses\b/, 'tes cuisses'], [/\bcuisse\b/, 'ta cuisse'], [/\bischios?\b/, 'tes ischios'], [/\badducteurs?\b/, 'tes adducteurs'], [/\bmollets\b/, 'tes mollets'], [/\bmollet\b/, 'ton mollet'], [/\bjambes\b/, 'tes jambes'], [/\bjambe\b/, 'ta jambe'], [/\b(pecs?|pectoraux)\b/, 'tes pecs'], [/\bbiceps\b/, 'ton biceps'], [/\btriceps\b/, 'ton triceps'], [/\btrapezes?\b/, 'tes trapèzes'], [/\bcotes\b/, 'tes côtes'], [/\bpieds\b/, 'tes pieds'], [/\bpied\b/, 'ton pied'], [/\bdoigts\b/, 'tes doigts'], [/\bdoigt\b/, 'ton doigt'], [/\bmain\b/, 'ta main'],
]
const PLAISIRS: [RegExp, string][] = [
  [/mac ?do|mcdo|mc donald/, 'le McDo'], [/\bkfc\b/, 'le KFC'], [/burger king/, 'le Burger King'], [/kebab/, 'le kebab'], [/tacos?\b/, 'le tacos'], [/pizzas?\b/, 'la pizza'], [/burgers?\b/, 'le burger'], [/raclette/, 'la raclette'], [/frites?\b/, 'les frites'], [/chips/, 'les chips'], [/nutella/, 'le Nutella'], [/chocolat/, 'le chocolat'],
  [/bonbons?/, 'les bonbons'], [/gateaux?/, 'le gâteau'], [/glaces?\b/, 'la glace'], [/croissants?/, 'les croissants'], [/biscuits?|cookies?/, 'les biscuits'], [/crepes?/, 'les crêpes'], [/\bsodas?\b|\bcoca\b/, 'le soda'], [/buche/, 'la bûche'], [/fast ?food/, 'le fast-food'],
]
const MATIERES: [RegExp, string][] = [
  [/\bmaths?\b|mathematiques/, 'les maths'], [/\bphysique\b(?=.{0,20}(exam|partiel|\bds\b|controle|cours|chimie))|(exam\w*|partiel|ds|controle|cours|interro|oral|revis\w*|bosser) (de |d |en |la |ma )?(physique|chimie)/, 'la physique'], [/\banglais\b/, "l'anglais"], [/\bespagnol\b/, "l'espagnol"], [/\ballemand\b/, "l'allemand"], [/\bphilo\w*/, 'la philo'], [/\bfrancais\b/, 'le français'], [/\bhistoire (geo|de france)\b|\bgeo\b|(exam\w*|partiel|ds|controle|cours|interro|oral|revis\w*) (d |de |en |l )?histoire/, "l'histoire"],
  [/\bmeca\w*(?! ?ton)/, 'la méca'], [/\brdm\b/, 'la RDM'], [/\bautomatismes?\b|\bautomatique\b/, "l'automatisme"], [/\belec\w*/, "l'élec"], [/\bcotation\b/, 'la cotation'], [/\bmateriaux\b/, 'les matériaux'], [/\binfo\b|informatique/, "l'informatique"], [/\bdroit\b(?=.{0,20}(exam|partiel|\bds\b|cours))|(exam\w*|partiel|cours|ds) (de |en )?droit/, 'le droit'], [/\beco(nomie)?\b/, "l'éco"], [/\bbiologie\b|\bsvt\b/, 'la biologie'], [/\bstat(istique)?s? (a l |de |exam)|(exam\w*|partiel|ds|cours) (de |en )?stat\w*/, 'les stats'],
]
/** Nom sans accent, et comment l'écrire. Le possessif suit celui de la personne : « ma prof » devient « ta prof ». */
const PROCHES: Record<string, string> = { pote: 'pote', copain: 'copain', copine: 'copine', ami: 'ami', amie: 'amie', frere: 'frère', soeur: 'sœur', pere: 'père', mere: 'mère', cousin: 'cousin', cousine: 'cousine', collegue: 'collègue', coloc: 'coloc', voisin: 'voisin', voisine: 'voisine', prof: 'prof', chef: 'chef', cheffe: 'cheffe', patron: 'patron', patronne: 'patronne' }
const NOMBRES: Record<string, number> = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, quinze: 15, vingt: 20, trente: 30 }
const N = `\\d+(?:\\.\\d+)?|${Object.keys(NOMBRES).join('|')}`
const nombre = (t: string) => NOMBRES[t] ?? Number(t)
const pluriel = (n: number, mot: string) => (n >= 2 && !/[sx]$/.test(mot) ? `${mot}s` : mot)
const ecrire = (n: number) => String(n).replace('.', ',')
const JOURS = 'demain|apres demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|ce week ?end|la semaine prochaine|le mois prochain|en janvier|plus tard|ce soir'
const QUAND: Record<string, string> = { 'apres demain': 'après-demain', 'ce weekend': 'ce week-end', 'ce week end': 'ce week-end' }
const EFFORTS = 'pompes?|tractions?|abdos?|crunchs?|squats?|fentes?|dips|burpees?|km|kilometres?|min|minutes?|heures?|h|longueurs?|pas'
const UNITES: Record<string, string> = { kilometre: 'km', kilometres: 'km', minute: 'min', minutes: 'min', heure: 'h', heures: 'h' }

export function detailsDe(texte: string): Details {
  const t = plat(texte), r: Details = {}
  const zone = ZONES.find(([m]) => m.test(t))
  if (zone) r.zone = zone[1]
  const plaisir = PLAISIRS.find(([m]) => m.test(t))
  if (plaisir) r.plaisir = plaisir[1]

  const matiere = MATIERES.find(([m]) => m.test(t))
  if (matiere) r.matiere = matiere[1]
  const qui = new RegExp(`\\b(mon|ma) (?:meilleure? |petite? |grande? )?(${Object.keys(PROCHES).join('|')})\\b`).exec(t)
  if (qui) r.qui = `${qui[1] === 'ma' ? 'ta' : 'ton'} ${PROCHES[qui[2]!]!}`

  const nuit = new RegExp(`(?:dormi|dors|dort|nuit de|sommeil)[^\\d]{0,18}?\\b(${N}) ?(?:h\\b|heures?)|\\b(${N}) ?(?:h|heures?) (?:de |d )?(?:sommeil|dodo|nuit)`).exec(t)
  const h = nuit ? nombre((nuit[1] ?? nuit[2])!) : null
  if (h !== null && h > 0 && h <= 16) r[h < 7 ? 'peudormi' : 'biendormi'] = `${ecrire(h)} h`

  const e = new RegExp(`(?:ca fait|depuis|fait) (?:au moins |plus de |bien |deja )?(${N}) (jours?|semaines?|mois|ans?)\\b`).exec(t)
  if (e) r.ecart = `${ecrire(nombre(e[1]!))} ${pluriel(nombre(e[1]!), e[2]!.replace(/(?<!moi)s$/, ''))}`

  const q = new RegExp(`\\b(${JOURS})\\b`).exec(t)
  if (q) r.quand = QUAND[q[1]!] ?? q[1]!

  const v = new RegExp(`\\b(${N}) (?:grosses? |petites? )?(bieres?|verres?(?= de (?:vin|rhum|whisky|vodka|champagne|ricard|pastis)| hier|$)|pintes?|shots?|cocktails?|whiskys?|vodkas?)\\b`).exec(t)
  if (v) r.verres = `${nombre(v[1]!)} ${pluriel(nombre(v[1]!), v[2]!.replace(/s$/, '').replace('biere', 'bière'))}`

  const f = new RegExp(`(?:fait|couru|marche|nage|roule|pedale|enchaine|tenu) (?:deja |environ |mes |juste )?(${N}) ?(${EFFORTS})\\b`).exec(t)
  if (f) { const n = nombre(f[1]!), u = UNITES[f[2]!] ?? f[2]!; r.effort = `${ecrire(n)} ${u.length < 4 ? u : pluriel(n, u.replace(/s$/, ''))}` }

  const d = new RegExp(`(?:j ai|que|dispo|reste|juste|seulement) (?:que |juste |seulement )?(${N}) ?(?:min|minutes?)\\b`).exec(t)
  if (d && !r.effort) r.dispo = `${ecrire(nombre(d[1]!))} min`
  return r
}
