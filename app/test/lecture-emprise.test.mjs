import test from "node:test";
import assert from "node:assert/strict";
import {
  simplifierAnneaux, versWkt, centreAnneaux, pointsEchantillon, rayonEmprise,
  requeteFormulaire, requeteIdentifyEmprise, requeteParcellesEmprise, requeteGpuEmprise, lireEmprise,
} from "../lecture-emprise.js";
import { lireService } from "../lecture.js";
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
      return json({ results: [{ layerId: 25, attributes: { LIBELLE: "UEl", LIBELONG: "Zone urbaine", URLFIC: "" } }] });
    }
    if (adresse.includes("/Cadastre/MapServer/8/query")) {
      return json({ features: [{ attributes: { CODEIDENT: "060088 KX0135", CCODEP: "06", CCOCOM: "088", SECT_CAD: " KX", PARCELLE: 135, SURFACE: 366 } }] });
    }
    if (adresse.includes("/api/v1/rga")) return json({ codeExposition: ++rga === 3 ? "3" : "1" });
    if (adresse.includes("/api/v1/zonage_sismique")) return json({ data: [{ code_zone: ++sismique === 2 ? "4" : "3" }] });
    if (adresse.includes("/api/v1/cavites")) return json({ data: [{ nom: "Puits du Ray", type: "Puits" }] });
    if (adresse.includes("/api/v1/mvt")) return json({ data: [] });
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
  assert.deepEqual(Object.keys(r).sort(), ["cadastre", "plum", ...classees].sort());
  assert.deepEqual(r.plum.zones.map((z) => z.code), ["UEl"]);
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
  assert.ok(CALQUES.filter((c) => c.classer).every((c) => r[c.id].erreur === true));
});
