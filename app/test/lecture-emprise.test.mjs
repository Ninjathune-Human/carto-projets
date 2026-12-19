import test from "node:test";
import assert from "node:assert/strict";
import { REGLEMENT_PLUM } from "../reglements-plum.js";
import {
  simplifierAnneaux, versWkt, centreAnneaux, pointsEchantillon, rayonEmprise,
  requeteFormulaire, requeteIdentifyEmprise, requeteParcellesEmprise, requeteGpuEmprise, lireEmprise, lireAltitude, elementsMesures, mesurerRecenses,
} from "../lecture-emprise.js";
import { lireService, lireGpu, lirePlum, requeteIdentify } from "../lecture.js";
import { CALQUES, URL_GPU } from "../calques.js";

const URL_PLUM = CALQUES.find((c) => c.id === "plum").services[0].url;
const URL_CADASTRE = CALQUES.find((c) => c.id === "cadastre").services[0].url;

const CARRE = [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]; // sens horaire : contour selon ArcGIS
const TROU = [[2, 2], [8, 2], [8, 8], [2, 8], [2, 2]];

test("simplification", () => {
  assert.deepEqual(simplifierAnneaux([[[0, 0], [5, 0], [10, 0], [10, 10], [0, 10], [0, 0]]], 0.5), [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]]);
  assert.deepEqual(simplifierAnneaux([[[0, 0], [5, 0.4], [10, 0], [10, 10], [0, 10], [0, 0]]], 0.5), [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]]);
  assert.deepEqual(simplifierAnneaux([[[0, 0], [5, 0.6], [10, 0], [10, 10], [0, 10], [0, 0]]], 0.5), [[[0, 0], [5, 0.6], [10, 0], [10, 10], [0, 10], [0, 0]]]);
  assert.deepEqual(simplifierAnneaux([[[0, 0], [10, 0], [5, 5], [0, 0]]], 0.5), [[[0, 0], [10, 0], [5, 5], [0, 0]]]);
});

test("wkt", () => {
  assert.equal(versWkt([CARRE]), "POLYGON((0 0,0 10,10 10,10 0,0 0))");
  assert.equal(versWkt([CARRE, TROU]), "POLYGON((0 0,0 10,10 10,10 0,0 0),(2 2,8 2,8 8,2 8,2 2))");
  const autre = CARRE.map(([x, y]) => [x + 20.04, y + 0.06]);
  assert.equal(versWkt([CARRE, autre]), "MULTIPOLYGON(((0 0,0 10,10 10,10 0,0 0)),((20 0.1,20 10.1,30 10.1,30 0.1,20 0.1)))");
});

test("echantillon", () => {
  assert.deepEqual(centreAnneaux([CARRE]), [5, 5]);
  assert.deepEqual(pointsEchantillon([CARRE]), [[5, 5], [0, 0], [0, 10], [10, 10], [10, 0]]);
  const cercle = Array.from({ length: 40 }, (_, i) => [Math.cos(-i * Math.PI / 20) * 100, Math.sin(-i * Math.PI / 20) * 100]);
  assert.equal(pointsEchantillon([[...cercle, cercle[0]]]).length, 9);
  assert.equal(rayonEmprise([CARRE], [5, 5]), Math.sqrt(50));
  // Petite emprise en Lambert 93 : sans recentrage, les produits de coordonnées de 10^6 perdent le centre.
  const [x0, y0] = [1039775.5695778577, 6308272.36662298]; // tirage où l'écart mesuré atteignait 83 m
  const petit = [[x0, y0], [x0, y0 + 5], [x0 + 5, y0 + 5], [x0 + 5, y0], [x0, y0]];
  const [cx, cy] = centreAnneaux([petit]);
  assert.ok(Math.hypot(cx - x0 - 2.5, cy - y0 - 2.5) < 0.01, `${cx - x0}, ${cy - y0}`);
});

const EMPRISE = [[[1043400, 6298600], [1043400, 6298700], [1043500, 6298700], [1043500, 6298600], [1043400, 6298600]]];

test("requete_formulaire", () => {
  assert.deepEqual(requeteFormulaire("https://x.fr/identify", { a: "1", b: "deux mots" }), { adresse: "https://x.fr/identify?a=1&b=deux+mots", corps: null });
  const long = "x".repeat(6000);
  assert.deepEqual(requeteFormulaire("https://x.fr/identify", { a: long }), { adresse: "https://x.fr/identify", corps: `a=${long}` });
});

test("identify_emprise", () => {
  const { adresse, corps } = requeteIdentifyEmprise(URL_PLUM, EMPRISE, [25, 26]);
  assert.equal(corps, null);
  const u = new URL(adresse);
  assert.equal(u.origin + u.pathname, `${URL_PLUM}/identify`);
  const p = u.searchParams;
  assert.deepEqual(JSON.parse(p.get("geometry")), { rings: EMPRISE, spatialReference: { wkid: 2154 } });
  assert.equal(p.get("geometryType"), "esriGeometryPolygon");
  assert.equal(p.get("sr"), "2154");
  assert.equal(p.get("layers"), "all:25,26");
  assert.equal(p.get("tolerance"), "0");
  assert.equal(p.get("mapExtent"), "1043400,6298600,1043500,6298700");
  assert.equal(p.get("imageDisplay"), "400,400,96");
  assert.equal(p.get("returnGeometry"), "false");
  assert.equal(p.get("f"), "json");
  const parcelles = new URL(requeteParcellesEmprise(EMPRISE).adresse);
  assert.equal(parcelles.origin + parcelles.pathname, `${URL_CADASTRE}/8/query`);
  assert.equal(parcelles.searchParams.get("geometryType"), "esriGeometryPolygon");
  assert.equal(parcelles.searchParams.get("outFields"), "CODEIDENT,CCODEP,CCOCOM,SECT_CAD,PARCELLE,SURFACE");
  assert.equal(parcelles.searchParams.get("returnGeometry"), "false");
});

