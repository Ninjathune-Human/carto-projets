import test from "node:test";
import assert from "node:assert/strict";
import { CONTRAINTES_POLLUTIONS, installationRetenue, classerInstallations, classerSolsPollues, classerRadon } from "../pollutions.js";
import { versL93 } from "../l93.js";
import { texteType } from "../fiche.js";

// Enregistrements réduits de l'API Géorisques (relevés du 7 décembre 2026, autour du MIN de Nice).
const icpe = (o) => ({
  raisonSociale: "COTE D'AZUR HABITAT (Ex Dalkia)", adresse1: "Chaufferie de St Augustin", adresse2: "9 avenue de la Méditerranée", adresse3: null,
  commune: "Nice", statutSeveso: "Non Seveso", etatActivite: "En exploitation avec titre", regime: "Enregistrement",
  coordonneeXAIOT: 1038973, coordonneeYAIOT: 6295133, systemeCoordonneesAIOT: "2154", longitude: 7.204219, latitude: 43.673999, ...o,
});
const page = (data) => ({ results: data.length, page: 1, total_pages: 1, data, response_code: 200, message: null });

test("installations_classees", () => {
  assert.deepEqual(classerInstallations(page([icpe({})])), [{
    type: "icpe-enregistrement", numero: "", nom: "COTE D'AZUR HABITAT (Ex Dalkia)",
    detail: "Chaufferie de St Augustin, 9 avenue de la Méditerranée, Nice ; en exploitation avec titre", geometrie: { x: 1038973, y: 6295133 },
  }]);
  // Seveso l'emporte sur le régime ; ordre : Seveso haut, bas, autorisation, enregistrement.
  const types = classerInstallations(page([
    icpe({ raisonSociale: "E", coordonneeXAIOT: 1 }), icpe({ raisonSociale: "A", regime: "Autorisation", coordonneeXAIOT: 2 }),
    icpe({ raisonSociale: "B", regime: "Autorisation", statutSeveso: "Seveso seuil bas", coordonneeXAIOT: 3 }),
    icpe({ raisonSociale: "H", regime: "Enregistrement", statutSeveso: "Seveso seuil haut", coordonneeXAIOT: 4 }),
  ])).map((e) => [e.type, e.nom]);
  assert.deepEqual(types, [["icpe-seveso-haut", "H"], ["icpe-seveso-bas", "B"], ["icpe-autorisation", "A"], ["icpe-enregistrement", "E"]]);
  // Écartés : « Non ICPE » et « Autres régimes » (hôtels, banques), sauf Seveso.
  assert.deepEqual([{ regime: "Non ICPE" }, { regime: "Autres régimes" }, { regime: null }, {}, { regime: "Autres régimes", statutSeveso: "Seveso seuil bas" }, { regime: "Autorisation", statutSeveso: null }]
    .map(installationRetenue), [false, false, false, false, true, true]);
  assert.deepEqual(classerInstallations(page([icpe({ regime: "Non ICPE" }), icpe({ regime: "Autres régimes", statutSeveso: null })])), []);
  // État d'activité ou adresse absents : détail réduit, sans « null ».
  assert.equal(classerInstallations(page([icpe({ etatActivite: null, adresse1: null, adresse2: " ", commune: null })]))[0].detail, "");
  // Coordonnées hors Lambert 93 : repli sur la longitude et la latitude ; sans coordonnées : pas de géométrie.
  const [x, y] = versL93(7.204219, 43.673999);
  assert.deepEqual(classerInstallations(page([icpe({ systemeCoordonneesAIOT: "4326" })]))[0].geometrie, { x, y });
  const sansPoint = classerInstallations(page([icpe({ coordonneeXAIOT: null, longitude: null })]))[0];
  assert.ok(!("geometrie" in sansPoint) && sansPoint.nonMesure === true, "sans coordonnées : position dite non mesurée");
  assert.ok(!("nonMesure" in classerInstallations(page([icpe({})]))[0]));
});

