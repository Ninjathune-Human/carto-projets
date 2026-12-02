# Carte en Lambert 93 et interface épurée

Conception du 2 décembre 2026. Elle complète le cahier des charges du projet (Claude Doc, révision 62) et remplace, pour la carte, ses choix de fonds Esri.

## Intention

L'outil sert à verser des projets AutoCAD (ZIP eTransmit) sur une carte de la Métropole Nice Côte d'Azur et à les voir à leur place, à l'échelle.

Deux défauts de la version publiée :
- le fond topographique Esri dessine les voies par des symboles, pas à leur largeur réelle ;
- l'interface est encore un banc d'essai, avec des réglages et des compteurs, et la page d'accueil liste des essais.

L'utilisateur veut arriver directement sur la carte, voir une vue aérienne, déposer ses projets à un seul endroit et retrouver leur liste. Tous ses plans sont en Lambert 93, et il veut afficher ensuite le PLUm et les autres couches de la Métropole, publiées en Lambert 93. La carte passe donc en Lambert 93.

## Objectifs

1. L'adresse du site ouvre la carte, cadrée sur la Métropole.
2. Deux fonds au choix : « Aérien » (par défaut) et « Plan ».
3. Un seul bouton, « Importer un projet », pour importer un ZIP. Il reçoit aussi le dépôt d'un fichier glissé.
4. Sous le bouton, la liste des projets importés :
   - toucher un projet cadre la carte sur lui ;
   - chaque projet a un bouton Supprimer toujours visible ;
   - les projets sont conservés dans le navigateur et réapparaissent à la réouverture.
5. Plusieurs projets sont affichés en même temps.
6. L'interface suit le cahier des charges design (skill `cahier-des-charges-design`) et, pour ce qu'il ne couvre pas, le skill `apple-hig-design`.

## Non-objectifs (plus tard)

- Couches PLUm, cadastre, réseaux : phase open data. La carte en Lambert 93 les prépare.
- Mode administrateur, synchronisation entre appareils, export et import d'un projet.
- Proposition de remplacement quand un nouveau plan recouvre l'emprise d'un autre sous un autre nom.
- Liste réordonnable par glisser-déposer (décidée dans le cahier des charges, reportée).
- Tuilage PMTiles dans l'OPFS (phase 3).
- Échelle graphique et outil de mesure.
- Installation comme application (PWA).

## Anti-objectifs

- Deux façons d'importer, ou un bouton qui change de place selon l'état.
- Une suppression révélée au survol, ou impossible à annuler.
- Des projets perdus au rechargement de la page.
- Une clé d'API dans le code.
- Un fond dont les voies ne sont pas à l'échelle présenté comme fond par défaut.

## Contraintes

- **Site statique.** GitHub Pages, sans serveur. Tout le stockage est dans le navigateur.
- **SDK ArcGIS 5.x** chargé par CDN, comme aujourd'hui. La vue est en EPSG:2154 (RGF93 / Lambert-93).
- **Moteur d'import inchangé.** Le moteur Rust/wasm produit la scène SCN1 dans le repère `l93`, celui que la visionneuse utilise déjà.
- **Appareils.**
  - Cibles : PC (Chrome, Edge), iPad (Safari), iPhone (Safari).
  - Entrées : souris, tactile et stylet.
- **Inchangé :**
  - le voile blanc à 50 % hors Métropole ;
  - le dézoom limité à la Métropole ;
  - le trait de contour de 1,5 px à 6 px selon le zoom ;
  - les parties de plan hors Métropole, importées et visibles sous le voile.
- **Publication.**
  - Le dépôt reste public : le corpus client n'est jamais versionné ni cité.
  - Après chaque déploiement réussi, le tag `deploye` est déplacé sur le commit publié.
- **Interface.**
  - En français, sans tiret cadratin ni emoji.
  - Une commande garde sa place dans tous les états.

## Approches