test("gpu_emprise", () => {
  const service = { gpu: "assiette_sup_s", filtre: "suptype='ac1'", champs: ["typeass", "nomsuplitt"] };
  const u = new URL(requeteGpuEmprise(service, EMPRISE));
  assert.equal(u.origin + u.pathname, URL_GPU);
  const p = u.searchParams;
  assert.equal(p.get("typeNames"), "wfs_sup:assiette_sup_s");
  assert.equal(p.get("propertyName"), "typeass,nomsuplitt");
  assert.equal(p.get("count"), "200");
  assert.equal(p.get("cql_filter"),
    "(suptype='ac1') AND INTERSECTS(the_geom,SRID=2154;POLYGON((1043400 6298600,1043400 6298700,1043500 6298700,1043500 6298600,1043400 6298600)))");
  assert.equal(new URL(requeteGpuEmprise({ gpu: "patrinat_sic:sic", geom: "geom", champs: ["nom_site"] }, EMPRISE)).searchParams.get("cql_filter"),
    "INTERSECTS(geom,SRID=2154;POLYGON((1043400 6298600,1043400 6298700,1043500 6298700,1043500 6298600,1043400 6298600)))");
  // 2 000 sommets en dents de scie de 3 m : simplifiée davantage jusqu'à tenir en 6 000 caractères.
  const scie = Array.from({ length: 2000 }, (_, i) => {
    const a = (-2 * Math.PI * i) / 2000, r = 500 + (i % 2 ? 3 : -3);
    return [1043450 + r * Math.cos(a), 6298650 + r * Math.sin(a)];
  });
  const longue = requeteGpuEmprise(service, [[...scie, scie[0]]]);
  assert.ok(longue.length <= 6000, String(longue.length));
  assert.match(new URL(longue).searchParams.get("cql_filter"), /^\(suptype='ac1'\) AND INTERSECTS\(the_geom,SRID=2154;POLYGON\(\(/);
  // Dents de scie de 40 m : au-delà de 4 m de tolérance, rectangle englobant (rien de manqué en bordure).
  const grosse = scie.map(([x, y], i) => [x + (i % 2 ? 20 : -20), y]);
  assert.match(new URL(requeteGpuEmprise(service, [[...grosse, grosse[0]]])).searchParams.get("cql_filter"),
    /POLYGON\(\([\d.]+ [\d.]+,[\d.]+ [\d.]+,[\d.]+ [\d.]+,[\d.]+ [\d.]+,[\d.]+ [\d.]+\)\)\)$/);
});

test("lire_service_post", async () => {
  const appels = [];
  const f = async (adresse, options) => { appels.push({ adresse, options }); return { ok: true, json: async () => ({ results: [] }) }; };
  const r = await lireService(f, { adresse: "https://x.fr/identify", corps: "a=1" }, (j) => j.results, 1000);
  assert.deepEqual(r, []);
  assert.equal(appels[0].adresse, "https://x.fr/identify");
  assert.equal(appels[0].options.method, "POST");
  assert.equal(appels[0].options.headers["Content-Type"], "application/x-www-form-urlencoded");
  assert.equal(appels[0].options.body, "a=1");
  await lireService(f, "https://x.fr/q?a=1", (j) => j, 1000);
  assert.equal(appels[1].options.method, undefined);
});

// Emprise de 100 m de côté et élargissement (carré de 2 100 m) : on les reconnaît dans les requêtes à 1042400.
const ELARGIE = [[[1042400, 6297600], [1042400, 6299700], [1044500, 6299700], [1044500, 6297600], [1042400, 6297600]]];
const json = (corps, status = 200) => ({ ok: status < 400, status, json: async () => corps, text: async () => JSON.stringify(corps) });
const parElargie = (adresse, options) => decodeURIComponent(adresse + (options?.body ?? "")).replace(/\+/g, " ").includes("1042400");

function fetchEmprise() {
  const appels = [];
  let rga = 0, sismique = 0;
  const f = async (adresse, options) => {
    appels.push(adresse);
    if (adresse.includes("/PLUm/MapServer/identify")) {
      return json({ results: [{ layerId: 25, attributes: { LIBELLE: "UEl", LIBELONG: "Zone urbaine", URLFIC: "" } },
        { layerId: 25, attributes: { LIBELLE: "UDg", LIBELONG: "Zone urbaine", URLFIC: "" } }] });
    }
    if (adresse.includes("/PLUm_Parcelles_Data/MapServer/0/query")) {
      return json({ features: [{ attributes: { SECT_CAD: "   KX", PARCELLE: 135, CODE_INSEE: "06088", COMMUNE: "NICE", LIB_TAUX: "UEl : zone urbaine", HAUTEUR_MAX: "12", CES: "Non réglementé" } }] });
    }
    if (adresse.includes("/Cadastre/MapServer/8/query")) {
      return json({ features: [{ attributes: { CODEIDENT: "060088 KX0135", CCODEP: "06", CCOCOM: "088", SECT_CAD: " KX", PARCELLE: 135, SURFACE: 366 } }] });
    }
    if (adresse.includes("/api/v1/rga")) return json({ codeExposition: ++rga === 3 ? "3" : "1" });
    if (adresse.includes("/api/v1/zonage_sismique")) return json({ data: [{ code_zone: ++sismique === 2 ? "4" : "3" }] });
    if (adresse.includes("/api/v1/cavites")) return json({ data: [{ nom: "Puits du Ray", type: "Puits" }] });
    if (adresse.includes("/api/v1/mvt")) return json({ data: [] });
    if (adresse.includes("/api/v1/installations_classees")) {
      const i = (raisonSociale, x) => ({ raisonSociale, regime: "Autorisation", coordonneeXAIOT: x, coordonneeYAIOT: 6298650, systemeCoordonneesAIOT: "2154" });
      return json({ data: [i("Loin", 1043900), i("Près", 1043520), i("Dedans", 1043450), { raisonSociale: "Hôtel", regime: "Autres régimes" }] });
    }
    if (adresse.includes("/api/v1/ssp")) return json({ casias: { data: [{ nom_etablissement: "Garage", statut: "En arrêt", geom: null }] }, instructions: { data: [] }, conclusions_sis: { data: null } });
    if (adresse.includes("geo.api.gouv.fr/communes")) return json([{ code: Number(new URL(adresse).searchParams.get("lon")) < 7.2618 ? "06123" : "06088" }]);
    if (adresse.includes("/api/v1/radon")) return json({ data: new URL(adresse).searchParams.get("code_insee").split(",").map((c) => ({ classe_potentiel: c === "06123" ? "2" : "1", libelle_commune: c })) });
    if (adresse.includes("data.geopf.fr/altimetrie")) {
      const n = new URL(adresse).searchParams.get("lon").split("|").length;
      return json({ elevations: Array.from({ length: n }, (_, i) => ({ lon: 7, lat: 43, z: i === 1 ? -99999 : 6.27 + i, acc: "" })) });
    }
    if (adresse.includes("data.geopf.fr")) {
      const type = new URL(adresse).searchParams.get("typeNames");
      if (type === "wfs_sup:assiette_sup_s" && adresse.includes("ac1")) return json({}, 500);
      if (type === "patrinat_znieff1:znieff1") {
        const a = { type: "Feature", properties: { id_mnhn: "930020001", nom_site: "Vallon A" } };
        const b = { type: "Feature", properties: { id_mnhn: "930020002", nom_site: "Vallon B" } };
        return json({ features: parElargie(adresse) ? [a, b] : [a] });
      }
      return json({ features: [] });
    }
    if (adresse.includes("Continuite_Ecologique")) return json({ results: parElargie(adresse, options) ? [{ layerId: 2, attributes: {} }] : [] });
    // Cartes de bruit : niveaux faibles partout (rien à signaler).
    if (adresse.includes("Cartographie_Bruit")) {
      return json({ results: new URL(adresse).searchParams.get("layers").replace("all:", "").split(",").map((id) => ({ layerId: Number(id), attributes: { "Classify.Pixel Value": "36,791000" } })) });
    }
    if (adresse.includes("/identify")) return json({ results: [] });
    throw new Error("adresse inattendue : " + adresse);
  };
  f.appels = appels;
  return f;
}

test("lire_emprise", async () => {
  const f = fetchEmprise();
  const r = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: f, delai: 1000 });
  const classees = CALQUES.filter((c) => c.classer).map((c) => c.id);
  assert.deepEqual(Object.keys(r).sort(), ["altitude", "cadastre", "plum", "plumParcelles", ...classees].sort());
  // Fiches de règlement des zones lues, chargées avec la lecture (module du tome 1 pour UDg).
  assert.match(REGLEMENT_PLUM.zones.UDg.sens, /UDg/);
  // Données du PLUm par parcelle (Métropole), indicatives : une ligne par parcelle de l'emprise.
  assert.deepEqual(r.plumParcelles.parcelles.map((p) => [p.section, p.numero, p.zonage, p.hauteur]), [["KX", 135, "UEl : zone urbaine", "12"]]);
  // Altitude du terrain (IGN) au centre et aux sommets ; une valeur absente (-99999) est écartée.
  const alti = new URL(f.appels.find((a) => a.includes("/altimetrie/")));
  assert.equal(alti.origin + alti.pathname, "https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json");
  assert.equal(alti.searchParams.get("resource"), "ign_rge_alti_wld");
  assert.equal(alti.searchParams.get("lon").split("|").length, 5, "centre et 4 sommets");
  assert.match(alti.searchParams.get("lon").split("|")[0], /^7\.\d{6}$/);
  assert.match(alti.searchParams.get("lat").split("|")[0], /^43\.\d{6}$/);
  assert.deepEqual(r.altitude, { min: 6.27, max: 10.27 });
  assert.deepEqual(r.plum.zones.map((z) => z.code), ["UEl", "UDg"]);
  assert.deepEqual(r.cadastre.parcelles.map((p) => p.ident), ["060088KX0135"]);
  assert.deepEqual(r.monuments, { erreur: true }, "une couche en échec");
  assert.deepEqual(r.sites, { elements: [] });
  assert.deepEqual(r.argiles.elements.map((e) => e.type), ["argiles-forte"]);
  assert.deepEqual(r.sismicite.elements.map((e) => e.type), ["sismicite-4"]);
  assert.equal(f.appels.filter((a) => a.includes("/rga")).length, 5, "centre et 4 sommets");
  const cavites = f.appels.find((a) => a.includes("/cavites"));
  assert.match(cavites, /rayon=571&/);
  assert.deepEqual(r.cavites.elements.map((e) => e.nom), ["Puits du Ray"]);
  assert.deepEqual(r.znieff.elements.map((e) => [e.nom, e.proche ?? false]), [["Vallon A", false], ["Vallon B", true]]);
  assert.deepEqual(r.continuite.elements.map((e) => [e.type, e.proche]), [["reservoir-elargi", true]]);
  assert.deepEqual(r.ppri, { elements: [] });
});

