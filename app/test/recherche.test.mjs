import test from "node:test";
import assert from "node:assert/strict";
import {
  referenceParcelle, communesDuTexte, requeteAdresse, lireAdresses, pointInterieur, chercher, positionL93,
  etendueAutour, URL_COMMUNES, MAX_RESULTATS, listeCommunes,
} from "../recherche.js";
import { versL93 } from "../l93.js";

const COMMUNES = [
  { nom: "Cagnes-sur-Mer", code: "06027" }, { nom: "Nice", code: "06088" }, { nom: "Saint-Laurent-du-Var", code: "06123" },
  { nom: "La Gaude", code: "06065" }, { nom: "Èze", code: "06059" }, { nom: "Saint-Jeannet", code: "06122" },
];

// Réponse du géocodage de la Géoplateforme relevée le 14 décembre 2026 (une adresse à Cagnes-sur-Mer), puis
// une voie hors de l'emprise de la Métropole (Menton) et une entrée sans coordonnées.
const ADRESSES = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", geometry: { type: "Point", coordinates: [7.153321, 43.655453] }, properties: { label: "12 Avenue de Nice 06800 Cagnes-sur-Mer", type: "housenumber", x: 1034981.42, y: 6292857.57, citycode: "06027" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [7.148099, 43.65962] }, properties: { label: "Avenue de la Gare 06800 Cagnes-sur-Mer", type: "street", x: 1034536.32, y: 6293297.9, citycode: "06027" } },
    { type: "Feature", geometry: { type: "Point", coordinates: [7.49458, 43.775296] }, properties: { label: "Avenue de la Gare 06500 Menton", type: "street", x: 1061719, y: 6307661.49, citycode: "06083" } },
    { type: "Feature", geometry: null, properties: { label: "Sans coordonnées", type: "street" } },
  ],
};

const carre = (x, y, c) => [[[x, y], [x + c, y], [x + c, y + c], [x, y + c], [x, y]]];
const entite = (ccocom, section, numero, surface, anneaux) => ({
  attributes: { CODEIDENT: `060${ccocom}${section.padStart(5, " ")}${String(numero).padStart(4, "0")}`, CCODEP: "06", CCOCOM: ccocom, SECT_CAD: section.padStart(5, " "), PARCELLE: numero, SURFACE: surface },
  geometry: { rings: anneaux },
});

// fetch factice : une réponse JSON par adresse reconnue (préfixe), et le journal des adresses appelées.
function fetchFactice(reponses) {
  const appels = [];
  const f = async (adresse) => {
    appels.push(adresse);
    const cle = Object.keys(reponses).find(k => adresse.startsWith(k));
    if (!cle || reponses[cle] === null) throw new Error("réseau");
    return { ok: true, status: 200, json: async () => reponses[cle] };
  };
  return { f, appels };
}

test("reference_parcelle", () => {
  assert.deepEqual(referenceParcelle("BK 12"), { commune: "", section: "BK", numero: 12 });
  assert.deepEqual(referenceParcelle("  cagnes bk12 "), { commune: "cagnes", section: "BK", numero: 12 });
  assert.deepEqual(referenceParcelle("Saint-Laurent-du-Var section A n° 8"), { commune: "Saint-Laurent-du-Var", section: "A", numero: 8 });
  assert.deepEqual(referenceParcelle("06088 KX 0135"), { commune: "06088", section: "KX", numero: 135 });
  // Une adresse n'est pas une référence : numéro en tête, code postal, mot trop long avant le numéro.
  for (const t of ["12 avenue de Nice Cagnes", "Nice 06000", "Villa 12", "avenue de la Gare", "BK", "BK 0", ""]) {
    assert.equal(referenceParcelle(t), null, t);
  }
});

test("communes_du_texte", () => {
  const noms = t => communesDuTexte(t, COMMUNES).map(c => c.nom);
  assert.deepEqual(noms("cagnes"), ["Cagnes-sur-Mer"]);
  assert.deepEqual(noms("NICE"), ["Nice"]);
  assert.deepEqual(noms("06027"), ["Cagnes-sur-Mer"]);
  assert.deepEqual(noms("eze"), ["Èze"]);
  assert.deepEqual(noms("gaude"), ["La Gaude"]);
  assert.deepEqual(noms("st laurent"), ["Saint-Laurent-du-Var"]);
  assert.deepEqual(noms("saint"), ["Saint-Laurent-du-Var", "Saint-Jeannet"]);
  assert.deepEqual(noms("rue"), []);
  assert.deepEqual(noms(""), []);
});

