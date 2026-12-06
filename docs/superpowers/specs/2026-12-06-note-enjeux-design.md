# Note d'enjeux sur une emprise : études et dossier Word

## Intention

L'architecte définit l'emprise d'un futur projet et l'appli en tire une note d'enjeux qu'il remet à
son client (maître d'ouvrage) : pour chaque thème des cartes, une vue de l'emprise sur la carte et,
dessous, les contraintes et obligations qui en découlent. Il retouche la note dans Word avant l'envoi.
Le modèle est la note d'enjeux qu'il a fournie le 6 décembre 2026 (Parc des Expositions et des
Congrès, site du MIN Fleurs, Grand Arénas) ; sa structure est décrite dans le skill
`note-enjeux-projet` et reprise ci-dessous.

## Décisions de l'utilisateur (6 décembre 2026)

- Destinataire : un client. Format : fichier Word (.docx), produit par l'appli, retouché dans Word.
- Approche A : document entièrement composé par l'appli (son propre modèle Word, rempli, est écarté
  pour l'instant).
- Emprise : soit un polygone dessiné sur la carte, soit des parcelles cadastrales touchées une à une
  (l'emprise est leur réunion). Pas d'emprise tirée d'un DWG importé.
- Plusieurs études gardées. Passage d'un appareil à l'autre (PC, iPad, iPhone) par un fichier
  d'étude exporté puis rouvert ; pas de serveur.
- Les lots sont livrés un par un, chacun validé avant le suivant.
- Milieux naturels relevés aussi à proximité : Natura 2000, ZNIEFF et continuité écologique à moins de
  1 km de l'emprise, avec la mention « à proximité » ; les autres cartes, seulement ce qui touche
  l'emprise.
- Production de la note garantie sur PC et iPad ; sur iPhone, les études se créent et se modifient,
  la production de la note n'est pas garantie.

## Objectifs

1. Créer, rouvrir, modifier, supprimer, exporter et importer des études.
2. Définir l'emprise d'une étude par dessin ou par parcelles, au doigt, au stylet et à la souris.
3. Lire toutes les cartes thématiques sur l'emprise entière (et non plus sur un point).
4. Produire une note d'enjeux .docx fidèle au plan du modèle, avec une vue par carte concernée.
5. Enrichir les textes de contraintes (sens de chaque zone, nom et date des PPR, liens vers les
   règlements), dont la note tire sa valeur.

## Hors champ

Emprise tirée d'un DWG ; synchronisation automatique ; modèle Word fourni par l'utilisateur ;
légende graphique des cartes (les zones sont nommées dans le texte) ; analyse des enjeux sans carte
(nappe, sols, pollutions hors PEB, énergie, réseaux, mobilité, végétalisation, mémoire du site),
laissée à l'architecte.

## À éviter

- Présenter une donnée open data comme opposable : chaque section renvoie au document officiel et au
  service compétent, et la note porte une mention « indicatif » unique et nette.
- Une note qui dit « rien » sans le dire : une carte injoignable pendant la production est signalée
  dans la synthèse, jamais confondue avec « aucune contrainte ».
- Des commandes qui changent de place entre les vues Projets, Cartes et Études.

## Approches considérées

- **A, retenue** : l'appli compose le .docx de bout en bout (bibliothèque `docx`, licence MIT,
  chargée à la demande depuis le CDN, version épinglée). Mise en page sobre et constante ; identité de
  l'architecte réglée une fois dans l'appli.
- B, écartée pour l'instant : un modèle .docx de l'architecte (papier à en-tête), rempli par l'appli.
  Charte complète, mais fragile (repères mal écrits) et chaque modèle se teste. Peut venir après A.
- PDF produit par l'appli, écarté : l'architecte veut retoucher la note dans Word.

## Lot 1 : études et emprise

### Interface

- Troisième segment « Études » dans le contrôle de vue : [ Projets | Cartes | Études ], même forme,
  même place ; « Projets » reste réservé aux DWG importés.
- La vue Études liste les études (nom, commune, date du dernier dossier produit), « + Nouvelle
  étude », et l'étude ouverte se déplie dans la liste (chevron, même mécanisme que les sections des
  cartes) :

```
[ Projets | Cartes | Études ]
  + Nouvelle étude                         [ Importer ]
  ▸ Villa Martin · Saint-Laurent-du-Var · 12/2026
  ▾ Extension Rossi · Nice
      Nom, client, adresse, commune, programme (texte libre)
      Emprise : ( Dessiner | Parcelles )   [ Modifier l'emprise ]
      LA 51, LA 52 · 1 492 m²
      [ Annuler ] [ Effacer ]               (en modification seulement)
      [ Lire l'emprise ]  [ Produire la note Word ]  [ Exporter ]  [ Supprimer ]
```

- Réglages de l'architecte, saisis une fois : nom, agence, adresse, téléphone, courriel, logo
  (image). Ils alimentent la page de garde.