test("lire_emprise_sans_elargie", async () => {
  const r = await lireEmprise({ emprise: EMPRISE, elargie: null, fetch: fetchEmprise(), delai: 1000 });
  assert.deepEqual([r.natura2000, r.znieff, r.continuite], [{ erreur: true }, { erreur: true }, { erreur: true }], "proximité non lue : pas de « rien » à tort");
  assert.deepEqual(r.ppri, { elements: [] });
});

test("lire_emprise_sans_rejet", async () => {
  const r = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: () => { throw new Error("réseau"); }, delai: 1000 });
  assert.deepEqual(r.plum, { erreur: true });
  assert.deepEqual(r.altitude, { erreur: true });
  assert.deepEqual(r.plumParcelles, { erreur: true });
  assert.ok(CALQUES.filter((c) => c.classer).every((c) => r[c.id].erreur === true));
});

// Lot C : lecture mesurée. Les requêtes demandent les géométries ; `mesurer` (ici factice : la mesure est
// portée par la géométrie d'essai) pose aire, distance et direction sur les éléments.
test("requetes_avec_geometrie", () => {
  const p = new URL(requeteIdentifyEmprise(URL_PLUM, EMPRISE, [25], true).adresse).searchParams;
  assert.deepEqual([p.get("returnGeometry"), p.get("maxAllowableOffset"), p.get("geometryPrecision")], ["true", "0.5", "1"]);
  const c = new URL(requeteParcellesEmprise(EMPRISE, true).adresse).searchParams;
  assert.deepEqual([c.get("returnGeometry"), c.get("outSR"), c.get("maxAllowableOffset")], ["true", "2154", "0.5"]);
  const g = new URL(requeteGpuEmprise({ gpu: "patrinat_sic:sic", geom: "geom", champs: ["nom_site"] }, EMPRISE, true)).searchParams;
  assert.deepEqual([g.get("propertyName"), g.get("srsName")], ["nom_site,geom", "EPSG:2154"]);
  assert.equal(new URL(requeteGpuEmprise({ gpu: "patrinat_sic:sic", geom: "geom", champs: ["nom_site"] }, EMPRISE)).searchParams.get("srsName"), null);
});

