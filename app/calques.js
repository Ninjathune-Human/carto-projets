// Cartes thématiques (PLUm, cadastre, patrimoine, servitudes, risques et bruit, milieux naturels) en
// Lambert 93, de la Métropole, du Géoportail de l'urbanisme (GPU), de Géorisques (BRGM) ou de l'inventaire
// national du patrimoine naturel (PatriNat, sur le flux du GPU) : description, ordre de pose,
// mémoire de celles qui sont allumées.
// Module pur, sans ArcGIS : app/carte.js construit les couches, app/lecture.js interroge les cartes qui
// ont un classement. Ajouter une carte = une entrée de CALQUES (et son id dans ORDRE_CARTE).

import { classerMonumentsGpu, classerSitesGpu, classerSpr } from "./patrimoine.js";
import {
  classerElectriciteGpu, classerVoiesFerreesGpu, classerRadio, classerGaz, classerAerien, classerCaptages, classerPprInondation, classerPprIncendie, classerPprTechnologique, classerPprMouvements, classerPprAvalanche, classerPprSismique,
} from "./servitudes.js";
import { classerArgiles, classerCavites, classerMouvements, classerSismicite, classerPeb, classerSubmersion } from "./risques.js";
import { SOURCES_BRUIT, classerBruit } from "./bruit.js";
import { classerInstallations, classerSolsPollues, classerRadon } from "./pollutions.js";
import { classerNatura2000, classerZnieff, classerContinuite, classerTvbPlum } from "./nature.js";
import { trame } from "./styles.js";

const SERVEUR = "https://cartes.nicecotedazur.org/";
/** PLUm complet (zonage, prescriptions, informations), image en cache ; lu au toucher et sur l'emprise. */
export const URL_PLUM = SERVEUR + "heberge2/rest/services/PLU/PLUm/MapServer";
const PLUM = URL_PLUM;
const SERV = SERVEUR + "heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
const SPR = SERVEUR + "heberge/rest/services/PLU/AVAP_SPR/MapServer";
const PPR = SERVEUR + "heberge/rest/services/PPR/MapServer"; // zonages des PPR de toute la Métropole
const CONTINUITE = SERVEUR + "heberge2/rest/services/Environnement/Continuite_Ecologique/MapServer";
const TVB_PLUM = SERVEUR + "heberge2/rest/services/PLU/Trame_Verte_et_Bleue_PLUm/MapServer"; // carte réglementaire du PLUm (document n° 5)
const BRUIT = SERVEUR + "heberge2/rest/services/Bruit/Cartographie_Bruit/MapServer"; // cartes de bruit stratégiques (rasters)
const SOLAIRE = SERVEUR + "heberge2/rest/services/Environnement/Potentiel_Solaire/MapServer"; // points des toitures, sans unité documentée
/** Zonage du PLUm en vigueur, dessiné par le serveur en couleurs par zone (service dynamique, sous-couche 1). */
export const URL_ZONAGE_PLUM = SERVEUR + "inscrit2/rest/services/PLU/PLUm_Zonages/MapServer";
/** Données du PLUm par parcelle (hauteur, emprise au sol, emplacements réservés, risques), publiées par la Métropole. */
export const URL_PARCELLES_PLUM = SERVEUR + "heberge2/rest/services/PLU/PLUm_Parcelles_Data/MapServer/0";
const ATTRIBUTION = "Métropole Nice Côte d'Azur";
const ATTRIBUTION_PPR = "Métropole Nice Côte d'Azur ; DDTM";

/** Flux WFS 2.0 de la Géoplateforme qui publie les servitudes du GPU. */
export const URL_GPU = "https://data.geopf.fr/wfs/ows";
/** Emprise de la Métropole en Lambert 93 [xmin, ymin, xmax, ymax] : boîte des couches du GPU dessinées. */
export const EMPRISE_METROPOLE = [1002044, 6291137, 1055972, 6370110];
/** Services OGC de Géorisques (WMS pour les images, WFS pour les points) et API v1 (lecture au point, en WGS84). */
export const URL_GEORISQUES_SERVICES = "https://www.georisques.gouv.fr/services";
export const URL_GEORISQUES_API = "https://www.georisques.gouv.fr/api/v1";
/** Couverture des cartes restées sur la donnée de la Métropole, qui ne reprend que les annexes du PLU de Nice. */
export const NICE_SEULEMENT = "Nice seulement";

/** Sous-couches du PLUm lues au toucher : 0 à 83 (hors fond de plan), puis 95 et 96. */
export const COUCHES_PLUM = [...Array(84).keys(), 95, 96];
/** Sous-couche du zonage réglementaire du PLUm : seule légende du PLUm (ses prescriptions se lisent au toucher). */
export const COUCHE_ZONAGE_PLUM = 25;

