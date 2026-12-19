import test from "node:test";
import assert from "node:assert/strict";
import { PROCEDURES_PLUM, proceduresDesCommunes, texteProcedures } from "../procedures-plum.js";

test("procedures_registre", () => {
  // Dates des actes (délibérations du conseil métropolitain, arrêtés préfectoraux), dans l'ordre.
  assert.deepEqual(PROCEDURES_PLUM.map((p) => p.date), [...PROCEDURES_PLUM.map((p) => p.date)].sort());
  assert.equal(PROCEDURES_PLUM[0].date, "2019-10-25");
  assert.ok(PROCEDURES_PLUM.every((p) => /^\d{4}-\d{2}-\d{2}$/.test(p.date) && p.objet && p.acte));
  assert.ok(PROCEDURES_PLUM.every((p) => p.communes === null || p.communes.every((c) => /^06\d{3}$/.test(c))));
  assert.equal(PROCEDURES_PLUM.filter((p) => p.communes === null).length, 5, "approbation, MS1, MDC1, MS2, MS3");
});

test("procedures_des_communes", () => {
  // Procédures propres aux communes de l'étude (déclarations de projet, mises en compatibilité), par date.
  assert.deepEqual(proceduresDesCommunes(["06011"]).map((p) => p.objet), ["Villa Eiffel"]);
  assert.deepEqual(proceduresDesCommunes(["06027"]).map((p) => p.objet), ["ligne 4 du tramway"]);
  assert.deepEqual(proceduresDesCommunes(["06088"]).map((p) => p.date),
    ["2022-12-14", "2023-10-26", "2023-11-30", "2026-02-20", "2026-07-27"]);
  assert.deepEqual(proceduresDesCommunes(["06011", "06075"]).map((p) => p.objet), ["collège de Levens", "Villa Eiffel", "centrale photovoltaïque de Levens"]);
  assert.deepEqual(proceduresDesCommunes([]), []);
  assert.deepEqual(proceduresDesCommunes(["06033"]), []);
});

test("procedures_texte", () => {
  assert.equal(texteProcedures(proceduresDesCommunes(["06011"])),
    "Procédure du PLUm propre à la commune, à vérifier pour le site : déclaration de projet « Villa Eiffel », approuvée le 27 mars 2023 (délibération n° 8.1 du conseil métropolitain).");
  assert.match(texteProcedures(proceduresDesCommunes(["06127"])),
    /^Procédure du PLUm propre à la commune, à vérifier pour le site : mise en compatibilité par déclaration d'utilité publique « reconstruction du cimetière de Saint-Martin-Vésubie », approuvée le 4 mars 2026 \(arrêté préfectoral\)\.$/);
  assert.match(texteProcedures(proceduresDesCommunes(["06149"])), /^Procédure du PLUm propre à la commune/);
  assert.match(texteProcedures(proceduresDesCommunes(["06088"])), /^Procédures du PLUm propres à la commune, à vérifier pour le site : déclaration de projet « Pôle Santé », .* ; .*\.$/);
  assert.equal(texteProcedures([]), "");
});
