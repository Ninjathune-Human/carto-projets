import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CONTRAINTES, classerPatrimoine, COUCHES_SERVITUDES_LUES, COUCHES_SPR_LUES,
  texte, rangerElements, classerMonuments, classerSites, classerSpr,
} from "../patrimoine.js";

const serv = (layerId, attributes) => ({ layerId, layerName: "x", attributes });
const spr = (attributes) => ({ layerId: 0, layerName: "AVAP_SPR", attributes });

const el = (type, numero, nom, detail = "") => ({ type, numero, nom, detail });

test("couches_lues", () => {
  assert.deepEqual(COUCHES_SERVITUDES_LUES, [0, 21, 22]);
  assert.deepEqual(COUCHES_SPR_LUES, [0]);
});

test("classer_monuments", () => {
  const r = classerPatrimoine([
    serv(0, { LIBELLE_: "La Cathédrale de Nice ", TYPE_: "C" }),
    serv(0, { LIBELLE_: "Villa X", TYPE_: "I" }),
    serv(0, { LIBELLE_: "Fort Y", TYPE_: "Null" }),
  ], []);
  assert.deepEqual(r, [
    { type: "mh-classe", nom: "La Cathédrale de Nice" },
    { type: "mh-inscrit", nom: "Villa X" },
    { type: "mh", nom: "Fort Y" },
  ]);
});

test("classer_abords", () => {
  assert.deepEqual(classerPatrimoine([serv(21, { LIBELLE: "Musée Masséna", TYPE_: "I" })], []),
    [{ type: "abords", nom: "Musée Masséna (inscrit)" }]);
  assert.deepEqual(classerPatrimoine([serv(21, { LIBELLE: "Musée Masséna", TYPE_: "C" })], []),
    [{ type: "abords", nom: "Musée Masséna (classé)" }]);
  assert.deepEqual(classerPatrimoine([serv(21, { LIBELLE: "Musée Masséna", TYPE_: " " })], []),
    [{ type: "abords", nom: "Musée Masséna" }]);
});

test("classer_sites", () => {
  const r = classerPatrimoine([
    serv(22, { TYPE_: "C", LIBELLE: "Colline du Château", NOM: "autre" }),
    serv(22, { TYPE_: "I", LIBELLE: "Null", NOM: "Mont Boron" }),
    serv(22, { TYPE_: "Z", LIBELLE: "Null", NOM: "Vallon" }),
  ], []);
  assert.deepEqual(r, [
    { type: "site-classe", nom: "Colline du Château" },
    { type: "site-inscrit", nom: "Mont Boron" },
    { type: "site", nom: "Vallon" },
  ]);
});

test("classer_spr", () => {
  const SPR = spr({ AVAP: "Null", TYPE: "SPR", LIBELLE: "Null", NOM: "Null" });
  const SECTEUR = spr({ AVAP: "AVAP", TYPE: " ", LIBELLE: "S1", NOM: "PROMENADE ANGLAIS" });
  assert.deepEqual(classerPatrimoine([], [SPR, SECTEUR]),
    [{ type: "secteur-avap", nom: "secteur S1 PROMENADE ANGLAIS" }]);
  assert.deepEqual(classerPatrimoine([], [SPR]), [{ type: "spr", nom: "" }]);
  // une ligne AVAP / SPR de TYPE inconnu ne disparaît pas : classée « spr »
  const INCONNU = spr({ AVAP: "Null", TYPE: "ZZZ", LIBELLE: "Null", NOM: "Null" });
  assert.deepEqual(classerPatrimoine([], [INCONNU]), [{ type: "spr", nom: "" }]);
  assert.deepEqual(classerPatrimoine([], [INCONNU, SECTEUR]),
    [{ type: "secteur-avap", nom: "secteur S1 PROMENADE ANGLAIS" }]);
  assert.deepEqual(classerPatrimoine([], [
    spr({ TYPE: "PSMV", NOM: "Plan de Sauvegarde et de Mise en Valeur du Vieux Nice (hors PLU)" }),
    spr({ TYPE: "PSS", NOM: "Périmètre de secteur sauvegardé - Quartier du port de Nice" }),
  ]), [
    { type: "psmv", nom: "Plan de Sauvegarde et de Mise en Valeur du Vieux Nice (hors PLU)" },
    { type: "pss", nom: "Périmètre de secteur sauvegardé - Quartier du port de Nice" },
  ]);
});

