import type { Os } from './os.ts'
import type { Coutures, Tissu } from './matieres.ts'
import { EXCLUSIFS, TENUES_EXCLUSIVES } from './exclusifs.ts'

export type Perso = 'livio' | 'rato'
export type Rayon = 'hauts' | 'bas' | 'chaussures' | 'chapeaux' | 'lunettes' | 'cheveux' | 'couleurs' | 'barbe' | 'accessoires' | 'mains'

/** Morceau 3D : fichier de public/mascottes et matière. `double` : même pièce des deux côtés. */
export interface Morceau { f: string; t: Tissu; double?: boolean; verre?: string; main?: 'G' | 'D'; os?: Os; /** Une pièce par visage : `-livio` ou `-rato` s'ajoute au nom. */ visage?: boolean }
export interface Article {
  id: string
  nom: string
  l: Morceau[]
  /** Parties du corps cachées par l'article, voir `ZONES` dans mascotte.ts. */
  cache?: number[]
  /** Les cheveux s'arrêtent sous ce plan : hauteur devant l'axe, pente. */
  bord?: [number, number]
  /** Couleur donnée aux cheveux, à la barbe et aux sourcils. */
  teinte?: string
  /** Haut du chapeau, en mètres : le cadrage recule pour le montrer entier. */
  sommet?: number
  /** Barbe rase : part de peau qui se voit au travers. */
  fond?: number
}

/** Où tombent les coutures de chaque forme : hauteur de l'ourlet, longueur de manche depuis l'épaule. */
const c = (bas: number, manche = 0): Coutures => ({ bas, manche }), j = (bas: number): Coutures => ({ bas, manche: 0, jambe: true })
export const COUTURES: Record<string, Coutures> = {
  debardeur: c(0.575), stringer: c(0.575), tshirt: c(0.56, 0.125), compression: c(0.565, 0.305), sweat: c(0.59, 0.28), capuche: c(0.59, 0.28), veste: c(0.52, 0.305), chemise: c(0.545, 0.135), polo: c(0.56, 0.118), demizip: c(0.555, 0.28), costume: c(0.505, 0.303), tunique: c(0.115, 0.303), kimono: c(0.33, 0.303),
  blouson: c(0.59, 0.28), perfecto: c(0.6, 0.303), doudoune: c(0.56), 'sans-manches': c(0.565), 'chemise-longue': c(0.545, 0.28), roule: c(0.59, 0.28),
  salopette: j(0.034), legging: j(0.07), cycliste: j(0.37), jean: j(0.032), droit: j(0.042), jogging: j(0.075), treillis: j(0.12), short: j(0.345), bermuda: j(0.24), evase: j(0.03),
}

const TRONC = 0, HB = 1, BB = 2, AB = 3, HC = 4, BC = 5, MO = 6, PI = 7, CH = 8, VE = 10
const TS = [TRONC, VE, HB], ML = [TRONC, VE, HB, BB, AB], DB = [VE]
const haut = (id: string, nom: string, f: string, t: Tissu, cache: number[]): Article => ({ id, nom, l: [{ f, t }], cache })
/** Qamis aux couleurs d'un club, nommé par sa ville : ni blason, ni marque. Couleurs : fond, motif, liserés, numéro. */
const qamis = (id: string, nom: string, numero: string, c: [string, string, string, string], m: Tissu['m'] = 'uni'): Article => haut(`qamis-${id}`, `Qamis ${nom}`, 'tunique', { m, c, d: 'maillot', numero }, [...ML, HC, BC])
const BME = ['#b39e74', '#59663a', '#7a4f2e', '#3f4526']

const LACETS = (chaussure: string, couleur: string) => ({ f: `${chaussure}-lacets`, t: { c: [couleur], rug: 0.8 } })
const capuche = (id: string, nom: string, couleur: string, cordon: string, t: Partial<Tissu> = {}): Article => ({ id, nom, l: [{ f: 'capuche', t: { c: [couleur, cordon], ...t } }, { f: 'capuche-cordons', t: { c: [cordon] } }], cache: ML })
const bas = (id: string, nom: string, f: string, t: Tissu, cache: number[] = [HC, BC, MO], cordon?: string): Article => ({ id, nom, l: [{ f, t }, ...(cordon ? [{ f: 'cordon-bas', t: { c: [cordon] } }] : [])], cache })
/** Une paire : tige, semelle, lacets. */
const paire = (id: string, nom: string, f: string, c: [string, string, string, string?], semelle: string, x: Partial<Tissu> = {}, cache = [PI]): Article => ({ id, nom, l: [{ f, t: { c: [c[0], c[2], c[1], c[3] ?? c[1]], d: 'panneaux', ...x } }, { f: `${f}-semelle`, t: { c: [semelle] } }, LACETS(f, c[2])], cache })
const simple = (id: string, nom: string, f: string, t: Tissu, x: Partial<Morceau> = {}): Article => ({ id, nom, l: [{ f, t, ...x }] })
const NOIR = '#1f1e22', CREME = '#f1efea', ACIER = '#b9bfc8', OR = '#e6ab2e', FIL = '#d69a52'
const RIEN: Article = { id: 'rien', nom: 'Rien', l: [] }
const lunettes = (id: string, nom: string, f: string, t: Tissu, verre: string): Article => ({ id, nom, l: [{ f, t }, { f: `${f}-verres`, t: { c: ['#ffffff'] }, verre }] })
const poil = (id: string, nom: string, f: string, couleur: string, rug?: number): Article => ({ id, nom, l: [{ f, t: { m: 'cheveux', c: [couleur], ...(rug ? { rug } : {}) } }] })
const barbe = (id: string, nom: string): Article => ({ id, nom, l: [{ f: id, t: { m: 'cheveux', c: ['#2a2220'], rug: 0.8 }, visage: true }] })

