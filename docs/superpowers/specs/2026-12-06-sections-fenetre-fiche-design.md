# Sections repliables et fenêtre de la fiche

## Intention

La liste des cartes thématiques va s'allonger (groupe « Milieux naturels » à venir). Aujourd'hui elle
s'affiche d'un bloc, et la fiche « Au point touché » partage la hauteur du panneau avec elle : plus la
liste grandit, plus la fiche est écrasée. Deux changements :

1. la liste des cartes passe en sections repliables, une par thème ;
2. la fiche sort du panneau et s'affiche dans sa propre fenêtre, posée sur la carte.

## Approches retenues (choisies par l'utilisateur)

- Sections : **même mécanisme que le titre du panneau** (bouton `aria-expanded`, chevron qui pivote).
  Écarté : l'élément natif `<details>`, qui ferait une deuxième façon de replier dans l'appli, au
  chevron et à l'animation moins maîtrisables sur Safari.
- Fiche : **fenêtre fixe sur la carte, non modale**, faite de la fiche actuelle sortie du panneau.
  Écarté : l'élément natif `<dialog>` ouvert sans blocage, dont Échap ne marche pas et dont il faut
  neutraliser les styles, sans rien de plus pour l'utilisateur. Écarté aussi : la boîte modale
  centrée, qui obligerait à fermer avant de toucher un autre point.

## Sections repliables

- Une section par groupe de `groupesCalques`, dans l'ordre actuel. Les interrupteurs des cartes ne
  changent pas.
- Le titre de la section est un bouton pleine largeur : nom du thème, puis le nombre de cartes
  allumées du thème (« Risques et bruit · 2 », rien quand aucune), puis le chevron du titre du panneau,
  qui pivote à l'ouverture. Le nombre est aussi dit aux lecteurs d'écran, comme celui de « Cartes ».
- Plusieurs sections peuvent être ouvertes à la fois.
- L'état ouvert ou fermé de chaque section est mémorisé dans le stockage local, comme les cartes
  allumées.
- Choix de ma part : **toutes repliées** au premier lancement ; le nombre dit ce qui est allumé.

## Fenêtre de la fiche

- `#fiche` quitte `#panneau` et devient un élément fixe au-dessus de la carte, de même matière que le
  panneau (fond, rayon concentrique, ombre, marge intérieure). Son contenu (`fiche.js`) ne change pas :
  titre « Au point touché », croix, rubriques, « Lecture… ».
- PC et iPad (740 px et plus, largeur où panneau et fiche tiennent côte à côte) : en haut à droite, à la marge de l'écran, même largeur que le panneau ;
  hauteur au plus celle de l'écran moins les marges ; le contenu défile.
- iPhone et fenêtres étroites (moins de 740 px) : volet en bas, pleine largeur aux marges, hauteur au
  plus la moitié de l'écran ; le contenu défile. Tant que la fiche est ouverte, le panneau se limite à
  la moitié haute et ses listes défilent au-dessus du volet : aucun interrupteur n'est caché (révisé
  après la revue finale, qui a montré des interrupteurs inaccessibles quand le volet recouvrait le
  panneau).
- Non modale : la carte reste utilisable, toucher un autre point met la fiche à jour, comme aujourd'hui.
- Rôle de dialogue non modal, nommé par son titre.
- Fermeture : la croix, ou Échap tant que la fiche est ouverte (choix de ma part : où que soit le
  focus, la carte comprise). Le focus revient où il revient aujourd'hui.
- Messages, choix du dessin maître et bandeau d'annulation restent dans le panneau.

## Hors champ

Fenêtre déplaçable ou redimensionnable, boîte modale, changement du contenu de la fiche, nouvelles
cartes.

## À éviter

- Deux mécanismes de repli différents dans l'appli.
- Des commandes qui changent de place : les interrupteurs gardent leur ordre, la croix de la fiche
  reste en haut à droite de la fenêtre sur tous les écrans.

## Contraintes

PC, iPad et iPhone ; souris, toucher et stylet ; cibles d'au moins 44 px ; clavier et lecteurs
d'écran ; thème sombre ; mouvement réduit respecté. Tests Node avec le DOM factice existant pour la
liste en sections et la mémoire des sections.

## Laissé au réalisateur

Valeurs CSS exactes, nom de la clé de stockage, durée de rotation du chevron (celle du titre du
panneau).
