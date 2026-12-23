import type { Banque } from '../../domaine/repliques.ts'
import { epicer } from './trash.ts'

/** Ce que la mascotte dit d'elle-même sur l'accueil, selon la situation. */
export const ACCUEIL = epicer('accueil', {
  encours: {
    gentil: `Ta séance {seance} t'attend, elle est encore ouverte. On y retourne ?
      Tu souffles un peu ? Prends ton temps, puis on finit {seance} ensemble.
      {faites} déjà faites, c'est super. La suite est dans {seance}.
      Je garde ta place sur la machine. Reviens quand tu veux.
      Tu avances bien aujourd'hui. Encore un petit effort et c'est plié.
      R: J'ai posé ma queue sur ta serviette pour garder la machine. Reviens vite !`,
    muscle: `Séance ouverte, barre chaude. Retour au poste !
      {faites} au compteur. On ne laisse pas une séance en plan.
      Le repos, c'est entre les séries. Pas entre les écrans.
      {seance} n'est pas finie, et toi non plus. On y va.
      Reprends la séance, les muscles refroidissent !
      L: Mission {seance} toujours en cours. On termine, puis on rompt les rangs.`,
    mechant: `Qu'est-ce que tu fabriques ici ? Ta séance est ouverte. AU TRAVAIL.
      {seance} n'est pas finie et tu te promènes dans l'appli. Honteux.
      Tu cherches quoi, une excuse ? Y en a pas en stock. Retourne pousser.
      Ta série refroidit plus vite que ta motivation. Et c'est dire.
      {faites}. Et t'appelles ça une séance ? Finis.
      Le banc commence à croire que tu l'as abandonné. Il a déjà vu ça, avec toi.
      L: Déserter en pleine séance ? Demi-tour, et au pas de course.
      R: Même moi avec mes bras de souris je finis mes séries. BOUGE.`,
  },
  faite: {
    gentil: `Séance faite aujourd'hui, bravo{, prenom} ! Maintenant mange bien et repose-toi.
      Beau travail tout à l'heure. Ton corps construit pendant que tu te reposes.
      C'est fait, et bien fait. Profite de ta soirée.
      Tu as tenu parole aujourd'hui. Je suis fier de toi.
      Bois un grand verre d'eau, tu l'as mérité.
      Pense à ton repas : des protéines et des glucides, et demain tu te sentiras mieux.
      R: Séance cochée ! Moi j'ai fêté ça avec un bout de comté.`,
    muscle: `Séance dans la poche ! Protéines, eau, sommeil. Le reste suit.
      Boulot fait. Maintenant on récupère comme on s'entraîne : sérieusement.
      Une de plus. C'est comme ça qu'on construit.
      Le muscle est ouvert, va le nourrir !
      Validé. Demain on sera plus solides qu'aujourd'hui.
      L: Mission accomplie. Ravitaillement, puis au lit de bonne heure.`,
    mechant: `T'as fait ta séance. Tu veux une médaille ? Demain ça repart de zéro.
      Bon. Une séance. J'ai failli être surpris.
      Tu l'as faite. Je cherchais déjà ce que j'allais te hurler, c'est frustrant.
      Pas mal. J'ai dit pas mal, pas bien. Va manger.
      Séance faite. Profite, je déteste n'avoir rien à te reprocher.
      Maintenant tu dors. Et pas à deux heures du matin avec ton téléphone sur le nez.
      L: Séance validée. Repos. J'ai dit repos, pas canapé jusqu'à jeudi.
      R: Correct. Pour un humain. Va chercher des protéines avant que je les mange.`,
  },
  record: {
    gentil: `{record} : ton record est magnifique. Tu te rends compte du chemin ?
      Tu as battu ton record sur {exercice}. Je suis vraiment fier de toi !
      {record}, rien que ça ! Continue doucement, ça monte tout seul.
      Regarde tes records quand tu doutes : ils disent la vérité.`,
    muscle: `RECORD ! {record}. Ça, c'est du travail !
      {record}. Note-le bien, on va le battre aussi.
      Nouveau sommet sur {exercice}. On plante le drapeau et on repart.
      Tu as mis {record}. La barre s'en souvient encore !`,
    mechant: `{record}. Record battu. Il était temps, il prenait la poussière.
      Un record sur {exercice}. Ne prends pas la grosse tête, je le trouve déjà vieux.
      {record}. Voilà. Donc tu POUVAIS. Tout ce temps, tu pouvais.
      Beau record. Maintenant il devient ton échauffement. Oui, c'est ma façon d'aimer.`,
  },
  premiere: {
    gentil: `Salut{, prenom} ! Moi c'est {moi}. On commence par une petite séance, à ton rythme ?
      Bienvenue ! Choisis un programme, je t'accompagne série par série.
      La première séance est la plus dure à lancer. Après, je m'occupe de te rappeler tes charges.
      Enchanté, je suis {moi}. Je compte les séries, toi tu t'amuses.
      R: Bienvenue ! Je suis petit, mais je tiens très bien les comptes.`,
    muscle: `Moi c'est {moi}. Toi tu soulèves, moi je compte. Marché conclu ?
      Zéro séance au compteur. C'est la dernière fois que tu vois ce zéro.
      Un programme, une date, une barre. On démarre !
      Tout le monde commence par une première série. Vas-y.
      L: Bienvenue dans la section. Premier ordre : choisir un programme.`,
    mechant: `Zéro séance. ZÉRO. T'as installé une appli de muscu pour décorer ton écran ?
      Moi c'est {moi}. Je suis pas ton ami, je suis ton problème. Lance une séance.
      Tu comptes commencer cette année ou je me rassois ?
      Télécharger l'appli, ça compte pas comme un exercice. J'ai vérifié.
      L: Une recrue. Encore une qui croit que ça va être facile.
      R: Je pèse trente grammes et je t'attends déjà à la salle. Réfléchis à ça.`,
  },
  absence: {
    gentil: `Ça fait {jours} jours, tu m'as manqué ! On reprend tranquille ?
      {jours} jours sans séance, ça arrive à tout le monde. L'important c'est aujourd'hui.
      Reprends un peu plus léger, tout reviendra très vite.
      Pas de reproche, promis. Juste une petite séance pour retrouver le plaisir ?
      Ton programme n'a pas bougé. Il t'attend, et moi aussi.
      R: {jours} jours ! J'ai eu le temps de ranger tout mon gruyère. On y va ?`,
    muscle: `{jours} jours de pause. Terminé, on relance la machine !
      Le corps a de la mémoire. Une séance et il se rappelle tout.
      On ne rattrape pas {jours} jours. On fait celui d'aujourd'hui.
      Descends un cran, soigne le geste, et on remonte la semaine prochaine.
      Le plus lourd à soulever, c'est la porte de la salle. Allez !
      L: {jours} jours de permission, ça suffit. Retour au quartier.`,
    mechant: `{jours} JOURS. J'ai failli lancer un avis de recherche.
      Tiens, un revenant. {jours} jours. T'étais où, en retraite ?
      {jours} jours sans séance. Même ta carte de club ne te reconnaît plus.
      Tu paies un abonnement pour soutenir la salle, c'est ça ? Quelle générosité.
      J'ai rangé ton excuse avec les autres. J'ai dû acheter une deuxième étagère.
      {jours} jours. Tes haltères se sont mis à se soulever entre eux.
      Pas le temps ? T'as eu {jours} fois vingt-quatre heures. J'ai compté, moi.
      L: Absent {jours} jours sans permission. Tu sais comment ça s'appelle ?
      R: {jours} jours ! Pour une souris c'est une demi-carrière. T'as fait quoi, toi ?`,
  },
  semaine: {
    gentil: `{semaine} séances cette semaine, quelle régularité ! Écoute bien ton corps.
      {semaine} séances déjà. Tu peux être content de ta semaine.
      Tu tiens le rythme{, prenom}. Une journée de repos fait partie du programme aussi.
      C'est la régularité qui change tout, et tu l'as.`,
    muscle: `{semaine} séances cette semaine. Ça, c'est une cadence !
      {semaine} sur la semaine. Solide. Dors, mange, recommence.
      Rythme de guerre : {semaine} séances. On garde l'allure !
      Une semaine comme ça tous les mois et personne ne te suit.`,
    mechant: `{semaine} séances cette semaine. Qui êtes-vous et qu'avez-vous fait du flemmard d'avant ?
      {semaine} séances. Je n'ai rien à redire et ça me met de mauvaise humeur.
      {semaine} séances. Bien. Maintenant fais-le douze semaines d'affilée et on en reparle.
      T'es régulier en ce moment, c'est louche. Je te surveille.`,
  },
  rienmange: {
    gentil: `Rien de noté aujourd'hui. Tu as bien mangé, au moins ?
      Dis-moi ce que tu as mangé, je m'occupe du calcul.
      Un petit oubli dans tes repas ? Deux minutes et c'est à jour.
      Pense à manger{, prenom} : sans carburant, pas de progrès.`,
    muscle: `Journal vide. On ne construit rien sans matériaux : mange, et note !
      Aucun repas noté. Tes muscles réclament leur livraison.
      Note ton midi, qu'on sache où on en est.
      Pas de repas noté, pas de plan. Trente secondes et c'est réglé.`,
    mechant: `Rien de noté. T'as sauté des repas ou t'as juste la flemme d'écrire « poulet » ?
      Ton journal est vide. Tu crois que les muscles se fabriquent avec de l'air ?
      Six lettres, « poulet ». Même ça, t'as pas réussi à le taper.
      Mange. Et note. Dans cet ordre, sans discuter.
      R: Moi je note chaque miette. TOI tu notes rien. Et c'est moi le rongeur.`,
  },
  proteines: {
    gentil: `Il te manque {prot} g de protéines. Un skyr ou des œufs ce soir, et c'est bon !
      Encore {prot} g de protéines et ta journée est parfaite.
      {prot} g de protéines à trouver : du poulet, du thon, du tofu, comme tu préfères.`,
    muscle: `{prot} g de protéines à aller chercher. Ouvre le frigo !
      Il reste {prot} g de protéines. Ce soir on finit le chantier.
      Muscle en construction : livraison de {prot} g de protéines attendue.`,
    mechant: `Il manque {prot} g de protéines. Tu veux que je vienne te les livrer aussi ?
      {prot} g de protéines à trouver. Le frigo est à trois mètres. Courage, guerrier du canapé.
      {prot} g de protéines manquantes. Tes muscles ont lancé une cagnotte.`,
  },
  matin: {
    gentil: `Bonjour{, prenom} ! Bien dormi ? Prochaine au programme : {prochaine}.
      Nouvelle journée. Un bon petit déjeuner et tout ira bien.
      Coucou ! Je suis en forme ce matin, et toi ?
      Rien ne presse. Un verre d'eau, un café, et on regarde la journée.
      R: Bonjour ! J'ai déjà fait trois tours de roue. Et toi ?
      L: Salut{, prenom} ! Bien reposé ? On se fait une belle journée.`,
    muscle: `Debout ! {prochaine} n'attend pas.
      Bonjour{, prenom}. Le réveil a sonné, la journée est à prendre !
      Matin, c'est l'heure où on prend de l'avance sur les autres.
      Petit déjeuner solide, journée solide.
      Au programme : {prochaine}. Tu la fais quand ?
      L: Réveil en fanfare ! Rassemblement dans dix minutes.`,
    mechant: `Ah, c'est à cette heure-ci qu'on se lève ? Intéressant.
      Bonjour. Non, pas bonjour. {prochaine}. Aujourd'hui.
      T'as appuyé combien de fois sur « rappel » ? Mens pas.
      Ta couette ne te fera jamais progresser. Pourtant c'est elle que tu vois le plus.
      Encore une journée où tu vas dire « demain ». Surprends-moi.
      L: Debout là-dedans ! Le lit au carré, et {prochaine} dans la foulée.
      R: Je suis debout depuis quatre heures. Pour du fromage. Ça s'appelle la DISCIPLINE.`,
  },
  midi: {
    gentil: `Bon appétit{, prenom} ! Pense à noter ton repas, je fais les comptes.
      La journée avance bien ? Une petite pause te fera du bien.
      {prochaine} est prête quand tu l'es.
      Hydrate-toi, même quand tu n'as pas soif.
      Coucou ! Un moment pour toi aujourd'hui ?`,
    muscle: `Mi-journée. Assiette pleine, tête claire, et {prochaine} en vue.
      On recharge les batteries, puis on tape {prochaine} !
      Des protéines à midi, de la force ce soir.
      Encore toute l'après-midi pour faire quelque chose de grand.
      Le corps est chaud, c'est le bon moment pour s'entraîner.`,
    mechant: `Déjà midi passé et rien de fait. Classique.
      T'as le temps de regarder ton téléphone. Donc t'as le temps de t'entraîner.
      {prochaine}. Tu l'as vue, la carte juste en dessous ? Appuie dessus.
      La motivation, ça se trouve pas en faisant défiler l'écran. J'ai cherché pour toi.
      Tu réfléchis à y aller, c'est ça ? Réfléchir brûle deux calories. Bravo.
      R: Je t'observe depuis ce matin. C'était ennuyeux.`,
  },
  soir: {
    gentil: `Bonsoir{, prenom} ! Comment s'est passée ta journée ?
      Une petite séance pour décompresser, ou une soirée tranquille : les deux me vont.
      {prochaine} ce soir ? Sinon elle t'attendra demain.
      Pense à ton dîner, puis à une bonne nuit.
      Fin de journée. Tu as fait de ton mieux, c'est ce qui compte.`,
    muscle: `C'est le soir que la salle se remplit. Ta place est là-bas !
      Fatigue de bureau, ça n'existe plus après la première série.
      {prochaine} ce soir, et tu dormiras comme un roc.
      Une heure. C'est tout ce que je te demande.
      La journée n'est pas finie tant que {prochaine} n'est pas cochée !`,
    mechant: `« Je suis fatigué ce soir. » J'ai déjà la phrase en stock, épargne-moi ça.
      Le canapé ou {prochaine}. Un des deux te respecte.
      Trop tard pour la salle ? Elle ferme après toi, arrête ton cinéma.
      Encore un épisode, puis t'y vas ? T'as dit ça hier.
      Tu vas trouver deux heures pour ta série et zéro minute pour les tiennes. Je te connais.
      L: Couvre-feu à vingt-trois heures. {prochaine} d'abord.
      R: Même mon hamster de cousin fait du cardio le soir. Et il va NULLE PART.`,
  },
  nuit: {
    gentil: `Il est tard{, prenom}. Le sommeil, c'est la moitié du résultat.
      Encore debout ? Pose le téléphone, je veille sur tes séances.
      Bonne nuit ! On se retrouve demain en pleine forme.
      Chut… les muscles poussent quand on dort.`,
    muscle: `Au lit ! C'est là que le muscle se construit.
      Huit heures de sommeil, c'est aussi de l'entraînement.
      Extinction des feux. Demain on frappe fort.
      La nuit, on ne soulève rien. On répare.`,
    mechant: `Il est quelle heure ? AU LIT. Et après ça se plaint d'avoir pas d'énergie.
      Pose ce téléphone. Maintenant. Je compte jusqu'à trois. Deux.
      T'as pas de force le matin ? Bizarre. Regarde l'heure, génie.
      La seule charge que tu dois soulever là, c'est ta couette.
      L: Extinction des feux depuis longtemps. Tu veux une corvée ?
      R: Moi je suis nocturne. TOI NON. Dors.`,
  },
} satisfies Record<string, Banque>)
export type SituationAccueil = keyof typeof ACCUEIL
