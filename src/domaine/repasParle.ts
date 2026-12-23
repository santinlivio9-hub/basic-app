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
  huile: 'Huile d’olive', beurre: 'Beurre', mayo: 'Mayonnaise', mayonnaise: 'Mayonnaise', ketchup: 'Ketchup', miel: 'Miel', confiture: 'Confiture de fraises', nutella: 'Pâte à tartiner', chocolat: 'Chocolat au lait', 'chocolat noir': 'Chocolat noir 70 %', biscuits: 'Petit-beurre', gateau: 'Gâteau au chocolat', cookie: 'Cookie au chocolat', cookies: 'Cookie au chocolat', glace: 'Glace en bac', bonbons: 'Bonbons gélifiés', chips: 'Chips',
  pizza: 'Pizza', burger: 'Hamburger', hamburger: 'Hamburger', cheeseburger: 'Cheeseburger', kebab: 'Kebab dans un pain pita', bolognaise: 'Pâtes bolognaise', 'pates bolo': 'Pâtes bolognaise', carbonara: 'Pâtes carbonara', carbo: 'Pâtes carbonara', 'pates carbo': 'Pâtes carbonara', lasagnes: 'Lasagnes à la viande', quiche: 'Quiche lorraine', 'croque monsieur': 'Croque-monsieur', sandwich: 'Sandwich jambon beurre', 'sandwich poulet': 'Sandwich poulet mayonnaise', 'sandwich thon': 'Sandwich thon mayonnaise', 'jambon fromage': 'Sandwich jambon fromage', 'jambon beurre': 'Sandwich jambon beurre', sushis: 'Sushis et makis', makis: 'Sushis et makis', nems: 'Nem', couscous: 'Couscous au poulet', chili: 'Chili con carne', curry: 'Poulet curry et lait de coco', raclette: 'Raclette', tartiflette: 'Tartiflette', burrito: 'Burrito', fajitas: 'Fajitas',
  'cordon bleu': 'Cordon bleu', 'cordons bleus': 'Cordon bleu', 'cordon bleus': 'Cordon bleu', tender: 'Escalope panée', tenders: 'Escalope panée', 'poulet pane': 'Escalope panée', 'poulet crousti': 'Escalope panée', crousty: 'Escalope panée', 'escalope panee': 'Escalope panée', 'viande hachee': 'Steak haché 10 % cuit', 'poulet roti': 'Poulet rôti avec peau', 'poulet frit': 'Nuggets de poulet', entrecote: 'Entrecôte grillée', bavette: 'Bavette poêlée', 'faux filet': 'Faux-filet grillé', moules: 'Moules marinières', 'moules frites': 'Moules marinières',
  'sauce algerienne': 'Sauce froide', algerienne: 'Sauce froide', 'sauce samourai': 'Sauce froide', samourai: 'Sauce froide', 'sauce andalouse': 'Sauce froide', andalouse: 'Sauce froide', 'sauce biggy': 'Sauce froide', biggy: 'Sauce froide', 'sauce chili thai': 'Sauce aigre-douce', 'sauce blanche': 'Sauce kebab', 'sauce kebab': 'Sauce kebab', harissa: 'Harissa', 'sauce harissa': 'Harissa', 'sauce fromagere': 'Sauce au fromage', fromagere: 'Sauce au fromage', 'sauce fromage': 'Sauce au fromage', 'sauce au fromage': 'Sauce au fromage', 'sauce burger': 'Sauce burger', 'sauce big mac': 'Sauce burger', 'sauce barbecue': 'Sauce barbecue', bbq: 'Sauce barbecue', 'sauce bbq': 'Sauce barbecue', 'sauce soja': 'Sauce soja', soja: 'Sauce soja', 'sauce tomate': 'Sauce tomate', 'sauce yaourt': 'Sauce au yaourt', 'sauce bolognaise': 'Sauce bolognaise', aioli: 'Aïoli', 'sauce tartare': 'Sauce tartare', bechamel: 'Sauce béchamel', 'sauce teriyaki': 'Sauce teriyaki', teriyaki: 'Sauce teriyaki', cheddar: 'Cheddar', sauce: 'Sauce froide',
  'galette de ble': 'Tortilla de blé', 'galettes de ble': 'Tortilla de blé', 'galette tacos': 'Tortilla de blé', nachos: 'Chips de maïs', doritos: 'Chips de maïs', bagel: 'Bagel', bun: 'Pain à burger', buns: 'Pain à burger', oignons: 'Oignon cru', oignon: 'Oignon cru', 'oignons frits': 'Oignon cru', crudites: 'Salade verte sans sauce', ratatouille: 'Ratatouille', raviolis: 'Raviolis à la viande cuits', 'gratin dauphinois': 'Gratin dauphinois', potatoes: 'Frites', 'frites au four': 'Frites au four', 'frites air fryer': 'Frites au four',
  'pizza margherita': 'Pizza margherita', margherita: 'Pizza margherita', margarita: 'Pizza margherita', '4 fromages': 'Pizza quatre fromages', 'quatre fromages': 'Pizza quatre fromages', 'pizza 4 fromages': 'Pizza quatre fromages', 'pizza quatre fromages': 'Pizza quatre fromages', 'pizza jambon': 'Pizza jambon fromage', 'pizza reine': 'Pizza jambon fromage', 'pizza chorizo': 'Pizza chorizo', 'pizza chevre': 'Pizza chèvre lardons', 'pizza chevre miel': 'Pizza chèvre lardons', 'pizza poulet': 'Pizza au poulet', 'pizza kebab': 'Pizza kebab', 'pizza saumon': 'Pizza au saumon',
  'double cheeseburger': 'Double cheeseburger', 'double cheese': 'Double cheeseburger', cheese: 'Cheeseburger', 'hot dog': 'Hot-dog', panini: 'Panini jambon cru mozzarella', 'salade cesar': 'Salade césar', cesar: 'Salade césar', 'riz cantonais': 'Riz cantonais', 'nouilles sautees': 'Nouilles sautées aux crevettes', risotto: 'Risotto aux légumes', samoussa: 'Samoussa', samoussas: 'Samoussa', samosa: 'Samoussa', samosas: 'Samoussa', 'rouleau de printemps': 'Rouleau de printemps', 'rouleaux de printemps': 'Rouleau de printemps', 'hachis parmentier': 'Hachis parmentier', hachis: 'Hachis parmentier', parmentier: 'Hachis parmentier', bourguignon: 'Bœuf bourguignon', 'boeuf bourguignon': 'Bœuf bourguignon', blanquette: 'Blanquette de veau', choucroute: 'Choucroute garnie', cassoulet: 'Cassoulet', 'gratin de pates': 'Gratin de pâtes', 'galette complete': 'Galette jambon fromage', 'croque madame': 'Croque-madame',
  tiramisu: 'Tiramisu', cheesecake: 'Cheesecake', gaufre: 'Gaufre', gaufres: 'Gaufre', eclair: 'Éclair', muffin: 'Muffin au chocolat', muffins: 'Muffin au chocolat', macarons: 'Macaron', flan: 'Flan pâtissier', donut: 'Beignet au chocolat', donuts: 'Beignet au chocolat', beignet: 'Beignet au chocolat', 'creme brulee': 'Crème brûlée', cornet: 'Glace en cornet', twix: 'Barre chocolatée au biscuit', milkshake: 'Milkshake', smoothie: 'Smoothie', champagne: 'Champagne', cidre: 'Cidre', whisky: 'Whisky', vodka: 'Vodka',
  cafe: 'Café sans sucre', the: 'Thé sans sucre', jus: 'Jus d’orange', coca: 'Cola', cola: 'Cola', limonade: 'Limonade', monster: 'Boisson énergisante', redbull: 'Boisson énergisante', 'red bull': 'Boisson énergisante', biere: 'Bière 4 à 5°', bieres: 'Bière 4 à 5°', vin: 'Vin rouge', 'chocolat chaud': 'Chocolat chaud',
}
/** Morceaux plus légers que la portion de l'aliment auquel on les rattache, en grammes. */
const MORCEAUX: [RegExp, number][] = [[/\btenders?\b/, 45]]
const CLES = Object.keys(RACCOURCIS).sort((a, b) => b.length - a.length)

