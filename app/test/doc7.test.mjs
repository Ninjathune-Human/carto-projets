import test from "node:test";
import assert from "node:assert/strict";
import { DOC7, PMS } from "../doc7-plum.js";
import { repereDoc7, pieceDoc7, piecePatrimoine, completerPrescriptions, SOURCES_DOC7 } from "../prescriptions-doc7.js";
import { lirePrescription, textePrescription } from "../plum.js";

const donnees = { DOC7, PMS };

// Repère du plan ramené à celui des listes : sans zéros de tête, suffixe gardé ; sigle seul : rien.
test("doc7_repere", () => {
  assert.deepEqual(["V060", "V01", "E018", "E024bis", "MS09", "SAP1", "SP2", "PMS", ""].map(repereDoc7),
    ["V60", "V1", "E18", "E24bis", "MS9", "SAP1", "SP2", null, null]);
});

// Pièce de la liste rattachée à la prescription lue par sa sous-couche, sa commune (INSEE_SIREN) et son repère.
test("doc7_piece", () => {
  const er = pieceDoc7({ couche: 5, code: "V260", insee: "06088" }, donnees);
  assert.equal(er.source, SOURCES_DOC7.er);
  assert.match(er.textes[0], /^CREATION D'UNE VOIE NOUVELLE A L'ARIANE - ILOT SAINT-JOSEPH ; voirie ; bénéficiaire : Métropole Nice Côte d’Azur ; 2\u202f604 m²$/);
  assert.match(pieceDoc7({ couche: 4, code: "E018", insee: "06088" }, donnees).textes[0], /FRANGE OUEST GARE SAINT ROCH .* ; équipement public ;/);
  const erms = pieceDoc7({ couche: 6, code: "MS09", insee: "06027" }, donnees);
  assert.equal(erms.source, SOURCES_DOC7.erms);
  assert.match(erms.textes[0], /^50 % MINIMUM .* LOGEMENTS LOCATIFS SOCIAUX ; lieu : ANGLE CHEMIN DE LA MINOTERIE ET L'AVENUE GERMAINE ; bénéficiaire : Métropole Nice Côte d’Azur ; 6\u202f468 m²$/);
  assert.match(pieceDoc7({ couche: 55, code: "SAP2", insee: "06114" }, donnees).textes[0], /^Secteur Place Musso Nord ; bénéficiaire : .* ; 3\u202f526 m²$/);
  assert.match(pieceDoc7({ couche: 51, code: "SP1", insee: "06127" }, donnees).textes[0], /franchissement du Boréon/);
  const pms = pieceDoc7({ couche: 53, code: "", insee: "06027" }, donnees);
  assert.equal(pms.source, SOURCES_DOC7.pms);
  assert.equal(pms.textes.length, 2, "Cagnes-sur-Mer : ZAC de La Villette et reste de la commune");
  assert.match(pms.textes[1], /au moins 400 m² .* 30% minimum/);
  for (const p of [{ couche: 5, code: "V9999", insee: "06088" }, { couche: 74, code: "", insee: "06088" },
    { couche: 5, code: "V260" }, { couche: 53, code: "", insee: "06072" }]) assert.equal(pieceDoc7(p, donnees), null, JSON.stringify(p));
});

// Données générées : chaque entrée a sa pièce, son objet, son bénéficiaire et une surface positive.
test("doc7_donnees", () => {
  let n = 0;
  for (const [insee, reperes] of Object.entries(DOC7)) {
    assert.match(insee, /^06\d{3}$/);
    for (const [repere, [piece, objet, , beneficiaire, surface]] of Object.entries(reperes)) {
      assert.equal(repereDoc7(repere), repere, repere);
      assert.ok(piece in SOURCES_DOC7 && piece !== "pms", repere);
      assert.ok(objet && beneficiaire && surface > 0, `${insee} ${repere}`);
      n++;
    }
  }
  assert.equal(n, 1155 + 140 + 13 + 8);
  assert.equal(Object.values(PMS).flat().length, 25);
});

// Lecture : la commune de l'objet est gardée quand le service la donne ; le texte de la prescription prend
// celui de la liste à la place des valeurs coupées du service, avec la pièce citée.
test("doc7_prescription_et_texte", async () => {
  const brut = { LIBELLE: "Emplacement réservé voirie et équipement public", TXT: "V260", INSEE_SIREN: "06088", DATVALID: "20260727",
    LIB_VAL1: "CREATION D'UNE VOIE NOUVELLE A L'ARIANE - ILOT SAINT-JOSEPH" };
  const p = lirePrescription(5, "x", brut);
  assert.equal(p.insee, "06088");
  assert.equal("insee" in lirePrescription(5, "x", { ...brut, INSEE_SIREN: "Null" }), false);
  const [complete] = await completerPrescriptions([p]);
  assert.equal(complete.piece.source, SOURCES_DOC7.er);
  assert.equal(textePrescription(complete),
    "Emplacement réservé voirie et équipement public (V260) : CREATION D'UNE VOIE NOUVELLE A L'ARIANE - ILOT SAINT-JOSEPH ; voirie ; "
    + "bénéficiaire : Métropole Nice Côte d’Azur ; 2\u202f604 m² (liste des emplacements réservés du PLUm)");
  const [sans] = await completerPrescriptions([lirePrescription(74, "Espaces Boisés Classés", { LIBELLE: "Espaces Boisés Classés", TXT: "EBC" })]);
  assert.equal("piece" in sans, false);
});

// Patrimoine bâti remarquable (sous-couche 20) : fiche de l'annexe patrimoniale retrouvée par la commune et
// le numéro du plan, avec ses éléments remarquables, la règle de l'article 17.2 et la page citée.
test("patrimoine_piece", async () => {
  const { PATRIMOINE } = await import("../patrimoine-plum.js");
  const p = piecePatrimoine({ couche: 20, code: "51", insee: "06159" }, { PATRIMOINE });
  assert.equal(p.source, "annexe patrimoniale du PLUm, tome 3, fiche n°\u00a051, p.\u00a0105");
  assert.equal(p.textes[0], "Villa La Pinède, AV 156, 25, Boulevard de la Corne d’Or ; éléments remarquables : façades principales, accomp. ext.");
  assert.match(p.textes[1], /^Démolition interdite .* \(dispositions générales, art\. 17\.2\)$/);
  assert.equal(piecePatrimoine({ couche: 20, code: "7", insee: "06073" }, { PATRIMOINE }).textes[0], "Moulin communal, B 730, Rue de la Liberté");
  for (const q of [{ couche: 20, code: "1", insee: "06088" }, { couche: 20, code: "999", insee: "06159" }, { couche: 21, code: "51", insee: "06159" }])
    assert.equal(piecePatrimoine(q, { PATRIMOINE }), null, JSON.stringify(q));
  const [complete] = await completerPrescriptions([{ couche: 20, nom: "Patrimoine bâti remarquable", code: "51", details: ["Bâti remarquable"], insee: "06159" }]);
  assert.match(textePrescription(complete), /^Patrimoine bâti remarquable \(n°\u00a051\) : Villa La Pinède, .* \(annexe patrimoniale du PLUm, tome 3, fiche n°\u00a051, p\.\u00a0105\)$/);
  let n = 0;
  for (const fiches of Object.values(PATRIMOINE)) for (const [titre, , , tome, page] of Object.values(fiches)) { assert.ok(titre && [2, 3].includes(tome) && page > 0); n++; }
  assert.equal(n, 685);
});
