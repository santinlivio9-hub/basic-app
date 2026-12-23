import { repasDeLHeure, type TypeRepas } from './nutrition.ts'
import { plat } from './comprendre.ts'

/** Mots courants vers le nom exact du catalogue : « du riz » veut dire du riz cuit, pas du riz au lait. */
export const RACCOURCIS: Record<string, string> = {
  poulet: 'Blanc de poulet cuit', 'blanc de poulet': 'Blanc de poulet cuit', 'filet de poulet': 'Blanc de poulet cuit', 'cuisse de poulet': 'Cuisse de poulet cuite avec peau', dinde: 'Dinde cuite', steak: 'Steak haché 10 % cuit', 'steak hache': 'Steak haché 10 % cuit', viande: 'Steak haché 10 % cuit', boeuf: 'Rumsteck grillé', jambon: 'Jambon blanc', thon: 'Thon au naturel, égoutté', saumon: 'Saumon cuit vapeur', poisson: 'Cabillaud cuit vapeur', crevettes: 'Crevettes cuites', nuggets: 'Nuggets de poulet', merguez: 'Merguez cuite', saucisse: 'Chipolata cuite', saucisson: 'Saucisson sec', lardons: 'Lardons cuits', porc: 'Rôti de porc cuit',
  oeuf: 'Œuf dur', oeufs: 'Œuf dur', 'oeufs brouilles': 'Œufs brouillés', 'oeuf au plat': 'Œuf au plat sans matière grasse', omelette: 'Omelette', 'blanc d oeuf': 'Blanc d’œuf cru',
  riz: 'Riz blanc cuit', 'riz complet': 'Riz complet cuit', 'riz basmati': 'Riz basmati cuit', pates: 'Pâtes cuites', spaghetti: 'Pâtes cuites', 'pates completes': 'Pâtes complètes cuites', semoule: 'Semoule cuite', quinoa: 'Quinoa cuit', boulgour: 'Boulgour cuit', 'pommes de terre': 'Pomme de terre cuite à l’eau', patates: 'Pomme de terre cuite à l’eau', puree: 'Purée au lait et au beurre', frites: 'Frites', 'patate douce': 'Patate douce cuite', gnocchis: 'Gnocchis cuits', nouilles: 'Nouilles asiatiques cuites', avoine: 'Flocons d’avoine', porridge: 'Flocons d’avoine', cereales: 'Corn flakes', muesli: 'Muesli croustillant au chocolat', pain: 'Baguette', baguette: 'Baguette', 'pain complet': 'Pain complet', 'pain de mie': 'Pain de mie', tartine: 'Baguette', tartines: 'Baguette', wrap: 'Tortilla de blé', tortilla: 'Tortilla de blé', galette: 'Galette de riz complet', 'galettes de riz': 'Galette de riz complet', crepe: 'Crêpe nature', crepes: 'Crêpe nature', brioche: 'Brioche', croissant: 'Croissant', 'pain au chocolat': 'Pain au chocolat', chocolatine: 'Pain au chocolat',
  lentilles: 'Lentilles vertes cuites', 'pois chiches': 'Pois chiches cuits', 'haricots rouges': 'Haricots rouges en boîte, égouttés', tofu: 'Tofu nature', falafels: 'Falafel', 'petits pois': 'Petits pois cuits',
  brocoli: 'Brocoli cuit vapeur', brocolis: 'Brocoli cuit vapeur', haricots: 'Haricots verts cuits', 'haricots verts': 'Haricots verts cuits', courgettes: 'Courgette cuite', carottes: 'Carottes cuites', epinards: 'Épinards cuits', salade: 'Salade verte sans sauce', tomate: 'Tomate', tomates: 'Tomate', soupe: 'Soupe de légumes', legumes: 'Haricots verts cuits', champignons: 'Champignons crus', poivron: 'Poivron rouge cru',
  lait: 'Lait demi-écrémé', yaourt: 'Yaourt nature', 'yaourt grec': 'Yaourt à la grecque', 'fromage blanc': 'Fromage blanc 3 %', skyr: 'Skyr nature', fromage: 'Emmental', gruyere: 'Emmental', comte: 'Comté', mozza: 'Mozzarella', chevre: 'Chèvre frais', creme: 'Crème',
  whey: 'Whey en poudre', shaker: 'Whey en poudre', shake: 'Whey en poudre', proteine: 'Whey en poudre', proteines: 'Whey en poudre',
  banane: 'Banane', pomme: 'Pomme', orange: 'Orange', fraises: 'Fraises', raisin: 'Raisin blanc', compote: 'Compote', dattes: 'Datte sèche', avocat: 'Avocat', amandes: 'Amandes', noix: 'Noix', cacahuetes: 'Cacahuètes grillées', 'beurre de cacahuete': 'Beurre de cacahuète', 'beurre de cacahuetes': 'Beurre de cacahuète',
  huile: 'Huile d’olive', beurre: 'Beurre', mayo: 'Sauce burger', ketchup: 'Ketchup', miel: 'Miel', confiture: 'Confiture de fraises', nutella: 'Pâte à tartiner', chocolat: 'Chocolat au lait', 'chocolat noir': 'Chocolat noir 70 %', biscuits: 'Petit-beurre', gateau: 'Gâteau au chocolat', cookie: 'Barre de céréales au chocolat', glace: 'Glace en bac', bonbons: 'Bonbons gélifiés', chips: 'Chips',
  pizza: 'Pizza', burger: 'Hamburger', hamburger: 'Hamburger', cheeseburger: 'Cheeseburger', kebab: 'Kebab dans un pain pita', bolognaise: 'Pâtes bolognaise', 'pates bolo': 'Pâtes bolognaise', carbonara: 'Pâtes carbonara', carbo: 'Pâtes carbonara', 'pates carbo': 'Pâtes carbonara', lasagnes: 'Lasagnes à la viande', quiche: 'Quiche lorraine', 'croque monsieur': 'Croque-monsieur', sandwich: 'Sandwich jambon beurre', 'jambon beurre': 'Sandwich jambon beurre', sushis: 'Sushis et makis', makis: 'Sushis et makis', nems: 'Nem', couscous: 'Couscous au poulet', chili: 'Chili con carne', curry: 'Poulet curry et lait de coco', raclette: 'Raclette', tartiflette: 'Tartiflette', burrito: 'Burrito', fajitas: 'Fajitas',
  cafe: 'Café sans sucre', the: 'Thé sans sucre', jus: 'Jus d’orange', coca: 'Cola', cola: 'Cola', limonade: 'Limonade', monster: 'Boisson énergisante', redbull: 'Boisson énergisante', 'red bull': 'Boisson énergisante', biere: 'Bière 4 à 5°', bieres: 'Bière 4 à 5°', vin: 'Vin rouge', 'chocolat chaud': 'Chocolat chaud',
}
const CLES = Object.keys(RACCOURCIS).sort((a, b) => b.length - a.length)

