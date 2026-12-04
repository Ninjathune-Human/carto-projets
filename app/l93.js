// Conversions WGS84 et Lambert 93 (EPSG:2154), tuilage L93 de la couche WebGL.
// Conique conforme de Lambert à deux parallèles sécants, ellipsoïde GRS80, sans dépendance.

const A = 6378137;
const F = 1 / 298.257222101;
const E = Math.sqrt(2 * F - F * F);
const PHI0 = 46.5 * Math.PI / 180;
const LAMBDA0 = 3 * Math.PI / 180;
const PHI1 = 49 * Math.PI / 180;
const PHI2 = 44 * Math.PI / 180;
const X0 = 700000;
const Y0 = 6600000;

function m(phi) {
  const s = E * Math.sin(phi);
  return Math.cos(phi) / Math.sqrt(1 - s * s);
}

function t(phi) {
  const s = E * Math.sin(phi);
  return Math.tan(Math.PI / 4 - phi / 2) / Math.pow((1 - s) / (1 + s), E / 2);
}

const N = (Math.log(m(PHI1)) - Math.log(m(PHI2))) / (Math.log(t(PHI1)) - Math.log(t(PHI2)));
const G = m(PHI1) / (N * Math.pow(t(PHI1), N));
const RHO0 = A * G * Math.pow(t(PHI0), N);

/** Longitude et latitude WGS84 (degrés) vers [x, y] en Lambert 93 (mètres). */
export function versL93(lon, lat) {
  const rho = A * G * Math.pow(t(lat * Math.PI / 180), N);
  const theta = N * (lon * Math.PI / 180 - LAMBDA0);
  return [X0 + rho * Math.sin(theta), Y0 + RHO0 - rho * Math.cos(theta)];
}

/** [x, y] en Lambert 93 (mètres) vers longitude et latitude WGS84 (degrés) : inverse de versL93. */
export function versWgs84(x, y) {
  const dx = x - X0;
  const dy = Y0 + RHO0 - y;
  const tt = Math.pow(Math.hypot(dx, dy) / (A * G), 1 / N);
  let phi = Math.PI / 2 - 2 * Math.atan(tt);
  for (let i = 0; i < 20; i++) {
    const s = E * Math.sin(phi);
    const suivant = Math.PI / 2 - 2 * Math.atan(tt * Math.pow((1 - s) / (1 + s), E / 2));
    const ecart = Math.abs(suivant - phi);
    phi = suivant;
    if (ecart < 1e-12) break;
  }
  return [(LAMBDA0 + Math.atan2(dx, dy) / N) * 180 / Math.PI, phi * 180 / Math.PI];
}

function polygonesGeoJSON(g) {
  if (!g || typeof g !== "object") return [];
  switch (g.type) {
    case "FeatureCollection": return (g.features || []).flatMap(polygonesGeoJSON);
    case "Feature": return polygonesGeoJSON(g.geometry);
    case "GeometryCollection": return (g.geometries || []).flatMap(polygonesGeoJSON);
    case "Polygon": return [g.coordinates];
    case "MultiPolygon": return g.coordinates;
    default: return [];
  }
}

/**
 * Contour GeoJSON (RFC 7946, WGS84 ; Feature, FeatureCollection, Polygon ou MultiPolygon)
 * reprojeté en Lambert 93 : { polygones: [[anneau, ...trous], ...], etendue }.
 */
export function contourL93(geojson) {
  const polygones = polygonesGeoJSON(geojson)
    .map(poly => (poly || [])
      .filter(anneau => Array.isArray(anneau) && anneau.length >= 4)
      .map(anneau => anneau.map(([lon, lat]) => {
        if (!(Math.abs(lon) <= 180 && Math.abs(lat) <= 90)) {
          throw new Error("coordonnées hors WGS84 (GeoJSON RFC 7946 attendu)");
        }
        return versL93(lon, lat);
      })))
    .filter(poly => poly.length > 0);
  if (polygones.length === 0) throw new Error("aucun Polygon ni MultiPolygon dans le GeoJSON");
  const etendue = { xmin: Infinity, ymin: Infinity, xmax: -Infinity, ymax: -Infinity };
  for (const poly of polygones) for (const [x, y] of poly[0]) {
    if (x < etendue.xmin) etendue.xmin = x;
    if (y < etendue.ymin) etendue.ymin = y;
    if (x > etendue.xmax) etendue.xmax = x;
    if (y > etendue.ymax) etendue.ymax = y;
  }
  return { polygones, etendue };
}

/** Tuilage L93 : tuiles de 512 px, origine (0, 8 000 000), résolutions 1024 / 2^k m/px, k = 0 à 20. */
export const TUILAGE_L93 = {
  taille: 512,
  origine: [0, 8000000],
  resolutions: Array.from({ length: 21 }, (_, k) => 1024 / 2 ** k),
};

/** Échelle (1/échelle) correspondant à une résolution en m/px, à 96 ppp. */
export function echelleDeResolution(r) {
  return r * 96 / 0.0254;
}