// Styles réglés par l'appli : tous ceux des couches du GPU, qui n'en servent pas ; pour la Métropole, le
// reste de la symbologie vient des services. Monuments, abords et lignes reprennent la symbologie des
// sous-couches 0, 21 et 28 du service PLU_Servitudes.
const VIOLET_ETIQUETTE = [112, 48, 160, 1]; // noms des monuments et des sites
const VIOLET_SITE = [148, 30, 230]; // trame des sites, lisible sur celle, orange et descendante, du SPR
const trameSite = (styleContour, largeur) =>
  trame({ style: "forward-diagonal", couleur: [...VIOLET_SITE, 0.9], contour: [...VIOLET_SITE, 1], largeur, styleContour });
// Libellés (label des rendus et des valeurs, repris par la légende des cartes, app/legende.js) : ceux
// des rendus à symbole unique sont écrits ici, les valeurs d'un rendu par valeurs servent sinon.
const RENDU_SITES = {
  type: "unique-value", field: "type", defaultSymbol: trameSite("dash", 2),
  uniqueValueInfos: [{ value: "Classé", label: "Site classé", symbol: trameSite("solid", 2.5) }, { value: "Inscrit", label: "Site inscrit", symbol: trameSite("dash", 2) }],
};
const surface = (couleur, contour, largeur, label) => ({ type: "simple", label, symbol: trame({ style: "solid", couleur, contour, largeur }) });
const RENDU_MONUMENTS = surface([255, 190, 232, 0.5], [169, 0, 230, 0.5], 2, "Monument historique");
const RENDU_ABORDS = surface([232, 190, 255, 0.5], [255, 0, 197, 0.5], 2, "Abords de monument historique");
// Zone de protection des voies ferrées (T1) : trame croisée noire, contour épais selon l'échelle (la trame
// la distingue du contour noir de l'emprise d'une étude).
const NOIR = [0, 0, 0, 1];
const RENDU_VOIES_FERREES = { type: "simple", label: "Zone de protection (T1)", symbol: trame({ style: "diagonal-cross", couleur: NOIR, contour: NOIR, largeur: 2 }) };
const PALIERS_VOIES_FERREES = [[2000, 4], [10000, 3], [50000, 2], [250000, 1]];
const RENDU_ZONES_LIGNES = surface([190, 232, 255, 0.4], [110, 110, 110, 0.4], 0.4, "Zone de servitude (I4)");
// Lignes : largeur remplacée par les paliers ; type inconnu dessiné comme une ligne aérienne.
const trait = (style, color) => ({ type: "simple-line", style, color, width: 1.5 });
const BLEU_AERIEN = [0, 92, 230, 1];
const RENDU_LIGNES = {
  type: "unique-value", field: "type", defaultSymbol: trait("solid", BLEU_AERIEN),
  uniqueValueInfos: [{ value: "Aérien", label: "Ligne aérienne", symbol: trait("solid", BLEU_AERIEN) }, { value: "Souterrain", label: "Ligne souterraine", symbol: trait("dash", [205, 137, 102, 1]) }],
};
// Épaisseur en pt selon l'échelle de la vue, [échelle, taille], bornée aux extrêmes : lignes électriques,
// contours des zones radioélectriques.
const PALIERS_LIGNES = [[2000, 5], [10000, 3], [50000, 1.5], [250000, 0.75]];
const PALIERS_ZONES = [[2000, 3], [10000, 2], [50000, 1.25], [250000, 0.75]];
const etiquettePt = (couleur) => ({ champ: "LIBELLE", couleur, echelleMax: 60000 });
// PEB : une couleur par zone, du rouge (A, bruit fort) au jaune pâle (D).
const zonePeb = (rgb) => trame({ style: "solid", couleur: [...rgb, 0.25], contour: [...rgb, 0.9], largeur: 1.5 });
const RENDU_PEB = {
  type: "unique-value", field: "TXT", defaultSymbol: zonePeb([160, 160, 160]),
  uniqueValueInfos: [["Zone A", [230, 0, 0]], ["Zone B", [255, 128, 0]], ["Zone C", [255, 210, 0]], ["Zone D", [255, 235, 140]]]
    .map(([value, rgb]) => ({ value, symbol: zonePeb(rgb) })),
};

