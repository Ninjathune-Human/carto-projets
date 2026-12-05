# Bruit de l'aéroport et cartes du BRGM

Conception du 4 décembre 2026. Elle suit `2026-12-03-cartes-thematiques-design.md`, `2026-12-03-servitudes-gpu-design.md` et `2026-12-04-ppr-metropole-design.md`, dont elle garde les règles.

## Intention

« Intègre le plan d'exposition au bruit de l'aéroport, les cartes du BRGM, argiles gonflantes... » Choix de l'utilisateur : PEB de l'aéroport Nice Côte d'Azur ; argiles, cavités souterraines, mouvements de terrain recensés, zonage sismique. Comme les autres cartes : dessinées sur toute la Métropole, lues au toucher, avec la contrainte qui en découle dans la fiche.

## Relevé (4 décembre 2026)

- **PEB** : la Métropole publie le PEB de l'aérodrome Nice Côte d'Azur dans le PLUm, sous-couche 3 « Zones du Plan d'Exposition au Bruit (PEB) de l'aérodrome Nice Côte d'Azur » : 4 zones, champ `TXT` (« Zone A » à « Zone D »), `LIB_VAL1` (« Lden > 70 dB », « Lden 65-70 dB », « Lden 56-65 dB », « Lden 50-56 dB »), `DATVALID` 20191025 ; rendu du service : contour magenta sans aplat, étiquette `TXT`. Le PLUm est servi en cache (filtre de couches ignoré) : dessin par entités, comme les cartes Servitudes. Le PEB national de la DGAC (`dgac_peb_plan_wmsv`, Géoplateforme) n'a rien renvoyé aux points testés sur la piste de Nice : écarté.
- **Géorisques (BRGM)**, WMS 1.3.0 `https://www.georisques.gouv.fr/services`, Lambert 93 accepté (capacités 680 Ko) : `ALEARG_REALISE` (exposition au retrait-gonflement des argiles), `CAVITE_LOCALISEE` (cavités souterraines abandonnées d'origine non minière), `MVT_LOCALISE` (mouvements de terrain), `risq_zonage_sismique` (zonage sismique). Son GetFeatureInfo renvoie la géométrie entière (2,5 Mo pour un point d'argiles) : inutilisable pour la fiche.
- **API Géorisques v1**, en longitude et latitude WGS84, réponses vérifiées à Nice : `rga?latlon=` → `{ codeExposition: "2", exposition: "Exposition moyenne" }` ; `zonage_sismique?latlon=` → `data[0].code_zone` « 4 », `zone_sismicite` « 4 - MOYENNE » ; `cavites?latlon=&rayon=` → `data[]` avec `nom`, `type`, `longitude`, `latitude` ; `mvt?latlon=&rayon=` → `data[]` (vide au point testé).
- La Métropole publie aussi un aléa argiles (service PPR, sous-couche 15, faible, moyen, fort), plus ancien : la carte d'exposition du BRGM sur Géorisques est celle qui fonde les obligations de la loi ELAN. Retenue.
- **Non vérifié** : l'accès du navigateur (CORS) à Géorisques depuis le site publié (Chrome injoignable pendant le relevé). Premier contrôle de la mise en œuvre.

## Approches pour Géorisques

1. **`WMSLayer` du SDK (retenue)** : image du serveur, styles de Géorisques, une couche par carte ; le SDK lit les capacités (680 Ko) à l'allumage.
2. Couche dynamique maison qui compose les adresses GetMap : pas de lecture des capacités ni besoin de CORS pour l'image, mais du code SDK à écrire et à maintenir. Repli si Géorisques refuse l'accès aux capacités.

## Décisions