1. **Carte en Lambert 93 avec le SDK ArcGIS (retenue).**
   - Fonds IGN et Métropole servis en 2154 ; moteur et couche WebGL conservés.
   - Coût : les fonds Esri disparaissent.
   - Choisie par l'utilisateur : plans et données de la Métropole sont en Lambert 93, la mesure est à l'échelle, le PLUm s'affiche sans reprojection.
2. **Rester en Web Mercator avec l'orthophoto IGN en Web Mercator.**
   - Plus rapide.
   - Écartée : les tuiles de la Métropole (orthophoto, fond de plan) n'existent qu'en Lambert 93.
3. **Changer de bibliothèque cartographique (OpenLayers).**
   - Écartée : elle jette la couche WebGL de la phase 1a et le choix du SDK ArcGIS, sans gain pour l'utilisateur.

## Décisions

### Démarrage

- `index.html` à la racine devient la carte. La page qui listait les essais disparaît.
- Les pages d'essai restent publiées à leur adresse, sans lien depuis la carte :
  - la visionneuse, utile pour comparer avec AutoCAD ;
  - le banc ;
  - les sources.
- Le bandeau du dépôt (`banniere.svg`) et le README restent.

### Fonds

| Fond | Source | Remarque |
| --- | --- | --- |
| Aérien (défaut) | IGN, BD ORTHO 20 cm, WMTS Lambert 93, couche `HR.ORTHOIMAGERY.ORTHOPHOTOS.L93`, `https://data.geopf.fr/wmts` | Licence Ouverte, sans clé |
| Plan | Métropole, « Fond de plan du territoire de la Métropole Nice Côte d'Azur », service ArcGIS en 2154 sur `cartes.nicecotedazur.org` | Open data Métropole |

- Le choix se fait par un sélecteur à deux segments en tête du panneau. Il reste toujours à la même place, et le choix est mémorisé.
- L'attribution du fond actif est affichée (IGN, Métropole).
- Le constructeur vérifie l'URL exacte du service Plan et son type (dynamique ou tuilé) avant de l'intégrer.
- Si les deux fonds n'ont pas le même schéma de tuilage, il faut vérifier que la vue passe de l'un à l'autre sans recréer la carte et sans perdre l'emprise affichée. À défaut, le « Plan » est remplacé par un autre fond en 2154, et ce remplacement est signalé.
- Le champ de clé Esri, la clé publiée (`config.js`, secret `CLE_ESRI`) et les fonds Esri ne servent plus à la carte.
  - Le secret et son étape de déploiement sont retirés si plus rien ne s'en sert.
  - Le constructeur vérifie que le SDK charge sans clé.

### Contour de la Métropole

- Source : la limite officielle au 1er janvier 2022, du jeu « Limite de la Métropole Nice Côte d'Azur » (open data Métropole, aussi sur data.gouv.fr). Le cahier des charges veut qu'elle soit embarquée dans l'appli.
- Le site n'embarque aujourd'hui aucun contour (« Contour absent »). Décision : le workflow de déploiement télécharge le GeoJSON et l'écrit dans le site. Le fichier n'est pas versionné, comme aujourd'hui.
- Les coordonnées sont converties en Lambert 93 avant de servir :
  - au contour ;
  - au voile ;
  - à la limite de dézoom.

### Panneau

Panneau flottant en haut à gauche, repliable par un chevron.
- Sur PC et iPad, il fait 22 rem de large au plus.
- Sur iPhone (largeur < 600 px), il occupe la largeur de l'écran en haut ; replié, il ne garde que sa barre de titre.

Contenu, de haut en bas, et rien d'autre :
1. Barre de titre : nom de l'appli et chevron.
2. Sélecteur de fond : Aérien | Plan.
3. Bouton d'import élastique, « Importer un projet » (cahier des charges §2.9) : variante principale, seul bouton principal de la vue.
4. Zone de message (`aria-live="polite"`) pour l'avancement et les erreurs d'import.
5. Liste des projets.
6. Choix du dessin maître : il s'affiche seulement quand un ZIP en propose plusieurs, et à la même place à chaque fois.