test("installations_au_meme_point", () => {
  // Trois établissements au même point dans la réponse (centre de zone), retenus ou non : localisation approchée, sans géométrie.
  const z = { coordonneeXAIOT: 1037390, coordonneeYAIOT: 6295972 };
  const lus = classerInstallations(page([
    icpe({ raisonSociale: "MICHELIN", ...z }), icpe({ raisonSociale: "CHIMITEX", regime: "Autres régimes", ...z }),
    icpe({ raisonSociale: "EMA", regime: "Non ICPE", ...z }), icpe({}),
  ]));
  assert.deepEqual(lus.map((e) => [e.nom, "geometrie" in e, e.nonMesure ?? false]), [["MICHELIN", false, true], ["COTE D'AZUR HABITAT (Ex Dalkia)", true, false]]);
  assert.match(lus[0].detail, / ; localisation approchée$/);
  // Deux au même point (deux arrêtés d'un même site) : localisation gardée.
  const deux = classerInstallations(page([icpe({ raisonSociale: "ESSO", ...z }), icpe({ raisonSociale: "SASCA", ...z })]));
  assert.deepEqual(deux.map((e) => e.geometrie), [{ x: 1037390, y: 6295972 }, { x: 1037390, y: 6295972 }]);
});

test("installations_reponse_vide", () => {
  for (const json of [null, undefined, {}, { data: null }, page([]), { data: [null] }]) assert.deepEqual(classerInstallations(json), []);
});

const carre = { type: "MultiPolygon", coordinates: [[[[7.2015, 43.6770], [7.2020, 43.6770], [7.2020, 43.6775], [7.2015, 43.6775], [7.2015, 43.6770]]]] };
const ssp = (o = {}) => ({
  casias: page([{ identifiant_ssp: "SSP3979881", nom_etablissement: "Huileries Audemard", adresse: "avenue Simone VEIL (au nord du commisariat)", statut: "En arrêt",
    fiche_risque: "https://fiches-risques.brgm.fr/georisques/casias/SSP3979881", geom: { type: "Point", coordinates: [7.20332, 43.67978] } }]),
  instructions: page([{ identifiant_ssp: "SSP000480901", nom_etablissement: "Ecole élémentaire « Digue des Français I »", adresse: "194 ROUTE DE GRENOBLE", statut: "Clôturée",
    fiche_risque: "https://fiches-risques.brgm.fr/georisques/infosols/instruction/SSP000480901", geom: carre }]),
  conclusions_sis: page([{ identifiant_ssp: "SSP00048090101", id_sis: "06SIS07137", nom: "Ecole élémentaire « Digue des Français I »", adresse: "194 ROUTE DE GRENOBLE",
    statut_classification: "Secteurs d'information sur les sols (SIS)", fiche_risque: "https://fiches-risques.brgm.fr/georisques/infosols/classification/SSP00048090101", geom: carre }]),
  conclusions_sup: page([]), ...o,
});

test("sols_pollues", () => {
  const lus = classerSolsPollues(ssp());
  assert.deepEqual(lus.map((e) => [e.type, e.nom, e.detail, e.url]), [
    ["sis", "Ecole élémentaire « Digue des Français I »", "194 ROUTE DE GRENOBLE", "https://fiches-risques.brgm.fr/georisques/infosols/classification/SSP00048090101"],
    ["site-pollue", "Ecole élémentaire « Digue des Français I »", "194 ROUTE DE GRENOBLE ; instruction clôturée", "https://fiches-risques.brgm.fr/georisques/infosols/instruction/SSP000480901"],
    ["casias", "Huileries Audemard", "avenue Simone VEIL (au nord du commisariat) ; en arrêt", "https://fiches-risques.brgm.fr/georisques/casias/SSP3979881"],
  ]);
  // Géométries en Lambert 93 : point, anneaux retournés (contour dans le sens horaire).
  const [x, y] = versL93(7.20332, 43.67978);
  assert.deepEqual(lus[2].geometrie, { x, y });
  const anneau = carre.coordinates[0][0].map(([lon, lat]) => versL93(lon, lat)).reverse();
  assert.deepEqual(lus[0].geometrie, { rings: [anneau] });
  // Servitude d'utilité publique : même forme que les secteurs d'information.
  const sup = classerSolsPollues(ssp({ conclusions_sup: page([{ nom: "Ancienne usine à gaz", adresse: "", fiche_risque: "ftp://x", geom: null }]) }));
  assert.deepEqual(sup[1], { type: "sup-sols", numero: "", nom: "Ancienne usine à gaz", detail: "", nonMesure: true }, "ni lien hors http(s), ni géométrie : position non mesurée");
  // Statut indéterminé : pas dit ; géométrie illisible : élément gardé sans géométrie.
  const flou = classerSolsPollues({ casias: page([{ nom_etablissement: "Serrurerie", adresse: "", statut: "Indéterminé", geom: { type: "Point", coordinates: ["a", 2] } }]) });
  assert.deepEqual(flou, [{ type: "casias", numero: "", nom: "Serrurerie", detail: "", nonMesure: true }]);
  assert.ok(!("geometrie" in classerSolsPollues({ conclusions_sis: page([{ nom: "S", geom: { type: "MultiPolygon", coordinates: [[[[7.2, 43.6], [7.3, 43.6]]]] } }]) })[0]));
});

