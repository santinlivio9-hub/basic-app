import type { Article, Morceau, Rayon, Tenue } from './garderobe.ts'
import type { Tissu } from './matieres.ts'

// Tenues exclusives : matières qui brillent ou s'éclairent, pièces d'armure, ailes, couronnes.
// Elles se débloquent (boutique ou Premium) ; qui les a, et à quel prix, se décide dans l'administration.
const OR = '#ebab2d', OR2 = '#fff0c2', NUIT = '#14141a'
const TRONC = 0, HB = 1, BB = 2, AB = 3, HC = 4, BC = 5, MO = 6, PI = 7, CH = 8, VE = 10
const ML = [TRONC, VE, HB, BB, AB], JAMBES = [HC, BC, MO], PIEDS = [PI, CH, MO]
const M = (f: string, t: Tissu, x: Partial<Morceau> = {}): Morceau => ({ f, t, ...x })
const A = (id: string, nom: string, l: Morceau[], x: Partial<Article> = {}): Article => ({ id, nom, l, ...x })
/** Lumière franche, d'une seule couleur ou d'un dégradé. */
const L = (a: string, b = a): Tissu => ({ m: 'lumiere', c: [a, b] })

const capuche = (id: string, nom: string, t: Tissu, cordon: Tissu) => A(id, nom, [M('capuche', t), M('capuche-cordons', cordon)], { cache: ML })
const botte = (id: string, nom: string, t: Tissu, semelle: Tissu, lacets: Tissu) => A(id, nom, [M('rangers', t), M('rangers-semelle', semelle), M('rangers-lacets', lacets)], { cache: PIEDS })
const basket = (id: string, nom: string, t: Tissu, semelle: Tissu, lacets: Tissu, plus: Morceau[] = []) => A(id, nom, [M('baskets', t), M('baskets-semelle', semelle), M('baskets-lacets', lacets), ...plus], { cache: [PI] })
const CASQUE = [1.462, 0.11] as [number, number]

