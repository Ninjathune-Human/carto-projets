// Lecture des cartes sur l'emprise d'une étude (polygone en Lambert 93, anneaux au format ArcGIS :
// contours dans le sens horaire, trous dans l'autre sens) : géométrie plane (simplification, WKT,
// échantillon de points), requêtes et lecture de toutes les cartes. Module pur, sans ArcGIS ; pendant
// de lirePoint (app/lecture.js), dont il reprend les classements.

import { CALQUES, COUCHES_PLUM, URL_GPU, URL_PLUM, typeWfs } from "./calques.js";
import {
  CHAMPS_PARCELLE_GEO, MAX_ENTITES_GPU, lireService, lirePlum, lireGpu, lireParcellesCoupees, requeteGeorisques, corpsGeorisques, mesureSure, lireParCommunes, listeComplete, requeteIdentify,
} from "./lecture.js";
import { DELAI_FOND_MS } from "./fonds.js";
import { CONTRAINTES_RISQUES } from "./risques.js";
import { versWgs84 } from "./l93.js";
import { chargerZonesPlum } from "./reglements-plum.js";
import { completerPrescriptions } from "./prescriptions-doc7.js";
import { chargerCpa } from "./cpa-plum.js";
import { chargerOap, COUCHE_OAP } from "./oap-plum.js";
import { requeteParcellesPlumEmprise, lireParcellesPlum } from "./parcelles-plum.js";