test("geometrie_gpu", () => {
  const entites = (geometry) => lireGpu({ features: [{ properties: { a: 1 }, geometry }] }, "c")[0];
  assert.deepEqual(entites({ type: "Polygon", coordinates: [[[0, 0], [10, 0], [10, 10], [0, 0]]] }).geometry, { rings: [[[0, 0], [10, 10], [10, 0], [0, 0]]] },
    "anneaux retournés : contour dans le sens horaire, comme ArcGIS");
  assert.deepEqual(entites({ type: "MultiPolygon", coordinates: [[[[0, 0], [1, 0], [1, 1], [0, 0]]], [[[5, 5], [6, 5], [6, 6], [5, 5]]]] }).geometry.rings.length, 2);
  assert.deepEqual(entites({ type: "MultiLineString", coordinates: [[[0, 0], [1, 1]]] }).geometry, { paths: [[[0, 0], [1, 1]]] });
  assert.deepEqual(entites({ type: "Point", coordinates: [3, 4] }).geometry, { x: 3, y: 4 });
  assert.equal("geometry" in entites(null), false);
  assert.equal("geometry" in entites(undefined), false);
});

// Mesure factice : le premier sommet d'un polygone d'essai porte [aire, distance].
const mesurerEssai = (g) => (g.rings ? { aire: g.rings[0][0][0], distance: g.rings[0][0][1], ...(g.rings[0][0][1] > 0 ? { vers: [-100, 0] } : {}) } : g.paths ? { distance: 0 } : {});
const geo = (aire, distance = 0) => ({ rings: [[[aire, distance]]] });

