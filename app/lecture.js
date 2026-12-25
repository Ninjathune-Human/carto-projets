// Lecture d'un point de la carte, en Lambert 93 : PLUm (identify), parcelle cadastrale (query) et cartes
// thématiques classées (patrimoine, servitudes, risques et bruit, milieux naturels), de la Métropole
// (identify sur leurs sous-couches ; points de la continuité écologique dans un carré de 100 m), du flux
// WFS de la Géoplateforme (GPU et PatriNat : une requête GetFeature par couche de la carte) ou de
// Géorisques (API v1 au point converti en WGS84), résultats classés par la carte. Module pur, sans
// ArcGIS : construit les adresses, lit le JSON, lance les requêtes en parallèle avec un fetch injecté.
// app/fiche.js affiche le résultat.

import { CALQUES, COUCHES_PLUM, COUCHE_ZONAGE_PLUM, URL_PLUM, URL_GPU, URL_GEORISQUES_API, typeWfs } from "./calques.js";
import { lirePrescription, clePrescription } from "./plum.js";
import { versWgs84 } from "./l93.js";
import { sousDelai, DELAI_FOND_MS } from "./fonds.js";
import { texte } from "./patrimoine.js";
import { chargerZonesPlum } from "./reglements-plum.js";
import { completerPrescriptions } from "./prescriptions-doc7.js";
import { chargerCpa } from "./cpa-plum.js";
import { chargerOap, COUCHE_OAP } from "./oap-plum.js";
import { requeteParcellesPlumPoint, lireParcellesPlum } from "./parcelles-plum.js";

const URL_CADASTRE = CALQUES.find((c) => c.id === "cadastre").services[0].url;

const COUCHE_ZONAGE = COUCHE_ZONAGE_PLUM;
const COUCHE_PARCELLES = 8;
const WKID = 2154;
// Étendue d'un affichage de 400 px à 96 ppp au 1/1000 : 400 × 1000 × 0.0254 / 96 m de côté.
const DEMI_COTE_M = (400 * 1000 * 0.0254 / 96) / 2;
// Côté d'un pixel de cet affichage, en m : la tolérance d'identify (en pixels) convertie pour le GPU.
const PIXEL_M = DEMI_COTE_M / 200;
// Entités lues au plus par couche du GPU (large : une liste tronquée passerait pour complète).
export const MAX_ENTITES_GPU = 200;
// Objets recensés lus au plus par carte de Géorisques, dans leur rayon : une page de l'API (1 000 admis,
// vérifié le 7 décembre 2026 sur cavites, installations_classees et ssp) ; au-delà, listeComplete refuse.
const MAX_RECENSES_GEORISQUES = 1000;

/** Adresse d'un identify sur les sous-couches `couches` du service `url`, au point [x, y] (Lambert 93). */
export function requeteIdentify(url, [x, y], couches, tolerance = 3) {
  const p = new URLSearchParams({
    geometry: `${x},${y}`,
    geometryType: "esriGeometryPoint",
    sr: String(WKID),
    layers: "all:" + couches.join(","),
    tolerance: String(tolerance),
    mapExtent: `${x - DEMI_COTE_M},${y - DEMI_COTE_M},${x + DEMI_COTE_M},${y + DEMI_COTE_M}`,
    imageDisplay: "400,400,96",
    returnGeometry: "false",
    f: "json",
  });
  return `${url}/identify?${p}`;
}

/** Adresse de l'identify du PLUm au point [x, y] (Lambert 93). */
export function requeteIdentifyPlum(url, point) {
  return requeteIdentify(url, point, COUCHES_PLUM);
}

/** Adresse de la requête de parcelle (couche 8 du cadastre) au point [x, y] (Lambert 93). */
export function requeteParcelle(url, [x, y]) {
  const p = new URLSearchParams({
    geometry: `${x},${y}`,
    geometryType: "esriGeometryPoint",
    inSR: String(WKID),
    spatialRel: "esriSpatialRelIntersects",
    outFields: "SECT_CAD,PARCELLE,SURFACE,IDENT",
    returnGeometry: "false",
    f: "json",
  });
  return `${url}/${COUCHE_PARCELLES}/query?${p}`;
}

/**
 * Adresse de la lecture au point [x, y] (Lambert 93) d'une couche du GPU { gpu, geom?, filtre?, champs } :
 * entités qui coupent le carré de demi-côté `tolerance` pixels centré au point, sans géométrie.
 * Le préfixe SRID=2154; est indispensable : sans lui le GPU ne renvoie rien.
 */