test("sols_pollues_reponse_vide", () => {
  for (const json of [null, undefined, {}, { casias: null }, { casias: { data: null }, instructions: page([]) }, ssp({ casias: page([]), instructions: page([]), conclusions_sis: page([]) })]) {
    assert.deepEqual(classerSolsPollues(json), []);
  }
});

test("radon", () => {
  const commune = (classe, nom, code = "06088") => ({ classe_potentiel: classe, code_insee: code, libelle_commune: nom });
  assert.deepEqual(classerRadon(page([commune("1", "NICE")])), [], "catégorie 1 : rien à signaler");
  assert.deepEqual(classerRadon(page([commune("2", "X")])), [{ type: "radon-2", numero: "", nom: "", detail: "" }]);
  assert.deepEqual(classerRadon(page([commune(3, "TENDE")])), [{ type: "radon-3", numero: "", nom: "", detail: "" }]);
  // Emprise sur plusieurs communes : la plus forte catégorie, avec le nom des communes qui la portent.
  assert.deepEqual(classerRadon(page([commune("1", "NICE"), commune("3", "TENDE", "06163"), commune("2", "X", "06001"), commune("3", "SAINT-ETIENNE-DE-TINEE", "06120")])),
    [{ type: "radon-3", numero: "", nom: "TENDE et SAINT-ETIENNE-DE-TINEE", detail: "" }]);
  assert.deepEqual(classerRadon(page([commune("1", "NICE"), commune("1", "CAGNES-SUR-MER", "06027")])), []);
  // Commune inconnue de l'API ou catégorie illisible : la carte ne peut pas dire « rien ».
  for (const json of [null, {}, page([]), page([commune("4", "X")]), page([commune(null, "X")])]) assert.throws(() => classerRadon(json));
});

test("textes_des_types", () => {
  assert.deepEqual(Object.keys(CONTRAINTES_POLLUTIONS), ["icpe-seveso-haut", "icpe-seveso-bas", "icpe-autorisation", "icpe-enregistrement",
    "sis", "sup-sols", "site-pollue", "casias", "radon-3", "radon-2"]);
  for (const [type, t] of Object.entries(CONTRAINTES_POLLUTIONS)) {
    assert.ok(t.libelle && /\.$/.test(t.contrainte), type);
    assert.equal(texteType(type), t, `${type} connu de la fiche`);
  }
  // Les sites et sols pollués portent un lien vers leur fiche, que la fiche du point affiche sous ce libellé.
  assert.deepEqual(Object.entries(CONTRAINTES_POLLUTIONS).filter(([, t]) => t.lien).map(([type, t]) => [type, t.lien]),
    ["sis", "sup-sols", "site-pollue", "casias"].map((type) => [type, "Fiche Géorisques"]));
  assert.match(CONTRAINTES_POLLUTIONS.sis.contrainte, /L\. 556-2/);
  assert.match(CONTRAINTES_POLLUTIONS["radon-3"].contrainte, /R\. 1333-33/);
});
