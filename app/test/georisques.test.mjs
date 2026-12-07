import { test } from "node:test";
import assert from "node:assert/strict";
import { dimensionsImage, adresseImage, lireImage, verifierImage, adressePoints, pointsGeojson, chargerPoints, chargerInstallations } from "../georisques.js";

const SERVICES = "https://www.georisques.gouv.fr/services";
const ARGILES = { image: SERVICES, couche: "ALEARG_REALISE", echelles: [5000, 500000], api: "rga" };
const CAVITES = { points: SERVICES, couche: "CAVITE_LOCALISEE", api: "cavites", rayon: 500 };
const PX96 = 0.0254 / 96;
// Emprise d'une vue de largeur × hauteur pixels à l'échelle 1:echelle (96 dpi).
const vue = (echelle, largeur, hauteur) => [0, 0, largeur * echelle * PX96, hauteur * echelle * PX96];
const parametres = (adresse) => Object.fromEntries(new URL(adresse).searchParams);

test("dimensions_image", () => {
  // 1:1 000 : sous le 1:5 000 du serveur, image demandée plus petite (à agrandir)
  assert.deepEqual(dimensionsImage(vue(1000, 1000, 800), 1000, 800, [5000, 500000]), [147, 117]);
  // résolution obtenue au moins celle du 1:5 000 à 72 dpi, avec la marge
  const [l] = dimensionsImage(vue(1000, 1000, 800), 1000, 800, [5000, 500000]);
  assert.ok(vue(1000, 1000, 800)[2] / l >= 5000 * 0.0254 / 72 * 1.02);
  // 1:20 000 : dans les échelles du serveur, inchangée
  assert.deepEqual(dimensionsImage(vue(20000, 1000, 800), 1000, 800, [5000, 500000]), [1000, 800]);
  // 1:2 000 000 : au-delà du 1:500 000, image demandée plus grande (à réduire)
  assert.deepEqual(dimensionsImage(vue(2000000, 1000, 800), 1000, 800, [5000, 500000]), [4080, 3264]);
  // plafond de 4 096 pixels, même facteur sur les deux côtés
  assert.deepEqual(dimensionsImage(vue(2000000, 2000, 1000), 2000, 1000, [5000, 500000]), [4096, 2048]);
  // très près : au moins 1 pixel
  assert.deepEqual(dimensionsImage(vue(10, 3, 2), 3, 2, [5000, 500000]), [1, 1]);
});

test("adresse_image", () => {
  const { adresse, largeur, hauteur } = adresseImage(ARGILES, vue(1000, 1000, 800), 1000, 800);
  assert.deepEqual([largeur, hauteur], [147, 117]);
  assert.ok(adresse.startsWith(SERVICES + "?"), adresse);
  const [, , xmax, ymax] = vue(1000, 1000, 800);
  assert.deepEqual(parametres(adresse), {
    SERVICE: "WMS", VERSION: "1.3.0", REQUEST: "GetMap", LAYERS: "ALEARG_REALISE", STYLES: "", CRS: "EPSG:2154",
    BBOX: `0,0,${xmax},${ymax}`, WIDTH: "147", HEIGHT: "117", FORMAT: "image/png", TRANSPARENT: "TRUE",
  });
  assert.ok(!adresse.includes("+"), "espaces encodés en %20, jamais en +");
});

// Réponse factice : statut, type de contenu, corps (objet JSON ou texte brut).
const reponse = ({ status = 200, type = "application/json", corps = {} } = {}) => ({
  ok: status >= 200 && status < 300, status, headers: { get: (n) => (n.toLowerCase() === "content-type" ? type : null) },
  text: async () => (typeof corps === "string" ? corps : JSON.stringify(corps)),
});

// Le SDK 5.2 ne transmet pas de signal à fetchImage : sans délai, une image muette figerait la couche.
test("lire_image", async () => {
  let recu;
  const sert = async (a, o) => { recu = o; return { ok: true, status: 200, blob: async () => "png" }; };
  assert.equal(await lireImage(sert, "https://x/i.png", undefined, 1000), "png");
  assert.ok(recu.signal instanceof AbortSignal && !recu.signal.aborted, "délai posé sans signal du SDK");
  const externe = new AbortController();
  await lireImage(sert, "https://x/i.png", externe.signal, 1000);
  assert.equal(recu.signal, externe.signal, "signal du SDK repris s'il existe");
  // Serveur muet ; le minuteur garde retient Node, dont la boucle n'attend pas AbortSignal.timeout.
  const muet = (a, { signal }) => new Promise((_, rejeter) => {
    const garde = setTimeout(() => {}, 5000);
    signal.addEventListener("abort", () => { clearTimeout(garde); rejeter(signal.reason); });
  });
  await assert.rejects(lireImage(muet, "https://x/i.png", undefined, 20), "abandon au délai");
  await assert.rejects(lireImage(async () => ({ ok: false, status: 502 }), "https://x/i.png", undefined, 1000));
});

