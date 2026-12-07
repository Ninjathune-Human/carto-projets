import test from "node:test";
import assert from "node:assert/strict";
import { SOURCES_BRUIT, CONTRAINTES_BRUIT, classerBruit } from "../bruit.js";
import { texteType } from "../fiche.js";

// Résultats d'identify réduits du service Bruit/Cartographie_Bruit (relevés du 7 décembre 2026).
const r = (layerId, valeur) => ({ layerId, layerName: "Bruit", attributes: { "Classify.Pixel Value": valeur, "Classify.Class value": "0" } });
const el = (type, detail) => ({ type, numero: "", nom: "", detail });

test("bruit_au_point", () => {
  // MIN de Nice : route au-dessus de la valeur limite en Lden, industrie signalée, voie ferrée sous les seuils.
  assert.deepEqual(classerBruit("route")([r(1, "68.819000"), r(3, "57.346001")]),
    [el("bruit-route-limite", "Lden 68,8 dB(A), Ln 57,3 dB(A) ; valeurs limites 68 et 62 dB(A)")]);
  assert.deepEqual(classerBruit("industrie")([r(17, "59.081001"), r(19, "48.433998")]), [el("bruit-industrie", "Lden 59,1 dB(A), Ln 48,4 dB(A)")]);
  assert.deepEqual(classerBruit("fer")([r(6, "48.873001"), r(8, "40.247002")]), []);
  // Masséna : virgule décimale dans la réponse.
  assert.deepEqual(classerBruit("route")([r(1, "62,366001"), r(3, "52,254002")]), [el("bruit-route", "Lden 62,4 dB(A), Ln 52,3 dB(A)")]);
  assert.deepEqual(classerBruit("fer")([r(6, "58.764999"), r(8, "47.856998")]), [el("bruit-fer", "Lden 58,8 dB(A), Ln 47,9 dB(A)")]);
  // Loin de toute voie ferrée : valeurs négatives, rien à signaler.
  assert.deepEqual(classerBruit("fer")([r(6, "-73,822998"), r(8, "-80,218002")]), []);
  // Les couches des autres sources ne comptent pas.
  assert.deepEqual(classerBruit("route")([r(6, "80"), r(17, "80"), r(1, "40"), r(3, "30")]), []);
});

test("bruit_seuils", () => {
  const type = (source, lden, ln) => classerBruit(source)([r(SOURCES_BRUIT[source].lden, lden), r(SOURCES_BRUIT[source].ln, ln)]).map((e) => e.type);
  // Signalé à partir de 55 dB(A) en Lden ou de 50 en Ln (arrêté du 4 avril 2006, art. 4).
  assert.deepEqual(type("route", "55", "10"), ["bruit-route"]);
  assert.deepEqual(type("route", "40", "50"), ["bruit-route"]);
  // Valeur limite dépassée, strictement (art. 7) : route 68 / 62, voie ferrée 73 / 65, industrie 71 / 60.
  assert.deepEqual(type("route", "68", "62"), ["bruit-route"]);
  assert.deepEqual(type("route", "68.1", "50"), ["bruit-route-limite"]);
  // Comparaison au dixième, comme l'affichage : « Lden 68,0 dB(A) » n'est jamais dit au-dessus de 68,
  // « Lden 55,0 dB(A) » est toujours signalé.
  assert.deepEqual(type("route", "68.04", "50"), ["bruit-route"]);
  assert.deepEqual(classerBruit("route")([r(1, "54.96"), r(3, "40")]), [el("bruit-route", "Lden 55,0 dB(A), Ln 40,0 dB(A)")]);
  assert.deepEqual(type("route", "54.94", "49.94"), []);
  assert.deepEqual(type("route", "60", "62.5"), ["bruit-route-limite"]);
  assert.deepEqual(type("fer", "73", "65"), ["bruit-fer"]);
  assert.deepEqual(type("fer", "73.5", "40"), ["bruit-fer-limite"]);
  assert.deepEqual(type("fer", "60", "65.1"), ["bruit-fer-limite"]);
  assert.deepEqual(type("industrie", "71", "60"), ["bruit-industrie"]);
  assert.deepEqual(type("industrie", "71.2", "40"), ["bruit-industrie-limite"]);
  assert.deepEqual(type("industrie", "56", "60.3"), ["bruit-industrie-limite"]);
  assert.deepEqual(Object.fromEntries(Object.entries(SOURCES_BRUIT).map(([s, v]) => [s, [v.lden, v.ln, ...v.limites]])),
    { route: [1, 3, 68, 62], fer: [6, 8, 73, 65], industrie: [17, 19, 71, 60] });
});

test("bruit_sur_plusieurs_points", () => {
  // Emprise : résultats de plusieurs points réunis, le niveau le plus fort de chaque couche est retenu ;
  // un point sans donnée (mer) est ignoré.
  const lus = [r(1, "50"), r(3, "45"), r(1, "66.2"), r(3, "NoData"), r(1, "NoData"), r(3, "51")];
  assert.deepEqual(classerBruit("route")(lus), [el("bruit-route", "Lden 66,2 dB(A), Ln 51,0 dB(A)")]);
  // Un seul des deux indicateurs lisible : il est donné seul.
  assert.deepEqual(classerBruit("route")([r(1, "61"), r(3, "NoData")]), [el("bruit-route", "Lden 61,0 dB(A)")]);
  assert.deepEqual(classerBruit("route")([r(3, "63")]), [el("bruit-route-limite", "Ln 63,0 dB(A) ; valeurs limites 68 et 62 dB(A)")]);
  // Un indicateur faible, l'autre illisible : « rien » affirmerait un niveau qui n'a pas été lu.
  assert.throws(() => classerBruit("route")([r(1, "40"), r(3, "NoData")]), /niveau/);
  assert.throws(() => classerBruit("route")([r(3, "30")]), /niveau/);
});

test("bruit_illisible", () => {
  // Aucun niveau lisible (mer, hors de la carte, réponse inattendue) : la carte ne peut pas dire « rien ».
  for (const lus of [[], null, undefined, [r(1, "NoData"), r(3, "NoData")], [r(1, ""), r(3, null)], [{ layerId: 1 }, null], [r(6, "60")]]) {
    assert.throws(() => classerBruit("route")(lus), /aucun niveau/, JSON.stringify(lus));
  }
});

test("textes_bruit", () => {
  assert.deepEqual(Object.keys(CONTRAINTES_BRUIT),
    ["bruit-route-limite", "bruit-route", "bruit-fer-limite", "bruit-fer", "bruit-industrie-limite", "bruit-industrie"]);
  assert.equal(texteType("bruit-route-limite").libelle, "Bruit routier au-dessus de la valeur limite");
  assert.equal(texteType("bruit-fer").libelle, "Bruit ferroviaire");
  assert.equal(texteType("bruit-industrie").libelle, "Bruit industriel");
  // La carte de bruit est un document d'information : aucun texte ne lui prête une obligation.
  for (const [t, { contrainte }] of Object.entries(CONTRAINTES_BRUIT)) assert.match(contrainte, /^(Carte de bruit indicative|Valeur limite dépassée sur la carte de bruit, indicative)\./, t);
  assert.match(texteType("bruit-route").contrainte, /classement sonore des voies \(arrêté préfectoral\)/);
  assert.doesNotMatch(texteType("bruit-industrie").contrainte, /classement sonore/);
});
