import test from "node:test";
import assert from "node:assert/strict";
import { CPA_PLUM, SUJETS_CPA, chargerCpa, cpaDesCommunes } from "../cpa-plum.js";
import { planNote } from "../note.js";
import { CALQUES } from "../calques.js";
import { nouvelleEtude } from "../etude.js";
import { syntheseEnjeux } from "../enjeux.js";

// Communes que le cahier dit sans dispositions complémentaires (Roquebillière n'y figure nulle part).
const SANS = ["06009", "06013", "06042", "06055", "06072", "06074", "06080", "06110", "06111", "06119", "06129", "06146", "06151", "06156"];

// Avant chargement, aucune commune ; ensuite les 34 du sommaire, dans l'ordre demandé, sans doublon.
test("cpa_communes", async () => {
  assert.deepEqual(cpaDesCommunes(["06027"]), []);
  await chargerCpa();
  assert.deepEqual(cpaDesCommunes(["06088", "06009", "06027", "06088", "", undefined]).map((c) => [c.code, c.nom]), [["06088", "Nice"], ["06027", "Cagnes-sur-Mer"]]);
  for (const code of [...SANS, "06103"]) assert.deepEqual(cpaDesCommunes([code]), [], code);
  const toutes = cpaDesCommunes(Array.from({ length: 200 }, (_, i) => `06${String(i).padStart(3, "0")}`));
  assert.equal(toutes.length, 34);
  for (const c of toutes) {
    assert.match(c.pages, /^p\. \d+( (à|et) \d+)?$/, c.nom);
    const sujets = Object.keys(c.dispositions);
    assert.ok(sujets.length > 0, c.nom);
    assert.deepEqual(sujets, SUJETS_CPA.filter((s) => sujets.includes(s)), `${c.nom} : sujets dans l'ordre`);
    for (const [s, t] of Object.entries(c.dispositions)) {
      assert.match(t, /\(p\. \d+[^)]*\)$/, `${c.nom} ${s} : page`);
      assert.doesNotMatch(t, /\u2014/, `${c.nom} ${s} : tiret cadratin`);
    }
  }
});

// Note : après le règlement des zones, un tableau par commune de l'étude qui a un cahier, sujet par sujet.
test("cpa_note", async () => {
  await chargerCpa();
  const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, { elements: [] }]));
  resultat.plum = { zones: [{ code: "UEl", libelle: "Zone UE : équipements", url: "https://exemple.fr/UEl.pdf" }], prescriptions: [] };
  const blocs = (communes) => planNote({
    etude: { ...nouvelleEtude({ id: "e", maintenant: "2026-12-24T10:00:00.000Z" }), emprise: [[[0, 0], [0, 20], [20, 20], [20, 0], [0, 0]]], communes },
    reglages: { nom: "", agence: "", adresse: "", telephone: "", courriel: "", logo: "" },
    synthese: syntheseEnjeux(resultat), cadastre: resultat.cadastre, date: new Date(2026, 11, 24), reglement: () => null,
  });
  const regles = (communes) => blocs(communes).filter((b) => b.type === "regles");
  const cagnes = regles([{ code: "06027", nom: "Cagnes-sur-Mer" }, { code: "06009", nom: "Bairols" }]).filter((b) => b.titre.startsWith("Cagnes"));
  assert.equal(cagnes.length, 1);
  assert.match(cagnes[0].titre, /^Cagnes-sur-Mer – compléments de l'article 2\.2 \(p\. \d+ à \d+\)$/);
  assert.ok(cagnes[0].lignes.length >= 5);
  assert.ok(blocs([{ code: "06027", nom: "Cagnes-sur-Mer" }]).some((b) => b.type === "paragraphe" && b.texte.startsWith(`${CPA_PLUM.nom}, ${CPA_PLUM.approbation}.`)));
  assert.ok(!regles([{ code: "06009", nom: "Bairols" }]).some((b) => /compléments de l'article 2\.2/.test(b.titre)));
});
