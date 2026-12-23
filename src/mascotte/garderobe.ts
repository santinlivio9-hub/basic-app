import type { Os } from './os.ts'
import type { Tissu } from './matieres.ts'

export type Perso = 'livio' | 'rato'
export type Rayon = 'hauts' | 'bas' | 'chaussures' | 'chapeaux' | 'lunettes' | 'cheveux' | 'accessoires'

/** Morceau 3D : fichier de public/mascottes et matière. `double` : même pièce des deux côtés. */
export interface Morceau { f: string; t: Tissu; double?: boolean; verre?: string; main?: 'G' | 'D'; os?: Os }
export interface Article {
  id: string
  nom: string
  l: Morceau[]
  /** Parties du corps cachées par l'article, voir `ZONES` dans mascotte.ts. */
  cache?: number[]
  /** Les cheveux s'arrêtent sous ce plan : hauteur devant l'axe, pente. */
  bord?: [number, number]
}

const TRONC = 0, HB = 1, BB = 2, AB = 3, HC = 4, BC = 5, MO = 6, PI = 7, VE = 10
const TS = [TRONC, VE, HB], ML = [TRONC, VE, HB, BB, AB], DB = [VE]
const haut = (id: string, nom: string, f: string, t: Tissu, cache: number[]): Article => ({ id, nom, l: [{ f, t }], cache })
const BME = ['#b39e74', '#59663a', '#7a4f2e', '#3f4526']