Retirés :
- le bouton Générer et son champ N ;
- les compteurs (segments, tuiles, rendus) ;
- le champ de clé Esri ;
- les choix Topographique et Imagerie ;
- l'ouverture des fichiers `.lignes`.

### Import

- Clic, toucher, Entrée ou Espace sur le bouton ouvrent le sélecteur de fichiers, limité aux `.zip`.
- Un ZIP déposé sur le bouton l'importe. C'est le seul endroit de dépôt.
  - Ailleurs sur la page, le dépôt est neutralisé : le navigateur n'ouvre ni ne télécharge le fichier.
  - La membrane du bouton réagit dès qu'un fichier glissé approche.
- L'import se fait dans le worker existant, repère `l93`. Il garde :
  - les messages d'erreur ;
  - le refus d'un plan non géoréférencé ;
  - le choix du dessin maître.
- À la fin de l'import, le projet s'ajoute en tête de liste, est dessiné, et la carte se cadre sur lui. Le cadrage suit la même règle que la visionneuse (`empriseACadrer`).
- Un ZIP dont le dessin maître porte le même nom qu'un projet de la liste remplace ce projet. Un bandeau « Annuler » reste quelques secondes (règle du cahier des charges).
  - « Même nom » : nom de fichier du dessin maître, sans le dossier ni l'extension, sans distinction de casse.
  - Choix du concepteur : un eTransmit renvoyé peut changer de dossier, les noms de dessins maîtres sont propres à chaque projet, et Annuler couvre une homonymie.
- Plusieurs ZIP (sélection multiple, dépôt de plusieurs fichiers, nouvel import pendant un import en cours) :
  - ils sont mis en file et importés l'un après l'autre, avec un message d'avancement (« Import 2 sur 3 : <nom> ») ;
  - aucun import n'en annule un autre, et la file attend pendant un choix de dessin maître ;
  - la visionneuse garde son comportement actuel.
  - Choix du concepteur : avec une liste conservée, perdre un import en silence est un anti-objectif.
- Panneau replié : dès qu'un fichier glissé entre dans la fenêtre, le panneau se déplie, pour que le bouton, seul endroit de dépôt, soit atteignable (choix du concepteur).
- **Glisser-déposer.** La cause de l'échec signalé par l'utilisateur n'est pas trouvée.
  - Le nouveau bouton reçoit le dépôt lui-même (gestionnaires `dragover` et `drop` sur le bouton).
  - Seuls les ZIP eTransmit d'AutoCAD sont acceptés. Tout dépôt qui n'en livre pas (aucun fichier transmis par le navigateur, fichier qui n'est pas un ZIP, ZIP sans dessin) affiche un texte simple qui explique le problème, au lieu de ne rien faire (décision de l'utilisateur).
  - Le dépôt doit être vérifié par l'utilisateur sur son PC et son iPad avant la livraison.

### Liste des projets

- Une ligne par projet. Le plus récent est en haut ; il est aussi dessiné au-dessus des autres.
- Contenu d'une ligne : nom de fichier du dessin maître sans extension, puis, en petit, la date d'import et le système reconnu.
  - Toucher la ligne cadre la carte sur le projet.
  - Le bouton Supprimer est à droite : bouton icône seule, variante discrète, `aria-label="Supprimer <nom>"`, toujours visible.
- Supprimer retire le projet de la carte et du stockage, sans demander de confirmation.
  - Un bandeau « <nom> supprimé · Annuler » reste 6 s ; Annuler rétablit le projet à sa place.
  - Ce choix suit la règle « remplacement immédiat avec Annuler » du cahier des charges, plutôt que sa demande de confirmation.
- Liste vide : une ligne discrète, « Aucun projet. Importez un ZIP eTransmit. »

### Stockage

- IndexedDB, une base `carto-projets`. Un enregistrement par projet contient :
  - un identifiant ;
  - le nom du dessin maître ;
  - la date d'import ;
  - le système ;
  - le facteur ;
  - l'emprise ;
  - le rapport ;
  - les octets SCN1 en Lambert 93.