function fetchMesure() {
  const base = fetchEmprise();
  const f = async (adresse, options) => {
    f.appels.push(adresse);
    if (adresse.includes("/PPR/MapServer/identify") && decodeURIComponent(adresse).includes("all:2,3")) {
      const zone = (code, geometry) => ({ layerId: 3, attributes: { "Code de la Zone": code, "Nom de la Zone": code, "Id Gaspar": "X" }, geometry });
      return json({ results: [zone("B", geo(300)), zone("R", geo(5)), zone("B", geo(200)), zone("B", undefined)] });
    }
    if (adresse.includes("/PLUm/MapServer/identify")) {
      const zone = (aire) => ({ layerId: 25, attributes: { LIBELLE: "UEl", LIBELONG: "Zone urbaine", URLFIC: "" }, geometry: geo(aire) });
      return json({ results: [zone(4000), zone(1000), { layerId: 19, layerName: "Marge de recul", attributes: {}, geometry: { paths: [[[0, 0], [1, 1]]] } }] });
    }
    if (adresse.includes("/Cadastre/MapServer/8/query")) {
      return json({ features: [{ attributes: { CODEIDENT: "060088 KX0135", CCODEP: "06", CCOCOM: "088", SECT_CAD: " KX", PARCELLE: 135, SURFACE: 366 }, geometry: geo(120) }] });
    }
    if (adresse.includes("data.geopf.fr") && new URL(adresse).searchParams.get("typeNames") === "patrinat_znieff1:znieff1") {
      const z = (id, nom, aire, distance) => ({ type: "Feature", properties: { id_mnhn: id, nom_site: nom }, geometry: { type: "Polygon", coordinates: [[[aire, distance]]] } });
      return json({ features: parElargie(adresse) ? [z("930020001", "Vallon A", 50, 0), z("930020002", "Vallon B", 0, 120)] : [z("930020001", "Vallon A", 50, 0)] });
    }
    return base(adresse, options);
  };
  f.appels = [];
  return f;
}

test("lire_emprise_mesuree", async () => {
  const f = fetchMesure();
  const r = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: f, delai: 1000, mesurer: mesurerEssai });
  const ppri = Object.fromEntries(r.ppri.elements.map((e) => [e.nom, [e.aire, e.distance]]));
  assert.deepEqual(ppri, { B: [undefined, 0], R: [5, 0] }, "une entité B sans géométrie : aire de B inconnue, jamais une somme partielle");
  assert.deepEqual(r.plum.zones.map((z) => [z.code, z.aire]), [["UEl", 5000]]);
  assert.deepEqual(r.plum.prescriptions, [{ couche: 19, nom: "Marge de recul", code: "", details: [], date: null }]);
  assert.deepEqual(r.cadastre.parcelles.map((p) => [p.numero, p.prise]), [[135, 120]]);
  assert.deepEqual(r.znieff.elements.map((e) => [e.nom, e.proche ?? false, e.aire, e.distance, e.vers]),
    [["Vallon A", false, 50, 0, undefined], ["Vallon B", true, 0, 120, [-100, 0]]], "élément proche : distance et direction");
  assert.ok(f.appels.filter((a) => a.includes("/identify") && !a.includes("Cartographie_Bruit")).every((a) => a.includes("returnGeometry=true")),
    "toutes les lectures d'entités demandent la géométrie (les rasters du bruit n'en ont pas)");
  assert.ok(f.appels.filter((a) => a.includes("data.geopf.fr/wfs") && a.includes("patrinat")).every((a) => a.includes("srsName=EPSG%3A2154")));
  const monuments = f.appels.filter((a) => a.includes("assiette_sup_s") && a.includes("ac1"));
  assert.deepEqual(monuments.map((a) => a.includes("srsName=EPSG%3A2154")), [true, false], "couche en échec : reprise une fois sans géométrie");
  // Sans mesureur : lecture d'aujourd'hui, sans géométrie ni mesure.
  const g = fetchEmprise();
  const sans = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: g, delai: 1000 });
  assert.ok(g.appels.filter((a) => a.includes("/identify")).every((a) => a.includes("returnGeometry=false")));
  assert.ok(!("aire" in sans.plum.zones[0]) && !("prise" in sans.cadastre.parcelles[0]));
  // Une mesure qui échoue ne fait pas échouer la carte.
  const casse = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: fetchMesure(), delai: 1000, mesurer: () => { throw new Error("géométrie invalide"); } });
  assert.deepEqual(casse.ppri.elements.map((e) => [e.nom, e.aire]).sort(), [["B", undefined], ["R", undefined]]);
  assert.deepEqual(casse.plum.zones.map((z) => [z.code, z.aire]), [["UEl", undefined]]);
  assert.deepEqual(casse.cadastre.parcelles.map((p) => p.numero), [135]);
});

test("lire_emprise_proche_mesure", async () => {
  // Élément seulement proche : sa distance et sa direction viennent de la lecture élargie.
  const f = async (adresse, options) => {
    if (adresse.includes("Continuite_Ecologique")) {
      return json({ results: parElargie(adresse, options) ? [{ layerId: 2, attributes: {}, geometry: geo(0, 340) }] : [] });
    }
    return fetchEmprise()(adresse, options);
  };
  const r = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: f, delai: 1000, mesurer: mesurerEssai });
  assert.deepEqual(r.continuite.elements.map((e) => [e.type, e.proche, e.distance, e.vers]), [["reservoir-elargi", true, 340, [-100, 0]]]);
});

