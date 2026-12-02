# Calques PLUm et cadastre, lecture d'un point

Conception du 3 décembre 2026. Elle prolonge « Carte en Lambert 93 et interface épurée » (`2026-12-02-carte-lambert93-interface-design.md`), dont elle garde toutes les règles.

## Intention

L'utilisateur verse ses projets AutoCAD sur la carte de la Métropole pour les voir à leur place. Il veut maintenant les confronter au PLUm (plan local d'urbanisme métropolitain) et au cadastre :
- voir le zonage et les prescriptions du PLUm, et les parcelles, sous ses projets ;
- toucher un point pour savoir dans quelle zone il est, quelles prescriptions s'y appliquent et sur quelle parcelle.

La carte est en Lambert 93 depuis le 2 décembre justement pour afficher les données de la Métropole sans reprojection.

## Objectifs

1. Deux calques, « PLUm » et « Cadastre », que l'on allume et éteint chacun d'un toucher, dans le panneau.
2. Les calques s'affichent au-dessus du fond et sous les projets.
3. Quand au moins un calque est allumé, toucher un point de la carte :
   - pose un repère sur ce point ;
   - remplit une fiche dans le panneau : zone du PLUm, prescriptions qui s'appliquent au point, parcelle.
4. La fiche ne parle que des calques allumés.

## Non-objectifs (plus tard)