test("verifier_image", async () => {
  const appels = [];
  await verifierImage(async (a) => { appels.push(a); return reponse({ type: "image/png" }); }, ARGILES);
  const p = parametres(appels[0]);
  assert.deepEqual([p.WIDTH, p.HEIGHT, p.BBOX, p.LAYERS], ["1", "1", "1002044,6291137,1055972,6370110", "ALEARG_REALISE"]);
  await assert.rejects(verifierImage(async () => reponse({ type: "text/xml; charset=UTF-8" }), ARGILES), "exception XML du serveur");
  await assert.rejects(verifierImage(async () => reponse({ status: 500, type: "image/png" }), ARGILES));
  await assert.rejects(verifierImage(async () => { throw new TypeError("CORS"); }, ARGILES));
});

test("adresse_points", () => {
  const adresse = adressePoints(CAVITES, 500);
  assert.ok(adresse.startsWith(SERVICES + "?"), adresse);
  assert.ok(!adresse.includes("+"), "espaces encodés en %20, jamais en +");
  assert.deepEqual(parametres(adresse), {
    SERVICE: "WFS", VERSION: "2.0.0", REQUEST: "GetFeature", TYPENAMES: "ms:CAVITE_LOCALISEE", STARTINDEX: "500", COUNT: "500",
    OUTPUTFORMAT: "application/json; subtype=geojson; charset=utf-8", SRSNAME: "urn:ogc:def:crs:EPSG::2154",
    BBOX: "1002044,6291137,1055972,6370110,urn:ogc:def:crs:EPSG::2154",
  });
});

const point = (x, y) => ({ type: "Feature", properties: { gid: "1" }, geometry: { type: "Point", coordinates: [x, y] } });

test("points_geojson", () => {
  assert.deepEqual(pointsGeojson({ features: [
    point(1026558.25802, 6302458.65709),
    { type: "Feature", geometry: null },
    point("a", 2),
    { type: "Feature", geometry: { type: "LineString", coordinates: [[0, 0], [1, 1]] } },
    point(1, 2),
  ] }), [[1026558.25802, 6302458.65709], [1, 2]]);
  assert.deepEqual(pointsGeojson(null), []);
  assert.deepEqual(pointsGeojson({}), []);
});

// WFS factice : pages successives (STARTINDEX par pas de 500) de `tailles` points, puis `fin`. Comme le
// serveur de Géorisques (relevé du 5 décembre 2026) : pages souvent incomplètes, corps vide après la fin.
function wfs(tailles, { panne, fin = "" } = {}) {
  const appels = [];
  const f = async (adresse) => {
    const debut = Number(new URL(adresse).searchParams.get("STARTINDEX"));
    appels.push(debut);
    if (panne === debut) return reponse({ status: 500 });
    const n = tailles[debut / 500];
    if (n === undefined) return reponse({ corps: fin });
    return reponse({ corps: { type: "FeatureCollection", features: Array.from({ length: n }, (_, i) => point(debut + i, 0)) } });
  };
  f.appels = appels;
  return f;
}

test("charger_points", async () => {
  const f = wfs([478, 475, 472, 388]);
  const points = await chargerPoints(f, CAVITES);
  assert.equal(points.length, 1813, "pages incomplètes lues jusqu'à la fin");
  assert.deepEqual([points[0], points[1812]], [[0, 0], [1887, 0]]);
  assert.deepEqual(f.appels, [0, 500, 1000, 1500, 2000], "corps vide final");
  const finJson = wfs([460, 480, 51], { fin: { type: "FeatureCollection", features: [] } });
  assert.equal((await chargerPoints(finJson, CAVITES)).length, 991);
  assert.deepEqual(finJson.appels, [0, 500, 1000, 1500], "collection vide finale");
  const sansFin = wfs(Array(30).fill(500));
  assert.equal((await chargerPoints(sansFin, CAVITES)).length, 10000, "20 pages au plus");
  assert.equal(sansFin.appels.length, 20);
});

