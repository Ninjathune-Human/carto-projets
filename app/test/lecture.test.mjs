import { test } from "node:test";
import assert from "node:assert/strict";
import {
  requeteIdentify, requeteIdentifyPlum, requeteParcelle, requeteGpu, requeteGeorisques, lirePlum, lireParcelle, lireGpu, lirePoint,
  requeteParcelleGeo, lireParcelleGeo, requeteParcellesCoupees, lireParcellesCoupees, nomCommune,
  requeteCommune, requeteCommunes, lireParCommunes,
} from "../lecture.js";
import { versL93 } from "../l93.js";
import { REGLEMENT_PLUM } from "../reglements-plum.js";
import { CALQUES, COUCHES_PLUM, URL_PLUM, URL_PARCELLES_PLUM } from "../calques.js";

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
    zones: [{ code: "UBa", libelle: "Zone urbaine", url: "https://exemple.fr/UBa.pdf", date: null }],
    prescriptions: [
      { couche: 19, nom: "Marge de recul en bordure de voie", code: "", details: [], date: null },
      { couche: 74, nom: "Espaces Boisés Classés", code: "", details: [], date: null },
    ],
  });
});

test("lire_plum_prescriptions", () => {
  const p = (layerId, layerName, attributes, geometry) => ({ layerId, layerName, attributes, ...(geometry ? { geometry } : {}) });
  const er = (txt, date) => p(5, "ER (surfacique)", { LIBELLE: "Emplacement réservé", TXT: txt, LIB_VAL1: "Voie nouvelle", DATVALID: date }, { rings: [[[0, 0]]] });
  const mesurer = (g) => (g.rings ? { aire: 100, distance: 0 } : { distance: 0 });
  const r = lirePlum({ results: [er("V1", "20191025"), er("V1", "20260727"), er("V2", "20191025"),
    p(19, "Marge de recul", {}, { paths: [[[0, 0], [1, 1]]] }), p(19, "Marge de recul", {})] }, mesurer);
  assert.deepEqual(r.prescriptions, [
    { couche: 5, nom: "Emplacement réservé", code: "V1", details: ["Voie nouvelle"], date: "20260727", aire: 200 },
    { couche: 5, nom: "Emplacement réservé", code: "V2", details: ["Voie nouvelle"], date: "20191025", aire: 100 },
    { couche: 19, nom: "Marge de recul", code: "", details: [], date: null },
  ]);
  // Un polygone non mesuré rend l'aire du groupe inconnue, dans un sens comme dans l'autre.
  const partiel = (g) => (g.rings ? { aire: 100 } : {});
  const casse = lirePlum({ results: [er("V1", ""), { ...er("V1", ""), geometry: { rings: null } }] }, partiel);
  assert.ok("aire" in casse.prescriptions[0] && casse.prescriptions[0].aire === undefined);
  const casse2 = lirePlum({ results: [{ ...er("V1", ""), geometry: { rings: null } }, er("V1", "")] }, partiel);
  assert.ok("aire" in casse2.prescriptions[0] && casse2.prescriptions[0].aire === undefined);
  // Polygone sans géométrie dans une lecture mesurée : aire inconnue, pas absente.
  const sans = lirePlum({ results: [er("V1", ""), { ...p(5, "ER (surfacique)", { LIBELLE: "Emplacement réservé", TXT: "V1", LIB_VAL1: "Voie nouvelle" }), geometryType: "esriGeometryPolygon" }] }, mesurer);
  assert.ok("aire" in sans.prescriptions[0] && sans.prescriptions[0].aire === undefined);
  // Sans mesure : pas de champ aire.
  assert.ok(!("aire" in lirePlum({ results: [er("V1", "")] }).prescriptions[0]));
  // Zone : date portée, la plus récente de ses polygones.
  const zone = (date) => ({ layerId: 25, attributes: { LIBELLE: "UEl", LIBELONG: "", URLFIC: "", DATVALID: date } });
  assert.equal(lirePlum({ results: [zone("20221006")] }).zones[0].date, "20221006");
  assert.equal(lirePlum({ results: [zone("20191025"), zone("20221006"), zone("Null")] }).zones[0].date, "20221006");
  // Objet sans attributs ni nom de sous-couche : ignoré.
  assert.deepEqual(lirePlum({ results: [{ layerId: 40 }] }).prescriptions, []);
});

test("lire_plum_null", () => {
  const zone = (attributes) => ({ layerId: 25, layerName: "Zonage réglementaire", attributes });
  const a = lirePlum({ results: [zone({ LIBELLE: "N", LIBELONG: "Null", URLFIC: "Null" })] });
  assert.deepEqual(a.zones, [{ code: "N", libelle: "", url: null, date: null }]);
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
  assert.equal(f.appels.length, 4, "PLUm, commune du point, données de la parcelle du PLUm, cadastre");
});