const MOTS: Record<string, number> = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, dix: 10, douze: 12, demi: 0.5, demie: 0.5, 'la moitie': 0.5 }
const CONTENANTS = 'bols?|assiettes?|verres?|tranches?|parts?|portions?|cuilleres? a soupe|cuilleres? a cafe|cuilleres?|poignees?|pots?|boites?|canettes?|tasses?|morceaux?|filets?|paves?|scoops?|doses?|barres?|carres?|sachets?|petite?s?|gros(se)?s?'
/** Verbes qui annoncent un repas. */
export const A_MANGE = /\b(?:j ai|jai|j|g|on a|je viens de|je me suis fait|j viens de) ?(?:juste |deja |encore |bien |tout )?(?:re)?(?:mang\w+|pris|prendre|bu|boire|avale\w*|grignot\w+|devor\w+|englouti|dejeune|dine|goute|bouff\w+|eu)\b|\b(?:je me suis|j me suis|on s est) (?:fait|pris|enfile\w*|commande\w*|prepare\w*|cuisine\w*)(?= (?:un|une|des|du|de la|deux|trois|\d))|^(?:note|ajoute|rajoute|enregistre|mets|mange|repas|ce midi|ce soir|ce matin|au petit|a midi|au gouter|hier)\b/

/** Mots qui ne changent pas l'aliment. */
const NEUTRES = new Set('a au aux de du des la le les l d nature maison cuit cuite cuits cuites grille grillee grilles vapeur bio entier entiere chaud chaude frais fraiche petit petite gros grosse poele bon bonne supplement mon ma mes nos'.split(' '))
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