- **Groupe** : nouveau groupe « Risques et bruit », après Servitudes : PPR inondation et PPR mouvements de terrain y passent ; s'y ajoutent Argiles, Cavités souterraines, Mouvements de terrain recensés, Sismicité, Bruit de l'aéroport (PEB). PPR du Paillon reste dans Servitudes (servitude du PLU de Nice).
- **PEB** (`peb`, « Bruit de l'aéroport (PEB) ») : `carteLue` sur le PLUm, sous-couche `[3]`, dessinée par entités (option `entites` ouverte aux autres services que Servitudes) ; rendu réglé par l'appli sur `TXT` : zone A rouge, B orange, C jaune, D jaune pâle, aplats légers et contour plein ; étiquette `TXT` du service. Fiche : identify, « Zone C du plan d'exposition au bruit », détail `LIB_VAL1`. Contraintes (code de l'urbanisme L. 112-10) : A et B « Logements interdits, sauf ceux nécessaires à l'activité aéronautique ou liés à elle ; zone de bruit fort. » ; C « Constructions individuelles non groupées admises dans les secteurs déjà urbanisés et desservis, sans forte hausse de capacité d'accueil. » ; D « Constructions admises, avec isolation acoustique renforcée (L. 112-12). » Mention : « PEB approuvé le 25 octobre 2019 (date de la donnée), à confirmer auprès de la DGAC ».
- **Géorisques** : quatre cartes `WMSLayer`, sous-couche unique, crédit « Géorisques (BRGM) » : `argiles` « Argiles (retrait-gonflement) » `ALEARG_REALISE` ; `cavites` « Cavités souterraines » `CAVITE_LOCALISEE` ; `mvt` « Mouvements de terrain recensés » `MVT_LOCALISE` ; `sismicite` « Sismicité » `risq_zonage_sismique`. Opacité 0,8.
- **Lecture au toucher des cartes Géorisques** : par l'API v1, une requête par carte, au point converti en WGS84 par une nouvelle fonction pure `versWgs84(x, y)` de `l93.js` (inverse de `versL93`, testée aller-retour). Rayon de recherche 500 m pour les cavités et les mouvements de terrain.
- **Fiche Géorisques** :
  - argiles : « Exposition faible / moyenne / forte au retrait-gonflement des argiles » selon `codeExposition` 1, 2, 3 (autre valeur : libellé `exposition` tel quel) ; contrainte en moyenne et forte : « Étude géotechnique préalable à la vente d'un terrain constructible ; étude de conception ou dispositions constructives pour une maison individuelle (loi ELAN). » ; en faible : « Pas d'obligation liée à la loi ELAN ; dispositions constructives recommandées. » ;
  - sismicité : « Zone de sismicité 4 (moyenne) » ; contrainte zones 3 à 5 : « Règles parasismiques pour les bâtiments neufs de catégorie d'importance II à IV, maisons individuelles comprises (arrêté du 22 octobre 2010). » ; zone 2 : « … de catégorie III et IV » ; zone 1 : « Pas de règle parasismique pour les bâtiments à risque normal. » ;
  - cavités : une ligne par cavité à moins de 500 m, nom et type ; contrainte « Vide souterrain possible : à prendre en compte dans l'étude de sol du projet. » ; vide : « Aucune cavité recensée à moins de 500 m » ;
  - mouvements recensés : une ligne par mouvement à moins de 500 m, type et date si fournis ; même contrainte ; vide : « Aucun mouvement de terrain recensé à moins de 500 m ».
  Mention : « Indicatif, d'après Géorisques (BRGM) ».
- **Ordre de pose** (bas en haut) : `cadastre`, `spr`, `sismicite`, `argiles`, `pprmvt`, `ppri`, `peb`, `sites`, `monuments`, … , `cavites` et `mvt` juste sous `plum` (points au-dessus des surfaces).
- **Mémoire des calques** : identifiants nouveaux, aucun retiré.

## Laissé au constructeur

- Champs exacts de l'API pour les mouvements de terrain (type, date) : à lire sur une réponse non vide ; texte générique si absents.
- Couleurs exactes du PEB, dans l'esprit ci-dessus, à juger sur appareil.

## Risques

- CORS de Géorisques non vérifié (capacités WMS et API) : en cas de refus, repli sur l'approche 2 pour l'image ; pour la fiche, pas de repli simple, à rediscuter.
- Charge : quatre lectures des capacités (680 Ko chacune, mises en cache par le navigateur) si les quatre cartes sont allumées.

## Dessin à toutes les échelles (5 décembre 2026)

Constat de la revue : le WMS de Géorisques ne dessine pas `ALEARG_REALISE` plus près que le 1:5 000 ni plus loin que le 1:500 000, ni `CAVITE_LOCALISEE` plus près que le 1:2 000 (capacités du service). À l'échelle de la parcelle, ces cartes restaient vides. Décision de l'utilisateur : redessiner les cartes dans l'appli avant affichage.

- Argiles et sismicité : image demandée par l'appli (couche d'image maison, sans lecture des capacités). Hors des échelles du serveur, l'image est demandée à la résolution la plus proche qu'il accepte, puis agrandie ou réduite à la taille de la vue : floue sous le 1:5 000 pour les argiles, ce qui reflète la précision réelle de la carte (cartes géologiques au 1:50 000). Calcul prudent : l'échelle du serveur est prise au pire des conventions de pixel (72 dpi, 0,28 mm, 96 dpi), avec 2 % de marge.
- Cavités et mouvements de terrain : points lus sur le WFS de Géorisques (même source, Lambert 93, pages de 500 objets au plus, souvent moins, lues jusqu'à une page vide ; 1 813 cavités et 991 mouvements dans l'emprise de la Métropole le 5 décembre 2026), dessinés par l'appli à toutes les échelles : cercle violet pour les cavités, losange brun pour les mouvements.
- Contrôle de chargement : une image de 1 pixel pour les cartes en image, la lecture des pages pour les points ; un échec donne « Calque … injoignable », comme pour les autres cartes.
- La copie vectorielle des argiles d'Esri (2020) est écartée : la carte en vigueur est celle de l'arrêté du 9 janvier 2026, applicable depuis le 1er juillet 2026, publiée par Géorisques.
- Le WMS seul de l'approche 1 et la lecture des capacités disparaissent ; la lecture au toucher par l'API ne change pas.
