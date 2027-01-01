import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CONTRAINTES_SERVITUDES, classerElectriciteGpu, classerVoiesFerreesGpu, classerRadio, classerGaz, classerAerien, classerCaptages,
  classerPprInondation, classerPprMouvements, classerPprAvalanche, classerPprIncendie, classerPprTechnologique, classerPprSismique,
} from "../servitudes.js";
import { CONTRAINTES } from "../patrimoine.js";

const r = (layerId, attributes) => ({ layerId, layerName: "x", attributes });
const el = (type, numero, nom, detail = "") => ({ type, numero, nom, detail });

test("contraintes_servitudes", () => {
  assert.deepEqual(Object.keys(CONTRAINTES_SERVITUDES), ["ligne-aerienne", "ligne-souterraine", "ligne",
    "zone-ligne", "pt1", "pt2", "canalisation-gaz", "zone-gaz", "t5", "t4", "t1",
    "captage-rapproche", "captage-eloigne", "captage",
    "ppri-rouge", "ppri-bleue", "ppri", "pac-digues-var", "vallon", "pprmvt-rouge", "pprmvt-bleue", "pprmvt",
    "ppra-rouge", "ppra-bleue", "ppra", "pprif-rouge", "pprif-bleue", "pprif", "pprt-rouge", "pprt-bleue", "pprt", "pprsismique"]);
  for (const cle of Object.keys(CONTRAINTES_SERVITUDES)) assert.ok(!(cle in CONTRAINTES), `type partagé : ${cle}`);
  assert.deepEqual(CONTRAINTES_SERVITUDES.pt2, {
    libelle: "Protection radioélectrique contre les obstacles (PT2)",
    contrainte: "Hauteur des constructions et obstacles limitée dans la zone ; ouvrages métalliques et plans d'eau réglementés.",
  });
  assert.equal(CONTRAINTES_SERVITUDES["ligne-souterraine"].contrainte, CONTRAINTES_SERVITUDES["ligne-aerienne"].contrainte);
  for (const { libelle, contrainte } of Object.values(CONTRAINTES_SERVITUDES)) {
    assert.ok(libelle && contrainte && !/[\u2014\u2013]/.test(libelle + contrainte));
  }
});