test("altitude_sans_valeur", () => {
  assert.deepEqual(lireAltitude({ elevations: [{ z: 6.27 }, { z: 7 }, { z: -99999 }] }), { min: 6.27, max: 7 });
  assert.throws(() => lireAltitude({ elevations: [{ z: -99999 }] }));
  assert.throws(() => lireAltitude({}));
});

// Mesures partielles ou aberrantes : une aire inconnue rend inconnue celle de tout l'élément (une somme
// partielle ferait dire « en limite » à tort) ; une distance non finie est ignorée.
test("mesures_partielles", () => {
  const zone = (code, geometry) => ({ layerId: 3, attributes: { "Code de la Zone": code, "Nom de la Zone": code, "Id Gaspar": "X" }, geometry });
  const classer = CALQUES.find((c) => c.id === "ppri").classer;
  const par = (elements) => Object.fromEntries(elements.map((e) => [e.nom, [e.aire, e.distance]]));
  assert.deepEqual(par(elementsMesures([zone("B", geo(300)), zone("B", geo(200)), zone("R", geo(5))], classer, mesurerEssai)), { B: [500, 0], R: [5, 0] }, "deux polygones B : aires sommées");
  const echec = (g) => (g.rings[0][0][0] === 390 ? {} : mesurerEssai(g));
  assert.deepEqual(par(elementsMesures([zone("B", geo(390)), zone("B", geo(1))], classer, echec)).B[0], undefined, "un polygone non mesuré");
  assert.deepEqual(par(elementsMesures([zone("B", geo(1)), zone("B", geo(390))], classer, echec)).B[0], undefined, "quel que soit l'ordre");
  const nan = (g) => ({ aire: g.rings[0][0][0], distance: g.rings[0][0][0] === 1 ? NaN : 40 });
  assert.deepEqual(par(elementsMesures([zone("B", geo(2)), zone("B", geo(1))], classer, nan)).B, [3, 40], "distance non finie ignorée");
  // PLUm : même règle pour une zone en plusieurs polygones.
  const plum = (aires) => lirePlum({ results: aires.map((a) => ({ layerId: 25, attributes: { LIBELLE: "UEl", LIBELONG: "", URLFIC: "" }, geometry: geo(a) })) }, echec).zones[0].aire;
  assert.equal(plum([300, 200]), 500);
  assert.equal(plum([390, 2]), undefined);
  assert.equal(plum([2, 390]), undefined);
});

test("lecture_mesuree_en_echec", async () => {
  // Une lecture avec géométrie en échec est reprise sans géométrie : la carte reste lue, sans mesure.
  const f = async (adresse, options) => {
    f.appels.push(adresse);
    if (adresse.includes("/PPR/MapServer/identify") && decodeURIComponent(adresse).includes("all:2,3")) {
      if (adresse.includes("returnGeometry=true")) return json({}, 500);
      return json({ results: [{ layerId: 3, attributes: { "Code de la Zone": "B", "Nom de la Zone": "B", "Id Gaspar": "X" } }] });
    }
    return fetchEmprise()(adresse, options);
  };
  f.appels = [];
  const r = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: f, delai: 1000, mesurer: mesurerEssai });
  assert.deepEqual(r.ppri.elements.map((e) => [e.nom, e.aire]), [["B", undefined]]);
  assert.equal(f.appels.filter((a) => a.includes("/PPR/MapServer/identify") && decodeURIComponent(a).includes("all:2,3")).length, 2);
});

// Objets recensés autour de l'emprise (installations classées, sols pollués) : géométrie changée en mesure.
test("mesurer_recenses", () => {
  const e = (type, nom, geometrie) => ({ type, numero: "", nom, detail: "", ...(geometrie ? { geometrie } : {}) });
  const mesurer = (g) => (g.rings ? { aire: g.aire, distance: g.d, vers: [1, 0] } : { distance: g.d, ...(g.d > 0 ? { vers: [0, -1] } : {}) });
  const lus = [e("sis", "S", { rings: [], aire: 120, d: 0 }), e("casias", "loin", { x: 0, y: 0, d: 150 }), e("casias", "sans géométrie"), e("casias", "près", { x: 0, y: 0, d: 40 }),
    e("casias", "dedans", { x: 0, y: 0, d: 0 }), e("casias", "hors rayon", { x: 0, y: 0, d: 260 }), e("site-pollue", "voisin", { rings: [], aire: 0, d: 12 })];
  // Mesuré : distance, direction, part ; « proche » hors de l'emprise ; au-delà du rayon, écarté ; par type puis du plus près au plus loin.
  assert.deepEqual(mesurerRecenses(lus, mesurer, 200), [
    { type: "sis", numero: "", nom: "S", detail: "", distance: 0, vers: [1, 0], aire: 120 },
    { type: "casias", numero: "", nom: "dedans", detail: "", distance: 0 },
    { type: "casias", numero: "", nom: "près", detail: "", distance: 40, vers: [0, -1], proche: true },
    { type: "casias", numero: "", nom: "loin", detail: "", distance: 150, vers: [0, -1], proche: true },
    { type: "casias", numero: "", nom: "sans géométrie", detail: "" },
    { type: "site-pollue", numero: "", nom: "voisin", detail: "", distance: 12, vers: [1, 0], aire: 0, proche: true },
  ]);
  // Sans mesure : la géométrie est retirée, rien n'est écarté ; un objet qui portait une géométrie, ou que le
  // classement dit non mesurable, est dit « non mesuré » (il n'est pas affirmé sur le terrain).
  assert.deepEqual(mesurerRecenses(lus, null, 200).map((x) => [x.nom, x.nonMesure ?? false, "geometrie" in x]),
    lus.map((x) => [x.nom, x.nom !== "sans géométrie", false]), "un objet sans géométrie ni marque (cavité) reste tel quel");
  assert.deepEqual(mesurerRecenses([{ ...lus[2], nonMesure: true }], mesurer, 200), [{ type: "casias", numero: "", nom: "sans géométrie", detail: "", nonMesure: true }]);
  // Mesure qui lève ou sans distance : élément gardé, non mesuré.
  assert.deepEqual(mesurerRecenses([lus[1]], () => { throw new Error("géométrie invalide"); }, 200), [{ type: "casias", numero: "", nom: "loin", detail: "", nonMesure: true }]);
  assert.deepEqual(mesurerRecenses([lus[1]], () => ({ distance: NaN }), 200), [{ type: "casias", numero: "", nom: "loin", detail: "", nonMesure: true }]);
  assert.deepEqual(mesurerRecenses([], mesurer, 200), []);
});