// Le PLUm lu au point porte la commune (code INSEE, geo.api.gouv.fr) : la fiche du point y prend les
// spécificités locales du règlement. Commune illisible ou injoignable : null, le PLUm reste lu.
test("lire_point_commune_du_plum", async () => {
  const geo = (reponse) => async (adresse) => (adresse.startsWith(URL_PLUM) ? ok(REPONSE_PLUM)
    : adresse.startsWith("https://geo.api.gouv.fr/communes?") ? (typeof reponse === "function" ? reponse() : reponse) : ok({}));
  let r = await lirePoint({ point: POINT, calques: ["plum"], fetch: geo(ok([{ code: "06027" }])) });
  assert.equal(r.plum.commune, "06027");
  assert.deepEqual(r.plum.zones.map((z) => z.code), ["UBa"]);
  for (const reponse of [ok([]), ok({}), ok([{ code: "x" }]), () => { throw new TypeError("réseau"); }]) {
    r = await lirePoint({ point: POINT, calques: ["plum"], fetch: geo(reponse) });
    assert.equal(r.plum.commune, null);
    assert.ok(r.plum.zones.length);
  }
  r = await lirePoint({ point: POINT, calques: ["cadastre"], fetch: geo(ok([{ code: "06027" }])) });
  assert.ok(!("plum" in r));
});

// Le PLUm lu au point porte aussi les données de la parcelle publiées par la Métropole (indicatives) ;
// service illisible ou injoignable : null, le PLUm reste lu.
// Les fiches de règlement des zones lues sont chargées avec la lecture (modules par tome, à la demande) :
// la fiche du point et la note les trouvent ensuite.
test("lire_point_charge_les_fiches_des_zones", async () => {
  assert.ok(!("UCa" in REGLEMENT_PLUM.zones), "fiche du tome 1 pas encore chargée");
  const plum = { results: [{ ...ZONE, attributes: { ...ZONE.attributes, LIBELLE: "UCa" } }] };
  const r = await lirePoint({ point: POINT, calques: ["plum"], fetch: fetchFactice({ plum: ok(plum), cadastre: ok(REPONSE_CADASTRE) }) });
  assert.deepEqual(r.plum.zones.map((z) => z.code), ["UCa"]);
  assert.match(REGLEMENT_PLUM.zones.UCa.sens, /UCa/);
});

