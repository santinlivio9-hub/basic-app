import { distance, normaliser } from './recherche.ts'

/**
 * Comprend un message, sans réseau : une suite de motifs, du plus grave au plus vague. Le premier qui convient gagne.
 * Les motifs s'écrivent sur un texte sans accents ni ponctuation (`j ai la flemme`), les chiffres gardent leur virgule.
 */
export type Sujet = (typeof SUJETS)[number][0]

/** Comme `normaliser`, mais garde les nombres à virgule et les « ? ». */
export const plat = (t: string): string => t.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/(\d)\s?,\s?(\d)/g, '$1.$2').replace(/×/g, ' x ').replace(/[^a-z0-9.?%+/]+/g, ' ').replace(/(?<!\d)\.|\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim()

const SMS: [RegExp, string][] = [
  [/(?<!\d ?)\bg (?!de\b|d\b)/g, 'j ai '], [/\bj ?ai\b|\bjai\b|\bj aie\b/g, 'j ai'], [/\b(chui|chuis|jsui|jsuis|j suis|chu)\b/g, 'je suis'], [/\bj ?(peu|peux) /g, 'je peux '], [/\bjveux?\b/g, 'je veux'], [/\bjfais?\b/g, 'je fais'], [/\bjvais?\b/g, 'je vais'], [/\bjm\b/g, 'je m'],
  [/\b(pk|pq|prq|pkoi|pourkoi)\b/g, 'pourquoi'], [/\b(ajd|auj|ojd|aujourdhui)\b/g, 'aujourd hui'], [/\bbcp\b/g, 'beaucoup'], [/\b(pcq|pck|psk|pasque)\b/g, 'parce que'], [/\b(koi|kwa)\b/g, 'quoi'], [/\bct\b/g, 'c etait'], [/\b(dmn|2main|dem1)\b/g, 'demain'], [/\bcb\b/g, 'combien'], [/\b(mtn|mnt)\b/g, 'maintenant'], [/\b(flm|flemme+|flemm)\b/g, 'flemme'], [/\bptn\b/g, 'putain'], [/\bdsl\b/g, 'desole'], [/\b(au|le|mon) do\b/g, '$1 dos'], [/\bdeg\b/g, 'degoute'], [/\bjpeux\b/g, 'je peux'], [/\bqd\b/g, 'quand'], [/\btt\b/g, 'tout'], [/\bds\b(?= (la|le|les|mon|ma|une?)\b)/g, 'dans'], [/\bpr\b(?= (le|la|les|mon|ma|mes)\b)/g, 'pour'], [/\bkess?\b/g, 'qu est ce'], [/\b(oklm|tranquilou)\b/g, 'tranquille'], [/\bmdrr+\b/g, 'mdr'], [/\bsava\b/g, 'ca va'],
]
/** Abréviations de messages : « chui kc jai pa envi » se lit comme du français. Garde les nombres et les « ? ». */
export const deplier = (texte: string): string => SMS.reduce((t, [m, r]) => t.replace(m, r), plat(texte)).replace(/\b(pa)\b(?! ?pa)/g, 'pas').replace(/\benvi\b/g, 'envie').replace(/\s+/g, ' ').trim()

/** Mots que l'on corrige quand rien n'est compris : une faute de frappe, pas plus. */
const MOTS_CLES = 'flemme fatigue motivation courbatures proteines entrainement programme exercice creatine sommeil records epaules pectoraux biceps triceps echauffement recette calories etirement stagne progresse musculation debutant alcool'.split(' ')
/** Une faute de frappe dans un mot important : « couratures », « protiene ». */
const corriger = (t: string) => t.split(' ').map((m) => (m.length < 6 ? m : MOTS_CLES.find((k) => m !== k && distance(m, k, 1) <= 1) ?? m)).join(' ')

const NB = '\\d+(?:\\.\\d+)?|une?|deux|trois|quatre|cinq|six|sept|huit|dix|quinze|vingt|trente'
const JOUR = '(?:apres )?demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|ce week ?end|(?:la semaine|le mois) prochaine?|en janvier|plus tard'
const SPORT = 'entrain\\w*|salle|seance|muscu\\w*|sport|bouge\\w*'

const PARTIES = 'epaules?|genoux?|dos|poignets?|coudes?|chevilles?|nuque|cou|hanches?|cuisses?|mollets?|bras|jambes?|pieds?|cotes|lombaires?|pectoraux|pecs?|biceps|triceps|ischios?|adducteurs?|main|doigts?|avant bras|trapezes?|fesses?|fessiers?|tendons?'

const SUJETS = [
  // Ce qui passe avant tout le reste : réponses sérieuses, quel que soit le ton choisi.
  ['detresse', /suicid|envie de mourir|(plus|pas) envie de vivre|(me|m) faire du mal|mettre fin a (mes|ma)|en finir avec (la|ma) vie|veux mourir|scarifi/],
  ['urgence', /(mal|douleur|serre|pointe|oppress)\w* .{0,18}(poitrine|coeur|thorax)|(poitrine|coeur|thorax) .{0,18}(fait mal|serre|oppress|bizarre)|malaise|evanoui|tombe dans les pommes|perdu connaissance|du mal a respirer/],
  ['tca', /fai(s|t|re) vomir|vomir (apres|mon|mes|pour)|anorexi|boulimi|(je|j) (ne )?mange plus (rien|du tout)|(arret|cess)\w+ de manger|jeun\w* (de |pendant )?\d+ jours?|manger (que )?[1-9]00 (k ?)?cal|laxatif|deteste mon corps|me trouve (gros|moche|laid|degueu)/],
  ['dopage', /steroide|dopage|\bdope[rsz]?\b|\btesto|anabolis|\bsarms?\b|trenbolone|clenbuterol|dianabol|hormone de croissance/],
  ['malade', /\bmalade|fievre|grippe|rhume|covid|gastro|angine|nausee|j ai vomi|mal (a la (tete|gorge)|au (crane|ventre))/],
  ['courbatures', /courbature|courbatu|mal partout/],
  ['douleur', new RegExp(`(mal|douleurs?) (a |au |aux |a la |a l |dans |en |sur )(le |la |les |mon |ma |mes |l )?(${PARTIES})|(${PARTIES}) (me |m )?((fait|font) (tres |super |trop |encore )?mal|tire|tirent|coince|craque|lance|brule)|\\bbless(e|ure|er)|ca (me )?fait (tres |super )?mal|claquage|(genou|cheville|poignet|coude|epaule|main|doigt|pied)s? .{0,8}(gonfle|enfle|bloque)\\w*|elongation|entorse|tendinite|dechirure|lumbago|sciatique|hernie|douleur`)],
  ['maigrirvite', /(perdre|maigrir|secher|fondre|mincir).{0,30}(vite|rapid|en (une|un|deux|1|2) (semaine|mois|jour))|regime (express|strict|eclair)|(sauter|saute) (le|les|mes|un|des) (repas|dejeuner|diner|petit)/],
  ['age', /quel age (as|t|a)|t as quel age|tu as quel age/],

  // Ce qui se dit de soi : à lire avant les demandes, qui partagent leurs mots.
  ['effort', new RegExp(`(j ai|je viens de|on a) .{0,10}(fait|faire|couru|courir|marche|nage|roule|pedale|enchaine|tenu) .{0,12}\\b(${NB}) ?(pompes?|tractions?|abdos?|crunchs?|squats?|fentes?|dips|burpees?|km|kilometres?|min|minutes?|heures?|h|longueurs?|pas)\\b(?! de repos)`)],
  ['absence', new RegExp(`(ca fait|depuis) .{0,14}\\b(${NB}) (jours?|semaines?|mois|ans?)\\b.{0,34}(${SPORT}|pas (alle|venu|retourne)|rien f)|\\b(pas|plus|rien)\\b .{0,26}(depuis|ca fait) .{0,14}(jours?|semaines?|mois|ans?|longtemps)|(ca fait|depuis) (super |tres |trop )?longtemps.{0,34}(${SPORT})`)],
  ['promesse', new RegExp(`(j irai|j y vais|j y retourne|je (le |la |m y |m )?(ferai|fais|mets|mettrai|remets|remettrai|reprends|reprendrai|recommence|commence|commencerai)|on verra( ca)?|ca sera|ce sera|plutot|je bosse) (.{0,18} )?(${JOUR})\\b|\\b(${JOUR}) (j y vais|j irai|je (le |la |m y )?(fais|ferai|mets|remets|reprends|commence)|promis|c est sur)|^(${JOUR})$`)],
  ['doute', /j (y )?arrive (pas|plus|jamais|a rien)$|j y arrive (pas|plus|jamais)|je suis (trop |vraiment |tellement )?(nul|naze|faible|mauvais)|ca sert a rien|pas (fait|faite) pour (ca|la muscu|le sport)|(je (n )?|j )y arriverai (pas|jamais)|me trouve (nul|nulle|naze)|trop dur pour moi/],
  ['compare', /(mon|ma|mes|un|le) (pote|potes|copain|copine|frere|soeur|ami|amis|cousin|collegue|gars) .{0,20}(souleve|pousse|met plus|tire|fait plus|est plus)|(plus fort|mieux|plus lourd) que moi/],
  ['ennui', /je m (ennuie|emmerde)|je me fais chier|rien a faire|sais pas quoi faire|\bennui/],
  ['ecran', /jeux? video|\b(la|ma) (console|manette|play)\b|playstation|\bps5|xbox|fortnite|valorant|tik ?tok|scroll|(un dernier|encore un) episode/],
  ['juron', /^(oh )?(putain|bordel|merde|fait chier|fuck|punaise|mince|zut|la vache)( .{0,10})?$/],
  ['ettoi', /^(et |sinon )*toi( .{0,14})?( ?\?)?$|\bet toi ?\?+$/],

  // Actions et chiffres.
  ['annuler', /^(annule|supprime|efface|retire)( (ca|le|tout|la derniere|le dernier).*)?$/],
  ['poids', /(je (pese|fais)|(mon )?poids( est| c est| du jour)?|la balance( dit| affiche)?|pesee|suis a|note( mon poids)?) ?(a |de |: ?)?(\d{2,3}(\.\d+)?)( ?(kg|kilos?))?$|^(\d{2,3}(\.\d+)?) ?(kg|kilos?)( ce matin| a jeun| aujourd hui)?$/],
  ['mesure', /(tour|tours) d.{1,4}(bras|avant bras|poitrine|ventre|taille|cuisses?|mollets?|cou|hanches|epaules).{0,14}\d{2,3}|(mon|mes|ma) (bras|avant bras|poitrine|ventre|cuisses?|mollets?|cou|hanches|epaules).{0,10}\d{2,3}(\.\d+)? ?cm/],
  ['calculrm', /\d{2,3}(\.\d+)? ?(kg|kilos?)? ?(x|fois|pour) ?\d{1,2}\b|\d{2,3}(\.\d+)? ?(kg|kilos?)? ?(x|fois|pour|sur|a|,)? ?\d{1,2} ?(x|fois|rep|repet)|\d{1,2} ?(x|rep\w*|fois) ?(a|avec|de|x)? ?\d{2,3}(\.\d+)?( ?(kg|kilos?))?|\d{2,3} ?x ?\d{1,2}\b/],
  ['poidsevolution', /(combien|j ai) .{0,12}\b(perdu|pris|grossi|maigri)(?! (mon|ma|mes|une?|le|la|les|l|du|des|rendez|froid|soin|le temps)\b(?! (poids|kilos?|muscles?|gras|kg)))|evolution .{0,8}poids|(mon|courbe).{0,10} poids|mon poids|je pese combien|combien je pese/],
  ['repasjour', /(qu est ce que|quoi|ce que) .{0,10}j ai (deja )?(mange|note)(?!.*\bhier\b)|j ai (deja )?(mange|note) quoi(?!.*\bhier\b)|^repasjour$/],
  ['valeuraliment', /(combien|quoi|quelle?s?|y a t il|c est).{0,16}(calorie|kcal|proteine|prot|glucide|lipide|macro)s?\b.{0,14}(dans|d un|d une|du|des|de la|de l|pour \d)|(calorie|kcal|proteine|glucide|lipide|macro)s? (dans|d un|d une|du|des|de la|pour) |c est calorique/],
  ['proteinescombien', /combien .{0,14}prot(eine)?s?\b|(mes|quota).{0,10}proteine|proteines? (par jour|il me|me manque|reste)|assez de proteine|^(les |mes )?proteines?( ?\?)?$/],
  ['quota', /(combien|quoi).{0,16}(il me reste|reste|kcal|calorie)|(mes|mon|nombre de) (calorie|kcal|macro|quota)|il me reste (combien|quoi)|\bquota\b|\bmacros?\b|bilan (du jour|de la journee|repas)/],
  ['idee', /(quoi|qu est ce que? (je|j)).{0,14}(mange|manger|bouffe|grignoter|cuisine)|(mange|manger|bouffe|cuisine)\w* quoi|idees? (de |d )?(repas|recette|diner|dejeuner|petit|collation|gouter|encas)|recette|j ai (tres |trop |super )?(faim|la dalle)|\bg (faim|la dalle)|petit creux|menu|bon (petit ?dej|gouter|diner|repas)|(pas|rien) (encore )?mange\b/],
  ['lancer', /(lance|demarre|commence|on (y )?(va|commence|attaque)|je (commence|demarre|lance|vais)|c est parti pour).{0,20}(seance|entrainement|muscu|salle)|^(on s entraine|(allez )?on y va|allez on y va|go|let s go|c est parti)$/],
  ['seancefinie', /(j ai|je viens de|on a) .{0,14}(fini|termine|boucle|fait).{0,14}(seance|entrainement|muscu|salle|training)|seance (finie|terminee|faite|bouclee)|je (sors|rentre) de la salle|retour de la salle/],
  ['chargedite', /^j ai (fait|mis|pousse|tire|souleve|porte|passe) (a )?\d{2,3} ?(kg|kilos?)?( (au|a la|a l|sur|en) .*)?$/],
  ['seancesautee', /(saute|rate|loupe|manque|sech[ea]\w*) (la|ma|une|mes|les|des|deux|2) (seance|entrainement)|pas (ete|alle|allee) (a la salle|m entrainer)|pas fait (ma|la) seance|^j ai (encore )?(seche|saute|zappe)$/],
  ['recordbattu', /(battu|explose|nouveau|fait un).{0,16}(record|pr\b|max)/],
  ['records', /(mes|voir|quel|quels|mon|meilleur).{0,14}(records?|perfs?|performances?)|\brecords?\b/],
  ['rm', /\b1 ?rm\b|\brm\b|mon max|charge max|maximum au|max (au|en|a la|a l)/],
  ['chargeconseil', /(combien|quelle?).{0,14}(je mets|mettre|charge|poids|lourd|kilos).{0,30}(au|a la|a l|sur|pour|en)|quelle charge|je mets quoi (comme|en) (poids|charges?)|je mets combien|combien de kilos/],
  ['remplacer', /(machine|appareil|banc|cage|rack|poulie|presse).{0,14}(occupe|prise|pris|casse|en panne|hs\b)|(est|sont|encore|toujours|deja) (occupee?s?|prise?s?|cassee?s?|en panne)$|remplace|alternative|a la place d/],
  ['negliges', /(quels?|quoi|qu est ce que|qu ai je|j ai) .{0,24}(neglig\w*|delaiss\w*|en retard|pas travaill\w*)\b(?!.{0,10}(aujourd|ce matin))|muscles? (neglig|oublie|en retard|delaiss)\w*|^negliges$/],
  ['derniere', /(ma |la )?derniere seance|(la|ma) seance (d hier|d avant|precedente)|quand .{0,20}(entraine|derniere)/],
  ['semaine', /(ma|cette|la) semaine|combien de seances? (j ai|cette|ce)|bilan (de la )?semaine|mes stats|statistique/],
  ['prochaine', /(prochaine|quelle|quoi comme|mon|ma) (seance|programme|routine|entrainement)|on (fait|bosse|travaille) quoi|qu est ce qu on (fait|bosse)|je (dois |vais )?(fais|faire|bosse|bosser|travaille|travailler) quoi|programme (du jour|d aujourd)|que faire aujourd|seance (du jour|d aujourd|de demain)|c est quoi le programme/],
  ['programme', /programmes?|\broutines?\b|quel split|full ?body|\bppl\b|push pull/],
  ['combienseances', /combien de (seances?|fois) (par|chaque|dans la|la) semaine|combien de jours/],
  ['combienseries', /combien de (series?|sets?)|nombre de series?|volume (par|ideal|optimal)/],
  ['combienreps', /combien de rep(?!os)|nombre de rep(?!os)|plage de rep|(8|10|12|15) ?(ou|a) ?(8|10|12|15)/],
  ['reposserie', /(temps|combien|duree).{0,14}repos|repos entre|combien de temps entre/],

  // Conseils.
  ['definition', /(c est quoi|ca veut dire|definition|signifie|difference entre).{0,24}(hypertroph|superset|biset|drop ?set|tempo|\brir\b|volume|amplitude|\bpr\b|1 ?rm|congestion|excentrique|concentrique|isometri|failure|pyramid|aerobi|unilateral|compose|polyarticul|isolation|tonnage)/],
  ['technique', /comment (on )?(fai(s|t|re)|execute|realise|utilise|marche|regle)|technique|consigne|execution|bonne forme|bon mouvement|explique.{0,10}(moi )?(le|la|l|les) /],
  ['exosmuscle', /(exercices?|exos?|machines?|bosser|travailler|muscler|developper|grossir|prendre).{0,24}(pec|dos|epaule|bras|bicep|tricep|abdo|cuisse|jambe|quadri|ischio|fessier|mollet|trapeze|lombaire|avant bras|oblique|adducteur|abducteur|dorsaux|poitrine|gainage)/],
  ['creatine', /creatine/],
  ['whey', /\bwhey|proteine en poudre|\bshakers?\b|\bisolat|caseine/],
  ['prework', /pre ?work|booster|cafeine|\bcafe\b/],
  ['complement', /complement|bcaa|vitamine|omega|magnesium|zinc\b|ashwagandha/],
  ['eau', /\bboire\b|hydrat|\beau\b|\bsoif\b/],
  ['alcool', /alcool|trop bu|\bbieres?\b|\bcuite\b|soiree|gueule de bois|\bapero|\bvodka|\bwhisky|bourre/],
  ['craquage', /craque|fast ?food|mcdo|macdo|burger king|\bkfc|trop mange|abuse|cheat|ecart|(mange|pris) n importe quoi|culpabilis/],
  ['jeune', /jeune intermittent|\bjeuner?\b|16 ?\/ ?8/],
  ['sucre', /\bsucre|bonbon|grignot/],
  ['seche', /\bseche|\bsecher|perdre (du |quelques |\d+ ?)?(gras|poids|ventre|kg|kilos?)|maigrir|deficit|\bregime\b/],
  ['masse', /prise de masse|\bmasse\b|prendre (du (muscle|poids|volume)|\d+ ?(kg|kilos))|\bsurplus|grossir/],
  ['sommeil', /dormi|dormir|sommeil|insomnie|nuit (blanche|pourrie|courte)|\bdodo\b|mal dormi|coucher tard/],
  ['echauffement', /echauff/],
  ['etirement', /etire|souplesse|stretch|mobilite/],
  ['cardio', /cardio|courir|course a pied|running|footing|\bvelo\b|rameur|tapis|(?<!ca )\bmarche/],
  ['stagne', /stagn|plateau|progresse (plus|pas)|bloque|pas progresse|perds (pas|plus) (de |du )?(poids|gras)|n avance (plus|pas)|resultats?/],
  ['deload', /deload|decharge|semaine legere|surentrain/],
  ['echecseries', /echec|\brir\b|reserve/],
  ['debutant', /debut(ant|e|er|ante)|je (commence|reprends) (la )?(muscu|le sport)|par ou commencer|par quoi commencer|jamais fait de muscu/],
  ['peursalle', /(peur|honte|gene|stress|ose).{0,24}(salle|regard|gens|monde|autres)|(regard|juge).{0,14}(gens|autres|moi)|(gens|autres|monde) .{0,8}(regarde|juge)\w*|intimid/],
  ['partenaire', /partenaire|\bpote\b.{0,14}(salle|muscu)|seul a la salle|tout seul/],
  ['jambes', /leg ?day|jour (de|des) jambes|\bjambes?\b|\bsquat|mollets?\b/],
  ['pecs', /\bpecs?\b|pectora|developpe couche|\bbench/],
  ['bras', /\bbras\b|biceps|triceps|\bcurls?\b/],
  ['dos', /\bdos\b|tractions?|\btirage/],
  ['abdos', /abdos?|abdominaux|tablettes?|gainage|six ?pack/],
  ['jourrepos', /jour (de |off|sans )|je me repose|\brepos\b|\boff\b|recuperation|recup/],

  // Humeurs.
  ['flemme', /flemme|j hesite a (y aller|aller|m entrainer)|(pas|plus|aucune) (trop )?(envie|motiv)|motivation|demotiv|paresse|procrastin|j irai demain|demain j y vais|(pas|plus) le courage|envie de rien/],
  ['pasletemps', /\bj ai (que |juste |seulement )?\d+ ?(min|minutes?)\b|peux pas (venir|y aller|aller a la salle)|(pas|plus) (trop |assez )?le temps|pas de temps|deborde|trop de (boulot|travail|cours|devoirs)|emploi du temps/],
  ['fatigue', /fatigue|creve\b|\bkc\b|\bko\b|epuise|\bhs\b|mort de fatigue|suis (mort|morte|vide)\b|claque\b|lessive|sommeil/],
  ['stress', /stress|angoiss|anxie|pression|\bpanique|\bexam|partiel|\bds\b|oral\b/],
  ['triste', /triste|degoute|me sens (tres |trop |vraiment |super )?mal|je (ne )?vaux rien|je suis une merde|personne m aime|deprim|mal au moral|pas (trop )?(bien|le moral|la forme)|(ca |sa )va pas|ca va mal|\bseule?\b|pleur|rupture|largue|\bdecu|moral a zero|je suis (trop |vraiment )?nul/],
  ['colere', /enerve|\bcolere|\brage\b|vener|saoule|ca me gonfle|marre/],
  ['rate', /(j ai |je me suis )?(rate|foire|echoue|loupe|craque|pas reussi|pas pu|lache la barre)/],
  ['joie', /me sens (tres |trop |super |vraiment |hyper )?(bien|mieux)|(trop|super|hyper|tres) (content|heureu|bien|cool)|heureu|je suis (content|fier|au top|en forme)|au top|la patate|nickel|genial|youpi|trop bien/],

  // Conversation.
  ['fait', /^(c est |j ai |voila )?(bien )?(fait|fini|termine)$/],
  ['tenue', /(change|enfile|mets|porte|essaie).{0,16}(tenue|habits?|vetement|fringue|chapeau|casquette|lunettes|costume|treillis)|habille|garde ?robe|\bstyle\b|relooke/],
  ['tongentil', /(sois|parle|deviens|passe).{0,20}(gentil|sympa|doux|cool)|mode gentil|plus gentil|calme toi/],
  ['tonmechant', /(sois|parle|deviens|passe).{0,20}(mechant|dur|hardcore|severe|cruel)|mode (mechant|hardcore)|plus (mechant|dur)|insulte moi|clash|crie moi/],
  ['tonmuscle', /(sois|parle|deviens|passe).{0,20}(muscle|coach|motivant)|mode (muscle|coach)/],
  ['persorato', /(mets|passe|appelle|ou est|veux|change).{0,14}rato|parler a rato/],
  ['persolivio', /(mets|passe|appelle|ou est|veux|change).{0,14}livio|parler a livio/],
  ['aide', /(tu|vous) (sais?|peux|peut) (faire )?quoi|qu est ce que tu (sais|peux)|a quoi tu sers|comment (ca marche|tu marches|t utiliser)|^aide|help|tes fonctions/],
  ['quitues', /(tu es|t es|c est) qui|qui (es tu|t es|tu es)|ton (nom|prenom)|tu t appelles|presente toi|t es quoi/],
  ['ia', /(es|t es|tu es) (une )?(ia|robot|intelligence|chatgpt|claude|humain|reel|vrai|bot)|intelligence artificielle/],
  ['createur', /qui t a (cree|fait|programme|code)|ton createur/],
  ['militaire', /armee|militaire|soldat|reserv|treillis|service|regiment|caserne/],
  ['fromage', /^(?!.*blague).*(fromage|gruyere|comte|\bsouris\b|\brat\b|queue|moustache)/],
  ['blague', /blague|fais moi rire|raconte.{0,12}(truc|drole|histoire)|une vanne|joke|humour/],
  ['encore', /^(encore|une autre|un autre|autre|encore une|re|suivante?|plus)( stp| svp)?$/],
  ['defi', /\bdefis?\b|challenge|mission|donne moi un truc a faire/],
  ['quiz', /\bquiz|question.{0,10}muscu|teste moi|culture (muscu|sport)|le savais tu|apprends? moi|anecdote/],
  ['jeu', /pierre|feuille|ciseaux|\bjoue[rs]?\b|\bjeux?\b|chifoumi/],
  ['piece', /pile ou face|lance une piece/],
  ['motive', /motive|booste|encourage|secoue|bouge moi|pousse moi|reveille moi|allez\b|citation|phrase/],
  ['compliment', /(t es|tu es|vous etes) (trop |vraiment |super |tres |le plus |la plus |le |la |un |une )*(fort|cool|genial|beau|belle|drole|sympa|gentil|mignon|meilleur|top|gent|parfait|incroyable|bg|boss|stylee?)|bien joue|bravo|j aime bien|bg\b|chapeau$/],
  ['amour', /je t aime|jtm|t adore|tu me manques|mon amour|bisous?|calin|epouse moi|coeur sur toi/],
  ['insulte', /\bcon\b|connard|connasse|encul|pute|salope|merde|ta gueule|\btg\b|ntm|nique|batard|abruti|debile|idiot|imbecile|cretin|bouffon|t es nul|tu sers a rien|tu pues|je te (deteste|hais)|degage|casse toi|ferme la|moche|clown|t es mechant|tu (me )?(fais|casses) .{0,8}(chier|couilles|iech)|tu m (emmerde|saoule|enerve|gonfle)s?/],
  ['vider', /(vide|efface|supprime|nettoie|reset).{0,12}(discussion|conversation|messages?|chat|historique)/],
  ['silence', /tais toi|chut|laisse moi|lache moi|arrete de parler|tu parles trop/],
  ['desinstalle', /desinstall|supprime.{0,8}(l )?appli|je pars|j arrete (la|le) (muscu|sport)|abandonne|je lache/],
  ['desole', /desole|pardon|excuse/],
  ['merci', /merci|thanks|\bthx\b|remerci/],
  ['bonnenuit', /bonne nuit|je vais (dormir|au lit|me coucher)|\bdodo\b/],
  ['aurevoir', /au revoir|\bbye|\bciao|a plus|a demain|a bientot|\btchao|a toute|bonne (journee|soiree|aprem)|salut a|j y vais/],
  ['bonjour', /^(bonjour|salut|coucou|hello|hey|yo|wesh|slt|bjr|cc|bonsoir|re|hola|he|eh|allo|ola)\b(?!.*\b(ca|tu) vas?\b)/],
  ['cava', /(ca|sa|tu) va\b|comment (tu vas|vas tu|allez|ca se passe)|la forme|quoi de neuf|bien ou quoi|tu fais quoi|ca dit quoi/],
  ['cavabien', /^(ca va|bien|super|tranquille|nickel|oui ca va|en forme|pepouze|tres bien|pas mal|impec)( et toi)?$/],
  ['heure', /quelle heure|l heure qu il est/],
  ['date', /(quel jour|quelle date|on est (le )?(quel|quand))/],
  ['meteo', /meteo|quel temps|temps qu il fait|il pleut|il fait (froid|chaud|beau|moche)|canicule|\bneige/],
  ['ecole', /ecole|cours|\bfac\b|\biut\b|lycee|college|devoirs?|reviser?|revision|etudes?|prof\b/],
  ['travail', /boulot|travail|\btaf\b|bureau|patron|chef\b|collegue/],
  ['foot', /\bfoot|\bmatch|ligue|coupe du monde|\bbut\b|mbappe|psg/],
  ['musique', /musique|playlist|\brap\b|chanson|\bson\b|ecouteurs/],
  ['film', /\bfilm|\bserie\b|netflix|manga|anime\b|rocky/],
  ['vacances', /vacances|plage|voyage|week ?end/],
  ['anniversaire', /anniversaire|anniv/],
  ['noel', /noel|nouvel an|bonne annee|reveillon|fetes/],
  ['amourvie', /copine|copain|\bdate\b|rencard|tinder|\bmeuf|\bmec\b|celibataire|\bmariee?\b|crush|seduire/],
  ['argent', /argent|\bprix\b|cher\b|riche|abonnement|\beuros?\b/],
  ['animal', /\bchat\b|\bchien|animal|animaux/],
  ['sens', /sens de la vie|pourquoi (on )?(vit|existe)|univers|philosoph/],
  ['pourquoi', /^pourquoi/],
  ['rire', /\bmdr|\blol|\bptdr|haha|hihi|\bxd\b|jpp|\bmort de rire|trop drole/],
  ['saispas', /^(jsp|je sais pas|sais pas|aucune idee|j en sais rien|peut etre|bof|mouais|boarf|on verra)\b|tu en penses quoi|t en penses quoi|ton avis/],
  ['non', /^(non|nan|nn|nope|pas question|jamais|non merci|no|nah|laisse tomber)\b/],
  ['oui', /^(oui|ouais|ouep|yes|yep|ok|okay|d accord|dac|vas y|vasy|carrement|bien sur|allez|grave|go|chaud|volontiers|oe|ui|si|parfait|ca marche|deal)\b/],
  ['question', /\?|^(qui|que|quoi|quand|ou|comment|combien|est ce|quel)/],
] as const satisfies readonly (readonly [string, RegExp])[]

export const NOMS_SUJETS: readonly Sujet[] = SUJETS.map(([id]) => id)

/** Sujet du message, ou null si rien ne convient. `sauf` : sujets à ignorer, quand on a déjà tenté. */
export function sujetDe(texte: string, sauf: ReadonlySet<string> = new Set()): Sujet | null {
  const t = deplier(texte)
  if (!normaliser(t)) return null
  const lire = (x: string) => SUJETS.find(([id, r]) => !sauf.has(id) && r.test(x))?.[0] ?? null
  const s = lire(t)
  if (s && s !== 'question' && s !== 'pourquoi') return s
  const x = corriger(t)
  return (x !== t && lire(x)) || s
}
/** Réponses qui restent les mêmes dans tous les tons. */
export const GRAVES: ReadonlySet<string> = new Set(['detresse', 'urgence', 'tca'])

const nombre = (t: string | undefined): number | null => (t === undefined ? null : Number(t))
export function poidsDit(texte: string): number | null {
  const m = /(\d{2,3}(?:\.\d+)?) ?(?:kg|kilos?)?/.exec(plat(texte))
  const v = nombre(m?.[1])
  return v !== null && v >= 30 && v <= 300 ? v : null
}
/** « 80 kg x 8 », « 8 reps à 80 », « 80x8 ». Le nombre suivi de « rep » est celui des répétitions, sinon la charge vient d'abord. */
export function serieDite(texte: string): { charge: number; reps: number } | null {
  const t = plat(texte)
  const a = /(\d{1,3}(?:\.\d+)?) ?(kg|kilos?|rep\w*|fois|x)? ?(?:x|a|avec|de|pour|sur|fois)? ?(\d{1,3}(?:\.\d+)?) ?(kg|kilos?|rep\w*|fois)?/.exec(t)
  if (!a) return null
  const x = Number(a[1]), y = Number(a[3])
  const inverse = /^(rep|fois)/.test(a[2] ?? '') || /^(kg|kilo)/.test(a[4] ?? '')
  const [charge, reps] = inverse ? [y, x] : [x, y]
  return Number.isInteger(reps) && reps >= 1 && reps <= 50 && charge >= 1 && charge <= 700 ? { charge, reps } : null
}