test("charger_points_echec", async () => {
  await assert.rejects(chargerPoints(wfs([478, 475], { panne: 500 }), CAVITES), "page en erreur");
  await assert.rejects(chargerPoints(async () => reponse({ corps: "<html>" }), CAVITES), "JSON illisible");
  // Aucun point dans toute la Métropole (1 813 cavités, 991 mouvements) : service en panne, pas une carte vide.
  await assert.rejects(chargerPoints(wfs([]), CAVITES), "corps vide dès la première page");
  await assert.rejects(chargerPoints(wfs([], { fin: { type: "FeatureCollection", features: [] } }), CAVITES), "collection vide dès la première page");
});

// Installations classées : communes de la Métropole (geo.api.gouv.fr), puis API par lots de dix codes.
test("charger_installations", async () => {
  const ICPE = { installations: "https://www.georisques.gouv.fr/api/v1" };
  const codes = Array.from({ length: 23 }, (_, i) => ({ code: `06${String(i + 1).padStart(3, "0")}` }));
  const inst = (x, regime = "Autorisation") => ({ regime, statutSeveso: null, coordonneeXAIOT: x, coordonneeYAIOT: 10, systemeCoordonneesAIOT: "2154" });
  const fabrique = ({ communes = codes, pages = {}, panne } = {}) => {
    const appels = [];
    const f = async (adresse) => {
      appels.push(adresse);
      const u = new URL(adresse);
      if (u.hostname === "geo.api.gouv.fr") return typeof communes === "function" ? communes() : { ok: true, text: async () => JSON.stringify(communes) };
      const lot = u.searchParams.get("code_insee").split(",");
      const page = Number(u.searchParams.get("page") ?? 1);
      if (panne === lot[0]) return { ok: false, status: 500, text: async () => "" };
      const total = pages[lot[0]] ?? 1;
      return { ok: true, text: async () => JSON.stringify({ total_pages: total, data: [inst(Number(lot[0]) * 10 + page), inst(0, "Non ICPE"), inst(1, "Autres régimes")] }) };
    };
    f.appels = appels;
    return f;
  };
  let f = fabrique({ pages: { "06011": 2 } });
  const points = await chargerInstallations(f, ICPE);
  assert.deepEqual(points, [[60011, 10], [60111, 10], [60112, 10], [60211, 10]], "installations retenues seulement, toutes les pages");
  assert.equal(f.appels[0], "https://geo.api.gouv.fr/epcis/200030195/communes?fields=code");
  assert.equal(f.appels[1], `https://www.georisques.gouv.fr/api/v1/installations_classees?code_insee=${codes.slice(0, 10).map((c) => c.code).join(",")}&page_size=1000&page=1`);
  assert.equal(f.appels.length, 5, "trois lots, dont un de deux pages");
  // Échecs : communes ou page en erreur, aucune commune, aucune installation.
  await assert.rejects(chargerInstallations(fabrique({ communes: () => ({ ok: false, status: 503, text: async () => "[]" }) }), ICPE));
  await assert.rejects(chargerInstallations(fabrique({ communes: [] }), ICPE), "aucune commune");
  await assert.rejects(chargerInstallations(fabrique({ communes: { message: "x" } }), ICPE), "réponse illisible");
  await assert.rejects(chargerInstallations(fabrique({ panne: "06011" }), ICPE), "lot en erreur");
  const vide = async (adresse) => (new URL(adresse).hostname === "geo.api.gouv.fr" ? { ok: true, text: async () => JSON.stringify(codes) } : { ok: true, text: async () => JSON.stringify({ total_pages: 1, data: [] }) });
  await assert.rejects(chargerInstallations(vide, ICPE), "aucune installation lue : service en panne");
  // Lot sans établissement (corps vide, 204, data null) : zéro point pour ce lot, les autres sont gardés.
  const troue = async (adresse) => {
    const u = new URL(adresse);
    if (u.hostname === "geo.api.gouv.fr") return { ok: true, text: async () => JSON.stringify(codes) };
    const premier = u.searchParams.get("code_insee").split(",")[0];
    if (premier === "06001") return { ok: true, status: 204, text: async () => "" };
    if (premier === "06011") return { ok: true, status: 200, text: async () => JSON.stringify({ total_pages: 0, data: null }) };
    return { ok: true, status: 200, text: async () => JSON.stringify({ total_pages: 1, data: [inst(7)] }) };
  };
  assert.deepEqual(await chargerInstallations(troue, ICPE), [[7, 10]]);
});
