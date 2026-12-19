import test from "node:test";
import assert from "node:assert/strict";
import { DEROGATIONS_PLUM, derogationsDesCommunes, texteDerogations } from "../derogations-plum.js";

test("derogations_registre", () => {
  assert.equal(DEROGATIONS_PLUM.length, 15);
  for (const d of DEROGATIONS_PLUM) {
    assert.ok(d.objet && d.nature && d.effet && d.source, d.objet);
    assert.ok(d.communes.length && d.communes.every((c) => /^06\d{3}$/.test(c)), d.objet);
    assert.match(d.date, /^(\d{4}(-\d{2}(-\d{2})?)?|non précisé)$/, d.objet);
  }
});

test("derogations_des_communes", () => {
  assert.deepEqual(derogationsDesCommunes(["06064"]).map((d) => d.date), ["2012-06-27", "2017-11"]);
  assert.equal(derogationsDesCommunes(["06103"]).length, 3);
  assert.deepEqual(derogationsDesCommunes(["06027"]), []);
});

test("derogations_texte", () => {
  const t = texteDerogations(derogationsDesCommunes(["06122"]));
  assert.match(t, /^Étude dérogatoire ou dossier propre à la commune, à vérifier pour le site : « Coteaux du Var » \(étude de discontinuité de l'urbanisation, loi Montagne \(art\. L\.122-7/);
  assert.match(t, /novembre 2017\) : justifie l'urbanisation en discontinuité/);
  assert.match(texteDerogations(derogationsDesCommunes(["06064"])), /^Études dérogatoires ou dossiers propres à la commune, à vérifier pour le site : .* ; /);
  assert.match(texteDerogations(derogationsDesCommunes(["06119"])), /\(étude de discontinuité, loi Montagne .*, non daté\)/);
  assert.match(texteDerogations(derogationsDesCommunes(["06013"])), /17 avril 2018/);
  assert.equal(texteDerogations([]), "");
});
