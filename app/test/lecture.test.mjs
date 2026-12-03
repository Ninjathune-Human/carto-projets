import { test } from "node:test";
import assert from "node:assert/strict";
import {
  requeteIdentify, requeteIdentifyPlum, requeteParcelle, lirePlum, lireParcelle, lirePoint,
} from "../lecture.js";
import { CALQUES, COUCHES_PLUM } from "../calques.js";

const URL_PLUM = CALQUES.find((c) => c.id === "plum").services[0].url;
const URL_CADASTRE = CALQUES.find((c) => c.id === "cadastre").services[0].url;
const POINT = [1043452, 6298612];

const ZONE = { layerId: 25, layerName: "Zonage réglementaire", attributes: { LIBELLE: "UBa ", LIBELONG: "Zone urbaine", URLFIC: "https://exemple.fr/UBa.pdf" } };
const REPONSE_PLUM = { results: [ZONE] };
const REPONSE_CADASTRE = { features: [{ attributes: { SECT_CAD: "   LA", PARCELLE: 51, SURFACE: 745, IDENT: "   LA0051" } }] };

// Réponse JSON factice.
const ok = (corps) => ({ ok: true, json: async () => corps });

// fetch factice : répond selon l'adresse, note les appels.
function fetchFactice(reponses) {
  const appels = [];
  const f = async (adresse, options) => {
    appels.push({ adresse, signal: options && options.signal });
    const r = adresse.startsWith(URL_PLUM) ? reponses.plum : reponses.cadastre;
    return typeof r === "function" ? r() : r;
  };
  f.appels = appels;
  return f;
}

test("couches_lues", () => {
  assert.equal(COUCHES_PLUM.length, 86);
  assert.deepEqual(COUCHES_PLUM.slice(0, 3), [0, 1, 2]);
  assert.deepEqual(COUCHES_PLUM.slice(-3), [83, 95, 96]);
});

test("requete_identify", () => {
  const u = new URL(requeteIdentifyPlum(URL_PLUM, POINT));
  assert.ok(u.pathname.endsWith("/identify"));
  const p = u.searchParams;
  assert.equal(p.get("geometry"), "1043452,6298612");
  assert.equal(p.get("geometryType"), "esriGeometryPoint");
  const couches = [...Array(84).keys(), 95, 96];
  assert.equal(p.get("layers"), "all:" + couches.join(","));
  assert.equal(p.get("tolerance"), "3");
  assert.equal(p.get("sr"), "2154");
  assert.equal(p.get("imageDisplay"), "400,400,96");
  assert.equal(p.get("returnGeometry"), "false");
  assert.equal(p.get("f"), "json");
  const [x0, y0, x1, y1] = p.get("mapExtent").split(",").map(Number);
  const demi = (400 * 1000 * 0.0254 / 96) / 2;
  assert.ok(Math.abs(x0 - (POINT[0] - demi)) < 1e-6);
  assert.ok(Math.abs(x1 - (POINT[0] + demi)) < 1e-6);
  assert.ok(Math.abs(y0 - (POINT[1] - demi)) < 1e-6);
  assert.ok(Math.abs(y1 - (POINT[1] + demi)) < 1e-6);
});

test("requete_parcelle", () => {
  const u = new URL(requeteParcelle(URL_CADASTRE, POINT));
  assert.ok(u.pathname.endsWith("/8/query"));
  const p = u.searchParams;
  assert.equal(p.get("geometry"), "1043452,6298612");
  assert.equal(p.get("geometryType"), "esriGeometryPoint");
  assert.equal(p.get("inSR"), "2154");
  assert.equal(p.get("spatialRel"), "esriSpatialRelIntersects");
  assert.equal(p.get("outFields"), "SECT_CAD,PARCELLE,SURFACE,IDENT");
  assert.equal(p.get("returnGeometry"), "false");
  assert.equal(p.get("f"), "json");
});

test("lire_plum", () => {
  const json = { results: [
    ZONE, ZONE,
    { layerId: 74, layerName: "Espaces Boisés Classés", attributes: {} },
    { layerId: 19, layerName: "Marge de recul en bordure de voie", attributes: {} },
    { layerId: 19, layerName: "Marge de recul en bordure de voie", attributes: {} },
  ] };
  assert.deepEqual(lirePlum(json), {
    zones: [{ code: "UBa", libelle: "Zone urbaine", url: "https://exemple.fr/UBa.pdf" }],
    prescriptions: ["Marge de recul en bordure de voie", "Espaces Boisés Classés"],
  });
});