- À l'ouverture, les projets sont relus et dessinés sans repasser par le moteur d'import.
- `navigator.storage.persist()` est demandé au premier import.
- Limite connue : Safari peut effacer les données d'un site visité moins d'une fois par semaine s'il n'est pas installé sur l'écran d'accueil. Elle est signalée dans le README ; l'installation (PWA) est un non-objectif ici.

### Couche des projets sur la carte

- La couche WebGL de scène de la phase 1a passe en Lambert 93 :
  - tuiles ;
  - origine des tampons en double précision ;
  - épaisseur `px = max(1, mm × 96 / 25.4)`.
- Elle dessine plusieurs projets, dans l'ordre de la liste.
- La couche des segments d'essai (`.lignes`, « Générer ») est retirée de la carte.
- Les fichiers encore utilisés par les autres pages d'essai restent en place.

### Design

- **Typographie.** Inter pour l'interface, avec chiffres tabulaires dans la liste. C'est la proposition du cahier des charges.
  - Les fichiers woff2 sont servis par le site, sous licence OFL et sans appel à Google Fonts.
  - Deux graisses : 400 et 600.
- **Couleurs.** Les variables actuelles (`--fond`, `--encre`, `--gris`, `--filet`, `--alerte`) gardent leur rôle et leurs valeurs, en clair comme en sombre. Les variables du skill (`--accent`, `--on-accent`, `--surface`, `--text`, `--line`, `--danger`, `--on-danger`, `--focus`) leur sont reliées.
- **Composants.**
  - Boutons : chapitre 2 du skill (géométrie pilule, zones de 44 px, `aria-disabled`, survol seulement sous `hover: hover`).
  - Chevron du panneau : `aria-expanded`.
  - Mouvements : respect de `prefers-reduced-motion`.
- **Sélecteur de fond.** Le skill ne le couvre pas : il suit le contrôle segmenté des HIG, avec la même hauteur et la même rondeur que les boutons et un segment actif plein.
- **Vérification.** Les critères de vérification du skill (§2.8 et §2.9) sont mesurés dans le rendu, en souris et en émulation tactile.

## Laissé au constructeur

- Les types de couches du SDK : WMTSLayer ou WebTileLayer avec `tileInfo` en 2154 pour l'IGN ; MapImageLayer ou TileLayer pour la Métropole, selon le service.
- Le schéma IndexedDB : clés et versions.
- La découpe en modules JS, dans le style d'`essais/commun`.
- Ce qu'on fait de l'ancienne page `essais/carte/` : redirection vers la racine ou suppression. Les tests des modules communs restent.

## Livraison

- Le site est publié directement à la racine après la fusion, comme aujourd'hui.
- L'utilisateur vérifie le dépôt sur PC et iPad sur le site publié ; une anomalie se corrige dans une livraison suivante.
- Choix du concepteur : la page racine actuelle n'est qu'une liste d'essais, rien d'utile n'est perdu entre-temps.

## Critères de réussite

- L'adresse du site ouvre la carte en Lambert 93, sur l'orthophoto IGN, cadrée sur la Métropole. Le contour et le voile sont visibles.
- Au zoom le plus fort, les voies de l'orthophoto apparaissent à leur largeur réelle, et le plan du projet réel se superpose aux bordures visibles.
- Le sélecteur passe d'Aérien à Plan et revient, sans perdre l'emprise affichée.
- Import par le bouton et par dépôt sur le bouton. Vérifié par l'utilisateur sur PC (Chrome ou Edge) et sur iPad (Safari).
- Deux projets importés sont visibles ensemble, et listés du plus récent au plus ancien.
- Après rechargement de la page, les deux projets sont toujours là et dessinés.
- Supprimer retire le projet. Annuler, pendant le bandeau, le rétablit à sa place.
- Réimporter le même dessin maître remplace le projet sans doublon.
- Aucune clé d'API dans le code. Les tests Rust, Node et Python passent. Le tag `deploye` est déplacé après publication.
- Les critères de vérification §2.8 et §2.9 du skill sont mesurés et tenus.
