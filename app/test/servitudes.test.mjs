import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CONTRAINTES_SERVITUDES, classerElectriciteGpu, classerRadio, classerRisquesGpu, classerGaz, classerAerien, classerForets, classerCaptages, classerPpr,
  classerPprInondation, classerPprMouvements,
} from "../servitudes.js";
import { CONTRAINTES } from "../patrimoine.js";

const r = (layerId, attributes) => ({ layerId, layerName: "x", attributes });
const el = (type, numero, nom, detail = "") => ({ type, numero, nom, detail });

test("contraintes_servitudes", () => {
  assert.deepEqual(Object.keys(CONTRAINTES_SERVITUDES), ["ligne-aerienne", "ligne-souterraine", "ligne",
    "zone-ligne", "pt1", "pt2", "canalisation-gaz", "zone-gaz", "t5", "t4", "foret",
    "captage-rapproche", "captage-eloigne", "captage", "cote-ppr",
    "ppri-rouge", "ppri-bleue", "ppri", "vallon", "pprmvt-rouge", "pprmvt-bleue", "pprmvt",
    "ppr-inondation", "ppr-mouvement", "ppr-incendie", "ppr-seisme", "ppr-avalanche", "ppr"]);
  for (const cle of Object.keys(CONTRAINTES_SERVITUDES)) assert.ok(!(cle in CONTRAINTES), `type partagé : ${cle}`);
  assert.deepEqual(CONTRAINTES_SERVITUDES.pt2, {
    libelle: "Protection radioélectrique contre les obstacles (PT2)",
    contrainte: "Hauteur des constructions et obstacles limitée dans la zone ; ouvrages métalliques et plans d'eau réglementés.",
  });
  assert.equal(CONTRAINTES_SERVITUDES["ligne-souterraine"].contrainte, CONTRAINTES_SERVITUDES["ligne-aerienne"].contrainte);
  assert.equal(CONTRAINTES_SERVITUDES["cote-ppr"].libelle, "Cote de référence");
  for (const { libelle, contrainte } of Object.values(CONTRAINTES_SERVITUDES)) {
    assert.ok(libelle && contrainte && !/[\u2014\u2013]/.test(libelle + contrainte));
  }
});

test("classer_gaz_aerien_forets", () => {
  assert.deepEqual(classerGaz([r(27, { IDENT: "zone où tout projet..." }), r(26, { LIBELLE: "I3" }), r(30, {})]),
    [el("canalisation-gaz", "", ""), el("zone-gaz", "", "")]);
  assert.deepEqual(classerAerien([r(32, { LIBELLE: "T4" }), r(34, { LIBELLE: "Relations Aériennes T5" }), r(33, {})]),
    [el("t5", "", ""), el("t4", "", "")]);
  assert.deepEqual(classerForets([r(20, { NOM: "Mont Boron" }), r(20, { NOM: "Null" })]),
    [el("foret", "", "Mont Boron"), el("foret", "", "")]);
});

test("classer_captages", () => {
  assert.deepEqual(classerCaptages([
    r(23, { NOM: "Captage des Sagnes", TYPE_: "Périmètre de Protection Eloigné" }),
    r(23, { NOM: "Captage des Prairies", TYPE_: "Périmètre de Protection Rapproché" }),
    r(23, { NOM: "Captage X", TYPE_: "Null" }),
  ]), [
    el("captage-rapproche", "", "Captage des Prairies"),
    el("captage-eloigne", "", "Captage des Sagnes"),
    el("captage", "", "Captage X"),
  ]);
});

test("classer_ppr", () => {
  assert.deepEqual(classerPpr([
    r(25, { COTE_PPR: "20.38" }), r(25, { COTE_PPR: "19.32" }), r(25, { COTE_PPR: "19.32" }),
    r(25, { COTE_PPR: "Null" }), r(25, { COTE_PPR: "abc" }), r(25, { COTE_PPR: "9.5" }), r(24, { COTE_PPR: "1.00" }),
  ]), [
    el("cote-ppr", "", "9,50 m\u00a0NGF"), el("cote-ppr", "", "19,32 m\u00a0NGF"), el("cote-ppr", "", "20,38 m\u00a0NGF"),
  ]);
  assert.deepEqual(classerPpr(undefined), []);
});