test("lire_plum_null", () => {
  const zone = (attributes) => ({ layerId: 25, layerName: "Zonage réglementaire", attributes });
  const a = lirePlum({ results: [zone({ LIBELLE: "N", LIBELONG: "Null", URLFIC: "Null" })] });
  assert.deepEqual(a.zones, [{ code: "N", libelle: "", url: null }]);
  const b = lirePlum({ results: [zone({ LIBELLE: "N", LIBELONG: "Null", URLFIC: "fichier.pdf" })] });
  assert.equal(b.zones[0].url, null);
});

test("lire_plum_erreur", () => {
  assert.throws(() => lirePlum({ error: { code: 400, message: "x" } }));
  assert.throws(() => lirePlum({}));
});

test("lire_parcelle", () => {
  assert.deepEqual(lireParcelle(REPONSE_CADASTRE), { section: "LA", numero: 51, contenance: 745 });
  assert.equal(lireParcelle({ features: [] }), null);
  assert.deepEqual(
    lireParcelle({ features: [{ attributes: { SECT_CAD: "AB", PARCELLE: 3, SURFACE: null } }] }),
    { section: "AB", numero: 3, contenance: null });
  assert.throws(() => lireParcelle({ error: { code: 400, message: "x" } }));
  assert.throws(() => lireParcelle({}));
});

test("lire_parcelle_sans_numero", () => {
  assert.equal(lireParcelle({ features: [{ attributes: { SECT_CAD: "AB", PARCELLE: null, SURFACE: 10 } }] }), null);
  assert.equal(lireParcelle({ features: [{ attributes: { SECT_CAD: "AB", SURFACE: 10 } }] }), null);
  assert.equal(lireParcelle({ features: [{ attributes: { SECT_CAD: "AB", PARCELLE: "Null" } }] }), null);
});

test("lire_point", async () => {
  const f = fetchFactice({ plum: ok(REPONSE_PLUM), cadastre: ok(REPONSE_CADASTRE) });
  const r = await lirePoint({ point: POINT, calques: ["plum", "cadastre"], fetch: f });
  assert.deepEqual(r.plum.zones.map((z) => z.code), ["UBa"]);
  assert.deepEqual(r.cadastre, { parcelle: { section: "LA", numero: 51, contenance: 745 } });
  assert.equal(f.appels.length, 2);
});

test("lire_point_un_seul_calque", async () => {
  const f = fetchFactice({ plum: ok(REPONSE_PLUM), cadastre: ok(REPONSE_CADASTRE) });
  const r = await lirePoint({ point: POINT, calques: ["cadastre"], fetch: f });
  assert.ok(!("plum" in r));
  assert.ok(r.cadastre.parcelle);
  assert.ok(f.appels.every((a) => !a.adresse.startsWith(URL_PLUM)));
});

test("lire_point_echecs", async () => {
  const erreur = { erreur: true };
  // service en erreur ArcGIS (HTTP 200) : l'autre reste rempli
  let f = fetchFactice({ plum: ok({ error: { code: 500, message: "x" } }), cadastre: ok(REPONSE_CADASTRE) });
  let r = await lirePoint({ point: POINT, calques: ["plum", "cadastre"], fetch: f });
  assert.deepEqual(r.plum, erreur);
  assert.ok(r.cadastre.parcelle);
  // fetch qui rejette
  f = fetchFactice({ plum: () => { throw new TypeError("réseau"); }, cadastre: ok(REPONSE_CADASTRE) });
  r = await lirePoint({ point: POINT, calques: ["plum", "cadastre"], fetch: f });
  assert.deepEqual(r.plum, erreur);
  // HTTP non OK
  f = fetchFactice({ plum: ok(REPONSE_PLUM), cadastre: { ok: false, status: 503, json: async () => ({}) } });
  r = await lirePoint({ point: POINT, calques: ["plum", "cadastre"], fetch: f });
  assert.deepEqual(r.cadastre, erreur);
  assert.ok(r.plum.zones);
  // JSON illisible
  f = fetchFactice({ plum: { ok: true, json: async () => { throw new SyntaxError("json"); } }, cadastre: ok(REPONSE_CADASTRE) });
  r = await lirePoint({ point: POINT, calques: ["plum"], fetch: f });
  assert.deepEqual(r.plum, erreur);
});

test("lire_point_delai", async () => {
  let signal;
  const f = (adresse, options) => { signal = options.signal; return new Promise(() => {}); };
  const r = await lirePoint({ point: POINT, calques: ["plum"], fetch: f, delai: 20 });
  assert.deepEqual(r, { plum: { erreur: true } });
  assert.equal(signal.aborted, true);
});

test("lire_point_abandon", async () => {
  const externe = new AbortController();
  let signal;
  const f = (adresse, options) => { signal = options.signal; return new Promise(() => {}); };
  const attente = lirePoint({ point: POINT, calques: ["cadastre"], fetch: f, signal: externe.signal, delai: 5000 });
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(signal.aborted, false);
  externe.abort();
  const r = await attente;
  assert.equal(signal.aborted, true);
  assert.deepEqual(r, { cadastre: { erreur: true } });
});

