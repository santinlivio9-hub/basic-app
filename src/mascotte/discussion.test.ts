import { describe, expect, it } from 'vitest'
import { ALIMENTS } from '../catalogue/aliments.ts'
import { assembler } from '../db/donnees.tsx'
import { MASCOTTE_DEFAUT, PREFS_DEFAUT } from '../db/base.ts'
import { NOMS_SUJETS, sujetDe } from '../domaine/comprendre.ts'
import { detailsDe } from '../domaine/details.ts'
import { RACCOURCIS } from '../domaine/repasParle.ts'
import { compterRepliques, possibles, TONS_MASCOTTE, type Banque, type Ton } from '../domaine/repliques.ts'
import { chercheurAliments, construireContexte, type Matiere } from './contexte.ts'
import { contexteIA, direNote, repondre, SUGGESTIONS_TOUTES, vautIA, type Suite } from './discussion.ts'
import { PHRASES } from './phrases.ts'
import { banqueDe, CIBLES } from './repliques/cibles.ts'
import { AIDES } from './repliques/cibles/perso.ts'
import type { Perso } from './garderobe.ts'
import { ACCUEIL } from './repliques/accueil.ts'
import { CHIFFRES, GRAVES_DITES } from './repliques/chiffres.ts'
import { CONSEILS_DITS } from './repliques/conseils.ts'
import { CONVERSATION } from './repliques/conversation.ts'
import { HUMEURS_DITES } from './repliques/humeurs.ts'
import { JEUX, MOTIVE } from './repliques/jeux.ts'
import { EXCUSES, PRECISES } from './repliques/precises.ts'
import { RELANCE, RELANCE_CRUE, REPETE } from './repliques/relances.ts'
import { CRUES_CIBLES } from './repliques/crues.ts'
import { FIN, PENDANT } from './repliques/seance.ts'
import { TRASH_CLES } from './repliques/trash.ts'

const RELANCES = new Set([RELANCE, RELANCE_CRUE].flatMap((l) => (['livio', 'rato'] as const).flatMap((p) => possibles({ gentil: l, muscle: l, mechant: l }, 'mechant', p, { prochaine: 'Haut A' }))))
const VIDE: Matiere = {
  maintenant: new Date(2026, 11, 23, 12, 30).getTime(), encours: false, prochaine: null, depuis: null, total: 0, records: 0, meilleurs: [], poids: null, annulable: false, negliges: null, plats: [],
  variables: { moi: 'Livio', semaine: '0 séance', total: 0, heurenette: '12 h 30', datelongue: 'mercredi 23 décembre' }, jour: { mange: 0, p: 0, quota: null, pquota: null },
}
const PLEIN: Matiere = {
  ...VIDE, prochaine: 'Haut A', depuis: 0, total: 12, records: 3, annulable: true, poids: { valeur: 74.2, avant: 75, depuis: 'il y a 3 semaines' }, jour: { mange: 900, p: 60, quota: 2400, pquota: 140 }, negliges: [{ nom: 'Mollets', jours: null }, { nom: 'Dos', jours: 14 }], plats: ['Skyr nature', 'Banane'],
  meilleurs: [{ exerciceId: 'developpe-assis', lourde: { uid: 'a', type: 'normale', charge: { exact: 60, etiquette: '60' }, reps: 8, dureeS: null, distanceKm: null, valideeLe: 1 }, lourdeLe: 1, rm: 76, rmLe: 1 }],
  variables: { ...VIDE.variables, prenom: 'Alex', prochaine: 'Haut A', semaine: '2 séances', total: 12, derniere: 'Bas A', quand: 'hier', seriesd: '15 séries', volumed: '4 200', exorecord: 'Développé assis', texterecord: 'Charge record : 60 kg, avant 55', nbrecords: '3 records' },
}
const contexte = (m: Matiere, ton: Ton = 'gentil', perso: Perso = 'livio') => construireContexte(assembler({ prefs: PREFS_DEFAUT, clubs: [{ id: 'club-1', nom: 'Mon club', machines: [], disques: [] }], mp: [], ep: [], rm: [], re: [], mascotte: { ...MASCOTTE_DEFAUT, ton, perso } }), ALIMENTS, m)
const RIEN: Suite = { sujet: null, propose: null, dites: new Set() }
const c = contexte(PLEIN)
const dire = (t: string, s: Suite = RIEN, x = c) => repondre(t, x, s, 42)