/** « Bcp », « énorme », « un peu » : la portion habituelle, plus ou moins. */
const TAILLES: [RegExp, number][] = [[/\b(?:beaucoup|bcp|plein|une tonne|xxl|geante?s?)\b/g, 2], [/\b(?:enormes?|grande?s?|bien charge\w*)\b/g, 1.5], [/\b(?:un peu|un tout petit peu|legere?s?)\b/g, 0.5]]
/** Que des mots connus à la suite, sans rien pour les relier : « steak frites », « sauce algérienne harissa ». Un mot inconnu fait tout échouer. */
function enchainer(m: string): string[] | null {
  const mots = m.split(' ').filter(Boolean), l: string[] = []
  for (let i = 0; i < mots.length;) {
    let n = Math.min(4, mots.length - i)
    while (n > 0 && !(mots.slice(i, i + n).join(' ') in RACCOURCIS)) n--
    if (n) { l.push(RACCOURCIS[mots.slice(i, i + n).join(' ')]!); i += n } else if (NEUTRES.has(mots[i]!)) i++; else return null
  }
  return l
}

/** Plats faits de ce qu'on y met : s'ils sont détaillés, on compte le détail, pas le plat en plus. */
const COMPOSES = /^(?:tacos?|burger|hamburger|sandwich|wrap|kebab|panini|burrito|fajitas?|pizza|bowl|salade)s?$/
const DETAILLE = /\b(?:j ai mis|on a mis|j ai rajoute|dedans|a l interieur|il y avait|y avait|compose\w* (?:de|d)|garni\w* (?:de|d|avec)|a base de|fait maison)\b/
/** « Ça pesait 950 g au total ». */
const TOTAL = /\b(?:(?:ca|le tout|l ensemble|il|elle) )?(?:(?:pesait|pese|pesais|faisait|fait|pour) )?(?:environ |a peu pres |dans les )?(\d+(?:\.\d+)?) ?(kg|kilos?|g|gr|grammes?) (?:au total|en tout|au final|tout compris|le tout)\b|\b(?:(?:ca|le tout|l ensemble|il|elle) (?:pesait|pese|pesais|faisait)|(?:au )?total(?: de)?) (?:environ |a peu pres |dans les )?(\d+(?:\.\d+)?) ?(kg|kilos?|g|gr|grammes?)\b/

