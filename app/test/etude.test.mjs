import test from "node:test";
import assert from "node:assert/strict";
import {
  nouvelleEtude, surfaceAnneaux, seRecoupe, basculerParcelle, codesCommunes, contenanceTotale,
  versFichier, depuisFichier, nomFichierEtude,
} from "../etude.js";

test("etude_modele", () => {
  const e = nouvelleEtude({ id: "e1", maintenant: "2026-12-06T10:00:00.000Z" });
  assert.deepEqual([e.nom, e.mode, e.emprise, e.parcelles, e.dossier, e.creee, e.modifiee], ["Nouvelle étude", "dessin", [], [], null, "2026-12-06T10:00:00.000Z", "2026-12-06T10:00:00.000Z"]);
  const p1 = { ident: "060088KX0135", section: "KX", numero: 135, commune: "06088", contenance: 366, anneaux: [] };
  const p2 = { ident: "060149AB0012", section: "AB", numero: 12, commune: "06149", contenance: 1000, anneaux: [] };
  let ps = basculerParcelle([], p1); ps = basculerParcelle(ps, p2);
  assert.deepEqual(ps.map(p => p.ident), ["060088KX0135", "060149AB0012"]);
  assert.deepEqual(codesCommunes(ps), ["06088", "06149"]);
  assert.equal(contenanceTotale(ps), 1366);
  assert.deepEqual(basculerParcelle(ps, { ...p1 }).map(p => p.ident), ["060149AB0012"]);
});

test("etude_geometrie", () => {
  const carre = [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]];
  const trou = [[2, 2], [8, 2], [8, 8], [2, 8], [2, 2]];
  assert.equal(surfaceAnneaux([carre]), 100);
  assert.equal(surfaceAnneaux([carre, trou]), 64);
  assert.equal(seRecoupe([[0, 0], [10, 0], [10, 10], [0, 10]]), false);
  assert.equal(seRecoupe([[0, 0], [10, 10], [10, 0], [0, 10]]), true, "nœud papillon");
  assert.equal(seRecoupe([[0, 0], [10, 0], [5, 5]]), false);
});

test("etude_fichier", () => {
  const e = { ...nouvelleEtude({ id: "e1", maintenant: "2026-12-06T10:00:00.000Z" }), nom: "Villa : Martin/2", emprise: [[[0, 0], [0, 1], [1, 1], [0, 0]]] };
  const r = { nom: "A. Dupont", agence: "", adresse: "", telephone: "", courriel: "", logo: "" };
  const lu = depuisFichier(versFichier(e, r));
  assert.deepEqual(lu, { etude: e, reglages: r });
  assert.equal(nomFichierEtude(e), "Villa - Martin-2.etude.json");
  assert.equal(nomFichierEtude({ nom: "  " }), "etude.etude.json");
  assert.throws(() => depuisFichier("{"), /illisible/);
  assert.throws(() => depuisFichier(JSON.stringify({ type: "autre", format: 1 })), /pas une étude/);
  assert.throws(() => depuisFichier(JSON.stringify({ type: "carto-projets/etude", format: 2, etude: e })), /plus récente/);
  assert.throws(() => depuisFichier(JSON.stringify({ type: "carto-projets/etude", format: 1, etude: { ...e, emprise: [[["a", 1]]] } })), /illisible/);
});
