import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CONTRAINTES_RISQUES, classerArgiles, classerSismicite, classerCavites, classerMouvements, classerPeb, classerSubmersion,
} from "../risques.js";

const el = (type, nom = "", detail = "") => ({ type, numero: "", nom, detail });

const ELAN = "Étude géotechnique préalable à la vente d'un terrain constructible ; étude de conception ou dispositions constructives pour une maison individuelle (loi ELAN).";
const PARASISMIQUE_II = "Règles parasismiques pour les bâtiments neufs de catégorie d'importance II à IV, maisons individuelles comprises (arrêté du 22 octobre 2010).";
const PARASISMIQUE_III = "Règles parasismiques pour les bâtiments neufs de catégorie d'importance III et IV (arrêté du 22 octobre 2010).";
const PEB_FORT = "Logements interdits, sauf ceux nécessaires à l'activité aéronautique ou liés à elle ; zone de bruit fort.";

test("contraintes_risques", () => {
  assert.deepEqual(Object.entries(CONTRAINTES_RISQUES).map(([type, { libelle, contrainte }]) => [type, libelle, contrainte]), [
    ["argiles-forte", "Exposition forte au retrait-gonflement des argiles", ELAN],
    ["argiles-moyenne", "Exposition moyenne au retrait-gonflement des argiles", ELAN],
    ["argiles-faible", "Exposition faible au retrait-gonflement des argiles", "Pas d'obligation liée à la loi ELAN ; dispositions constructives recommandées."],
    ["argiles", "Retrait-gonflement des argiles", "Exposition à vérifier sur Géorisques."],
    ["cavite", "Cavité souterraine", "Vide souterrain possible : à prendre en compte dans l'étude de sol du projet."],
    ["mvt", "Mouvement de terrain", "Instabilité possible du terrain : à prendre en compte dans l'étude de sol du projet."],
    ["sismicite-5", "Zone de sismicité 5 (forte)", PARASISMIQUE_II],
    ["sismicite-4", "Zone de sismicité 4 (moyenne)", PARASISMIQUE_II],
    ["sismicite-3", "Zone de sismicité 3 (modérée)", PARASISMIQUE_II],
    ["sismicite-2", "Zone de sismicité 2 (faible)", PARASISMIQUE_III],
    ["sismicite-1", "Zone de sismicité 1 (très faible)", "Pas de règle parasismique pour les bâtiments à risque normal."],
    ["peb-a", "Zone A du plan d'exposition au bruit", PEB_FORT],
    ["peb-b", "Zone B du plan d'exposition au bruit", PEB_FORT],
    ["peb-c", "Zone C du plan d'exposition au bruit", "Constructions individuelles non groupées admises dans les secteurs déjà urbanisés et desservis, sans forte hausse de capacité d'accueil."],
    ["peb-d", "Zone D du plan d'exposition au bruit", "Constructions admises, avec isolation acoustique renforcée (L. 112-12)."],
    ["peb", "Zone du plan d'exposition au bruit", "Règles du PEB selon la zone (code de l'urbanisme, L. 112-10)."],
    ["submersion", "Zone exposée à la submersion marine",
      "Porter-à-connaissance de l'État, pris en compte par l'article R. 111-2 du code de l'urbanisme : projet refusé ou soumis à prescriptions selon le niveau marin."],
  ]);
});

test("classer_argiles", () => {
  assert.deepEqual(classerArgiles({ codeExposition: "2", exposition: "Exposition moyenne" }), [el("argiles-moyenne")]);
  assert.deepEqual(classerArgiles({ codeExposition: "1", exposition: "Exposition faible" }), [el("argiles-faible")]);
  assert.deepEqual(classerArgiles({ codeExposition: "3", exposition: "Exposition forte" }), [el("argiles-forte")]);
  assert.deepEqual(classerArgiles({ codeExposition: 3 }), [el("argiles-forte")], "code numérique");
  assert.deepEqual(classerArgiles({ codeExposition: "0", exposition: "Exposition nulle" }), [el("argiles", "Exposition nulle")]);
  assert.deepEqual(classerArgiles(null), [], "réponse vide");
  assert.deepEqual(classerArgiles({}), []);
});

test("classer_sismicite", () => {
  assert.deepEqual(classerSismicite({ data: [{ code_zone: "4", zone_sismicite: "4 - MOYENNE" }] }), [el("sismicite-4")]);
  assert.deepEqual(classerSismicite({ data: [{ code_zone: 3 }] }), [el("sismicite-3")]);
  assert.deepEqual(classerSismicite({ results: 0, data: [] }), [], "en mer");
  assert.deepEqual(classerSismicite(null), []);
  assert.deepEqual(classerSismicite({ data: [{ code_zone: "6" }] }), []);
});