// Milieux naturels : Natura 2000 (Habitats en aplat vert, Oiseaux en hachures bleues par-dessus), ZNIEFF
// (type 2 en contour pointillé, type 1 en aplat olive), continuité écologique (réservoirs en aplats verts,
// corridors en points verts à conserver ou orange à restaurer).
const RENDU_ZSC = surface([76, 150, 60, 0.2], [56, 120, 40, 0.9], 1.5, "Directive Habitats (ZSC)");
const RENDU_ZPS = { type: "simple", label: "Directive Oiseaux (ZPS)", symbol: trame({ style: "backward-diagonal", couleur: [30, 100, 200, 0.75], contour: [30, 100, 200, 0.9], largeur: 1.5 }) };
const RENDU_ZNIEFF1 = surface([160, 150, 40, 0.22], [130, 120, 20, 0.9], 1.25, "ZNIEFF de type 1");
const RENDU_ZNIEFF2 = { type: "simple", label: "ZNIEFF de type 2", symbol: trame({ style: "solid", couleur: [0, 0, 0, 0], contour: [130, 120, 20, 0.9], largeur: 1.25, styleContour: "dash" }) };
const RENDU_RESERVOIR_COEUR = surface([20, 120, 80, 0.3], [20, 120, 80, 0.8], 1, "Réservoir de biodiversité, zone cœur");
const RENDU_RESERVOIR_ELARGI = surface([20, 120, 80, 0.12], [20, 120, 80, 0.5], 0.75, "Réservoir de biodiversité, zone élargie");
// Bande tampon des corridors du PLUm : contour tireté vert sur fond léger (le service la remplit d'un vert opaque).
const RENDU_BANDE_CORRIDOR = { type: "simple", label: "Bande tampon de corridor écologique (50 m de part et d'autre)",
  symbol: trame({ style: "solid", couleur: [56, 168, 0, 0.08], contour: [56, 168, 0, 0.9], largeur: 1.25, styleContour: "dash" }) };
const rond = (rgb) => ({ type: "simple-marker", style: "circle", size: 8, color: [...rgb, 0.95], outline: { color: [255, 255, 255, 1], width: 1 } });
const RENDU_CORRIDORS = {
  type: "unique-value", field: "enjeu_lib", defaultSymbol: rond([120, 120, 120]),
  uniqueValueInfos: [{ value: "corridor à conserver", symbol: rond([30, 130, 70]) }, { value: "corridor à restaurer", symbol: rond([230, 120, 20]) }],
};
const CHAMPS_PATRINAT = ["id_mnhn", "nom_site", "url_fiche"];
// PatriNat demandé en EPSG:4326 : en CRS:84, son GeoJSON porte un membre crs que le SDK refuse (constaté
// le 6 décembre 2026) ; en EPSG:4326, les coordonnées restent en longitude puis latitude.
const patrinat = (gpu, rendu) => ({ gpu, geom: "geom", srs: "EPSG:4326", champs: CHAMPS_PATRINAT, rendu });

export const MENTION_UDAP = "Indicatif, à confirmer auprès de l'UDAP 06";
export const MENTION_SERVITUDE = "Indicatif, à confirmer auprès du gestionnaire de la servitude";
export const MENTION_GEORISQUES = "Indicatif, d'après Géorisques (BRGM)";
// Sections du panneau : intitulés des enjeux de la note (app/enjeux.js), dans leur ordre ; un essai vérifie
// que chaque section a les cartes de son enjeu.
const NATURE = "Biodiversité et milieux naturels";
const EAU = "Ressource en eau";
const INONDATION = "Risque inondation";
const SISMIQUE = "Risque sismique";
const SOLS = "Sols et autres risques naturels";
const INCENDIE = "Risques incendie et technologique";
const NUISANCES = "Pollutions et nuisances";

// Carte lue de la Métropole : identify sur services[0] (couches), résultats classés par `classer`. Les
// cartes du service Servitudes, et celles qui le demandent (entites), sont dessinées par entités (voir CALQUES).
const carteLue = (id, nom, groupe, url, couches, classer, vide, mention,
  { etiquettes, styles, couverture, seules, entites, proches, attribution = ATTRIBUTION } = {}) => ({
  id, nom, groupe,
  services: [{ url, couches, ...(url === SERV || entites ? { entites: true } : {}), ...(seules ? { seules: true } : {}),
    ...(etiquettes ? { etiquettes } : {}), ...(styles ? { styles } : {}), ...(proches ? { proches } : {}) }],
  opacite: 0.8, attribution, classer, vide, mention, ...(couverture ? { couverture } : {}),
});

// Carte de bruit de la Métropole : les deux rasters de la source sont lus (Lden, Ln), seul le Lden est
// dessiné (opaque) ; l'emprise est lue par points (echantillon), un identify sur un polygone ne rendant
// qu'un pixel ; le service répond parfois en 25 s, d'où son délai propre pour la lecture d'une emprise
// (au point, la fiche garde le délai commun).
const DELAI_BRUIT_MS = 40000;
const carteBruit = (id, nom, source) => {
  const { lden, ln } = SOURCES_BRUIT[source];
  return {
    id, nom, groupe: NUISANCES,
    services: [{ url: BRUIT, couches: [lden, ln], dessinees: [lden], seules: true, echantillon: true, delai: DELAI_BRUIT_MS }],
    opacite: 0.8, attribution: ATTRIBUTION, classer: classerBruit(source),
    vide: `${nom} inférieur à 55 dB(A) en Lden et à 50 dB(A) en Ln`,
    mention: "Indicatif : carte de bruit stratégique de la Métropole Nice Côte d'Azur (novembre 2022), non opposable ; "
      + "niveaux calculés à 4 m du sol ; sur une emprise, les plus forts lus au centre et aux sommets",
  };
};

