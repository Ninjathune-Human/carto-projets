import test from "node:test";
import assert from "node:assert/strict";
import { lirePrescription, enjeuPrescription, textePrescription, texteRepere, clePrescription, estInformation } from "../plum.js";
import { ENJEUX } from "../enjeux.js";

// Attributs tels que l'identify les rend : « Null » pour une valeur absente.
const a = (o) => ({ LIBELLE: "Null", TXT: "Null", LIB_VAL1: "Null", LIB_VAL2: "Null", DATVALID: "Null", ...o });

test("prescription_lue", () => {
  assert.deepEqual(lirePrescription(5, "Emplacement réservé voirie et équipement public (surfacique)", a({
    LIBELLE: "Emplacement réservé voirie et équipement public", TXT: "V090",
    LIB_VAL1: "ELARGISSEMENT DU BOULEVARD DU MERCANTOUR A 45 METRES", LIB_VAL2: "Emplacement réservé Voirie", DATVALID: "20231130",
  })), {
    couche: 5, nom: "Emplacement réservé voirie et équipement public", code: "V090",
    details: ["ELARGISSEMENT DU BOULEVARD DU MERCANTOUR A 45 METRES"], date: "20231130",
  });
  assert.deepEqual(lirePrescription(74, "Espaces Boisés Classés", a({
    LIBELLE: "Espaces Boisés Classés", TXT: "EBC", LIB_VAL1: "Protection des espaces boisés", LIB_VAL2: "Espaces boisés ou naturels", DATVALID: "20191025",
  })), { couche: 74, nom: "Espaces Boisés Classés", code: "", details: [], date: "20191025" });
  const report = lirePrescription(96, "Risques modérés (bleus)", a({
    LIBELLE: "Risques modérés liés aux PPR - Indiqué à titre informatif - Se reporter aux SUP", TXT: "PPRI-B",
    LIB_VAL1: "ZONE BLEUE", LIB_VAL2: "PPRI Basse Vallée du Var : M1 du 05/01/2014",
  }));
  assert.equal(report.nom, "Risques modérés liés aux PPR");
  assert.equal(report.code, "PPRI-B");
  assert.deepEqual(report.details, ["PPRI Basse Vallée du Var : M1 du 05/01/2014"], "« zone bleue » seule ne dit rien de plus");
  assert.deepEqual(lirePrescription(95, "x", a({ LIBELLE: "Risques majeurs liés aux PPR - Indiqué à titre informatif", TXT: "PPRMVT-R", LIB_VAL1: "GAEb3Ra3", LIB_VAL2: "18/05/2022" })).details, ["GAEb3Ra3", "18/05/2022"]);
  // Valeur à la limite du champ (80 caractères) : suivie de « … » ; espaces doubles réduits.
  assert.deepEqual(lirePrescription(53, "x", a({ LIBELLE: "Périmètre de mixité sociale", TXT: "PMS", LIB_VAL1: "A".repeat(80) })).details, ["A".repeat(80) + "…"]);
  assert.deepEqual(lirePrescription(53, "x", a({ LIBELLE: "Périmètre de mixité sociale", TXT: "PMS", LIB_VAL1: "A".repeat(79) + " " })).details, ["A".repeat(79) + "…"]);
  assert.deepEqual(lirePrescription(70, "x", a({ LIBELLE: "Dégagement de vue", TXT: "DEGVUE", LIB_VAL1: "Cyrnos", LIB_VAL2: "Pente de  10%" })).details, ["Cyrnos", "Pente de 10%"]);
  // Sous-couches 43 et 60 : valeurs chiffrées seulement.
  assert.deepEqual(lirePrescription(43, "x", a({ LIBELLE: "Périmètre de hauteur maximale des constructions", TXT: "R+1", LIB_VAL2: "hauteurs maximales graphiques" })).details, []);
  assert.deepEqual(lirePrescription(43, "x", a({ LIBELLE: "H", TXT: "20 m", LIB_VAL2: "Possibilité 20m sur 25% emprise." })).details, ["Possibilité 20m sur 25% emprise."]);
  // Détail égal au repère ou déjà cité : écarté.
  assert.deepEqual(lirePrescription(60, "x", a({ LIBELLE: "Polygone", TXT: "7m", LIB_VAL2: "7m" })).details, []);
  assert.deepEqual(lirePrescription(36, "x", a({ LIBELLE: "Périmètre", TXT: "SR3", LIB_VAL1: "Non-réglementé", LIB_VAL2: "non-réglementé" })).details, ["Non-réglementé"]);
  // Guillemets droits de la donnée : guillemets anglais, qui tiennent dans une citation entre guillemets français.
  assert.equal(lirePrescription(1, "x", a({ LIBELLE: 'Périmètre de l\'Opération d\'Intérêt National " Eco Vallée " (décret du 7 mars 2008)' })).nom, "Périmètre de l'Opération d'Intérêt National “Eco Vallée” (décret du 7 mars 2008)");
  assert.deepEqual(lirePrescription(38, "x", a({ LIBELLE: "P", LIB_VAL2: 'Autorisation sous-destination "salles d\'art"' })).details, ["Autorisation sous-destination “salles d'art”"]);
  assert.equal(lirePrescription(38, "x", a({ LIBELLE: 'Hauteur 3" max' })).nom, 'Hauteur 3" max', "guillemet isolé : laissé");
  // Repère en plusieurs morceaux : espaces réduits.
  assert.equal(lirePrescription(43, "x", a({ LIBELLE: "H", TXT: "R+1  _  7m" })).code, "R+1 _ 7m");
});