export function requeteGpu({ gpu, geom = "the_geom", filtre, champs }, [x, y], tolerance = 3) {
  const d = tolerance * PIXEL_M;
  const [x1, y1, x2, y2] = [x - d, y - d, x + d, y + d];
  const carre = `INTERSECTS(${geom},SRID=2154;POLYGON((${x1} ${y1},${x2} ${y1},${x2} ${y2},${x1} ${y2},${x1} ${y1})))`;
  const p = new URLSearchParams({
    service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: typeWfs(gpu),
    outputFormat: "application/json", propertyName: champs.join(","), count: String(MAX_ENTITES_GPU),
    cql_filter: filtre ? `(${filtre}) AND ${carre}` : carre,
  });
  return `${URL_GPU}?${p}`;
}

/**
 * Adresse de la lecture au point [x, y] (Lambert 93) d'une carte de Géorisques { api, rayon? } : point
 * entrée `api` de l'API v1, en longitude et latitude WGS84 (6 décimales, virgule non encodée, comme
 * dans les requêtes vérifiées le 4 décembre 2026) ; avec un rayon, objets recensés dans ce rayon (m).
 */
export function requeteGeorisques({ api, rayon }, [x, y]) {
  const [lon, lat] = versWgs84(x, y);
  const autour = rayon ? `&rayon=${rayon}&page_size=${MAX_RECENSES_GEORISQUES}` : "";
  return `${URL_GEORISQUES_API}/${api}?latlon=${lon.toFixed(6)},${lat.toFixed(6)}${autour}`;
}

/** Adresse de la commune (code INSEE) au point [x, y] (Lambert 93), sur geo.api.gouv.fr. */
export function requeteCommune([x, y]) {
  const [lon, lat] = versWgs84(x, y);
  return `https://geo.api.gouv.fr/communes?lat=${lat.toFixed(6)}&lon=${lon.toFixed(6)}&fields=code`;
}

/** Adresse de la lecture par communes (codes INSEE) d'une carte de Géorisques connue à la commune (`api` : radon). */
export function requeteCommunes(api, codes) {
  return `${URL_GEORISQUES_API}/${api}?code_insee=${codes.join(",")}`;
}

/**
 * Réponse d'une lecture à rayon, telle quelle si elle tient en une page ; lève si l'API en annonce d'autres
 * (total_pages de la réponse, ou de l'une des listes d'une réponse composée comme ssp) : une liste coupée
 * passerait pour complète.
 */
export function listeComplete(json) {
  const pages = (o) => Number(o?.total_pages) || 0;
  const listes = json && typeof json === "object" ? [json, ...Object.values(json)] : [];
  if (listes.some((o) => pages(o) > 1)) throw new Error("liste coupée par la pagination");
  return json;
}

// Corps d'une réponse de Géorisques : null si elle est vide (204, ou corps vide : l'API des argiles hors
// zone exposée), sinon le JSON (lève s'il est illisible).
export async function corpsGeorisques(reponse) {
  const corps = reponse.status === 204 ? "" : await reponse.text();
  return corps.trim() ? JSON.parse(corps) : null;
}

/**
 * Fiche du PLUm : { zones: [{ code, libelle, url, date }], prescriptions: [{ couche, nom, code, details, date }] }.
 * Zones = couche 25, sans doublon ; prescriptions = objets des autres couches (app/plum.js), une par couche,
 * nom, repère et détails, dans l'ordre des couches. date : validation la plus récente (« AAAAMMJJ ») ou null.
 * Avec `mesurer`, zones et prescriptions surfaciques portent `aire`, commune avec l'emprise.
 * Lève si la réponse porte une erreur ArcGIS ou n'a pas de liste results.
 */