test("lire_point_deja_abandonne", async () => {
  const externe = new AbortController();
  externe.abort();
  let signal;
  const f = (adresse, options) => { signal = options.signal; return new Promise(() => {}); };
  const r = await lirePoint({ point: POINT, calques: ["cadastre"], fetch: f, signal: externe.signal, delai: 5000 });
  assert.equal(signal.aborted, true);
  assert.deepEqual(r, { cadastre: { erreur: true } });
});

const SERV = CALQUES.find((c) => c.id === "monuments").services[0].url;
const URL_SPR = CALQUES.find((c) => c.id === "spr").services[0].url;
const couchesDe = (adresse) => new URL(adresse).searchParams.get("layers");

// fetch factice des cartes lues : répond selon le service et les couches interrogés.
function fetchCartes(reponses) {
  const appels = [];
  const f = async (adresse) => {
    appels.push(adresse);
    const r = reponses[`${adresse.startsWith(URL_SPR) ? "spr" : "serv"} ${couchesDe(adresse)}`] ?? ok({ results: [] });
    return typeof r === "function" ? r() : r;
  };
  f.appels = appels;
  return f;
}

test("requete_identify_tolerance", () => {
  const plum = new URL(requeteIdentifyPlum(URL_PLUM, POINT)).searchParams;
  const s = new URL(requeteIdentify(SERV, POINT, [0, 21]));
  assert.equal(s.searchParams.get("layers"), "all:0,21");
  for (const cle of ["mapExtent", "geometry", "tolerance", "sr", "imageDisplay", "returnGeometry", "f"]) {
    assert.equal(s.searchParams.get(cle), plum.get(cle), cle);
  }
  assert.equal(new URL(requeteIdentify(SERV, POINT, [25], 95)).searchParams.get("tolerance"), "95");
});

test("lire_point_monuments", async () => {
  const f = fetchCartes({ "serv all:0,21": ok({ results: [
    { layerId: 21, layerName: "x", attributes: { IDENT: "64", LIBELLE: "Musée Masséna", TYPE_: "I" } },
  ] }) });
  const r = await lirePoint({ point: POINT, calques: ["monuments"], fetch: f });
  assert.deepEqual(r, { monuments: { elements: [{ type: "abords", numero: "64", nom: "Musée Masséna (inscrit)", detail: "" }] } });
  assert.deepEqual(f.appels.map(couchesDe), ["all:0,21"]);
});

test("lire_point_meme_service", async () => {
  const f = fetchCartes({
    "serv all:0,21": ok({ results: [{ layerId: 0, layerName: "x", attributes: { IDENT: "3", LIBELLE_: "Cathédrale", TYPE_: "C" } }] }),
    "serv all:28,29,30,31": ok({ results: [{ layerId: 29, layerName: "x", attributes: { BUFFERDIST: "50" } }] }),
  });
  const r = await lirePoint({ point: POINT, calques: ["monuments", "electricite"], fetch: f });
  assert.deepEqual(r.monuments.elements.map((e) => e.type), ["mh-classe"]);
  assert.deepEqual(r.electricite.elements.map((e) => e.type), ["corridor-electrique"]);
  assert.equal(f.appels.length, 2);
});

test("lire_point_ppr_tolerance", async () => {
  const f = fetchCartes({});
  await lirePoint({ point: POINT, calques: ["ppr-paillon", "gaz"], fetch: f });
  const tol = Object.fromEntries(f.appels.map((a) => [couchesDe(a), new URL(a).searchParams.get("tolerance")]));
  assert.deepEqual(tol, { "all:25": "95", "all:26,27": "3" });
});

test("lire_point_une_carte_en_echec", async () => {
  const cas = [ok({ error: { code: 500, message: "x" } }), ok({}), () => { throw new TypeError("réseau"); },
    { ok: false, status: 503, json: async () => ({}) }];
  for (const panne of cas) {
    const f = fetchCartes({ "serv all:22": panne, "spr all:0": ok({ results: [] }) });
    const r = await lirePoint({ point: POINT, calques: ["sites", "spr"], fetch: f });
    assert.deepEqual(r, { sites: { erreur: true }, spr: { elements: [] } });
  }
});

test("lire_point_sans_carte_lue", async () => {
  const f = fetchFactice({ plum: ok(REPONSE_PLUM), cadastre: ok(REPONSE_CADASTRE) });
  const r = await lirePoint({ point: POINT, calques: ["plum", "cadastre", "inconnue"], fetch: f });
  assert.deepEqual(Object.keys(r).sort(), ["cadastre", "plum"]);
  assert.equal(f.appels.length, 2);
});
