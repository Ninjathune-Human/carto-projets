// Carte de l'appli en Lambert 93 (EPSG:2154) : SDK ArcGIS 5.x chargé par CDN, sans clé d'API,
// fonds Aérien (WMTS IGN) et Plan (service ArcGIS de la Métropole), contour de la Métropole, voile
// hors Métropole et dézoom limité au contour. Les modules du SDK sont obtenus par $arcgis.import.
//
// Cartes thématiques : services de la Métropole (images ou entités ArcGIS), du Géoportail de
// l'urbanisme (flux WFS de la Géoplateforme, GeoJSON en WGS84 reprojeté en Lambert 93) et de
// Géorisques (BRGM, en Lambert 93 : images du WMS redessinées à la taille de la vue, points du WFS).
//
// Couches, de bas en haut : fond (carte.basemap), calques (ordre d'ORDRE_CARTE, afficherCalque),
// couches ajoutées par ajouterCouche (projets), repère (poserRepere), emprise (tracerEmprise), voile, contour. Ce qui sort de
// la Métropole reste ainsi visible sous le voile.

import { contourL93, TUILAGE_L93 } from "./l93.js";
import { niveauxVue, echelleMini, anneauxVoile } from "./outils.js";
import { CALQUES, URL_GPU, parametresGpu, indexCalque, couchesDessinees, couchesTraits, texteCalqueInjoignable } from "./calques.js";
import { epaissirTraits, traitsSelonEchelle } from "./styles.js";
import { adresseImage, lireImage, verifierImage, chargerPoints, chargerInstallations } from "./georisques.js";
import { barreEchelle, echelleEcran } from "./note.js";
import {
  FONDS, fondMemorise, memoriserFond, texteFondInjoignable, texteChargementFond, issueChoixFond, sousDelai, DELAI_FOND_MS,
} from "./fonds.js";

// Version épinglée du SDK : seul endroit où elle figure.
const VERSION_SDK = "5.2";
const SDK = `https://js.arcgis.com/${VERSION_SDK}/`;

// Relatif à la page (index.html à la racine du site) ; écrit au déploiement, jamais versionné.
const CHEMIN_CONTOUR = "./data/limite_metropole.geojson";
const SR = { wkid: 2154 };
const NICE = [1043452.727, 6298612.153];
const ECHELLE_SANS_CONTOUR = 250000;
const ECHELLE_TRAIT_MAX = 564.248588;   // 6 px à cette échelle et plus près (ex-niveau 20 Web Mercator)
const TRAIT_MIN_PT = 1.125;             // 1,5 px à l'échelle minimale
const TRAIT_MAX_PT = 4.5;               // 6 px
const COULEUR_CONTOUR = "#1c1c1a";

// Cadre du voile : 4 × 4 tuiles du niveau 0 du tuilage L93 à partir de son origine (0, 8 000 000),
// soit 4 × 512 px × 1 024 m/px = 2 097 152 m de côté. Il couvre la France métropolitaine et bien
// au-delà : son bord n'est jamais visible depuis la Métropole à l'échelle minimale.
const COTE_VOILE = 4 * TUILAGE_L93.taille * TUILAGE_L93.resolutions[0];
const CADRE_VOILE = {
  xmin: TUILAGE_L93.origine[0],
  ymin: TUILAGE_L93.origine[1] - COTE_VOILE,
  xmax: TUILAGE_L93.origine[0] + COTE_VOILE,
  ymax: TUILAGE_L93.origine[1],
};

const MSG_CONTOUR_ABSENT = "Contour absent";

const variableCss = (nom, defaut) => getComputedStyle(document.documentElement).getPropertyValue(nom).trim() || defaut;
const couleurFond = () => variableCss("--fond", "#f7f6f2");

// localStorage peut lever dès son accès (stockage désactivé, navigation privée).
export function stockageLocal() {
  try { return globalThis.localStorage; } catch { return undefined; }
}

function attendre(ms) { return new Promise(r => setTimeout(r, ms)); }

function chargerSdk() {
  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = SDK + "esri/themes/light/main.css";
  document.head.append(style);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "module";
    script.src = SDK;
    script.onload = async () => {
      for (let i = 0; i < 100 && typeof globalThis.$arcgis?.import !== "function"; i++) await attendre(50);
      if (typeof globalThis.$arcgis?.import === "function") resolve(globalThis.$arcgis);
      else reject(new Error("$arcgis.import absent"));
    };
    script.onerror = () => reject(new Error("js.arcgis.com injoignable"));
    document.head.append(script);
  });
}

/** Contour de la Métropole en Lambert 93 ({ polygones, etendue }), ou null s'il manque ou est illisible. */
async function chargerContour(onMessage) {
  let reponse = null;
  try { reponse = await fetch(CHEMIN_CONTOUR, { cache: "no-cache" }); } catch { /* hors ligne */ }
  if (!reponse || !reponse.ok) {
    onMessage("contour", MSG_CONTOUR_ABSENT, true);
    return null;
  }
  try {
    return contourL93(await reponse.json());
  } catch (e) {
    onMessage("contour", "Contour illisible : " + e.message, true);
    return null;
  }
}

function renduContour(echelleMin) {
  return {
    type: "simple",
    symbol: { type: "simple-line", color: COULEUR_CONTOUR, width: TRAIT_MIN_PT, cap: "round", join: "round" },
    visualVariables: [{
      type: "size",
      valueExpression: "$view.scale",
      stops: [
        { value: ECHELLE_TRAIT_MAX, size: TRAIT_MAX_PT },
        { value: echelleMin, size: TRAIT_MIN_PT },
      ],
    }],
  };
}