- Une seule étude ouverte à la fois ; son emprise est tracée en rouge sur la carte et la carte se
  cadre dessus à l'ouverture.

### Dessin

- Chaque toucher ou clic pose un sommet ; toucher le premier sommet (cible de 44 px) ferme le
  polygone. « Annuler » retire le dernier sommet, « Effacer » vide l'emprise.
- Un polygone qui se recoupe n'est pas fermé : message, le dernier sommet reste à corriger.
- La modification de l'emprise s'ouvre par « Modifier l'emprise », qui devient « Terminer » à la
  même place ; elle se termine aussi en repliant l'étude ou en changeant de vue. Pendant la
  modification seulement, le toucher de la carte édite l'emprise au lieu d'ouvrir la fiche ; le
  reste du temps, la fiche fonctionne comme aujourd'hui, étude ouverte ou non. Le déplacement et le
  zoom de la carte restent possibles pendant la modification. (Choix de ma part.)

### Parcelles

- Chaque toucher ajoute ou retire la parcelle touchée (requête au service Cadastre de la Métropole,
  sous-couche 8, avec géométrie), surlignée ; l'emprise est la réunion des parcelles.
- La liste affiche les références (section et numéro) et la contenance totale (somme des contenances
  cadastrales), reprises dans la page de garde et le contexte.
- En mode Dessiner, à la fermeture du polygone, l'appli relève aussi les parcelles qu'il coupe
  (références seulement) ; la surface affichée est celle du polygone, en Lambert 93. (Choix de ma
  part.)
- Commune : champ de l'étude, prérempli avec la ou les communes des parcelles relevées (plusieurs
  communes listées), modifiable. (Choix de ma part.)
- Des parcelles non contiguës sont admises (emprise en plusieurs morceaux).

### Données et fichiers

- Étude : identifiant, version du format, nom, client, adresse, commune(s), programme, mode, emprise
  (anneaux en Lambert 93), parcelles (références, contenances), surface, dates de création, de
  modification et du dernier dossier.
- Stockage dans le navigateur (IndexedDB, base distincte de celle des projets).
- Export : un fichier JSON par étude, extension `.etude.json`, nom « <nom de l'étude>.etude.json ».
  Import : bouton Importer de la vue Études et dépôt du fichier sur la page ; une étude de même
  identifiant est remplacée après confirmation.
- Les réglages de l'architecte sont exportés avec chaque étude, et repris à l'import s'ils sont vides
  sur l'appareil.

## Lot 2 : lecture sur l'emprise

- `lireEmprise({ emprise, calques })`, pendant de `lirePoint`, rend pour chaque carte ses éléments ou
  une erreur, sans jamais rejeter. Toutes les cartes sont lues, allumées ou non.
- Métropole (PLUm, SPR, servitudes, PPR, PEB, continuité) : identify avec la géométrie polygonale.
- Flux WFS de la Géoplateforme (GPU, PatriNat) : `INTERSECTS` avec le polygone en WKT ; requête en
  POST si l'adresse dépasserait 6 000 caractères.
- Géorisques (API au point) : argiles et sismicité lues aux sommets et au centre de l'emprise, la plus
  forte exposition retenue ; cavités et mouvements de terrain dans un rayon égal à la plus grande
  distance du centre à un sommet, plus 500 m.
- PLUm : zones et prescriptions qui coupent l'emprise ; cadastre : parcelles qui la coupent.
- Natura 2000, ZNIEFF, continuité écologique : lus aussi sur l'emprise élargie de 1 km ; un élément
  qui ne touche que l'élargissement est marqué « à proximité (moins de 1 km) », distinct de ceux qui
  touchent l'emprise. Un enjeu qui n'a que des éléments à proximité est relevé, pas classé « rien ».
- Emprise simplifiée avant envoi (tolérance 0,5 m) ; l'emprise d'origine sert aux vues et aux surfaces.
- Les classements existants (`classer`) servent tels quels.
- Vérification du lot : « Lire l'emprise » affiche dans l'étude ouverte une synthèse par enjeu
  (contrainte relevée, rien, injoignable) et, au toucher d'un enjeu, ses éléments ; c'est ce que
  l'utilisateur valide avant le lot 3, et la même lecture nourrit ensuite la note. (Choix de ma part.)

## Lot 3 : la note Word

### Plan (d'après le modèle)

1. **Page de garde** : « Note d'enjeux », nom de l'étude, client, adresse et commune, date, identité
   et logo de l'architecte.
2. **Synthèse** : objet de la note (texte type, retouchable), liste à puces des enjeux relevés, puis
   la liste des cartes sans contrainte et, à part, des cartes injoignables pendant la production.
