import test from "node:test";
import assert from "node:assert/strict";
import { OAP_PLUM, SUJETS_OAP, COUCHE_OAP, chargerOap, cleOap, oapDesPrescriptions, orientationsCommunes } from "../oap-plum.js";
import { planNote } from "../note.js";
import { CALQUES } from "../calques.js";
import { nouvelleEtude } from "../etude.js";
import { syntheseEnjeux } from "../enjeux.js";

const perimetre = (libelle) => ({ couche: COUCHE_OAP, nom: "Périmètre des OAP", details: [libelle] });

// Avant chargement, rien ; ensuite les 35 périmètres du service (33 OAP, dont Le Broc pour trois libellés).
test("oap_donnees", async () => {
  assert.deepEqual(oapDesPrescriptions([perimetre("Les Plans (Carros)")]), []);
  await chargerOap();
  assert.equal(cleOap("La Pinée (Le Broc)"), "Les Castellas (Le Broc)");
  assert.equal(cleOap("Les Plans (Carros)"), "Les Plans (Carros)");
  const lues = oapDesPrescriptions([
    perimetre("La Pinée (Le Broc)"), perimetre("Plan de l'Estéron (Le Broc)"), perimetre("Les Castellas (Le Broc)"),
    perimetre("Inconnue"), { couche: 20, details: ["Les Plans (Carros)"] }, perimetre("Les Plans (Carros)"),
  ]);
  assert.deepEqual(lues.map((o) => o.cle), ["Les Castellas (Le Broc)", "Les Plans (Carros)"]);
  const modules = await Promise.all([1, 2, 3, 4, 5].map((n) => import(`../oap-plum-${n}.js`)));
  const toutes = oapDesPrescriptions(modules.flatMap((m) => Object.keys(m.OAP)).map(perimetre));
  assert.equal(toutes.length, 33);
  for (const o of toutes) {
    assert.match(o.commune, /^06\d{3}$/, o.cle);
    assert.match(o.pages, /^p\. \d+ à \d+$/, o.cle);
    const sujets = Object.keys(o.orientations);
    assert.ok(sujets.length > 0, o.cle);
    assert.deepEqual(sujets, SUJETS_OAP.filter((s) => sujets.includes(s)), `${o.cle} : sujets dans l'ordre`);
    for (const [s, t] of Object.entries(o.orientations)) {
      assert.match(t, /\(p\. \d+[^)]*\)$/, `${o.cle} ${s} : page`);
      assert.doesNotMatch(t, /\u2014/, `${o.cle} ${s} : tiret cadratin`);
    }
  }
  const { generales, thematiques } = orientationsCommunes();
  assert.ok(Object.keys(generales).length > 0);
  assert.deepEqual(thematiques.map((t) => t.nom), ["OAP Climat Air Énergie Eau", "OAP Mobilité générale", "OAP Commerce"]);
  for (const t of [...Object.values(generales), ...thematiques.flatMap((x) => Object.values(x.orientations))]) {
    assert.match(t, /\(p\. \d+[^)]*\)$/);
    assert.doesNotMatch(t, /\u2014/);
  }
});

// Note : un tableau par OAP touchée, puis les orientations communes et les OAP thématiques ; compatibilité en obligation.
test("oap_note", async () => {
  await chargerOap();
  const blocs = (prescriptions) => {
    const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, { elements: [] }]));
    resultat.plum = { zones: [{ code: "UEl", libelle: "Zone UE : équipements", url: "https://exemple.fr/UEl.pdf" }], prescriptions };
    return planNote({
      etude: { ...nouvelleEtude({ id: "e", maintenant: "2026-12-25T10:00:00.000Z" }), emprise: [[[0, 0], [0, 20], [20, 20], [20, 0], [0, 0]]], communes: [{ code: "06033", nom: "Carros" }] },
      reglages: { nom: "", agence: "", adresse: "", telephone: "", courriel: "", logo: "" },
      synthese: syntheseEnjeux(resultat), cadastre: resultat.cadastre, date: new Date(2026, 11, 25), reglement: () => null,
    });
  };
  const avec = blocs([perimetre("Les Plans (Carros)")]);
  const titres = avec.filter((b) => b.type === "regles").map((b) => b.titre);
  const i = titres.findIndex((t) => /^OAP .*\(p\. 86 à 103\)$/.test(t));
  assert.ok(i >= 0, titres.join(" / "));
  assert.equal(titres[i + 1], "Toutes les OAP sectorielles – orientations communes");
  assert.match(titres[i + 2], /^OAP Climat Air Énergie Eau \(p\. \d+ à \d+\)$/);
  assert.ok(avec.some((b) => b.type === "paragraphe" && b.texte.startsWith(`${OAP_PLUM.nom}, ${OAP_PLUM.approbation}.`)));
  assert.match(JSON.stringify(avec), /Le projet devra être compatible avec l'OAP [^"]+ et avec les orientations communes aux OAP sectorielles/);
  assert.ok(!blocs([]).some((b) => b.type === "regles" && /orientations communes/.test(b.titre)));
});