// Lot G1 : installations classées et sols pollués autour de l'emprise, radon par communes.
test("lire_emprise_pollutions", async () => {
  // Distance d'un point à l'emprise d'essai (carré de 100 m) : écart en x au bord est, 0 dedans.
  const mesurer = (g) => (typeof g.x === "number" ? { distance: Math.max(0, g.x - 1043500), ...(g.x > 1043500 ? { vers: [1, 0] } : {}) } : g.rings ? { aire: g.rings[0][0][0], distance: g.rings[0][0][1] } : { distance: 0 });
  const f = fetchEmprise();
  const r = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: f, delai: 1000, mesurer });
  // Installations : régime retenu seulement ; mesurées, du plus près au plus loin ; à plus de 500 m de l'emprise, écartée.
  assert.deepEqual(r.icpe.elements.map((e) => [e.nom, e.distance, e.proche ?? false, "geometrie" in e]), [["Dedans", 0, false, false], ["Près", 20, true, false], ["Loin", 400, true, false]]);
  const icpe = new URL(f.appels.find((a) => a.includes("installations_classees")));
  assert.equal(icpe.searchParams.get("rayon"), String(Math.ceil(Math.hypot(50, 50) + 500)), "rayon de l'emprise plus celui de la carte");
  assert.equal(new URL(f.appels.find((a) => a.includes("/api/v1/ssp"))).searchParams.get("rayon"), String(Math.ceil(Math.hypot(50, 50) + 200)));
  assert.deepEqual(r.solspollues.elements, [{ type: "casias", numero: "", nom: "Garage", detail: "en arrêt", nonMesure: true }], "sans géométrie : gardé, non mesuré");
  // Radon : communes du centre et des sommets, une seule demande, catégorie la plus forte.
  assert.deepEqual(r.radon.elements.map((e) => e.type), ["radon-2"]);
  assert.equal(f.appels.filter((a) => a.includes("geo.api.gouv.fr/communes")).length, 5);
  assert.equal(f.appels.filter((a) => a.includes("/api/v1/radon")).length, 1);
  // Sans mesure (panneau) : rien d'écarté, rien d'affirmé sur la position.
  const sans = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: fetchEmprise(), delai: 1000 });
  assert.deepEqual(sans.icpe.elements.map((e) => [e.nom, Object.keys(e).sort().join()]), ["Loin", "Près", "Dedans"].map((n) => [n, "detail,nom,nonMesure,numero,type"]));
  // Liste coupée par la pagination de l'API : la carte ne peut pas dire ce qu'elle n'a pas lu.
  const coupe = (chemin, corps) => { const base = fetchEmprise(); return async (adresse, options) => (adresse.includes(chemin) ? json(corps) : base(adresse, options)); };
  const tronquee = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: coupe("installations_classees", { total_pages: 2, data: [] }), delai: 1000 });
  assert.deepEqual(tronquee.icpe, { erreur: true });
  const sols = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: coupe("/api/v1/ssp", { casias: { total_pages: 3, data: [] }, instructions: { total_pages: 1, data: [] } }), delai: 1000 });
  assert.deepEqual(sols.solspollues, { erreur: true });
  assert.deepEqual((await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: coupe("/api/v1/cavites", { total_pages: 0, data: [] }), delai: 1000 })).cavites, { elements: [] }, "aucune page : rien à signaler");
});