// Carte du GPU : une couche par service, lue au toucher par une requête par couche (voir app/lecture.js).
const carteGpu = (id, nom, groupe, services, classer, vide, mention, reserve) => ({
  id, nom, groupe, services, opacite: 0.8, attribution: "Géoportail de l'urbanisme", classer, vide, mention, ...(reserve ? { reserve } : {}),
});

// Carte de l'inventaire du patrimoine naturel (PatriNat, flux WFS du GPU) : comme une carte du GPU.
const carteNature = (id, nom, services, classer, vide, mention) => ({
  id, nom, groupe: NATURE, services, opacite: 0.8, attribution: "PatriNat (OFB, MNHN)", classer, vide, mention,
});

// Carte de Géorisques, dessinée par l'appli (`dessin` : image ou points de la couche `couche`), lue au
// toucher par l'API v1 (`api`), dans un rayon de `rayon` m pour les objets recensés.
const carteGeorisques = (id, nom, groupe, dessin, api, classer, vide, rayon) => ({
  id, nom, groupe, services: [{ ...dessin, api, ...(rayon ? { rayon } : {}) }],
  opacite: 0.8, attribution: "Géorisques (BRGM)", classer, vide, mention: MENTION_GEORISQUES,
});
// Image du WMS, demandée entre les échelles [min, max] que le serveur dessine (capacités du service).
const imageGeorisques = (couche, echelles) => ({ image: URL_GEORISQUES_SERVICES, couche, echelles });
// Points du WFS, dessinés avec `rendu`.
const pointsGeorisques = (couche, rendu) => ({ points: URL_GEORISQUES_SERVICES, couche, rendu });
const repere = (style, size, color, label) =>
  ({ type: "simple", label, symbol: { type: "simple-marker", style, size, color, outline: { color: [255, 255, 255, 1], width: 1 } } });
const RENDU_CAVITES = repere("circle", 7, [110, 60, 160, 0.9], "Cavité recensée");
const RENDU_MVT = repere("diamond", 8, [190, 90, 20, 0.9], "Mouvement de terrain recensé");
const RENDU_ICPE = repere("square", 8, [200, 30, 30, 0.9], "Installation classée");
const RAYON_RECENSEMENT_M = 500;
// Sols pollués : le terrain et ses abords immédiats (un centre-ville compte des dizaines d'anciens sites à 500 m).
const RAYON_SOLS_M = 200;
// Installations classées lues sur l'API et dessinées par l'appli : le WMS n'en dessine qu'une partie.
const installationsGeorisques = (rendu) => ({ installations: URL_GEORISQUES_API, rendu });

/**
 * Cartes proposées, dans l'ordre des boutons du panneau. Une carte est posée comme un groupe de
 * couches : une par service, ou une par sous-couche pour un service dessiné par entités.
 * - groupe : titre de la section du panneau, intitulé de l'enjeu de la note (app/enjeux.js) ;
 * - services de la Métropole : { url, couches?, entites?, seules?, etiquettes?, legende? } ; legende = sous-couches
 *   montrées par la légende (app/legende.js), à défaut celles dessinées ; couches = sous-couches
 *   lues au toucher (et dessinées si entites ou seules) ; seules : image du serveur limitée à ces
 *   sous-couches, listées dans l'ordre du service (ids croissants, la première en haut) : un autre ordre
 *   passerait en dynamicLayers, que le service PPR refuse (image vide) ; service dynamique, qui respecte
 *   le filtre ; sans
 *   entites ni seules, le service s'affiche en entier : les services en
 *   cache de la Métropole (PLU_Servitudes, PLUm) dessinent toutes leurs couches quel que soit le filtre
 *   demandé (constaté le 3 décembre 2026). entites : dessiné par le navigateur, une couche d'entités par
 *   sous-couche de couches, la première listée en haut ; etiquettes = { sous-couche: { champ, couleur,
 *   echelleMax? } } ; styles = { sous-couche: { rendu } (rendu remplacé) ou { paliers, surfacique }
 *   (épaisseur des traits selon l'échelle, voir styles.js) } ; proches = { couches, rayon } : sous-couches
 *   de points lues au toucher dans le carré de demi-côté `rayon` m centré au point (les autres au point) ;
 *   traits = { couches, facteur } : traits de ces sous-couches redessinés par-dessus l'image du
 *   service, épaissis de `facteur` (cadastre, servi en images figées) ;
 * - services du GPU, listés de bas en haut (abords sous monuments, zones sous lignes) : { gpu, geom?,
 *   srs?, filtre?, champs, rendu, etiquette?, paliers?, surfacique? } ; gpu = type WFS (sans le préfixe
 *   wfs_sup:, ou complet pour un autre producteur du même flux : patrinat_sic:sic), geom = champ de
 *   géométrie (the_geom par défaut), srs = système demandé pour le dessin (CRS:84 par défaut), filtre = condition CQL sur ses entités (suptype en minuscules),
 *   facultative ; champs = propriétés lues au toucher et dessinées (parametresGpu ajoute la géométrie) ; rendu = rendu du SDK (objet à autocast) ;
 *   etiquette = { champ? ou expression? (Arcade), couleur, echelleMax? } ; paliers et surfacique :
 *   épaisseur des traits selon l'échelle, comme dans styles ci-dessus ;
 * - services de Géorisques, dessinés par l'appli : { image, couche, echelles: [min, max], api } (image du
 *   WMS `image`, demandée entre ces échelles puis agrandie ou réduite à la vue) ou { points, couche,
 *   rendu, api, rayon } (points du WFS `points`, par pages) ou { installations, rendu, api, rayon }
 *   (installations classées de la Métropole lues sur l'API `installations`) ; lecture au toucher par l'API
 *   v1 (`api` : rga, cavites, mvt, zonage_sismique, installations_classees, ssp), rayon en m ; commune :
 *   carte connue à la commune (radon), lue par le code INSEE du point ;
 * - opacite : appliquée au groupe ;
 * - attribution : crédit à afficher, null pour laisser celui des services ;
 * - classer(results) : éléments { type, numero, nom, detail, url? } d'un identify sur services[0], ou des
 *   entités du GPU remises sous la même forme ({ layerId: type WFS, attributes }) ; pour Géorisques,
 *   classer(json) reçoit la réponse de l'API (null si elle est vide) ; absent pour les cartes lues
 *   autrement (PLUm, cadastre) ou jamais lues (potentiel solaire, calque seul) ;
 * - vide : texte de la fiche sans élément ; mention : réserve affichée sous les éléments (pour un calque
 *   seul : ce que la fiche du point dit à la place d'une lecture) ;
 * - couverture : territoire couvert par une carte qui ne couvre pas toute la Métropole (NICE_SEULEMENT) ;
 * - reserve : ce que la donnée ne couvre pas, rappelé quand la carte ne relève rien (voies ferrées).
 */