export const RAYONS: Record<Rayon, Article[]> = {
  hauts: [
    haut('debardeur-noir', 'Débardeur noir', 'debardeur', { c: ['#1d1c20'] }, DB),
    haut('debardeur-blanc', 'Débardeur blanc', 'debardeur', { c: ['#f1efea'] }, DB),
    haut('stringer-rouge', 'Stringer', 'stringer', { c: ['#d5202c'] }, DB),
    haut('tshirt-blanc', 'T-shirt blanc', 'tshirt', { c: ['#f1efea'] }, TS),
    haut('tshirt-noir', 'T-shirt noir', 'tshirt', { c: ['#1f1e22'] }, TS),
    haut('tshirt-fonte', 'T-shirt FONTE', 'tshirt', { c: ['#1f1e22', '#ff7a14'], imprime: 'FONTE' }, TS),
    haut('tshirt-jambes', 'T-shirt « Jambes ? Demain »', 'tshirt', { c: ['#f1efea', '#1f1e22'], imprime: 'JAMBES ?\nDEMAIN' }, TS),
    haut('tshirt-proteines', 'T-shirt « 100 % protéines »', 'tshirt', { c: ['#c8202b', '#fff4e6'], imprime: '100 %\nPROTÉINES' }, TS),
    haut('mariniere', 'Marinière', 'tshirt', { m: 'marin', c: ['#f3f1ec', '#22335f'] }, TS),
    haut('tie-dye', 'Tie-dye', 'tshirt', { m: 'spirale', c: ['#ffd23f', '#ff5d8f', '#4fb8f0', '#7a5cf0'] }, TS),
    haut('tshirt-camo', 'T-shirt camouflage', 'tshirt', { m: 'camouflage', c: BME }, TS),
    haut('foot-bleu', 'Maillot bleu et rouge', 'tshirt', { c: ['#16235f', '#d8203a', '#f4f4f4'], d: 'bande' }, TS),
    haut('foot-raye', 'Maillot rayé', 'tshirt', { m: 'rayures', c: ['#1f3fa3', '#a51f3d'] }, TS),
    haut('foot-blanc', 'Maillot blanc et or', 'tshirt', { c: ['#f6f5f1', '#c99a2e'], imprime: '10' }, TS),
    haut('basket', 'Maillot de basket', 'debardeur', { c: ['#5a2d91', '#ffc531'], imprime: '23' }, DB),
    haut('polo-vert', 'Polo vert', 'polo', { c: ['#1f7a4a', '#f0efe9'], d: 'boutons' }, TS),
    haut('chemise-fleurs', 'Chemise à fleurs', 'chemise', { m: 'fleurs', c: ['#1a7fc1', '#ffffff', '#ff6b81', '#ffd23f'] }, TS),
    haut('compression', 'Compression', 'compression', { c: ['#1a2136'], rug: 0.5 }, ML),
    haut('sweat-gris', 'Sweat gris', 'sweat', { c: ['#8d9096'] }, ML),
    haut('capuche-tech', 'Veste à capuche', 'capuche', { c: ['#3a3d45', '#20222a'], d: 'zip' }, ML),
    haut('capuche-orange', 'Sweat à capuche orange', 'capuche', { c: ['#f0661c'] }, ML),
    haut('demizip-noir', 'Demi-zip noir', 'demizip', { c: ['#3c3e45', '#26272c'], d: 'zip' }, ML),
    haut('blouson-jaune', 'Coupe-vent jaune', 'sweat', { c: ['#f3c019', '#1f56b8'], d: 'zip', rug: 0.5 }, ML),
    haut('treillis-haut', 'Veste de treillis', 'veste', { m: 'camouflage', c: BME, d: 'treillis' }, ML),
    haut('costume-bleu', 'Veste de costume', 'costume', { c: ['#1f2f63', '#f3f3f1', '#c0202e'], d: 'costume' }, ML),
    haut('costume-noir', 'Smoking', 'costume', { c: ['#19191d', '#f3f3f1', '#19191d'], d: 'costume' }, ML),
    haut('cuisinier', 'Veste de cuisine', 'veste', { c: ['#f4f3ef', '#2a2a2e'], d: 'boutons' }, ML),
    haut('noel-haut', 'Manteau rouge', 'veste', { c: ['#c0202b', '#f4f1ea'], d: 'zip' }, ML),
    haut('kimono-blanc', 'Kimono de judo', 'kimono', { c: ['#f1efe8', '#17171a', '#e2dfd5', '#f1efe8'], d: 'croise' }, ML),
    haut('kimono-bleu', 'Kimono à vagues', 'kimono', { m: 'vague', c: ['#223a78', '#c0202e', '#f3efe4', '#f3efe4'], d: 'croise' }, ML),
    haut('qamis-blanc', 'Qamis blanc', 'tunique', { c: ['#f3f1ec', '#d8d3c8'], d: 'lin' }, [...ML, HC, BC]),
    haut('djellaba', 'Djellaba', 'tunique', { m: 'raye-fin', c: ['#cdbf9f', '#8f7c57'], d: 'lin' }, [...ML, HC, BC]),
  ],
  bas: [
    { id: 'jean-large', nom: 'Jean large', l: [{ f: 'jean', t: { m: 'denim', c: ['#41699f'] } }], cache: [HC, BC, MO] },
    { id: 'jean-noir', nom: 'Jean noir', l: [{ f: 'droit', t: { m: 'denim', c: ['#33343b'] } }], cache: [HC, BC, MO] },
    { id: 'jogging-noir', nom: 'Jogging noir', l: [{ f: 'jogging', t: { c: ['#212126', '#f1efea'], d: 'cotes-jambe' } }], cache: [HC, BC, MO] },
    { id: 'jogging-gris', nom: 'Jogging gris', l: [{ f: 'jogging', t: { c: ['#8d9096'] } }], cache: [HC, BC, MO] },
    { id: 'pantalon-noir', nom: 'Pantalon noir', l: [{ f: 'droit', t: { c: ['#212126'] } }], cache: [HC, BC, MO] },
    { id: 'treillis-bas', nom: 'Pantalon de treillis', l: [{ f: 'treillis', t: { m: 'camouflage', c: BME } }], cache: [HC, BC] },
    { id: 'cargo-olive', nom: 'Cargo olive', l: [{ f: 'treillis', t: { c: ['#4c5831'] } }], cache: [HC, BC] },
    { id: 'costume-bas', nom: 'Pantalon de costume', l: [{ f: 'droit', t: { c: ['#1f2f63'] } }], cache: [HC, BC, MO] },
    { id: 'short-noir', nom: 'Short noir', l: [{ f: 'short', t: { c: ['#212126', '#ff7a14'], d: 'cotes-jambe' } }], cache: [HC] },
    { id: 'short-blanc', nom: 'Short blanc', l: [{ f: 'short', t: { c: ['#f1efea', '#c99a2e'], d: 'cotes-jambe' } }], cache: [HC] },
    { id: 'short-bleu', nom: 'Short bleu', l: [{ f: 'short', t: { c: ['#16235f', '#d8203a'], d: 'cotes-jambe' } }], cache: [HC] },
    { id: 'short-boxe', nom: 'Short de boxe', l: [{ f: 'bermuda', t: { c: ['#c8202b', '#ffd25a'], d: 'cotes-jambe', rug: 0.4 } }], cache: [HC, BC] },
    { id: 'short-plage', nom: 'Short de plage', l: [{ f: 'bermuda', t: { m: 'fleurs', c: ['#ff7a4d', '#fff3d6', '#ffd23f', '#1a9f9a'] } }], cache: [HC, BC] },
    { id: 'pantalon-blanc', nom: 'Pantalon blanc', l: [{ f: 'droit', t: { c: ['#efede6'] } }], cache: [HC, BC, MO] },
    { id: 'pantalon-rouge', nom: 'Pantalon rouge', l: [{ f: 'droit', t: { c: ['#c0202b'] } }], cache: [HC, BC, MO] },
  ],
  chaussures: [
    { id: 'baskets-blanches', nom: 'Baskets blanches', l: [{ f: 'baskets', t: { c: ['#f0efec', '#ffffff'], d: 'lacets' } }, { f: 'baskets-semelle', t: { c: ['#dcdad4'] } }], cache: [PI] },
    { id: 'baskets-rouges', nom: 'Baskets rouges', l: [{ f: 'baskets', t: { c: ['#d5202c', '#ffffff'], d: 'lacets' } }, { f: 'baskets-semelle', t: { c: ['#f5f3ee'] } }], cache: [PI] },
    { id: 'baskets-noires', nom: 'Baskets noires', l: [{ f: 'baskets', t: { c: ['#222226', '#ff7a14'], d: 'lacets' } }, { f: 'baskets-semelle', t: { c: ['#f5f3ee'] } }], cache: [PI] },
    { id: 'baskets-turquoise', nom: 'Crampons turquoise', l: [{ f: 'baskets', t: { c: ['#17b9c4', '#ffffff'], d: 'lacets' } }, { f: 'baskets-semelle', t: { c: ['#17343a'] } }], cache: [PI] },
    { id: 'rangers-sable', nom: 'Rangers sable', l: [{ f: 'rangers', t: { m: 'cuir', c: ['#96703f', '#5d4425'], d: 'lacets', rug: 0.7 } }, { f: 'rangers-semelle', t: { c: ['#3b2d1b'] } }], cache: [PI, MO] },
    { id: 'rangers-noires', nom: 'Rangers noires', l: [{ f: 'rangers', t: { m: 'cuir', c: ['#232327', '#101012'], d: 'lacets' } }, { f: 'rangers-semelle', t: { c: ['#141416'] } }], cache: [PI, MO] },
    { id: 'claquettes', nom: 'Claquettes', l: [{ f: 'claquettes', t: { c: ['#26262b'] } }, { f: 'claquettes-semelle', t: { c: ['#17171a'] } }] },
    { id: 'pieds-nus', nom: 'Pieds nus', l: [] },
  ],
  chapeaux: [
    { id: 'rien', nom: 'Rien', l: [] },
    { id: 'casquette-noire', nom: 'Casquette', l: [{ f: 'casquette', t: { c: ['#222226'] } }], bord: [1.427, 0.29] },
    { id: 'casquette-envers', nom: 'Casquette à l’envers', l: [{ f: 'casquette-envers', t: { c: ['#d5202c'] } }], bord: [1.422, 0.3] },
    { id: 'bob', nom: 'Bob', l: [{ f: 'bob', t: { c: ['#e9e4d6'] } }], bord: [1.482, 0.05] },
    { id: 'bonnet-orange', nom: 'Bonnet à pompon', l: [{ f: 'bonnet', t: { m: 'cotes', c: ['#ee6a20'] } }, { f: 'pompon', t: { c: ['#f6f1e6'] } }], bord: [1.425, 0.3] },
    { id: 'bonnet-vert', nom: 'Bonnet docker', l: [{ f: 'bonnet', t: { m: 'cotes', c: ['#23573a'] } }], bord: [1.425, 0.3] },
    { id: 'beret', nom: 'Béret', l: [{ f: 'beret', t: { c: ['#1c1d24'] } }], bord: [1.432, 0.2] },
    { id: 'casque-lourd', nom: 'Casque', l: [{ f: 'casque', t: { m: 'camouflage', c: BME } }], bord: [1.45, 0.12] },
    { id: 'bandeau-rouge', nom: 'Bandeau', l: [{ f: 'bandeau', t: { c: ['#d5202c'] } }] },
    { id: 'durag', nom: 'Durag', l: [{ f: 'durag', t: { c: ['#1f1f24'], rug: 0.4 } }], bord: [1.427, 0.3] },
    { id: 'cowboy', nom: 'Chapeau de cow-boy', l: [{ f: 'cowboy', t: { m: 'cuir', c: ['#a5642c'], rug: 0.75 } }], bord: [1.452, 0.08] },
    { id: 'sorcier', nom: 'Chapeau de sorcier', l: [{ f: 'sorcier', t: { c: ['#3f2a93'] } }], bord: [1.452, 0.08] },
    { id: 'toque', nom: 'Toque de chef', l: [{ f: 'toque', t: { c: ['#f6f5f1'] } }], bord: [1.447, 0.1] },
    { id: 'bonnet-noel', nom: 'Bonnet de Noël', l: [{ f: 'pere-noel', t: { c: ['#c0202b'] } }, { f: 'pere-noel-fourrure', t: { c: ['#f6f3ec'] } }], bord: [1.42, 0.17] },
    { id: 'couronne', nom: 'Couronne', l: [{ f: 'couronne', t: { m: 'metal', c: ['#e6ab2e'] } }] },
    { id: 'casque-audio', nom: 'Casque audio', l: [{ f: 'casque-audio', t: { c: ['#26262c'], rug: 0.4 } }] },
  ],
  lunettes: [
    { id: 'rien', nom: 'Rien', l: [] },
    { id: 'aviateur', nom: 'Aviateur', l: [{ f: 'aviateur', t: { m: 'metal', c: ['#d9a93a'] } }, { f: 'aviateur-verres', t: { c: ['#17181c'] }, verre: '#15161a' }] },
    { id: 'carrees-noires', nom: 'Lunettes noires', l: [{ f: 'carrees', t: { c: ['#17171a'], rug: 0.3 } }, { f: 'carrees-verres', t: { c: ['#17181c'] }, verre: '#101114' }] },
    { id: 'rondes', nom: 'Lunettes de vue', l: [{ f: 'rondes', t: { c: ['#2a2320'], rug: 0.35 } }, { f: 'rondes-verres', t: { c: ['#ffffff'] }, verre: '' }] },
    { id: 'coeurs', nom: 'Cœurs', l: [{ f: 'coeurs', t: { c: ['#ff3d77'], rug: 0.3 } }, { f: 'coeurs-verres', t: { c: ['#ff86ab'] }, verre: '#e0447a' }] },
    { id: 'ski', nom: 'Masque balistique', l: [{ f: 'ski', t: { c: ['#2b2c26'] } }, { f: 'ski-verres', t: { c: ['#b8651b'] }, verre: '#8a4a14' }] },
  ],
  cheveux: [
    { id: 'raie', nom: 'Raie sur le côté', l: [{ f: 'cheveux-raie', t: { m: 'cheveux', c: ['#2a2220'] } }] },
    { id: 'boucles', nom: 'Bouclés', l: [{ f: 'cheveux-boucles', t: { m: 'cheveux', c: ['#4b2a1c'] } }] },
    { id: 'court', nom: 'Tondus', l: [{ f: 'cheveux-court', t: { m: 'cheveux', c: ['#2e2623'], rug: 0.9 } }] },
    { id: 'crete', nom: 'Crête', l: [{ f: 'cheveux-crete', t: { m: 'cheveux', c: ['#ee6a20'] } }] },
    { id: 'long', nom: 'Longs', l: [{ f: 'cheveux-long', t: { m: 'cheveux', c: ['#3a2519'] } }] },
    { id: 'blond', nom: 'Blonds sur le côté', l: [{ f: 'cheveux-raie', t: { m: 'cheveux', c: ['#d6a452'] } }] },
    { id: 'chauve', nom: 'Rasé', l: [] },
  ],
  accessoires: [
    { id: 'rien', nom: 'Rien', l: [] },
    { id: 'gilet', nom: 'Gilet pare-balles', l: [{ f: 'gilet', t: { c: ['#8f7647'] } }] },
    { id: 'gilet-noir', nom: 'Gilet lesté', l: [{ f: 'gilet', t: { c: ['#26272b'] } }] },
    { id: 'haltere', nom: 'Haltère', l: [{ f: 'haltere', t: { c: ['#2c2d32'], rug: 0.45 }, double: true }] },
    { id: 'shaker', nom: 'Shaker', l: [{ f: 'shaker', t: { c: ['#ff7a14'], rug: 0.35 }, main: 'D' }] },
    { id: 'chaine', nom: 'Chaîne en or', l: [{ f: 'chaine', t: { m: 'metal', c: ['#e6ab2e'] } }] },
    { id: 'serviette', nom: 'Serviette', l: [{ f: 'serviette', t: { c: ['#f3f1ec'] } }] },
    { id: 'ceinture', nom: 'Ceinture de force', l: [{ f: 'ceinture', t: { m: 'cuir', c: ['#6d3f1f'] } }] },
    { id: 'gants', nom: 'Gants de boxe', l: [{ f: 'gants', t: { m: 'cuir', c: ['#c8202b'] }, double: true }] },
    { id: 'montre', nom: 'Montre', l: [{ f: 'montre', t: { c: ['#1d1d21'], rug: 0.3 } }] },
  ],
}