export const EXCLUSIFS: Partial<Record<Rayon, Article[]>> = {
  hauts: [
    capuche('or-capuche', 'Sweat en or', { m: 'or', c: [OR] }, { c: ['#2a1c0a'] }),
    A('or-fourrure', 'Manteau de fourrure', [M('manteau-fourrure', { m: 'fourrure', c: ['#f7f2ea', '#b7a48d'] })], { cache: ML }),
    A('gladiateur-cuirasse', 'Cuirasse en or', [M('compression', { m: 'cuir', c: ['#4a2614'] }), M('cuirasse', { m: 'or', c: ['#eaa82f'] }), M('epaulieres', { m: 'or', c: ['#eaa82f'] })], { cache: ML }),
    A('dragon-torse', 'Écailles de dragon', [M('compression', { m: 'ecailles', c: ['#c0202c', '#4b0a12', '#ff9a3c'] }), M('epaulieres-pics', { m: 'metal', c: ['#2b2226'] }), M('epaulieres', { m: 'ecailles', c: ['#8d141f', '#33060c', '#ff9a3c'] })], { cache: ML }),
    capuche('neon-capuche', 'Sweat néon', { m: 'neon', c: ['#0f0f18', '#18e4ff', '#ff2fc8'] }, L('#18e4ff')),
    capuche('galaxie-capuche', 'Sweat galaxie', { m: 'galaxie', c: ['#0b0a24', '#7a2fd6', '#1f6ff0', '#ffd9f4'] }, L('#c9b6ff')),
    A('lave-torse', 'Peau de lave', [M('compression', { m: 'lave', c: ['#2a1a18', '#ff3d0a', '#ffd23a'] })], { cache: ML }),
    A('royal-veste', 'Veste du roi', [M('veste', { m: 'brocart', c: ['#7a1030', OR], d: 'boutons' })], { cache: ML }),
    A('disco-veste', 'Chemise à paillettes', [M('chemise-longue', { m: 'paillettes', c: ['#c2188c', '#ff8ad8'] })], { cache: ML }),
    A('glace-armure', 'Armure de glace', [M('compression', { c: ['#163a63'], rug: 0.5 }), M('cuirasse', { m: 'glace', c: ['#9fd8ff', '#2f86d6', '#f2fbff'] }), M('epaulieres', { m: 'glace', c: ['#bfe6ff', '#4a9be0', '#f2fbff'] }), M('epaulieres-pics', { m: 'glace', c: ['#dff3ff', '#7cc4f5', '#ffffff'] })], { cache: ML }),
    A('samourai-kimono', 'Kimono de shogun', [M('kimono', { m: 'brocart', c: ['#17171d', '#d9a233', '#c0202e', '#f0e6cf'], d: 'croise' }), M('epaulieres', { m: 'or', c: ['#b3202b'] })], { cache: ML }),
    A('cyborg-torse', 'Blindage chromé', [M('compression', { m: 'chrome', c: ['#7d8794', '#ff2a2a'] }), M('cuirasse', { m: 'chrome', c: ['#d3dae4', '#ff2a2a'] }), M('epaulieres', { m: 'chrome', c: ['#aeb7c4', '#ff2a2a'] })], { cache: ML }),
    A('champion-peignoir', 'Peignoir du champion', [M('kimono', { c: ['#17171d', OR, OR, OR], d: 'croise', rug: 0.3 }), M('capuche-cordons', { m: 'metal', c: [OR] })], { cache: ML }),
    A('holo-doudoune', 'Doudoune holographique', [M('doudoune', { m: 'holo', c: ['#dfe6ff'], d: 'zip' })], { cache: ML }),
  ],
  bas: [
    A('or-jogging', 'Jogging en or', [M('jogging', { m: 'or', c: [OR] }), M('cordon-bas', { c: ['#2a1c0a'] })], { cache: JAMBES }),
    A('gladiateur-jupe', 'Jupe de gladiateur', [M('kilt', { m: 'cuir', c: ['#6b2f16'] })], { cache: [] }),
    A('dragon-jambes', 'Jambes de dragon', [M('legging', { m: 'ecailles', c: ['#8d141f', '#33060c', '#ff9a3c'] })], { cache: JAMBES }),
    A('neon-jogging', 'Jogging néon', [M('jogging', { m: 'neon', c: ['#0f0f18', '#ff2fc8', '#18e4ff'] }), M('cordon-bas', L('#ff2fc8'))], { cache: JAMBES }),
    A('galaxie-jogging', 'Jogging galaxie', [M('jogging', { m: 'galaxie', c: ['#0b0a24', '#1f6ff0', '#7a2fd6', '#ffd9f4'] }), M('cordon-bas', L('#c9b6ff'))], { cache: JAMBES }),
    A('lave-jambes', 'Jambes de lave', [M('legging', { m: 'lave', c: ['#2a1a18', '#ff3d0a', '#ffd23a'] })], { cache: JAMBES }),
    A('royal-pantalon', 'Pantalon du roi', [M('droit', { m: 'brocart', c: ['#f4efe4', '#e0b75a'] })], { cache: JAMBES }),
    A('disco-evase', 'Pattes d’éléphant à paillettes', [M('evase', { m: 'paillettes', c: ['#8f96b8', '#f3f5ff'] })], { cache: JAMBES }),
    A('glace-jambes', 'Jambes de glace', [M('legging', { m: 'glace', c: ['#5aa9e6', '#1d5fa8', '#dff3ff'] })], { cache: JAMBES }),
    A('samourai-hakama', 'Hakama brodé', [M('jean', { m: 'brocart', c: ['#7a1420', '#d9a233'] })], { cache: JAMBES }),
    A('cyborg-jambes', 'Jambes chromées', [M('legging', { m: 'chrome', c: ['#9aa4b2', '#ff2a2a'] })], { cache: JAMBES }),
    A('champion-short', 'Short du champion', [M('bermuda', { m: 'or', c: [OR, NUIT], d: 'cotes-jambe' })], { cache: [HC, BC] }),
    A('holo-pantalon', 'Pantalon holographique', [M('droit', { m: 'holo', c: ['#dfe6ff'] })], { cache: JAMBES }),
  ],
  chaussures: [
    basket('or-baskets', 'Baskets ailées en or', { m: 'or', c: [OR, OR2, OR, OR2] }, { c: ['#fbf6e9'], rug: 0.4 }, { c: ['#fff6dc'] }, [M('ailettes', { m: 'metal', c: [OR] })]),
    botte('gladiateur-bottes', 'Bottes de gladiateur', { m: 'cuir', c: ['#6b2f16'] }, { c: ['#2c150b'] }, { m: 'metal', c: [OR] }),
    botte('dragon-bottes', 'Pattes de dragon', { m: 'ecailles', c: ['#8d141f', '#33060c', '#ff9a3c'] }, { c: ['#1c0a0c'] }, { c: ['#ff9a3c'] }),
    basket('neon-baskets', 'Baskets néon', { c: ['#14141d', '#18e4ff', '#22222e', '#ff2fc8'], d: 'panneaux' }, L('#18e4ff', '#ff2fc8'), L('#ff2fc8')),
    basket('galaxie-baskets', 'Baskets galaxie', { m: 'galaxie', c: ['#0b0a24', '#7a2fd6', '#1f6ff0', '#ffd9f4'] }, L('#b59bff', '#5fa8ff'), { c: ['#efe9ff'] }),
    botte('lave-bottes', 'Bottes de lave', { m: 'lave', c: ['#2a1a18', '#ff3d0a', '#ffd23a'] }, L('#ff5a14', '#ffc02e'), { c: ['#1a1010'] }),
    A('royal-bottes', 'Bottes du roi', [M('bottes', { m: 'cuir', c: ['#4c0f22'], rug: 0.3 }), M('bottes-semelle', { m: 'metal', c: [OR] })], { cache: PIEDS }),
    A('disco-bottes', 'Bottines à paillettes', [M('bottes', { m: 'paillettes', c: ['#aeb4d2', '#ffffff'] }), M('bottes-semelle', { c: ['#17171d'], rug: 0.3 })], { cache: PIEDS }),
    botte('glace-bottes', 'Bottes de glace', { m: 'glace', c: ['#9fd8ff', '#2f86d6', '#f2fbff'] }, L('#a9dcff'), { c: ['#eaf7ff'] }),
    botte('cyborg-bottes', 'Bottes chromées', { m: 'chrome', c: ['#aeb7c4', '#ff2a2a'] }, L('#ff2a2a'), { c: ['#2a2d33'] }),
    basket('champion-bottines', 'Baskets du champion', { c: ['#17171d', '#ffffff', OR, OR], d: 'panneaux', rug: 0.35 }, { m: 'metal', c: [OR] }, { c: [OR2] }),
    basket('holo-baskets', 'Baskets holographiques', { m: 'holo', c: ['#dfe6ff'] }, { c: ['#ffffff'], rug: 0.4 }, { c: ['#ffffff'] }),
  ],
  chapeaux: [
    A('gladiateur-casque', 'Casque de gladiateur', [M('casque-gladiateur', { m: 'or', c: ['#eaa82f'] }), M('casque-gladiateur-crete', { m: 'fourrure', c: ['#d21f2c', '#7a0f18'] })], { bord: CASQUE, sommet: 1.83 }),
    A('dragon-cornes', 'Cornes de dragon', [M('cornes-dragon', { m: 'metal', c: ['#3a2b2c'] })], { sommet: 1.85 }),
    A('neon-aureole', 'Auréole néon', [M('aureole', L('#18e4ff', '#ff2fc8'))], { sommet: 1.87 }),
    A('neon-casque', 'Casque audio néon', [M('casque-audio', { m: 'neon', c: ['#0f0f18', '#18e4ff', '#ff2fc8'] })]),
    A('lave-couronne', 'Couronne de feu', [M('couronne-feu', { m: 'feu', c: ['#e0200a', '#ff7a14', '#ffe27a'] })], { sommet: 1.84 }),
    A('royal-couronne', 'Couronne royale', [M('couronne-royale', { m: 'metal', c: [OR] }), M('couronne-royale-gemmes', { m: 'gemme', c: ['#e0123e'] }), M('couronne-royale-velours', { m: 'suede', c: ['#7a1030'] })], { sommet: 1.85 }),
    A('glace-couronne', 'Couronne de glace', [M('couronne-glace', { m: 'glace', c: ['#bfe6ff', '#4a9be0', '#ffffff'] })], { sommet: 1.83 }),
    A('samourai-kabuto', 'Casque de samouraï', [M('kabuto', { m: 'cuir', c: ['#23232b'], rug: 0.28 }), M('kabuto-lune', { m: 'metal', c: [OR] })], { bord: [1.468, 0.1], sommet: 1.92 }),
    A('disco-chapeau', 'Chapeau à paillettes', [M('cowboy', { m: 'paillettes', c: ['#c2188c', '#ff8ad8'] })], { bord: [1.452, 0.08] }),
    A('or-casquette', 'Casquette en or', [M('casquette', { m: 'or', c: [OR] })], { bord: [1.427, 0.29] }),
  ],
  lunettes: [
    A('neon-visiere', 'Visière néon', [M('ski', { c: ['#14141d'], rug: 0.3 }), M('ski-verres', L('#18e4ff', '#ff2fc8'))]),
    A('cyborg-visiere', 'Œil de cyborg', [M('sport', { m: 'metal', c: ['#c3ccd8'] }), M('sport-verres', L('#ff1f1f'))]),
    A('disco-etoiles', 'Étoiles holographiques', [M('etoiles', { m: 'paillettes', c: ['#aeb4d2', '#ffffff'] }), M('etoiles-verres', { m: 'holo', c: ['#ffc8f2'] })]),
    A('or-pixels', 'Pixels en or', [M('pixels', { m: 'metal', c: [OR] })]),
  ],
  cheveux: [
    A('lave-cheveux', 'En feu', [M('cheveux-feu', { m: 'feu', c: ['#e0200a', '#ff7a14', '#ffe27a'] })], { sommet: 1.9 }),
    A('neon-cheveux', 'Survoltés', [M('cheveux-feu', { m: 'feu', c: ['#1f49e8', '#25c4ff', '#e6fbff'] })], { sommet: 1.9 }),
    A('or-cheveux', 'Super-guerrier', [M('cheveux-feu', { m: 'feu', c: ['#d98a00', '#ffc81f', '#fff6c4'] })], { sommet: 1.9 }),
  ],
  accessoires: [
    A('dragon-ailes', 'Ailes de dragon', [M('ailes-dragon', { m: 'cuir', c: ['#a3161f'] }), M('ailes-dragon-os', { m: 'ecailles', c: ['#5a0d15', '#22050a', '#ff9a3c'] })]),
    A('lave-ailes', 'Ailes de feu', [M('ailes', { m: 'feu', c: ['#e0200a', '#ff7a14', '#ffe27a'] })]),
    A('or-ailes', 'Ailes en or', [M('ailes', { m: 'or', c: [OR] })]),
    A('glace-ailes', 'Ailes de glace', [M('ailes', { m: 'glace', c: ['#bfe6ff', '#4a9be0', '#ffffff'] })]),
    A('royal-cape', 'Cape du roi', [M('cape', { m: 'suede', c: ['#7a1030'] }), M('cape-col', { m: 'fourrure', c: ['#fbf8f1', '#cfc4b4'] })]),
    A('galaxie-cape', 'Cape galaxie', [M('cape', { m: 'galaxie', c: ['#0b0a24', '#7a2fd6', '#1f6ff0', '#ffd9f4'] })]),
    A('champion-ceinture', 'Ceinture de champion', [M('ceinture', { m: 'cuir', c: ['#17171d'], rug: 0.4 }), M('ceinture-plaque', { m: 'metal', c: [OR] })]),
    A('or-chaine', 'Grosse chaîne et haltère', [M('chaine-cubaine', { m: 'metal', c: [OR] }), M('pendentif-haltere', { m: 'gemme', c: ['#cfeaff'] })]),
  ],
  mains: [
    A('or-halteres', 'Haltères en or', [M('haltere', { m: 'or', c: [OR] }, { double: true })]),
    A('royal-sceptre', 'Sceptre', [M('sceptre', { m: 'metal', c: [OR] }, { main: 'D' }), M('sceptre-gemme', { m: 'gemme', c: ['#e0123e'] }, { main: 'D' })]),
    A('lave-boule', 'Boule de feu', [M('boule-feu', { m: 'feu', c: ['#e0200a', '#ff7a14', '#ffe27a'] }, { main: 'D' })]),
    A('disco-micro', 'Micro en or', [M('micro', { m: 'metal', c: [OR] }, { main: 'D' })]),
    A('gants-or', 'Gants de boxe en or', [M('gants', { m: 'or', c: [OR] }, { double: true })]),
    A('gladiateur-bracelets', 'Brassards en or', [M('gantelets', { m: 'or', c: ['#eaa82f'] }, { double: true })]),
    A('cyborg-gantelets', 'Brassards chromés', [M('gantelets', { m: 'chrome', c: ['#d3dae4', '#ff2a2a'] }, { double: true })]),
    A('lave-kettlebell', 'Kettlebell de lave', [M('kettlebell', { m: 'lave', c: ['#2a1a18', '#ff3d0a', '#ffd23a'] }, { main: 'D' })]),
  ],
}

