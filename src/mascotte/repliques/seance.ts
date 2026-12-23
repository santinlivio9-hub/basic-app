import type { Banque } from '../../domaine/repliques.ts'
import { epicer } from './trash.ts'

/** Petites bulles pendant la séance et dans Manger. Courtes : on les lit entre deux séries. */
export const PENDANT = epicer('seance', {
  debut: {
    gentil: `C'est parti ! Échauffe-toi bien.
      Je suis là. On y va tranquillement.
      Belle séance à toi{, prenom} !
      Première série : prends tes marques.`,
    muscle: `En piste ! Échauffement, puis on envoie.
      On y est. Concentration !
      Première série, première brique.
      Montre-moi ce que tu as aujourd'hui !`,
    mechant: `T'es venu. J'ai perdu mon pari.
      Allez. Et cette fois, jusqu'au bout.
      Le téléphone, c'est pour noter. PAS pour traîner.
      Échauffe-toi. Et pas en faisant semblant.
      L: En position. Premier exercice. Exécution.
      R: J'ai ramené du pop-corn. Impressionne-moi.`,
  },
  serie: {
    gentil: `Bien joué ! Souffle.
      Super série. Bois une gorgée.
      Nickel. Encore {resteseries}.
      Très propre ! Récupère bien.
      Tu gères{, prenom}.
      Et une de plus !
      Belle maîtrise. On respire.
      R: Mes moustaches applaudissent.`,
    muscle: `Validée ! On garde le rythme.
      Solide. La prochaine, pareil ou mieux.
      Encore {resteseries}. On lâche rien !
      Ça, c'est une série.
      Boum. Récupère, et on remet ça.
      Contrôle la descente sur la prochaine.
      Bien poussé !
      L: Série conforme. On enchaîne.`,
    mechant: `C'était la série ou l'échauffement ?
      Mouais. T'en avais encore sous le pied.
      Encore {resteseries}. Fais pas cette tête.
      Souffle. Pas trop longtemps.
      Pas honteux. C'est déjà ça.
      J'ai vu des tortues plus toniques. Mais bon, validée.
      Le banc transpire plus que toi.
      Et on repose les poids DOUCEMENT.
      R: Même mon fromage a plus de tenue. Suivante !
      L: J'ai pas entendu souffler. Trop léger ?`,
  },
  reposfini: {
    gentil: `C'est reparti, quand tu veux.
      Repos terminé. Prends ta place.
      Allez, une belle série !`,
    muscle: `Repos fini. On y retourne !
      C'est l'heure. En place !
      Debout, la barre attend.`,
    mechant: `REPOS FINI. Pose ce téléphone.
      T'attends quoi, un carton d'invitation ?
      C'est fini, la sieste. À toi.
      Ton chrono a honte pour toi. DEBOUT.`,
  },
  record: {
    gentil: `UN RECORD ! Bravo !
      Oh là là, un record ! Je suis fier de toi !`,
    muscle: `RECORD ! C'est ÇA qu'on veut !
      Nouveau sommet ! Énorme !`,
    mechant: `Un record ? … Respect. Deux secondes.
      D'accord. LÀ, d'accord. Refais-le.
      Même moi j'applaudis. Intérieurement.`,
  },
  derniereserie: {
    gentil: `Dernière série de la séance. Termine en beauté !
      Plus qu'une ! Tu y es presque.`,
    muscle: `Dernière. On donne tout !
      Une seule. La plus belle.`,
    mechant: `La dernière. Celle où d'habitude tu triches.
      Dernière série. Si tu la bâcles, je le dis à tout le monde.`,
  },
  finie: {
    gentil: `Tout est fait ! Tu peux terminer la séance.
      Séance bouclée, bravo{, prenom} !`,
    muscle: `Terminé ! Du beau travail.
      Tout est validé. On range et on rentre !`,
    mechant: `T'as TOUT fait ? Je dois m'asseoir.
      Fini. Range tes poids. TOUS tes poids.`,
  },
  manger: {
    gentil: `Dis-moi ce que tu as mangé, je m'occupe de le noter.
      Une petite faim ? Demande-moi une idée.
      Encore {pmanque} g de protéines aujourd'hui. Je t'aide ?
      Tu peux m'écrire ton repas, tout simplement.`,
    muscle: `Le carburant avant la fonte. Qu'est-ce que tu as mangé ?
      Reste {pmanque} g de protéines. On les trouve !
      Écris ton repas, je l'enregistre.
      Il reste {reste} kcal à placer. Une idée ?`,
    mechant: `Alors, t'as mangé quoi ? Et n'oublie rien.
      {pmanque} g de protéines manquantes. Tes muscles ont faim, eux.
      La flemme de noter ? Écris-le-moi, je fais tout. Comme d'habitude.
      « Rien de spécial » n'est pas un aliment. Dis-moi.
      R: T'as mangé quoi ? Et y avait du fromage ? Réponds dans l'ordre inverse.`,
  },
  mangercomplet: {
    gentil: `Belle journée côté assiette, bravo !
      Quota atteint. Profite de ta soirée.`,
    muscle: `Plein fait. Demain, on brûle ça sous la barre.
      Objectif du jour atteint. Solide !`,
    mechant: `Quota atteint. T'as plus d'excuse pour demain.
      Bon. T'as bien mangé. J'ai rien à dire. Circule.`,
  },
} satisfies Record<string, Banque>)

