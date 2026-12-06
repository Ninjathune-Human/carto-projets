# carto-projets : guide détaillé

carto-projets verse des projets AutoCAD (ZIP eTransmit) sur une carte en Lambert 93 de la Métropole Nice Côte d'Azur. Le moteur est écrit en Rust compilé en WebAssembly et les pages sont statiques, publiées sur GitHub Pages.

Le dossier `corpus/` contient des fichiers de clients : il n'est jamais versionné.

## Campagne de mesure (T11)

Tout ce qui suit se lance depuis la racine du dépôt. Les ZIP, les DXF et les CSV bruts restent dans `corpus/`, qui n'est jamais versionné : seuls les rapports Markdown anonymisés (`P01`, `P01-1`…) peuvent être publiés.

### Disposition du corpus

- `corpus/zips/` : les ZIP eTransmit (15 à 20), un fichier `.zip` par projet.
- `corpus/ref/<nom du ZIP sans .zip>/<chemin du DWG dans le ZIP>.dxf` : la référence. Convertir chaque DWG avec ODA File Converter en DXF 2018 ASCII, en gardant l'arborescence du ZIP (option « récursif »). Exemple : le DWG `Plans/Façade.dwg` du ZIP `Villa.zip` devient `corpus/ref/Villa/Plans/Façade.dxf`. `reference.py` en déduit le ZIP et le chemin du DWG ; une autre disposition fait échouer la jointure des lecteurs.
- `corpus/resultats/` : tous les CSV de lecteurs et les rapports. `comparer.py` lit tous les `*.csv` de ce dossier qui ont une colonne `lecteur`.
- `data/limite_metropole.geojson` : contour de la Métropole en WGS84 (EPSG:4326), à déposer pour `emprises.py`.

### Commandes

1. Lecteur natif acadrust (écrit `acadrust.csv` et `emprises.csv` dans le dossier de sortie) :
   `cargo run --release -p carto-bench --bin bench -- mesurer corpus/zips corpus/resultats`
