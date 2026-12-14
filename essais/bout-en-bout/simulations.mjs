// Réponses simulées des services que l'appli interroge par fetch : les essais ne dépendent ni de leur
// disponibilité ni de leurs données du jour. Le SDK ArcGIS, les fonds et les images des cartes ne sont pas
// simulés : ils viennent du réseau, et leur absence ne fait échouer aucun essai.

// Rectangle qui tient lieu de contour de la Métropole (WGS84).
const CONTOUR = {
  type: "Feature", properties: {},
  geometry: { type: "Polygon", coordinates: [[[6.85, 43.62], [7.55, 43.62], [7.55, 44.4], [6.85, 44.4], [6.85, 43.62]]] },
};

// Zone du PLUm lue au point : UBa (sans fiche de règlement) par défaut.
const zone = (code) => ({ layerId: 25, layerName: "Zonage réglementaire", attributes: { LIBELLE: `${code} `, LIBELONG: "Zone urbaine", URLFIC: `https://exemple.fr/${code}.pdf` } });

// Parcelle KX 135 de Nice (attributs relevés le 14 décembre 2026), carré de 20 m.
const PARCELLE = {
  attributes: { CODEIDENT: "060088   KX0135", CCODEP: "06", CCOCOM: "088", SECT_CAD: "   KX", PARCELLE: 135, SURFACE: 366, IDENT: "   KX0135" },
  geometry: { rings: [[[1043400, 6298600], [1043400, 6298620], [1043420, 6298620], [1043420, 6298600], [1043400, 6298600]]] },
};

const adresse = (label, type, x, y) => ({ type: "Feature", geometry: null, properties: { label, type, x, y, citycode: "06027" } });
const NUMERO = adresse("12 Avenue de Nice 06800 Cagnes-sur-Mer", "housenumber", 1034981.42, 6292857.57);
const VOIE = adresse("Avenue de la Gare 06800 Cagnes-sur-Mer", "street", 1034536.32, 6293297.9);

const COMMUNES = [{ nom: "Cagnes-sur-Mer", code: "06027" }, { nom: "Nice", code: "06088" }];

/**
 * Pose les simulations sur la page. `injoignables` : expressions régulières des adresses à faire échouer ;
 * `zonePlum` : code de la zone du PLUm au point ; `commune` : code INSEE de la commune au point.
 * Rend le journal des adresses simulées (appels), pour compter les requêtes d'un geste.
 */
export async function simuler(page, { injoignables = [], zonePlum = "UBa", commune = "06088" } = {}) {
  const appels = [];
  const repondre = (route, json) => { appels.push(route.request().url()); return route.fulfill({ json }); };
  const coupe = (adresse) => injoignables.some((r) => r.test(adresse));

  await page.route("**/data/limite_metropole.geojson", (route) => route.fulfill({ json: CONTOUR }));

  // Services de la Métropole : seules les lectures de l'appli (f=json, au point, sur une emprise ou par
  // référence) sont simulées ; le reste (dessin des cartes par le SDK) suit son cours.
  await page.route(/^https:\/\/cartes\.nicecotedazur\.org\/.*\/(identify|query)\?/, (route) => {
    const adresseAppel = new URL(route.request().url());
    const p = adresseAppel.searchParams;
    if (p.get("f") !== "json" || !(p.has("geometry") || p.has("where"))) return route.continue();
    if (coupe(adresseAppel.href)) return route.abort();
    if (adresseAppel.pathname.endsWith("/identify")) {
      return repondre(route, { results: adresseAppel.pathname.includes("PLU") && p.get("layers")?.includes("25") ? [zone(zonePlum)] : [] });
    }
    if (adresseAppel.pathname.includes("/Cadastre/Cadastre/MapServer/8/")) {
      const { geometry, ...sansGeometrie } = PARCELLE;
      return repondre(route, { features: [p.get("returnGeometry") === "true" ? PARCELLE : sansGeometrie] });
    }
    return repondre(route, { features: [] });
  });

  await page.route(/^https:\/\/data\.geopf\.fr\/geocodage\/search\?/, (route) => {
    const adresseAppel = route.request().url();
    if (coupe(adresseAppel)) return route.abort();
    const q = new URL(adresseAppel).searchParams.get("q") ?? "";
    return repondre(route, { type: "FeatureCollection", features: /^\d/.test(q) ? [NUMERO] : /gare/i.test(q) ? [NUMERO, VOIE] : [] });
  });
  await page.route(/^https:\/\/geo\.api\.gouv\.fr\/departements\/06\/communes/, (route) => repondre(route, COMMUNES));
  await page.route(/^https:\/\/geo\.api\.gouv\.fr\/communes\?/, (route) => repondre(route, [{ code: commune }]));

  // Flux WFS de la Géoplateforme (GPU, PatriNat) et API de Géorisques : rien au point ni sur l'emprise.
  await page.route(/^https:\/\/data\.geopf\.fr\/wfs\/ows\?/, (route) => repondre(route, { type: "FeatureCollection", features: [] }));
  await page.route(/^https:\/\/www\.georisques\.gouv\.fr\/api\//, (route) => { appels.push(route.request().url()); return route.fulfill({ status: 204, body: "" }); });

  return appels;
}