export interface AlimentDit<A> { aliment: A; g: number }
export interface RepasDit<A> { items: AlimentDit<A>[]; inconnus: string[]; repas: TypeRepas; hier: boolean; /** Poids du repas entier, s'il est dit. */ total: number | null; /** Trop de suppositions pour l'écrire au carnet sans le montrer d'abord. */ aValider: boolean }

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
  const lu = plat(texte.replace(/,(?!\d)|;|\n|\.(?!\d)/g, ' et '))
  const pese = TOTAL.exec(lu), total = pese ? Math.round(Number(pese[1] ?? pese[3]) * ((pese[2] ?? pese[4]!).startsWith('k') ? 1000 : 1)) : null
  const detaille = DETAILLE.test(lu), enveloppe = /\b(?:tacos?|wraps?|kebabs?|burritos?|fajitas?)\b/.test(lu)
  const net = (pese ? lu.replace(pese[0], ' et ') : lu)
    .replace(new RegExp(DETAILLE.source, 'g'), ' et ')
    .replace(/\b(?:(ce|au|a|hier|cet|pour le|pour|le|en) )?(petit ?dej\w*|dejeuner|midi|soir|matin|gouter|diner|collation|aprem|apres midi|reveil|dessert)\b(?! (glace|vegetal))/g, ' ')
    .replace(new RegExp(A_MANGE.source, 'g'), ' ')
    .replace(/\b(hier|aujourd hui|tout a l heure|stp|svp|s il te plait|kcal|environ|a peu pres|genre|juste|aussi|encore|bien|puis|ensuite|apres)\b/g, ' ')
  const items: AlimentDit<A>[] = [], inconnus: string[] = [], fixes = new Set<AlimentDit<A>>(), composes = new Set<AlimentDit<A>>()
  let tacos = 0, tailles = false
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
    let taille = 1
    for (const [mot, x] of TAILLES) { const sans = m.replace(mot, ' '); if (sans !== m) { m = sans; taille *= x; tailles = true } }
    if (/\btacos?\b/.test(m) && !/galette/.test(m)) { tacos = Math.max(1, Math.round(n)); n = 1; nombre = false; m = m.replace(/\btacos?\b/, ' ') }
    if (enveloppe) m = m.replace(/\bgalettes?\b(?! de (?:riz|mais))/, 'tortilla')
    const cuillere = /cuilleres? a cafe/.test(m) ? 5 : /cuilleres?/.test(m) ? 15 : null
    const carre = /\bcarres?\b/.test(m) ? 10 : null
    m = m.replace(new RegExp(`\\b(?:${CONTENANTS})\\b`, 'g'), ' ').replace(/\s+/g, ' ').trim().replace(/^(?:de |du |des |de la |de l |d )+/, '').replace(/ (?:de|du|des|d|a|au|la|le)$/, '').trim()
    if (m.length < 2) continue
    const trouver = (x: string) => { const r = raccourci(x); return r ? chercher(r, true) : chercher(x, false) }
    let a = trouver(m), avec: A | undefined
    // « Pâtes au saumon » : deux aliments connus à la place d'un plat inconnu.
    const duo = a ? null : /^(.+?) (?:au|aux|a la) (.+)$/.exec(m)
    if (duo) { const [x, y] = [trouver(duo[1]!), trouver(duo[2]!)]; if (x && y) { a = x; avec = y } }
    const suite = a ? null : enchainer(m)?.map((x) => chercher(x, true))
    if (suite && suite.length > 1 && suite.every((x) => x !== undefined)) { items.push(...suite.map((x) => ({ aliment: x, g: Math.round(x.portion.g * taille) }))); continue }
    if (!a || n > 30) { inconnus.push(m); continue }
    // Une portion de « 2 œufs » compte pour deux quand on dit combien on en a mangé.
    const parPiece = nombre ? Number(/^(\d+)/.exec(a.portion.nom ?? '')?.[1] ?? 1) : 1
    const morceau = MORCEAUX.find(([x]) => x.test(m))?.[1]
    const grammes = Math.round(g ?? n * taille * (cuillere ?? carre ?? (morceau ? morceau * (nombre ? 1 : 3) : a.portion.g / parPiece)))
    if (grammes > 0 && grammes <= 3000) {
      const x = { aliment: a, g: grammes }
      items.push(x)
      if (g) fixes.add(x)
      if (COMPOSES.test(m)) composes.add(x)
    }
    if (avec) items.push({ aliment: avec, g: avec.portion.g })
  }
  // Le détail remplace le plat ; un tacos tient toujours dans une tortilla.
  const detail = items.filter((x) => !composes.has(x))
  const defait = detaille && composes.size > 0 && detail.length > 1
  const l = defait ? detail : items
  if (tacos) {
    if (!l.length) inconnus.unshift('tacos')
    else if (!l.some((x) => plat(x.aliment.nom).startsWith('tortilla'))) { const x = chercher(RACCOURCIS.tortilla!, true); if (x) l.unshift({ aliment: x, g: x.portion.g * tacos }) }
  }
  if (total && l.length) {
    const pris = l.reduce((a, x) => a + (fixes.has(x) ? x.g : 0), 0), libres = l.filter((x) => !fixes.has(x)), f = (total - pris) / libres.reduce((a, x) => a + x.g, 0)
    if (libres.length && f > 0.2 && f < 5) for (const x of libres) x.g = Math.max(1, Math.round(x.g * f))
  }
  return { items: l, inconnus, ...momentDit(texte, maintenant), total, aValider: l.length > 0 && (inconnus.length > 0 || tacos > 0 || defait || tailles || (!!total && l.length > 1) || l.length > 6) }
}