export const CALQUES = [
  { id: "plum", nom: "PLUm", groupe: "Urbanisme", services: [{ url: URL_ZONAGE_PLUM, couches: [1], seules: true }, { url: PLUM, couches: COUCHES_PLUM, legende: [] }], opacite: 0.8, attribution: ATTRIBUTION },
  { id: "cadastre", nom: "Cadastre", groupe: "Urbanisme", services: [{ url: SERVEUR + "heberge2/rest/services/Cadastre/Cadastre/MapServer", traits: { couches: [5, 7, 8, 10], facteur: 2 } }], opacite: 1, attribution: null },
  // Calque seul : dessiné, jamais lu (ni unité ni méthode documentées) ; sa mention le dit dans la fiche du point.
  { id: "solaire", nom: "Potentiel solaire des toitures", groupe: "Urbanisme", services: [{ url: SOLAIRE }], opacite: 0.8, attribution: ATTRIBUTION,
    mention: "Carte à lire à l'écran, du vert (valeurs les plus basses) au rouge (les plus hautes) : la Métropole n'en documente ni l'unité ni la méthode, aucune valeur n'est lue" },
  carteNature("natura2000", "Natura 2000", [patrinat("patrinat_sic:sic", RENDU_ZSC), patrinat("patrinat_zps:zps", RENDU_ZPS)],
    classerNatura2000, "Hors site Natura 2000", "Indicatif : périmètres du MNHN, à confirmer auprès de la DDTM des Alpes-Maritimes ; "
      + "hors site, l'évaluation des incidences s'impose aussi aux projets listés (C. env., art. R. 414-19)"),
  carteNature("znieff", "ZNIEFF", [patrinat("patrinat_znieff2:znieff2", RENDU_ZNIEFF2), patrinat("patrinat_znieff1:znieff1", RENDU_ZNIEFF1)],
    classerZnieff, "Hors ZNIEFF", "Indicatif : inventaire du MNHN, à confirmer auprès de la DREAL PACA"),
  // Continuité : service sans couches dynamiques (couleurs de l'image figées), d'où le dessin par entités.
  // Corridors (points) cherchés jusqu'à 50 m du point (carré de 100 m de côté de l'identify, d'où
  // « à proximité ») : au point, ils ne seraient jamais touchés.
  carteLue("continuite", "Continuité écologique", NATURE, CONTINUITE, [0, 1, 2], classerContinuite,
    "Ni réservoir au point, ni corridor à proximité", "Indicatif : étude de la Métropole Nice Côte d'Azur (2025)", {
      entites: true, proches: { couches: [0], rayon: 50 },
      styles: { 0: { rendu: RENDU_CORRIDORS }, 1: { rendu: RENDU_RESERVOIR_COEUR }, 2: { rendu: RENDU_RESERVOIR_ELARGI } },
    }),
  // Trame verte et bleue du PLUm : service en cache, d'où le dessin par entités, avec sa symbologie sauf la
  // bande tampon ; lignes (corridors, cours d'eau, canaux) cherchées jusqu'à 10 m du point.
  carteLue("tvbplum", "Trame verte et bleue (PLUm)", NATURE, TVB_PLUM, [0, 2, 1], classerTvbPlum,
    "Hors de la trame verte et bleue du PLUm", "Carte de la trame verte et bleue, document n° 5 du PLUm ; règles des dispositions générales et de l'article 2.4 de chaque zone", {
      entites: true, proches: { couches: [0], rayon: 10 }, styles: { 2: { rendu: RENDU_BANDE_CORRIDOR } },
    }),
  carteLue("captages", "Captages d'eau", EAU, SERV, [23], classerCaptages, "Aucun périmètre de captage", MENTION_SERVITUDE,
    { couverture: NICE_SEULEMENT }),
  carteLue("ppri", "PPR inondation", INONDATION, PPR, [2, 3], classerPprInondation, "Aucune zone du PPR inondation", MENTION_SERVITUDE,
    { seules: true, attribution: ATTRIBUTION_PPR }),
  carteLue("submersion", "Submersion marine", INONDATION, PPR, [9], classerSubmersion, "Hors des zones exposées à la submersion marine",
    "Indicatif : porter-à-connaissance de l'État, à confirmer auprès de la DDTM des Alpes-Maritimes", { seules: true, attribution: ATTRIBUTION_PPR }),
  carteGeorisques("sismicite", "Sismicité", SISMIQUE, imageGeorisques("risq_zonage_sismique", [500, 12000000]), "zonage_sismique", classerSismicite,
    "Zonage sismique non renseigné"),
  carteLue("pprsismique", "PPR sismique", SISMIQUE, PPR, [10], classerPprSismique, "Aucune zone du PPR sismique",
    MENTION_SERVITUDE, { seules: true, attribution: ATTRIBUTION_PPR, couverture: NICE_SEULEMENT }),
  carteGeorisques("argiles", "Argiles (retrait-gonflement)", SOLS, imageGeorisques("ALEARG_REALISE", [5000, 500000]), "rga", classerArgiles,
    "Exposition a priori nulle au retrait-gonflement des argiles"),
  carteGeorisques("cavites", "Cavités souterraines", SOLS, pointsGeorisques("CAVITE_LOCALISEE", RENDU_CAVITES), "cavites", classerCavites,
    "Aucune cavité recensée à moins de 500 m", RAYON_RECENSEMENT_M),
  carteGeorisques("mvt", "Mouvements de terrain recensés", SOLS, pointsGeorisques("MVT_LOCALISE", RENDU_MVT), "mvt", classerMouvements,
    "Aucun mouvement de terrain recensé à moins de 500 m", RAYON_RECENSEMENT_M),
  carteLue("pprmvt", "PPR mouvements de terrain", SOLS, PPR, [4, 5], classerPprMouvements, "Aucune zone du PPR mouvements de terrain",
    MENTION_SERVITUDE, { seules: true, attribution: ATTRIBUTION_PPR }),
  carteLue("ppra", "PPR avalanches", SOLS, PPR, [0], classerPprAvalanche, "Aucune zone du PPR avalanches",
    MENTION_SERVITUDE, { seules: true, attribution: ATTRIBUTION_PPR }),
  carteGeorisques("radon", "Radon", SOLS, { ...imageGeorisques("RADON", [500, 12000000]), commune: true }, "radon", classerRadon,
    "Potentiel radon faible (catégorie 1)"),
  carteLue("pprif", "PPR incendies de forêt", INCENDIE, PPR, [6], classerPprIncendie, "Aucune zone du PPR incendies de forêt",
    MENTION_SERVITUDE, { seules: true, attribution: ATTRIBUTION_PPR }),
  carteLue("pprt", "PPR technologique", INCENDIE, PPR, [7], classerPprTechnologique, "Aucune zone du PPR technologique",
    MENTION_SERVITUDE, { seules: true, attribution: ATTRIBUTION_PPR }),
  carteGeorisques("icpe", "Installations classées", INCENDIE, installationsGeorisques(RENDU_ICPE), "installations_classees", classerInstallations,
    "Aucune installation classée soumise à autorisation ou à enregistrement à moins de 500 m", RAYON_RECENSEMENT_M),
  carteLue("aerien", "Aérien", "Servitudes", SERV, [32, 33, 34], classerAerien, "Aucune servitude aéronautique", MENTION_SERVITUDE,
    { couverture: NICE_SEULEMENT }),
  carteLue("radio", "Radioélectricité", "Servitudes", SERV, [30, 31], classerRadio, "Aucune servitude radioélectrique", MENTION_SERVITUDE, {
    couverture: NICE_SEULEMENT,
    etiquettes: { 30: etiquettePt([230, 76, 0, 1]), 31: etiquettePt([74, 36, 255, 1]) },
    styles: { 30: { paliers: PALIERS_ZONES, surfacique: true }, 31: { paliers: PALIERS_ZONES, surfacique: true } },
  }),
  carteLue("gaz", "Gaz", "Servitudes", SERV, [26, 27], classerGaz, "Aucune servitude de gaz", MENTION_SERVITUDE, { couverture: NICE_SEULEMENT }),
  carteGpu("electricite", "Électricité", "Servitudes", [
    { gpu: "assiette_sup_s", filtre: "suptype='i4'", champs: ["typeass"], rendu: RENDU_ZONES_LIGNES },
    { gpu: "generateur_sup_l", filtre: "suptype='i4'", champs: ["type"], rendu: RENDU_LIGNES, paliers: PALIERS_LIGNES, surfacique: false },
  ], classerElectriciteGpu, "Aucune servitude électrique", MENTION_SERVITUDE),
  carteGpu("voiesferrees", "Voies ferrées", "Servitudes", [
    { gpu: "assiette_sup_s", filtre: "suptype='t1'", champs: ["typeass"], rendu: RENDU_VOIES_FERREES, paliers: PALIERS_VOIES_FERREES, surfacique: true },
  ], classerVoiesFerreesGpu, "Hors de la zone de protection des voies ferrées (T1)",
  "Indicatif, à confirmer auprès de SNCF Réseau : zone de protection autour de l'emprise ferroviaire de la SNCF (donnée du 15 juin 2023), sans la ligne des Chemins de fer de Provence",
  "hors ligne des Chemins de fer de Provence"),
  carteGpu("monuments", "Monuments historiques", "Patrimoine", [
    { gpu: "assiette_sup_s", filtre: "suptype='ac1' AND (typeass IS NULL OR typeass<>'Monument historique')", champs: ["typeass", "nomsuplitt"], rendu: RENDU_ABORDS },
    { gpu: "generateur_sup_s", filtre: "suptype='ac1'", champs: ["type", "nomsuplitt"], rendu: RENDU_MONUMENTS,
      etiquette: { expression: "$feature.nomsuplitt", couleur: VIOLET_ETIQUETTE, echelleMax: 5000 } },
  ], classerMonumentsGpu, "Aucun monument historique", MENTION_UDAP),
  carteGpu("sites", "Sites classés et inscrits", "Patrimoine", [
    { gpu: "generateur_sup_s", filtre: "suptype='ac2'", champs: ["type", "nomsuplitt"], rendu: RENDU_SITES,
      etiquette: { expression: 'Replace(Replace($feature.nomsuplitt, "Site Classé - ", ""), "Site Inscrit - ", "")', couleur: VIOLET_ETIQUETTE, echelleMax: 25000 } },
  ], classerSitesGpu, "Aucun site classé ou inscrit", MENTION_UDAP),
  carteLue("spr", "Site patrimonial remarquable", "Patrimoine", SPR, [0], classerSpr, "Aucun site patrimonial remarquable", MENTION_UDAP),
  carteGeorisques("solspollues", "Sites et sols pollués",
    NUISANCES, imageGeorisques("SSP_ETABLISSEMENT,SSP_INSTRUCTION,SSP_CLASSIFICATION_SIS,SSP_CLASSIFICATION_SUP", [1000, 12000000]), "ssp", classerSolsPollues,
    "Aucun site ou sol pollué recensé à moins de 200 m", RAYON_SOLS_M),
  carteBruit("bruitroute", "Bruit routier", "route"),
  carteBruit("bruitfer", "Bruit ferroviaire", "fer"),
  carteBruit("bruitindustrie", "Bruit industriel", "industrie"),
  // PEB : le PLUm est servi en cache (filtre de couches ignoré), d'où le dessin par entités.
  carteLue("peb", "Bruit de l'aéroport (PEB)", NUISANCES, PLUM, [3], classerPeb, "Hors des zones du plan d'exposition au bruit",
    "PEB approuvé le 25 octobre 2019 (date de la donnée), à confirmer auprès de la DGAC", { entites: true, styles: { 3: { rendu: RENDU_PEB } } }),
];