export type Habits = Record<Rayon, string>
export interface Look { perso: Perso; habits: Habits; fond: string }

const h = (hauts: string, bas: string, chaussures: string, x: Partial<Habits> = {}): Partial<Habits> => ({ hauts, bas, chaussures, chapeaux: 'rien', lunettes: 'rien', accessoires: 'rien', ...x })
export interface Tenue { id: string; nom: string; famille: string; habits: Partial<Habits> }
export const TENUES: Tenue[] = [
  { id: 'treillis', nom: 'Treillis', famille: 'Militaire', habits: h('treillis-haut', 'treillis-bas', 'rangers-sable') },
  { id: 'combat', nom: 'Combat', famille: 'Militaire', habits: h('treillis-haut', 'treillis-bas', 'rangers-sable', { accessoires: 'gilet', chapeaux: 'casque-lourd' }) },
  { id: 'beret', nom: 'Béret', famille: 'Militaire', habits: h('treillis-haut', 'treillis-bas', 'rangers-noires', { chapeaux: 'beret' }) },
  { id: 'entrainement', nom: 'Entraînement', famille: 'Militaire', habits: h('tshirt-camo', 'cargo-olive', 'rangers-sable') },
  { id: 'salle', nom: 'Salle', famille: 'Sport', habits: h('debardeur-noir', 'short-noir', 'baskets-noires') },
  { id: 'muscu', nom: 'Prise de masse', famille: 'Sport', habits: h('stringer-rouge', 'jogging-gris', 'baskets-blanches', { accessoires: 'haltere' }) },
  { id: 'force', nom: 'Force', famille: 'Sport', habits: h('tshirt-fonte', 'short-noir', 'baskets-rouges', { accessoires: 'ceinture' }) },
  { id: 'boxe', nom: 'Boxe', famille: 'Sport', habits: h('debardeur-blanc', 'short-boxe', 'baskets-rouges', { accessoires: 'gants', chapeaux: 'bandeau-rouge' }) },
  { id: 'judo', nom: 'Judo', famille: 'Sport', habits: h('kimono-blanc', 'pantalon-blanc', 'pieds-nus') },
  { id: 'basket', nom: 'Basket', famille: 'Sport', habits: h('basket', 'short-noir', 'baskets-blanches') },
  { id: 'foot-bleu', nom: 'Foot bleu', famille: 'Foot', habits: h('foot-bleu', 'short-bleu', 'baskets-turquoise') },
  { id: 'foot-raye', nom: 'Foot rayé', famille: 'Foot', habits: h('foot-raye', 'short-bleu', 'baskets-turquoise') },
  { id: 'foot-blanc', nom: 'Foot blanc', famille: 'Foot', habits: h('foot-blanc', 'short-blanc', 'baskets-turquoise') },
  { id: 'demizip', nom: 'Demi-zip', famille: 'Ville', habits: h('demizip-noir', 'pantalon-noir', 'baskets-blanches') },
  { id: 'tech', nom: 'Tech', famille: 'Ville', habits: h('capuche-tech', 'jogging-noir', 'baskets-noires', { chapeaux: 'casque-audio' }) },
  { id: 'jean', nom: 'Jean et débardeur', famille: 'Ville', habits: h('debardeur-noir', 'jean-large', 'baskets-blanches') },
  { id: 'patron', nom: 'Patron', famille: 'Ville', habits: h('costume-bleu', 'costume-bas', 'rangers-noires', { lunettes: 'carrees-noires' }) },
  { id: 'mariniere', nom: 'Marinière', famille: 'Ville', habits: h('mariniere', 'pantalon-blanc', 'baskets-blanches', { chapeaux: 'beret' }) },
  { id: 'plage', nom: 'Plage', famille: 'Ville', habits: h('chemise-fleurs', 'short-plage', 'claquettes', { lunettes: 'aviateur', chapeaux: 'bob' }) },
  { id: 'qamis', nom: 'Qamis', famille: 'Du monde', habits: h('qamis-blanc', 'pantalon-blanc', 'claquettes') },
  { id: 'djellaba', nom: 'Djellaba', famille: 'Du monde', habits: h('djellaba', 'pantalon-blanc', 'claquettes') },
  { id: 'kimono', nom: 'Kimono à vagues', famille: 'Du monde', habits: h('kimono-bleu', 'pantalon-noir', 'claquettes') },
  { id: 'chef', nom: 'Chef', famille: 'Déguisements', habits: h('cuisinier', 'pantalon-noir', 'baskets-noires', { chapeaux: 'toque' }) },
  { id: 'cowboy', nom: 'Cow-boy', famille: 'Déguisements', habits: h('polo-vert', 'jean-large', 'rangers-sable', { chapeaux: 'cowboy' }) },
  { id: 'sorcier', nom: 'Sorcier', famille: 'Déguisements', habits: h('kimono-bleu', 'pantalon-noir', 'rangers-noires', { chapeaux: 'sorcier', lunettes: 'rondes' }) },
  { id: 'noel', nom: 'Noël', famille: 'Déguisements', habits: h('noel-haut', 'pantalon-rouge', 'rangers-noires', { chapeaux: 'bonnet-noel' }) },
  { id: 'roi', nom: 'Roi de la salle', famille: 'Déguisements', habits: h('costume-noir', 'pantalon-noir', 'rangers-noires', { chapeaux: 'couronne', accessoires: 'chaine' }) },
]

const complet = (t: string, cheveux: string): Habits => ({ ...(TENUES.find((x) => x.id === t)!.habits as Habits), cheveux })
export const LOOK_DEFAUT: Record<Perso, Look> = {
  livio: { perso: 'livio', habits: complet('treillis', 'raie'), fond: 'base' },
  rato: { perso: 'rato', habits: complet('jean', 'boucles'), fond: 'plage' },
}
export const article = (r: Rayon, id: string): Article => RAYONS[r].find((a) => a.id === id) ?? RAYONS[r][0]!

export const PERSOS: { v: Perso; nom: string }[] = [{ v: 'livio', nom: 'Livio' }, { v: 'rato', nom: 'Rato' }]
