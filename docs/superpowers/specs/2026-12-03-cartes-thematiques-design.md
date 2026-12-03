# Cartes thématiques

Conception du 3 décembre 2026. Elle prolonge `2026-12-03-plum-cadastre-design.md` et `2026-12-03-patrimoine-design.md`, dont elle garde les règles (calques, fiche, délais, design, textes sans tiret cadratin ni emoji). Forme du menu et liste des cartes approuvées par l'utilisateur (« ok pour moi », option 1).

## Intention

Une carte par thème, pour lire sans confusion. Aujourd'hui le calque Patrimoine montre aussi les lignes EDF, les cercles radio et d'autres servitudes : plusieurs thèmes se mélangent et l'on risque de se tromper. L'utilisateur veut :

- autant de cartes que de thèmes ; monuments classés et inscrits sur la même carte ; électricité et radioélectricité sur une autre ;
- dans la fiche, chaque monument désigné par son numéro, pour faciliter la lecture et éviter les erreurs ;
- un menu de cartes qui accueille sans peine de nouvelles cartes : « à terme on en aura beaucoup ».

## Objectifs

1. Le panneau a deux vues, « Projets » et « Cartes », choisies sous Aérien | Plan.
2. La vue Cartes liste les cartes par groupe, une ligne et un interrupteur par carte.
3. Chaque carte ne dessine que ses propres couches (correction de la fuite, voir Cause).
4. Chaque carte allumée a sa rubrique dans la fiche du point touché, dans l'ordre du menu.
5. Monuments et sites portent leur numéro dans la fiche.
6. Ajouter une carte revient à ajouter une entrée de description (et, si elle se lit au toucher, un classement et ses textes).

## Non-objectifs

- Champ de recherche dans la liste des cartes, groupes repliables : plus tard, quand la liste s'allongera.
- Numéros des monuments dessinés par l'appli sur la carte : la demande porte sur la fiche (voir Vérifications sur appareil).
- Carte « Voie ferrée » : la couche publiée est une copie des zones PT1 (voir Sources).
- Calcul d'une cote de référence interpolée : la fiche donne les cotes proches.
- Stockage des projets dans un dépôt privé : demande distincte, toujours en attente.

## Cause de la fuite (vérifiée)

Les services PLU_Servitudes et PLUm sont des services en cache (`tileInfo` présent, `singleFusedMapCache` vrai) sans couches dynamiques (`supportsDynamicLayers` faux). Pour un tel service, le SDK ArcGIS 5.2 met `capabilities.exportMap.supportsSublayerVisibility` à faux et refuse `sousCouche.visible = false` (erreur `sublayer:locked` en console, valeur inchangée). L'export demande alors toutes les sous-couches : lignes EDF, cercles radio, gaz, forêts, etc. Le même défaut laisse passer le fond de plan du PLUm (groupe 84).

Reproduit en Node avec `@arcgis/core` 5.2.11, sur une description du service fidèle à celle publiée :

| Cas | Paramètre `layers` de l'export |
| --- | --- |
| Service en cache, masquage par `visible = false` (code actuel) | `show:20,21,0,22,23,24,25,26,27,28,29,30,31,32,33,34` |
| Même service sans cache (témoin) | `show:21,0,22` |
| Service en cache, sous-couches retenues posées après chargement, triées dans l'ordre du service | `show:21,0,22` ; électricité : `show:28,29,30,31` |
| Sous-couches retenues dans l'ordre inverse | couches dynamiques demandées, que le service refuse |

Le service AVAP_SPR (sans cache, couches dynamiques acceptées) n'est pas touché.

**Constat après publication (3 décembre 2026, après-midi).** Le filtre envoyé par le SDK était juste, mais le serveur de la Métropole l'ignore : un export de PLU_Servitudes en PDF filtré sur les couches du gaz (`layers=show:26,27`) contient les étiquettes AC1, PT1, PT2, T1 et T5, comme l'export complet ; `layerDefs` est ignoré aussi et le service n'a pas de WMS. Le PLUm ignore le filtre de la même façon (étiquettes d'emplacements réservés et de mixité sociale dans un export limité au zonage). Toutes les cartes du service Servitudes montraient donc la même image. Correction retenue : ces cartes sont dessinées par le navigateur, une couche d'entités (`FeatureLayer`) par sous-couche, avec la symbologie publiée par le service (requêtes PBF paginées, au plus 161 objets par couche) ; les numéros des monuments et des sites sont étiquetés sur la carte. Le PLUm reste une image du service entier, comme avant.