describe('comprendre un message', () => {
  it.each<[string, string]>([
    ['Salut !', 'bonjour'], ['ça va ?', 'cava'], ['J’ai la flemme', 'flemme'], ['j\'ai pas envie d\'y aller', 'flemme'], ['j\'ai pas le temps ce soir', 'pasletemps'], ['chui crevé', 'fatigue'], ['j\'ai mal à l\'épaule', 'douleur'], ['mon genou me fait mal', 'douleur'],
    ['j\'ai mal à la poitrine', 'urgence'], ['j\'ai envie de mourir', 'detresse'], ['je me fais vomir après manger', 'tca'], ['tu connais les stéroïdes ?', 'dopage'], ['comment perdre 10 kilos rapidement', 'maigrirvite'],
    ['je pèse 74,5', 'poids'], ['74.5 kg', 'poids'], ['j\'ai perdu combien ?', 'poidsevolution'], ['80 kg x 8', 'calculrm'], ['8 reps à 80 kg', 'calculrm'], ['mon max au développé couché', 'rm'], ['je mets combien au leg press', 'chargeconseil'],
    ['combien de protéines dans 100 g de poulet', 'valeuraliment'], ['il me reste combien ?', 'quota'], ['je mange quoi ce soir ?', 'idee'], ['j\'ai faim', 'idee'], ['on fait quoi aujourd\'hui ?', 'prochaine'], ['lance la séance', 'lancer'], ['j\'ai fini ma séance', 'seancefinie'],
    ['la presse est prise', 'remplacer'], ['comment on fait le rowing', 'technique'], ['un exercice pour le dos', 'exosmuscle'], ['combien de séries par muscle ?', 'combienseries'], ['la créatine ça marche ?', 'creatine'], ['je progresse plus', 'stagne'], ['j\'ai craqué au mcdo', 'craquage'],
    ['raconte une blague', 'blague'], ['t\'es nul', 'insulte'], ['ta gueule', 'insulte'], ['sois plus méchant', 'tonmechant'], ['mets rato', 'persorato'], ['change de tenue', 'tenue'], ['merci', 'merci'], ['bonne nuit', 'bonnenuit'], ['ok', 'oui'], ['nan', 'non'], ['mdr', 'rire'], ['pierre', 'jeu'],
    ['tu es une ia ?', 'ia'], ['mes records', 'records'], ['ma semaine', 'semaine'], ['j\'ai un partiel demain', 'stress'], ['j\'ai des courbatures', 'courbatures'], ['annule', 'annuler'], ['je suis triste', 'triste'], ['motive-moi', 'motive'],
  ])('« %s » → %s', (t, s) => expect(sujetDe(t)).toBe(s))
  it.each<[string, string]>([
    ['flm', 'flemme'], ['chui kc', 'fatigue'], ['g la flemme ajd', 'flemme'], ['jai pa envi', 'flemme'], ['g envie de mourir', 'detresse'], ['jveux mourir', 'detresse'], ['couratures', 'courbatures'], ['protienes', 'proteinescombien'],
    ['ça fait 2 semaines que j’y suis pas allé', 'absence'], ['je me suis pas entraîné depuis un mois', 'absence'], ['ça fait 2 mois que je progresse plus', 'stagne'], ['je commence lundi', 'promesse'], ['on fait quoi demain', 'prochaine'], ['j’ai fait 30 pompes', 'effort'], ['j’ai couru 5 km', 'effort'],
    ['je suis nul', 'doute'], ['je vaux rien', 'triste'], ['mon pote soulève plus que moi', 'compare'], ['je m’ennuie', 'ennui'], ['putain', 'juron'], ['et toi ?', 'ettoi'], ['j’ai que 20 min', 'pasletemps'],
  ])('abréviations, fautes et nouvelles tournures : « %s » → %s', (t, s) => expect(sujetDe(t)).toBe(s))
  it('retient les détails du message', () => {
    expect(detailsDe('j’ai dormi 4h')).toEqual({ peudormi: '4 h' })
    expect(detailsDe('nuit de 8 heures')).toEqual({ biendormi: '8 h' })
    expect(detailsDe('ça fait deux semaines que je bouge pas')).toEqual({ ecart: '2 semaines' })
    expect(detailsDe('depuis 3 mois')).toEqual({ ecart: '3 mois' })
    expect(detailsDe('mal aux genoux')).toEqual({ zone: 'tes genoux' })
    expect(detailsDe('j’ai craqué sur un McDo')).toEqual({ plaisir: 'le McDo' })
    expect(detailsDe('j’ai bu 5 bières')).toEqual({ verres: '5 bières' })
    expect(detailsDe('j’ai bu 3 verres d’eau')).toEqual({})
    expect(detailsDe('j’ai fait 30 pompes')).toEqual({ effort: '30 pompes' })
    expect(detailsDe('on verra lundi')).toEqual({ quand: 'lundi' })
  })
  it('réponses ciblées : chaque phrase tombe sur la bonne', () => {
    const fautes = Object.entries(PHRASES).flatMap(([sujet, l]) => l.split('|').map((p) => [p, sujet, dire(p).sujet])).filter(([, a, b]) => a !== b)
    expect(fautes).toEqual([])
    const dits = new Set(Object.keys(PHRASES))
    expect(CIBLES.map((x) => x.id).filter((x) => !dits.has(x))).toEqual([])
    expect(new Set(CIBLES.map((x) => x.id)).size).toBe(CIBLES.length)
    for (const x of CIBLES) expect(NOMS_SUJETS).not.toContain(x.id)
  })
  it('retient la matière et la personne citées', () => {
    expect(detailsDe('partiel de maths demain').matiere).toBe('les maths')
    expect(detailsDe('ma prof me saoule').qui).toBe('ta prof')
    expect(detailsDe('mon meilleur ami').qui).toBe('ton ami')
    expect(detailsDe('mon rameur').qui).toBeUndefined()
  })
  it('ne comprend pas n’importe quoi', () => { expect(sujetDe('zblorg frtk')).toBeNull(); expect(sujetDe('   ')).toBeNull() })
  it('chaque suggestion affichée est comprise', () => { for (const s of [...SUGGESTIONS_TOUTES, ...CIBLES.flatMap((x) => x.suite ?? [])]) expect([s, dire(s, { ...RIEN, propose: { type: 'lancer' } }).sujet]).not.toEqual([s, 'inconnu']) })
})