test("lire_point_parcelles_du_plum", async () => {
  const parcelle = { attributes: { SECT_CAD: "   AA", PARCELLE: 326, CODE_INSEE: "06027", COMMUNE: "CAGNES-SUR-MER",
    LIB_TAUX: "UFc1 : zones pavillonnaires", HAUTEUR_MAX: "7", CES: "10" } };
  const avec = (reponse) => async (adresse) => (adresse.startsWith(URL_PLUM) ? ok(REPONSE_PLUM)
    : adresse.startsWith(URL_PARCELLES_PLUM) ? (typeof reponse === "function" ? reponse() : reponse) : ok([{ code: "06027" }]));
  let r = await lirePoint({ point: POINT, calques: ["plum"], fetch: avec(ok({ features: [parcelle] })) });
  assert.deepEqual(r.plum.parcelles.map((p) => [p.section, p.numero, p.hauteur, p.emprise]), [["AA", 326, "7", "10"]]);
  assert.equal(r.plum.commune, "06027");
  for (const reponse of [ok({}), ok({ error: { code: 500 } }), () => { throw new TypeError("réseau"); }]) {
    r = await lirePoint({ point: POINT, calques: ["plum"], fetch: avec(reponse) });
    assert.equal(r.plum.parcelles, null);
    assert.ok(r.plum.zones.length);
  }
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

const SERV = CALQUES.find((c) => c.id === "gaz").services[0].url;
const URL_SPR = CALQUES.find((c) => c.id === "spr").services[0].url;
const GPU = "https://data.geopf.fr/wfs/ows";
const couchesDe = (adresse) => new URL(adresse).searchParams.get("layers");

// fetch factice des cartes lues : répond selon le service et les couches (ou le type WFS du GPU) interrogés.
function fetchCartes(reponses) {
  const appels = [];
  const f = async (adresse) => {
    appels.push(adresse);
    const gpu = adresse.startsWith(GPU + "?");
    const cle = gpu ? `gpu ${new URL(adresse).searchParams.get("typeNames")}`
      : `${adresse.startsWith(URL_SPR) ? "spr" : "serv"} ${couchesDe(adresse)}`;
    const r = reponses[cle] ?? ok(gpu ? { features: [] } : { results: [] });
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

test("requete_gpu_patrinat", () => {
  const u = new URL(requeteGpu({ gpu: "patrinat_sic:sic", geom: "geom", champs: ["id_mnhn", "nom_site", "url_fiche"] }, [1039731, 6312718]));
  assert.equal(u.searchParams.get("typeNames"), "patrinat_sic:sic");
  assert.match(u.searchParams.get("cql_filter"), /^INTERSECTS\(geom,SRID=2154;POLYGON\(\(/);
});

test("requete_gpu", () => {
  const s = { gpu: "assiette_sup_s", filtre: "suptype='ac1'", champs: ["typeass", "nomsuplitt"] };
  const u = new URL(requeteGpu(s, [1044500, 6298800]));
  const d = 3 * 0.26458333333333334;
  assert.equal(u.origin + u.pathname, "https://data.geopf.fr/wfs/ows");
  assert.deepEqual(Object.fromEntries([...u.searchParams].filter(([k]) => k !== "cql_filter")), { service: "WFS", version: "2.0.0",
    request: "GetFeature", typeNames: "wfs_sup:assiette_sup_s", outputFormat: "application/json", propertyName: "typeass,nomsuplitt", count: "200" });
  const [x1, y1, x2, y2] = [1044500 - d, 6298800 - d, 1044500 + d, 6298800 + d];
  assert.equal(u.searchParams.get("cql_filter"),
    `(suptype='ac1') AND INTERSECTS(the_geom,SRID=2154;POLYGON((${x1} ${y1},${x2} ${y1},${x2} ${y2},${x1} ${y2},${x1} ${y1})))`);
});

test("lire_gpu", () => {
  assert.deepEqual(lireGpu({ features: [{ properties: { type: "Classé" } }, {}] }, "generateur_sup_s"),
    [{ layerId: "generateur_sup_s", attributes: { type: "Classé" } }, { layerId: "generateur_sup_s", attributes: {} }]);
  assert.throws(() => lireGpu({}, "x"));
  assert.throws(() => lireGpu(null, "x"));
});

// Continuité écologique : surfaces lues au point, corridors (points) dans un rayon de 50 m.
test("lire_point_points_proches", async () => {
  const f = fetchCartes({
    "serv all:1,2": ok({ results: [{ layerId: 1, attributes: { nom_rb: "Vallée de la Cagne", mil_dom: "Forestier" } }] }),
    "serv all:0": ok({ results: [{ layerId: 0, attributes: { enjeu_lib: "corridor à conserver", etat_lib: "état altéré" } }] }),
  });
  assert.deepEqual(await lirePoint({ point: POINT, calques: ["continuite"], fetch: f }), { continuite: { elements: [
    { type: "reservoir-coeur", numero: "", nom: "Vallée de la Cagne", detail: "Milieu dominant : forestier", url: "" },
    { type: "corridor-conserver", numero: "", nom: "", detail: "État altéré", url: "" },
  ] } });
  const tolerances = Object.fromEntries(f.appels.map((a) => [couchesDe(a), new URL(a).searchParams.get("tolerance")]));
  assert.deepEqual(tolerances, { "all:1,2": "3", "all:0": "189" });
  const panne = fetchCartes({ "serv all:0": { ok: false, status: 503 } });
  assert.deepEqual(await lirePoint({ point: POINT, calques: ["continuite"], fetch: panne }), { continuite: { erreur: true } });
});

test("lire_point_monuments", async () => {
  const f = fetchCartes({
    "gpu wfs_sup:generateur_sup_s": ok({ features: [{ properties: { type: "Classé", nomsuplitt: "Cathédrale" } }] }),
    "gpu wfs_sup:assiette_sup_s": ok({ features: [{ properties: { typeass: "Périmètre des abords", nomsuplitt: "Musée Masséna" } }] }),
  });
  const r = await lirePoint({ point: POINT, calques: ["monuments"], fetch: f });
  assert.deepEqual(r, { monuments: { elements: [
    { type: "mh-classe", numero: "", nom: "Cathédrale", detail: "" },
    { type: "abords", numero: "", nom: "Musée Masséna", detail: "" },
  ] } });
  assert.equal(f.appels.length, 2);
  assert.ok(f.appels.every((a) => a.startsWith(GPU + "?")), f.appels.join("\n"));
});

// Une couche du GPU en échec rend toute la carte injoignable, pas une liste partielle ; les autres cartes restent lues.
test("lire_point_gpu_echec", async () => {
  const cas = [{ ok: false, status: 503 }, { ok: true, json: async () => { throw new SyntaxError("rapport d'exception XML"); } },
    ok({}), () => { throw new TypeError("réseau"); }];
  const abords = ok({ features: [{ properties: { typeass: "Périmètre des abords", nomsuplitt: "Musée Masséna" } }] });
  for (const panne of cas) {
    let f = fetchCartes({ "gpu wfs_sup:generateur_sup_s": panne, "gpu wfs_sup:assiette_sup_s": abords });
    assert.deepEqual(await lirePoint({ point: POINT, calques: ["monuments"], fetch: f }), { monuments: { erreur: true } });
    f = fetchCartes({ "gpu wfs_sup:generateur_sup_s": panne, "gpu wfs_sup:assiette_sup_s": abords, "spr all:0": ok({ results: [] }) });
    assert.deepEqual(await lirePoint({ point: POINT, calques: ["monuments", "spr"], fetch: f }),
      { monuments: { erreur: true }, spr: { elements: [] } });
  }
});

test("lire_point_meme_service", async () => {
  const f = fetchCartes({
    "serv all:30,31": ok({ results: [{ layerId: 30, layerName: "x", attributes: { LIBELLE: "PT1 Mont Alban", ETEND_SER: "Zone de garde" } }] }),
    "serv all:26,27": ok({ results: [{ layerId: 26, layerName: "x", attributes: {} }] }),
  });
  const r = await lirePoint({ point: POINT, calques: ["radio", "gaz"], fetch: f });
  assert.deepEqual(r.radio.elements.map((e) => e.type), ["pt1"]);
  assert.deepEqual(r.gaz.elements.map((e) => e.type), ["canalisation-gaz"]);
  assert.equal(f.appels.length, 2);
});

test("lire_point_une_carte_en_echec", async () => {
  const cas = [ok({ error: { code: 500, message: "x" } }), ok({}), () => { throw new TypeError("réseau"); },
    { ok: false, status: 503, json: async () => ({}) }];
  for (const panne of cas) {
    const f = fetchCartes({ "serv all:30,31": panne, "spr all:0": ok({ results: [] }) });
    const r = await lirePoint({ point: POINT, calques: ["radio", "spr"], fetch: f });
    assert.deepEqual(r, { radio: { erreur: true }, spr: { elements: [] } });
  }
});

test("lire_point_sans_carte_lue", async () => {
  const f = fetchFactice({ plum: ok(REPONSE_PLUM), cadastre: ok(REPONSE_CADASTRE) });
  const r = await lirePoint({ point: POINT, calques: ["plum", "cadastre", "inconnue"], fetch: f });
  assert.deepEqual(Object.keys(r).sort(), ["cadastre", "plum"]);
  assert.equal(f.appels.length, 4, "PLUm, sa commune et ses données par parcelle, cadastre ; rien pour la carte inconnue");
});

test("lire_point_ppr_metropole", async () => {
  const PPR = "https://cartes.nicecotedazur.org/heberge/rest/services/PPR/MapServer";
  const f = fetchCartes({
    "serv all:2,3": ok({ results: [{ layerId: 3, layerName: "Zonages", attributes: { "Nom de la Zone": "R1", "Code de la Zone": "R" } }] }),
    "serv all:4,5": ok({ results: [{ layerId: 4, layerName: "PPR Mouvements de terrain", attributes: { "Nom de la Zone": "SEb", "Code de la Zone": "B" } }] }),
  });
  const r = await lirePoint({ point: POINT, calques: ["ppri", "pprmvt"], fetch: f });
  assert.deepEqual(r.ppri.elements, [{ type: "ppri-rouge", numero: "", nom: "R1", detail: "", ppr: "" }]);
  assert.deepEqual(r.pprmvt.elements, [{ type: "pprmvt-bleue", numero: "", nom: "SEb", detail: "", ppr: "" }]);
  assert.ok(f.appels.every((a) => a.startsWith(PPR + "/identify?")), f.appels.join("\n"));
  assert.deepEqual(f.appels.map((a) => new URL(a).searchParams.get("tolerance")), ["3", "3"]);
});

// --- Géorisques : API v1 au point converti en WGS84 ---

const API = "https://www.georisques.gouv.fr/api/v1";

test("requete_georisques", () => {
  const point = versL93(7.262, 43.7031);
  assert.equal(requeteGeorisques({ api: "rga" }, point), `${API}/rga?latlon=7.262000,43.703100`);
  assert.equal(requeteGeorisques({ api: "cavites", rayon: 500 }, point), `${API}/cavites?latlon=7.262000,43.703100&rayon=500&page_size=1000`);
});

// Réponse de l'API : statut, corps texte (vide pour un 204).
const api = (corps, status = 200) => ({ ok: status >= 200 && status < 300, status, text: async () => (typeof corps === "string" ? corps : JSON.stringify(corps)) });

// fetch factice de l'API : répond selon le point d'entrée (rga, cavites...).
function fetchGeorisques(reponses) {
  const appels = [];
  const f = async (adresse) => {
    appels.push(adresse);
    const r = reponses[new URL(adresse).pathname.split("/").pop()] ?? api({ data: [] });
    return typeof r === "function" ? r() : r;
  };
  f.appels = appels;
  return f;
}

test("lire_point_georisques", async () => {
  const f = fetchGeorisques({
    rga: api({ codeExposition: "2", exposition: "Exposition moyenne" }),
    zonage_sismique: api({ results: 1, data: [{ code_zone: "4", zone_sismicite: "4 - MOYENNE" }] }),
    cavites: api({ results: 2, data: [{ nom: "Grotte Grosso", type: "naturelle" }, { nom: "Canal des Moulins", type: "ouvrage civil" }] }),
  });
  const r = await lirePoint({ point: POINT, calques: ["argiles", "sismicite", "cavites"], fetch: f });
  assert.equal(r.argiles.elements[0].type, "argiles-moyenne");
  assert.equal(r.sismicite.elements[0].type, "sismicite-4");
  assert.deepEqual(r.cavites.elements.map((e) => e.nom), ["Grotte Grosso", "Canal des Moulins"]);
  assert.equal(f.appels.length, 3);
  assert.ok(f.appels.every((a) => a.startsWith(API + "/")), f.appels.join("\n"));
});

// Hors zone exposée, l'API des argiles ne renvoie pas de JSON : aucune exposition connue, pas une panne.
test("lire_point_georisques_vide", async () => {
  for (const vide of [api("", 204), api(""), api("  \n")]) {
    const r = await lirePoint({ point: POINT, calques: ["argiles"], fetch: fetchGeorisques({ rga: vide }) });
    assert.deepEqual(r, { argiles: { elements: [] } });
  }
});

test("lire_point_georisques_echec", async () => {
  for (const panne of [api({ message: "erreur" }, 500), api("<html>"), () => { throw new TypeError("CORS"); }]) {
    const f = fetchGeorisques({ rga: panne, zonage_sismique: api({ data: [{ code_zone: "4" }] }) });
    const r = await lirePoint({ point: POINT, calques: ["argiles", "sismicite"], fetch: f });
    assert.deepEqual(r.argiles, { erreur: true });
    assert.equal(r.sismicite.elements[0].type, "sismicite-4");
  }
});

// Entité réelle de la sous-couche 8 relevée le 6 décembre 2026 (Nice, KX 135).
const ENTITE_KX135 = {
  attributes: { CODEIDENT: "060088   KX0135", CCODEP: "06", CCOCOM: "088", SECT_CAD: "   KX", PARCELLE: 135, SURFACE: 366 },
  geometry: { rings: [[[1043400, 6298600], [1043400, 6298620], [1043420, 6298620], [1043400, 6298600]]] },
};
const CHAMPS_GEO = "CODEIDENT,CCODEP,CCOCOM,SECT_CAD,PARCELLE,SURFACE";

test("parcelle_geo", () => {
  const u = new URL(requeteParcelleGeo(POINT));
  assert.ok(u.href.startsWith(URL_CADASTRE + "/8/query?"));
  const p = u.searchParams;
  assert.equal(p.get("geometry"), "1043452,6298612");
  assert.equal(p.get("geometryType"), "esriGeometryPoint");
  assert.equal(p.get("inSR"), "2154");
  assert.equal(p.get("spatialRel"), "esriSpatialRelIntersects");
  assert.equal(p.get("outFields"), CHAMPS_GEO);
  assert.equal(p.get("returnGeometry"), "true");
  assert.equal(p.get("outSR"), "2154");
  assert.equal(p.get("f"), "json");
  assert.deepEqual(lireParcelleGeo({ features: [ENTITE_KX135] }), {
    ident: "060088KX0135", section: "KX", numero: 135, commune: "06088", contenance: 366, anneaux: ENTITE_KX135.geometry.rings,
  });
  assert.equal(lireParcelleGeo({ features: [] }), null);
  assert.equal(lireParcelleGeo({ features: [{ attributes: ENTITE_KX135.attributes }] }), null, "sans géométrie");
  assert.throws(() => lireParcelleGeo({ error: { code: 400 } }));
});

test("parcelles_coupees", () => {
  const anneaux = [[[1043400, 6298600], [1043400, 6298700], [1043500, 6298700], [1043400, 6298600]]];
  const u = new URL(requeteParcellesCoupees(anneaux));
  assert.ok(u.href.startsWith(URL_CADASTRE + "/8/query?"));
  const p = u.searchParams;
  assert.equal(p.get("geometryType"), "esriGeometryPolygon");
  assert.deepEqual(JSON.parse(p.get("geometry")), { rings: anneaux, spatialReference: { wkid: 2154 } });
  assert.equal(p.get("inSR"), "2154");
  assert.equal(p.get("outFields"), CHAMPS_GEO);
  assert.equal(p.get("returnGeometry"), "false");
  const autre = { attributes: { ...ENTITE_KX135.attributes, CODEIDENT: "060088   KX0136", PARCELLE: 136, SURFACE: null } };
  assert.deepEqual(lireParcellesCoupees({ features: [{ attributes: ENTITE_KX135.attributes }, autre] }), [
    { ident: "060088KX0135", section: "KX", numero: 135, commune: "06088", contenance: 366, anneaux: [] },
    { ident: "060088KX0136", section: "KX", numero: 136, commune: "06088", contenance: null, anneaux: [] },
  ]);
  assert.throws(() => lireParcellesCoupees({ error: { code: 400 } }));
});

test("nom_commune", async () => {
  const appels = [];
  const f = async (adresse) => { appels.push(adresse); return { ok: true, json: async () => ({ nom: "Nice", code: "06088" }) }; };
  assert.equal(await nomCommune(f, "06088"), "Nice");
  assert.equal(appels[0], "https://geo.api.gouv.fr/communes/06088?fields=nom");
  assert.equal(await nomCommune(async () => ({ ok: false, status: 404, json: async () => ({}) }), "06088"), "06088");
  assert.equal(await nomCommune(async () => { throw new TypeError("réseau"); }, "06088"), "06088");
});

// --- Cartes connues à la commune (radon) : commune du point par geo.api.gouv.fr, puis API par codes INSEE ---

test("lecture_par_communes", async () => {
  const point = versL93(7.262, 43.7031);
  assert.equal(requeteCommune(point), "https://geo.api.gouv.fr/communes?lat=43.703100&lon=7.262000&fields=code");
  assert.equal(requeteCommunes("radon", ["06088", "06123"]), `${API}/radon?code_insee=06088,06123`);
  // fetch factice : commune selon la longitude du point, puis réponse de l'API.
  const fabrique = (communes, radon) => {
    const appels = [];
    const f = async (adresse) => {
      appels.push(adresse);
      const u = new URL(adresse);
      if (u.hostname === "geo.api.gouv.fr") { const r = communes(Number(u.searchParams.get("lon"))); return typeof r === "function" ? r() : { ok: true, json: async () => r }; }
      return typeof radon === "function" ? radon() : radon;
    };
    f.appels = appels;
    return f;
  };
  const classer = (j) => j.data.map((d) => ({ type: `radon-${d.classe_potentiel}` }));
  const ouest = versL93(7.19, 43.68);
  // Deux points dans deux communes, un troisième dans la première : une seule demande, sans doublon de code.
  let f = fabrique((lon) => [{ code: lon < 7.2 ? "06123" : "06088" }], api({ data: [{ classe_potentiel: "1" }, { classe_potentiel: "3" }] }));
  let r = await lireParCommunes(f, "radon", [point, ouest, point], classer, 1000);
  assert.deepEqual(r, { elements: [{ type: "radon-1" }, { type: "radon-3" }] });
  assert.deepEqual(f.appels.filter((a) => a.startsWith(API)), [`${API}/radon?code_insee=06088,06123`]);
  // Point hors de toute commune (mer) : ignoré tant qu'un autre point en a une.
  f = fabrique((lon) => (lon < 7.2 ? [] : [{ code: "06088" }]), api({ data: [{ classe_potentiel: "2" }] }));
  assert.deepEqual(await lireParCommunes(f, "radon", [ouest, point], classer, 1000), { elements: [{ type: "radon-2" }] });
  // Aucune commune, commune en échec, code illisible, API en échec, classement qui lève : carte injoignable.
  const erreur = { erreur: true };
  assert.deepEqual(await lireParCommunes(fabrique(() => [], api({ data: [] })), "radon", [point], classer, 1000), erreur);
  assert.deepEqual(await lireParCommunes(fabrique(() => () => ({ ok: false, status: 503, json: async () => ({}) }), api({ data: [] })), "radon", [point, ouest], classer, 1000), erreur);
  assert.deepEqual(await lireParCommunes(fabrique(() => [{ code: "Nice" }], api({ data: [] })), "radon", [point], classer, 1000), erreur);
  assert.deepEqual(await lireParCommunes(fabrique(() => ({ message: "x" }), api({ data: [] })), "radon", [point], classer, 1000), erreur);
  assert.deepEqual(await lireParCommunes(fabrique(() => [{ code: "06088" }], api("", 500)), "radon", [point], classer, 1000), erreur);
  assert.deepEqual(await lireParCommunes(fabrique(() => [{ code: "06088" }], api({ data: [] })), "radon", [point], () => { throw new Error("illisible"); }, 1000), erreur);
  // Corse : codes 2A et 2B admis.
  f = fabrique(() => [{ code: "2A004" }], api({ data: [{ classe_potentiel: "3" }] }));
  assert.deepEqual((await lireParCommunes(f, "radon", [point], classer, 1000)).elements, [{ type: "radon-3" }]);
});

test("lire_point_pollutions", async () => {
  const f = fetchGeorisques({
    installations_classees: api({ data: [{ raisonSociale: "Usine", regime: "Autorisation", statutSeveso: "Seveso seuil haut", coordonneeXAIOT: 1, coordonneeYAIOT: 2, systemeCoordonneesAIOT: "2154" }] }),
    ssp: api({ casias: { data: [] }, conclusions_sis: { data: [{ nom: "Friche", adresse: "1 rue X", fiche_risque: "https://fiches-risques.brgm.fr/x", geom: { type: "Point", coordinates: [7.26, 43.7] } }] } }),
    communes: { ok: true, json: async () => [{ code: "06163" }] },
    radon: api({ data: [{ classe_potentiel: "3", code_insee: "06163", libelle_commune: "TENDE" }] }),
  });
  const r = await lirePoint({ point: POINT, calques: ["icpe", "solspollues", "radon"], fetch: f });
  assert.deepEqual(r.icpe.elements, [{ type: "icpe-seveso-haut", numero: "", nom: "Usine", detail: "" }], "géométrie et marque de mesure retirées au point");
  assert.deepEqual(r.solspollues.elements, [{ type: "sis", numero: "", nom: "Friche", detail: "1 rue X", url: "https://fiches-risques.brgm.fr/x" }]);
  assert.deepEqual(r.radon.elements, [{ type: "radon-3", numero: "", nom: "", detail: "" }]);
  assert.ok(f.appels.some((a) => /installations_classees\?latlon=.*&rayon=500&page_size=1000$/.test(a)));
  assert.ok(f.appels.some((a) => /ssp\?latlon=.*&rayon=200&page_size=1000$/.test(a)));
  assert.ok(f.appels.includes(`${API}/radon?code_insee=06163`));
  // Réponses vides : rien à signaler ; radon sans commune connue : injoignable.
  const vide = await lirePoint({ point: POINT, calques: ["icpe", "solspollues", "radon"], fetch: fetchGeorisques({ installations_classees: api("", 204), ssp: api("", 204), communes: { ok: true, json: async () => [] } }) });
  assert.deepEqual([vide.icpe, vide.solspollues, vide.radon], [{ elements: [] }, { elements: [] }, { erreur: true }]);
  // Liste coupée par la pagination : injoignable, jamais « rien ».
  const coupe = await lirePoint({ point: POINT, calques: ["icpe", "cavites"], fetch: fetchGeorisques({ installations_classees: api({ total_pages: 2, data: [] }), cavites: api({ total_pages: 4, data: [{ nom: "Grotte", type: "naturelle" }] }) }) });
  assert.deepEqual([coupe.icpe, coupe.cavites], [{ erreur: true }, { erreur: true }]);
  // Radon : une commune demandée absente de la réponse ne vaut pas « catégorie 1 ».
  const manque = async (adresse) => (new URL(adresse).hostname === "geo.api.gouv.fr"
    ? { ok: true, json: async () => [{ code: adresse.includes("lon=7.19") ? "06123" : "06088" }] } : api({ data: [{ classe_potentiel: "1", code_insee: "06088", libelle_commune: "NICE" }] }));
  const classer = (j) => j.data.map((d) => ({ type: `radon-${d.classe_potentiel}` }));
  assert.deepEqual(await lireParCommunes(manque, "radon", [POINT, versL93(7.19, 43.68)], classer, 1000), { erreur: true });
});

// Lot G2 : cartes de bruit de la Métropole, un identify sur les deux rasters de la source (Lden, Ln).
test("lire_point_bruit", async () => {
  const BRUIT = CALQUES.find((c) => c.id === "bruitroute").services[0].url;
  const niveaux = (lden, ln) => (adresse) => {
    const [a, b] = new URL(adresse).searchParams.get("layers").replace("all:", "").split(",").map(Number);
    return { results: [{ layerId: a, attributes: { "Classify.Pixel Value": lden } }, { layerId: b, attributes: { "Classify.Pixel Value": ln } }] };
  };
  const appels = [];
  const fetchBruit = (corps, attente = 0) => async (adresse) => {
    appels.push(adresse);
    if (attente) await new Promise((tenir) => setTimeout(tenir, attente));
    return { ok: true, status: 200, json: async () => (adresse.includes("Cartographie_Bruit") ? corps(adresse) : { results: [] }) };
  };
  const r = await lirePoint({ point: POINT, calques: ["bruitroute", "bruitfer", "bruitindustrie"], fetch: fetchBruit(niveaux("68.819000", "57,346001")) });
  assert.deepEqual(appels.sort(), [[1, 3], [6, 8], [17, 19]].map((couches) => requeteIdentify(BRUIT, POINT, couches)).sort());
  assert.deepEqual(r.bruitroute, { elements: [{ type: "bruit-route-limite", numero: "", nom: "", detail: "Lden 68,8 dB(A), Ln 57,3 dB(A) ; valeurs limites 68 et 62 dB(A)" }] });
  assert.deepEqual(r.bruitfer.elements.map((e) => e.type), ["bruit-fer"]);
  assert.deepEqual(r.bruitindustrie.elements.map((e) => e.type), ["bruit-industrie"]);
  // Sous les seuils : rien ; en mer (« NoData ») ou hors de la carte (aucun résultat) : injoignable, jamais « rien ».
  assert.deepEqual((await lirePoint({ point: POINT, calques: ["bruitroute"], fetch: fetchBruit(niveaux("36,791000", "22,943001")) })).bruitroute, { elements: [] });
  assert.deepEqual((await lirePoint({ point: POINT, calques: ["bruitroute"], fetch: fetchBruit(niveaux("NoData", "NoData")) })).bruitroute, { erreur: true });
  assert.deepEqual((await lirePoint({ point: POINT, calques: ["bruitroute"], fetch: fetchBruit(() => ({ results: [] })) })).bruitroute, { erreur: true });
  // Au point, le délai commun vaut aussi pour le bruit : la fiche n'attend pas 40 s une réponse lente du
  // service (le délai propre aux cartes de bruit ne sert qu'à la lecture d'une emprise).
  const lent = await lirePoint({ point: POINT, calques: ["plum", "bruitfer"], fetch: fetchBruit(niveaux("58.764999", "47.856998"), 80), delai: 20 });
  assert.deepEqual([lent.plum, lent.bruitfer], [{ erreur: true }, { erreur: true }]);
});

// Lot G3 : le calque du potentiel solaire n'est pas lu (aucune requête) ; la fiche reçoit de quoi le dire.
test("lire_point_calque_seul", async () => {
  const appels = [];
  const f = async (adresse) => { appels.push(adresse); return { ok: true, status: 200, json: async () => ({ features: [{ properties: { typeass: "Zone de protection" } }] }) }; };
  assert.deepEqual(await lirePoint({ point: POINT, calques: ["solaire"], fetch: f }), { solaire: {} });
  assert.equal(appels.length, 0);
  // Voies ferrées : une requête au Géoportail de l'urbanisme, filtrée sur la servitude T1.
  const r = await lirePoint({ point: POINT, calques: ["voiesferrees", "solaire"], fetch: f });
  assert.deepEqual(r, { solaire: {}, voiesferrees: { elements: [{ type: "t1", numero: "", nom: "", detail: "" }] } });
  assert.equal(appels.length, 1);
  assert.match(decodeURIComponent(appels[0]), /typeNames=wfs_sup:assiette_sup_s.*suptype='t1'/);
});

// --- parcelles par référence (recherche) ---

test("requete_parcelles_reference", async () => {
  const { requeteParcellesReference } = await import("../lecture.js");
  const u = new URL(requeteParcellesReference({ section: "kx", numero: 135 }, ["06088", "06027"]));
  assert.ok(u.pathname.endsWith("/Cadastre/Cadastre/MapServer/8/query"), u.pathname);
  // Section cadrée à droite sur 5 caractères, comme dans le service (vérifié le 14 décembre 2026).
  assert.equal(u.searchParams.get("where"), "PARCELLE=135 AND SECT_CAD='   KX' AND CCOCOM IN ('088','027')");
  assert.equal(u.searchParams.get("outFields"), CHAMPS_GEO);
  assert.equal(u.searchParams.get("returnGeometry"), "true");
  assert.equal(u.searchParams.get("outSR"), "2154");
  assert.equal(new URL(requeteParcellesReference({ section: "A", numero: 8 })).searchParams.get("where"), "PARCELLE=8 AND SECT_CAD='    A'");
  // Rien qui ne soit une section, un numéro ou un code INSEE ne passe dans la clause.
  assert.throws(() => requeteParcellesReference({ section: "A'", numero: 8 }));
  assert.throws(() => requeteParcellesReference({ section: "A", numero: 1.5 }));
  assert.throws(() => requeteParcellesReference({ section: "A", numero: 8 }, ["06'88"]));
});

test("lire_parcelles_reference", async () => {
  const { lireParcellesReference } = await import("../lecture.js");
  const anneaux = [[[0, 0], [10, 0], [10, 10], [0, 0]]];
  const lues = lireParcellesReference({ features: [{ ...ENTITE_KX135, geometry: { rings: anneaux } }, { ...ENTITE_KX135, geometry: null }] });
  assert.deepEqual(lues, [{ ident: "060088KX0135", section: "KX", numero: 135, commune: "06088", contenance: 366, anneaux }]);
  assert.throws(() => lireParcellesReference({ error: { code: 400 } }));
});