test("requete_adresse", () => {
  const u = new URL(requeteAdresse("12 avenue de Nice Cagnes"));
  assert.equal(u.origin + u.pathname, "https://data.geopf.fr/geocodage/search");
  assert.equal(u.searchParams.get("q"), "12 avenue de Nice Cagnes");
  assert.equal(u.searchParams.get("depcode"), "06");
  assert.equal(u.searchParams.get("limit"), "10");
});

test("lire_adresses", () => {
  const r = lireAdresses(ADRESSES);
  assert.deepEqual(r.map(a => a.libelle), ["12 Avenue de Nice 06800 Cagnes-sur-Mer", "Avenue de la Gare 06800 Cagnes-sur-Mer"]);
  assert.deepEqual(r[0].point, [1034981.42, 6292857.57]);
  // Un numéro est lu comme un point touché ; une voie est seulement cadrée, plus large.
  assert.equal(r[0].lire, true);
  assert.equal(r[1].lire, false);
  assert.equal(r[1].detail, "Voie");
  assert.ok(r[1].etendue[2] - r[1].etendue[0] > r[0].etendue[2] - r[0].etendue[0]);
  assert.deepEqual(r[0].etendue, etendueAutour(r[0].point, 100));
  assert.throws(() => lireAdresses({ error: "x" }));
});

test("point_interieur", () => {
  assert.deepEqual(pointInterieur(carre(0, 0, 10)), [5, 5]);
  // Parcelle en U : le centre de son étendue tombe dans le creux, le point rendu est dans une branche.
  const u = [[[0, 0], [30, 0], [30, 30], [20, 30], [20, 10], [10, 10], [10, 30], [0, 30], [0, 0]]];
  const [x, y] = pointInterieur(u);
  assert.equal(y, 15);
  assert.ok(x > 0 && x < 10, String(x));
  // Trou au centre : le point est entre le bord et le trou.
  const troue = [...carre(0, 0, 30), [[10, 10], [10, 20], [20, 20], [20, 10], [10, 10]]];
  const p = pointInterieur(troue);
  assert.ok(p[0] > 0 && p[0] < 10, String(p));
  assert.equal(pointInterieur([]), null);
});

test("chercher_adresse", async () => {
  const { f, appels } = fetchFactice({ "https://data.geopf.fr/geocodage/search": ADRESSES });
  const r = await chercher({ texte: " 12 avenue de Nice Cagnes ", fetch: f, communes: async () => COMMUNES });
  assert.equal(r.erreur, undefined);
  assert.equal(r.resultats.length, 2);
  assert.equal(r.reste, 0);
  assert.equal(appels.length, 1);
  assert.equal(new URL(appels[0]).searchParams.get("q"), "12 avenue de Nice Cagnes");
});

test("chercher_trop_court_ou_injoignable", async () => {
  const { f, appels } = fetchFactice({ "https://data.geopf.fr/geocodage/search": null });
  assert.deepEqual(await chercher({ texte: "ab", fetch: f, communes: async () => COMMUNES }), { resultats: [], reste: 0 });
  assert.equal(appels.length, 0);
  assert.deepEqual(await chercher({ texte: "avenue de la gare", fetch: f, communes: async () => COMMUNES }), { resultats: [], reste: 0, erreur: true });
});

test("chercher_parcelle_avec_commune", async () => {
  const { f, appels } = fetchFactice({ "https://cartes.nicecotedazur.org/": { features: [entite("027", "BK", 12, 366, carre(1034000, 6293000, 20))] } });
  const r = await chercher({ texte: "cagnes BK 12", fetch: f, communes: async () => COMMUNES });
  assert.equal(appels.length, 1);
  const where = new URL(appels[0]).searchParams.get("where");
  assert.equal(where, "PARCELLE=12 AND SECT_CAD='   BK' AND CCOCOM IN ('027')");
  assert.deepEqual(r.resultats.map(x => [x.libelle, x.detail, x.lire]), [["Cagnes-sur-Mer · section BK n° 12", "366 m²", true]]);
  assert.deepEqual(r.resultats[0].point, [1034010, 6293010]);
  assert.deepEqual(r.resultats[0].etendue, [1034000, 6293000, 1034020, 6293020]);
});

