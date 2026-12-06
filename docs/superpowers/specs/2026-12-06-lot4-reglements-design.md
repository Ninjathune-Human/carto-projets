# Note d'enjeux, lot 4 : règlements des PPR

Suite du lot 3 de la note d'enjeux (`2026-12-06-note-enjeux-design.md`, section « Lot 4 »). Ce document
fixe le lot 4 entier et détaille le lot 4a ; 4b et 4c auront chacun leur plan.

## Intention

La note dit aujourd'hui, pour toute zone de PPR : « Règlement du plan selon la zone (rouge, bleue) ;
zonage détaillé dans le document du PPR. » Elle oblige l'architecte à rouvrir chaque règlement. Le lot 4
met dans la note ce qu'il y chercherait : le sens de la zone, le document (nom, date, lien) et un tableau
des principales dispositions, sur le modèle de la note de référence de l'architecte (tableau « principales
dispositions réglementaires de la zone B6 du PPRi de la basse vallée du Var »).

## Objectifs

1. Pour chaque PPR touché par l'emprise et couvert par le lot : nom du document, date d'approbation, lien
   vers le règlement, sens de chaque zone touchée.
2. Un tableau des principales dispositions par PPR : une ligne par sujet, une colonne « Dispositions
   générales », une colonne « Dispositions particulières » par zone touchée ; chaque cellule cite son
   article.
3. En n.2, les obligations actionnables des zones touchées, tirées des mêmes règles.

## Non-objectifs et anti-objectifs

- Non-objectifs : les études propres au projet (cote du SCHAE, études hydrauliques) ; la saisie ou la
  retouche des textes dans l'appli (les retouches se font dans Word) ; la fiche de la carte (le toucher
  d'une zone dans l'appli) ; la submersion marine ; les servitudes et milieux naturels (plus tard).
- Anti-objectifs : une règle présentée sans son article, ou comme opposable (le règlement fait seul foi) ;
  une zone d'un document attribuée au règlement d'un autre (par exemple le porter-à-connaissance des
  digues du Var lu comme une zone bleue du PPRi) ; une zone non couverte qui disparaît de la note.

## Périmètre

Communes principales de l'architecte : Nice et Cagnes-sur-Mer. Documents et codes de zone relevés le
6 décembre 2026 dans le service PPR de la Métropole (`ID_GASPAR` → `LIBELLEZONE`) :

| Lot | Document | `ID_GASPAR` | Codes de zone |
|---|---|---|---|
| 4a | PPR inondation de la basse vallée du Var (Nice et communes du Var) | `BVV_IN_2013` | R0, R1, R2, R3, B1, B2, B3, B4, B5, B6, B5GA, B6GA, IGA, NR |
| 4a | PPR inondation des Paillons (Nice) | `NI_IN_1986` | R, B |
| 4a | PAC des débordements du Var au droit des digues de CAP 3000 et du Grand Arénas | `NI_IN_2023` | B |
| 4a | PPR inondation de Cagnes-sur-Mer | `CM_IN_2001` | R, B |
| 4b | PPR incendies de forêt de Nice | `NI_IF_2019` | R, B1, B1a, B2, ZNCR |
| 4b | PPR incendies de forêt de Cagnes-sur-Mer | `CM_IF_2003` | R, R0, B1, B1a, B2, NR |
| 4b | PPR mouvements de terrain de Nice | `NI_MT_2020` | R, R*, RR*, C, Eb, G, Ra et combinaisons (EbG, EbRa, EbpEGRa…) |
| 4b | PPR cavités de Cimiez (Nice), sous-couche 5 non lue aujourd'hui | `NI_MT_2005` | R*, B1, B2 |
| 4c | PPR séisme de Nice, sous-couche 10 non lue aujourd'hui | `NI_SISM_2019` | B0 à B4 |

Le PPR de la basse vallée du Var couvre aussi Saint-Laurent-du-Var, Carros et les autres communes du
Var : ses fiches y servent sans travail de plus. Hors de ces documents, la note garde le texte actuel.

## Lot 4a : tableaux et inondation

### Données

- Les règles sont écrites dans le code (approche retenue), dans un module par risque :
  `app/reglements-inondation.js` pour 4a. Un module `app/reglements.js` les réunit et rend la fiche d'un
  document par `ID_GASPAR`.
- Fiche d'un document :
  - `id` (`ID_GASPAR`), `nom` (intitulé officiel), `approbation` (texte des dates : approbation et
    dernières modification ou révision, d'après les arrêtés), `lien` (adresse du règlement en vigueur sur
    le site de la préfecture ou sur Géorisques), `risque` (`inondation`) ;
  - `sujets` : lignes du tableau, dans l'ordre ;
  - `familles` : dispositions générales par famille de zones (par exemple `B` : « zones B1 à B6 »), un
    texte par sujet ;
  - `zones` : par code de zone (`LIBELLEZONE`), `famille`, `sens` (une phrase : aléa et principe), un texte
    de dispositions particulières par sujet, `obligations` (liste).
- Sujets de l'inondation, d'après la note de référence : nouveaux projets interdits ; emprise au sol ;
  cote d'implantation ; parkings souterrains ; voiries de desserte et accès ; mobilier urbain ;
  établissements recevant du public ; espaces verts. Un document peut en ajouter (remblais, clôtures) si
  son règlement en traite à part.
- Chaque texte de cellule et chaque obligation se termine par sa référence entre parenthèses, de la forme
  « (art. 2.3) » ou « (titre II, chap. 3) », telle que le règlement la numérote.
