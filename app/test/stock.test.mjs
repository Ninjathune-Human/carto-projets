import { test } from "node:test";
import assert from "node:assert/strict";
import { cleProjet, nomAffiche, creerStock, supportMemoire } from "../stock.js";

function fiche(id, nom, date) {
  return { id, cle: cleProjet(nom), nom, date, systeme: "L93", facteur: 1, emprise: [0, 0, 1, 1], rapport: {}, scn: new ArrayBuffer(4) };
}

test("cle_projet", () => {
  assert.equal(cleProjet("Dossier/Plan Masse.DWG"), "plan masse");
  assert.equal(cleProjet("A\\B\\x.dwg"), "x");
  assert.equal(nomAffiche("Dossier/Plan Masse.DWG"), "Plan Masse");
});

test("lister_du_plus_recent_au_plus_ancien", async () => {
  const stock = creerStock(supportMemoire());
  await stock.ajouter(fiche("1", "a.dwg", "2026-01-01T00:00:00Z"));
  await stock.ajouter(fiche("2", "b.dwg", "2026-03-01T00:00:00Z"));
  await stock.ajouter(fiche("3", "c.dwg", "2026-02-01T00:00:00Z"));
  assert.deepEqual((await stock.lister()).map((f) => f.id), ["2", "3", "1"]);
});

test("ajouter_meme_cle_remplace", async () => {
  const stock = creerStock(supportMemoire());
  const a = fiche("1", "Plan.dwg", "2026-01-01T00:00:00Z");
  const b = fiche("2", "PLAN.DWG", "2026-02-01T00:00:00Z");
  assert.deepEqual(await stock.ajouter(a), { remplacee: null });
  const { remplacee } = await stock.ajouter(b);
  assert.deepEqual(remplacee, a);
  const liste = await stock.lister();
  assert.equal(liste.length, 1);
  assert.equal(liste[0].id, "2");
});

test("supprimer_puis_restaurer_retrouve_la_place", async () => {
  const stock = creerStock(supportMemoire());
  await stock.ajouter(fiche("1", "a.dwg", "2026-01-01T00:00:00Z"));
  await stock.ajouter(fiche("2", "b.dwg", "2026-03-01T00:00:00Z"));
  await stock.ajouter(fiche("3", "c.dwg", "2026-02-01T00:00:00Z"));
  const avant = await stock.lister();
  const retiree = await stock.supprimer("3");
  assert.equal(retiree.id, "3");
  assert.equal((await stock.lister()).length, 2);
  await stock.restaurer(retiree);
  assert.deepEqual(await stock.lister(), avant);
  assert.equal(await stock.supprimer("absent"), null);

  // remplacement puis restauration de l'ancienne fiche
  const nouvelle = fiche("4", "A.DWG", "2026-04-01T00:00:00Z");
  const { remplacee } = await stock.ajouter(nouvelle);
  assert.equal(remplacee.id, "1");
  await stock.supprimer("4");
  await stock.restaurer(remplacee);
  assert.deepEqual(await stock.lister(), avant);
});

test("support_en_echec", async () => {
  const erreur = new Error("stockage indisponible");
  const stock = creerStock({ tout: () => Promise.reject(erreur), ecrire: async () => {}, effacer: async () => {} });
  await assert.rejects(stock.lister(), (e) => e === erreur);
});

test("ajouter_echec_ecriture_conserve_l_ancienne", async () => {
  const base = supportMemoire();
  const stock = creerStock(base);
  const ancienne = fiche("1", "Plan.dwg", "2026-01-01T00:00:00Z");
  await stock.ajouter(ancienne);
  const quota = new Error("QuotaExceededError");
  const stockEnEchec = creerStock({ ...base, ecrire: () => Promise.reject(quota) });
  await assert.rejects(stockEnEchec.ajouter(fiche("2", "PLAN.dwg", "2026-02-01T00:00:00Z")), (e) => e === quota);
  assert.deepEqual(await stock.lister(), [ancienne]);
});