// Lot G2 : un identify sur un polygone ne rend qu'un pixel du raster ; l'emprise est lue au centre et aux
// sommets, le niveau le plus fort de chaque indicateur est retenu.
test("lire_emprise_bruit", async () => {
  const BRUIT = CALQUES.find((c) => c.id === "bruitroute").services[0].url;
  const points = pointsEchantillon(EMPRISE);
  const base = fetchEmprise();
  // Niveaux par point : le plus fort Lden à un sommet, le plus fort Ln à un autre, la mer au dernier.
  const NIVEAUX = [["50", "45"], ["66.2", "40"], ["61,5", "51"], ["NoData", "NoData"], ["55", "44"]];
  const bruit = (reponse) => {
    const appels = [];
    const enCours = {};
    const f = async (adresse, options) => {
      if (!adresse.includes("Cartographie_Bruit")) return base(adresse, options);
      appels.push(adresse);
      const u = new URL(adresse).searchParams;
      const i = points.findIndex(([x, y]) => u.get("geometry") === `${x},${y}`);
      const couches = u.get("layers");
      enCours[couches] = (enCours[couches] ?? 0) + 1;
      f.ensemble = Math.max(f.ensemble, enCours[couches]);
      await new Promise((tenir) => setTimeout(tenir, 2));
      try { return await reponse(i, couches.replace("all:", "").split(",").map(Number), adresse); } finally { enCours[couches]--; }
    };
    f.appels = appels;
    f.ensemble = 0;
    return f;
  };
  const niveaux = (i, [a, b]) => json({ results: [{ layerId: a, attributes: { "Classify.Pixel Value": NIVEAUX[i][0] } }, { layerId: b, attributes: { "Classify.Pixel Value": NIVEAUX[i][1] } }] });
  const f = bruit(niveaux);
  const r = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: f, delai: 1000 });
  assert.equal(points.length, 5);
  assert.deepEqual(f.appels.filter((a) => a.includes("all%3A1%2C3")).sort(), points.map((p) => requeteIdentify(BRUIT, p, [1, 3])).sort(), "un identify par point, sur les deux rasters de la source");
  assert.equal(f.appels.length, 15);
  // Un point après l'autre pour chaque carte : le serveur de la Métropole ne sert que six requêtes à la fois,
  // des lectures de bruit lentes lancées ensemble feraient attendre, donc échouer, les autres cartes.
  assert.equal(f.ensemble, 1);
  assert.deepEqual(r.bruitroute, { elements: [{ type: "bruit-route", numero: "", nom: "", detail: "Lden 66,2 dB(A), Ln 51,0 dB(A)" }] });
  assert.deepEqual(r.bruitfer.elements.map((e) => e.type), ["bruit-fer"]);
  assert.deepEqual(r.bruitindustrie.elements.map((e) => e.type), ["bruit-industrie"]);
  // Un point en échec : la carte est injoignable (le plus fort niveau peut manquer), les deux autres sont lues.
  const troue = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, delai: 1000,
    fetch: bruit((i, couches, adresse) => (couches[0] === 6 && i === 2 ? json({}, 500) : niveaux(i, couches, adresse))) });
  assert.deepEqual([troue.bruitfer, troue.bruitroute.elements.length, troue.bruitindustrie.elements.length], [{ erreur: true }, 1, 1]);
  const echec = bruit((i, couches, adresse) => (couches[0] === 6 && i === 2 ? json({}, 500) : niveaux(i, couches, adresse)));
  await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, delai: 1000, fetch: echec });
  assert.equal(echec.appels.filter((a) => a.includes("all%3A6%2C8")).length, 3, "lecture arrêtée au premier point en échec");
  // Aucun niveau lisible à aucun point : injoignable, jamais « rien ».
  const mer = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, delai: 1000, fetch: bruit((i, couches) => json({ results: couches.map((layerId) => ({ layerId, attributes: { "Classify.Pixel Value": "NoData" } })) })) });
  assert.deepEqual([mer.bruitroute, mer.bruitfer, mer.bruitindustrie], [{ erreur: true }, { erreur: true }, { erreur: true }]);
  // Sous les seuils partout : rien à signaler.
  assert.deepEqual((await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: fetchEmprise(), delai: 1000 })).bruitroute, { elements: [] });
  // Délai propre au service : une réponse plus lente que le délai commun est encore lue.
  const lent = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, delai: 20,
    fetch: bruit(async (i, couches) => { await new Promise((tenir) => setTimeout(tenir, 80)); return niveaux(i, couches); }) });
  assert.deepEqual(lent.bruitroute.elements.map((e) => e.type), ["bruit-route"]);
});

// Lot G3 : la servitude T1 est lue sur l'emprise par le Géoportail de l'urbanisme ; le calque du potentiel
// solaire, sans lecture, n'est pas dans le résultat (ni « rien », ni injoignable).
test("lire_emprise_voies_ferrees", async () => {
  const base = fetchEmprise();
  const f = async (adresse, options) => (adresse.includes("data.geopf.fr/wfs") && decodeURIComponent(adresse).includes("suptype='t1'")
    ? json({ features: [{ type: "Feature", properties: { typeass: "Zone de protection" } }] }) : base(adresse, options));
  const r = await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: f, delai: 1000 });
  assert.deepEqual(r.voiesferrees, { elements: [{ type: "t1", numero: "", nom: "", detail: "" }] });
  assert.ok(!("solaire" in r));
  assert.deepEqual((await lireEmprise({ emprise: EMPRISE, elargie: ELARGIE, fetch: fetchEmprise(), delai: 1000 })).voiesferrees, { elements: [] });
});