test("classer_ordre_doublons", () => {
  const r = classerPatrimoine([
    serv(22, { TYPE_: "C", LIBELLE: "Site A" }),
    serv(21, { LIBELLE: "Abords B", TYPE_: "" }),
    serv(0, { LIBELLE_: "M2", TYPE_: "I" }),
    serv(0, { LIBELLE_: "M1", TYPE_: "C" }),
    serv(0, { LIBELLE_: "M1", TYPE_: "C" }),
    serv(0, { LIBELLE_: "M0", TYPE_: "C" }),
    serv(99, { LIBELLE: "inconnue" }),
    serv(21, { LIBELLE: "Abords B", TYPE_: "" }),
  ], [
    spr({ TYPE: "PSS", NOM: "P" }),
    spr({ TYPE: "PSMV", NOM: "V" }),
    spr({ TYPE: " ", AVAP: "AVAP", LIBELLE: "S2", NOM: "N" }),
  ]);
  assert.deepEqual(r.map((p) => `${p.type}:${p.nom}`), [
    "mh-classe:M1", "mh-classe:M0", "mh-inscrit:M2", "abords:Abords B", "site-classe:Site A",
    "psmv:V", "pss:P", "secteur-avap:secteur S2 N",
  ]);
});

test("classer_sans_attributs", () => {
  assert.deepEqual(classerPatrimoine([{ layerId: 0 }, null], [{ layerId: 0 }]), [{ type: "mh", nom: "" }, { type: "spr", nom: "" }]);
  assert.deepEqual(classerPatrimoine(undefined, undefined), []);
});

test("contraintes_textes", () => {
  assert.deepEqual(Object.keys(CONTRAINTES), ["mh-classe", "mh-inscrit", "mh", "abords", "site-classe",
    "site-inscrit", "site", "psmv", "pss", "secteur-avap", "spr"]);
  assert.deepEqual(CONTRAINTES["mh-classe"], { libelle: "Monument historique classé", contrainte: "Travaux soumis à autorisation du préfet de région." });
  assert.equal(CONTRAINTES["mh-inscrit"].contrainte, "Toute modification déclarée au préfet de région quatre mois avant.");
  assert.equal(CONTRAINTES.mh.libelle, "Monument historique");
  assert.equal(CONTRAINTES.mh.contrainte, "Travaux soumis à autorisation ou déclaration auprès du préfet de région.");
  assert.equal(CONTRAINTES.abords.libelle, "Abords du monument historique");
  assert.equal(CONTRAINTES.abords.contrainte, "Accord de l'ABF en cas de covisibilité (rayon de 500 m).");
  assert.equal(CONTRAINTES["site-classe"].libelle, "Site classé");
  assert.equal(CONTRAINTES["site-classe"].contrainte, "Autorisation spéciale, jamais tacite.");
  assert.equal(CONTRAINTES["site-inscrit"].libelle, "Site inscrit");
  assert.equal(CONTRAINTES["site-inscrit"].contrainte, "Déclaration quatre mois avant les travaux, avis simple de l'ABF (accord pour une démolition).");
  assert.equal(CONTRAINTES.site.libelle, "Site protégé");
  assert.equal(CONTRAINTES.site.contrainte, "Travaux soumis à déclaration ou autorisation, avis de l'ABF.");
  assert.equal(CONTRAINTES.psmv.libelle, "Secteur sauvegardé");
  assert.equal(CONTRAINTES.psmv.contrainte, "Accord de l'ABF dans la plupart des cas, règlement du PSMV à respecter.");
  assert.equal(CONTRAINTES.pss.libelle, "Secteur sauvegardé");
  assert.equal(CONTRAINTES.pss.contrainte, "Accord de l'ABF dans la plupart des cas, règlement à respecter.");
  assert.equal(CONTRAINTES["secteur-avap"].libelle, "Site patrimonial remarquable");
  assert.equal(CONTRAINTES["secteur-avap"].contrainte, "Accord de l'ABF dans la plupart des cas, règlement de l'AVAP à respecter.");
  assert.equal(CONTRAINTES.spr.libelle, "Site patrimonial remarquable");
  assert.equal(CONTRAINTES.spr.contrainte, "Accord de l'ABF dans la plupart des cas, règlement à respecter.");
});