2. Lecteur libredwg-web (installer d'abord les dépendances : `npm ci --prefix essais/libredwg`) :
   `node essais/libredwg/mesurer.mjs corpus/zips corpus/resultats/libredwg.csv`
3. Référence ezdxf (installer d'abord les dépendances : `pip install -r tools/requirements.txt`) :
   `python3 tools/reference.py corpus/ref corpus/resultats/reference.csv`
4. Lecteur acadrust dans le navigateur : ouvrir la page `essais/banc/` du site publié (PC, puis iPad), y déposer les ZIP, cliquer sur « Copier en CSV » et enregistrer le contenu du presse-papiers dans `corpus/resultats/acadrust-wasm.csv`. Ce fichier doit rester dans `corpus/resultats/` : le comparateur l'anonymise, alors que le coller dans un rapport publierait les noms de fichiers des clients.
5. Comparaison des lecteurs à la référence (écrit aussi `corpus/resultats/correspondance.csv`, identifiants anonymes et noms réels, non versionné) :
   `python3 tools/comparer.py corpus/resultats corpus/resultats/lecteurs.md`
6. Emprises par rapport au contour de la Métropole (utilise le même `correspondance.csv`, donc les mêmes identifiants) :
   `python3 tools/emprises.py corpus/resultats/emprises.csv data/limite_metropole.geojson corpus/resultats/emprises.md`

Les trois lecteurs comptent les entités de l'espace objet seulement, hors `ATTRIB`, `SEQEND` et `VERTEX`. Les CSV bruts gardent les noms de types propres à chaque lecteur ; `comparer.py` les ramène aux types DXF d'ezdxf par une seule table (les objets personnalisés et proxys sont regroupés sous `PERSONNALISEE`). Les rapports `lecteurs.md` et `emprises.md` se copient ensuite dans `docs/phase0/`.

## L'application

La page d'accueil du site est l'application « Projets sur carte » (dossier `app/`). Elle s'ouvre sur la carte en Lambert 93, cadrée sur la Métropole.

- Navigation : le centre de la vue reste dans le rectangle qui englobe la Métropole (le voile montre ce qui en sort) ; au dézoom maximal, la Métropole entière tient dans la vue.
- Fonds de carte : Aérien (IGN, BD ORTHO 20 cm, attribution IGN) par défaut, et Plan (Métropole Nice Côte d'Azur, attribution Métropole). Le choix est mémorisé dans le navigateur.
- Vues : sous le sélecteur de fond, le contrôle Projets | Cartes choisit le contenu du panneau. Projets, au démarrage (choix non mémorisé) : import et liste des projets. Cartes : liste des cartes thématiques ; « Cartes » porte le nombre de cartes allumées. Messages, choix du dessin maître et bandeau restent visibles dans les deux vues ; un fichier glissé sur la page ramène la vue Projets.
- Cartes thématiques : vingt-trois cartes en cinq groupes repliables, une ligne et un interrupteur par carte ; le titre d'un groupe porte le nombre de ses cartes allumées, et les groupes ouverts sont mémorisés dans le navigateur (tous repliés au premier lancement). Urbanisme : PLUm (service `PLU/PLUm` de la Métropole Nice Côte d'Azur, affiché en entier) et Cadastre (DGFIP, service `Cadastre/Cadastre`). Patrimoine : Monuments historiques (avec leurs abords) et Sites classés et inscrits, du Géoportail de l'urbanisme (flux WFS de la Géoplateforme, `data.geopf.fr`) pour toute la Métropole, et Site patrimonial remarquable (service `PLU/AVAP_SPR`). Servitudes : Électricité vient du Géoportail de l'urbanisme pour toute la Métropole ; Radioélectricité, Gaz, Aérien et Captages d'eau viennent du service `Servitudes/PLU_Servitudes` de la Métropole et s'arrêtent à Nice, ce que disent la liste et la fiche. Risques et bruit, pour toute la Métropole : PPR inondation (zonages et vallons), PPR mouvements de terrain, PPR incendies de forêt, PPR technologique et Submersion marine (porter-à-connaissance de l'État) viennent du service `PPR` de la Métropole (zonages réglementaires de la DDTM), dessinés par le serveur avec leurs zones rouges et bleues, leurs trames et le code de chaque zone dès le 1:15 000 ; Argiles (retrait-gonflement), Cavités souterraines, Mouvements de terrain recensés et Sismicité viennent de Géorisques (BRGM, `georisques.gouv.fr/services`), dessinées par l'appli à toutes les échelles : argiles et sismicité en images du WMS (styles du serveur) demandées aux échelles que le serveur dessine puis redessinées à la taille de la vue, donc floues à partir du 1:6 800 environ pour les argiles (le serveur ne les dessine pas plus près que le 1:5 000, et l'appli garde une marge) ; cavités (cercles violets) et mouvements de terrain (losanges bruns) en points lus par pages sur le WFS ; Bruit de l'aéroport (PEB) est la sous-couche 3 du PLUm (plan d'exposition au bruit de l'aéroport Nice Côte d'Azur), dessinée par le navigateur, zone A en rouge, B en orange, C en jaune, D en jaune pâle. Milieux naturels, dessinés par le navigateur : Natura 2000 (sites de la directive Habitats en aplat vert, de la directive Oiseaux en hachures bleues) et ZNIEFF (type 1 en aplat olive, type 2 en contour pointillé) viennent de l'inventaire national du patrimoine naturel (PatriNat, flux WFS de la Géoplateforme, comme le Géoportail de l'urbanisme), avec un lien « Fiche INPN » dans la fiche ; Continuité écologique vient du service `Environnement/Continuite_Ecologique` de la Métropole (réservoirs de biodiversité, zone cœur et zone élargie, en aplats verts ; corridors en points verts à conserver ou orange à restaurer, lus au toucher jusqu'à 50 m environ du point, « à proximité » dans la fiche). Chaque carte ne dessine que ses propres éléments : les cartes du Géoportail sont des couches GeoJSON lues en WGS84 et reprojetées en Lambert 93, celles du service Servitudes (qui ignore le filtre de couches) sont dessinées par le navigateur, une couche d'entités par sous-couche, celles du service PPR (qui respecte le filtre) par le serveur, limitées à leurs sous-couches ; le PEB, servi en cache par le PLUm, est dessiné par le navigateur. Sur la carte, le nom des monuments (dès le 1:5 000) et des sites (dès le 1:25 000), plus de numéros. Styles réglés par l'appli (`app/styles.js`) : traits du cadastre (commune, sections, parcelles, subdivisions) redessinés deux fois plus épais par-dessus l'image du service ; sites classés et inscrits en trame violette montante (contour plein pour les classés, en tirets pour les inscrits), lisible sur la trame orange descendante du site patrimonial remarquable ; lignes électriques et contours des zones PT1 et PT2 d'épaisseur réglée selon l'échelle, libellés des zones PT1 et PT2 sous le 1:60 000. Opacité 0,8, sauf Cadastre. Les cartes se posent sous les projets, dans un ordre fixe : surfaces d'abord, traits ensuite, PLUm au-dessus. Les cartes allumées sont mémorisées dans le navigateur, une carte n'étant mémorisée qu'une fois affichée. Une carte qui ne répond pas sous 15 s est retirée, son interrupteur revient à éteint et le message « Calque <nom> injoignable. » l'indique.
- Lecture d'un point : toucher la carte avec au moins un calque allumé pose un repère et ouvre la fiche « Au point touché » dans une fenêtre posée sur la carte, en haut à droite (volet en bas sur iPhone et dans une fenêtre de moins de 740 px, le panneau se limitant alors à la moitié haute), sans bloquer la carte : zone du PLUm avec lien « Règlement », prescriptions, parcelle cadastrale (section, numéro, contenance). Seuls les calques allumés sont lus ; un nouveau toucher remplace la lecture en cours ; un service injoignable le dit sans bloquer les autres. Allumer un calque relit le dernier point, en éteindre un retire sa partie, la croix ou Échap ferment la fiche.
- Fiche du point touché : une rubrique par carte allumée, dans l'ordre de la liste. PLUm et Cadastre comme décrit ci-dessus ; pour les autres cartes, une ligne par élément trouvé, avec son statut et son nom (« Monument historique classé, Cathédrale Sainte-Réparate »), un détail éventuel en gris, la contrainte qui en découle, puis la mention de la carte (« Indicatif, à confirmer auprès de l'UDAP 06 » pour le patrimoine, « Indicatif, à confirmer auprès du gestionnaire de la servitude » pour les servitudes). Sans élément, le texte propre à la carte (« Aucun monument historique ») ; pour une carte limitée à Nice, hors de Nice, ce texte est suivi de « Donnée disponible à Nice seulement. » ; service en échec : « <nom> injoignable ». Pour les PPR inondation et mouvements de terrain : « Zone rouge du PPR inondation, R1 », « Zone bleue… », ou « Zone du PPR… » pour les autres codes, et « Vallon du PPR inondation » sur un vallon ; même principe pour les PPR incendies de forêt (« Zone bleue du PPR incendies de forêt, B1a ») et technologique (« Zone rouge du PPR technologique, r », avec le nom de la zone en détail). Pour la submersion marine : « Zone exposée à la submersion marine, plage », niveau marin actuel et en 2100, et la règle de l'article R. 111-2 du code de l'urbanisme. Les cartes de Géorisques sont lues par l'API v1 de Géorisques au point touché, converti en WGS84 : exposition faible, moyenne ou forte aux argiles (« Exposition a priori nulle… » hors zone exposée), zone de sismicité 1 à 5, cavités et mouvements de terrain recensés à moins de 500 m (nom et type, lieu et date), avec la mention « Indicatif, d'après Géorisques (BRGM) ». Le PEB donne la zone et son niveau de bruit (« Zone B du plan d'exposition au bruit », « Lden 65-70 dB ») et la mention « PEB approuvé le 25 octobre 2019 (date de la donnée), à confirmer auprès de la DGAC ». Pour Natura 2000 et les ZNIEFF, un lien « Fiche INPN » vers la fiche officielle du site. Conception : `docs/superpowers/specs/2026-12-03-servitudes-gpu-design.md`, `docs/superpowers/specs/2026-12-04-ppr-metropole-design.md`, `docs/superpowers/specs/2026-12-04-risques-bruit-design.md` et `docs/superpowers/specs/2026-12-06-milieux-naturels-design.md`.
- Sources des contraintes : code du patrimoine L. 621-9 (classé), L. 621-27 (inscrit), L. 632-1 à L. 632-3 et fiche pratique « Travaux en abords et dans les SPR » du ministère de la Culture ; code de l'environnement L. 341-1 (site inscrit) et L. 341-10 (site classé) ; code de l'urbanisme R. 425-18 (démolition en site inscrit) ; servitudes : fiches SUP I4, I3, PT1, PT2, T4, T5 et AS1 des services de l'État et du CNIG ; risques et bruit : code de l'urbanisme L. 112-10 et L. 112-12 (PEB), loi ELAN (article 68, argiles), arrêté du 22 octobre 2010 (règles parasismiques) ; milieux naturels : code de l'environnement L. 414-4 et R. 414-19 (évaluation des incidences Natura 2000, y compris hors site pour les projets listés). Détail dans `docs/superpowers/specs/2026-12-03-patrimoine-design.md`, `docs/superpowers/specs/2026-12-03-cartes-thematiques-design.md`, `docs/superpowers/specs/2026-12-04-risques-bruit-design.md` et `docs/superpowers/specs/2026-12-06-milieux-naturels-design.md`.
- Import : bouton « Importer un projet », ou dépôt d'un ZIP eTransmit sur le bouton. Un fichier déposé à côté du bouton affiche un message.
- La liste des projets est conservée dans le navigateur (IndexedDB). « Supprimer » et le remplacement d'un projet proposent « Annuler » pendant quelques secondes.
- Limite de Safari : les données du site sont effacées après 7 jours sans visite, sauf si le site est ajouté à l'écran d'accueil.
- Aucune clé d'API : la clé Esri n'est plus utilisée. Le secret `CLE_ESRI` peut être supprimé des réglages du dépôt.
- Tests : `node --test 'app/test/*.test.mjs'`.

## Phase 1a : import de projets et visionneuse

### Ce que fait l'import

L'import prend un ZIP eTransmit, retient le dessin maître, lit ses xréfs et produit une scène vectorielle : traits et surfaces colorés, rangés par calque dans l'ordre d'affichage du dessin. Les calques éteints, gelés, non imprimables ou nommés `Defpoints` sont masqués. La tolérance de corde est de 1 mm réel.

Le moteur ne lit que les types suivants : LINE, LWPOLYLINE, POLYLINE 2D et 3D, ARC, CIRCLE, ELLIPSE, SPLINE, HATCH et MPOLYGON pleins (un dégradé devient une couleur pleine), SOLID, TRACE, INSERT (MINSERT, imbrication, miroir) et xréfs.

### Systèmes reconnus

Le système de coordonnées du plan est reconnu par l'emprise de ses entités, comparée à celle de la Métropole : Lambert 93, CC43, CC44, Lambert II étendu, Lambert III Sud et Lambert III carto. Un plan sans système reconnu est refusé avec le message « Plan non géoréférencé : aucun système reconnu (Lambert 93, CC43, CC44, Lambert II étendu, Lambert III Sud ou carto). ».

Ce qui déborde de la Métropole n'est jamais une erreur : tout est importé et reste visible sous le voile.

### Visionneuse

- `essais/visionneuse/` : page qui affiche un plan sans fond de carte. Déposer le ZIP, choisir le dessin maître si plusieurs sont possibles, puis parcourir le plan.
Le code partagé par la visionneuse et l'application est dans `essais/commun/`. L'ancienne page `essais/carte/` redirige vers l'application.

### Outils en ligne de commande

- Scène SCN1 d'un ZIP : `cargo run --release -p carto-bench --bin bench -- scene <zip> <sortie.scn> [l93|mercator] [maitre]` (repère `l93` par défaut ; `maitre` désigne le dessin à ouvrir quand plusieurs sont possibles)
- Aperçu PNG d'une scène : `python3 tools/apercu_scene.py <scene.scn> <apercu.png>`

L'aperçu demande Pillow et numpy : `pip install -r tools/requirements.txt`.

### Limites de la phase 1a

Les textes, les cotes (DIMENSION), les lignes de repère (MULTILEADER), les hachures à motif, les types de ligne et les WIPEOUT ne sont pas dessinés. Ils sont comptés comme ignorés, par nom de type, dans le rapport d'import. Ils sont prévus pour la phase 1b.

### Attribution

La conversion de Lambert II étendu et de Lambert III utilise la grille de changement de repère NTF vers RGF93 `fr_ign_ntf_r93.tif`, produite par l'IGN, publiée sous Licence Ouverte Etalab 2.0 et distribuée via OSGeo/PROJ-data. Elle est versionnée dans `crates/georef/data/`.