test("classer_gaz_aerien", () => {
  assert.deepEqual(classerGaz([r(27, { IDENT: "zone où tout projet..." }), r(26, { LIBELLE: "I3" }), r(30, {})]),
    [el("canalisation-gaz", "", ""), el("zone-gaz", "", "")]);
  assert.deepEqual(classerAerien([r(32, { LIBELLE: "T4" }), r(34, { LIBELLE: "Relations Aériennes T5" }), r(33, {})]),
    [el("t5", "", ""), el("t4", "", "")]);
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

test("resultats_absents_ou_sans_attributs", () => {
  for (const f of [classerElectriciteGpu, classerVoiesFerreesGpu, classerRadio, classerGaz, classerAerien, classerCaptages,
    classerPprInondation, classerPprMouvements, classerPprIncendie, classerPprTechnologique, classerPprSismique]) {
    assert.deepEqual(f(undefined), []);
    assert.doesNotThrow(() => f([null, { layerId: 30 }, { layerId: 23 }, { layerId: 25 }, { layerId: 2 }, { layerId: 3 }, { layerId: 4 }, { layerId: 6 }, { layerId: 7 }, { layerId: 10 },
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

test("contraintes_gpu", () => {
  assert.equal(CONTRAINTES_SERVITUDES["zone-ligne"].libelle, "Zone de protection d'une ligne électrique (I4)");
  assert.equal(CONTRAINTES_SERVITUDES["zone-ligne"].contrainte, CONTRAINTES_SERVITUDES["ligne"].contrainte);
});

const zone = (layerId, nom, code, ppr = "BVV_IN_2013") => r(layerId, { "Nom de la Zone": nom, "Code de la Zone": code, "Id Gaspar": ppr });
const doc = (e, ppr = "BVV_IN_2013") => ({ ...e, ppr });

test("classer_ppr_inondation", () => {
  assert.deepEqual(classerPprInondation([
    zone(3, "R1", "R"), zone(3, "B4", "B"), zone(3, " B2 ", " b "), zone(3, "NR", "NR"), zone(3, "PA", ""), zone(3, "IGA", undefined),
    zone(2, "V12", "V"), zone(4, "SEb", "B"), r(25, { COTE_PPR: "19,32" }),
  ]), [el("ppri-rouge", "", "R1"), el("ppri-bleue", "", "B4"), el("ppri-bleue", "", "B2"), el("ppri", "", "NR"), el("ppri", "", "PA"),
    el("ppri", "", "IGA"), el("vallon", "", "V12")].map((e) => doc(e)));
  assert.deepEqual(classerPprInondation([r(3, {})]), [doc(el("ppri", "", ""), "")]);
});

// Chaque zone garde l'identifiant de son document ; la zone du porter-à-connaissance des digues du Var
// (NI_IN_2023, présente dans la sous-couche 3) n'est jamais nommée zone du PPR inondation.
test("classer_ppr_inondation_documents", () => {
  const e = classerPprInondation([zone(3, "B", "B", "NI_IN_1986"), zone(3, "B", "B", "NI_IN_2023"), zone(3, "R", "R", "CM_IN_2001"),
    r(3, { "Nom de la Zone": "B6", "Code de la Zone": "B" })]);
  assert.deepEqual(e.map((x) => [x.type, x.nom, x.ppr]), [["ppri-rouge", "R", "CM_IN_2001"], ["ppri-bleue", "B", "NI_IN_1986"],
    ["ppri-bleue", "B6", ""], ["pac-digues-var", "B", "NI_IN_2023"]]);
  assert.ok(!/PPR inondation/.test(CONTRAINTES_SERVITUDES["pac-digues-var"].libelle));
});

test("classer_ppr_mouvements", () => {
  assert.deepEqual(classerPprMouvements([
    zone(4, "SEb", "B"), zone(4, "R", "R"), zone(4, "C", "HZ"), zone(4, "GAEb3Ra3", "GAEb3Ra3"), zone(3, "R1", "R"), zone(2, "V", "V"),
  ]), [el("pprmvt-rouge", "", "R"), el("pprmvt-bleue", "", "SEb"), el("pprmvt", "", "C"), el("pprmvt", "", "GAEb3Ra3")].map((e) => doc(e)));
});

// Certains PPR distinguent bleu clair (BC) et bleu foncé (BF) : ce sont des zones bleues.
test("classer_ppr_mouvements_bleu_clair_fonce", () => {
  assert.deepEqual(classerPprMouvements([zone(4, "R", "BC", "LR_MT_2014"), zone(4, "Eb*", "BF", "ST_MT_2008")]).map((e) => [e.type, e.nom]),
    [["pprmvt-bleue", "R"], ["pprmvt-bleue", "Eb*"]]);
});

// PPR avalanches (sous-couche 0) : couleur selon le code (R rouge ; B bleu, pour la zone nommée A ; J jaune et V vert
// sans couleur), nom = nom de la zone ; chaque zone garde son document.
test("classer_ppr_avalanche", () => {
  assert.deepEqual(classerPprAvalanche([
    zone(0, "A", "B", "SD_AV_2002"), zone(0, "R", "R", "SD_AV_2002"), zone(0, "B", "J", "SD_AV_2002"), zone(0, "AMV", "J", "VA_AV_2003"),
    zone(0, "V", "V", "SD_AV_2002"), zone(4, "R", "R"),
  ]).map((e) => [e.type, e.nom, e.ppr]), [["ppra-rouge", "R", "SD_AV_2002"], ["ppra-bleue", "A", "SD_AV_2002"], ["ppra", "B", "SD_AV_2002"],
    ["ppra", "AMV", "VA_AV_2003"], ["ppra", "V", "SD_AV_2002"]]);
});

// Cavités de Cimiez (sous-couche 5) lues avec la carte des mouvements de terrain ; chaque zone garde son document.
test("classer_ppr_mouvements_cimiez", () => {
  assert.deepEqual(classerPprMouvements([zone(5, "B1", "B", "NI_MT_2005"), zone(4, "Eb", "B", "NI_MT_2020")]).map((e) => [e.type, e.nom, e.ppr]),
    [["pprmvt-bleue", "B1", "NI_MT_2005"], ["pprmvt-bleue", "Eb", "NI_MT_2020"]]);
});

// PPR incendies de forêt (couche 6) : couleur selon la première lettre du nom de zone (R0, B1a…) ; le
// code est parfois incohérent avec le nom (B0 codé R0), et c'est le nom que le serveur dessine.
test("classer_ppr_incendie", () => {
  assert.deepEqual(classerPprIncendie([
    zone(6, "B1a", "B1a"), zone(6, "R", "R"), zone(6, "B0", "R0"), zone(6, "R0", "R0"), zone(6, " b2 ", "B2"), zone(6, "NR", "ZNCR"),
    zone(6, "ZNC", "ZNC"), zone(7, "Zone d'interdiction r", "r"), zone(4, "R", "R"),
  ]), [el("pprif-rouge", "", "R"), el("pprif-rouge", "", "R0"), el("pprif-bleue", "", "B1a"), el("pprif-bleue", "", "B0"),
    el("pprif-bleue", "", "b2"), el("pprif", "", "NR"), el("pprif", "", "ZNC")].map((e) => doc(e)));
  assert.deepEqual(classerPprIncendie([r(6, {})]), [doc(el("pprif", "", ""), "")]);
});

// PPR technologique (couche 7) : couleur selon la première lettre du code (R, r interdiction ; B1, b2
// autorisation ; G emprise du site), nom = code, détail = nom de la zone.
test("classer_ppr_technologique", () => {
  assert.deepEqual(classerPprTechnologique([
    zone(7, "Zone d'autorisation b", "b1"), zone(7, "Zone d'interdiction stricte R", "R"), zone(7, "Site Primagaz", "G"),
    zone(7, "Zone d'interdiction r", "r"), zone(7, "Zone d'autorisation B", "B2"), zone(6, "R", "R"),
  ]), [el("pprt-rouge", "", "R", "Zone d'interdiction stricte R"), el("pprt-rouge", "", "r", "Zone d'interdiction r"),
    el("pprt-bleue", "", "b1", "Zone d'autorisation b"), el("pprt-bleue", "", "B2", "Zone d'autorisation B"),
    el("pprt", "", "G", "Site Primagaz")]);
});

test("contraintes_ppr_metropole", () => {
  const types = ["ppri-rouge", "ppri-bleue", "ppri", "vallon", "pprmvt-rouge", "pprmvt-bleue", "pprmvt",
    "ppra-rouge", "ppra-bleue", "ppra", "pprif-rouge", "pprif-bleue", "pprif", "pprt-rouge", "pprt-bleue", "pprt"];
  assert.deepEqual(types.map((t) => CONTRAINTES_SERVITUDES[t].libelle), [
    "Zone rouge du PPR inondation", "Zone bleue du PPR inondation", "Zone du PPR inondation", "Vallon du PPR inondation",
    "Zone rouge du PPR mouvements de terrain", "Zone bleue du PPR mouvements de terrain", "Zone du PPR mouvements de terrain",
    "Zone rouge du PPR avalanches", "Zone bleue du PPR avalanches", "Zone du PPR avalanches",
    "Zone rouge du PPR incendies de forêt", "Zone bleue du PPR incendies de forêt", "Zone du PPR incendies de forêt",
    "Zone rouge du PPR technologique", "Zone bleue du PPR technologique", "Zone du PPR technologique"]);
  for (const t of types)
    assert.equal(CONTRAINTES_SERVITUDES[t].contrainte, "Règlement du plan selon la zone (rouge, bleue) ; zonage détaillé dans le document du PPR.");
});

// PPR sismique (couche 10) : zones B0 à B4 du PPR de Nice (nom = code de la zone) ; le polygone du zonage
// national (06_SISM_2010), servi sur la même couche, n'est pas une zone du PPR.
test("classer_ppr_sismique", () => {
  assert.deepEqual(classerPprSismique([
    zone(10, "2", "B2", "NI_SISM_2019"), zone(10, "Niveau 4 -Sismicité moyenne", "Niv 4 -Sismicité moyenne", "06_SISM_2010"),
    zone(10, "0", "B0", "NI_SISM_2019"), zone(6, "B1", "B1", "NI_IF_2019"),
  ]), [doc(el("pprsismique", "", "B2"), "NI_SISM_2019"), doc(el("pprsismique", "", "B0"), "NI_SISM_2019")]);
  assert.deepEqual(CONTRAINTES_SERVITUDES.pprsismique.libelle, "Zone du PPR sismique");
});

// Servitude T1 du Géoportail de l'urbanisme : une zone de protection pour tout le département.
test("classer_voies_ferrees_gpu", () => {
  const z = { layerId: "assiette_sup_s", attributes: { typeass: "Zone de protection" } };
  assert.deepEqual(classerVoiesFerreesGpu([z]), [el("t1", "", "")]);
  assert.deepEqual(classerVoiesFerreesGpu([z, z, { layerId: "assiette_sup_s" }]), [el("t1", "", "")], "polygones de la même servitude : un élément");
  assert.deepEqual(classerVoiesFerreesGpu([{ layerId: "generateur_sup_l", attributes: {} }, null]), []);
  assert.deepEqual(classerVoiesFerreesGpu(undefined), []);
  assert.equal(CONTRAINTES_SERVITUDES.t1.libelle, "Servitude de protection du domaine public ferroviaire (T1)");
  assert.match(CONTRAINTES_SERVITUDES.t1.contrainte, /^Distances minimales à l'emprise de la voie ferrée/);
});