/**
 * Crée la carte dans conteneur (élément DOM).
 * onMessage(cle, texte, alerte) : messages à afficher, clés « sdk », « fond », « contour »,
 * « calque-<id> » (un par carte de CALQUES) ; un texte null efface la clé.
 * onFond(id) : fond à l'écran à l'issue d'un choix (« aerien », « plan », null si aucun).
 * Rend { vue, carte, cadrer(emprise), ajouterCouche(couche), choisirFond(id), afficherCalque(id, allume),
 * poserRepere(point), tracerEmprise(trace), reunirAnneaux(liste), elargirAnneaux(anneaux, distance), versEcran(point), versCarte(ecran), modules } quand la
 * vue est prête ; rejette si le SDK ou la vue est indisponible (le message « sdk » est déjà donné).
 * - cadrer([xmin, ymin, xmax, ymax]) : emprise en Lambert 93, avec 10 % de marge ;
 * - ajouterCouche(couche) : au-dessus du fond et des calques, sous le repère, le voile et le contour ;
 * - choisirFond(id) : « aerien » ou « plan » ; garde le centre et l'échelle, mémorise le choix une fois
 *   le fond chargé ; un fond qui échoue ou ne répond pas en DELAI_FOND_MS laisse à l'écran le fond qui
 *   y était ; rend une promesse de booléen (fond affiché ou non), jamais rejetée ;
 * - afficherCalque(id, allume) : un identifiant de CALQUES. Allumer charge
 *   tous les services du calque ensemble sous DELAI_FOND_MS, ne garde de chacun que les sous-couches
 *   retenues (`couches`) et pose le calque, en groupe de couches, tout en bas des couches de la carte
 *   (sous les projets), dans l'ordre d'ORDRE_CARTE quel que soit l'ordre d'allumage, puis efface le message
 *   « calque-<id> » et rend true une fois créées la vue du groupe et celles de ses services. Un échec (délai, erreur du service ou de sa vue) retire le calque,
 *   donne le message « calque-<id> » en alerte et rend false, le fond restant intact. Éteindre le
 *   retire (et abandonne un chargement en cours), efface le message et rend true. Seule la dernière
 *   demande pour un calque compte. Rend une promesse de booléen, jamais rejetée ;
 * - poserRepere([x, y] | null) : un seul repère (point plein, liseré clair) en Lambert 93, au-dessus
 *   des projets et sous le voile ; null le retire ;
 * - tracerEmprise({ anneaux, anneauChoisi, sommets, parcelles, edition, poignees, milieux, sommetChoisi }) : emprise
 *   de l'étude ouverte, au-dessus du repère : contour rouge de 2 px (anneaux, un ou plusieurs polygones), aplat
 *   rouge à 15 % des parcelles, polygone en cours de dessin en pointillé avec ses sommets, le premier cerclé en
 *   modification ; en modification aussi, poignées des sommets des polygones (poignees), petites poignées
 *   creuses au milieu des côtés (milieux), sommet sélectionné cerclé (sommetChoisi), polygone sélectionné en
 *   aplat et contour épaissi (anneauChoisi) ; sans argument : efface ;
 * - reunirAnneaux(listeAnneaux) : réunion de polygones Lambert 93, [] pour une liste vide ;
 * - elargirAnneaux(anneaux, distance) : emprise élargie de `distance` m, un seul polygone ;
 * - creerMesureur(anneaux) : mesurer(géométrie) → { aire?, distance?, vers? } par rapport à l'emprise ;
 * - creerCapture() : carte cachée de 1 600 × 1 000 px pour les vues de la note, { capturer({ fond, calque,
 *   anneaux, cadre, echelle, signal }) -> JPEG (Uint8Array) ou null, detruire() } ;
 * - versEcran([x, y]) : position à l'écran en pixels, ou null ;
 * - versCarte([x, y]) : position à l'écran en pixels vers Lambert 93, ou null ;
 * - modules : { Layer, BaseLayerViewGL2D, TileInfo } pour la couche des projets.
 */