test("resultats_absents_ou_sans_attributs", () => {
  for (const f of [classerElectriciteGpu, classerRadio, classerRisquesGpu, classerGaz, classerAerien, classerForets, classerCaptages, classerPpr,
    classerPprInondation, classerPprMouvements]) {
    assert.deepEqual(f(undefined), []);
    assert.doesNotThrow(() => f([null, { layerId: 30 }, { layerId: 23 }, { layerId: 25 }, { layerId: 2 }, { layerId: 3 }, { layerId: 4 },
      { layerId: "assiette_sup_s" }, { layerId: "generateur_sup_l" }]));
  }
});

test("classer_electricite_gpu", () => {
  const l = (type) => ({ layerId: "generateur_sup_l", attributes: { type } });
  const z = { layerId: "assiette_sup_s", attributes: { typeass: "Zone de protection" } };
  assert.deepEqual(classerElectriciteGpu([z]), [el("zone-ligne", "", "")]);
  assert.deepEqual(classerElectriciteGpu([z, l("Aérien"), l("Souterrain"), l(null)]),
    [el("ligne-aerienne", "", ""), el("ligne-souterraine", "", ""), el("ligne", "", "")]);
  assert.deepEqual(classerElectriciteGpu(undefined), []);
});

test("classer_radio", () => {
  assert.deepEqual(classerRadio([r(28, { TYPE_: "Aérienne" }), r(30, { LIBELLE: "PT1 Mont Alban", ETEND_SER: "Zone de garde" }),
    r(31, { LIBELLE: "PT2 Mont Boron", ETEND_SER: "Zone secondaire", HAUTEUR: "Cote 120 m" })]),
  [el("pt1", "", "Mont Alban", "Zone de garde"), el("pt2", "", "Mont Boron", "Zone secondaire, Cote 120 m")]);
  // espaces réduits, hauteur vide omise du détail, PT1 avant PT2 (cas repris de l'ancienne carte Électricité)
  assert.deepEqual(classerRadio([
    r(31, { LIBELLE: "PT2  Arrête du 18 Mars 1994", ETEND_SER: "zone secondaire de dégagement ", HAUTEUR: "H= 24m" }),
    r(30, { LIBELLE: "PT1 Mont Alban arrêté du 23 Mars 1967", ETEND_SER: "Zone de garde et de protection" }),
    r(31, { LIBELLE: "PT2 Antibes décret du 08 octobre 2008", ETEND_SER: "Zone primaire  de protection R=200m", HAUTEUR: " " }),
  ]), [
    el("pt1", "", "Mont Alban arrêté du 23 Mars 1967", "Zone de garde et de protection"),
    el("pt2", "", "Arrête du 18 Mars 1994", "zone secondaire de dégagement, H= 24m"),
    el("pt2", "", "Antibes décret du 08 octobre 2008", "Zone primaire de protection R=200m"),
  ]);
  assert.deepEqual(classerRadio(undefined), []);
});

test("classer_risques_gpu", () => {
  const p = (nomass, fichier) => ({ layerId: "assiette_sup_s", attributes: { nomass, fichier } });
  assert.deepEqual(classerRisquesGpu([
    p("PM1_PPRI_NICE_ass", "PM1_PPRI_NICE_20111209_act.pdf"),
    p("PM1_PPRMVT_NICE_CIMIEZ_ass", "PM1_PPRMVT_NICE_CIMIEZ_20081205_act.pdf"),
    p("PM1_PPRIF_VENCE_ass", "PM1_PPRIF_VENCE_00000000_act.pdf"),
    p("PM1_PPRSISM_NICE_ass", "PM1_PPRSISM_NICE_20191332_act.pdf"),
    p("PM1_PPRA_ISOLA_ass", undefined),
    p("PM1_Uvernet-Fours_ass", "x.pdf"),
  ]), [el("ppr-inondation", "", "", "acte du 9 décembre 2011"), el("ppr-mouvement", "", "", "acte du 5 décembre 2008"),
    el("ppr-incendie", "", ""), el("ppr-seisme", "", ""), el("ppr-avalanche", "", ""), el("ppr", "", "")]);
  assert.deepEqual(classerRisquesGpu(undefined), []);
});