- Les textes sont rédigés par Claude à partir des règlements en vigueur, lus dans le navigateur de
  l'utilisateur quand le site de la préfecture refuse les outils de lecture ; la rédaction de chaque
  fiche est une tâche du plan, avec les adresses et dates relevées à ce moment. Résumés fidèles, en
  français, sans tiret cadratin, au présent pour les constats ; obligations en phrases complètes au futur
  prescriptif (« Le premier plancher sera calé… »). L'architecte valide le contenu en lisant la note
  produite, avant la fusion.
- Familles : celles du règlement lui-même (un règlement qui donne des dispositions communes aux zones
  bleues fait une famille « zones B1 à B6 »). Une zone sans disposition (zone non réglementée, par exemple
  NR) a une fiche avec son sens seulement : ni tableau ni obligation. (Choix de ma part.)
- Le porter-à-connaissance des digues du Var a une fiche du même modèle : `nom` dit
  « Porter-à-connaissance de l'État… », `lien` pointe vers son cahier de recommandations, les références
  suivent la numérotation de ce cahier, et la phrase de réserve devient « Seul le document de l'État fait
  foi. » (Choix de ma part.)

### Lecture

- La zone d'un PPR garde l'identifiant de son document : la lecture des sous-couches 3 (et 2) ajoute
  `ppr` (attribut d'alias « Id Gaspar », champ `ID_GASPAR`, vérifié le 6 décembre 2026) à chaque élément ;
  le code de zone est « Nom de la Zone » (`LIBELLEZONE`), déjà lu comme `nom`. La clé de dédoublonnage de
  `rangerElements` inclut `ppr`, pour que deux zones de même nom issues de deux documents restent
  distinctes. Un élément sans `ppr`, ou d'un document sans fiche, garde le texte actuel. Les vallons
  (sous-couche 2) n'ont pas de fiche : Nice et Cagnes-sur-Mer n'en ont pas.
- La fiche de la carte dans l'appli (`fiche.js`) ne change pas : l'élément gagne un champ, rien d'autre.
- La zone du PAC des digues du Var (`NI_IN_2023`, présente dans la sous-couche 3) est nommée comme un
  porter-à-connaissance, jamais comme une zone du PPRi.

### Note

Dans la section de l'enjeu (n.1), pour la carte PPR inondation, par document touché qui a une fiche,
dans l'ordre d'apparition de ses zones (une carte peut donner plusieurs documents) :

1. Paragraphe : nom du document, dates, « Règlement : <lien>. Le règlement fait seul foi. »
2. Puces : « Zone B6 : <sens> » pour chaque zone touchée.
3. Titre du tableau, en style Légende, au-dessus : « Principales dispositions réglementaires de la zone
   B6 du <nom court> » (« des zones B5 et B6 » si plusieurs).
4. Tableau : colonne « Sujet », colonne « Dispositions générales (<libellé de la famille>) », puis une
   colonne « Dispositions particulières (zone <code>) » par zone touchée. Au plus deux colonnes
   particulières par tableau ; au-delà, un tableau de plus. Un tableau par famille si des zones de deux
   familles sont touchées (rouge et bleue). Une ligne vide dans toutes ses colonnes est retirée.
5. En n.2, les obligations des zones touchées, sans doublon, avant les dispositions des autres cartes.

Une zone sans fiche (document non couvert, ou code inconnu de la fiche) garde le texte actuel, sans
tableau. La vue de la carte et sa légende ne changent pas.

### Mise en forme du tableau

- Bloc de plan `{ type: "tableau", titre, entetes, lignes }` (lignes : tableaux de textes), dessiné par
  `composerDocx` (dans le lot 4a) en tableau Word : largeur de la page, colonne « Sujet » plus étroite (environ 20 %),
  les autres égales ; ligne d'en-tête en gras, fond gris clair, répétée en haut de page ; filets fins gris.
- Texte des cellules à 10 pt (choix de ma part, pour la lisibilité de quatre colonnes en A4 portrait) ;
  polices du thème, comme le reste de la note.

### Vérification

- Tests Node : chaque code de zone du tableau de périmètre (lot 4a) a sa fiche ; chaque cellule et chaque
  obligation porte une référence ; une zone inconnue retombe sur le texte actuel ; le plan de la note
  pour une emprise en B6 (et pour B5 + B6, R + B) donne les blocs attendus ; la zone `NI_IN_2023` n'est
  jamais nommée zone du PPRi.
- Navigateur : notes produites sur le Grand Arénas (B6 et PAC) et sur un site de Cagnes-sur-Mer ;
  ouverture du .docx dans LibreOffice (rendu des tableaux) ; ouverture dans Word sur iPad par
  l'utilisateur.

## Lots 4b et 4c

- 4b : incendies de forêt (Nice, Cagnes-sur-Mer), mouvements de terrain de Nice (les codes combinés se
  lisent lettre à lettre : une fiche par phénomène, les dispositions d'une zone combinée réunissent
  celles de ses phénomènes), cavités de Cimiez (nouvelle lecture de la sous-couche 5). Sujets propres :
  incendie (interdictions, accès et voirie, défense en eau, débroussaillement, matériaux, établissements
  recevant du public) ; mouvements de terrain (interdictions, étude géotechnique, terrassements, eaux
  pluviales).
- 4c : séisme de Nice (nouvelle lecture de la sous-couche 10, zones B0 à B4), sujets : règles de
  construction par zone ; la carte Sismicité garde la zone réglementaire nationale.

## Laissé au réalisateur

Découpage des modules au-delà de ce qui est fixé, forme exacte des textes de sens, ordre des sujets
propres à un document, découpage en tâches.