test("texte_espaces", () => {
  assert.equal(texte("  PT2  Arrête du 18 Mars 1994 "), "PT2 Arrête du 18 Mars 1994");
  assert.equal(texte("Null"), "");
  assert.equal(texte(" Null "), "");
  assert.equal(texte(64), "");
  assert.equal(texte(undefined), "");
});

test("ranger_elements", () => {
  const r = rangerElements([el("b", "", "x"), null, el("a", "1", "y"), el("b", "", "x"), el("a", "2", "y")], ["a", "b"]);
  assert.deepEqual(r, [el("a", "1", "y"), el("a", "2", "y"), el("b", "", "x")]);
});

test("classer_monuments_numeros", () => {
  const r = classerMonuments([
    serv(21, { IDENT: "64", LIBELLE: "Musée Masséna", TYPE_: "I" }),
    serv(0, { IDENT: "64", LIBELLE_: "Musée Masséna", TYPE_: "I" }),
    serv(0, { IDENT: "3", LIBELLE_: "La Cathédrale de Nice", TYPE_: "C" }),
    serv(0, { IDENT: "Null", LIBELLE_: "Fort Y", TYPE_: "Null" }),
    serv(21, { IDENT: "103", LIBELLE: "Porte Pairolière", TYPE_: "C" }),
    serv(21, { IDENT: "7", LIBELLE: "Sans statut", TYPE_: " " }),
    serv(22, { IDENT: "1", TYPE_: "C", LIBELLE: "Colline du Château" }),
  ]);
  assert.deepEqual(r, [
    el("mh-classe", "3", "La Cathédrale de Nice"),
    el("mh-inscrit", "64", "Musée Masséna"),
    el("mh", "", "Fort Y"),
    el("abords", "64", "Musée Masséna (inscrit)"),
    el("abords", "103", "Porte Pairolière (classé)"),
    el("abords", "7", "Sans statut"),
  ]);
});

test("classer_sites_numeros", () => {
  const r = classerSites([
    serv(22, { IDENT: "3", TYPE_: "I", LIBELLE: "Ensemble formé par la Place Garibaldi", NOM: "AC2" }),
    serv(22, { IDENT: "1", TYPE_: "C", LIBELLE: "La Colline du Château", NOM: "AC2" }),
    serv(22, { IDENT: "Null", TYPE_: "Z", LIBELLE: "Null", NOM: "Vallon" }),
    serv(0, { IDENT: "64", LIBELLE_: "Musée Masséna", TYPE_: "I" }),
  ]);
  assert.deepEqual(r, [
    el("site-classe", "1", "La Colline du Château"),
    el("site-inscrit", "3", "Ensemble formé par la Place Garibaldi"),
    el("site", "", "Vallon"),
  ]);
});

test("classer_spr_elements", () => {
  const SPR = spr({ AVAP: "Null", TYPE: "SPR", LIBELLE: "Null", NOM: "Null" });
  const SECTEUR = spr({ AVAP: "AVAP", TYPE: " ", LIBELLE: "S1", NOM: "PROMENADE ANGLAIS" });
  const INCONNU = spr({ AVAP: "Null", TYPE: "ZZZ", LIBELLE: "Null", NOM: "Null" });
  assert.deepEqual(classerSpr([SPR, SECTEUR]), [el("secteur-avap", "", "secteur S1 PROMENADE ANGLAIS")]);
  assert.deepEqual(classerSpr([SPR]), [el("spr", "", "")]);
  assert.deepEqual(classerSpr([INCONNU]), [el("spr", "", "")]);
  assert.deepEqual(classerSpr([spr({ TYPE: "PSS", NOM: "P" }), spr({ TYPE: "PSMV", NOM: "V" })]),
    [el("psmv", "", "V"), el("pss", "", "P")]);
});

test("classer_elements_sans_attributs", () => {
  assert.deepEqual(classerMonuments([{ layerId: 0 }, null]), [el("mh", "", "")]);
  assert.deepEqual(classerSites(undefined), []);
  assert.deepEqual(classerSpr([{ layerId: 0 }]), [el("spr", "", "")]);
});