test("prescription_sans_attribut", () => {
  assert.deepEqual(lirePrescription(19, "Marge de recul en bordure de voie", {}), { couche: 19, nom: "Marge de recul en bordure de voie", code: "", details: [], date: null });
  assert.deepEqual(lirePrescription(19, "Marge", undefined), { couche: 19, nom: "Marge", code: "", details: [], date: null });
  assert.deepEqual(lirePrescription(0, "Hauteur_NGF_(SLV)", { LIB_VAL1: "5.30" }), { couche: 0, nom: "Hauteur NGF portée au plan", code: "", details: ["5.30"], date: null });
  assert.deepEqual(lirePrescription(120, "Couche nouvelle", a({ TXT: "<Nul>", LIB_VAL1: "valeur", DATVALID: "2019" })), { couche: 120, nom: "Couche nouvelle", code: "", details: [], date: null });
  assert.deepEqual(lirePrescription(5, "ER", a({ LIBELLE: " ", TXT: " ", LIB_VAL1: "<Nul>", DATVALID: 20191025 })), { couche: 5, nom: "ER", code: "", details: [], date: "20191025" });
  assert.equal(lirePrescription(5, "ER", a({ DATVALID: "20191345" })).date, null, "date impossible : ignorée");
  assert.equal(lirePrescription(5, undefined, undefined).nom, "");
});

