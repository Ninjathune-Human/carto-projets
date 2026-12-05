// Dessin des cartes de Géorisques (BRGM) par l'appli : adresses des images (WMS GetMap) ajustées aux
// échelles que le serveur accepte, et lecture par pages des points (WFS GetFeature, Lambert 93).
// Module pur, sans ArcGIS : app/carte.js crée les couches, la lecture au toucher est dans app/lecture.js.

import { EMPRISE_METROPOLE } from "./calques.js";

const L93 = "urn:ogc:def:crs:EPSG::2154";
// Taille de pixel (m) des conventions d'échelle possibles du serveur : 72 dpi (la plus grande) et 96 dpi
// (la plus petite), 0,28 mm entre les deux.
const PIXEL_MAX_M = 0.0254 / 72;
const PIXEL_MIN_M = 0.0254 / 96;
const MARGE = 1.02;
const COTE_MAX_PX = 4096;
// Taille des pages WFS (plafond du serveur), et nombre de pages lues au plus (10 000 points).
const PAGE_WFS = 500;
const PAGES_MAX = 20;
const ERREUR = 1e-6;

// Adresse : base ? paramètres, valeurs encodées par encodeURIComponent (espace en %20, jamais en +).
const adresse = (base, parametres) =>
  `${base}?${Object.entries(parametres).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&")}`;

const getMap = (service, emprise, largeur, hauteur) => adresse(service.image, {
  SERVICE: "WMS", VERSION: "1.3.0", REQUEST: "GetMap", LAYERS: service.couche, STYLES: "", CRS: "EPSG:2154",
  BBOX: emprise.join(","), WIDTH: largeur, HEIGHT: hauteur, FORMAT: "image/png", TRANSPARENT: "TRUE",
});

/**
 * Taille [largeur, hauteur] de l'image à demander pour l'emprise [xmin, ymin, xmax, ymax] vue sur
 * largeur × hauteur pixels, pour que l'échelle du serveur reste dans [min, max] quelle que soit sa
 * convention de pixel : plus petite sous min (image à agrandir), plus grande au-delà de max (image à
 * réduire, 4 096 pixels de côté au plus), inchangée entre les deux.
 */
export function dimensionsImage([xmin, , xmax], largeur, hauteur, [min, max]) {
  const resolution = (xmax - xmin) / largeur;
  const rMin = min * PIXEL_MAX_M * MARGE;
  const rMax = max * PIXEL_MIN_M / MARGE;
  if (resolution < rMin) {
    const f = resolution / rMin;
    return [largeur, hauteur].map((n) => Math.max(1, Math.floor(n * f + ERREUR)));
  }
  if (resolution > rMax) {
    const f = Math.min(resolution / rMax, COTE_MAX_PX / Math.max(largeur, hauteur));
    return [largeur, hauteur].map((n) => Math.ceil(n * f - ERREUR));
  }
  return [largeur, hauteur];
}

/** Image d'une carte { image, couche, echelles } pour l'emprise vue : { adresse, largeur, hauteur } demandées. */
export function adresseImage(service, emprise, largeur, hauteur) {
  const [l, h] = dimensionsImage(emprise, largeur, hauteur, service.echelles);
  return { adresse: getMap(service, emprise, l, h), largeur: l, hauteur: h };
}

/**
 * Image (Blob) à l'adresse donnée. Le SDK 5.2 ne transmet pas de signal à fetchImage : sans signal, la
 * demande est abandonnée après `delai` ms, pour qu'une image muette ne fige pas la couche.
 */
export async function lireImage(fetchFn, adresse, signal, delai) {
  const reponse = await fetchFn(adresse, { signal: signal ?? AbortSignal.timeout(delai) });
  if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
  return reponse.blob();
}

/** Contrôle de chargement : image de 1 pixel sur la Métropole ; lève si le serveur ne rend pas une image. */
export async function verifierImage(fetchFn, service, signal) {
  const reponse = await fetchFn(getMap(service, EMPRISE_METROPOLE, 1, 1), { signal });
  if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
  const type = reponse.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) throw new Error(`réponse ${type} au lieu d'une image`);
}

/** Page de points d'une carte { points, couche } à partir de l'objet `debut`, sur l'emprise de la Métropole. */
export function adressePoints(service, debut) {
  return adresse(service.points, {
    SERVICE: "WFS", VERSION: "2.0.0", REQUEST: "GetFeature", TYPENAMES: `ms:${service.couche}`, STARTINDEX: debut, COUNT: PAGE_WFS,
    OUTPUTFORMAT: "application/json; subtype=geojson; charset=utf-8", SRSNAME: L93,
    BBOX: `${EMPRISE_METROPOLE.join(",")},${L93}`,
  });
}

/** Coordonnées [x, y] des points d'une réponse GeoJSON ; autres géométries et coordonnées invalides ignorées. */
export function pointsGeojson(json) {
  return (Array.isArray(json?.features) ? json.features : [])
    .map((f) => (f?.geometry?.type === "Point" ? f.geometry.coordinates : null))
    .filter((c) => Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1]))
    .map(([x, y]) => [x, y]);
}

/**
 * Tous les points d'une carte, page après page jusqu'à une page vide ; lève à la première page en échec
 * ou illisible, et si aucun point n'est lu (la Métropole en compte des centaines : service en panne). Le serveur rend souvent moins de 500 objets par page alors qu'il en reste, puis un corps
 * vide (HTTP 200) une fois la fin passée (relevé du 5 décembre 2026) : seule une page vide arrête.
 */
export async function chargerPoints(fetchFn, service, signal) {
  const points = [];
  for (let page = 0; page < PAGES_MAX; page++) {
    const reponse = await fetchFn(adressePoints(service, page * PAGE_WFS), { signal });
    if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
    const corps = await reponse.text();
    if (!corps.trim()) break;
    const json = JSON.parse(corps);
    if (!Array.isArray(json?.features) || json.features.length === 0) break;
    points.push(...pointsGeojson(json));
  }
  if (points.length === 0) throw new Error("aucun point lu");
  return points;
}