const T = (id: string, nom: string, hauts: string, bas: string, chaussures: string, x: Tenue['habits'] = {}): Tenue => ({ id, nom, famille: 'Exclusives', habits: { hauts, bas, chaussures, chapeaux: 'rien', lunettes: 'rien', accessoires: 'rien', mains: 'rien', ...x } })
/** Une collection : une tenue complète, plus parfois des articles en supplément (voir catalogue/boutique.ts). */
export const TENUES_EXCLUSIVES: Tenue[] = [
  T('x-or', 'Lingot', 'or-capuche', 'or-jogging', 'or-baskets', { accessoires: 'or-chaine', lunettes: 'or-pixels', chapeaux: 'or-casquette', mains: 'or-halteres' }),
  T('x-dragon', 'Dragon', 'dragon-torse', 'dragon-jambes', 'dragon-bottes', { chapeaux: 'dragon-cornes', accessoires: 'dragon-ailes' }),
  T('x-gladiateur', 'Gladiateur', 'gladiateur-cuirasse', 'gladiateur-jupe', 'gladiateur-bottes', { chapeaux: 'gladiateur-casque', mains: 'gladiateur-bracelets' }),
  T('x-neon', 'Néon', 'neon-capuche', 'neon-jogging', 'neon-baskets', { lunettes: 'neon-visiere', cheveux: 'neon-cheveux' }),
  T('x-galaxie', 'Galaxie', 'galaxie-capuche', 'galaxie-jogging', 'galaxie-baskets', { accessoires: 'galaxie-cape' }),
  T('x-lave', 'Volcan', 'lave-torse', 'lave-jambes', 'lave-bottes', { chapeaux: 'lave-couronne', accessoires: 'lave-ailes', mains: 'lave-boule' }),
  T('x-royal', 'Roi du fer', 'royal-veste', 'royal-pantalon', 'royal-bottes', { chapeaux: 'royal-couronne', accessoires: 'royal-cape', mains: 'royal-sceptre' }),
  T('x-disco', 'Disco', 'disco-veste', 'disco-evase', 'disco-bottes', { chapeaux: 'disco-chapeau', lunettes: 'disco-etoiles', mains: 'disco-micro' }),
  T('x-glace', 'Glacier', 'glace-armure', 'glace-jambes', 'glace-bottes', { chapeaux: 'glace-couronne', accessoires: 'glace-ailes' }),
  T('x-samourai', 'Samouraï', 'samourai-kimono', 'samourai-hakama', 'rangers-noires', { chapeaux: 'samourai-kabuto' }),
  T('x-cyborg', 'Cyborg', 'cyborg-torse', 'cyborg-jambes', 'cyborg-bottes', { lunettes: 'cyborg-visiere', mains: 'cyborg-gantelets' }),
  T('x-champion', 'Champion du monde', 'champion-peignoir', 'champion-short', 'champion-bottines', { accessoires: 'champion-ceinture', mains: 'gants-or' }),
]
