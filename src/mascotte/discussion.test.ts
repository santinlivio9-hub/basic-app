import { describe, expect, it } from 'vitest'
import { ALIMENTS } from '../catalogue/aliments.ts'
import { assembler } from '../db/donnees.tsx'
import { MASCOTTE_DEFAUT, PREFS_DEFAUT } from '../db/base.ts'
import { NOMS_SUJETS, sujetDe } from '../domaine/comprendre.ts'
import { RACCOURCIS } from '../domaine/repasParle.ts'
import { compterRepliques, TONS_MASCOTTE, type Banque, type Ton } from '../domaine/repliques.ts'
import { chercheurAliments, construireContexte, type Matiere } from './contexte.ts'
import { repondre, SUGGESTIONS_TOUTES, type Suite } from './discussion.ts'
import type { Perso } from './garderobe.ts'
import { ACCUEIL } from './repliques/accueil.ts'
import { CHIFFRES, GRAVES_DITES } from './repliques/chiffres.ts'
import { CONSEILS_DITS } from './repliques/conseils.ts'
import { CONVERSATION } from './repliques/conversation.ts'
import { HUMEURS_DITES } from './repliques/humeurs.ts'
import { JEUX, MOTIVE } from './repliques/jeux.ts'
import { FIN, PENDANT } from './repliques/seance.ts'

const VIDE: Matiere = {
  maintenant: new Date(2026, 11, 23, 12, 30).getTime(), encours: false, prochaine: null, depuis: null, total: 0, records: 0, meilleurs: [], poids: null, annulable: false,
  variables: { moi: 'Livio', semaine: '0 séance', total: 0, heurenette: '12 h 30', datelongue: 'mercredi 23 décembre' }, jour: { mange: 0, p: 0, quota: null, pquota: null },
}
const PLEIN: Matiere = {
  ...VIDE, prochaine: 'Haut A', depuis: 0, total: 12, records: 3, annulable: true, poids: { valeur: 74.2, avant: 75, depuis: 'il y a 3 semaines' }, jour: { mange: 900, p: 60, quota: 2400, pquota: 140 },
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
  it('ne comprend pas n’importe quoi', () => { expect(sujetDe('zblorg frtk')).toBeNull(); expect(sujetDe('   ')).toBeNull() })
  it('chaque suggestion affichée est comprise', () => { for (const s of SUGGESTIONS_TOUTES) expect([s, dire(s, { ...RIEN, propose: { type: 'lancer' } }).sujet]).not.toEqual([s, 'inconnu']) })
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
    expect(lire('j\'ai mangé une salade césar')).toBe('inconnualiment')
    expect(lire('j\'ai mangé 3 oeufs brouillés')).toEqual([['Œufs brouillés', 180]])
    expect(lire('j\'ai mangé des pâtes au saumon')).toMatchObject([['Pâtes cuites', expect.any(Number)], ['Saumon cuit vapeur', expect.any(Number)]])
    expect(lire('j\'ai pris un shaker de whey')).toMatchObject([['Whey en poudre', 30]])
    for (const { v } of TONS_MASCOTTE) for (let g = 0; g < 30; g++) expect(repondre('j\'ai mangé une banane', contexte(PLEIN, v, 'rato'), RIEN, g).textes[0]!.toLowerCase()).toContain('banane')
  })
  it('dit ce qu’il n’a pas trouvé', () => { const r = dire('j\'ai mangé du riz et du zblorg'); expect(r.faire).toMatchObject({ type: 'prises' }); expect(r.textes.join(' ')).toContain('zblorg') })
  it('tous les raccourcis visent un aliment qui existe', () => { const f = chercheurAliments(ALIMENTS); for (const [k, n] of Object.entries(RACCOURCIS)) expect([k, f(n, true)?.nom]).toEqual([k, n]) })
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
  const toutes = { ...ACCUEIL, ...CHIFFRES, ...CONSEILS_DITS, ...CONVERSATION, ...HUMEURS_DITES, ...JEUX, ...PENDANT, ...Object.fromEntries(Object.entries(FIN).map(([k, b]) => [`fin-${k}`, b])), motive: MOTIVE } as Record<string, Banque>
  const cas = [['vide', VIDE], ['plein', PLEIN]] as const
  it.each(cas.flatMap(([carnet, m]) => TONS_MASCOTTE.flatMap(({ v: ton }) => (['livio', 'rato'] as const).map((perso) => ({ carnet, m, ton, perso })))))('chaque sujet a une réponse complète : $perso, $ton, carnet $carnet', ({ m, ton, perso }) => {
    const x = contexte(m, ton, perso), fautes: string[] = []
    for (const phrase of [...NOMS_SUJETS, ...SUGGESTIONS_TOUTES, 'je pèse 80', '60 x 8', 'mon max au rowing', 'mon max au developpe assis', 'comment faire la presse', 'exercice pour les fessiers', 'la presse est prise', 'combien de calories dans une banane', 'j\'ai fini ma séance', 'j\'ai mangé du riz', 'combien il me reste', 'je mange quoi', 'mes records', 'ma derniere seance', 'ma semaine', 'pile ou face', 'on y va', 'quelle heure est il', 'quel jour on est'])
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
    expect(n).toBeGreaterThan(1500)
    for (const [k, b] of Object.entries(toutes)) for (const { v } of TONS_MASCOTTE) { const l = b[v].split('\n').map((x) => x.trim()).filter(Boolean); expect(new Set(l).size, k).toBe(l.length) }
  })
  it('jamais un mot sur le physique ou le poids de la personne, ni d’appel à manger moins', () => {
    const interdits = /\b(gros|grosse|gras double|obèse|moche|laide?|maigrichon|bouboule|bedaine|bourrelet|mange moins|mangez moins|saute un repas|sauter un repas|régime strict)\b/i
    for (const [k, b] of Object.entries(toutes)) for (const l of b.mechant.split('\n')) expect(/gros (exercices?|gorille|muscles?|reste)|plus gros/i.test(l) || !interdits.test(l), `${k} : ${l}`).toBe(true)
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