test("prescription_enjeu", () => {
  assert.deepEqual(enjeuPrescription({ couche: 46, code: "" }), { enjeu: "eau" });
  for (const c of [24, 35, 68, 71, 72, 73, 74, 75, 76, 77, 78, 79]) assert.deepEqual(enjeuPrescription({ couche: c, code: "" }), { enjeu: "biodiversite" });
  for (const c of [20, 67]) assert.deepEqual(enjeuPrescription({ couche: c, code: "" }), { enjeu: "patrimoine" });
  assert.deepEqual(enjeuPrescription({ couche: 2, code: "" }), { enjeu: "patrimoine", carte: "spr" }, "le PSMV est lu par la carte du site patrimonial remarquable");
  assert.deepEqual(enjeuPrescription({ couche: 5, code: "V090" }), { enjeu: "urbanisme" });
  assert.deepEqual(enjeuPrescription({ couche: 120, code: "" }), { enjeu: "urbanisme" });
  assert.deepEqual(enjeuPrescription({ couche: 3, code: "Zone C" }), { enjeu: "nuisances", carte: "peb" });
  assert.deepEqual(enjeuPrescription({ couche: 83, code: "" }), { enjeu: "inondation", carte: "submersion" });
  assert.deepEqual(enjeuPrescription({ couche: 96, code: "PPRI-B" }), { enjeu: "inondation", carte: "ppri" });
  assert.deepEqual(enjeuPrescription({ couche: 95, code: "PPRI-R" }), { enjeu: "inondation", carte: "ppri" });
  assert.deepEqual(enjeuPrescription({ couche: 95, code: "PPRIF-R" }), { enjeu: "incendie", carte: "pprif" });
  assert.deepEqual(enjeuPrescription({ couche: 96, code: "PPRMVT-B" }), { enjeu: "sols", carte: "pprmvt" });
  assert.deepEqual(enjeuPrescription({ couche: 96, code: "PPRS-B" }), { enjeu: "sismique", carte: "pprsismique" });
  assert.deepEqual(enjeuPrescription({ couche: 95, code: "PPRA-R" }), { enjeu: "sols", carte: "ppra" });
  assert.deepEqual(enjeuPrescription({ couche: 95, code: "AUTRE" }), { enjeu: "urbanisme" });
  assert.deepEqual(enjeuPrescription({ couche: 95, code: "" }), { enjeu: "urbanisme" });
  // Chaque enjeu rendu existe, chaque carte dédiée est une carte de cet enjeu.
  const codes = ["", "Zone C", "PPRI-B", "PPRIF-R", "PPRMVT-B", "PPRS-B", "PPRA-R"];
  for (let couche = 0; couche < 100; couche++) for (const code of codes) {
    const { enjeu, carte } = enjeuPrescription({ couche, code });
    const e = ENJEUX.find((x) => x.id === enjeu);
    assert.ok(e, `enjeu ${enjeu}`);
    if (carte) assert.ok(e.cartes.includes(carte), `carte ${carte} dans ${enjeu}`);
  }
});

test("prescription_texte", () => {
  assert.equal(textePrescription({ nom: "Emplacement réservé", code: "V090", details: ["ELARGISSEMENT A 45 METRES"] }), "Emplacement réservé (V090) : « ELARGISSEMENT A 45 METRES »");
  assert.equal(textePrescription({ nom: "Patrimoine bâti remarquable", code: "61", details: [] }), "Patrimoine bâti remarquable (n° 61)");
  assert.equal(textePrescription({ nom: "Dégagement de vue", code: "", details: ["Cyrnos", "Pente de 10%"] }), "Dégagement de vue : « Cyrnos » ; « Pente de 10% »");
  assert.equal(textePrescription({ nom: "Espaces Boisés Classés", code: "", details: [] }), "Espaces Boisés Classés");
  assert.deepEqual(["61", "V090", ""].map(texteRepere), ["n°\u00a061", "V090", ""]);
  // Seul le périmètre de l'opération d'intérêt national ne prescrit rien par lui-même.
  assert.deepEqual([1, 2, 5].map((couche) => estInformation({ couche })), [true, false, false]);
});

test("prescription_cle", () => {
  const p = { couche: 5, nom: "ER", code: "V1", details: ["a", "b"], date: "20191025" };
  assert.equal(clePrescription(p), clePrescription({ ...p, date: null, aire: 3 }), "ni la date ni l'aire ne distinguent");
  assert.notEqual(clePrescription(p), clePrescription({ ...p, code: "V2" }));
  assert.notEqual(clePrescription(p), clePrescription({ ...p, details: ["a"] }));
  assert.notEqual(clePrescription(p), clePrescription({ ...p, couche: 4 }));
});