/** Cartes par groupe, dans l'ordre de première apparition : [{ nom, calques }]. */
export function groupesCalques(calques = CALQUES) {
  const groupes = [];
  for (const c of calques) {
    let g = groupes.find((x) => x.nom === c.groupe);
    if (!g) groupes.push(g = { nom: c.groupe, calques: [] });
    g.calques.push(c);
  }
  return groupes;
}

/**
 * Couches d'entités d'un service dessiné par entités, de bas en haut : [{ url, etiquette, style }]
 * (etiquette et style de la sous-couche, ou null). La première sous-couche de `couches` est la plus
 * haute, comme dans la table du service.
 */
export function couchesDessinees(service) {
  return [...service.couches].reverse().map((id) => ({
    url: `${service.url}/${id}`, etiquette: service.etiquettes?.[id] ?? null, style: service.styles?.[id] ?? null,
  }));
}

/** Traits à redessiner par-dessus l'image d'un service, de bas en haut : [{ url, facteur }]. */
export function couchesTraits(service) {
  if (!service.traits) return [];
  const { couches, facteur } = service.traits;
  return [...couches].reverse().map((id) => ({ url: `${service.url}/${id}`, facteur }));
}

/**
 * Requête GetFeature (paramètres du flux URL_GPU) d'une couche du GPU sur toute l'emprise de la
 * Métropole, avec ses champs et sa géométrie. Le GeoJSON est demandé en WGS84, longitude puis latitude
 * (CRS:84, ou `srs` du service) : la GeoJSONLayer du SDK n'accepte que certains membres `crs` et
 * reprojette elle-même en Lambert 93. L'emprise du filtre reste exprimée en Lambert 93.
 */