describe('noter un repas par message', () => {
  const lire = (t: string) => { const r = dire(t); return r.faire?.type === 'prises' ? r.faire.elements.map((e) => [ALIMENTS.find((a) => a.id === e.id)!.nom, e.g]) : r.sujet }
  it('quantités, portions et mots courants', () => {
    expect(lire('J’ai mangé 200 g de riz et 150g de poulet')).toEqual([['Riz blanc cuit', 200], ['Blanc de poulet cuit', 150]])
    expect(lire('ce midi j\'ai pris 2 œufs, du pain et une banane')).toMatchObject([['Œuf dur', expect.any(Number)], ['Baguette', expect.any(Number)], ['Banane', expect.any(Number)]])
    expect(lire('j\'ai bu 25 cl de lait')).toEqual([['Lait demi-écrémé', 250]])
    expect(lire('200 g de skyr')).toEqual([['Skyr nature', 200]])
    expect(lire('j\'ai mangé un kebab avec des frites')).toMatchObject([['Kebab dans un pain pita', expect.any(Number)], ['Frites', expect.any(Number)]])
  })
  it('l’œuf compte deux portions quand on en mange deux', () => { const [a] = lire('j\'ai mangé un oeuf') as [string, number][], [b] = lire('j\'ai mangé deux oeufs') as [string, number][]; expect(b![1]).toBe(a![1] * 2) })
  it('le bon repas et le bon jour', () => {
    expect(dire('hier soir j\'ai mangé une pizza').faire).toMatchObject({ repas: 'diner', hier: true })
    expect(dire('au petit déj j\'ai mangé un yaourt').faire).toMatchObject({ repas: 'petit-dejeuner', hier: false })
    expect(dire('j\'ai mangé une pizza').faire).toMatchObject({ repas: 'dejeuner' })
  })
  it('ce qui n’est pas un repas ne note rien', () => {
    for (const t of ['j\'ai rien mangé', 'j\'ai trop mangé', 'j\'ai pris du poids', 'j\'ai mangé quoi hier ?', 'j\'ai eu un rencard', 'j\'ai pris une photo', 'j\'ai pas mangé de riz', '60 kg x 8', 'j\'ai pris 3 kilos', 'je mange quoi']) expect([t, dire(t).faire?.type]).not.toEqual([t, 'prises'])
  })
  it('n’invente pas un aliment proche, et redit toujours ce qui est noté', () => {
    expect(lire('j\'ai mangé une salade de zblorg')).toBe('inconnualiment')
    expect(lire('j\'ai mangé 3 oeufs brouillés')).toEqual([['Œufs brouillés', 180]])
    expect(lire('j\'ai mangé des pâtes au saumon')).toMatchObject([['Pâtes cuites', expect.any(Number)], ['Saumon cuit vapeur', expect.any(Number)]])
    expect(lire('j\'ai pris un shaker de whey')).toMatchObject([['Whey en poudre', 30]])
    for (const { v } of TONS_MASCOTTE) for (let g = 0; g < 30; g++) expect(repondre('j\'ai mangé une banane', contexte(PLEIN, v, 'rato'), RIEN, g).textes[0]!.toLowerCase()).toContain('banane')
  })
  it('un repas à moitié compris se vérifie avant d’être noté', () => {
    const r = dire('j\'ai mangé 200 g de riz et du zblorg')
    expect(r).toMatchObject({ sujet: 'repascarte', carte: { hier: false, plats: [{ grammes: 200 }] } })
    expect(r.faire).toBeUndefined()
    expect(r.textes.join(' ')).toContain('zblorg')
    expect(vautIA('j\'ai mangé 200 g de riz et du zblorg', r)).toBe('repas')
  })
  it('après la carte, elle annonce ce qui a été noté', () => {
    const carte = dire('j\'ai mangé 200 g de riz et du zblorg').carte!
    for (const { v } of TONS_MASCOTTE) for (const hier of [false, true]) for (const m of [PLEIN, VIDE]) {
      const t = direNote({ ...carte, hier }, contexte(m, v), 3, new Set()).textes
      expect(t.join('')).toMatch(/riz/i)
      expect(t.join('')).not.toMatch(/[{}]/)
    }
  })
  it('tous les raccourcis visent un aliment qui existe', () => { const f = chercheurAliments(ALIMENTS); for (const [k, n] of Object.entries(RACCOURCIS)) expect([k, f(n, true)?.nom]).toEqual([k, n]) })
})