const aireSignee = (anneau) => {
  let s = 0;
  for (let i = 0; i < anneau.length; i++) {
    const [x1, y1] = anneau[i];
    const [x2, y2] = anneau[(i + 1) % anneau.length];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
};

// Distance du point p au segment [a, b].
function distanceSegment([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

// Douglas-Peucker sur une ligne ouverte : premier et dernier points gardés.
function simplifierLigne(points, tolerance) {
  if (points.length < 3) return points;
  let max = -1, k = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = distanceSegment(points[i], points[0], points[points.length - 1]);
    if (d > max) { max = d; k = i; }
  }
  if (max <= tolerance) return [points[0], points[points.length - 1]];
  return [...simplifierLigne(points.slice(0, k + 1), tolerance).slice(0, -1), ...simplifierLigne(points.slice(k), tolerance)];
}

/** Anneaux fermés simplifiés (Douglas-Peucker, `tolerance` en m) ; un anneau réduit à moins de 4 points reste tel quel. */
export function simplifierAnneaux(anneaux, tolerance) {
  return anneaux.map((anneau) => {
    if (anneau.length < 5) return anneau;
    // Coupé au sommet le plus éloigné du premier : deux lignes ouvertes.
    let k = 1, max = -1;
    for (let i = 1; i < anneau.length - 1; i++) {
      const d = Math.hypot(anneau[i][0] - anneau[0][0], anneau[i][1] - anneau[0][1]);
      if (d > max) { max = d; k = i; }
    }
    const resultat = [...simplifierLigne(anneau.slice(0, k + 1), tolerance).slice(0, -1), ...simplifierLigne(anneau.slice(k), tolerance)];
    return resultat.length >= 4 ? resultat : anneau;
  });
}

function dansAnneau([x, y], anneau) {
  let dedans = false;
  for (let i = 0, j = anneau.length - 1; i < anneau.length; j = i++) {
    const [xi, yi] = anneau[i], [xj, yj] = anneau[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dedans = !dedans;
  }
  return dedans;
}

const nombre = (v) => String(Math.round(v * 10) / 10);
const texteAnneau = (anneau) => `(${anneau.map(([x, y]) => `${nombre(x)} ${nombre(y)}`).join(",")})`;

/**
 * WKT de l'emprise : POLYGON, ou MULTIPOLYGON pour plusieurs contours ; chaque trou est rattaché au
 * contour qui contient son premier sommet (un trou orphelin devient un contour). Coordonnées à 0,1 m.
 */
export function versWkt(anneaux) {
  const contours = anneaux.filter((a) => aireSignee(a) < 0);
  const polygones = (contours.length ? contours : anneaux).map((c) => [c]);
  if (contours.length) {
    for (const trou of anneaux.filter((a) => aireSignee(a) >= 0)) {
      const p = polygones.find(([c]) => dansAnneau(trou[0], c));
      if (p) p.push(trou); else polygones.push([trou]);
    }
  }
  const texte = (p) => `(${p.map(texteAnneau).join(",")})`;
  return polygones.length === 1 ? `POLYGON${texte(polygones[0])}` : `MULTIPOLYGON(${polygones.map(texte).join(",")})`;
}

/**
 * Centre de gravité des surfaces (trous déduits) ; moyenne des sommets si la surface est nulle. Calculé
 * par rapport au premier sommet : en Lambert 93, les produits de coordonnées brutes (10^6) perdent le
 * centre d'une petite emprise de plusieurs dizaines de mètres.
 */
export function centreAnneaux(anneaux) {
  const [ox, oy] = anneaux[0][0];
  let a = 0, cx = 0, cy = 0;
  for (const anneau of anneaux) {
    for (let i = 0; i < anneau.length; i++) {
      const [x1, y1] = [anneau[i][0] - ox, anneau[i][1] - oy];
      const [x2, y2] = [anneau[(i + 1) % anneau.length][0] - ox, anneau[(i + 1) % anneau.length][1] - oy];
      const f = x1 * y2 - x2 * y1;
      a += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f;
    }
  }
  if (Math.abs(a) < 1e-9) {
    const points = anneaux.flat();
    return [points.reduce((s, p) => s + p[0], 0) / points.length, points.reduce((s, p) => s + p[1], 0) / points.length];
  }
  return [ox + cx / (3 * a), oy + cy / (3 * a)];
}

/** Centre puis sommets répartis régulièrement (sans le point de fermeture), `max` points au plus. */
export function pointsEchantillon(anneaux, max = 9) {
  const sommets = anneaux.flatMap((a) => a.slice(0, -1));
  const n = max - 1;
  const choisis = sommets.length <= n ? sommets : Array.from({ length: n }, (_, i) => sommets[Math.floor((i * sommets.length) / n)]);
  return [centreAnneaux(anneaux), ...choisis];
}

/** Plus grande distance (m) du centre à un sommet. */
export function rayonEmprise(anneaux, [cx, cy]) {
  return Math.max(...anneaux.flat().map(([x, y]) => Math.hypot(x - cx, y - cy)));
}

// ------------------------------------------------------------------ requêtes


const WKID = 2154;
const COUCHE_PARCELLES = 8;
/** Longueur au-delà de laquelle une adresse passe en POST (Métropole) ou l'emprise est simplifiée (GPU). */
export const MAX_ADRESSE = 6000;
const URL_CADASTRE = CALQUES.find((c) => c.id === "cadastre").services[0].url;

const etendue = (anneaux) => {
  const xs = anneaux.flat().map((p) => p[0]), ys = anneaux.flat().map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const geometrieEsri = (anneaux) => JSON.stringify({ rings: anneaux, spatialReference: { wkid: WKID } });

/** { adresse, corps } : GET si l'adresse complète tient en MAX_ADRESSE caractères, sinon POST du formulaire. */
export function requeteFormulaire(base, params) {
  const corps = new URLSearchParams(params).toString();
  const adresse = `${base}?${corps}`;
  return adresse.length <= MAX_ADRESSE ? { adresse, corps: null } : { adresse: base, corps };
}

// Géométries demandées pour la mesure : généralisées à 0,5 m, coordonnées au décimètre (réponses plus légères).
const GEOMETRIE_ALLEGEE = { maxAllowableOffset: "0.5", geometryPrecision: "1" };

/** Identify sur les sous-couches `couches` du service `url`, avec l'emprise pour géométrie ; `geometrie` : entités rendues avec la leur. */
export function requeteIdentifyEmprise(url, anneaux, couches, geometrie = false) {
  return requeteFormulaire(`${url}/identify`, {
    geometry: geometrieEsri(anneaux),
    geometryType: "esriGeometryPolygon",
    sr: String(WKID),
    layers: "all:" + couches.join(","),
    tolerance: "0",
    mapExtent: etendue(anneaux).join(","),
    imageDisplay: "400,400,96",
    returnGeometry: String(geometrie),
    ...(geometrie ? GEOMETRIE_ALLEGEE : {}),
    f: "json",
  });
}

/** Parcelles du cadastre (sous-couche 8) qui coupent l'emprise, sans géométrie, ou avec (`geometrie`) pour la mesure. */
export function requeteParcellesEmprise(anneaux, geometrie = false) {
  return requeteFormulaire(`${URL_CADASTRE}/${COUCHE_PARCELLES}/query`, {
    geometry: geometrieEsri(anneaux),
    geometryType: "esriGeometryPolygon",
    inSR: String(WKID),
    spatialRel: "esriSpatialRelIntersects",
    outFields: CHAMPS_PARCELLE_GEO,
    returnGeometry: String(geometrie),
    ...(geometrie ? { outSR: String(WKID), ...GEOMETRIE_ALLEGEE } : {}),
    f: "json",
  });
}

/**
 * Adresse (GET) des entités d'une couche du GPU { gpu, geom?, filtre?, champs } qui coupent l'emprise.
 * Le flux refuse les adresses trop longues et le POST de formulaire (constaté le 6 décembre 2026) :
 * l'emprise est simplifiée à 0,5 m, puis à une tolérance doublée jusqu'à 4 m pour tenir en MAX_ADRESSE
 * caractères, à défaut remplacée par son rectangle englobant : plus large, il ne manque rien en bordure.
 */
export function requeteGpuEmprise({ gpu, geom = "the_geom", filtre, champs }, anneaux, geometrie = false) {
  const adresse = (wkt) => {
    const coupe = `INTERSECTS(${geom},SRID=${WKID};${wkt})`;
    return `${URL_GPU}?${new URLSearchParams({
      service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: typeWfs(gpu),
      outputFormat: "application/json", propertyName: (geometrie ? [...champs, geom] : champs).join(","), count: String(MAX_ENTITES_GPU),
      ...(geometrie ? { srsName: `EPSG:${WKID}` } : {}),
      cql_filter: filtre ? `(${filtre}) AND ${coupe}` : coupe,
    })}`;
  };
  for (let tolerance = 0.5; tolerance <= 4; tolerance *= 2) {
    const a = adresse(versWkt(simplifierAnneaux(anneaux, tolerance)));
    if (a.length <= MAX_ADRESSE) return a;
  }
  const [x1, y1, x2, y2] = etendue(anneaux);
  return adresse(versWkt([[[x1, y1], [x1, y2], [x2, y2], [x2, y1], [x1, y1]]]));
}

// Altitude du terrain : calcul altimétrique de la Géoplateforme (IGN), ressource RGE ALTI, altitudes en
// m NGF. Service et forme de la réponse vérifiés le 7 décembre 2026 : { elevations: [{ lon, lat, z, acc }] },
// z = -99999 hors couverture.
export const URL_ALTITUDE = "https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json";

/** Adresse du calcul d'altitude aux `points` Lambert 93 (convertis en WGS84, au millionième de degré). */
export function requeteAltitude(points) {
  const wgs = points.map(([x, y]) => versWgs84(x, y));
  return `${URL_ALTITUDE}?${new URLSearchParams({
    lon: wgs.map(([lon]) => lon.toFixed(6)).join("|"), lat: wgs.map(([, lat]) => lat.toFixed(6)).join("|"), resource: "ign_rge_alti_wld", zonly: "false",
  })}`;
}

/** { min, max } des altitudes d'une réponse (m NGF), valeurs absentes écartées ; lève s'il n'en reste aucune. */
export function lireAltitude(json) {
  const z = (json?.elevations ?? []).map((e) => e?.z).filter((v) => typeof v === "number" && Number.isFinite(v) && v > -1000);
  if (!z.length) throw new Error("réponse sans altitude");
  return { min: Math.min(...z), max: Math.max(...z) };
}

// ------------------------------------------------------------------ lecture de toutes les cartes

/** Cartes lues aussi sur l'emprise élargie : leurs éléments proches portent `proche: true`. */
export const CARTES_PROCHES = new Set(["natura2000", "znieff", "continuite"]);
const ORDRE_RISQUES = Object.keys(CONTRAINTES_RISQUES);

const lireResults = (j) => {
  if (!j || j.error) throw new Error("réponse en erreur");
  if (!Array.isArray(j.results)) throw new Error("réponse sans results");
  return j.results;
};
const cle = (e) => [e.type, e.numero, e.nom, e.detail].join("\u0000");
const cleMesure = (e) => `${cle(e)}\u0000${e.ppr ?? ""}`;

/**
 * Éléments classés, chacun avec la mesure de ses entités par rapport à l'emprise : aires sommées (une zone
 * en plusieurs polygones), plus petite distance et sa direction. Une entité est rattachée à l'élément que
 * donne son classement seule ; sans `mesurer` ou sans géométrie, les éléments restent tels quels.
 */
export function elementsMesures(resultats, classer, mesurer) {
  const elements = classer(resultats);
  if (!mesurer) return elements;
  const mesures = new Map();
  for (const r of resultats) {
    if (!r) continue;
    const m = r.geometry ? mesureSure(mesurer, r.geometry) : {};
    // Aire inconnue : entité sans géométrie, ou polygone que la mesure n'a pas su lire. Elle rend inconnue
    // celle de tout l'élément : une somme partielle ferait dire « en limite » à tort.
    const surfacique = !r.geometry || Boolean(r.geometry.rings);
    for (const e of classer([r])) {
      const k = cleMesure(e);
      const a = mesures.get(k) ?? { aire: 0, surfaces: 0, inconnue: false };
      if (surfacique) {
        a.surfaces++;
        if (Number.isFinite(m.aire)) a.aire += m.aire; else a.inconnue = true;
      }
      if (Number.isFinite(m.distance) && !(a.distance <= m.distance)) { a.distance = m.distance; a.vers = m.vers; }
      mesures.set(k, a);
    }
  }
  return elements.map((e) => {
    const m = mesures.get(cleMesure(e));
    if (!m) return e;
    return { ...e, aire: m.surfaces && !m.inconnue ? m.aire : undefined, distance: m.distance, ...(m.vers ? { vers: m.vers } : {}) };
  });
}

// Éléments lus sur l'emprise, puis ceux du seul élargissement, marqués proches.
function marquerProches(surEmprise, surElargie) {
  const vus = new Set(surEmprise.map(cle));
  return [...surEmprise, ...surElargie.filter((e) => !vus.has(cle(e))).map((e) => ({ ...e, proche: true }))];
}

// Élément de risque le plus fort (premier dans l'ordre des contraintes) parmi plusieurs lectures.
/**
 * Objets recensés d'une carte à rayon (installations classées, sols pollués), géométrie retirée. Avec
 * `mesurer`, chaque objet qui en portait une reçoit sa distance à l'emprise, sa direction, sa part
 * (polygone) et `proche: true` hors de l'emprise ; un objet à plus de `rayon` m de l'emprise est écarté (la
 * demande, un cercle autour du centre, déborde), et chaque type est rangé du plus près au plus loin. Un
 * objet resté sans mesure alors qu'il était localisable porte `nonMesure: true`.
 */
export function mesurerRecenses(elements, mesurer, rayon) {
  const lus = [];
  for (const { geometrie, nonMesure, ...e } of elements) {
    const m = geometrie && mesurer ? mesureSure(mesurer, geometrie) : {};
    // Sans mesure, un objet localisable (ou dit non mesurable par le classement) est marqué : la note ne le
    // donne pas pour situé sur le terrain. Un objet sans géométrie ni marque (cavité) reste tel quel.
    if (!Number.isFinite(m.distance)) { lus.push(geometrie || nonMesure ? { ...e, nonMesure: true } : e); continue; }
    if (m.distance > rayon) continue;
    lus.push({ ...e, distance: m.distance, ...(m.vers ? { vers: m.vers } : {}), ...(Number.isFinite(m.aire) ? { aire: m.aire } : {}), ...(m.distance > 0 ? { proche: true } : {}) });
  }
  const rang = new Map();
  for (const e of lus) if (!rang.has(e.type)) rang.set(e.type, rang.size);
  return lus.map((e, i) => [e, i]).sort(([a, i], [b, j]) => rang.get(a.type) - rang.get(b.type) || (a.distance ?? Infinity) - (b.distance ?? Infinity) || i - j).map(([e]) => e);
}

function plusForte(listes) {
  const rang = (e) => { const i = ORDRE_RISQUES.indexOf(e.type); return i < 0 ? ORDRE_RISQUES.length : i; };
  const elements = listes.flat();
  return elements.length ? [elements.reduce((a, b) => (rang(b) < rang(a) ? b : a))] : [];
}

/**
 * Lit toutes les cartes sur l'emprise (anneaux Lambert 93, déjà simplifiés) et, pour CARTES_PROCHES, sur
 * l'emprise élargie `elargie`. Ne rejette jamais. Rend plum { zones, prescriptions }, cadastre { parcelles },
 * altitude { min, max } (m NGF, au centre et aux sommets) ou { erreur: true }, plumParcelles { parcelles }
 * (données du PLUm par parcelle publiées par la Métropole, indicatives) ou { erreur: true }
 * et, pour chaque carte classée, { elements } ou { erreur: true } (une requête de la carte en échec
 * suffit). Géorisques : argiles et sismicité lues au centre et aux sommets (pointsEchantillon), la plus
 * forte exposition retenue ; objets recensés dans le rayon de l'emprise plus celui de la carte, mesurés
 * quand ils portent une géométrie (mesurerRecenses) ; radon lu par communes (lireParCommunes). Cartes de
 * bruit (service `echantillon`) : un identify par point de pointsEchantillon, le plus fort niveau retenu.
 * `mesurer(géométrie Lambert 93)` → { aire?, distance?, vers? } par rapport à l'emprise (carte.creerMesureur) :
 * les lectures demandent alors les géométries, et chaque élément, chaque zone du PLUm (aire) et chaque
 * parcelle (prise) portent leur mesure ; une mesure en échec laisse l'élément sans mesure.
 */
export async function lireEmprise({ emprise, elargie, fetch: fetchFn, signal, delai = DELAI_FOND_MS, mesurer = null }) {
  const geometrie = Boolean(mesurer);
  const lire = (requete, analyser, lireCorps) => lireService(fetchFn, requete, analyser, delai, signal, lireCorps);
  // Lecture mesurée : si elle échoue avec les géométries (réponse trop lourde, service qui les refuse), elle
  // est reprise sans elles ; la carte est alors lue sans mesure plutôt que dite injoignable.
  const lireMesuree = async (lecture) => {
    const r = await lecture(geometrie, mesurer);
    return r?.erreur && geometrie ? lecture(false, null) : r;
  };
  const elementsOuErreur = (lus, classer) => (lus.some((l) => l?.erreur) ? { erreur: true } : { elements: classer(lus) });
  const centre = centreAnneaux(emprise);

  // Éléments d'une carte sur des anneaux : { elements } ou { erreur: true }.
  function lireCarte(c, anneaux) {
    const s = c.services[0];
    if (s.commune) return lireParCommunes(fetchFn, s.api, pointsEchantillon(anneaux), c.classer, delai, signal);
    if (s.echantillon) {
      // Raster (cartes de bruit) : un identify par point, sous le délai propre du service, un point après
      // l'autre (le serveur ne sert que six requêtes à la fois : des lectures lentes lancées ensemble
      // feraient attendre les autres cartes) ; le classement retient le plus fort niveau des résultats réunis.
      return (async () => {
        const lus = [];
        for (const p of pointsEchantillon(anneaux)) {
          const r = await lireService(fetchFn, requeteIdentify(s.url, p, s.couches), lireResults, s.delai ?? delai, signal);
          if (!Array.isArray(r)) return { erreur: true };
          lus.push(...r);
        }
        return { elements: c.classer(lus) };
      })();
    }
    if (s.api && s.rayon) {
      const rayon = Math.ceil(rayonEmprise(anneaux, centre) + s.rayon);
      return lire(requeteGeorisques({ api: s.api, rayon }, centre), (j) => ({ elements: mesurerRecenses(c.classer(listeComplete(j)), mesurer, s.rayon) }), corpsGeorisques);
    }
    if (s.api) {
      return Promise.all(pointsEchantillon(anneaux).map((p) => lire(requeteGeorisques({ api: s.api }, p), (j) => c.classer(j), corpsGeorisques)))
        .then((lus) => elementsOuErreur(lus, plusForte));
    }
    if (c.services.every((x) => x.gpu)) {
      return lireMesuree((avec, mesure) => Promise.all(c.services.map((x) => lire(requeteGpuEmprise(x, anneaux, avec), (j) => lireGpu(j, x.gpu))))
        .then((lus) => elementsOuErreur(lus, (l) => elementsMesures(l.flat(), c.classer, mesure))));
    }
    return lireMesuree((avec, mesure) => lire(requeteIdentifyEmprise(s.url, anneaux, s.couches, avec), (j) => ({ elements: elementsMesures(lireResults(j), c.classer, mesure) })));
  }

  async function lireAvecProches(c) {
    if (!CARTES_PROCHES.has(c.id)) return lireCarte(c, emprise);
    // Sans emprise élargie, la proximité n'est pas lue : la carte ne peut pas dire « rien ».
    if (!elargie) return { erreur: true };
    const [ici, autour] = await Promise.all([lireCarte(c, emprise), lireCarte(c, elargie)]);
    if (ici.erreur || autour.erreur) return { erreur: true };
    return { elements: marquerProches(ici.elements, autour.elements) };
  }

  const resultat = {};
  const taches = [
    lireMesuree((avec, mesure) => lire(requeteIdentifyEmprise(URL_PLUM, emprise, COUCHES_PLUM, avec), (j) => lirePlum(j, mesure))).then(async (r) => {
      if (!r.erreur) await chargerZonesPlum(r.zones.map((z) => z.code)); // fiches de règlement des zones lues
      if (!r.erreur) r.prescriptions = await completerPrescriptions(r.prescriptions); // listes du document n° 7
      if (!r.erreur && r.zones.length) await chargerCpa().catch(() => {}); // cahier des prescriptions architecturales, pour la note
      if (!r.erreur && r.prescriptions.some((p) => p.couche === COUCHE_OAP)) await chargerOap().catch(() => {}); // OAP, pour la note
      resultat.plum = r;
    }),
    lireMesuree((avec, mesure) => lire(requeteParcellesEmprise(emprise, avec), (j) => ({ parcelles: lireParcellesCoupees(j, mesure) }))).then((r) => { resultat.cadastre = r; }),
    lire(requeteAltitude(pointsEchantillon(emprise)), lireAltitude).then((r) => { resultat.altitude = r; }),
    lire(requeteParcellesPlumEmprise(emprise), (j) => ({ parcelles: lireParcellesPlum(j) })).then((r) => { resultat.plumParcelles = r; }),
  ];
  for (const c of CALQUES) {
    if (!c.classer) continue;
    // Une exception (classement, requête mal formée) donne une erreur de la carte, jamais un rejet.
    taches.push(Promise.resolve().then(() => lireAvecProches(c)).catch(() => ({ erreur: true })).then((r) => { resultat[c.id] = r; }));
  }
  await Promise.all(taches);
  return resultat;
}