export function parametresGpu({ gpu, geom = "the_geom", srs = "CRS:84", filtre, champs }) {
  const bbox = `BBOX(${geom},${EMPRISE_METROPOLE.join(",")},'EPSG:2154')`;
  return {
    service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: typeWfs(gpu),
    outputFormat: "application/json", srsName: srs, propertyName: [...champs, geom].join(","),
    cql_filter: filtre ? `(${filtre}) AND ${bbox}` : bbox,
  };
}

/** Type WFS d'un service du flux : `gpu` complet s'il a un préfixe (patrinat_sic:sic), sinon type du GPU (wfs_sup:). */
export function typeWfs(gpu) {
  return gpu.includes(":") ? gpu : `wfs_sup:${gpu}`;
}

/** Ordre de pose sur la carte, de bas en haut (cartes de bruit, opaques, tout en bas ; potentiel solaire juste au-dessus du cadastre, dont le bâti le masquerait). */
export const ORDRE_CARTE = ["bruitroute", "bruitfer", "bruitindustrie", "cadastre", "solaire", "znieff", "natura2000", "continuite", "tvbplum", "spr", "radon", "sismicite", "pprsismique", "argiles", "pprif", "pprmvt", "ppra", "submersion", "ppri", "pprt", "peb", "sites",
  "monuments", "captages", "gaz", "aerien", "electricite", "voiesferrees", "radio", "solspollues", "cavites", "mvt", "icpe", "plum"];