export function lirePlum(json, mesurer = null) {
  if (!json || json.error) throw new Error("réponse PLUm en erreur");
  if (!Array.isArray(json.results)) throw new Error("réponse PLUm sans results");
  const zones = [];
  const vus = new Map();      // code et libellé -> zone
  const autres = new Map();   // clé de prescription -> prescription
  const recente = (a, b) => (a && b ? (a > b ? a : b) : a ?? b);
  // Objet en plusieurs polygones : aires communes avec l'emprise sommées ; un polygone non mesuré rend l'aire
  // inconnue (une somme partielle dirait « en limite » à tort).
  const aireDe = (r) => {
    const mesure = r.geometry ? mesureSure(mesurer, r.geometry).aire : undefined;
    return Number.isFinite(mesure) ? mesure : undefined;
  };
  const somme = (a, b) => (typeof a === "number" && typeof b === "number" ? a + b : undefined);
  for (const r of json.results) {
    if (r.layerId === COUCHE_ZONAGE) {
      const a = r.attributes || {};
      const code = texte(a.LIBELLE);
      const libelle = texte(a.LIBELONG);
      const cle = `${code}\u0000${libelle}`;
      const date = lirePrescription(r.layerId, "", a).date;
      const aire = mesurer ? aireDe(r) : undefined;
      if (vus.has(cle)) {
        const zone = vus.get(cle);
        zone.date = recente(zone.date, date);
        if (mesurer) zone.aire = somme(zone.aire, aire);
        continue;
      }
      const fichier = texte(a.URLFIC);
      const zone = { code, libelle, url: /^https?:\/\//.test(fichier) ? fichier : null, date, ...(mesurer ? { aire } : {}) };
      vus.set(cle, zone);
      zones.push(zone);
    } else {
      const p = lirePrescription(r.layerId, r.layerName, r.attributes);
      if (!p.nom) continue;
      // Aire des seuls objets surfaciques : une ligne ou un point n'a pas de part de l'emprise.
      const surfacique = Boolean(mesurer) && (r.geometryType === "esriGeometryPolygon" || (r.geometry != null && "rings" in r.geometry));
      const aire = surfacique ? aireDe(r) : undefined;
      const cle = clePrescription(p);
      const connue = autres.get(cle);
      if (connue) {
        connue.date = recente(connue.date, p.date);
        if (surfacique) connue.aire = "aire" in connue ? somme(connue.aire, aire) : aire;
        continue;
      }
      autres.set(cle, surfacique ? { ...p, aire } : p);
    }
  }
  const prescriptions = [...autres.values()].sort((a, b) => a.couche - b.couche);
  return { zones, prescriptions };
}

/**
 * Parcelle : { section, numero, contenance } (première entité), ou null s'il n'y en a pas.
 * Lève si la réponse porte une erreur ArcGIS ou n'a pas de liste features.
 */
export function lireParcelle(json) {
  if (!json || json.error) throw new Error("réponse cadastre en erreur");
  if (!Array.isArray(json.features)) throw new Error("réponse cadastre sans features");
  if (json.features.length === 0) return null;
  const a = json.features[0].attributes || {};
  if (typeof a.PARCELLE !== "number" || !Number.isFinite(a.PARCELLE)) return null;
  return {
    section: texte(a.SECT_CAD),
    numero: a.PARCELLE,
    contenance: typeof a.SURFACE === "number" && Number.isFinite(a.SURFACE) ? a.SURFACE : null,
  };
}

export const CHAMPS_PARCELLE_GEO = "CODEIDENT,CCODEP,CCOCOM,SECT_CAD,PARCELLE,SURFACE";

function requeteParcelles(geometry, geometryType, avecGeometrie) {
  const p = new URLSearchParams({
    geometry,
    geometryType,
    inSR: String(WKID),
    spatialRel: "esriSpatialRelIntersects",
    outFields: CHAMPS_PARCELLE_GEO,
    returnGeometry: String(avecGeometrie),
    ...(avecGeometrie ? { outSR: String(WKID) } : {}),
    f: "json",
  });
  return `${URL_CADASTRE}/${COUCHE_PARCELLES}/query?${p}`;
}

/** Adresse de la parcelle au point [x, y] (Lambert 93), avec sa géométrie. */
export function requeteParcelleGeo([x, y]) {
  return requeteParcelles(`${x},${y}`, "esriGeometryPoint", true);
}

/** Adresse des parcelles coupées par un polygone (anneaux Lambert 93), sans géométrie. */
export function requeteParcellesCoupees(anneaux) {
  return requeteParcelles(JSON.stringify({ rings: anneaux, spatialReference: { wkid: WKID } }), "esriGeometryPolygon", false);
}

/**
 * Adresse des parcelles de section et de numéro donnés, avec leur géométrie : dans les communes `communes`
 * (codes INSEE), ou dans toute la Métropole. La section est cadrée à droite sur 5 caractères, comme dans
 * le service (« ␣␣␣KX », vérifié le 14 décembre 2026). Lève si un argument n'a pas la forme attendue.
 */
export function requeteParcellesReference({ section, numero }, communes = []) {
  if (!/^[A-Za-z]{1,2}$/.test(section) || !Number.isInteger(numero) || numero < 1 || communes.some((c) => !/^\d{5}$/.test(c))) {
    throw new Error("référence cadastrale invalide");
  }
  const clauses = [`PARCELLE=${numero}`, `SECT_CAD='${section.toUpperCase().padStart(5, " ")}'`];
  if (communes.length) clauses.push(`CCOCOM IN (${communes.map((c) => `'${c.slice(2)}'`).join(",")})`);
  const p = new URLSearchParams({
    where: clauses.join(" AND "), outFields: CHAMPS_PARCELLE_GEO, returnGeometry: "true", outSR: String(WKID), f: "json",
  });
  return `${URL_CADASTRE}/${COUCHE_PARCELLES}/query?${p}`;
}

function entitesParcelles(json) {
  if (!json || json.error) throw new Error("réponse cadastre en erreur");
  if (!Array.isArray(json.features)) throw new Error("réponse cadastre sans features");
  return json.features;
}

function parcelleDe(entite, anneaux) {
  const a = entite.attributes || {};
  const ident = texte(a.CODEIDENT).replace(/\s+/g, "");
  if (!ident) return null;
  return {
    ident,
    section: texte(a.SECT_CAD),
    numero: a.PARCELLE,
    commune: texte(a.CCODEP) + texte(a.CCOCOM),
    contenance: typeof a.SURFACE === "number" && Number.isFinite(a.SURFACE) ? a.SURFACE : null,
    anneaux,
  };
}

/** Parcelle { ident, section, numero, commune, contenance, anneaux } (première entité), ou null. Lève si la réponse est en erreur. */
export function lireParcelleGeo(json) {
  const e = entitesParcelles(json)[0];
  const anneaux = e?.geometry?.rings;
  return Array.isArray(anneaux) && anneaux.length ? parcelleDe(e, anneaux) : null;
}

/** Parcelles trouvées par leur référence, avec leurs anneaux (une entité sans géométrie est écartée). Lève si la réponse est en erreur. */
export function lireParcellesReference(json) {
  return entitesParcelles(json).map((e) => {
    const anneaux = e?.geometry?.rings;
    return Array.isArray(anneaux) && anneaux.length ? parcelleDe(e, anneaux) : null;
  }).filter(Boolean);
}

/** Parcelles coupées (anneaux vides). Lève si la réponse est en erreur. */
export function lireParcellesCoupees(json, mesurer = null) {
  return entitesParcelles(json).map((e) => {
    const p = parcelleDe(e, []);
    // Surface prise par l'emprise sur la parcelle, quand la lecture est mesurée.
    const prise = mesurer && e.geometry ? mesureSure(mesurer, e.geometry).aire : undefined;
    return p && mesurer ? { ...p, prise: Number.isFinite(prise) ? prise : undefined } : p;
  }).filter(Boolean);
}

/** Mesure d'une géométrie par `mesurer` ; {} si la mesure échoue (géométrie invalide) : la lecture continue. */
export function mesureSure(mesurer, geometrie) {
  try { return mesurer(geometrie) ?? {}; } catch { return {}; }
}

// Géométrie GeoJSON (Lambert 93) sous la forme ArcGIS : { rings } (anneaux retournés : contour dans le sens
// horaire), { paths } ou { x, y } ; null pour un autre type.
function geometrieEsri(g) {
  const c = g?.coordinates;
  if (!Array.isArray(c)) return null;
  const retourner = (anneaux) => anneaux.map((a) => [...a].reverse());
  if (g.type === "Polygon") return { rings: retourner(c) };
  if (g.type === "MultiPolygon") return { rings: c.flatMap(retourner) };
  if (g.type === "LineString") return { paths: [c] };
  if (g.type === "MultiLineString") return { paths: c };
  if (g.type === "Point") return { x: c[0], y: c[1] };
  return null;
}

// Code INSEE de la première commune d'une réponse de geo.api.gouv.fr ; "" hors de toute commune ; lève si illisible.
const codeCommune = (j) => {
  if (!Array.isArray(j)) throw new Error("réponse de communes illisible");
  if (j.length === 0) return "";
  const c = String(j[0]?.code ?? "");
  if (!/^\d[\dAB]\d{3}$/.test(c)) throw new Error("code de commune illisible");
  return c;
};

/**
 * Lit une carte connue à la commune aux points [x, y] (Lambert 93) : communes des points, puis une demande
 * à l'API pour leurs codes, classée par `classer`. { elements } ou { erreur: true } : une commune en échec,
 * aucun point dans une commune ou l'API en échec suffisent. Un point hors de toute commune (mer) est ignoré.
 */
export async function lireParCommunes(fetchFn, api, points, classer, delai, signal) {
  const lus = await Promise.all(points.map((p) => lireService(fetchFn, requeteCommune(p), codeCommune, delai, signal)));
  const codes = [...new Set(lus.filter((c) => typeof c === "string" && c))];
  if (lus.some((c) => typeof c !== "string") || codes.length === 0) return { erreur: true };
  // Chaque commune demandée doit être rendue : une commune absente ne vaut pas « rien à signaler ».
  return lireService(fetchFn, requeteCommunes(api, codes), (j) => {
    if ((Array.isArray(j?.data) ? j.data.length : 0) < codes.length) throw new Error("commune absente de la réponse");
    return { elements: classer(j) };
  }, delai, signal, corpsGeorisques);
}

/** Nom de la commune au code INSEE (geo.api.gouv.fr) ; le code en cas d'échec. */
export async function nomCommune(fetchFn, code) {
  try {
    const r = await fetchFn(`https://geo.api.gouv.fr/communes/${encodeURIComponent(code)}?fields=nom`);
    if (!r.ok) return code;
    const j = await r.json();
    return typeof j?.nom === "string" && j.nom ? j.nom : code;
  } catch {
    return code;
  }
}

/**
 * Entités GeoJSON d'une couche du GPU remises sous la forme d'un identify : [{ layerId: couche, attributes,
 * geometry? }] (géométrie en Lambert 93, quand la requête l'a demandée). Lève si la réponse n'a pas de liste features.
 */
export function lireGpu(json, couche) {
  if (!json || !Array.isArray(json.features)) throw new Error("réponse GPU sans features");
  return json.features.map((f) => {
    const geometry = geometrieEsri(f?.geometry);
    return { layerId: couche, attributes: (f && f.properties) || {}, ...(geometry ? { geometry } : {}) };
  });
}

/**
 * Lit une requête sous délai : une adresse (GET), ou { adresse, corps } (POST du formulaire `corps` si
 * corps n'est pas null). Tout échec (réseau, HTTP, JSON, erreur ArcGIS, délai, abandon) vaut
 * { erreur: true }. L'abandon du signal externe interrompt aussi le signal donné à fetch. `lireCorps`
 * tire de la réponse ce que reçoit `analyser` (son JSON par défaut).
 */
export async function lireService(fetchFn, requete, analyser, delai, externe, lireCorps = (reponse) => reponse.json()) {
  const { adresse, corps } = typeof requete === "string" ? { adresse: requete, corps: null } : requete;
  const options = corps == null ? {} : { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: corps };
  try {
    return await sousDelai((signal) => {
      let ecouteur;
      const abandon = new Promise((_, rejeter) => {
        const interrompre = () => rejeter(new Error("lecture abandonnée"));
        if (!externe) return;
        if (externe.aborted) return interrompre();
        ecouteur = () => interrompre();
        externe.addEventListener("abort", ecouteur, { once: true });
      });
      // Le signal de sousDelai ne s'interrompt qu'au délai : le relais d'abandon passe par un contrôleur.
      const controle = new AbortController();
      const relais = () => controle.abort();
      signal.addEventListener("abort", relais, { once: true });
      abandon.catch(relais);
      const lecture = (async () => {
        const reponse = await fetchFn(adresse, { ...options, signal: controle.signal });
        if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
        return analyser(await lireCorps(reponse));
      })();
      return Promise.race([lecture, abandon]).finally(() => {
        if (externe && ecouteur) externe.removeEventListener("abort", ecouteur);
      });
    }, delai);
  } catch {
    return { erreur: true };
  }
}

/**
 * Lit le point [x, y] pour les calques allumés (identifiants de CALQUES), en parallèle.
 * Ne rejette jamais. Une clé par calque demandé : plum { zones, prescriptions, commune } (commune : code
 * INSEE du point, pour les spécificités locales du règlement ; null si inconnue ; parcelles : données du PLUm
 * par parcelle publiées par la Métropole, indicatives, null si illisibles) et/ou
 * cadastre { parcelle } et/ou, pour chaque carte classée (monuments, gaz, argiles...), { elements: [{ type,
 * numero, nom, detail }] }, ou { erreur: true } pour un service en échec (pour une carte du GPU, une seule
 * de ses couches en échec suffit : pas de liste partielle). Les identifiants sans lecture sont ignorés.
 * `signal` interrompu : le signal reçu par fetch l'est aussi, et la promesse se résout.
 */
export async function lirePoint({ point, calques, fetch: fetchFn, signal, delai = DELAI_FOND_MS }) {
  const resultat = {};
  const taches = [];
  if (calques.includes("plum")) {
    taches.push(Promise.all([
      lireService(fetchFn, requeteIdentifyPlum(URL_PLUM, point), lirePlum, delai, signal),
      lireService(fetchFn, requeteCommune(point), codeCommune, delai, signal),
      lireService(fetchFn, requeteParcellesPlumPoint(point), lireParcellesPlum, delai, signal),
    ]).then(async ([r, commune, parcelles]) => {
      if (!r.erreur) await chargerZonesPlum(r.zones.map((z) => z.code)); // fiches de règlement des zones lues
      if (!r.erreur) r.prescriptions = await completerPrescriptions(r.prescriptions); // listes du document n° 7
      if (!r.erreur && r.zones.length) await chargerCpa().catch(() => {}); // cahier des prescriptions architecturales, pour la note
      if (!r.erreur && r.prescriptions.some((p) => p.couche === COUCHE_OAP)) await chargerOap().catch(() => {}); // OAP, pour la note
      resultat.plum = r.erreur ? r
        : { ...r, commune: typeof commune === "string" && commune ? commune : null, parcelles: Array.isArray(parcelles) ? parcelles : null };
    }));
  }
  if (calques.includes("cadastre")) {
    taches.push(lireService(fetchFn, requeteParcelle(URL_CADASTRE, point), (j) => ({ parcelle: lireParcelle(j) }), delai, signal)
      .then((r) => { resultat.cadastre = r; }));
  }
  const lireResults = (j) => {
    if (!j || j.error) throw new Error("réponse en erreur");
    if (!Array.isArray(j.results)) throw new Error("réponse sans results");
    return j.results;
  };
  for (const c of CALQUES) {
    if (!calques.includes(c.id)) continue;
    // Calque seul (potentiel solaire) : rien à lire, la fiche affichera sa mention.
    if (!c.classer) { if (c.mention) resultat[c.id] = {}; continue; }
    let lecture;
    if (c.services[0].commune) {
      lecture = lireParCommunes(fetchFn, c.services[0].api, [point], c.classer, delai, signal);
    } else if (c.services[0].api) {
      // La géométrie d'un objet recensé et sa marque de mesure ne servent qu'à la lecture d'une emprise.
      const rayon = Boolean(c.services[0].rayon);
      lecture = lireService(fetchFn, requeteGeorisques(c.services[0], point),
        (j) => ({ elements: c.classer(rayon ? listeComplete(j) : j).map(({ geometrie, nonMesure, ...e }) => e) }), delai, signal, corpsGeorisques);
    } else if (c.services.every((s) => s.gpu)) {
      lecture = Promise.all(c.services.map((s) =>
        lireService(fetchFn, requeteGpu(s, point), (j) => lireGpu(j, s.gpu), delai, signal),
      )).then((lus) => (lus.every(Array.isArray) ? { elements: c.classer(lus.flat()) } : { erreur: true }))
        // Une exception du classement donne une erreur de la carte, jamais un rejet de lirePoint.
        .catch(() => ({ erreur: true }));
    } else if (c.services[0].proches) {
      // Points (proches.couches) lus jusqu'à proches.rayon m (carré), autres sous-couches au point : deux
      // identify, l'un en échec rend la carte injoignable.
      const { url, couches, proches } = c.services[0];
      const surfaces = couches.filter((id) => !proches.couches.includes(id));
      lecture = Promise.all([
        lireService(fetchFn, requeteIdentify(url, point, surfaces), lireResults, delai, signal),
        lireService(fetchFn, requeteIdentify(url, point, proches.couches, Math.round(proches.rayon / PIXEL_M)), lireResults, delai, signal),
      ]).then((lus) => (lus.every(Array.isArray) ? { elements: c.classer(lus.flat()) } : { erreur: true }))
        .catch(() => ({ erreur: true }));
    } else {
      const { url, couches } = c.services[0];
      lecture = lireService(fetchFn, requeteIdentify(url, point, couches),
        (j) => ({ elements: c.classer(lireResults(j)) }), delai, signal);
    }
    taches.push(lecture.then((r) => { resultat[c.id] = r; }));
  }
  await Promise.all(taches);
  return resultat;
}