export const RAYONS: Record<Rayon, Article[]> = {
  hauts: [
    haut('debardeur-noir', 'Débardeur noir', 'debardeur', { c: ['#1d1c20'] }, DB),
    haut('debardeur-blanc', 'Débardeur blanc', 'debardeur', { m: 'cotes', c: [CREME] }, DB),
    haut('debardeur-etoiles', 'Débardeur étoilé', 'debardeur', { m: 'etoiles', c: ['#1b2a5c', '#f3f1ec'] }, DB),
    haut('stringer-rouge', 'Stringer', 'stringer', { c: ['#d5202c'] }, DB),
    haut('stringer-noir', 'Stringer « Lourd »', 'stringer', { c: [NOIR, '#ff7a14'], imprime: 'LOURD' }, DB),
    { id: 'torse-nu', nom: 'Torse nu', l: [] },
    haut('tshirt-blanc', 'T-shirt blanc', 'tshirt', { c: [CREME] }, TS),
    haut('tshirt-noir', 'T-shirt noir', 'tshirt', { c: [NOIR] }, TS),
    haut('tshirt-gris', 'T-shirt à poche', 'tshirt', { c: ['#85888f', '#6d7077', '#d9dade'], d: 'poche' }, TS),
    haut('tshirt-fonte', 'T-shirt Rato Track', 'tshirt', { c: ['#1f1e22', '#ff7a14'], imprime: 'RATO\nTRACK' }, TS),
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
    haut('compression', 'Compression', 'compression', { c: ['#1a2136'], rug: 0.64 }, ML),
    haut('sweat-gris', 'Sweat gris', 'sweat', { c: ['#8d9096'] }, ML),
    haut('sweat-serie', 'Sweat « Une de plus »', 'sweat', { c: ['#26345e', '#f3f1ec'], imprime: 'UNE DE\nPLUS' }, ML),
    haut('tshirt-excuse', 'T-shirt « Zéro excuse »', 'tshirt', { c: ['#b3202b', '#f7f3ea'], imprime: 'ZÉRO\nEXCUSE' }, TS),
    haut('tshirt-flammes', 'T-shirt à flammes', 'tshirt', { m: 'flammes', c: ['#19181b', '#d2341c', '#ff8a1f', '#ffd64a'] }, TS),
    haut('tshirt-leopard', 'T-shirt léopard', 'tshirt', { m: 'leopard', c: ['#d9a55c', '#2b1a10', '#a8682c'] }, TS),
    haut('compression-rouge', 'Compression rouge', 'compression', { c: ['#a91d2a'], rug: 0.64 }, ML),
    haut('compression-bleue', 'Compression bleue', 'compression', { c: ['#1f56b8'], rug: 0.64 }, ML),
    { ...capuche('capuche-tech', 'Veste à capuche', '#3a3d45', '#20222a', { d: 'zip' }) },
    capuche('capuche-orange', 'Sweat à capuche orange', '#f0661c', '#fff3e2'),
    capuche('capuche-noire', 'Sweat à capuche noir', '#232227', '#f1efea', { imprime: '\nRATO TRACK' }),
    capuche('capuche-verte', 'Sweat à capuche sapin', '#1f4a38', '#e9dfc6'),
    capuche('capuche-rose', 'Sweat à capuche rose', '#e58fa8', '#ffffff'),
    haut('demizip-noir', 'Demi-zip noir', 'demizip', { c: ['#3c3e45', '#26272c'], d: 'zip' }, ML),
    haut('blouson-jaune', 'Coupe-vent jaune', 'sweat', { c: ['#f3c019', '#1f56b8'], d: 'zip', rug: 0.5 }, ML),
    haut('teddy-bleu', 'Teddy bleu', 'blouson', { c: ['#1c2f66', '#efe9da', '#f3f1ec'], d: 'teddy' }, ML),
    haut('teddy-rouge', 'Teddy bordeaux', 'blouson', { c: ['#7b1a2b', '#e9e0cd', '#e6ab2e'], d: 'teddy' }, ML),
    haut('perfecto', 'Blouson en cuir', 'perfecto', { m: 'cuir', c: ['#26262b'], d: 'biker' }, ML),
    haut('perfecto-marron', 'Blouson en cuir marron', 'perfecto', { m: 'cuir', c: ['#6b4226'], d: 'biker' }, ML),
    haut('doudoune-noire', 'Doudoune noire', 'doudoune', { c: ['#24252b', '#101114'], d: 'zip', rug: 0.38 }, ML),
    haut('doudoune-orange', 'Doudoune orange', 'doudoune', { c: ['#f06a1c', '#26262b'], d: 'zip', rug: 0.38 }, ML),
    { id: 'sans-manches', nom: 'Doudoune sans manches', l: [{ f: 'compression', t: { c: ['#e9e6df'], rug: 0.8 } }, { f: 'sans-manches', t: { c: ['#2a3a2f', '#161d18'], d: 'zip', rug: 0.42 } }], cache: ML },
    haut('pull-roule', 'Pull à col roulé', 'roule', { m: 'tricot', c: ['#e7dcc4'] }, ML),
    haut('pull-rouge', 'Pull en laine rouge', 'roule', { m: 'tricot', c: ['#a92431'] }, ML),
    haut('chemise-blanche', 'Chemise blanche', 'chemise-longue', { c: ['#f4f4f2', '#d9d9d4'] }, ML),
    haut('chemise-carreaux', 'Chemise à carreaux', 'chemise-longue', { m: 'carreaux', c: ['#b7252c', '#241a1c', '#f0d9b8'] }, ML),
    haut('chemise-verte', 'Chemise de bûcheron', 'chemise-longue', { m: 'carreaux', c: ['#2f6a4a', '#14251c', '#e8dcc0'] }, ML),
    haut('chemise-jean', 'Chemise en jean', 'chemise-longue', { m: 'denim', c: ['#5a83b5', FIL] }, ML),
    haut('chemise-flamants', 'Chemise de plage noire', 'chemise', { m: 'fleurs', c: ['#1b1d26', '#ff6f91', '#38c0a8', '#ffd23f'] }, TS),
    haut('treillis-haut', 'Veste de treillis', 'veste', { m: 'camouflage', c: BME, d: 'treillis' }, ML),
    haut('costume-bleu', 'Veste de costume', 'costume', { c: ['#1f2f63', '#f3f3f1', '#c0202e'], d: 'costume' }, ML),
    haut('costume-noir', 'Smoking', 'costume', { c: ['#19191d', '#f3f3f1', '#19191d'], d: 'costume' }, ML),
    haut('cuisinier', 'Veste de cuisine', 'veste', { c: ['#f4f3ef', '#2a2a2e'], d: 'boutons' }, ML),
    haut('noel-haut', 'Manteau rouge', 'veste', { c: ['#c0202b', '#f4f1ea'], d: 'zip' }, ML),
    haut('kimono-blanc', 'Kimono de judo', 'kimono', { c: ['#f1efe8', '#17171a', '#e2dfd5', '#f1efe8'], d: 'croise' }, ML),
    haut('kimono-bleu', 'Kimono à vagues', 'kimono', { m: 'vague', c: ['#223a78', '#c0202e', '#f3efe4', '#f3efe4'], d: 'croise' }, ML),
    haut('qamis-blanc', 'Qamis blanc', 'tunique', { c: ['#f3f1ec', '#d8d3c8'], d: 'lin' }, [...ML, HC, BC]),
    haut('djellaba', 'Djellaba', 'tunique', { m: 'raye-fin', c: ['#cdbf9f', '#8f7c57'], d: 'lin' }, [...ML, HC, BC]),
    qamis('barcelone', 'Barcelone', '10', ['#1c3f94', '#a3123f', '#f4c21b', '#f4c21b'], 'bandes'),
    qamis('madrid', 'Madrid blanc', '7', ['#f6f5f1', '#f6f5f1', '#c9a037', '#1b2550']),
    qamis('madrid-rouge', 'Madrid rouge et blanc', '9', ['#cb2030', '#f4f2ee', '#22387f', '#22387f'], 'bandes'),
    qamis('paris', 'Paris', '10', ['#152a55', '#d3202f', '#f4f2ee', '#f4f2ee'], 'centrale'),
    qamis('marseille', 'Marseille', '9', ['#f6f5f1', '#f6f5f1', '#2fa4dc', '#2fa4dc']),
    qamis('munich', 'Munich', '9', ['#d0112b', '#d0112b', '#f6f5f1', '#f6f5f1']),
    qamis('dortmund', 'Dortmund', '11', ['#fbd913', '#17171a', '#17171a', '#17171a'], 'manches'),
    qamis('turin', 'Turin', '10', ['#f4f2ee', '#17171a', '#17171a', '#d9a520'], 'bandes'),
    qamis('milan-rouge', 'Milan rouge et noir', '3', ['#17171a', '#c51b2c', '#17171a', '#f6f5f1'], 'bandes'),
    qamis('milan-bleu', 'Milan bleu et noir', '8', ['#17171a', '#1b57b0', '#17171a', '#f6f5f1'], 'bandes'),
    qamis('manchester-rouge', 'Manchester rouge', '7', ['#c9141f', '#c9141f', '#17171a', '#f6f5f1']),
    qamis('manchester-ciel', 'Manchester ciel', '9', ['#7fbce6', '#7fbce6', '#f6f5f1', '#1b2550']),
    qamis('liverpool', 'Liverpool', '11', ['#b50f26', '#b50f26', '#f1d9a6', '#f1d9a6']),
    qamis('londres-rouge', 'Londres rouge et blanc', '14', ['#d5121e', '#f6f5f1', '#1b2550', '#f6f5f1'], 'manches'),
    qamis('londres-bleu', 'Londres bleu', '8', ['#153c9c', '#153c9c', '#f6f5f1', '#f6f5f1']),
  ],
  bas: [
    bas('jean-large', 'Jean large', 'jean', { m: 'denim', c: ['#41699f', FIL], d: 'jean' }),
    bas('jean-clair', 'Jean clair', 'jean', { m: 'denim', c: ['#8fb1d3', '#e8c58e'], d: 'jean' }),
    bas('jean-noir', 'Jean noir', 'droit', { m: 'denim', c: ['#33343b', '#6f7079'], d: 'jean' }),
    bas('jean-brut', 'Jean brut', 'droit', { m: 'denim', c: ['#25365a', FIL], d: 'jean' }),
    bas('jean-dechire', 'Jean déchiré', 'droit', { m: 'denim', c: ['#5b82b4', FIL], d: 'dechire' }),
    bas('salopette', 'Salopette', 'salopette', { m: 'denim', c: ['#3b5f94', FIL], d: 'dechire' }),
    bas('jogging-noir', 'Jogging noir', 'jogging', { c: ['#212126', CREME], d: 'cotes-jambe' }, [HC, BC, MO], CREME),
    bas('jogging-gris', 'Jogging gris', 'jogging', { c: ['#8d9096'] }, [HC, BC, MO], CREME),
    bas('jogging-bleu', 'Jogging bleu', 'jogging', { c: ['#1f3f8f', '#ffd23f'], d: 'cotes-jambe' }, [HC, BC, MO], CREME),
    bas('jogging-orange', 'Jogging orange', 'jogging', { c: ['#f0661c'] }, [HC, BC, MO], '#fff3e2'),
    bas('legging', 'Collant de sport', 'legging', { c: ['#1c1d24'], rug: 0.5 }),
    { id: 'collant-short', nom: 'Short sur collant', l: [{ f: 'legging', t: { c: ['#1c1d24'], rug: 0.5 } }, { f: 'short', t: { c: ['#7a7d85', '#ff7a14'], d: 'cotes-jambe' } }, { f: 'cordon-bas', t: { c: [CREME] } }], cache: [HC, BC, MO] },
    bas('cycliste', 'Cuissard', 'cycliste', { c: ['#1c1d24'], rug: 0.5 }, [HC]),
    bas('pantalon-noir', 'Pantalon noir', 'droit', { c: ['#212126'] }),
    bas('treillis-bas', 'Pantalon de treillis', 'treillis', { m: 'camouflage', c: BME }, [HC, BC]),
    bas('cargo-olive', 'Cargo olive', 'treillis', { c: ['#4c5831'] }, [HC, BC]),
    bas('cargo-noir', 'Cargo noir', 'treillis', { c: ['#25262b'] }, [HC, BC]),
    bas('cargo-sable', 'Cargo sable', 'treillis', { c: ['#b89a6a'] }, [HC, BC]),
    bas('costume-bas', 'Pantalon de costume', 'droit', { c: ['#1f2f63'] }),
    bas('short-noir', 'Short noir', 'short', { c: ['#212126', '#ff7a14'], d: 'cotes-jambe' }, [HC], CREME),
    bas('short-blanc', 'Short blanc', 'short', { c: [CREME, '#c99a2e'], d: 'cotes-jambe' }, [HC], '#c99a2e'),
    bas('short-bleu', 'Short bleu', 'short', { c: ['#16235f', '#d8203a'], d: 'cotes-jambe' }, [HC], CREME),
    bas('short-orange', 'Short orange', 'short', { c: ['#f0661c', '#212126'], d: 'cotes-jambe' }, [HC], '#212126'),
    bas('short-camo', 'Short camouflage', 'bermuda', { m: 'camouflage', c: BME }, [HC, BC]),
    bas('short-jean', 'Short en jean', 'bermuda', { m: 'denim', c: ['#6b92c0', FIL], d: 'jean' }, [HC, BC]),
    bas('short-boxe', 'Short de boxe', 'bermuda', { c: ['#c8202b', '#ffd25a'], d: 'cotes-jambe', rug: 0.4 }, [HC, BC]),
    bas('short-plage', 'Short de plage', 'bermuda', { m: 'fleurs', c: ['#ff7a4d', '#fff3d6', '#ffd23f', '#1a9f9a'] }, [HC, BC], CREME),
    bas('pantalon-blanc', 'Pantalon blanc', 'droit', { c: ['#efede6'] }),
    bas('pantalon-rouge', 'Pantalon rouge', 'droit', { c: ['#c0202b'] }),
    bas('pantalon-cuir', 'Pantalon en cuir', 'droit', { m: 'cuir', c: ['#232328'] }),
    bas('pyjama', 'Pyjama étoilé', 'jogging', { m: 'etoiles', c: ['#2f4a8f', '#ffe08a'] }, [HC, BC, MO], '#ffe08a'),
    bas('kilt', 'Kilt', 'kilt', { m: 'carreaux', c: ['#8c1f2b', '#17351f', '#f0d9a0'] }, []),
  ],
  chaussures: [
    paire('baskets-blanches', 'Baskets blanches', 'baskets', ['#f0efec', '#dcdbd6', '#ffffff', '#c9c8c2'], '#f7f6f2'),
    paire('baskets-rouges', 'Baskets rouges', 'baskets', ['#d5202c', '#a81722', '#ffffff', '#ffffff'], '#f5f3ee'),
    paire('baskets-noires', 'Baskets noires', 'baskets', ['#222226', '#34343a', '#ff7a14', '#ff7a14'], '#f5f3ee'),
    paire('baskets-turquoise', 'Crampons turquoise', 'baskets', ['#17b9c4', '#0f7f8a', '#ffffff', '#ffffff'], '#17343a'),
    paire('running', 'Chaussures de course', 'baskets', ['#ff5a1f', '#ffb11a', '#1b1c22', '#1b1c22'], '#d8ff3e'),
    paire('retro', 'Baskets rétro', 'baskets', ['#e9e1cf', '#2f6a4a', '#fdfaf2', '#2f6a4a'], '#e2c99a', { m: 'suede' }),
    paire('montantes-noires', 'Montantes en toile', 'montantes', ['#212126', CREME, CREME, '#212126'], '#f7f6f2', {}, [PI, CH, MO]),
    paire('montantes-rouges', 'Montantes de basket', 'montantes', ['#f3f1ec', '#c8202b', '#1f1e22', '#1f1e22'], '#c8202b', {}, [PI, CH, MO]),
    paire('haltero', 'Chaussures d’haltéro', 'haltero', ['#1f56b8', '#173f88', '#ffffff', '#ffffff'], '#c89a62'),
    { id: 'rangers-sable', nom: 'Rangers sable', l: [{ f: 'rangers', t: { m: 'suede', c: ['#a37c48', '#5d4425'] } }, { f: 'rangers-semelle', t: { c: ['#3b2d1b'] } }, LACETS('rangers', '#6b5030')], cache: [PI, CH, MO] },
    { id: 'rangers-noires', nom: 'Rangers noires', l: [{ f: 'rangers', t: { m: 'cuir', c: ['#232327'] } }, { f: 'rangers-semelle', t: { c: ['#141416'] } }, LACETS('rangers', '#0e0e10')], cache: [PI, CH, MO] },
    { id: 'rangers-marron', nom: 'Bottines marron', l: [{ f: 'rangers', t: { m: 'cuir', c: ['#8a4f26'] } }, { f: 'rangers-semelle', t: { c: ['#e0c79a'] } }, LACETS('rangers', '#e8c27a')], cache: [PI, CH, MO] },
    { id: 'bottes', nom: 'Santiags', l: [{ f: 'bottes', t: { m: 'cuir', c: ['#7a4524'] } }, { f: 'bottes-semelle', t: { c: ['#2e1c10'], rug: 0.5 } }], cache: [PI, CH, MO] },
    { id: 'mocassins', nom: 'Mocassins', l: [{ f: 'mocassins', t: { m: 'cuir', c: ['#4a2614'], rug: 0.32 } }, { f: 'mocassins-semelle', t: { c: ['#17110d'] } }], cache: [PI] },
    { id: 'claquettes', nom: 'Claquettes', l: [{ f: 'claquettes', t: { c: ['#26262b'] } }, { f: 'claquettes-semelle', t: { c: ['#17171a'] } }] },
    { id: 'claquettes-chaussettes', nom: 'Claquettes-chaussettes', l: [{ f: 'chaussettes', t: { c: [CREME] } }, { f: 'claquettes', t: { c: ['#1f56b8'] } }, { f: 'claquettes-semelle', t: { c: ['#143a7d'] } }], cache: [PI, CH, MO] },
    { id: 'chaussettes', nom: 'Chaussettes', l: [{ f: 'chaussettes', t: { c: ['#d5202c'] } }], cache: [PI, CH, MO] },
    { id: 'pieds-nus', nom: 'Pieds nus', l: [] },
  ],
  chapeaux: [
    RIEN,
    { ...simple('casquette-noire', 'Casquette', 'casquette', { c: ['#222226'] }), bord: [1.427, 0.29] },
    { ...simple('casquette-orange', 'Casquette orange', 'casquette', { c: ['#f0661c'] }), bord: [1.427, 0.29] },
    { ...simple('casquette-camo', 'Casquette camouflage', 'casquette', { m: 'camouflage', c: BME }), bord: [1.427, 0.29] },
    { ...simple('casquette-envers', 'Casquette à l’envers', 'casquette-envers', { c: ['#d5202c'] }), bord: [1.422, 0.3] },
    { ...simple('bob', 'Bob', 'bob', { c: ['#e9e4d6'] }), bord: [1.482, 0.05] },
    { ...simple('bob-leopard', 'Bob léopard', 'bob', { m: 'leopard', c: ['#d9a55c', '#2b1a10', '#a8682c'] }), bord: [1.482, 0.05] },
    { id: 'bonnet-orange', nom: 'Bonnet à pompon', l: [{ f: 'bonnet', t: { m: 'cotes', c: ['#ee6a20'] } }, { f: 'pompon', t: { c: ['#f6f1e6'] } }], bord: [1.425, 0.3], sommet: 1.77 },
    { ...simple('bonnet-vert', 'Bonnet docker', 'bonnet', { m: 'cotes', c: ['#23573a'] }), bord: [1.425, 0.3] },
    { ...simple('bonnet-noir', 'Bonnet noir', 'bonnet', { m: 'cotes', c: ['#26262b'] }), bord: [1.425, 0.3] },
    { ...simple('beret', 'Béret', 'beret', { m: 'suede', c: ['#1c1d24'] }), bord: [1.432, 0.2] },
    { ...simple('casque-lourd', 'Casque', 'casque', { m: 'camouflage', c: BME }), bord: [1.45, 0.12] },
    { ...simple('chantier', 'Casque de chantier', 'chantier', { c: ['#ffc21a'], rug: 0.35 }), bord: [1.462, 0.1] },
    simple('bandeau-rouge', 'Bandeau', 'bandeau', { c: ['#d5202c'] }),
    simple('bandeau-blanc', 'Bandeau éponge', 'bandeau', { m: 'suede', c: [CREME] }),
    { ...simple('durag', 'Durag', 'durag', { c: ['#1f1f24'], rug: 0.4 }), bord: [1.427, 0.3] },
    { ...simple('bandana', 'Bandana', 'durag', { m: 'pois', c: ['#c0202b', '#f6f3ec'] }), bord: [1.427, 0.3] },
    { ...simple('cowboy', 'Chapeau de cow-boy', 'cowboy', { m: 'cuir', c: ['#a5642c'], rug: 0.75 }), bord: [1.452, 0.08] },
    { id: 'paille', nom: 'Chapeau de paille', l: [{ f: 'paille', t: { c: ['#e6c47c'], rug: 0.95 } }, { f: 'paille-ruban', t: { c: ['#c0202b'] } }], bord: [1.452, 0.08] },
    { id: 'haut-de-forme', nom: 'Haut-de-forme', l: [{ f: 'haut-de-forme', t: { m: 'suede', c: ['#1b1b20'] } }, { f: 'haut-de-forme-ruban', t: { c: ['#8c1f2b'], rug: 0.4 } }], bord: [1.452, 0.08], sommet: 1.86 },
    { ...simple('sorcier', 'Chapeau de sorcier', 'sorcier', { m: 'etoiles', c: ['#3f2a93', '#ffd64a'] }), bord: [1.452, 0.08], sommet: 2.06 },
    { ...simple('toque', 'Toque de chef', 'toque', { c: ['#f6f5f1'] }), bord: [1.447, 0.1], sommet: 1.92 },
    { id: 'bonnet-noel', nom: 'Bonnet de Noël', l: [{ f: 'pere-noel', t: { m: 'suede', c: ['#c0202b'] } }, { f: 'pere-noel-fourrure', t: { m: 'suede', c: ['#f6f3ec'] } }], bord: [1.42, 0.17], sommet: 1.82 },
    { id: 'viking', nom: 'Casque à cornes', l: [{ f: 'viking', t: { m: 'metal', c: [ACIER] } }, { f: 'viking-cornes', t: { c: ['#efe3c4'], rug: 0.45 } }], bord: [1.462, 0.12], sommet: 1.77 },
    { ...simple('couronne', 'Couronne', 'couronne', { m: 'metal', c: [OR] }), sommet: 1.8 },
    simple('lauriers', 'Couronne de lauriers', 'lauriers', { m: 'metal', c: ['#dcae3c'] }),
    { ...simple('aureole', 'Auréole', 'aureole', { m: 'metal', c: ['#ffd75e'] }), sommet: 1.87 },
    { ...simple('lapin', 'Oreilles de lapin', 'lapin', { m: 'suede', c: ['#f3eeea'] }), sommet: 1.98 },
    simple('casque-audio', 'Casque audio', 'casque-audio', { c: ['#26262c'], rug: 0.4 }),
    simple('casque-audio-blanc', 'Casque audio blanc', 'casque-audio', { c: ['#eceae6'], rug: 0.35 }),
  ],
  lunettes: [
    RIEN,
    lunettes('aviateur', 'Aviateur', 'aviateur', { m: 'metal', c: ['#d9a93a'] }, '#15161a'),
    lunettes('aviateur-bleu', 'Aviateur bleu', 'aviateur', { m: 'metal', c: [ACIER] }, '#1f4f9f'),
    lunettes('carrees-noires', 'Lunettes noires', 'carrees', { c: ['#17171a'], rug: 0.3 }, '#101114'),
    lunettes('ecaille', 'Monture écaille', 'carrees', { m: 'leopard', c: ['#8a4f22', '#2b1a10', '#5a3216'], rug: 0.25 }, ''),
    lunettes('rondes', 'Lunettes de vue', 'rondes', { c: ['#2a2320'], rug: 0.35 }, ''),
    lunettes('rondes-rouges', 'Rondes rouges', 'rondes', { m: 'metal', c: ['#d9a93a'] }, '#b3202b'),
    lunettes('sport', 'Lunettes de vélo', 'sport', { c: ['#f2f1ee'], rug: 0.3 }, '#e0561a'),
    lunettes('coeurs', 'Cœurs', 'coeurs', { c: ['#ff3d77'], rug: 0.3 }, '#e0447a'),
    lunettes('etoiles', 'Étoiles', 'etoiles', { c: ['#ffc21a'], rug: 0.3 }, '#d98a10'),
    simple('pixels', 'Pixels', 'pixels', { c: ['#131316'], rug: 0.3 }),
    simple('cache-oeil', 'Cache-œil', 'cache-oeil', { m: 'cuir', c: ['#1b1b1f'] }),
    lunettes('ski', 'Masque balistique', 'ski', { c: ['#2b2c26'] }, '#8a4a14'),
  ],
  cheveux: [
    poil('raie', 'Raie sur le côté', 'cheveux-raie', '#2a2220'),
    poil('boucles', 'Bouclés', 'cheveux-boucles', '#4b2a1c'),
    poil('degrade', 'Dégradé', 'cheveux-degrade', '#2a2220', 0.75),
    poil('court', 'Tondus', 'cheveux-court', '#2e2623', 0.9),
    poil('crete', 'Crête', 'cheveux-crete', '#ee6a20'),
    poil('mulet', 'Mulet', 'cheveux-mulet', '#5a3a22'),
    poil('long', 'Longs', 'cheveux-long', '#3a2519'),
    poil('chignon', 'Chignon', 'cheveux-chignon', '#3a2519'),
    poil('tresses', 'Tresses', 'cheveux-tresses', '#1f1917'),
    poil('afro', 'Afro', 'cheveux-afro', '#2a1b14', 0.95),
    { id: 'chauve', nom: 'Rasé', l: [] },
  ],
  couleurs: [
    { id: 'naturel', nom: 'D’origine', l: [] },
    ...([['noir', 'Noir', '#1c1a1b'], ['brun', 'Brun', '#3a2519'], ['chatain', 'Châtain', '#6e4527'], ['blond', 'Blond', '#d6a452'], ['platine', 'Platine', '#eadfc6'], ['roux', 'Roux', '#b8501f'], ['gris', 'Gris', '#8f9298'], ['rouge', 'Rouge', '#c0202b'], ['orange', 'Orange', '#f0661c'], ['vert', 'Vert', '#2f9a56'], ['bleu', 'Bleu', '#2b62c9'], ['rose', 'Rose', '#ee6f9c']] as const).map(([id, nom, teinte]) => ({ id, nom, l: [], teinte })),
  ],
  barbe: [RIEN, { ...barbe('barbe-courte', 'Barbe courte'), fond: 0.32 }, barbe('barbe-pleine', 'Barbe pleine'), barbe('bouc', 'Bouc'), barbe('moustache', 'Moustache'), barbe('moustache-fine', 'Moustache relevée')],
  accessoires: [
    RIEN,
    simple('gilet', 'Gilet pare-balles', 'gilet', { c: ['#8f7647'] }),
    simple('gilet-noir', 'Gilet lesté', 'gilet', { c: ['#26272b'] }),
    simple('ceinture', 'Ceinture de force', 'ceinture', { m: 'cuir', c: ['#6d3f1f'] }),
    simple('serviette', 'Serviette', 'serviette', { m: 'suede', c: ['#f3f1ec'] }),
    simple('sac', 'Sac à dos', 'sac', { c: ['#2a3a2f'] }),
    simple('sac-orange', 'Sac à dos orange', 'sac', { c: ['#e8641c'] }),
    simple('banane', 'Sac banane', 'banane', { c: ['#26262b'], rug: 0.6 }),
    simple('chaine', 'Chaîne en or', 'chaine', { m: 'metal', c: [OR] }),
    simple('plaques', 'Plaques', 'plaques', { m: 'metal', c: [ACIER] }),
    { id: 'medaille', nom: 'Médaille d’or', l: [{ f: 'medaille-ruban', t: { c: ['#1f56b8'] } }, { f: 'medaille', t: { m: 'metal', c: [OR] } }] },
    simple('cravate', 'Cravate', 'cravate', { c: ['#8c1f2b'], rug: 0.5 }),
    simple('papillon', 'Nœud papillon', 'papillon', { c: ['#c0202b'], rug: 0.45 }),
    simple('echarpe', 'Écharpe', 'echarpe', { m: 'tricot', c: ['#c0202b'] }),
    simple('cape', 'Cape', 'cape', { c: ['#c8202b'], rug: 0.55 }),
    simple('ailes', 'Ailes', 'ailes', { c: ['#f7f5f0'] }),
  ],
  mains: [
    RIEN,
    simple('haltere', 'Haltères', 'haltere', { c: ['#2c2d32'], rug: 0.45 }, { double: true }),
    simple('kettlebell', 'Kettlebell', 'kettlebell', { c: ['#e8641c'], rug: 0.5 }, { main: 'D' }),
    simple('shaker', 'Shaker', 'shaker', { c: ['#ff7a14'], rug: 0.35 }, { main: 'D' }),
    simple('gourde', 'Gourde', 'gourde', { m: 'metal', c: ['#6f8fb5'] }, { main: 'D' }),
    simple('gants', 'Gants de boxe', 'gants', { m: 'cuir', c: ['#c8202b'] }, { double: true }),
    simple('gants-noirs', 'Gants de boxe noirs', 'gants', { m: 'cuir', c: ['#232328'] }, { double: true }),
    simple('bandes', 'Bandes de poignet', 'bandes', { m: 'marin', c: ['#1f1e22', '#d5202c'] }, { double: true }),
    simple('montre', 'Montre', 'montre', { c: ['#1d1d21'], rug: 0.3 }),
    simple('montre-or', 'Montre en or', 'montre', { m: 'metal', c: [OR] }),
    simple('telephone', 'Téléphone', 'telephone', { c: ['#20222a'], rug: 0.25 }, { main: 'D' }),
    simple('trophee', 'Trophée', 'trophee', { m: 'metal', c: [OR] }, { main: 'D' }),
    { id: 'pizza', nom: 'Part de pizza', l: [{ f: 'pizza', t: { c: ['#f3c24d'], rug: 0.55 }, main: 'D' }, { f: 'pizza-croute', t: { c: ['#c98a48'] }, main: 'D' }, { f: 'pizza-plus', t: { c: ['#b3202b'], rug: 0.5 }, main: 'D' }] },
  ],
}

