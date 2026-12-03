import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CONTRAINTES,
  texte, rangerElements, classerMonuments, classerSites, classerSpr,
  classerMonumentsGpu, classerSitesGpu,
} from "../patrimoine.js";

const serv = (layerId, attributes) => ({ layerId, layerName: "x", attributes });
const spr = (attributes) => ({ layerId: 0, layerName: "AVAP_SPR", attributes });

const el = (type, numero, nom, detail = "") => ({ type, numero, nom, detail });

test("contraintes_textes", () => {
  assert.deepEqual(Object.keys(CONTRAINTES), ["mh-classe", "mh-inscrit", "mh", "abords", "abords-pda", "site-classe",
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

test("ranger_elements_detail", () => {
  const r = rangerElements([el("a", "1", "y", "d1"), el("a", "1", "y", "d2"), el("a", "1", "y", "d1")], ["a"]);
  assert.deepEqual(r, [el("a", "1", "y", "d1"), el("a", "1", "y", "d2")]);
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

test("classer_monuments_gpu", () => {
  const g = (attributes) => ({ layerId: "generateur_sup_s", attributes });
  const a = (attributes) => ({ layerId: "assiette_sup_s", attributes });
  assert.deepEqual(classerMonumentsGpu([
    a({ typeass: "Périmètre des abords", nomsuplitt: "Musée Masséna" }),
    g({ type: "Classé", nomsuplitt: "Cathédrale Sainte-Réparate" }),
    g({ type: "Inscrit", nomsuplitt: " Villa  Arson " }),
    g({ type: "sans objet", nomsuplitt: "" }),
    a({ typeass: "Monument historique", nomsuplitt: "Musée Masséna" }),
    a({ typeass: "Périmètre délimité des abords", nomsuplitt: "Château" }),
  ]), [el("mh-classe", "", "Cathédrale Sainte-Réparate"), el("mh-inscrit", "", "Villa Arson"), el("mh", "", ""),
    el("abords", "", "Musée Masséna"), el("abords-pda", "", "Château")]);
  assert.deepEqual(classerMonumentsGpu([null, { layerId: "generateur_sup_s" }]), [el("mh", "", "")]);
});

test("classer_sites_gpu", () => {
  const g = (attributes) => ({ layerId: "generateur_sup_s", attributes });
  const a = (attributes) => ({ layerId: "assiette_sup_s", attributes });
  assert.deepEqual(classerSitesGpu([
    g({ type: "Inscrit", nomsuplitt: "Site Inscrit - Village de Sainte Agnès et abords" }),
    g({ type: "Classé", nomsuplitt: "Site Classé - Cap Ferrat" }),
    g({ type: "", nomsuplitt: "Baie de Villefranche" }),
    a({ typeass: "Enceinte du site", nomsuplitt: "x" }),
  ]), [el("site-classe", "", "Cap Ferrat"), el("site-inscrit", "", "Village de Sainte Agnès et abords"), el("site", "", "Baie de Villefranche")]);
  assert.deepEqual(classerSitesGpu(undefined), []);
});

test("contraintes_abords_pda", () => {
  assert.equal(CONTRAINTES["abords-pda"].libelle, "Abords du monument historique (périmètre délimité)");
  assert.equal(CONTRAINTES["abords-pda"].contrainte, "Accord de l'ABF pour les travaux, sans condition de covisibilité.");
  assert.deepEqual(Object.keys(CONTRAINTES).slice(3, 5), ["abords", "abords-pda"]);
});