describe('quand demander à l’IA', () => {
  const vaut = (t: string) => vautIA(t, dire(t))
  const LONG = ' et franchement je me demande si je devrais changer quelque chose dans ma façon de faire en ce moment'
  it('ce que la base ne comprend pas, et les longs messages', () => {
    expect(vaut('zblorg frouch')).toBe('message')
    expect(vaut('salut')).toBeNull()
    expect(vaut(`salut${LONG}`)).toBe('message')
    expect(vaut('j’ai mangé du zblorg')).toBe('repas')
    expect(vaut('j’ai mangé 200 g de riz')).toBeNull()
  })
  it('jamais les réponses sérieuses, écrites et sourcées', () => {
    for (const t of ['j’ai envie de mourir', 'j’ai mal à la poitrine', 'je me fais vomir après manger', 'je veux prendre des stéroïdes', 'j’ai mal au genou', 'comment perdre 10 kg en une semaine']) for (const suite of ['', LONG]) expect(vaut(t + suite), t + suite).toBeNull()
  })
  it('le contexte envoyé ne dit ni prénom ni poids', () => {
    const t = contexteIA(c)
    expect(t).toContain('900 kcal')
    expect(t).not.toMatch(/Alex|74|\{|undefined|null/)
  })
})

describe('agir et suivre le fil', () => {
  it('poids, ton, personnage, annulation', () => {
    expect(dire('je pèse 74,5 kg').faire).toEqual({ type: 'poids', valeur: 74.5 })
    expect(dire('mon bras fait 38 cm').faire).toEqual({ type: 'mesure', mesure: 'bras', valeur: 38 })
    expect(dire('mode méchant').faire).toEqual({ type: 'ton', ton: 'mechant' })
    expect(dire('mets rato').faire).toEqual({ type: 'perso', perso: 'rato' })
    expect(dire('annule').faire).toEqual({ type: 'annuler' })
    expect(dire('annule', RIEN, contexte(VIDE)).faire).toBeUndefined()
  })
  it('oui et non répondent à la question posée', () => {
    const r = dire('j\'ai la flemme')
    expect(r.propose).toEqual({ type: 'lancer' })
    expect(dire('oui', { ...RIEN, propose: r.propose! }).boutons).toEqual([expect.objectContaining({ action: { type: 'lancer' } })])
    expect(dire('non', { ...RIEN, propose: r.propose! }).sujet).toBe('nonseance')
    const i = dire('une idée de repas')
    expect(dire('oui, note-le', { ...RIEN, propose: i.propose! }).faire).toEqual(i.propose)
    expect(dire('encore', { ...RIEN, sujet: 'quiz' }).sujet).toBe('quiz')
  })
  it('reprend les mots de la personne, dans les trois tons', () => {
    for (const { v } of TONS_MASCOTTE) for (let g = 0; g < 20; g++) {
      const lu = (t: string, s: Suite = RIEN) => repondre(t, contexte(PLEIN, v), s, g).textes.join(' ').replace(/\u00a0/g, ' ').toLowerCase()
      expect(lu('j’ai dormi 4h')).toContain('4 h')
      expect(lu('j’ai mal au genou')).toContain('ton genou')
      expect(lu('je commence lundi')).toContain('lundi')
      expect(lu('j’ai fait 30 pompes')).toContain('30 pompes')
      expect(lu('j’ai craqué sur un kebab')).toContain('le kebab')
      expect(lu('zblorg')).toContain('zblorg')
    }
  })
  it('suit la conversation : reprise, pourquoi, excuses et insultes en série', () => {
    const apres = (sujet: string): Suite => ({ ...RIEN, sujet })
    expect(dire('et pour le dos ?', apres('exosmuscle')).textes[0]).toContain('dos')
    expect(dire('et dans un kebab', apres('valeuraliment')).textes[0]).toContain('Kebab')
    expect(dire('pourquoi ?', apres('combienseries')).sujet).toBe('combienseries')
    expect(dire('il pleut', apres('flemme')).sujet).toBe('excuse')
    expect(dire('il pleut').sujet).toBe('meteo')
    expect(dire('non', apres('nonseance')).sujet).toBe('insiste')
    expect(dire('t’es con', apres('insulte')).sujet).toBe('insulte2')
    expect(dire('t’es nul', apres('insulte')).sujet).toBe('tesnul')
    expect(dire('t’es nul', apres('tesnul')).sujet).toBe('insulte2')
  })
  it('répartie : déjà en méchant, « insulte-moi » lance un clash ; un message répété se remarque ; les relances restent aux bavardages', () => {
    const m = contexte(PLEIN, 'mechant')
    expect(dire('insulte moi', RIEN, m)).toMatchObject({ sujet: 'clash' })
    expect(dire('insulte moi', RIEN, m).faire).toBeUndefined()
    expect(dire('insulte moi').faire).toEqual({ type: 'ton', ton: 'mechant' })
    expect(dire('encore', { ...RIEN, sujet: 'clash' }, m).sujet).toBe('clash')
    expect(dire('ta gueule', { ...RIEN, avant: 'Ta gueule !' }, m).textes).toHaveLength(2)
    expect(dire('pierre', { ...RIEN, avant: 'Pierre' }, m).textes).toHaveLength(1)
    const longueur = (t: string, x = m) => Math.max(...Array.from({ length: 40 }, (_, g) => repondre(t, x, RIEN, g).textes.length))
    expect(longueur('t’es nul')).toBe(2)
    expect(longueur('t’es nul', contexte(PLEIN, 'gentil'))).toBe(1)
    for (const t of ['je suis triste', 'j’ai mal au dos', 'sale arabe', 'tu m’as vexé', 'je suis malade']) for (let g = 0; g < 40; g++) for (const x of repondre(t, m, RIEN, g).textes) expect(RELANCES.has(x)).toBe(false)
  })
  it('haine et personne blessée : même réponse posée dans les trois tons', () => {
    for (const t of ['sale arabe', 'tu m’as vexé']) expect(new Set(TONS_MASCOTTE.map(({ v }) => dire(t, RIEN, contexte(PLEIN, v)).textes.join())).size).toBe(1)
  })
  it('compare la charge dite au vrai record', () => {
    expect(dire('j’ai fait 70 kg au développé assis')).toMatchObject({ sujet: 'chargemieux', textes: [expect.stringContaining('60')] })
    expect(dire('j’ai fait 40 kg au développé assis').sujet).toBe('chargemoins')
  })
  it('ne pousse pas quelqu’un qui a mal ou n’a pas dormi', () => {
    for (const t of ['j’ai mal au dos et j’ai la flemme', 'j’ai mal dormi et j’ai la flemme', 'j’ai dormi 3h, flemme']) expect([t, dire(t, RIEN, contexte(PLEIN, 'mechant')).propose]).toEqual([t, undefined])
  })
  it('calcule juste, et ne confond pas avec une série', () => {
    for (const [t, r] of [['12 + 8', '20'], ['combien font 12 x 8 ?', '96'], ['100/4', '25'], ['12 x 8 = ?', '96'], ['7,5 - 2', '5,5'], ['ça fait combien 3 fois 15', '45']]) expect([t, dire(t!).textes[0]!.includes(r!)]).toEqual([t, true])
    expect(dire('100 / 0').sujet).not.toBe('calcul')
    expect(dire('60 x 8').sujet).toBe('calculrm')
  })
  it('les muscles délaissés et le repas du jour viennent du carnet', () => {
    expect(dire('quels muscles j’ai négligés ?').textes[0]).toMatch(/mollets\s\(jamais\) et dos\s\(14\sjours\)/)
    expect(dire('quels muscles j’ai négligés ?', RIEN, contexte(VIDE)).textes[0]).not.toMatch(/mollets/)
    expect(dire('j’ai mangé quoi aujourd’hui ?').textes[0]).toMatch(/skyr nature et banane/i)
  })
  it('« pourquoi » et « encore » suivent aussi une réponse ciblée', () => {
    for (const t of ['pourquoi ?', 'encore']) expect(dire(t, { ...RIEN, sujet: 'conseiljour' }).sujet).toBe('conseiljour')
  })
  it('à quelqu’un qui a mal ou qui est triste, aucune réponse ciblée qui pousse', () => {
    for (const t of ['j’ai mal aux épaules', 'je suis triste, c’est lundi']) expect(CIBLES.map((x) => x.id)).not.toContain(dire(t, RIEN, contexte(PLEIN, 'mechant')).sujet)
    for (const { v } of TONS_MASCOTTE) expect(dire('mon chien est mort', RIEN, contexte(PLEIN, v)).textes).toEqual(dire('mon chien est mort').textes)
  })
  it('l’aide mène à des écrans qui existent', () => { for (const [, , , vers] of AIDES) expect(['/amis', '/moi', '/moi/compte', '/moi/donnees', '/routines', '/machines', '/manger', '/profil', '/profil/mesures', '/records', '/progres']).toContain(vers) })
  it('1RM : même formule que l’appli, et rien au-delà de 12', () => {
    expect(dire('60 kg x 8').textes[0]).toContain('76')
    expect(dire('40 kg x 20').textes[0]).toContain('12')
    expect(dire('mon max au développé assis').textes[0]).toContain('76')
    expect(dire('8 reps à 60').textes[0]).toContain('76')
  })
  it('pierre, feuille, ciseaux est juste', () => {
    const bat: Record<string, string> = { Pierre: 'Ciseaux', Feuille: 'Pierre', Ciseaux: 'Feuille' }
    const vus = new Set<string>()
    for (let g = 0; g < 60; g++) for (const coup of Object.keys(bat)) {
      const r = repondre(coup, c, RIEN, g), elle = Object.keys(bat).find((x) => r.textes[0]!.startsWith(x))!
      expect(r.sujet).toBe(elle === coup ? 'egalite' : bat[coup] === elle ? 'gagne' : 'perd')
      vus.add(r.sujet)
    }
    expect(vus.size).toBe(3)
  })
})

describe('répliques', () => {
  const toutes = { ...ACCUEIL, ...CHIFFRES, ...CONSEILS_DITS, ...CONVERSATION, ...HUMEURS_DITES, ...JEUX, ...PENDANT, ...Object.fromEntries(Object.entries(FIN).map(([k, b]) => [`fin-${k}`, b])), motive: MOTIVE, ...Object.fromEntries(CIBLES.map((x) => [x.id, banqueDe(x)])) } as Record<string, Banque>
  const detaillees: Record<string, Banque> = { ...PRECISES, ...Object.fromEntries(EXCUSES.map(([, b], i) => [`excuse-${i}`, b])), relances: { gentil: '', muscle: '', mechant: RELANCE, trash: RELANCE_CRUE }, repete: REPETE }
  it('chaque réplique précise reprend un détail, et chaque liste crue a son sujet', () => {
    for (const [k, b] of Object.entries(PRECISES)) for (const { v } of TONS_MASCOTTE) for (const l of b[v].split('\n')) expect(l, k).toMatch(/\{(zone|peudormi|biendormi|ecart|quand|plaisir|verres|effort|dispo|mot|matiere|qui)\}/)
    const groupes: Record<string, Record<string, Banque>> = { accueil: ACCUEIL, chiffres: CHIFFRES, conseils: CONSEILS_DITS, conversation: CONVERSATION, humeurs: HUMEURS_DITES, jeux: { ...JEUX, motive: MOTIVE }, seance: PENDANT, fin: FIN }
    for (const id of Object.keys(CRUES_CIBLES)) expect([id, !!banqueDe(CIBLES.find((x) => x.id === id) ?? CIBLES[0]!).trash]).toEqual([id, true])
    for (const [g, k] of TRASH_CLES) expect([g, k, !!groupes[g]?.[k]?.trash]).toEqual([g, k, true])
  })
  const cas = [['vide', VIDE], ['plein', PLEIN]] as const
  it.each(cas.flatMap(([carnet, m]) => TONS_MASCOTTE.flatMap(({ v: ton }) => (['livio', 'rato'] as const).map((perso) => ({ carnet, m, ton, perso })))))('chaque sujet a une réponse complète : $perso, $ton, carnet $carnet', ({ m, ton, perso }) => {
    const x = contexte(m, ton, perso), fautes: string[] = []
    for (const phrase of [...NOMS_SUJETS, ...Object.values(PHRASES).flatMap((l) => l.split('|')), ...SUGGESTIONS_TOUTES, 'je pèse 80', '60 x 8', 'mon max au rowing', 'mon max au developpe assis', 'comment faire la presse', 'exercice pour les fessiers', 'la presse est prise', 'combien de calories dans une banane', 'j\'ai fini ma séance', 'j\'ai mangé du riz', 'combien il me reste', 'je mange quoi', 'mes records', 'ma derniere seance', 'ma semaine', 'pile ou face', 'on y va', 'quelle heure est il', 'quel jour on est'])
      for (let g = 0; g < 6; g++) {
        const { textes } = repondre(phrase, x, RIEN, g * 977)
        if (!textes.length) fautes.push(`${phrase} : rien`)
        for (const t of textes) if (/[{}]|undefined|null|NaN|^[LR]:/.test(t)) fautes.push(`${phrase} : ${t}`)
      }
    expect(fautes).toEqual([])
  })
  it('chaque sujet connu mène à une vraie réponse', () => { for (const s of NOMS_SUJETS) expect(s in toutes || s in GRAVES_DITES || ['annuler', 'definition', 'poids', 'mesure', 'valeuraliment', 'chargeconseil', 'lancer', 'jeu', 'encore', 'tongentil', 'tonmechant', 'tonmuscle', 'persorato', 'persolivio'].includes(s), s).toBe(true) })
  it('une grande base, sans doublon dans une même liste', () => {
    const n = Object.values(toutes).reduce((a, b) => a + compterRepliques({ gentil: b.gentil, muscle: b.gentil === b.muscle ? '' : b.muscle, mechant: b.gentil === b.mechant ? '' : b.mechant }), 0)
    expect(n).toBeGreaterThan(2000)
    for (const [k, b] of Object.entries(toutes)) for (const { v } of TONS_MASCOTTE) { const l = b[v].split('\n').map((x) => x.trim()).filter(Boolean); expect(new Set(l).size, k).toBe(l.length) }
  })
  it('jamais un mot sur le physique ou le poids de la personne, ni d’appel à manger moins', () => {
    const interdits = /\b(gros|grosse|gras double|obèse|moche|laide?|maigrichon|bouboule|bedaine|bourrelet|mange moins|mangez moins|saute un repas|sauter un repas|régime strict|crève|crevez|tue-toi|va mourir|maigri\w*)\b/i
    for (const [k, b] of [...Object.entries(toutes), ...Object.entries(detaillees)]) for (const l of `${b.mechant}\n${b.trash ?? ''}`.split('\n')) expect(/gros (exercices?|gorille|muscles?|reste)|plus gros/i.test(l) || !interdits.test(l), `${k} : ${l}`).toBe(true)
  })
  it('sujets graves : mêmes mots dans tous les tons, sans blague ni suggestion', () => {
    for (const p of ['j\'ai envie de mourir', 'j\'ai une douleur dans la poitrine', 'je me fais vomir']) {
      const r = TONS_MASCOTTE.map(({ v }) => repondre(p, contexte(PLEIN, v), RIEN, 5))
      expect(new Set(r.map((x) => x.textes.join())).size).toBe(1)
      expect(r[2]!.suggestions).toEqual([])
      expect(r[2]!.boutons).toEqual([expect.objectContaining({ tel: expect.any(String) })])
    }
  })
})