## Approches

Forme du menu (choix de l'utilisateur) :

1. **Deux vues « Projets » et « Cartes » (retenue).** Toute la hauteur du panneau pour la liste, la fiche reste en bas dans les deux vues.
2. Une section repliable « Cartes thématiques » dans le panneau actuel. Plus simple, mais dépliée elle repousse l'import et la liste des projets.

Correction de la fuite (choix du concepteur, l'utilisateur ayant parlé du résultat) :

1. **Liste des sous-couches retenues, posée après chargement et triée dans l'ordre du service (retenue).** Le service dessine seulement ces couches ; l'ordre est tiré du service, donc juste même si la description est écrite dans le désordre.
2. Sous-couches retenues données à la construction, dans l'ordre inverse de la page du service. Même effet, mais une erreur d'ordre dans la description fait demander des couches dynamiques que le service refuse, sans qu'un test le voie.
3. Une couche d'entités par sous-couche, dessinée par le navigateur. Permettrait d'étiqueter les numéros, mais change le rendu, multiplie les requêtes et dépasse la demande.

Lecture au toucher (choix du concepteur) : un `identify` par carte allumée, en parallèle, sur ses seules couches. Plus de requêtes qu'un `identify` commun par service, mais chaque carte reste indépendante.

## Sources (vérifiées le 3 décembre 2026)

Servitudes : `https://cartes.nicecotedazur.org/heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer` (version 11.3, en cache, sans couches dynamiques). Champs utiles, valeurs reçues en chaînes par `identify` (« Null » pour une valeur nulle) :

| Couche | Contenu | Champs |
| --- | --- | --- |
| 0 | emprises des monuments historiques (nom de couche inversé) | `IDENT` (numéro, par exemple 64), `TYPE_` (C, I), `LIBELLE_` |
| 21 | périmètres de 500 m (nom de couche inversé) | `IDENT` (numéro du monument), `TYPE_`, `LIBELLE` |
| 22 | sites classés et inscrits (AC2) | `IDENT` (1 à 8), `TYPE_`, `LIBELLE`, `NOM` |
| 20 | bois et forêts soumis au régime forestier (A1) | `NOM` (Mont Alban, Mont Boron, Domaine de l'Observatoire) |
| 23 | périmètres de captage (AS1) | `NOM` (Captage des Prairies), `TYPE_` (« Périmètre de Protection Rapproché », « Périmètre de Protection Eloigné ») |
| 24 | nommée « T./1 ZONE FERROVIAIRE » | contient les 19 zones de la couche 30 (PT1), à l'identique : écartée |
| 25 | cotes de référence du PPR du Paillon, en lignes | `COTE_PPR` (chaîne, par exemple « 19.32 » ; unité non donnée par le service, lue en mètres NGF) |
| 26 | canalisations de gaz (I3), lignes | `LIBELLE` (« I3 ») |
| 27 | zone tampon gaz | `IDENT` (« zone où tout projet doit faire l'objet d'une DEMANDE DE RENSEIGNEMENTS ») |
| 28 | lignes électriques (I4) | `TYPE_` (Aérienne, Souterraine) |
| 29 | corridor de 50 m des lignes | `BUFFERDIST` (50) |
| 30 | protection radioélectrique contre les perturbations (PT1) | `LIBELLE` (« PT1 Mont Alban arrêté du 23 Mars 1967 »), `ETEND_SER` (« Zone de garde et de protection ») |
| 31 | protection radioélectrique contre les obstacles (PT2) | `LIBELLE` (« PT2 Antibes décret du 08 octobre 2008 »), `ETEND_SER`, `HAUTEUR` (« H= 24m » ou vide) |
| 32 | balisage aéronautique (T4), petits segments | `LIBELLE` (« T4 ») |
| 33, 34 | dégagement aéronautique (T5) : secteurs (lignes), emprise (polygone) | `LIBELLE` (« Relations Aériennes T5 ») |

Le champ `SERVITUDE` de la couche 30 est incohérent (certaines zones PT1 y sont dites « contre les obstacles ») : le classement s'appuie sur le numéro de couche.

AVAP / SPR et PLUm : sans changement de contenu (voir les conceptions précédentes). La liste des sous-couches lues du PLUm (0 à 83, 95, 96) devient aussi la liste des sous-couches dessinées.

## Décisions

### Description des cartes

- `CALQUES` (dans `app/calques.js`) reste la seule description. Chaque entrée : `id`, `nom`, `groupe`, `services: [{ url, couches }]`, `opacite`, `attribution`, et pour une carte lue par `identify` : `classer` (fonction de classement), `vide` (texte sans résultat), `mention` (texte de fin de rubrique), `tolerance` (pixels, 3 par défaut).
- `couches` : sous-couches dessinées et lues, dans n'importe quel ordre ; absente (Cadastre seulement), le service est dessiné en entier. `masquer` disparaît.
- Un classement rend une liste d'éléments `{ type, numero, nom, detail }` (chaînes, vides si absentes), triée dans l'ordre de ses types, sans doublon (même type, numéro et nom). Les types sont uniques entre `app/patrimoine.js` et `app/servitudes.js` ; chaque type a son libellé et sa contrainte.
- Ajouter une carte : une entrée ici ; si elle se lit, un classement et ses textes dans `app/patrimoine.js` ou `app/servitudes.js`.

### Cartes

Ordre du menu et des rubriques de la fiche :

| Groupe | id | Nom | Service, couches | Lecture |
| --- | --- | --- | --- | --- |
| Urbanisme | `plum` | PLUm | PLUm, 0 à 83, 95, 96 | inchangée |
| Urbanisme | `cadastre` | Cadastre | Cadastre, toutes | inchangée |
| Patrimoine | `monuments` | Monuments historiques | Servitudes, 0 et 21 | `identify` |
| Patrimoine | `sites` | Sites classés et inscrits | Servitudes, 22 | `identify` |
| Patrimoine | `spr` | Site patrimonial remarquable | AVAP_SPR, 0 | `identify` |
| Servitudes | `electricite` | Électricité et radioélectricité | Servitudes, 28, 29, 30, 31 | `identify` |
| Servitudes | `gaz` | Gaz | Servitudes, 26, 27 | `identify` |
| Servitudes | `aerien` | Aérien | Servitudes, 32, 33, 34 | `identify` |
| Servitudes | `forets` | Bois et forêts | Servitudes, 20 | `identify` |
| Servitudes | `captages` | Captages d'eau | Servitudes, 23 | `identify` |
| Servitudes | `ppr-paillon` | PPR du Paillon | Servitudes, 25 | `identify`, tolérance 95 px (environ 25 m sur l'affichage fictif au 1:1 000) |

- Opacité 0,8 et crédit « Métropole Nice Côte d'Azur » pour toutes, sauf Cadastre (1, crédit du service), comme aujourd'hui.
- Ordre sur la carte, de bas en haut (choix du concepteur : surfaces pleines d'abord, traits ensuite, PLUm en contours noirs au-dessus) : cadastre, spr, sites, monuments, forets, captages, gaz, ppr-paillon, aerien, electricite, plum. Toujours sous les projets.
- Mémoire : même clé `carto-projets.calques` ; l'ancien identifiant `patrimoine` est ignoré (la carte Monuments est à rallumer une fois). Choix du concepteur : pas de migration pour un seul utilisateur.
- Message d'échec : « Calque <nom> injoignable. », clé `calque-<id>`, comme aujourd'hui.

### Correction de la fuite

Remplacée après publication (voir le constat sous « Cause de la fuite ») : un service marqué `entites` est dessiné par une couche d'entités par sous-couche de `couches`, la première listée en haut ; `etiquettes` donne le champ affiché sur la carte (`IDENT` pour les emprises des monuments, couche 0, et pour les sites, couche 22). Fonction pure `couchesDessinees(service)` dans `app/calques.js`, testée. Les autres services s'affichent en entier.

### Panneau

```
[ Aérien | Plan ]
[ Projets | Cartes 3 ]
vue Projets : Importer un projet, liste des projets
vue Cartes :
  Urbanisme
    PLUm                              ( o)
    Cadastre                          (o )
  Patrimoine
    Monuments historiques             ( o)
  ...
dans les deux vues : messages, choix du dessin maître, fiche, bandeau
```

- Les deux vues se choisissent avec le même contrôle segmenté qu'Aérien | Plan (même composant, groupe de boutons radio, flèches du clavier natives), libellé accessible « Contenu du panneau ». Vue Projets au démarrage, non mémorisée.
- « Cartes » porte, quand au moins une carte est allumée, leur nombre en gris (choix du concepteur : depuis la vue Projets on sait que des cartes sont allumées).
- Titre de groupe : petit texte gris, comme les titres de rubrique de la fiche.
- Ligne de carte : toute la ligne est un bouton `role="switch"` avec `aria-checked`, hauteur 44 px au moins, nom à gauche, interrupteur à droite (piste et pastille ; allumé : couleur d'accent). Focus, survol et mouvement réduit selon le cahier des charges design.
- La liste défile dans le panneau et cède avant la fiche (même règle que la liste des projets).
- Fermer la fiche rend le focus au contrôle Projets | Cartes.

### Fiche

- Une rubrique par carte allumée, titre = nom de la carte, dans l'ordre du menu. PLUm et Cadastre inchangés.
- Une ligne par élément : libellé en gras, puis « n° <numéro> » s'il existe, puis « , <nom> » s'il existe. Exemples : « Monument historique inscrit n° 64, Musée Masséna » ; « Abords du monument historique n° 64, Musée Masséna (inscrit) » ; « Site inscrit n° 3, Ensemble formé par la Place Garibaldi… ».
- Un détail éventuel (étendue, hauteur) sur la ligne suivante, en gris.
- La contrainte suit le dernier élément d'une suite d'éléments de même type (une seule fois pour deux périmètres de monuments voisins). Changement assumé de la fiche Patrimoine actuelle, qui la répétait.
- Sans élément : le texte `vide` de la carte. Puis la `mention` de la carte. Service en échec : « <nom> injoignable », seul, comme aujourd'hui.
- Textes nettoyés : espaces multiples réduits à un, « Null » vide.

### Textes des cartes Patrimoine

Ceux de la conception Patrimoine, avec le numéro. Le libellé « Abords d'un monument historique » devient « Abords du monument historique ». La carte Patrimoine se partage en trois classements : monuments (couches 0 et 21), sites (22), SPR (règles inchangées, dont le SPR retiré en présence d'un secteur d'AVAP).

| Carte | `vide` | `mention` |
| --- | --- | --- |
| Monuments historiques | Aucun monument historique | Indicatif, à confirmer auprès de l'UDAP 06 |
| Sites classés et inscrits | Aucun site classé ou inscrit | Indicatif, à confirmer auprès de l'UDAP 06 |
| Site patrimonial remarquable | Aucun site patrimonial remarquable | Indicatif, à confirmer auprès de l'UDAP 06 |

### Textes des cartes Servitudes

À valider par l'utilisateur. Mention commune : « Indicatif, à confirmer auprès du gestionnaire de la servitude », sauf PPR du Paillon.

| Couche | Libellé | Nom ; détail | Contrainte |
| --- | --- | --- | --- |
| 28 Aérienne | Ligne électrique aérienne (I4) | | Servitudes d'appui, de passage et d'élagage au profit de l'exploitant (RTE ou Enedis). Avant travaux : DT-DICT et distances de sécurité aux conducteurs. |
| 28 Souterraine | Ligne électrique souterraine (I4) | | même texte |
| 28 autre valeur | Ligne électrique (I4) | | même texte |
| 29 | Corridor de 50 m d'une ligne électrique (I4) | | même texte ; retiré quand une ligne est touchée |
| 30 | Protection radioélectrique contre les perturbations (PT1) | `LIBELLE` sans « PT1 » ; `ETEND_SER` | Interdiction de produire ou de propager des perturbations électromagnétiques gênant le centre ; en zone de garde, matériel électrique soumis à autorisation. |
| 31 | Protection radioélectrique contre les obstacles (PT2) | `LIBELLE` sans « PT2 » ; `ETEND_SER`, `HAUTEUR` | Hauteur des constructions et obstacles limitée dans la zone ; ouvrages métalliques et plans d'eau réglementés. |
| 26 | Canalisation de gaz (I3) | | Bande non aedificandi et non sylvandi le long de la canalisation ; consulter l'exploitant avant tout projet, DT-DICT avant travaux. |
| 27 | Zone tampon d'une canalisation de gaz (I3) | | Tout projet fait l'objet d'une demande de renseignements auprès de l'exploitant ; les zones d'effets (I1) peuvent interdire certains ERP et IGH. |
| 33, 34 | Servitude aéronautique de dégagement (T5) | | Hauteur des constructions, plantations et obstacles limitée par le plan de servitudes aéronautiques ; avis de l'aviation civile. |
| 32 | Servitude aéronautique de balisage (T4) | | Balisage des obstacles imposé par l'aviation civile. |
| 20 | Forêt relevant du régime forestier (A1) | `NOM` | Articles du code forestier fondant la servitude A1 abrogés en 2012, sauf à Mayotte ; se renseigner auprès de l'ONF. |
| 23 rapprochée | Périmètre de protection rapprochée d'un captage (AS1) | `NOM` | Travaux, activités, dépôts et constructions pouvant nuire à l'eau interdits ou réglementés par l'arrêté de DUP du captage. |
| 23 éloignée | Périmètre de protection éloignée d'un captage (AS1) | `NOM` | Travaux, activités, dépôts et constructions pouvant nuire à l'eau réglementés par l'arrêté de DUP du captage. |
| 23 autre valeur | Périmètre de protection d'un captage (AS1) | `NOM` | Prescriptions de l'arrêté de DUP du captage. |
| 25 | Cote de référence | `COTE_PPR` en mètres NGF, virgule décimale (« 19,32 m NGF »), une ligne par cote, croissantes, sans doublon ; valeur non numérique ignorée | Planchers à caler au-dessus de la cote de référence, interpolée entre les cotes voisines. |

| Carte | `vide` | `mention` |
| --- | --- | --- |
| Électricité et radioélectricité | Aucune servitude électrique ou radioélectrique | commune |
| Gaz | Aucune servitude de gaz | commune |
| Aérien | Aucune servitude aéronautique | commune |
| Bois et forêts | Aucune forêt relevant du régime forestier | commune |
| Captages d'eau | Aucun périmètre de captage | commune |
| PPR du Paillon | Aucune cote de référence à moins de 25 m | PPR approuvé le 17 novembre 1999, en révision : vérifier la version en vigueur |

Sources des contraintes : fiches SUP I4, I3, PT1, PT2, T4, T5, AS1 des services de l'État et du CNIG ; ordonnance n° 2012-92 du 26 janvier 2012 (recodification du code forestier) et nomenclature CNIG, où A1 ne vise plus que Mayotte ; décisions de l'Autorité environnementale du 24 février 2020 sur la révision des PPRi des Paillons.

## Laissé au constructeur

Découpage des modules au-delà de ce qui est nommé, noms internes, dessin exact de l'interrupteur dans les règles du cahier des charges, texte du nombre de cartes allumées.

## Critères de réussite

1. Carte Monuments historiques allumée : monuments et périmètres, sans ligne EDF, cercle radio ni autre servitude.
2. Carte Électricité et radioélectricité allumée : lignes, corridors, zones PT1 et PT2, rien d'autre.
3. PLUm allumé : plus de fond cadastral du service PLUm.
4. Toucher un point dans le périmètre du Musée Masséna donne « Abords du monument historique n° 64, Musée Masséna (inscrit) » et sa contrainte.
5. La vue Cartes liste onze cartes en trois groupes ; les interrupteurs, la mémoire et les messages fonctionnent comme les boutons actuels.
6. La fiche suit l'ordre du menu ; une carte en échec donne « <nom> injoignable » sans bloquer les autres rubriques.
7. Tests Node verts : description des cartes (identifiants uniques, groupe, ordre sur la carte complet, classement présent pour chaque carte lue), `ordonnerSousCouches`, chaque classement, la fiche (numéro, détail, contrainte regroupée), la lecture (un `identify` par carte, tolérance du PPR). Suites existantes vertes. (`ordonnerSousCouches` remplacée par `couchesDessinees`, voir Correction de la fuite.)

## Vérifications sur appareil

- La fuite a disparu sur le site publié (le test Node ne couvre que le SDK, pas la réponse du serveur à `layers=show:`).
- Les étiquettes « AC1 » et les numéros dessinés par le service restent visibles sur la carte Monuments ; sinon, en parler avant d'ajouter des étiquettes.
- La liste des cartes et la fiche tiennent sur iPhone en paysage.
