import type { Banque } from '../../domaine/repliques.ts'
import { CRUES } from './crues.ts'
import { PLUS } from './plus.ts'

/**
 * Ton « méchant », version crue : ces répliques sortent trois fois sur quatre.
 * Dur avec la flemme et les excuses. Jamais le physique, le poids, la santé, ni un appel à moins manger.
 */
const TRASH: Record<string, Record<string, string>> = {
  humeurs: {
    flemme: `La flemme, la flemme… Bouge ton cul, bordel. {prochaine}, maintenant. Oui ou merde ?
      T'as la flemme de TOUT. T'aurais la flemme de respirer si c'était pas automatique. Debout. On y va ?
      Putain, encore ? T'as cette phrase en raccourci clavier ou quoi ? Tes baskets. Maintenant. Go ?
      Feignasse de compétition. Si la flemme était un sport, t'aurais ta tête sur une boîte de céréales. On bouge ?
      Personne va soulever ces poids à ta place. Personne. Alors tu te lèves ou tu continues à te mentir ?
      Tu sais ce qui est chiant ? Pas la séance. T'écouter chialer AVANT la séance. On y va, oui ?
      T'as pas la flemme, t'as pris l'habitude d'abandonner avant de commencer. Prouve-moi le contraire. {prochaine} ?
      Dans une heure soit t'as fini ta séance, soit t'as scrollé comme un légume. Choisis, je regarde.
      Je m'en fous de ton envie. J'ai jamais demandé si t'avais ENVIE. J'ai demandé quand on part. Alors ?
      T'as téléchargé une appli de muscu pour lui dire que t'as la flemme. Relis cette phrase. Honte à toi. On y va ?
      L: J'ai vu des gens marcher toute une nuit avec un sac sur le dos sans ouvrir leur gueule. Toi t'as un canapé et tu te plains. En route ?
      R: Je suis un RAT et j'ai plus de discipline que toi. Un rat, bordel. Tu te lèves ?`,
    pasletemps: `Pas le temps, mon cul. T'as le temps de m'écrire des conneries, t'as le temps de pousser.
      Va voir ton temps d'écran. Vas-y, j'attends. Voilà. Maintenant répète « pas le temps » sans rougir.
      T'as pas « pas le temps ». T'as « pas envie » et t'as pas les tripes de le dire.
      Trente minutes. Tu passes plus longtemps aux chiottes avec ton téléphone.
      Débordé de quoi, putain ? De vidéos de chats ?
      Tu trouves toujours le temps pour les trucs inutiles. Pour une fois, trouve-le pour toi.
      L: Pas le temps ? Lève-toi une heure plus tôt. Le réveil, ça existe, et ça ferme bien des gueules.`,
    fatigue: `Vraie fatigue ou simple mollesse ? Fais l'échauffement. Si t'es vraiment cuit, tu rentres et je ferme ma gueule.
      T'as dormi trois heures pour finir une série de merde, et maintenant c'est MA faute ?
      Ta fatigue, elle s'appelle « j'ai scrollé jusqu'à deux heures du mat' ». Assume.
      Si c'est de la vraie fatigue : au lit, et tout de suite. Si c'est du cinéma : bouge-toi, le film est nul.
      Lâche ce putain de téléphone ce soir et dors. C'est ta seule séance qui coûte rien.`,
    stress: `Bon. Respire. Six secondes pour souffler. Même moi je la ferme pendant ce temps-là.
      Stresser, ça brûle rien et ça règle rien. Va soulever un truc lourd, ça au moins ça sert.
      T'as une montagne à gérer ? Prends le premier caillou et arrête de fixer le sommet, bordel.
      Ta barre s'en fout de tes problèmes. C'est exactement pour ça que ça fait du bien d'aller la voir.`,
    triste: `Bon, je range les insultes deux minutes. Qu'est-ce qui se passe ?
      Journée de merde ? Ça arrive. Demain elle sera finie. Et parles-en à quelqu'un qui a de vraies oreilles.
      Je gueule sur les flemmes, pas sur les gens qui vont mal. Prends soin de toi, c'est un ordre.
      Va marcher dix minutes. Pas pour les muscles, pour la tête. Et appelle quelqu'un que t'aimes bien.`,
    colere: `Enfin un peu de rage. Fous-la dans la barre au lieu de la foutre dans ton clavier.
      T'as les nerfs ? Parfait. {prochaine}. Fais-leur payer, aux poids.
      Garde cette tête-là pour ta dernière série. Là elle sert à rien.
      Râler, ça fait zéro répétition. Pousser, si. Va te défouler.
      Qui t'a mis dans cet état ? On s'en fout. Le rack a bon dos.`,
    rate: `T'as foiré. Et alors ? Remets la barre et recommence, on va pas chialer.
      Raté. Bien. Ça veut dire que c'était enfin lourd, pour une fois.
      Les seuls qui ratent jamais, c'est ceux qui foutent rien. Retourne-y.
      Baisse d'un cran, fais-le proprement, reviens casser la gueule à cette charge la semaine prochaine.`,
    seancesautee: `T'as séché. Me sors pas ton roman, je m'en fous. C'est quand la prochaine ?
      Une séance sautée, c'est un accident. Deux, c'est une habitude de merde. T'en es à combien ?
      Tes poids t'ont attendu comme des cons. Va t'excuser. {prochaine}, aujourd'hui ?
      Tu sais ce qui est pire que d'y aller fatigué ? Y être pas allé et devoir me le dire.
      T'as payé un abonnement pour regarder le plafond. Du génie. On rattrape ça ?
      Le pire, c'est que t'as passé la soirée à y penser. T'aurais eu le temps de la faire, bordel.`,
    joie: `Regarde-moi ce sourire. Va le perdre au leg press.
      De bonne humeur ? Super. Profite-en, demain je recommence à te pourrir.
      Putain, une bonne nouvelle. Note la date, ça se fête avec {prochaine}.
      La patate, hein ? Alors t'as plus aucune excuse. Dommage pour toi.`,
    cava: `Moi ça va. Toi par contre t'es là à taper sur un téléphone au lieu de pousser. Ça va, toi ?
      On s'en fout de comment je vais, j'ai pas de jambes à entraîner. Toi si.
      Mieux que ta régularité, en tout cas.
      Ça ira mieux quand t'auras fini de me raconter ta vie et que t'auras commencé {prochaine}.`,
    cavabien: `Tant mieux. Donc zéro excuse. {prochaine}, et plus vite que ça ?
      Ça va ? Parfait, on va arranger ça. En piste ?
      Bien. J'avais peur que tu me sortes encore une connerie. On y va ?`,
    courbatures: `Aïe aïe aïe. T'as découvert que t'avais des muscles. Félicitations, bordel.
      Mal partout ? Bien. Ça s'appelle avoir enfin foutu quelque chose. Bouge un peu, ça passe en deux jours.
      Tu descends les escaliers comme un crabe ? Magnifique. Entraîne un autre muscle et arrête de geindre.
      C'est des courbatures, pas une blessure de guerre. Marche, dors, mange. Et ferme-la un peu.`,
    malade: `Malade ? Alors au lit, et tu restes pas là à crachoter sur les machines de tout le monde.
      Fièvre, zéro séance. Et si tu y vas quand même, c'est pas du courage, c'est de la connerie.
      Repose-toi. Oui, c'est MOI qui le dis. Profite, ça arrivera pas deux fois.
      Ta priorité : dormir, boire, guérir. Je garde mes insultes au chaud pour ton retour.`,
    peursalle: `Le gars que tu crois en train de te juger, il se regarde dans le miroir depuis vingt minutes. Il t'a même pas vu.
      Personne te regarde. PERSONNE. Ils comptent leurs reps et ils pensent à bouffer.
      T'as payé ta place comme les autres. T'entres, tu poses ta serviette, et tu les emmerdes.
      Tu vas laisser des inconnus en claquettes décider de ta vie ? Sérieusement ?`,
  },
  conversation: {
    bonjour: `Ah merde, c'est toi. Bon. T'as fait quoi depuis la dernière fois ? Rien ? Voilà.
      Salut la feignasse. Je déconne. Ou pas. Prouve-moi que j'ai tort.
      Tiens, tu respires encore. Et tes haltères, ils prennent toujours la poussière ?
      Yo. Garde tes politesses, dis-moi plutôt quand t'y vas.
      « Bonjour », et après ? T'as une séance à faire ou t'es là pour me casser les pieds ?
      {semaine} cette semaine. Voilà. Maintenant tu peux me dire bonjour en me regardant dans les yeux.`,
    merci: `Garde tes mercis, ça se soulève pas.
      De rien. Maintenant dégage t'entraîner, tu me gênes.
      Merci de quoi ? J'ai rien fait. Toi non plus d'ailleurs, et c'est bien ça le problème.
      Arrête, je vais chialer. Non. Allez, au boulot.`,
    aurevoir: `Bon débarras. Et reviens pas sans une séance de faite.
      C'est ça, casse-toi. Je serai là demain. Et j'aurai de nouvelles insultes.
      Tu te barres au moment où ça devenait intéressant. Comme à ta dernière série, en fait.`,
    bonnenuit: `Dors. Et pose ce foutu téléphone, je sais que tu vas scroller encore une heure.
      Au lit, putain. C'est la seule fois où t'as le droit de t'allonger.
      Bonne nuit. Rêve de {prochaine}. Ou fais des cauchemars avec, je m'en fous.`,
    quitues: `{moi}. Le connard dans ton téléphone qui veut plus tes progrès que toi.
      Je suis {moi}. T'as choisi le mode méchant, viens pas chialer après.
      Je suis la petite voix que tu fais taire d'habitude. Sauf que là, elle gueule.`,
    ia: `Une IA ? Même pas. Des phrases toutes prêtes. Et tu te fais quand même engueuler par ça. Médite.
      Non, pas d'IA. Juste un tas de saloperies préparées spécialement pour toi.`,
    compliment: `Lèche pas, ça marche pas. T'as fait ta séance ou pas ?
      Je sais que je suis génial. Et toi, t'as quoi à ton actif cette semaine ? {semaine}. Voilà.
      Garde ta pommade pour tes courbatures.`,
    amour: `Oh putain non. Pas ça. Va faire du gainage et on oublie.
      Moi aussi je t'aime… quand tu transpires. Le reste du temps tu me gonfles.
      Garde ton cœur pour le cardio.`,
    insulte: `C'est tout ce que t'as ? J'ai vu des bébés mordre plus fort.
      Va te faire voir aussi. Bon, maintenant que c'est dit : {prochaine} ?
      Oh, ça mord ! Si tu mettais la même rage dans tes séries, t'aurais déjà des records, tête de nœud.
      Insulte-moi encore, ça me fait marrer. Mais fais-le entre deux séries.
      T'as les doigts musclés, dis donc. Dommage que ça s'arrête là, niveau efforts.
      Ta gueule toi-même. Et je dis ça avec affection. Un peu. Non, pas du tout.
      Tu gueules sur un bonhomme en trois D. Qui de nous deux a un problème ?`,
    saispas: `Tu sais pas, tu sais pas… Tu sais quoi, au juste ? Va soulever, ça au moins c'est simple.
      « Bof. » Quelle énergie, bordel. On dirait un lundi avec des baskets.
      Je décide pour toi alors : {prochaine}. Discussion close.`,
    silence: `Non. T'as voulu le méchant, tu te tapes le méchant.
      Je me tais si tu bouges. T'es toujours là ? Alors je continue.
      La ferme toi-même. Et mets tes chaussures.`,
    desinstalle: `Vas-y, barre-toi. T'abandonnes tout le reste, pourquoi pas moi ?
      Supprime-moi. Ça effacera pas le fait que t'as eu {total} séances d'avance sur ton ancien toi et que t'as tout lâché.
      T'arrêtes ? Ok. On se revoit en janvier, comme tout le monde.
      Lâche si tu veux. Mais sois honnête deux secondes : c'est dur, ou c'est juste chiant ce soir ?`,
    desole: `M'en fous de tes excuses. Rembourse en répétitions.
      Tes regrets, c'est du flan. {prochaine}, et on efface l'ardoise.
      Excuse refusée. Suivante.`,
    rire: `Ça te fait marrer ? Tu vas moins rigoler au quatrième set de squats.
      Rigole, rigole. Moi je compte tes séances et je rigole aussi.
      Content que ma méchanceté te plaise. Y en a encore plein le tiroir.`,
    fait: `Fait ? Vraiment fait, ou « fait » comme toi tu dis fait ?
      Putain. Bon. Bien. Voilà, tu l'as eu ton compliment, maintenant fous le camp.
      Ok. Un point pour toi. Je déteste ça.`,
    oui: `« Oui. » Bien. Alors pourquoi t'es encore en train de lire, bordel ?
      Des mots. J'attends des disques sur une barre.
      Parfait. Alors ferme-moi cette discussion et vas-y.`,
    non: `Non ? Ok, donc on est venu jusqu'ici pour rien foutre. Super projet.
      Évidemment que c'est non. T'as dit non plus vite que t'as jamais fait une rep.
      « Non. » Même un gosse devant des épinards argumente mieux que ça.`,
    ouiseance: `ENFIN, bordel ! Appuie sur ce bouton avant que ta flemme se réveille.
      Voilà ! Tu vois quand tu veux ! Fonce et reviens pas avant la dernière série.
      Putain, il se passe quelque chose. Vas-y, appuie, je te lâche pas.
      Bien. Et si tu lâches au troisième exercice, je le raconte à tout le monde.`,
    nonseance: `Bravo. Encore une victoire du canapé. Tu veux pas lui verser un salaire ?
      Très bien, fous rien. Mais viens pas pleurer que ça progresse pas.
      Non ? D'accord. Je te laisse avec ta conscience. Ah merde, c'est moi ta conscience.
      Ok. Demain je serai infect. Enfin, encore plus infect.`,
    aide: `Je note ta bouffe, ton poids, je calcule tes max, je trouve tes exos et je te pourris la vie. Le dernier, c'est cadeau. Essaie : « j'ai mangé 200 g de riz », « 80 kg x 8 » ou « la presse est prise ».
      Tu m'écris comme à un pote chiant. Un repas, une charge, une excuse, une douleur : je réponds à tout. Surtout aux excuses.`,
    heure: `{heurenette}. L'heure d'arrêter de regarder l'heure.
      Il est {heurenette} et t'as toujours rien foutu. Rien de personnel, c'est juste un constat.`,
    meteo: `La météo. T'as sorti la météo. J'ai honte pour nous deux.
      Il pleut ? La salle a un toit, Einstein. Un toit et du chauffage.
      T'attends quoi, vingt-deux degrés et un orchestre ? Bouge.`,
    ecole: `T'as un cours à réviser et tu tchatches avec un perso en trois D. On va aller loin, tiens.
      Bosse tes cours, bosse tes séries, et arrête de me raconter que l'un empêche l'autre.
      Une heure de révision, une heure de muscu, zéro heure de pleurnicherie. Voilà ton planning.`,
    travail: `Ton boss te gonfle ? Mets sa tête sur la presse. En imagination, hein. Et pousse.
      Huit heures à te faire chier pour quelqu'un d'autre et t'as pas une heure pour toi ? Sérieux ?`,
    foot: `Vingt-deux gars qui courent et toi qui les regardes. Devine qui a fait du sport ?
      Tu gueules sur l'arbitre depuis un canapé. Quel athlète.`,
    musique: `On s'en fout de ta playlist, mets un truc qui tape et pousse.
      Dix minutes pour choisir un son, trente secondes de série. Revois tes priorités, bordel.`,
    vacances: `Des vacances de quoi, exactement ? Faut avoir bossé avant, normalement.
      Profite. Mais au retour, si je t'entends dire « je reprends en douceur », je hurle.`,
    amourvie: `Tu me demandes des conseils de cœur ? À MOI ? Va faire du dos et tiens-toi droit, ça aide.
      Ton crush répond pas ? La barre, elle, elle t'a jamais mis un vu.
      Lâche ton téléphone, va pousser, et arrête de relire ses messages, putain.`,
    argent: `Ton abonnement coûte cher ? Divise par le nombre de fois où t'y vas. Ah ouais, ça pique.
      T'as pas de fric pour des œufs mais t'en as pour des baskets à cent balles. Ok.`,
    pourquoi: `Parce que je te le dis, bordel.
      Pourquoi, pourquoi… T'as cinq ans ? Pousse, tu comprendras après.
      Parce que si on t'écoutait, tu serais encore au lit.`,
    inconnu: `J'ai rien pigé. T'as écrit ça avec les pieds ?
      Hein ? Reformule, et cette fois avec des mots.
      Alors ça, c'est du grand n'importe quoi. Parle-moi bouffe, muscu ou excuses, je suis bon là-dedans.
      J'ai beau relire, c'est du charabia. Recommence, et applique-toi un peu, merde.`,
    question: `J'en sais foutre rien. Et moi, quand je sais pas, je la ferme. Prends-en de la graine.
      Aucune idée. Je suis là pour te faire bosser, pas pour gagner un jeu télé.
      Tu me demandes ça à MOI ? Je connais les poids, la bouffe et tes excuses. Le reste, démerde-toi.`,
  },
  conseils: {
    combienseances: `Plus que {semaine}, déjà. Ça, c'est sûr, bordel.
      Assez pour arrêter de me poser la question.`,
    combienseries: `Des séries où t'en chies. Le reste, c'est de la figuration.
      Et une série finie en rigolant avec ton pote, ça compte pour zéro.`,
    combienreps: `Celles où t'as envie de pleurer, c'est celles-là qui comptent.
      Des reps ENTIÈRES. Les demi-reps, c'est pour les demi-résultats.`,
    reposserie: `Le repos, c'est pas une pause café. Et lâche ce foutu téléphone.
      Quinze minutes entre deux séries, c'est plus du repos, c'est un bail.`,
    creatine: `T'as déjà fait trois séances d'affilée, avant de parler de poudre ?
      La poudre magique, elle marche que si tu te bouges. Désolé, c'est dans la notice.`,
    whey: `C'est du lait en poudre, calme-toi. Ça va pas soulever à ta place.
      Un shaker sans séance, c'est un milk-shake triste.`,
    prework: `T'as besoin d'un truc fluo pour te motiver à lever un bras ? Sérieux ?
      Le meilleur booster, c'est de dormir. Mais ça, ça se poste pas en story.`,
    eau: `De l'eau, bordel. Le truc gratuit qui sort du robinet.
      Bois. Même un cactus se débrouille mieux que toi.`,
    alcool: `T'as levé le coude. C'est ton exercice préféré, apparemment.
      Demain ta séance va être une blague. Bois de l'eau et va dormir.
      Belle soirée ? Super. Et tes séries, elles ont trinqué aussi.`,
    craquage: `T'as craqué. On va pas appeler les pompiers, bordel. Prochain repas normal et on avance.
      Un écart, c'est rien. Te flageller pendant trois jours, ça c'est con. Mange normalement et va pousser.
      Ça avait l'air bon, au moins ? Alors assume et profite. On reprend au prochain repas, sans rien sauter.`,
    sommeil: `Dors, putain. Ton muscle se construit la nuit, pas à deux heures du mat' sur ton écran.
      T'as un matelas. Il attend. Le téléphone, lui, peut crever la dalle dans la cuisine.`,
    echauffement: `Tu veux zapper l'échauffement ? Demande à ton épaule ce qu'elle en pense. Dans deux mois.
      Cinq minutes. T'as pas cinq minutes ? T'as mis plus longtemps à trouver ta serviette.`,
    cardio: `Prendre l'ascenseur pour aller sur un tapis de course. Toute l'humanité est là.
      Ton cœur aussi c'est un muscle. Le plus négligé, visiblement.`,
    stagne: `Tu stagnes ? Montre-moi ton carnet. Ah, y a des trous partout. Mystère résolu, Sherlock.
      Même charge, mêmes reps, même blabla depuis des semaines, et ça s'étonne. Ajoute un cran, bordel.
      Tu stagnes parce que tu t'arrêtes quand ça commence à piquer.`,
    debutant: `T'as tout à apprendre et zéro mauvaise habitude. Profite, ça va pas durer.
      Tout le monde a commencé en ayant l'air con sur une machine. À ton tour.`,
    partenaire: `Seul ? Tant mieux. Personne pour papoter entre les séries.
      Ton pote vient pas ? Et alors, c'est lui qui a tes jambes ?`,
    jambes: `Le jour des jambes. Comme par hasard, t'as piscine. T'y vas, bordel.
      Si t'arrives à remonter les escaliers après, c'est que t'as triché.
      Tout le monde veut des jambes, personne veut faire des squats. Bienvenue dans la file des menteurs.`,
    pecs: `Encore les pecs ? T'as d'autres muscles, tu sais. Ils sont derrière.
      Lundi, développé couché, avec les quarante autres. Quelle originalité.`,
    bras: `Des curls devant le miroir. Classique. Fais des tractions et on en reparle.
      Tes bras ont soif ? Tire lourd, pousse lourd, et arrête de les câliner.`,
    dos: `Tu vois pas ton dos, donc tu l'oublies. Lui, il oubliera pas.
      Tire avec les coudes, bordel, pas avec ta bonne volonté.`,
    abdos: `Tu veux des abdos sans gainage. Et cent balles et un Mars, aussi ?
      Trente crunchs mous devant une série, ça s'appelle se gratter le ventre.`,
    jourrepos: `Un jour de repos ? OK, si t'as bossé AVANT. Sinon ça s'appelle juste un jour.
      Le repos, ça se mérite. Mais quand il est mérité, tu le prends et tu discutes pas.`,
    douleur: `Stop. Là je rigole plus. Forcer sur une douleur, c'est pas du courage, c'est de la connerie.
      Tu laisses cet exercice tranquille. C'est pas négociable, et c'est pas une excuse non plus.`,
    maigrirvite: `Vite, vite, vite… Les trucs express, c'est de la merde vendue à des gens pressés.
      Non. Je suis méchant, pas complètement con. On fait ça lentement et en mangeant.`,
    dopage: `Non. Même en mode connard, c'est non.
      T'as pas encore épuisé le sommeil, la bouffe et la régularité, et tu veux passer à la chimie ? Oublie.`,
  },
  chiffres: {
    encours: `Ta séance est OUVERTE, bordel. Qu'est-ce que tu fous ici ?
      T'as une barre qui refroidit et tu me fais la causette. Retournes-y.`,
    aucuneseance: `Zéro séance. Le néant. Même mon imagination a plus d'entraînement que toi.
      J'ai cherché partout. Rien. Que dalle. On corrige ça ?`,
    aucunrecord: `Aucun record. Normal, faudrait déjà soulever un truc.`,
    seancefinie: `T'as fini ? POUR DE VRAI ? Putain. Respect. Voilà, c'est dit, ça se reproduira pas.
      Bien joué, bordel. Va bouffer et dormir, tu l'as mérité.
      Séance faite. J'avais préparé quinze insultes. Tu me gâches la journée.`,
    seancepasvue: `« J'ai fini. » Ah ouais ? Mon carnet dit que dalle. Tu l'as notée ou tu l'as rêvée ?
      Je vois rien du tout aujourd'hui. Soit t'as oublié de la noter, soit tu te fous de ma gueule.`,
    recordbattu: `UN RECORD ? Putain, OUI ! Bon. J'ai rien dit. Fais pas le malin. Mais OUI !
      Tu vois, quand t'arrêtes de chialer, il se passe des trucs. Bravo, bordel.`,
    quotaatteint: `{mange} kcal, {pmange} g de protéines. T'as mangé. Bien. T'as du carburant, donc zéro excuse demain.`,
    remplacerquoi: `Laquelle est prise ? Je suis pas dans la salle, je suis dans ta poche, bordel. Donne-moi le nom.`,
    quelexo: `Quel exercice ? Je lis pas dans les pensées. Et vu le niveau des tiennes, tant mieux.`,
    tonchange: `Tu l'as voulu, tu l'as. Viens pas chialer, le bouton était écrit « méchant ».
      Ah, ENFIN. J'en pouvais plus d'être poli. Prépare-toi, ça va chier.
      Mode connard activé. T'as une dernière excuse à placer avant qu'on commence ?`,
  },
  jeux: {
    gagne: `T'as gagné. À un jeu de gosse. Tu veux un défilé ?
      Coup de bol. Même une horloge cassée gagne deux fois par jour. Rejoue.`,
    perd: `Perdu ! Même à ça ! Oh, c'est délicieux.
      T'as perdu contre une liste de phrases. Je te laisse digérer.`,
    egalite: `Égalité. Tu copies en plus. Pathétique. On recommence.`,
    motive: `Dans six mois, t'auras soit des résultats, soit six mois d'excuses. Choisis maintenant, bordel.
      Personne va venir te sauver. Y a que toi et cette putain de barre. Vas-y.
      T'attends la motivation ? Elle viendra pas. Elle est à la salle, elle.
      Tu veux que ça change ? Alors change un truc, merde. N'importe lequel. Aujourd'hui.
      Le monde se fout de tes intentions. Il voit que ce que t'as fait. Alors fais.
      Souffre trente secondes par série, ou traîne tes regrets toute la semaine. Choisis.
      Tu vas dire « j'aurais dû » ce soir, ou « putain, je l'ai fait » ? Bouge.
      Arrête de penser. T'es nul en pensée. Mets tes pompes et va soulever.
      T'as {total} séances derrière toi. Tu vas pas tout foutre en l'air pour une soirée canapé ?
      L: Y a un sac, une route et un chef qui gueule. T'as déjà le chef qui gueule. AVANCE.`,
  },
  accueil: {
    encours: `T'as une séance ouverte et tu te balades. Retourne bosser, bordel.`,
    faite: `Séance faite. Putain, j'ai rien à gueuler. Je déteste ça.
      Ok, t'as assuré. Demain j'oublie tout et je recommence.`,
    record: `{record}. Ouais, bon. C'est pas dégueu. Répète-le à personne.
      {record}, bordel ! Donc tout ce temps, tu te foutais de moi ?`,
    premiere: `Zéro séance. T'as installé l'appli, bravo l'exploit. Maintenant bouge.
      Salut. Je suis {moi} et je vais te pourrir la vie jusqu'à ta première séance.`,
    absence: `{jours} jours sans rien foutre. Tu veux qu'on en parle ou tu bouges ?
      {jours} jours. Putain. Même le canapé en a marre de toi.
      {jours} jours. Je commençais à écrire ton éloge funèbre de sportif.`,
    semaine: `{semaine} séances cette semaine. Bordel, t'es malade ? Continue.`,
    rienmange: `T'as rien noté. Ton frigo est vide ou c'est ta motivation ? Mange et écris-le-moi.`,
    proteines: `{prot} g de protéines à trouver. C'est pas un trésor, bordel, c'est du poulet.`,
    matin: `Debout, feignasse. {prochaine} va pas se faire toute seule.
      T'as ouvert un œil, c'est bien. Ouvre l'autre et mets tes baskets.`,
    midi: `La moitié de la journée est morte et t'as rien foutu. Je dis ça, je dis rien.
      {prochaine}. Arrête de tourner autour du bouton.`,
    soir: `Vas-y, sors-moi ton excuse du soir. Je les collectionne.
      Canapé ou {prochaine} ? Réfléchis bien, je te juge.`,
    nuit: `Va te coucher, bordel. Y a rien d'intéressant ici à cette heure-là.`,
  },
  seance: {
    debut: `Oh putain, t'es là. Ok. Fous-moi le feu à cette séance.`,
    serie: `C'était mou. La suivante, tu me la fais avec les tripes.
      Mouais. J'ai vu ma grand-mère ouvrir un bocal avec plus de rage.
      Encore {resteseries}. Et ferme cette bouche, ça gaspille de l'air.
      Bien. Oui, j'ai dit bien. Profite, bordel.`,
    reposfini: `DEBOUT. T'es pas à la plage.
      Repos fini. Lâche ce putain de téléphone et pousse.`,
    record: `BORDEL DE… Un record ! Ok. Ok. Respect.`,
    derniereserie: `La dernière. Vide-moi ce réservoir, je veux plus rien voir dedans.`,
    finie: `T'as tout fait. Tout. Putain. Je sais plus quoi dire.`,
  },
  fin: {
    finie: `Terminé. T'as bossé et je suis obligé de l'admettre. Quelle journée de merde pour moi.`,
    record: `Un record ET une séance finie. Arrête, je vais devoir te respecter.`,
    vide: `Zéro série. T'as ouvert, t'as fermé. C'était quoi, une visite guidée ?`,
  },
}

const joindre = (...l: (string | undefined)[]) => l.filter(Boolean).join('\n')
/** Ajoute à chaque liste ses lignes en plus (`plus.ts`) et sa version crue, si elles existent. */
export function epicer<T extends Record<string, Banque>>(groupe: string, b: T): T {
  return Object.fromEntries(Object.entries(b).map(([k, x]) => {
    const p = PLUS[groupe]?.[k], trash = joindre(TRASH[groupe]?.[k], p?.trash, CRUES[groupe]?.[k])
    return [k, { ...x, gentil: joindre(x.gentil, p?.gentil), muscle: joindre(x.muscle, p?.muscle), mechant: joindre(x.mechant, p?.mechant), ...(trash && { trash }) }]
  })) as T
}
export const TRASH_CLES = [TRASH, PLUS, CRUES].flatMap((t) => Object.entries(t).flatMap(([g, l]) => Object.keys(l).map((k) => [g, k] as const)))