const MOTS: Record<string, number> = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, dix: 10, douze: 12, demi: 0.5, demie: 0.5, 'la moitie': 0.5 }
const CONTENANTS = 'bols?|assiettes?|verres?|tranches?|parts?|portions?|cuilleres? a soupe|cuilleres? a cafe|cuilleres?|poignees?|pots?|boites?|canettes?|tasses?|morceaux?|filets?|paves?|scoops?|doses?|barres?|carres?|sachets?|petite?s?|gros(se)?s?'
/** Verbes qui annoncent un repas. */
export const A_MANGE = /\b(?:j ai|jai|j|g|on a|je viens de|je me suis fait|j viens de) ?(?:juste |deja |encore |bien |tout )?(?:re)?(?:mang\w+|pris|prendre|bu|boire|avale\w*|grignot\w+|devor\w+|englouti|dejeune|dine|goute|bouff\w+|eu)\b|^(?:note|ajoute|rajoute|enregistre|mets|mange|repas|ce midi|ce soir|ce matin|au petit|a midi|au gouter|hier)\b/

/** Mots qui ne changent pas l'aliment. */
const NEUTRES = new Set('a au aux de du des la le les l d nature maison cuit cuite cuits cuites grille grillee grilles vapeur bio entier entiere chaud chaude frais fraiche petit petite gros grosse poele bon bonne'.split(' '))
/** Mots bien compris même entourés de mots neutres ; un mot inconnu fait échouer la lecture plutôt que d'inventer. */
function raccourci(m: string): string | null {
  if (m in RACCOURCIS) return RACCOURCIS[m]!
  for (const k of CLES) {
    if (m === `${k}s`) return RACCOURCIS[k]!
    if (!new RegExp(`(^| )${k}( |$)`).test(m)) continue
    const reste = m.replace(k, ' ').split(' ').filter((x) => x && !NEUTRES.has(x))
    if (reste.every((x) => RACCOURCIS[x] === RACCOURCIS[k])) return RACCOURCIS[k]!
  }
  return null
}

export interface AlimentDit<A> { aliment: A; g: number }
export interface RepasDit<A> { items: AlimentDit<A>[]; inconnus: string[]; repas: TypeRepas; hier: boolean }

export function momentDit(t: string, maintenant: number): { repas: TypeRepas; hier: boolean } {
  const x = plat(t)
  const repas: TypeRepas = /petit ?dej|matin|reveil/.test(x) ? 'petit-dejeuner' : /\bmidi|dejeune/.test(x) ? 'dejeuner' : /gouter|collation|encas|apres midi|aprem|snack/.test(x) ? 'collation' : /\bsoir|dine/.test(x) ? 'diner' : repasDeLHeure(maintenant)
  return { repas, hier: /\bhier\b/.test(x) }
}