- Annexes et servitudes du PLU, réseaux, PPRI de la DDTM, Enedis : autres services du `catalogue.json`.
- Choix des sous-couches du PLUm (n'afficher que le zonage, que les espaces boisés…).
- Légende du PLUm.
- Réglage de la transparence par l'utilisateur.
- Lecture d'un point quand les deux calques sont éteints, ou lecture des projets eux-mêmes.
- Nom de la commune dans la fiche.

## Anti-objectifs

- Une bulle ou une fenêtre posée sur la carte : la fiche est dans le panneau (choix de l'utilisateur).
- Le cadastre affiché deux fois (le service PLUm contient son propre fond cadastral).
- Une commande qui change de place quand la fiche apparaît, disparaît ou s'allonge.
- Une clé d'API ou un service payant.

## Contraintes

- Mêmes règles que la conception du 2 décembre : SDK ArcGIS 5.2 par CDN, sans clé ; Lambert 93 ; cahier des charges design puis `apple-hig-design` ; aucun fichier client versionné ; textes en français, sans tiret cadratin ni emoji.
- Services publics de la Métropole, en Lambert 93 (wkid 102110, dernier wkid 2154), capacités « Map,Query,Data » :
  - PLUm : `https://cartes.nicecotedazur.org/heberge2/rest/services/PLU/PLUm/MapServer` ;
  - Cadastre : `https://cartes.nicecotedazur.org/heberge2/rest/services/Cadastre/Cadastre/MapServer`.
- Les deux services ont un cache tuilé dont les niveaux (1:1 024 000 divisé par 2 à chaque niveau, origine -35 597 500 ; 48 953 100) ne sont pas ceux de la vue. Ils sont donc demandés en image à la volée (`export`), comme le fond Plan.
- Vérifié le 3 décembre 2026 : `export` du PLUm répond avec `layers=hide:84` (sans le groupe « FOND DE PLAN ») ; `identify` du PLUm répond ; `export` du Cadastre répond ; `query` de sa couche 8 rend la parcelle d'un point (exemple au centre de Nice : `SECT_CAD` « `   LA` », `PARCELLE` 51, `SURFACE` 745, surface géométrique 852 m²).
- Non vérifié : l'accès depuis un navigateur (en-têtes CORS) à `heberge2`. Le fond Plan vient du même hôte (`heberge`). Décision du concepteur : pas de proxy ; si l'hôte refuse, chaque calque s'éteint avec son message (voir Calques) et la lecture affiche « <nom> injoignable ». À confirmer sur appareil.

## Approches

1. **Retenue : calques image et lecture par les services.** Chaque calque est une image demandée au service à chaque déplacement (`MapImageLayer`). Au toucher, l'appli interroge les services sur le point (`identify` pour le PLUm, `query` pour la parcelle) et remplit la fiche du panneau.
2. Écartée : la bulle standard du SDK (popup). Elle s'affiche sur la carte, ce que l'utilisateur a écarté, et son style ne suit pas le cahier des charges design.
3. Écartée : les couches chargées en objets dans le navigateur (`FeatureLayer`). Le PLUm compte plus de 80 couches réglementaires : lent, surtout sur iPhone, pour le même résultat.

## Décisions

### Données des services

PLUm, 97 couches :
- 0 à 83 : zonage et prescriptions. La couche 25 « Zonage réglementaire » est dessinée en contours noirs sans remplissage, code de zone en étiquette sous le 1:15 000 ; champs `LIBELLE` (code, 12 caractères), `LIBELONG` (libellé), `TYPEZONE`, `NOMFIC`, `URLFIC` (adresse du document), `DATVALID`.
- 84 « FOND DE PLAN » (groupe, 85 à 93) : cadastre. Exclu de l'affichage et de la lecture.
- 94 « PPR » (groupe) : 95 « Risques majeurs (rouges) », 96 « Risques modérés (bleus) ». Gardé.
- Beaucoup de prescriptions ne sont dessinées qu'en dessous du 1:30 000 (échelles fixées par le service).

Cadastre :
- couche 8 « Parcelles (Contours) », dessinée sous le 1:15 000, numéro en étiquette sous le 1:3 000 ; champs utiles : `SECT_CAD` (section, précédée d'espaces à retirer), `PARCELLE` (numéro, entier), `SURFACE` (contenance cadastrale en m², entier, distincte de la surface géométrique), `IDENT`, `CODCOMM` ;
- crédit du service : « Métropole Nice Côte d'Azur, DGFIP 2026 ».

### Calques

| Calque | Service | Affichage | Crédit |
| --- | --- | --- | --- |
| Cadastre | Cadastre | toutes les couches du service ; opacité 1 | celui du service (`copyrightText`) |
| PLUm | PLUm | tout sauf le groupe 84 ; opacité 0,8 | Métropole Nice Côte d'Azur |

- Ordre sur la carte, de bas en haut : fond, Cadastre, PLUm, projets, repère, voile, contour. Décision du concepteur : le cadastre sous le PLUm, comme dans le service PLUm lui-même (son fond cadastral est sous les prescriptions) ; le bâti du cadastre ne masque ainsi aucune prescription.
- Au premier lancement, les deux calques sont éteints. L'état de chacun est mémorisé sur l'appareil (localStorage, clé `carto-projets.calques`, liste des identifiants allumés), comme le fond.
- Un calque qui ne se charge pas en 15 s (même délai que les fonds) s'éteint et affiche, dans la zone de message, « Calque <nom> injoignable. » Le prochain allumage réessaie.
- Un calque allumé hors de ses échelles d'affichage n'affiche rien, sans message (cadastre au-delà du 1:15 000).

### Panneau

```
Projets sur carte                      v
[ Aérien | Plan ]
[ PLUm ] [ Cadastre ]
[ Importer un projet ]
messages
liste des projets
fiche du point touché
bandeau Annuler
```

- Décision du concepteur : les deux calques sont sur la ligne qui suit le sélecteur de fond, en haut du panneau, avec les autres réglages de la carte. Ils gardent ainsi leur place quelle que soit la longueur de la liste. La fiche est placée en bas, après la liste. Son apparition ne déplace aucune commande.
- Chaque calque est un bouton bascule (`<button type="button" aria-pressed>`), pilule de même hauteur et même contour que le sélecteur de fond, rempli (`--accent`, texte `--on-accent`) quand il est allumé. Les deux se partagent la largeur. Règles du chapitre 2 du cahier des charges (états, focus, survol sous `hover: hover`, zone de 44 px).
- La liste et la fiche se partagent la hauteur restante ; chacune défile si elle déborde.

### Lecture d'un point

- Déclenchée par le toucher (ou le clic) sur la carte, événement `click` de la vue, qui ne part pas d'un glissement. Sans calque allumé, rien ne se passe.
- Un repère (point plein `--encre`, liseré `--fond`, environ 12 px) se pose sur le point touché.
- Requêtes, en parallèle, pour les calques allumés seulement :
  - PLUm : `identify`, couches 0 à 83 et 95, 96 (jamais le groupe 84), `tolerance` 3 px, `returnGeometry=false`. Le service ne rend que les couches dessinées à l'échelle de la requête ; pour avoir toutes les prescriptions quel que soit le zoom, `mapExtent` et `imageDisplay` décrivent une image fictive au 1:1 000 environ centrée sur le point (décision du concepteur), et non la vue ;
  - Cadastre : `query` de la couche 8, point dans la parcelle, champs `SECT_CAD`, `PARCELLE`, `SURFACE`, `IDENT`, `returnGeometry=false`, à toutes les échelles.
- Un nouveau toucher abandonne les requêtes en cours (AbortController), double toucher compris. Délai de 15 s par service.
- Un point hors de la Métropole ou en mer est lu comme les autres ; les services n'y rendent rien.
- Pendant la lecture, la fiche affiche « Lecture… ».

### Fiche

```
Au point touché                        x
Zone UBa   Zone urbaine ...   Règlement
Prescriptions
  Espaces Boisés Classés
  Marge de recul en bordure de voie
Parcelle  section KX n° 123   512 m²
```

- Titre « Au point touché » et un bouton discret icône seule « Fermer la fiche » (croix). Fermer retire la fiche et le repère.
- Zone : `LIBELLE` puis `LIBELONG`. Si `URLFIC` est une adresse http(s), un lien « Règlement » qui s'ouvre dans un nouvel onglet. Plusieurs zones (point sur une limite) : une ligne par zone. Aucune : « Aucune zone ».
- Prescriptions : nom de chaque couche touchée autre que la 25, sans doublon, dans l'ordre du service. Aucune : « Aucune prescription ».
- Parcelle : « section <SECT_CAD sans espaces> n° <PARCELLE> » et la contenance « <SURFACE> m² » (chiffres tabulaires, séparateur de milliers français). Aucune : « Aucune parcelle ».
- Hors du calque éteint : la partie correspondante n'apparaît pas.
- Échec d'un service : sa partie affiche « PLUm injoignable » ou « Cadastre injoignable » ; l'autre partie s'affiche normalement.
- Éteindre les deux calques retire la fiche et le repère. Éteindre un seul calque retire sa partie de la fiche.
- Panneau replié : la fiche se remplit quand même ; elle est lue en dépliant le panneau (choix de l'utilisateur, pas de dépliage automatique).

### Code

- Modules purs, testés en Node : descriptions des calques et mémoire de leur état ; construction des requêtes et lecture des réponses (`identify`, `query`) en un modèle de fiche `{ zones, prescriptions, parcelle }` ; texte de la fiche.
- Les réponses de test suivent le format JSON documenté des services ArcGIS (`identify` : `results[]` avec `layerId`, `layerName`, `attributes` ; `query` : `features[]` avec `attributes`), avec les noms de champs ci-dessus.
- `app/carte.js` expose de quoi ajouter les calques sous les projets et poser le repère ; `app/app.js` relie panneau, calques et lecture.

## Laissé au constructeur

- Découpage exact des modules et noms des fonctions.
- Icône de la croix et forme exacte du repère, dans l'esprit des icônes existantes.
- Mécanisme d'ordre des couches (insertion sous les projets).
- Création unique des calques puis bascule de leur visibilité, ou ajout et retrait, pourvu que la règle « le prochain allumage réessaie » tienne.

## Livraison

- Branche `plum-cadastre` depuis `main`, demande de fusion, tests verts sur GitHub, fusion sur accord de l'utilisateur, publication par le workflow existant (tag `deploye` inchangé).
- Aucun changement du workflow de publication.

## Critères de réussite

1. Les deux calques s'allument et s'éteignent, et leur état revient à la réouverture.
2. Le PLUm s'affiche sans son fond cadastral ; avec le calque Cadastre, les parcelles ne sont dessinées qu'une fois, sous les prescriptions.
3. Ordre visible : un projet importé reste au-dessus du PLUm et du cadastre, même si un calque est allumé après l'import.
4. Zoomé loin, toucher un point donne les mêmes prescriptions que zoomé près.
5. Toucher un point avec les deux calques allumés donne la zone, les prescriptions et la parcelle du point ; le lien « Règlement » ouvre le document.
6. Toucher un point avec un seul calque allumé ne donne que sa partie.
7. Glisser la carte ne déclenche pas de lecture.
8. Un service injoignable donne son message sans bloquer l'autre partie ni la carte.
9. Aucune commande du panneau ne change de place quand la fiche apparaît ou disparaît.
10. Tests Node des modules purs, verts ; suites existantes vertes.
11. Sur appareil (PC, iPad, iPhone) : calques et lecture fonctionnent depuis le site publié (CORS de `heberge2`).