test("chercher_parcelle_sans_commune", async () => {
  // Même référence dans plusieurs communes : rangées par nom de commune, coupées à MAX_RESULTATS.
  const codes = ["088", "027", "123", "065", "059", "122", "999", "998"];
  const { f, appels } = fetchFactice({ "https://cartes.nicecotedazur.org/": { features: codes.map((c, i) => entite(c, "A", 8, 100 + i, carre(1034000 + 100 * i, 6293000, 20))) } });
  const r = await chercher({ texte: "A 8", fetch: f, communes: async () => COMMUNES });
  assert.equal(new URL(appels[0]).searchParams.get("where"), "PARCELLE=8 AND SECT_CAD='    A'");
  assert.equal(r.resultats.length, MAX_RESULTATS);
  assert.equal(r.reste, codes.length - MAX_RESULTATS);
  assert.equal(r.resultats[0].libelle, "Cagnes-sur-Mer · section A n° 8");
  // Commune absente de la liste : son code INSEE tient lieu de nom, en fin de liste.
  assert.ok(r.resultats.every(x => !x.libelle.startsWith("06999")));
});

test("chercher_parcelle_sinon_adresse", async () => {
  // « rue de 12 » ressemble à une référence, mais « rue » n'est pas une commune : c'est une adresse.
  const { f, appels } = fetchFactice({ "https://data.geopf.fr/geocodage/search": ADRESSES, "https://cartes.nicecotedazur.org/": { features: [] } });
  const r = await chercher({ texte: "rue de 12", fetch: f, communes: async () => COMMUNES });
  assert.equal(appels.length, 1);
  assert.ok(appels[0].startsWith("https://data.geopf.fr/"));
  assert.equal(r.resultats.length, 2);
  // Référence valable sans parcelle trouvée : l'adresse est cherchée ensuite.
  appels.length = 0;
  await chercher({ texte: "nice ZZ 9999", fetch: f, communes: async () => COMMUNES });
  assert.deepEqual(appels.map(a => new URL(a).host), ["cartes.nicecotedazur.org", "data.geopf.fr"]);
});

test("chercher_parcelle_cadastre_injoignable", async () => {
  const { f } = fetchFactice({ "https://cartes.nicecotedazur.org/": null, "https://data.geopf.fr/geocodage/search": ADRESSES });
  assert.deepEqual(await chercher({ texte: "nice KX 135", fetch: f, communes: async () => COMMUNES }), { resultats: [], reste: 0, erreur: true });
});

test("position_l93", () => {
  const [x, y] = versL93(7.153321, 43.655453);
  assert.deepEqual(positionL93({ longitude: 7.153321, latitude: 43.655453 }), [x, y]);
  // Paris est hors de l'emprise de la Métropole.
  assert.equal(positionL93({ longitude: 2.35, latitude: 48.85 }), null);
  assert.equal(positionL93({ longitude: NaN, latitude: 43 }), null);
});

test("adresse_de_la_liste_des_communes", () => {
  assert.equal(URL_COMMUNES, "https://geo.api.gouv.fr/departements/06/communes?fields=nom,code");
});

test("liste_communes_demandee_une_fois", async () => {
  const { f, appels } = fetchFactice({ [URL_COMMUNES]: [...COMMUNES, { nom: 3 }, null] });
  const communes = listeCommunes(f);
  assert.deepEqual(await communes(), COMMUNES);
  assert.deepEqual(await communes(), COMMUNES);
  assert.deepEqual(appels, [URL_COMMUNES]);
});

test("liste_communes_redemandee_apres_un_echec", async () => {
  const reponses = { [URL_COMMUNES]: null };
  const { f, appels } = fetchFactice(reponses);
  const communes = listeCommunes(f);
  assert.deepEqual(await communes(), []);
  reponses[URL_COMMUNES] = COMMUNES;
  assert.deepEqual(await communes(), COMMUNES);
  assert.equal(appels.length, 2);
});