/**
 * Lit « 200 g de poulet, du riz et 2 œufs ». `chercher` retrouve un aliment par son nom exact ou une recherche libre.
 * Sans quantité : une portion courante de l'aliment.
 */
export function lireRepas<A extends { nom: string; portion: { nom?: string; g: number } }>(texte: string, maintenant: number, chercher: (nom: string, exact: boolean) => A | undefined): RepasDit<A> {
  // Une virgule sépare deux aliments, sauf entre deux chiffres.
  const net = plat(texte.replace(/,(?!\d)|;|\n/g, ' et '))
    .replace(/\b(?:(ce|au|a|hier|cet|pour le|pour|le|en) )?(petit ?dej\w*|dejeuner|midi|soir|matin|gouter|diner|collation|aprem|apres midi|reveil|dessert)\b(?! (glace|vegetal))/g, ' ')
    .replace(new RegExp(A_MANGE.source, 'g'), ' ')
    .replace(/\b(hier|aujourd hui|tout a l heure|stp|svp|s il te plait|kcal|environ|a peu pres|genre|juste|aussi|encore|bien|puis|ensuite|apres)\b/g, ' ')
  const items: AlimentDit<A>[] = [], inconnus: string[] = []
  // « pain et beurre » se coupe, « pâtes à la carbonara » non.
  for (const brut of net.replace(/(\d) (?=\d+ ?g)/g, '$1 , ').split(/ et (?:demi |demie )?| avec | plus | \+ | , |,| sans | accompagne\w* /)) {
    let m = brut.trim().replace(/^(?:de |du |des |de la |de l |d |la |le |les |l )+/, '')
    if (!m) continue
    let n = 1, g: number | null = null, nombre = false
    const poids = /(\d+(?:\.\d+)?) ?(kg|kilos?|g|gr|grammes?|ml|cl|l|litres?)\b/.exec(m)
    if (poids) {
      const v = Number(poids[1]), u = poids[2]!
      g = u.startsWith('k') ? v * 1000 : u === 'cl' ? v * 10 : u.startsWith('l') ? v * 1000 : v
      m = m.replace(poids[0], ' ')
    } else {
      const nb = /^(\d+(?:\.\d+)?)\b/.exec(m)
      if (nb) { nombre = true; n = Number(nb[1]); m = m.slice(nb[0].length) } else {
        const mot = Object.keys(MOTS).find((k) => new RegExp(`^${k}\\b`).test(m.trim()))
        if (mot) { nombre = true; n = MOTS[mot]!; m = m.trim().slice(mot.length) }
      }
    }
    const cuillere = /cuilleres? a cafe/.test(m) ? 5 : /cuilleres?/.test(m) ? 15 : null
    const carre = /\bcarres?\b/.test(m) ? 10 : null
    m = m.replace(new RegExp(`\\b(?:${CONTENANTS})\\b`, 'g'), ' ').replace(/\s+/g, ' ').trim().replace(/^(?:de |du |des |de la |de l |d )+/, '').replace(/ (?:de|du|des|d|a|au|la|le)$/, '').trim()
    if (m.length < 2) continue
    const trouver = (x: string) => { const r = raccourci(x); return r ? chercher(r, true) : chercher(x, false) }
    let a = trouver(m), avec: A | undefined
    // « Pâtes au saumon » : deux aliments connus à la place d'un plat inconnu.
    const duo = a ? null : /^(.+?) (?:au|aux|a la) (.+)$/.exec(m)
    if (duo) { const [x, y] = [trouver(duo[1]!), trouver(duo[2]!)]; if (x && y) { a = x; avec = y } }
    // « Steak frites », « jambon beurre fromage » : que des mots connus, sans rien pour les relier.
    const suite = a ? [] : m.split(' ').filter((x) => !NEUTRES.has(x)).map((x) => (x in RACCOURCIS ? chercher(RACCOURCIS[x]!, true) : undefined))
    if (suite.length > 1 && suite.every((x) => x !== undefined)) { items.push(...suite.map((x) => ({ aliment: x, g: x.portion.g }))); continue }
    if (!a || n > 30) { inconnus.push(m); continue }
    // Une portion de « 2 œufs » compte pour deux quand on dit combien on en a mangé.
    const parPiece = nombre ? Number(/^(\d+)/.exec(a.portion.nom ?? '')?.[1] ?? 1) : 1
    const grammes = Math.round(g ?? n * (cuillere ?? carre ?? a.portion.g / parPiece))
    if (grammes > 0 && grammes <= 3000) items.push({ aliment: a, g: grammes })
    if (avec) items.push({ aliment: avec, g: avec.portion.g })
  }
  return { items, inconnus, ...momentDit(texte, maintenant) }
}