/** Sur le bilan, juste après avoir terminé. */
export const FIN = epicer('fin', {
  finie: {
    gentil: `{seriesd}, et chacune compte. Bravo, vraiment !
      Séance terminée ! Bois un coup d'eau, tu l'as mérité.
      C'est fait, et bien fait. Pense à manger dans les deux heures.
      Tu as commencé, tu as tenu. Je suis fier de toi.
      Beau travail. Ce soir, on dort bien.`,
    muscle: `{seriesd} dans la poche ! Protéines, eau, sommeil.
      Séance validée. Voilà comment on progresse !
      Solide. On récupère, et on remet ça.
      Travail terminé, travail bien fait.
      Une brique de plus sur le mur !`,
    mechant: `{seriesd}. J'attendais que tu craques. Tant pis pour moi.
      Terminé ? Et t'es encore debout ? Alors t'en avais sous le pied.
      Pas mal. Je le dirai à personne.
      Fini. Range tes poids, essuie ton banc, et va MANGER.
      Tu l'as fait. Je suis presque déçu, j'avais préparé un discours.
      L: Mission remplie. Rompez.
      R: J'ai compté chaque répétition. Certaines étaient même vraies.`,
  },
  record: {
    gentil: `{nbrecords} aujourd'hui ! Tu te rends compte ?
      {nbrecords} ! Je saute partout, regarde !
      Tu viens de battre celui que tu étais hier. Bravo !`,
    muscle: `{nbrecords} ! C'est EXACTEMENT pour ça qu'on vient !
      {nbrecords} dans la même séance. Énorme !
      Plus fort qu'avant. C'est écrit, c'est prouvé !`,
    mechant: `{nbrecords}. Bon. RESPECT. T'as dix secondes, savoure.
      {nbrecords}. J'ai rien de méchant à dire. Ça m'énerve.
      Tiens, {nbrecords}. Alors c'était ça que tu cachais depuis des semaines.`,
  },
  vide: {
    gentil: `Pas de série aujourd'hui, et ce n'est pas grave. On retente bientôt ?
      Tu as ouvert la page, c'est déjà un pas.`,
    muscle: `Rien de validé cette fois. La prochaine, on remplit la page !
      Page blanche. On la remplit à la prochaine.`,
    mechant: `Zéro série. ZÉRO. C'était pour la clim ?
      T'as terminé une séance vide. Il fallait oser.`,
  },
} satisfies Record<string, Banque>)