// Les articles exclusifs suivent, à la fin de chaque rayon.
for (const r of Object.keys(EXCLUSIFS) as Rayon[]) RAYONS[r].push(...EXCLUSIFS[r]!)

export type Habits = Record<Rayon, string>
export interface Look { perso: Perso; habits: Habits; fond: string }

const h = (hauts: string, bas: string, chaussures: string, x: Partial<Habits> = {}): Partial<Habits> => ({ hauts, bas, chaussures, chapeaux: 'rien', lunettes: 'rien', accessoires: 'rien', mains: 'rien', ...x })
export interface Tenue { id: string; nom: string; famille: string; habits: Partial<Habits> }
export const TENUES: Tenue[] = [
  { id: 'treillis', nom: 'Treillis', famille: 'Militaire', habits: h('treillis-haut', 'treillis-bas', 'rangers-sable') },
  { id: 'combat', nom: 'Combat', famille: 'Militaire', habits: h('treillis-haut', 'treillis-bas', 'rangers-sable', { accessoires: 'gilet', chapeaux: 'casque-lourd' }) },
  { id: 'beret', nom: 'Béret', famille: 'Militaire', habits: h('treillis-haut', 'treillis-bas', 'rangers-noires', { chapeaux: 'beret' }) },
  { id: 'entrainement', nom: 'Entraînement', famille: 'Militaire', habits: h('tshirt-camo', 'cargo-olive', 'rangers-sable') },
  { id: 'salle', nom: 'Salle', famille: 'Sport', habits: h('debardeur-noir', 'short-noir', 'baskets-noires') },
  { id: 'muscu', nom: 'Prise de masse', famille: 'Sport', habits: h('stringer-rouge', 'jogging-gris', 'baskets-blanches', { mains: 'haltere' }) },
  { id: 'force', nom: 'Force', famille: 'Sport', habits: h('tshirt-fonte', 'short-noir', 'baskets-rouges', { accessoires: 'ceinture' }) },
  { id: 'boxe', nom: 'Boxe', famille: 'Sport', habits: h('debardeur-blanc', 'short-boxe', 'baskets-rouges', { mains: 'gants', chapeaux: 'bandeau-rouge' }) },
  { id: 'judo', nom: 'Judo', famille: 'Sport', habits: h('kimono-blanc', 'pantalon-blanc', 'pieds-nus') },
  { id: 'haltero', nom: 'Haltéro', famille: 'Sport', habits: h('stringer-noir', 'cycliste', 'haltero', { accessoires: 'ceinture', mains: 'bandes' }) },
  { id: 'course', nom: 'Course', famille: 'Sport', habits: h('compression-bleue', 'collant-short', 'running', { lunettes: 'sport', mains: 'gourde' }) },
  { id: 'torse', nom: 'Sèche finie', famille: 'Sport', habits: h('torse-nu', 'short-orange', 'baskets-noires', { accessoires: 'plaques' }) },
  { id: 'champion', nom: 'Champion', famille: 'Sport', habits: h('capuche-noire', 'jogging-noir', 'baskets-blanches', { accessoires: 'medaille', mains: 'trophee' }) },
  { id: 'basket', nom: 'Basket', famille: 'Sport', habits: h('basket', 'short-noir', 'montantes-rouges') },
  { id: 'foot-bleu', nom: 'Foot bleu', famille: 'Foot', habits: h('foot-bleu', 'short-bleu', 'baskets-turquoise') },
  { id: 'foot-raye', nom: 'Foot rayé', famille: 'Foot', habits: h('foot-raye', 'short-bleu', 'baskets-turquoise') },
  { id: 'foot-blanc', nom: 'Foot blanc', famille: 'Foot', habits: h('foot-blanc', 'short-blanc', 'baskets-turquoise') },
  { id: 'demizip', nom: 'Demi-zip', famille: 'Ville', habits: h('demizip-noir', 'pantalon-noir', 'baskets-blanches') },
  { id: 'tech', nom: 'Tech', famille: 'Ville', habits: h('capuche-tech', 'jogging-noir', 'baskets-noires', { chapeaux: 'casque-audio' }) },
  { id: 'jean', nom: 'Jean et débardeur', famille: 'Ville', habits: h('debardeur-noir', 'jean-large', 'baskets-blanches') },
  { id: 'patron', nom: 'Patron', famille: 'Ville', habits: h('costume-bleu', 'costume-bas', 'rangers-noires', { lunettes: 'carrees-noires' }) },
  { id: 'mariniere', nom: 'Marinière', famille: 'Ville', habits: h('mariniere', 'pantalon-blanc', 'baskets-blanches', { chapeaux: 'beret' }) },
  { id: 'teddy', nom: 'Campus', famille: 'Ville', habits: h('teddy-bleu', 'jean-brut', 'montantes-noires') },
  { id: 'motard', nom: 'Motard', famille: 'Ville', habits: h('perfecto', 'jean-dechire', 'rangers-noires', { lunettes: 'aviateur' }) },
  { id: 'hiver', nom: 'Hiver', famille: 'Ville', habits: h('doudoune-orange', 'cargo-noir', 'rangers-marron', { chapeaux: 'bonnet-noir', accessoires: 'echarpe' }) },
  { id: 'bucheron', nom: 'Bûcheron', famille: 'Ville', habits: h('chemise-carreaux', 'jean-brut', 'rangers-marron', { chapeaux: 'bonnet-vert' }) },
  { id: 'rando', nom: 'Rando', famille: 'Ville', habits: h('sans-manches', 'cargo-sable', 'rangers-marron', { accessoires: 'sac', mains: 'gourde' }) },
  { id: 'entretien', nom: 'Entretien', famille: 'Ville', habits: h('chemise-blanche', 'pantalon-noir', 'mocassins', { accessoires: 'cravate' }) },
  { id: 'dimanche', nom: 'Dimanche', famille: 'Ville', habits: h('capuche-rose', 'pyjama', 'claquettes-chaussettes', { mains: 'pizza' }) },
  { id: 'plage', nom: 'Plage', famille: 'Ville', habits: h('chemise-fleurs', 'short-plage', 'claquettes', { lunettes: 'aviateur', chapeaux: 'bob' }) },
  { id: 'qamis', nom: 'Qamis', famille: 'Du monde', habits: h('qamis-blanc', 'pantalon-blanc', 'claquettes') },
  { id: 'qamis-barcelone', nom: 'Qamis Barcelone', famille: 'Foot', habits: h('qamis-barcelone', 'pantalon-blanc', 'baskets-blanches') },
  { id: 'qamis-madrid', nom: 'Qamis Madrid', famille: 'Foot', habits: h('qamis-madrid', 'pantalon-blanc', 'claquettes') },
  { id: 'qamis-paris', nom: 'Qamis Paris', famille: 'Foot', habits: h('qamis-paris', 'pantalon-noir', 'baskets-blanches') },
  { id: 'qamis-munich', nom: 'Qamis Munich', famille: 'Foot', habits: h('qamis-munich', 'pantalon-blanc', 'claquettes') },
  { id: 'qamis-marseille', nom: 'Qamis Marseille', famille: 'Foot', habits: h('qamis-marseille', 'pantalon-blanc', 'baskets-blanches') },
  { id: 'qamis-dortmund', nom: 'Qamis Dortmund', famille: 'Foot', habits: h('qamis-dortmund', 'pantalon-noir', 'claquettes') },
  { id: 'qamis-turin', nom: 'Qamis Turin', famille: 'Foot', habits: h('qamis-turin', 'pantalon-blanc', 'baskets-blanches') },
  { id: 'qamis-milan-rouge', nom: 'Qamis Milan', famille: 'Foot', habits: h('qamis-milan-rouge', 'pantalon-noir', 'claquettes') },
  { id: 'qamis-manchester-rouge', nom: 'Qamis Manchester', famille: 'Foot', habits: h('qamis-manchester-rouge', 'pantalon-noir', 'baskets-blanches') },
  { id: 'qamis-liverpool', nom: 'Qamis Liverpool', famille: 'Foot', habits: h('qamis-liverpool', 'pantalon-blanc', 'claquettes') },
  { id: 'qamis-londres-rouge', nom: 'Qamis Londres', famille: 'Foot', habits: h('qamis-londres-rouge', 'pantalon-blanc', 'baskets-blanches') },
  { id: 'djellaba', nom: 'Djellaba', famille: 'Du monde', habits: h('djellaba', 'pantalon-blanc', 'claquettes') },
  { id: 'kimono', nom: 'Kimono à vagues', famille: 'Du monde', habits: h('kimono-bleu', 'pantalon-noir', 'claquettes') },
  { id: 'ecossais', nom: 'Écossais', famille: 'Du monde', habits: h('chemise-blanche', 'kilt', 'rangers-noires', { accessoires: 'papillon' }) },
  { id: 'chef', nom: 'Chef', famille: 'Déguisements', habits: h('cuisinier', 'pantalon-noir', 'baskets-noires', { chapeaux: 'toque' }) },
  { id: 'cowboy', nom: 'Cow-boy', famille: 'Déguisements', habits: h('chemise-jean', 'jean-clair', 'bottes', { chapeaux: 'cowboy' }) },
  { id: 'sorcier', nom: 'Sorcier', famille: 'Déguisements', habits: h('kimono-bleu', 'pantalon-noir', 'rangers-noires', { chapeaux: 'sorcier', lunettes: 'rondes' }) },
  { id: 'noel', nom: 'Noël', famille: 'Déguisements', habits: h('noel-haut', 'pantalon-rouge', 'rangers-noires', { chapeaux: 'bonnet-noel' }) },
  { id: 'heros', nom: 'Super-héros', famille: 'Déguisements', habits: h('compression-rouge', 'legging', 'rangers-noires', { accessoires: 'cape' }) },
  { id: 'viking', nom: 'Viking', famille: 'Déguisements', habits: h('pull-roule', 'pantalon-cuir', 'rangers-marron', { chapeaux: 'viking', mains: 'kettlebell' }) },
  { id: 'pirate', nom: 'Pirate', famille: 'Déguisements', habits: h('mariniere', 'pantalon-noir', 'bottes', { chapeaux: 'bandana', lunettes: 'cache-oeil' }) },
  { id: 'ange', nom: 'Ange', famille: 'Déguisements', habits: h('qamis-blanc', 'pantalon-blanc', 'pieds-nus', { chapeaux: 'aureole', accessoires: 'ailes' }) },
  { id: 'plombier', nom: 'Chantier', famille: 'Déguisements', habits: h('tshirt-gris', 'salopette', 'rangers-marron', { chapeaux: 'chantier' }) },
  { id: 'magicien', nom: 'Magicien', famille: 'Déguisements', habits: h('costume-noir', 'pantalon-noir', 'mocassins', { chapeaux: 'haut-de-forme', accessoires: 'papillon' }) },
  { id: 'roi', nom: 'Roi de la salle', famille: 'Déguisements', habits: h('costume-noir', 'pantalon-noir', 'rangers-noires', { chapeaux: 'couronne', accessoires: 'chaine' }) },
  ...TENUES_EXCLUSIVES,
]