test("classer_cavites", () => {
  const grotte = { identifiant: "PACAA2001213", type: "naturelle", nom: "Grotte Grosso", reperage_geo: "orifice visible" };
  const canal = { identifiant: "PACAA2001219", type: "ouvrage civil", nom: "Canal des Moulins" };
  assert.deepEqual(classerCavites({ results: 2, data: [grotte, canal] }),
    [el("cavite", "Grotte Grosso", "naturelle"), el("cavite", "Canal des Moulins", "ouvrage civil")]);
  assert.deepEqual(classerCavites({ data: [grotte, grotte] }), [el("cavite", "Grotte Grosso", "naturelle")], "doublon");
  assert.deepEqual(classerCavites({ data: [] }), []);
  assert.deepEqual(classerCavites(null), []);
});

test("classer_mouvements", () => {
  const mvt = (type, lieu, date_debut, precision_date) => ({ type, lieu, date_debut, precision_date });
  assert.deepEqual(classerMouvements({ data: [
    mvt("Chute de blocs / Eboulement", null, "2002-06-17", "Jour"),
    mvt("Glissement", "VALLON DE GUATTAMUA", "1993-07-01", "Année"),
    mvt("Glissement", "Résidence du Parc Algeria", "1993-07-01", "Mois"),
    mvt("Glissement", null, null, "Inconnue"),
    mvt("Effondrement", "Lieu", "1993", "Année"),
  ] }), [
    el("mvt", "Chute de blocs / Eboulement", "17/06/2002"),
    el("mvt", "Glissement", "VALLON DE GUATTAMUA, 1993"),
    el("mvt", "Glissement", "Résidence du Parc Algeria, 07/1993"),
    el("mvt", "Glissement", ""),
    el("mvt", "Effondrement", "Lieu"),
  ]);
  assert.deepEqual(classerMouvements({ data: [] }), []);
  assert.deepEqual(classerMouvements(null), []);
});

test("classer_peb", () => {
  const r = (layerId, attributes) => ({ layerId, attributes });
  assert.deepEqual(classerPeb([r(3, { TXT: "Zone B", LIB_VAL1: "Lden 65-70 dB" })]), [el("peb-b", "", "Lden 65-70 dB")]);
  assert.deepEqual(classerPeb([r(3, { TXT: "zone a", LIB_VAL1: "Lden > 70 dB" })]), [el("peb-a", "", "Lden > 70 dB")]);
  assert.deepEqual(classerPeb([r(3, { TXT: "Zone E" })]), [el("peb", "Zone E")]);
  assert.deepEqual(classerPeb([r(25, { TXT: "Zone C" })]), [], "autre couche");
  assert.deepEqual(classerPeb(null), []);
});

// Submersion marine (couche 9 du service PPR) : attributs d'identify par alias, dont « Niveau actuel -
// Niveau 2100 » suivi d'une espace (relevé du 6 décembre 2026).
test("classer_submersion", () => {
  const r = (layerId, niveau, type) => ({ layerId, attributes: { "Niveau actuel - Niveau 2100 ": niveau, Type: type, "Id Gaspar": "06_IN_2017" } });
  assert.deepEqual(classerSubmersion([r(9, "1,71704 - 2,11704", "plage"), r(9, "1,71944 - 2,11944", "plage")]),
    [el("submersion", "plage", "Niveau marin : 1,72 m aujourd'hui, 2,12 m en 2100")], "niveaux arrondis, doublon retiré");
  assert.deepEqual(classerSubmersion([r(9, "2,12949 - 2,52949", "port"), r(9, "1,5 - 1,9", "autre")]),
    [el("submersion", "port", "Niveau marin : 2,13 m aujourd'hui, 2,53 m en 2100"), el("submersion", "", "Niveau marin : 1,50 m aujourd'hui, 1,90 m en 2100")]);
  assert.deepEqual(classerSubmersion([r(9, "inconnu", "plage")]), [el("submersion", "plage", "inconnu")], "niveau illisible gardé tel quel");
  assert.deepEqual(classerSubmersion([r(9, undefined, undefined)]), [el("submersion")]);
  assert.deepEqual(classerSubmersion([r(6, "1 - 2", "plage")]), [], "autre couche");
  assert.deepEqual(classerSubmersion(null), []);
});
