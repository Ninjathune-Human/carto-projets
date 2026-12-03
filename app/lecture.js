// Lecture d'un point de la carte : PLUm (identify), parcelle cadastrale (query) et patrimoine
// (identify sur les Servitudes du PLU et sur l'AVAP / SPR) de la Métropole, en Lambert 93. Module pur,
// sans ArcGIS : construit les adresses, lit le JSON, lance les requêtes en parallèle avec un fetch
// injecté. app/fiche.js affiche le résultat.

import { CALQUES } from "./calques.js";
import { sousDelai, DELAI_FOND_MS } from "./fonds.js";
import { texte, classerPatrimoine, COUCHES_SERVITUDES_LUES, COUCHES_SPR_LUES } from "./patrimoine.js";

const URL_PLUM = CALQUES.find((c) => c.id === "plum").services[0].url;
const URL_CADASTRE = CALQUES.find((c) => c.id === "cadastre").services[0].url;
const SERVICES_PATRIMOINE = CALQUES.find((c) => c.id === "patrimoine").services;
const URL_SERVITUDES = SERVICES_PATRIMOINE.find((s) => s.url.includes("/PLU_Servitudes/")).url;
const URL_SPR = SERVICES_PATRIMOINE.find((s) => s.url.includes("/AVAP_SPR/")).url;

/** Sous-couches du PLUm interrogées : 0 à 83 (hors fond de plan), puis 95 et 96. */
export const COUCHES_PLUM_LUES = [...Array(84).keys(), 95, 96];

const COUCHE_ZONAGE = 25;
const COUCHE_PARCELLES = 8;
const WKID = 2154;
// Étendue d'un affichage de 400 px à 96 ppp au 1/1000 : 400 × 1000 × 0.0254 / 96 m de côté.
const DEMI_COTE_M = (400 * 1000 * 0.0254 / 96) / 2;

/** Adresse d'un identify sur les sous-couches `couches` du service `url`, au point [x, y] (Lambert 93). */
export function requeteIdentify(url, [x, y], couches) {
  const p = new URLSearchParams({
    geometry: `${x},${y}`,
    geometryType: "esriGeometryPoint",
    sr: String(WKID),
    layers: "all:" + couches.join(","),
    tolerance: "3",
    mapExtent: `${x - DEMI_COTE_M},${y - DEMI_COTE_M},${x + DEMI_COTE_M},${y + DEMI_COTE_M}`,
    imageDisplay: "400,400,96",
    returnGeometry: "false",
    f: "json",
  });
  return `${url}/identify?${p}`;
}

/** Adresse de l'identify du PLUm au point [x, y] (Lambert 93). */
export function requeteIdentifyPlum(url, point) {
  return requeteIdentify(url, point, COUCHES_PLUM_LUES);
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
 * Fiche du PLUm : { zones: [{ code, libelle, url }], prescriptions: string[] }.
 * Zones = couche 25, sans doublon ; prescriptions = noms des autres couches, sans doublon, par layerId.
 * Lève si la réponse porte une erreur ArcGIS ou n'a pas de liste results.
 */
export function lirePlum(json) {
  if (!json || json.error) throw new Error("réponse PLUm en erreur");
  if (!Array.isArray(json.results)) throw new Error("réponse PLUm sans results");
  const zones = [];
  const vus = new Set();
  const autres = new Map();   // nom -> plus petit layerId
  for (const r of json.results) {
    if (r.layerId === COUCHE_ZONAGE) {
      const a = r.attributes || {};
      const code = texte(a.LIBELLE);
      const libelle = texte(a.LIBELONG);
      const cle = `${code}\u0000${libelle}`;
      if (vus.has(cle)) continue;
      vus.add(cle);
      const fichier = texte(a.URLFIC);
      zones.push({ code, libelle, url: /^https?:\/\//.test(fichier) ? fichier : null });
    } else {
      const nom = texte(r.layerName);
      if (nom && !(autres.has(nom) && autres.get(nom) <= r.layerId)) autres.set(nom, r.layerId);
    }
  }
  const prescriptions = [...autres].sort((a, b) => a[1] - b[1]).map(([nom]) => nom);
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

// Lit une adresse sous délai ; tout échec (réseau, HTTP, JSON, erreur ArcGIS, délai, abandon) vaut
// { erreur: true }. L'abandon du signal externe interrompt aussi le signal donné à fetch.
async function lireService(fetchFn, adresse, analyser, delai, externe) {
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
        const reponse = await fetchFn(adresse, { signal: controle.signal });
        if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
        return analyser(await reponse.json());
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
 * Ne rejette jamais. Une clé par calque demandé : plum { zones, prescriptions } et/ou
 * cadastre { parcelle } et/ou patrimoine { protections: [{ type, nom }] }, ou { erreur: true }
 * pour un service en échec (pour le patrimoine, l'échec de l'un des deux services suffit).
 * `signal` interrompu : le signal reçu par fetch l'est aussi, et la promesse se résout.
 */
export async function lirePoint({ point, calques, fetch: fetchFn, signal, delai = DELAI_FOND_MS }) {
  const resultat = {};
  const taches = [];
  if (calques.includes("plum")) {
    taches.push(lireService(fetchFn, requeteIdentifyPlum(URL_PLUM, point), lirePlum, delai, signal)
      .then((r) => { resultat.plum = r; }));
  }
  if (calques.includes("cadastre")) {
    taches.push(lireService(fetchFn, requeteParcelle(URL_CADASTRE, point), (j) => ({ parcelle: lireParcelle(j) }), delai, signal)
      .then((r) => { resultat.cadastre = r; }));
  }
  if (calques.includes("patrimoine")) {
    const lireResults = (j) => {
      if (!j || j.error) throw new Error("réponse en erreur");
      if (!Array.isArray(j.results)) throw new Error("réponse sans results");
      return j.results;
    };
    taches.push(Promise.all([
      lireService(fetchFn, requeteIdentify(URL_SERVITUDES, point, COUCHES_SERVITUDES_LUES), lireResults, delai, signal),
      lireService(fetchFn, requeteIdentify(URL_SPR, point, COUCHES_SPR_LUES), lireResults, delai, signal),
    ]).then(([servitudes, spr]) => {
      resultat.patrimoine = Array.isArray(servitudes) && Array.isArray(spr)
        ? { protections: classerPatrimoine(servitudes, spr) }
        : { erreur: true };
    }));
  }
  await Promise.all(taches);
  return resultat;
}
