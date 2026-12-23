import type { Banque } from '../../domaine/repliques.ts'
import { epicer } from './trash.ts'

/** Réponses bâties sur tes données. Les chiffres viennent de l'appli, jamais de la mascotte. */
export const CHIFFRES = epicer('chiffres', {
  repasnote: {
    gentil: `C'est noté : {liste}. Il te reste {reste} kcal, dont {pmanque} g de protéines à trouver.
      Miam ! J'ai ajouté {liste}. Reste {reste} kcal pour aujourd'hui.
      Noté{, prenom} ! {liste}. Tu es à {mange} kcal.
      Et voilà : {liste}. Ça fait {ajout} kcal.`,
    muscle: `Enregistré : {liste}. Il reste {reste} kcal et {pmanque} g de protéines.
      Carburant chargé : {liste}, {ajout} kcal. Reste {reste}.
      {liste}, c'est au carnet. Total : {mange} kcal.
      {liste} : {pajout} g de protéines de plus dans la machine.`,
    mechant: `Noté : {liste}. Il reste {reste} kcal. Et {pmanque} g de protéines, au cas où t'aurais oublié.
      {liste}. {ajout} kcal. Tu vois, c'était pas si dur de tenir un carnet.
      C'est écrit : {liste}. {pajout} g de protéines. Je surveille.
      {liste}. {ajout} kcal au compteur. Maintenant va t'en servir.
      R: {liste}. Et t'as pas pensé à me garder un morceau. Noté aussi.`,
  },
  repascarte: {
    gentil: `Voilà ce que j'ai compris. Corrige si besoin, puis valide.
      J'ai détaillé ton repas. Vérifie les quantités, et je le note.`,
    muscle: `Repas décortiqué. Vérifie les quantités et valide.
      Voilà le détail. Ajuste, valide, on avance.`,
    mechant: `Voilà le détail. Vérifie, j'ai pas mis le nez dans ton assiette.
      J'ai tout compté. Corrige si je me plante, et valide, j'ai pas que ça à foutre.`,
  },
  carteinconnus: {
    gentil: `Je n'ai pas su compter : {inconnus}.`,
    muscle: `Pas compté : {inconnus}.`,
    mechant: `Par contre, « {inconnus} », je sais pas ce que c'est. Pas compté.`,
  },
  photorecue: {
    gentil: `Jolie assiette. Je ne sais pas encore lire une photo tout seul, mais ton appli Claude, oui.`,
    muscle: `Photo reçue. Pour la lire, il faut passer par ton appli Claude.`,
    mechant: `Belle photo. J'y vois rien. Demande à ton Claude, lui il a des yeux.`,
  },
  photoratee: {
    gentil: `Je n'arrive pas à lire la photo pour l'instant. Réessaie dans un moment, ou écris-moi ce que tu as mangé.`,
    muscle: `Lecture de la photo impossible pour l'instant. Écris-moi le repas, je le compte.`,
    mechant: `La photo passe pas. Écris-moi ce que t'as mangé, ça te fera bosser les doigts.`,
  },
  repassansquota: {
    gentil: `C'est noté : {liste}, soit {ajout} kcal. Remplis ton profil et je te dirai ce qu'il te reste.
      Ajouté : {liste}. {ajout} kcal et {pajout} g de protéines.`,
    muscle: `Au carnet : {liste}. {ajout} kcal, {pajout} g de protéines.
      Enregistré : {liste}, {ajout} kcal. Complète ton profil, je calculerai ton quota.`,
    mechant: `Noté : {liste}. {ajout} kcal. Et ton profil est vide, donc je peux pas te dire si c'est assez. Merci.
      {liste}. {ajout} kcal. Remplis ton profil, je suis pas devin.`,
  },
  repashier: {
    gentil: `C'est noté pour hier : {liste}, soit {ajout} kcal.`,
    muscle: `Carnet d'hier complété : {liste}. {ajout} kcal, {pajout} g de protéines.`,
    mechant: `Hier : {liste}. {ajout} kcal. Mieux vaut tard que jamais, comme ta séance.`,
  },
  repasatteint: {
    gentil: `C'est noté : {liste}. Ton quota du jour est atteint, bravo. Si tu as encore faim, mange, tout va bien.
      Ajouté : {liste}. La journée est complète, et c'est très bien comme ça.`,
    muscle: `Noté : {liste}. Quota atteint, plein fait. Prochaine étape, la barre.
      Enregistré : {liste}. {mange} kcal aujourd'hui, la machine est pleine.`,
    mechant: `Noté : {liste}. Le plein est fait. Maintenant t'as plus l'excuse du « j'ai pas d'énergie ».
      {liste}. Quota atteint. Parfait, t'as de quoi pousser demain. J'attends.`,
  },
  inconnualiment: {
    gentil: `Je n'ai pas trouvé : {inconnus}. Tu peux le chercher ou le créer dans Manger.`,
    muscle: `Pas dans ma liste : {inconnus}. Cherche ou crée-le dans Manger.`,
    mechant: `« {inconnus} » ? Ça existe, ça ? Pas chez moi en tout cas. Cherche-le dans Manger.`,
  },
  annule: {
    gentil: `C'est annulé, comme si de rien n'était.
      Hop, effacé.`,
    muscle: `Annulé. On reprend.
      Retiré du carnet.`,
    mechant: `Effacé. T'assumes pas ? Je rigole.
      Annulé. Réfléchis avant d'écrire, la prochaine fois.`,
  },
  rienannuler: {
    gentil: `Il n'y a rien à annuler pour l'instant.`,
    muscle: `Rien à annuler. Tout est en ordre.`,
    mechant: `Annuler quoi ? T'as rien fait.`,
  },
  poidsnote: {
    gentil: `C'est noté : {poids} kg. Le poids bouge chaque jour, seule la tendance compte.
      Merci{, prenom}, {poids} kg enregistrés.
      {poids} kg, c'est dans la courbe.`,
    muscle: `{poids} kg, enregistré. Même heure, mêmes conditions, et on suit la courbe.
      Reçu : {poids} kg.
      Noté, {poids} kg. On regarde la moyenne, pas le jour.`,
    mechant: `{poids} kg, c'est écrit. Un chiffre, pas un verdict. Ce que je juge, c'est tes séances.
      Noté. {poids} kg. La balance fait son boulot. Et toi, {prochaine} ?
      {poids} kg. Je m'en fiche, moi je regarde ta barre. Mais c'est au carnet.`,
  },
  poidsevolution: {
    gentil: `Tu étais à {poidsavant} kg {depuispoids}, et tu es à {poids} kg : {ecart} kg.
      Dernière pesée : {poids} kg, soit {ecart} kg depuis {depuispoids}.`,
    muscle: `{poidsavant} kg {depuispoids}, {poids} kg maintenant : {ecart} kg.
      Tendance : {ecart} kg. On garde le cap.`,
    mechant: `De {poidsavant} à {poids} kg, donc {ecart} kg. Voilà, c'est des maths, pas de la magie.
      {ecart} kg depuis {depuispoids}. La courbe est dans Progrès, elle, elle râle pas.`,
  },
  poidsseul: {
    gentil: `Ta dernière pesée : {poids} kg. Il m'en faut une deuxième pour te parler d'évolution.`,
    muscle: `{poids} kg à la dernière pesée. Une par semaine et on aura une vraie courbe.`,
    mechant: `{poids} kg. Une seule pesée. Tu veux une courbe avec un point ?`,
  },
  pasdepoids: {
    gentil: `Tu ne m'as pas encore donné ton poids. Écris-moi par exemple « je pèse 75 ».`,
    muscle: `Aucune pesée. Écris « je pèse 75 » et je note.`,
    mechant: `J'en sais rien, tu m'as jamais rien dit. Écris « je pèse 75 », c'est pas compliqué.`,
  },
  quota: {
    gentil: `Il te reste {reste} kcal sur {quota}. Côté protéines : encore {pmanque} g.
      Tu as mangé {mange} kcal, il en reste {reste}. Et {pmanque} g de protéines. Tu veux une idée ?`,
    muscle: `{mange} sur {quota} kcal. Reste {reste}, dont {pmanque} g de protéines. On complète !
      Point carburant : {reste} kcal et {pmanque} g de protéines à trouver.`,
    mechant: `Reste {reste} kcal et {pmanque} g de protéines. L'assiette va pas se remplir toute seule.
      {mange} kcal sur {quota}. T'essaies de construire du muscle avec de l'air ? Mange.`,
  },
  quotaatteint: {
    gentil: `Ton quota est atteint : {mange} kcal. Si tu as faim, mange quand même, ton corps sait.
      {mange} kcal pour {quota} prévues. Belle journée, rien à rattraper.`,
    muscle: `Plein fait : {mange} kcal. Prêt pour la prochaine séance.
      {mange} kcal, mission accomplie. Repos et digestion.`,
    mechant: `{mange} kcal. T'as de quoi soulever une voiture. Alors, on attend quoi ?
      Quota atteint. Et si t'as encore faim, tu manges. Je crie sur la flemme, pas sur l'assiette.`,
  },
  pasdequota: {
    gentil: `Il me manque quelques infos : remplis ton profil (taille, naissance, poids) et je calcule tout.
      Je ne connais pas encore ton quota. Deux minutes dans ton profil et c'est réglé.`,
    muscle: `Pas de profil, pas de quota. Deux minutes et on a tes chiffres.`,
    mechant: `Ton profil est vide. Je calcule avec quoi, les étoiles ? Remplis-le.`,
  },
  proteinescombien: {
    gentil: `Tu en es à {pmange} g sur {pquota}. Encore {pmanque} g.
      Encore {pmanque} g de protéines aujourd'hui. Un skyr, des œufs, du poulet ?`,
    muscle: `{pmange} sur {pquota} g. On trouve les {pmanque} qui manquent.
      Il manque {pmanque} g. Réparties sur les repas qui restent, ça passe.`,
    mechant: `{pmange} g sur {pquota}. Il manque {pmanque} g et tu tapes sur un téléphone. À table.
      Encore {pmanque} g. Tes muscles attendent les briques, toi t'apportes la brouette vide.`,
  },
  proteinesok: {
    gentil: `C'est bon : {pmange} g pour {pquota} visés. Bravo !`,
    muscle: `{pmange} g. Objectif atteint, le chantier est livré.`,
    mechant: `{pmange} g sur {pquota}. C'est fait. J'ai rien à dire. C'est agaçant.`,
  },
  idee: {
    gentil: `Que dirais-tu de : {repas} ? {kcalrepas} kcal et {prepas} g de protéines.
      J'ai une idée : {repas}. {prepas} g de protéines, et c'est bon.
      Essaie ça : {repas}. {kcalrepas} kcal, pile dans ta journée.`,
    muscle: `{repas}. {kcalrepas} kcal, {prepas} g de protéines. Efficace.
      Au menu : {repas}. {prepas} g de protéines dans l'assiette.
      Ravitaillement : {repas}, {kcalrepas} kcal.`,
    mechant: `{repas}. {prepas} g de protéines. Et tu finis ton assiette.
      Tu sais pas cuisiner ? {repas}. Même toi tu peux pas rater ça.
      {repas}, {kcalrepas} kcal. Voilà. De rien, chef.
      R: {repas}. Avec du fromage. Non, c'est pas écrit, mais c'est sous-entendu.`,
  },
  valeur: {
    gentil: `{aliment}, pour {g} g : {kcal} kcal, {p} g de protéines, {gl} g de glucides, {l} g de lipides.`,
    muscle: `{aliment}, {g} g : {kcal} kcal, {p} g de protéines, {gl} g de glucides, {l} g de lipides.`,
    mechant: `{aliment}, {g} g : {kcal} kcal, {p} g de protéines, {gl} g de glucides, {l} g de lipides. Tu savais même pas ?`,
  },
  prochaine: {
    gentil: `La suite, c'est {prochaine}. On la fait ensemble ?
      Je te propose {prochaine}. Tu te sens d'attaque ?`,
    muscle: `Au programme : {prochaine}. On lance ?
      {prochaine}, c'est ton tour. Prêt ?`,
    mechant: `{prochaine}. Et pas dans trois jours. Maintenant ?
      C'est {prochaine}. Celle que t'évites, tu crois que j'ai pas vu ? On y va ?`,
  },
  programme: {
    gentil: `J'ai des programmes tout prêts, avec leurs séances et leurs séries. Regarde et choisis celui qui te plaît.
      Pour débuter : trois séances complètes. À quatre jours, haut et bas du corps. Ils sont tout prêts ici.`,
    muscle: `Des programmes prêts à l'emploi. Choisis, et tiens-le huit semaines.
      Deux ou trois jours : corps entier. Quatre : haut et bas. Choisis ton plan.`,
    mechant: `Choisis UN programme et tiens-le. Pas trois jours. Huit semaines.
      Tout est déjà écrit. Il te reste que la partie que t'aimes pas : le faire.`,
  },
  chargedite: {
    gentil: `Bien joué ! Et combien de répétitions ? Écris par exemple « {charge} kg x 5 » et je calcule ton 1RM.`,
    muscle: `{charge} kg, bien ! Combien de répétitions ? Écris « {charge} kg x 5 ».`,
    mechant: `{charge} kg. Combien de fois ? Une fois, avec deux gars qui tirent ? Écris « {charge} kg x 5 », qu'on rigole.`,
  },
  aucuneroutine: {
    gentil: `Tu n'as pas encore de routine. Choisis un programme prêt, ou pars en séance libre.`,
    muscle: `Aucune routine. On en choisit une, et on démarre.`,
    mechant: `T'as même pas de programme. Tu veux que je lance quoi, une sieste ? Va en choisir un.`,
  },
  encours: {
    gentil: `Ta séance {seance} est déjà ouverte. On la reprend ?`,
    muscle: `{seance} est en cours. Retour au poste !`,
    mechant: `Ta séance est OUVERTE. Tu fais quoi ici ? Retournes-y.`,
  },
  derniere: {
    gentil: `Ta dernière séance : {derniere}, {quand}. {seriesd} et {volumed} kg soulevés. Bien joué !`,
    muscle: `{derniere}, {quand} : {seriesd}, {volumed} kg de volume. On fait mieux ?`,
    mechant: `{derniere}, {quand}. {seriesd}, {volumed} kg. Correct. Le mot est fort, mais correct.`,
  },
  aucuneseance: {
    gentil: `Pas encore de séance dans ton carnet. La première sera la plus belle.`,
    muscle: `Carnet vide. On écrit la première page ?`,
    mechant: `Zéro séance. ZÉRO. J'ai cherché partout, même sous le tapis.`,
  },
  semaine: {
    gentil: `Cette semaine : {semaine}. En tout, {total} séances dans ton carnet. Continue !
      {semaine} depuis lundi. Chaque séance compte.`,
    muscle: `Bilan : {semaine} cette semaine, {total} au total. On ne lâche pas.
      {semaine} depuis lundi. La prochaine : {prochaine}.`,
    mechant: `{semaine} cette semaine. Tu veux une médaille ou une chaise ?
      {semaine}. {total} au total. Je note, je compare, je juge.`,
  },
  records: {
    gentil: `Ton plus récent : {exorecord}, {texterecord}. Tu peux être fier !
      {nbrecords} dans ton carnet ! Le dernier : {exorecord}, {texterecord}.`,
    muscle: `Dernier record : {exorecord}. {texterecord}. On va le battre.
      {nbrecords} au mur. Le plus récent : {exorecord}, {texterecord}.`,
    mechant: `{exorecord} : {texterecord}. Et depuis, plus rien ? Il commence à prendre la poussière.
      {nbrecords}. Le dernier sur {exorecord}. Les records, c'est comme le lait : ça périme.`,
  },
  aucunrecord: {
    gentil: `Pas encore de record : il faut deux séances du même exercice pour comparer. Ça arrive vite !`,
    muscle: `Aucun record pour l'instant. Refais un exercice, bats une répétition, et c'est parti.`,
    mechant: `Des records ? Faudrait déjà faire deux fois le même exercice. Reviens après.`,
  },
  calculrm: {
    gentil: `{charge} kg × {reps} : ton 1RM estimé est de {rm} kg. Pour 8 répétitions, vise {pour8} kg.
      Ça donne environ {rm} kg pour une seule répétition. Beau travail !`,
    muscle: `{charge} × {reps}, soit {rm} kg de 1RM estimé. Pour 5 répétitions : {pour5} kg, pour 10 : {pour10} kg.
      1RM estimé : {rm} kg. En série de 8 : {pour8} kg.`,
    mechant: `{rm} kg de 1RM estimé. Sur le papier. Le papier, ça pousse pas.
      {charge} × {reps}, donc {rm} kg. Des répétitions entières, j'espère. Pour 8 : {pour8} kg.`,
  },
  rmtrop: {
    gentil: `Au-delà de 12 répétitions, l'estimation n'est plus fiable. Donne-moi une série plus courte.`,
    muscle: `{reps} répétitions, c'est trop pour une estimation sérieuse. Reste sous 12.`,
    mechant: `{reps} répétitions ? C'est du cardio, ça. Le calcul s'arrête à 12.`,
  },
  rm: {
    gentil: `{exo} : 1RM estimé à {rm} kg. Ta meilleure série : {lourde}.`,
    muscle: `{exo} : {rm} kg estimés, avec {lourde}. Pour 8 répétitions : {pour8} kg.`,
    mechant: `{exo} : {rm} kg estimés. Avec {lourde}. J'ai vu pire. J'ai vu mieux aussi.`,
  },
  chargeexo: {
    gentil: `Pour {exo}, ta meilleure série est {lourde}. Vise {pour10} kg pour 10 répétitions.`,
    muscle: `{exo} : ta référence est {lourde}. Pour 8 : {pour8} kg. Pour 10 : {pour10} kg.`,
    mechant: `{exo} : t'as déjà fait {lourde}. Donc pas moins que {pour10} kg pour 10. Je vérifie.`,
  },
  lourdexo: {
    gentil: `Pour {exo}, ta meilleure série est {lourde}.`,
    muscle: `{exo} : ta référence est {lourde}. On l'améliore !`,
    mechant: `{exo} : {lourde}. C'est ça, ta référence. À toi de la rendre ridicule.`,
  },
  exojamais: {
    gentil: `Tu n'as pas encore fait {exo}. Commence léger, à une charge où 12 répétitions restent faciles.`,
    muscle: `Aucune trace de {exo} dans ton carnet. Première fois : léger et propre, puis on monte.`,
    mechant: `{exo} ? Jamais fait. J'ai vérifié deux fois. Commence léger, et cette fois commence vraiment.`,
  },
  quelexo: {
    gentil: `Pour quel exercice ? Écris-moi par exemple « mon max au développé couché ».
      Tu peux aussi m'écrire une série, comme « 60 kg x 8 », et je calcule.`,
    muscle: `Quel exercice ? Ou donne une série : « 60 kg x 8 ».`,
    mechant: `Quel exercice ? Je lis pas dans les pensées. Essaie « 60 kg x 8 ».`,
  },
  technique: {
    gentil: `{exo}, en trois points : {consignes}
      Pour {exo}, retiens ceci : {consignes}`,
    muscle: `{exo}, consignes : {consignes}
      {exo}. On applique : {consignes}`,
    mechant: `{exo}. Lis bien, je répète pas : {consignes}
      {exo}, et tu le fais depuis combien de temps sans savoir ? Voilà : {consignes}`,
  },
  erreur: {
    gentil: `Le piège à éviter : {erreur}`,
    muscle: `Erreur classique : {erreur}`,
    mechant: `Et surtout pas ça : {erreur} Oui, je parle de toi.`,
  },
  exosmuscle: {
    gentil: `Pour {muscle}, j'aime bien : {exos}.
      Voici de quoi travailler {muscle} : {exos}.`,
    muscle: `{muscle} : {exos}. Trois séries de chaque, et on en reparle.
      Le menu pour {muscle} : {exos}.`,
    mechant: `{muscle}. Enfin. {exos}. Choisis, et finis tes séries.
      Tu te souviens de {muscle} ? Bien. {exos}.`,
  },
  remplacer: {
    gentil: `Pas grave ! À la place : {exos}.
      On s'adapte : {exos} travaillent les mêmes muscles.`,
    muscle: `Machine prise, plan B : {exos}.
      On ne patiente pas, on contourne : {exos}.`,
    mechant: `Occupée ? Et t'attends planté là ? {exos}. Bouge.
      {exos}. Voilà. L'excuse de la machine prise, c'est fini.`,
  },
  remplacerquoi: {
    gentil: `Quelle machine est prise ? Dis-moi l'exercice et je te propose autre chose.`,
    muscle: `Laquelle ? Donne le nom de l'exercice, je sors un plan B.`,
    mechant: `Prise ? LAQUELLE ? Finis tes phrases.`,
  },
  tonchange: {
    gentil: `Voilà, je suis tout doux. Comment tu te sens ?`,
    muscle: `Mode coach activé. On travaille !`,
    mechant: `Ah, enfin. J'étouffais dans ce costume gentil. Tu vas regretter. Alors, {prochaine}, c'est pour quand ?`,
  },
  persochange: {
    gentil: `L: Me voilà ! Livio, à ton service.
      R: Coucou, c'est Rato ! Tu as du fromage ?`,
    muscle: `L: Livio au rapport. On commence ?
      R: Rato sur le terrain ! Petit mais costaud.`,
    mechant: `L: C'est moi maintenant. Range ton sourire.
      R: Rato. Tu croyais avoir la paix ? Raté.`,
  },
  tenue: {
    gentil: `Oh oui, on change de tenue ! La garde-robe est juste là.`,
    muscle: `Nouvelle tenue, nouvelle séance. Direction la garde-robe.`,
    mechant: `Tu veux m'habiller ? D'accord. Mais si tu me mets un truc ridicule, je m'en souviendrai.`,
  },
  negliges: {
    gentil: `Ce qui attend depuis le plus longtemps : {muscles}. On leur fait une petite place à la prochaine séance ?
      J'ai regardé tes séances : {muscles}. Rien de grave, on rééquilibre doucement.`,
    muscle: `En attente : {muscles}. Première place à la prochaine séance.
      Bilan : {muscles}. On corrige ça cette semaine.`,
    mechant: `{muscles}. Ils ont lancé un avis de recherche. Occupe-toi d'eux.
      Oh, les grands oubliés : {muscles}. Quelle surprise.`,
    trash: `{muscles}. T'as fait semblant de pas les voir, hein ? Moi je vois tout, bordel. Prochaine séance, ils passent en premier.`,
  },
  negligesok: {
    gentil: `Tout a été travaillé ces dix derniers jours. Bel équilibre, bravo !`,
    muscle: `Rien à signaler : chaque groupe a eu son travail ces dix derniers jours. Solide.`,
    mechant: `J'ai cherché un muscle oublié. Rien. Ça m'agace, bravo.`,
  },
  repasjour: {
    gentil: `Aujourd'hui, tu as noté : {plats}. En tout : {mange} kcal et {pmange} g de protéines.
      Voilà ta journée : {plats}. Ça fait {mange} kcal et {pmange} g de protéines.`,
    muscle: `Relevé du jour : {plats}. Total : {mange} kcal, {pmange} g de protéines.
      Au compteur : {plats}. {mange} kcal, {pmange} g de protéines.`,
    mechant: `T'as déjà oublié ? {plats}. {mange} kcal, {pmange} g de protéines. De rien.
      {plats}. {mange} kcal, {pmange} g de protéines. Moi je retiens tout.`,
  },
  repasjourvide: {
    gentil: `Rien de noté pour l'instant. Raconte-moi ton dernier repas et je m'en occupe !`,
    muscle: `Zéro repas noté aujourd'hui. Écris-moi « j'ai mangé… » et c'est réglé.`,
    mechant: `T'as rien noté. J'ai beaucoup de talents, mais pas la voyance. Écris-moi ce que t'as mangé.`,
  },
  avisaliment: {
    gentil: `{aliment} : {kcal} kcal et {p} g de protéines pour {g} g. {jugement} Et si tu aimes ça, c'est déjà une bonne raison.
      Bien sûr que ça a sa place ! {aliment}, {g} g : {kcal} kcal, {p} g de protéines. {jugement}`,
    muscle: `{aliment}, {g} g : {kcal} kcal, {p} g de protéines. {jugement} Note-le et ça compte.
      Les chiffres d'abord : {kcal} kcal et {p} g de protéines pour {g} g de {alimentmin}. {jugement}`,
    mechant: `C'est ni un poison ni un miracle. {aliment}, {g} g : {kcal} kcal, {p} g de protéines. {jugement}
      {aliment} : {kcal} kcal, {p} g de protéines pour {g} g. {jugement} Voilà. C'est de la bouffe, pas un procès.`,
  },
  calcul: {
    gentil: `Ça fait {resultat}. Autre chose ?
      {resultat} ! J'ai compté sur mes doigts, mais c'est juste.`,
    muscle: `{resultat}. Calcul mental : validé.
      Résultat : {resultat}. Suivant.`,
    mechant: `{resultat}. T'avais une calculatrice dans la même poche, tu sais ?
      {resultat}. Voilà. Je suis coach, prof de maths et nounou, maintenant.`,
  },
  seancefinie: {
    gentil: `Bravo{, prenom} ! Bois, mange quelque chose de bon, et repose-toi.
      Super ! Je suis fier de toi. Comment tu te sens ?`,
    muscle: `Mission accomplie ! Protéines, eau, sommeil.
      BIEN ! Une de plus au carnet. Prochaine : {prochaine}.`,
    mechant: `Fini ? Hm. Pas mal. Répète ça à personne.
      T'as terminé et t'es encore debout ? T'as gardé des forces, avoue.
      Bon. Je reconnais. Aujourd'hui t'as bossé. Va manger.`,
  },
  seancepasvue: {
    gentil: `Bravo ! Par contre je ne la vois pas dans ton carnet. Tu as pensé à la noter ?`,
    muscle: `Bien ! Mais rien dans le carnet aujourd'hui. Ce qui n'est pas noté ne progresse pas.`,
    mechant: `Ah oui ? Bizarre, mon carnet est vide. Soit t'as oublié de noter, soit t'as rêvé.`,
  },
  recordbattu: {
    gentil: `Waouh, félicitations{, prenom} ! Savoure, tu l'as construit.
      Un record ! Je suis trop content pour toi !`,
    muscle: `VOILÀ ! C'est pour ça qu'on y va ! Bravo !
      Record ! Note-le bien, c'est le prochain à battre.`,
    mechant: `Un record ? Toi ? … D'accord. Respect. Dix secondes de respect. C'est fini.
      Pas mal. Demain c'est ton échauffement.
      Bon, là, même moi je peux rien dire. Et ça m'agace.`,
  },
  mesurenote: {
    gentil: `Noté : {mesure}, {valeur} cm.`,
    muscle: `{mesure} : {valeur} cm, enregistré. On compare dans un mois.`,
    mechant: `{mesure} : {valeur} cm. Mètre droit et sans tricher, j'espère.`,
  },
  aveclien: {
    gentil: `C'est par ici.`,
    muscle: `Direction :`,
    mechant: `C'est là. Appuie.`,
  },
  chargemieux: {
    gentil: `{exo} à {charge} kg ? Ton meilleur noté, c'était {lourde}. C'est magnifique ! Combien de répétitions ?
      Waouh, {charge} kg ! Tu dépasses tes {lourde}. Note ta série dans la séance pour garder le record.`,
    muscle: `{exo} à {charge} kg, contre {lourde} avant. Ça, c'est du progrès. Combien de répétitions ?
      Au-dessus de tes {lourde}. Voilà ce que je veux voir. Note-le dans la séance.`,
    mechant: `{exo} à {charge} kg ? T'étais à {lourde}. Putain, t'as mangé quoi ? Combien de reps, et sans mentir.
      Plus que tes {lourde}, bordel. Ok. Je retire la moitié de ce que j'ai dit. Note-le avant que je change d'avis.`,
  },
  chargemoins: {
    gentil: `{exo} à {charge} kg, c'est bien. Ton meilleur reste {lourde}. Un jour plus léger, ça fait aussi partie du chemin.
      {charge} kg, bien. Tu as déjà fait {lourde} : tu sais que tu peux y revenir.`,
    muscle: `{exo} à {charge} kg. Ta référence, c'est {lourde}. Série légère ou jour sans ? On remonte la prochaine fois.
      {charge} kg. Je connais ton niveau : {lourde}. Vise-le à la prochaine séance.`,
    mechant: `{exo} à {charge} kg. Mon carnet dit {lourde}. Tu t'échauffais, ou tu te fous de moi ?
      {charge} kg. T'as déjà fait {lourde}, je l'ai sous les yeux. Alors on rigole ou on s'entraîne, bordel ?`,
  },
} satisfies Record<string, Banque>)