export async function creerCarte({ conteneur, onMessage = () => {}, onFond = () => {} }) {
  const promesseContour = chargerContour(onMessage);
  onMessage("sdk", `Chargement du SDK ArcGIS ${VERSION_SDK}…`);
  // Chargement du SDK et de ses modules : un échec de l'un ou de l'autre donne la même alerte.
  let modules;
  try {
    const arcgis = await chargerSdk();
    modules = await arcgis.import([
      "@arcgis/core/Map.js",
      "@arcgis/core/views/MapView.js",
      "@arcgis/core/Basemap.js",
      "@arcgis/core/Graphic.js",
      "@arcgis/core/layers/GraphicsLayer.js",
      "@arcgis/core/layers/FeatureLayer.js",
      "@arcgis/core/layers/GeoJSONLayer.js",
      "@arcgis/core/geometry/Polygon.js",
      "@arcgis/core/geometry/Polyline.js",
      "@arcgis/core/geometry/Point.js",
      "@arcgis/core/geometry/Extent.js",
      "@arcgis/core/layers/WMTSLayer.js",
      "@arcgis/core/layers/MapImageLayer.js",
      "@arcgis/core/layers/GroupLayer.js",
      "@arcgis/core/layers/Layer.js",
      "@arcgis/core/views/2d/layers/BaseLayerViewGL2D.js",
      "@arcgis/core/layers/support/TileInfo.js",
      "@arcgis/core/layers/BaseDynamicLayer.js",
      "@arcgis/core/geometry/operators/unionOperator.js",
      "@arcgis/core/geometry/operators/bufferOperator.js",
      "@arcgis/core/geometry/operators/intersectionOperator.js",
      "@arcgis/core/geometry/operators/areaOperator.js",
      "@arcgis/core/geometry/operators/distanceOperator.js",
      "@arcgis/core/geometry/operators/proximityOperator.js",
      "@arcgis/core/geometry/operators/simplifyOperator.js",
    ]);
  } catch (e) {
    onMessage("sdk", `SDK ArcGIS injoignable (${e?.message ?? e}) : carte indisponible`, true);
    throw e;
  }
  const [
    EsriMap, MapView, Basemap, Graphic, GraphicsLayer, FeatureLayer, GeoJSONLayer,
    Polygon, Polyline, Point, Extent, WMTSLayer, MapImageLayer, GroupLayer, Layer, BaseLayerViewGL2D, TileInfo, BaseDynamicLayer, unionOperator, bufferOperator,
    intersectionOperator, areaOperator, distanceOperator, proximityOperator, simplifyOperator,
  ] = modules;

  const carte = new EsriMap();
  // Couches posées au-dessus de celles d'ajouterCouche, de bas en haut.
  const dessus = [];
  // Repère du point touché : juste au-dessus des projets, sous le voile et le contour.
  const coucheRepere = new GraphicsLayer({ title: "Repère", listMode: "hide" });
  dessus.push(coucheRepere);
  // Emprise de l'étude ouverte : au-dessus du repère, sous le voile et le contour.
  const coucheEmprise = new GraphicsLayer({ title: "Emprise", listMode: "hide" });
  dessus.push(coucheEmprise);

  const contour = await promesseContour;
  const tailleVue = () => [Math.max(1, conteneur.clientWidth), Math.max(1, conteneur.clientHeight)];
  let calculerEchelle = null;
  let echelle = null;
  let trait = null;
  let contrainte = null;
  if (contour) {
    const { etendue, polygones } = contour;
    calculerEchelle = () => echelleMini(etendue.xmax - etendue.xmin, etendue.ymax - etendue.ymin, ...tailleVue());
    echelle = calculerEchelle();
    // Centre de la vue borné au rectangle de la Métropole : borné au contour exact (polygone dentelé,
    // littoral compris), le déplacement se bloquait dès que le centre touchait le bord (constaté le
    // 6 décembre 2026). Le voile montre ce qui est hors Métropole.
    contrainte = new Extent({ ...etendue, spatialReference: SR });
    dessus.push(new GraphicsLayer({
      title: "Voile hors Métropole",
      graphics: [new Graphic({
        geometry: new Polygon({ rings: anneauxVoile(polygones, CADRE_VOILE), spatialReference: SR }),
        symbol: { type: "simple-fill", color: [255, 255, 255, 0.5], outline: { color: [0, 0, 0, 0], width: 0 } },
      })],
    }));
    trait = new FeatureLayer({
      title: "Contour de la Métropole",
      source: [new Graphic({
        geometry: new Polyline({ paths: polygones.flat(), spatialReference: SR }),
        attributes: { ObjectID: 1 },
      })],
      fields: [{ name: "ObjectID", type: "oid" }],
      objectIdField: "ObjectID",
      geometryType: "polyline",
      spatialReference: SR,
      renderer: renduContour(echelle),
      popupEnabled: false,
      legendEnabled: false,
    });
    dessus.push(trait);
  }
  carte.addMany(dessus);

  const centre = contour
    ? [(contour.etendue.xmin + contour.etendue.xmax) / 2, (contour.etendue.ymin + contour.etendue.ymax) / 2]
    : NICE;
  // Niveaux de zoom explicites (tuilage L93, plus un niveau à l'échelle minimale) : la vue les aurait
  // sinon de la couche des projets une fois ajoutée (ni le WMTS ni le MapImageLayer n'en donnent),
  // l'échelle minimale serait arrondie à un niveau L93, et la plage de zoom dépendrait du moment.
  const vue = new MapView({
    container: conteneur,
    map: carte,
    spatialReference: SR,
    center: new Point({ x: centre[0], y: centre[1], spatialReference: SR }),
    scale: echelle ?? ECHELLE_SANS_CONTOUR,
    background: { color: couleurFond() },
    constraints: contour
      ? { geometry: contrainte, minScale: echelle, lods: niveauxVue(echelle), rotationEnabled: false, snapToZoom: false }
      : { lods: niveauxVue(null), rotationEnabled: false, snapToZoom: false },
  });
  try { vue.ui.move("zoom", "bottom-right"); } catch { /* interface par défaut absente */ }

  // ------------------------------------------------------------ fonds
  const fondsCharges = new Map(); // id -> Basemap dont la couche se charge ou est chargée
  let jeton = 0;
  let fondAffiche = null; // id du fond à l'écran (carte.basemap), null si aucun

  function creerCoucheFond(fond) {
    if (fond.type === "wmts") {
      // La Géoplateforme ne sert ses capacités qu'en KVP : sans serviceMode, le SDK essaie d'abord
      // l'adresse RESTful, en vain. Le jeu de tuiles est choisi par la vue, selon son repère (2154).
      return new WMTSLayer({
        url: fond.url,
        serviceMode: "KVP",
        activeLayer: { id: fond.couche },
        copyright: fond.attribution,
      });
    }
    return new MapImageLayer({ url: fond.url, copyright: fond.attribution });
  }

  const estDuFond = couche => !!carte.basemap && carte.basemap.baseLayers.includes(couche);

  // Le fond affiché reste à l'écran, sauf si c'est lui qui échoue.
  function fondRefuse(fond) {
    fondsCharges.delete(fond.id); // une couche en échec ne se recharge pas : nouvel essai au prochain choix
    fondAffiche = issueChoixFond(fondAffiche, fond.id, false).affiche;
    if (fondAffiche === null) carte.basemap = null;
    onMessage("fond", texteFondInjoignable(fond.nom), true);
    onFond(fondAffiche);
  }

  async function choisirFond(id) {
    const fond = FONDS.find(f => f.id === id);
    if (!fond) return false;
    const essai = ++jeton;
    let fondCarte = fondsCharges.get(fond.id);
    if (!fondCarte) {
      fondCarte = new Basemap({ baseLayers: [creerCoucheFond(fond)], title: fond.nom });
      fondsCharges.set(fond.id, fondCarte);
    }
    const couche = fondCarte.baseLayers.at(0);
    // Remplace un éventuel message d'échec.
    onMessage("fond", couche.loaded ? null : texteChargementFond(fond.nom));
    try {
      // Un service qui ne répond pas est abandonné au bout de DELAI_FOND_MS : le SDK cesse d'attendre
      // la couche quand le signal est interrompu.
      await sousDelai(signal => couche.load({ signal }), DELAI_FOND_MS);
      // Deux échecs que le SDK ne signale pas : couche absente du WMTS (il prendrait la première du
      // service) et couche sans jeu de tuiles dans le repère de la vue (sa vue resterait suspendue).
      if (fond.type === "wmts" && (couche.activeLayer?.id !== fond.couche
        || !couche.activeLayer.tileMatrixSets?.some(t => t.tileInfo?.spatialReference?.equals(vue.spatialReference)))) {
        throw new Error("couche Lambert 93 absente du service");
      }
    } catch {
      if (essai === jeton) {
        couche.cancelLoad(); // délai dépassé : requêtes abandonnées (sans effet sur une couche chargée ou en échec)
        fondRefuse(fond);
      } else if (fondsCharges.get(fond.id) === fondCarte) fondsCharges.delete(fond.id);
      return false;
    }
    if (essai !== jeton) return false;
    // Repère et niveaux de zoom de la vue sont fixés : changer de fond garde le centre et l'échelle.
    carte.basemap = fondCarte;
    const issue = issueChoixFond(fondAffiche, fond.id, true);
    fondAffiche = issue.affiche;
    memoriserFond(stockageLocal(), issue.memoriser);
    onMessage("fond", null);
    onFond(fondAffiche);
    return true;
  }

  vue.on("layerview-create-error", ev => {
    const calque = calqueDeCouche(ev.layer);
    if (calque) { calqueRefuse(calque); return; }
    if (!estDuFond(ev.layer)) return; // les autres couches sont suivies par l'appelant
    const fond = FONDS.find(f => fondsCharges.get(f.id)?.baseLayers.includes(ev.layer));
    if (fond) fondRefuse(fond);
  });

  // ------------------------------------------------------------ calques
  // id -> { services: couches de la carte (MapImageLayer, FeatureLayer, GeoJSONLayer ou image de Géorisques), groupe: GroupLayer | null } ;
  // groupe reste null tant que les couches se chargent, puis c'est lui qui figure dans carte.layers.
  const calquesPoses = new Map();
  const jetonsCalques = new Map(); // id -> numéro de la dernière demande
  const calqueDe = id => CALQUES.find(c => c.id === id);
  const idsAffiches = () => CALQUES.map(c => c.id).filter(id => {
    const groupe = calquesPoses.get(id)?.groupe;
    return groupe && carte.layers.includes(groupe);
  });

  // Texte affiché sur la carte (noms des monuments et des sites, libellés des zones PT1 et PT2) :
  // une expression Arcade, ou à défaut la valeur du champ.
  const etiquetteDe = ({ champ, expression, couleur, echelleMax }) => ({
    labelExpressionInfo: { expression: expression ?? `$feature.${champ}` },
    labelPlacement: "always-horizontal",
    ...(echelleMax ? { minScale: echelleMax } : {}),
    symbol: { type: "text", color: couleur, haloColor: [255, 255, 255, 1], haloSize: 1, font: { size: 9, weight: "bold" } },
  });
  const optionsEntites = { popupEnabled: false, legendEnabled: false, listMode: "hide" };
  // couche -> réglage de son rendu une fois le rendu du service chargé (voir styles.js)
  const ajustements = new WeakMap();
  // couche -> préparation après son chargement, sous le même délai (signal) : contrôle de l'image ou
  // lecture des points d'une carte de Géorisques ; un échec vaut calque injoignable.
  const preparations = new WeakMap();
  const lireAdresse = (...a) => fetch(...a);

  // Image d'une carte de Géorisques : demandée aux échelles que le serveur dessine (adresseImage), puis
  // redessinée à la taille de la vue, agrandie (donc floue) plus près que le serveur ne dessine.
  const ImageGeorisques = BaseDynamicLayer.createSubclass({
    properties: { service: null },
    async fetchImage(etendue, largeur, hauteur, options) {
      const { adresse } = adresseImage(this.service, [etendue.xmin, etendue.ymin, etendue.xmax, etendue.ymax], largeur, hauteur);
      const image = await createImageBitmap(await lireImage(lireAdresse, adresse, options?.signal, DELAI_FOND_MS));
      const toile = document.createElement("canvas");
      toile.width = largeur;
      toile.height = hauteur;
      toile.getContext("2d").drawImage(image, 0, 0, largeur, hauteur);
      image.close();
      return toile;
    },
  });

  // Couches d'une carte, de bas en haut. Un service de Géorisques donne son image (styles du serveur,
  // contrôlée par une image de 1 pixel) ou ses points (source locale remplie après chargement, par pages
  // du WFS, ou par l'API pour les installations classées). Un service du GPU donne une couche GeoJSON (type de géométrie fixé) lue sur le flux WFS
  // de la Géoplateforme (WGS84, reprojetée en Lambert 93 par le SDK), dessinée avec le rendu réglé du service (épaisseur des traits
  // selon l'échelle s'il a des paliers) et, s'il en a une, le nom des éléments en étiquette. Pour les
  // services de la Métropole : un service dessiné par entités (son serveur ignore le filtre de couches
  // de l'export) donne une couche d'entités par sous-couche retenue, symbolisée par le service sauf
  // style réglé ; les autres donnent l'image du service (limitée à ses sous-couches si seules), puis
  // ses traits épaissis s'il en a.
  function creerServicesCalque(calque) {
    const credit = calque.attribution ? { copyright: calque.attribution } : {};
    return calque.services.flatMap(service => {
      if (service.image) {
        const couche = new ImageGeorisques({ service, ...credit, listMode: "hide" });
        preparations.set(couche, signal => verifierImage(lireAdresse, service, signal));
        return [couche];
      }
      if (service.points || service.installations) {
        const couche = new FeatureLayer({
          source: [], fields: [{ name: "oid", type: "oid" }], objectIdField: "oid", geometryType: "point", spatialReference: SR,
          renderer: service.rendu, ...credit, ...optionsEntites,
        });
        preparations.set(couche, async signal => {
          const points = await (service.installations ? chargerInstallations : chargerPoints)(lireAdresse, service, signal);
          const addFeatures = points.map(([x, y]) => new Graphic({ geometry: new Point({ x, y, spatialReference: SR }) }));
          const { addFeatureResults } = await couche.applyEdits({ addFeatures });
          if (addFeatureResults.some(r => r.error)) throw new Error("points non ajoutés");
        });
        return [couche];
      }
      if (service.gpu) return [new GeoJSONLayer({
        url: URL_GPU, customParameters: parametresGpu(service), spatialReference: SR, outFields: ["*"],
        // Type fixé d'après le suffixe du type WFS (_l : lignes), pour qu'une réponse vide ne fasse pas échouer le chargement.
        geometryType: service.gpu.endsWith("_l") ? "polyline" : "polygon",
        ...credit, ...optionsEntites,
        renderer: service.paliers ? traitsSelonEchelle(structuredClone(service.rendu), service.paliers, service.surfacique) : service.rendu,
        ...(service.etiquette ? { labelsVisible: true, labelingInfo: [etiquetteDe(service.etiquette)] } : {}),
      })];
      if (service.entites) return couchesDessinees(service).map(({ url, etiquette, style }) => {
        const couche = new FeatureLayer({
          url, ...credit, ...optionsEntites,
          ...(style?.rendu ? { renderer: style.rendu } : {}),
          ...(etiquette ? { outFields: [etiquette.champ], labelsVisible: true, labelingInfo: [etiquetteDe(etiquette)] } : {}),
        });
        if (style?.paliers) ajustements.set(couche, rendu => traitsSelonEchelle(rendu, style.paliers, style.surfacique));
        return couche;
      });
      const traits = couchesTraits(service).map(({ url, facteur }) => {
        const couche = new FeatureLayer({ url, ...credit, ...optionsEntites });
        ajustements.set(couche, rendu => epaissirTraits(rendu, facteur));
        return couche;
      });
      // seules : image limitée aux sous-couches de la carte ; le SDK liste ses sous-couches de bas en
      // haut, couches de haut en bas (dans l'ordre inverse, la demande reste un simple layers=show).
      const sousCouches = service.seules ? { sublayers: [...(service.dessinees ?? service.couches)].reverse().map((id) => ({ id })) } : {};
      return [new MapImageLayer({ url: service.url, ...credit, ...sousCouches }), ...traits];
    });
  }

  // Retire le calque de la carte et l'oublie (abandonne le chargement de ses services s'il est en cours).
  function retirerCalque(id) {
    const pose = calquesPoses.get(id);
    if (!pose) return;
    calquesPoses.delete(id);
    for (const service of pose.services) service.cancelLoad(); // sans effet sur un service chargé ou en échec
    if (pose.groupe) carte.remove(pose.groupe);
  }

  function calqueRefuse(calque) {
    retirerCalque(calque.id);
    onMessage("calque-" + calque.id, texteCalqueInjoignable(calque.nom), true);
  }

  async function afficherCalque(id, allume) {
    const calque = calqueDe(id);
    if (!calque) return false;
    const essai = (jetonsCalques.get(id) ?? 0) + 1;
    jetonsCalques.set(id, essai);
    const cle = "calque-" + id;
    if (!allume) {
      retirerCalque(id);
      onMessage(cle, null);
      return true;
    }
    const existant = calquesPoses.get(id)?.groupe;
    if (existant && carte.layers.includes(existant)) { // déjà posé : rien à refaire
      onMessage(cle, null);
      return true;
    }
    retirerCalque(id); // chargement antérieur supplanté
    const services = creerServicesCalque(calque);
    const pose = { services, groupe: null };
    calquesPoses.set(id, pose);
    try {
      await sousDelai(signal => Promise.all(services.map(s => s.load({ signal }).then(() => preparations.get(s)?.(signal)))), DELAI_FOND_MS);
    } catch {
      if (essai !== jetonsCalques.get(id)) { for (const s of services) s.cancelLoad(); return false; }
      calqueRefuse(calque);
      return false;
    }
    if (essai !== jetonsCalques.get(id)) return false;
    for (const s of services) {
      const ajuster = ajustements.get(s);
      if (ajuster && s.renderer) s.renderer = ajuster(s.renderer.clone());
    }
    const groupe = new GroupLayer({ layers: services, opacity: calque.opacite, title: calque.nom, listMode: "hide" });
    pose.groupe = groupe;
    carte.add(groupe, indexCalque(id, idsAffiches()));
    // Affiché seulement une fois créées la vue du groupe et celles de ses services (la vue du groupe
    // n'attend pas celles de ses enfants) : une erreur de vue vaut échec (le gestionnaire de
    // layerview-create-error a pu retirer le calque et donner le message avant ce rejet).
    try {
      await sousDelai(() => Promise.all([groupe, ...services].map(c => vue.whenLayerView(c))), DELAI_FOND_MS);
    } catch {
      if (essai === jetonsCalques.get(id) && calquesPoses.get(id) === pose) calqueRefuse(calque);
      return false;
    }
    if (essai !== jetonsCalques.get(id) || calquesPoses.get(id) !== pose) return false;
    onMessage(cle, null);
    return true;
  }

  // Un calque dont la vue échoue une fois posé (celle du groupe ou de l'un de ses services) est
  // retiré comme un calque qui ne se charge pas.
  function calqueDeCouche(couche) {
    return CALQUES.find(c => {
      const pose = calquesPoses.get(c.id);
      return couche && pose && (pose.groupe === couche || pose.services.includes(couche));
    });
  }

  // ------------------------------------------------------------ repère
  function poserRepere(point) {
    coucheRepere.removeAll();
    if (!point) return;
    coucheRepere.add(new Graphic({
      geometry: new Point({ x: point[0], y: point[1], spatialReference: SR }),
      // Tailles en points : 9 pt font 12 px.
      symbol: {
        type: "simple-marker",
        style: "circle",
        size: 9,
        color: variableCss("--encre", COULEUR_CONTOUR),
        outline: { color: couleurFond(), width: 1.5 },
      },
    }));
  }

  // ------------------------------------------------------------ emprise
  const ROUGE = [211, 47, 47];
  const polygone = anneaux => new Polygon({ rings: anneaux, spatialReference: SR });

  const poignee = (geometry, symbol) => coucheEmprise.add(new Graphic({ geometry, symbol: { type: "simple-marker", style: "circle", ...symbol } }));
  const point = ([x, y]) => new Point({ x, y, spatialReference: SR });

  // anneaux : polygones fermés ; anneauChoisi : rang du polygone sélectionné (-1 : aucun) ; sommets : tracé en
  // cours ; poignees : sommets des polygones ; milieux : milieux des côtés ; sommetChoisi : sommet sélectionné.
  function tracerEmprise({
    anneaux = [], anneauChoisi = -1, sommets = [], parcelles = [], edition = false, poignees = [], milieux = [], sommetChoisi = null,
  } = {}) {
    coucheEmprise.removeAll();
    for (const p of parcelles) {
      if (!p.anneaux?.length) continue;
      coucheEmprise.add(new Graphic({
        geometry: polygone(p.anneaux),
        symbol: { type: "simple-fill", color: [...ROUGE, 0.15], outline: { color: [...ROUGE, 0.6], width: 0.75 } },
      }));
    }
    if (anneaux.length) {
      // 1,5 pt font 2 px ; polygone sélectionné, par-dessus : aplat et 3 px.
      coucheEmprise.add(new Graphic({
        geometry: polygone(anneaux),
        symbol: { type: "simple-fill", color: [0, 0, 0, 0], outline: { color: ROUGE, width: 1.5 } },
      }));
      if (anneaux[anneauChoisi]) {
        coucheEmprise.add(new Graphic({
          geometry: polygone([anneaux[anneauChoisi]]),
          symbol: { type: "simple-fill", color: [...ROUGE, 0.18], outline: { color: ROUGE, width: 2.25 } },
        }));
      }
    }
    if (sommets.length > 1) {
      coucheEmprise.add(new Graphic({
        geometry: new Polyline({ paths: [sommets], spatialReference: SR }),
        symbol: { type: "simple-line", color: ROUGE, width: 1.5, style: "dash" },
      }));
    }
    // Milieux des côtés, sous les sommets : 6 pt, creux.
    for (const m of milieux) poignee(point(m), { size: 6, color: couleurFond(), outline: { color: ROUGE, width: 1.5 } });
    sommets.forEach((s, i) => {
      // Premier sommet cerclé : on le touche pour fermer.
      if (i === 0 && edition && sommets.length >= 3) poignee(point(s), { size: 18, color: [0, 0, 0, 0], outline: { color: ROUGE, width: 1.5 } });
      poignee(point(s), { size: 9, color: ROUGE, outline: { color: couleurFond(), width: 1.5 } });
    });
    for (const s of poignees) poignee(point(s), { size: 9, color: ROUGE, outline: { color: couleurFond(), width: 1.5 } });
    // Sommet sélectionné : cerclé de 14 pt.
    if (sommetChoisi) poignee(point(sommetChoisi), { size: 14, color: [0, 0, 0, 0], outline: { color: ROUGE, width: 2.25 } });
  }

  // Réunion de polygones Lambert 93 (listes d'anneaux) ; [] si la liste est vide.
  function reunirAnneaux(listeAnneaux) {
    const polygones = listeAnneaux.filter(a => a?.length).map(polygone);
    if (polygones.length === 0) return [];
    if (polygones.length === 1) return polygones[0].rings;
    return unionOperator.executeMany(polygones)?.rings ?? [];
  }

  // Emprise élargie de `distance` m (un seul polygone, écart au tampon exact de 1 m au plus) ; [] si vide.
  function elargirAnneaux(anneaux, distance) {
    if (!anneaux.length) return [];
    const [tampon] = bufferOperator.bufferExecuteMany([polygone(anneaux)], [distance], { union: true, maxDeviation: 1 });
    return tampon?.rings ?? [];
  }

  // Mesureur d'une emprise (anneaux Lambert 93) : mesurer({ rings } | { paths } | { x, y }) rend, par rapport
  // à elle, { aire } (m² communs, pour un polygone), { distance } (m, 0 si la géométrie la touche) et, à
  // distance, { vers } (vecteur du centre de l'emprise au point le plus proche de la géométrie). Un polygone
  // mal orienté ou qui se recoupe est d'abord simplifié.
  function creerMesureur(anneaux) {
    const simple = g => (simplifyOperator.isSimple(g) ? g : simplifyOperator.execute(g));
    const emprise = simple(polygone(anneaux));
    const centre = emprise.centroid ?? emprise.extent.center;
    return (g) => {
      const geometrie = g?.rings ? simple(polygone(g.rings))
        : g?.paths ? new Polyline({ paths: g.paths, spatialReference: SR })
          : typeof g?.x === "number" ? new Point({ x: g.x, y: g.y, spatialReference: SR }) : null;
      if (!geometrie) return {};
      const distance = distanceOperator.execute(geometrie, emprise);
      if (!Number.isFinite(distance)) return {}; // géométrie vide (anneau dégénéré après généralisation)
      const mesure = { distance };
      if (g.rings) {
        const commun = intersectionOperator.execute(geometrie, emprise);
        mesure.aire = commun ? Math.abs(areaOperator.execute(commun)) : 0;
      }
      if (mesure.distance > 0) {
        const proche = g.rings || g.paths ? proximityOperator.getNearestCoordinate(geometrie, centre).coordinate : geometrie;
        mesure.vers = [proche.x - centre.x, proche.y - centre.y];
      }
      return mesure;
    };
  }

  // ------------------------------------------------------------ prise de vue (note d'enjeux)
  // Carte cachée hors de l'écran, de 1 600 × 1 000 px : la carte de l'écran ne bouge pas. Calques chargés
  // comme à l'écran (préparations, ajustements des rendus). Pour chaque vue, la carte est d'abord cadrée,
  // puis reçoit un fond et un calque neufs : un fond Plan gardé d'une vue à l'autre n'était plus redemandé
  // au serveur après sa première image (constaté le 6 décembre 2026 : vues élargies sans fond).
  async function creerCapture() {
    const [L, H] = [1600, 1000];
    const boite = document.createElement("div");
    boite.setAttribute("aria-hidden", "true");
    Object.assign(boite.style, { position: "fixed", left: "-20000px", top: "0", width: `${L}px`, height: `${H}px`, pointerEvents: "none" });
    document.body.append(boite);
    const carteVue = new EsriMap();
    const trace = new GraphicsLayer({ listMode: "hide" });
    const vueCapture = new MapView({
      container: boite, map: carteVue, spatialReference: SR,
      center: new Point({ x: NICE[0], y: NICE[1], spatialReference: SR }), scale: 5000,
      background: { color: [255, 255, 255, 1] },
      constraints: { rotationEnabled: false, snapToZoom: false },
      ui: { components: [] },
    });
    try {
      await sousDelai(() => vueCapture.when(), DELAI_FOND_MS);
    } catch (err) {
      vueCapture.destroy();
      boite.remove();
      throw err;
    }
    const annule = signal => { if (signal?.aborted) throw new DOMException("Production annulée", "AbortError"); };

    // Fin de dessin : la vue reste calme trois relevés de suite (200 ms) avant le délai ; faux sinon.
    async function attendreDessin(signal) {
      const fin = Date.now() + DELAI_FOND_MS;
      await attendre(300);
      for (let calme = 0; Date.now() < fin;) {
        annule(signal);
        calme = vueCapture.updating ? 0 : calme + 1;
        if (calme >= 3) return true;
        await attendre(200);
      }
      return false;
    }

    // Échelle graphique en bas à gauche, échelle numérique, flèche du nord en haut à droite.
    function habiller(g, l, h, echelle) {
      const resolution = vueCapture.resolution * (L / l);
      const barre = barreEchelle(resolution, 260);
      const [x, y] = [24, h - 24];
      g.fillStyle = "rgba(255,255,255,0.88)";
      g.fillRect(x - 12, y - 54, barre.px + 150, 66);
      g.fillStyle = "#1c1c1a";
      g.font = "600 20px system-ui, sans-serif";
      g.textBaseline = "alphabetic";
      g.fillText(`0`, x - 5, y - 22);
      g.fillText(barre.libelle, x + barre.px - g.measureText(barre.libelle).width / 2, y - 22);
      g.fillText(`1:${echelle.toLocaleString("fr-FR")}`, x + barre.px + 24, y - 2);
      for (let i = 0; i < 2; i++) {
        g.fillStyle = i ? "#ffffff" : "#1c1c1a";
        g.fillRect(x + (i * barre.px) / 2, y - 14, barre.px / 2, 10);
      }
      g.strokeStyle = "#1c1c1a";
      g.lineWidth = 2;
      g.strokeRect(x, y - 14, barre.px, 10);
      const [cx, cy] = [l - 56, 64];
      g.fillStyle = "rgba(255,255,255,0.88)";
      g.beginPath(); g.arc(cx, cy, 38, 0, 2 * Math.PI); g.fill();
      g.fillStyle = "#1c1c1a";
      g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx + 12, cy + 12); g.lineTo(cx, cy + 4); g.lineTo(cx - 12, cy + 12); g.closePath(); g.fill();
      g.font = "700 18px system-ui, sans-serif";
      g.fillText("N", cx - g.measureText("N").width / 2, cy + 32);
    }

    // Vue JPEG (Uint8Array) du fond `fond`, du calque `calque` (ou aucun) et du contour de l'emprise,
    // centrée sur `cadre` [xmin, ymin, xmax, ymax] à l'échelle papier 1:`echelle` (vue imprimée sur
    // 17 cm, voir note.js) ; null si la carte ne se
    // charge ou ne se dessine pas dans le délai. Rejette (AbortError) si `signal` est interrompu.
    async function capturer({ fond, calque, anneaux, cadre, echelle, signal }) {
      annule(signal);
      carteVue.removeAll();
      carteVue.basemap = null;
      await vueCapture.goTo({ center: new Point({ x: (cadre[0] + cadre[2]) / 2, y: (cadre[1] + cadre[3]) / 2, spatialReference: SR }), scale: echelleEcran(echelle) }, { animate: false });
      carteVue.basemap = new Basemap({ baseLayers: [creerCoucheFond(FONDS.find(f => f.id === fond))] });
      if (calque) {
        const def = calqueDe(calque);
        const services = creerServicesCalque(def);
        try {
          await sousDelai(s => Promise.all(services.map(c => c.load({ signal: s }).then(() => preparations.get(c)?.(s)))), DELAI_FOND_MS);
        } catch {
          annule(signal);
          return null;
        }
        for (const c of services) {
          const ajuster = ajustements.get(c);
          if (ajuster && c.renderer) c.renderer = ajuster(c.renderer.clone());
        }
        carteVue.add(new GroupLayer({ layers: services, opacity: def.opacite, listMode: "hide" }));
      }
      trace.removeAll();
      trace.add(new Graphic({
        geometry: polygone(anneaux),
        symbol: { type: "simple-fill", color: [0, 0, 0, 0], outline: { color: ROUGE, width: 1.5 } },
      }));
      carteVue.add(trace);
      if (!(await attendreDessin(signal))) return null;
      const { data } = await vueCapture.takeScreenshot({ format: "png", width: L, height: H });
      annule(signal);
      const toile = document.createElement("canvas");
      toile.width = data.width;
      toile.height = data.height;
      const g = toile.getContext("2d");
      g.putImageData(data, 0, 0);
      habiller(g, data.width, data.height, echelle);
      const blob = await new Promise(r => toile.toBlob(r, "image/jpeg", 0.85));
      return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
    }

    return {
      capturer,
      detruire() { vueCapture.destroy(); boite.remove(); },
    };
  }

  // Position à l'écran (px) d'un point Lambert 93, ou null.
  function versEcran([x, y]) {
    const p = vue.toScreen(new Point({ x, y, spatialReference: SR }));
    return p ? [p.x, p.y] : null;
  }

  function versCarte([x, y]) {
    const p = vue.toMap({ x, y });
    return p ? [p.x, p.y] : null;
  }

  try {
    await vue.when();
  } catch (e) {
    onMessage("sdk", "Vue ArcGIS indisponible : " + (e?.message || e), true);
    throw e;
  }
  onMessage("sdk", null);

  // Le fond se charge après la vue : un fond lent ou injoignable ne la retient pas.
  choisirFond(fondMemorise(stockageLocal()));

  // ------------------------------------------------------------ échelle minimale au redimensionnement
  if (contour) {
    let minuterie = 0;
    const ajuster = () => {
      const nouvelle = calculerEchelle();
      if (Math.abs(nouvelle - echelle) <= 1e-9 * echelle) return;
      echelle = nouvelle;
      vue.constraints.lods = niveauxVue(echelle);
      vue.constraints.minScale = echelle;
      trait.renderer = renduContour(echelle);
      if (vue.scale > echelle) vue.scale = echelle;
    };
    new ResizeObserver(() => {
      clearTimeout(minuterie);
      minuterie = setTimeout(ajuster, 200);
    }).observe(conteneur);
  }

  // ------------------------------------------------------------ cadrage et couches
  // Emprise [xmin, ymin, xmax, ymax] en Lambert 93, avec 10 % de marge.
  function cadrer([xmin, ymin, xmax, ymax]) {
    const marge = 0.1 * Math.max(xmax - xmin, ymax - ymin) || 50;
    vue.goTo(new Extent({
      xmin: xmin - marge, ymin: ymin - marge, xmax: xmax + marge, ymax: ymax + marge, spatialReference: SR,
    })).catch(() => { /* animation interrompue */ });
  }

  // Au-dessus du fond, sous le voile et le contour.
  function ajouterCouche(couche) {
    const i = dessus.length ? carte.layers.indexOf(dessus[0]) : -1;
    carte.add(couche, i >= 0 ? i : carte.layers.length);
  }

  return {
    vue, carte, cadrer, ajouterCouche, choisirFond, afficherCalque, poserRepere, tracerEmprise, reunirAnneaux, elargirAnneaux, creerMesureur, versEcran, versCarte,
    creerCapture,
    modules: { Layer, BaseLayerViewGL2D, TileInfo },
  };
}