const complet = (t: string, cheveux: string): Habits => ({ ...(TENUES.find((x) => x.id === t)!.habits as Habits), cheveux, couleurs: 'naturel', barbe: 'rien' })
export const LOOK_DEFAUT: Record<Perso, Look> = {
  livio: { perso: 'livio', habits: complet('treillis', 'raie'), fond: 'base' },
  rato: { perso: 'rato', habits: complet('jean', 'boucles'), fond: 'plage' },
}
export const article = (r: Rayon, id: string): Article => RAYONS[r].find((a) => a.id === id) ?? RAYONS[r][0]!

export const PERSOS: { v: Perso; nom: string }[] = [{ v: 'livio', nom: 'Livio' }, { v: 'rato', nom: 'Rato' }]

/** Tenue enregistrée avant l'arrivée d'un rayon : complétée, et ce qui se tient en main change de place. */
export function completer(x: Partial<Habits>): Habits {
  const r = { ...x }
  if (!r.mains && r.accessoires && r.accessoires !== 'rien' && RAYONS.mains.some((a) => a.id === r.accessoires)) { r.mains = r.accessoires; r.accessoires = 'rien' }
  if (r.cheveux === 'blond') { r.cheveux = 'raie'; r.couleurs ??= 'blond' }
  return Object.fromEntries((Object.keys(RAYONS) as Rayon[]).map((k) => [k, article(k, r[k] ?? '').id])) as Habits
}

/** Hauteur à cadrer pour cette tenue. */
export const sommet = (h: Habits): number => {
  const c = article('chapeaux', h.chapeaux)
  return Math.max(c.sommet ?? 0, c.bord ? 0 : article('cheveux', h.cheveux).sommet ?? 0)
}