/** Réponses sérieuses. Le ton ne change rien ici. */
export const GRAVES_DITES: Record<'detresse' | 'urgence' | 'tca', { textes: string[]; tel: [string, string] }> = {
  detresse: {
    textes: ['Merci de me l’avoir écrit. Là, je ne plaisante plus : ce que tu ressens compte, et tu n’as pas à le porter sans aide.', 'Appelle le 3114, le numéro national de prévention du suicide. C’est gratuit, confidentiel, jour et nuit, et ce sont des soignants qui répondent. En danger immédiat, appelle le 15 ou le 112.', 'Si tu peux, dis-le aussi à quelqu’un près de toi, maintenant.'],
    tel: ['3114', 'Appeler le 3114'],
  },
  urgence: {
    textes: ['Arrête tout de suite l’effort, assieds-toi, et préviens quelqu’un à côté de toi.', 'Une douleur dans la poitrine, un malaise ou du mal à respirer se prennent au sérieux : appelle le 15 ou le 112 sans attendre. Je ne suis qu’une appli, je ne peux pas savoir ce que c’est.'],
    tel: ['15', 'Appeler le 15'],
  },
  tca: {
    textes: ['Merci de m’en parler. Je mets les blagues de côté : te nourrir n’est jamais une faute, et ton corps n’a rien à prouver.', 'Tu peux en parler à ton médecin, ou à Anorexie Boulimie Info Écoute au 09 69 325 900, en fin d’après-midi en semaine. Appel non surtaxé.', 'Tu peux aussi laisser le suivi des calories de côté. Rien ne t’oblige à compter.'],
    tel: ['0969325900', 'Appeler la ligne d’écoute'],
  },
}