/**
 * Index d'insertion du calque `id` parmi les calques déjà posés : nombre de calques de `affiches`
 * placés sous lui dans ORDRE_CARTE. Les calques restent tout en bas des couches de la carte
 * (sous les projets), quel que soit l'ordre d'allumage.
 */
export function indexCalque(id, affiches) {
  const rang = ORDRE_CARTE.indexOf(id);
  return affiches.filter((autre) => ORDRE_CARTE.indexOf(autre) < rang).length;
}

/** Cartes lues au point touché quand aucune n'est allumée. */
export const CALQUES_PAR_DEFAUT = ["plum", "cadastre"];

/**
 * Cartes lues au point touché : toutes (`tout`, « Lire toutes les cartes » de la fiche), sinon celles
 * allumées, sinon le PLUm et le cadastre : un toucher donne toujours une réponse.
 */
export function calquesALire(allumes, tout) {
  if (tout) return CALQUES.map((c) => c.id);
  return allumes.length ? allumes : CALQUES_PAR_DEFAUT;
}

/** Clé localStorage des calques allumés (valeur : liste JSON d'identifiants de CALQUES). */
export const CLE_CALQUES = "carto-projets.calques";

/** Calques mémorisés allumés, dans l'ordre de CALQUES, sans doublon ; [] si absent ou illisible. */
export function calquesMemorises(stockage) {
  let ids = null;
  try { ids = JSON.parse(stockage?.getItem(CLE_CALQUES)); } catch { /* stockage refusé ou JSON illisible */ }
  if (!Array.isArray(ids)) return [];
  return CALQUES.map((c) => c.id).filter((id) => ids.includes(id));
}

/** Mémorise les calques allumés ; sans effet si le stockage est absent ou refuse l'écriture. */
export function memoriserCalques(stockage, ids) {
  try { stockage?.setItem(CLE_CALQUES, JSON.stringify(ids)); } catch { /* stockage refusé ou plein : choix non retenu */ }
}

export const CLE_SECTIONS = "carto-projets.sections";

/** Sections ouvertes mémorisées (noms de groupe), dans l'ordre de groupesCalques, sans doublon ; [] si absent ou illisible. */
export function sectionsMemorisees(stockage) {
  let noms = null;
  try { noms = JSON.parse(stockage?.getItem(CLE_SECTIONS)); } catch { /* stockage refusé ou JSON illisible */ }
  if (!Array.isArray(noms)) return [];
  return groupesCalques().map((g) => g.nom).filter((nom) => noms.includes(nom));
}

/** Mémorise les sections ouvertes ; sans effet si le stockage est absent ou refuse l'écriture. */
export function memoriserSections(stockage, noms) {
  try { stockage?.setItem(CLE_SECTIONS, JSON.stringify(noms)); } catch { /* stockage refusé ou plein : choix non retenu */ }
}

/** Message d'un calque qui ne se charge pas. */
export function texteCalqueInjoignable(nom) {
  return `Calque ${nom} injoignable.`;
}