3. **Contexte** : client, adresse, programme (texte de l'étude ou « À compléter »), parcelles et
   surface ; deux vues : situation sur fond Aérien, emprise sur fond Plan.
4. **Les enjeux** : une section numérotée « n – Intitulé » par enjeu relevé, dans l'ordre de la
   correspondance ci-dessous ; chacune avec :
   - **n.1 Étude réglementaire** : une vue par carte concernée (légende « Intitulé – Source »), puis
     les zones et éléments touchés et le texte de chaque contrainte, avec la référence du document
     officiel ;
   - **n.2 Dispositions à prendre en compte en phase projet et en phase travaux** : liste à puces des
     obligations. Jusqu'au lot 4, n.1 donne les faits (zones et éléments touchés, document de
     référence) et n.2 les textes de contraintes actuels, une puce par texte distinct, sans répétition
     entre les deux parties ; le lot 4 enrichit ces textes sans changer le plan. (Choix de ma part.)
5. **Enjeux à compléter** : une section par enjeu sans carte, titre et liste des pièces à rassembler,
   pour que l'architecte les remplisse dans Word.
6. **Mention finale** : caractère indicatif, sources et date de consultation des données.

### Correspondance cartes et enjeux

| Enjeu | Cartes |
|---|---|
| Urbanisme | PLUm |
| Biodiversité et milieux naturels | Natura 2000, ZNIEFF, Continuité écologique |
| Ressource en eau | Captages d'eau |
| Risque inondation | PPR inondation, Submersion marine |
| Risque sismique | Sismicité |
| Sols et autres risques naturels | Argiles, Cavités souterraines, Mouvements de terrain recensés, PPR mouvements de terrain |
| Risques incendie et technologique | PPR incendies de forêt, PPR technologique |
| Servitudes | Aérien, Radioélectricité, Gaz, Électricité |
| Patrimoine | Monuments historiques, Sites classés et inscrits, Site patrimonial remarquable |
| Nuisances | Bruit de l'aéroport (PEB) |

Le cadastre sert au contexte (parcelles), pas à un enjeu.

### Vues

- Prises sur une carte cachée de 1 600 × 1 000 px, pour que la carte de l'écran ne bouge pas.
- Cadrage : l'emprise plus 30 % de marge, à l'échelle la plus proche qui la contient.
- Contour de l'emprise en rouge (2 px), échelle graphique et flèche du nord dessinées sur l'image.
- Fond Plan sous les cartes thématiques, fond Aérien pour la vue de situation (choix de ma part,
  pour la lisibilité à l'impression).
- Une carte qui ne se dessine pas dans le délai donne sa section sans vue, avec la mention
  « Vue indisponible ».

### Mise en forme

- A4 portrait ; polices du thème Word de l'architecte (aucune police imposée) ; titres en styles
  Word (Titre 1, Titre 2), pour que la table des matières de Word fonctionne.
- Vues sur la largeur de la page ; légende sous chaque vue.
- Fichier « Note d'enjeux – <nom de l'étude> – <AAAA-MM-JJ>.docx », téléchargé (partage sur iPad et
  iPhone).
- Production avec un indicateur d'avancement (« Lecture des cartes… », « Vues 7/18… ») ; annulable.

## Lot 4 : textes enrichis

Son périmètre exact (quels PPR, quelles servitudes) se fixe avec l'utilisateur au début du lot, selon
les communes où il travaille ; il ne bloque pas les lots 1 à 3.

- PPR inondation : nom et date de chaque PPR (d'après `ID_GASPAR` du service), sens de chaque code
  (basse vallée du Var : R0 à R3, B1 à B6, B5GA, B6GA, IGA ; autres PPR : rouge, bleue), lien vers le
  règlement de la préfecture.
- Même traitement pour les autres PPR, les servitudes (gaz : zones d'effets ; aérien : hauteurs) et les
  milieux naturels, à mesure des règlements lus.
- Les textes sont rédigés à partir des règlements officiels, lus dans le navigateur de l'utilisateur
  quand le site de la préfecture refuse les outils de lecture.

## Contraintes

- Appli statique (GitHub Pages), sans serveur ; tout se fait dans le navigateur.
- Production de la note : PC et iPad garantis ; iPhone sans garantie (le bouton reste, un échec est
  signalé par un message clair, l'étude n'est pas perdue).
- PC, iPad, iPhone ; souris, toucher, stylet ; cibles de 44 px ; clavier et lecteurs d'écran ; thème
  sombre ; textes en français sans tiret cadratin.
- Seule la géométrie de l'emprise part vers les services publics de cartes ; les études restent dans
  le navigateur et dans les fichiers exportés.
- Tests Node pour la logique pure (géométrie, requêtes, plan de la note) ; vérification dans le
  navigateur pour le dessin, les vues et l'ouverture du .docx dans Word.

## Laissé au réalisateur

Organisation des modules, schéma IndexedDB, styles exacts du .docx, textes types de la synthèse et des
enjeux à compléter, découpage de chaque lot en tâches.