test("contraintes_gpu", () => {
  assert.equal(CONTRAINTES_SERVITUDES["zone-ligne"].libelle, "Zone de protection d'une ligne électrique (I4)");
  assert.equal(CONTRAINTES_SERVITUDES["zone-ligne"].contrainte, CONTRAINTES_SERVITUDES["ligne"].contrainte);
  const types = ["ppr-inondation", "ppr-mouvement", "ppr-incendie", "ppr-seisme", "ppr-avalanche", "ppr"];
  assert.deepEqual(types.map((t) => CONTRAINTES_SERVITUDES[t].libelle), [
    "Plan de prévention du risque inondation (PM1)", "Plan de prévention des risques de mouvements de terrain (PM1)",
    "Plan de prévention du risque incendie de forêt (PM1)", "Plan de prévention du risque sismique (PM1)",
    "Plan de prévention du risque avalanche (PM1)", "Plan de prévention des risques naturels (PM1)"]);
  for (const t of types)
    assert.equal(CONTRAINTES_SERVITUDES[t].contrainte, "Règlement du plan selon la zone (rouge, bleue) ; zonage détaillé dans le document du PPR.");
});

const zone = (layerId, nom, code) => r(layerId, { "Nom de la Zone": nom, "Code de la Zone": code, "Id Gaspar": "NI_IN_2023" });

test("classer_ppr_inondation", () => {
  assert.deepEqual(classerPprInondation([
    zone(3, "R1", "R"), zone(3, "B4", "B"), zone(3, " B2 ", " b "), zone(3, "NR", "NR"), zone(3, "PA", ""), zone(3, "IGA", undefined),
    zone(2, "V12", "V"), zone(4, "SEb", "B"), r(25, { COTE_PPR: "19,32" }),
  ]), [el("ppri-rouge", "", "R1"), el("ppri-bleue", "", "B4"), el("ppri-bleue", "", "B2"), el("ppri", "", "NR"), el("ppri", "", "PA"),
    el("ppri", "", "IGA"), el("vallon", "", "V12")]);
  assert.deepEqual(classerPprInondation([r(3, {})]), [el("ppri", "", "")]);
});

test("classer_ppr_mouvements", () => {
  assert.deepEqual(classerPprMouvements([
    zone(4, "SEb", "B"), zone(4, "R", "R"), zone(4, "C", "HZ"), zone(4, "GAEb3Ra3", "GAEb3Ra3"), zone(3, "R1", "R"), zone(2, "V", "V"),
  ]), [el("pprmvt-rouge", "", "R"), el("pprmvt-bleue", "", "SEb"), el("pprmvt", "", "C"), el("pprmvt", "", "GAEb3Ra3")]);
});

test("contraintes_ppr_metropole", () => {
  const types = ["ppri-rouge", "ppri-bleue", "ppri", "vallon", "pprmvt-rouge", "pprmvt-bleue", "pprmvt"];
  assert.deepEqual(types.map((t) => CONTRAINTES_SERVITUDES[t].libelle), [
    "Zone rouge du PPR inondation", "Zone bleue du PPR inondation", "Zone du PPR inondation", "Vallon du PPR inondation",
    "Zone rouge du PPR mouvements de terrain", "Zone bleue du PPR mouvements de terrain", "Zone du PPR mouvements de terrain"]);
  for (const t of types)
    assert.equal(CONTRAINTES_SERVITUDES[t].contrainte, "Règlement du plan selon la zone (rouge, bleue) ; zonage détaillé dans le document du PPR.");
});
