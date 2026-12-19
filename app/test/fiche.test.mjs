import test from "node:test";
import assert from "node:assert/strict";
import { texteParcelle, creerFiche } from "../fiche.js";
import { CONTRAINTES } from "../patrimoine.js";
import { CONTRAINTES_SERVITUDES } from "../servitudes.js";
import { CONTRAINTES_RISQUES } from "../risques.js";
import { ficheReglement } from "../reglements.js";

// --- DOM factice : juste ce qu'utilise creerFiche ---

function element(nom, doc) {
  return {
    tagName: nom.toUpperCase(),
    ownerDocument: doc,
    enfants: [],
    attributs: {},
    classes: new Set(),
    textContent: "",
    hidden: false,
    ecouteurs: {},
    get className() { return [...this.classes].join(" "); },
    set className(v) { this.classes = new Set(String(v).split(/\s+/).filter(Boolean)); },
    append(...e) { this.enfants.push(...e); },
    replaceChildren(...e) { this.enfants = e; },
    setAttribute(n, v) { this.attributs[n] = String(v); },
    addEventListener(type, f) { (this.ecouteurs[type] ??= []).push(f); },
    click() { for (const f of this.ecouteurs.click ?? []) f({ type: "click", currentTarget: this }); },
  };
}

function documentFactice() {
  const doc = {
    createElement: nom => element(nom, doc),
    createElementNS: (_ns, nom) => element(nom, doc),
  };
  return doc;
}

const conteneurFactice = () => element("div", documentFactice());

function chercher(el, predicat) {
  if (predicat(el)) return el;
  for (const e of el.enfants ?? []) {
    const trouve = chercher(e, predicat);
    if (trouve) return trouve;
  }
  return null;
}

function texteTotal(el) {
  return [el.textContent, ...(el.enfants ?? []).map(texteTotal)].filter(Boolean).join(" ");
}

const PARCELLE = { parcelle: { section: "LA", numero: 51, contenance: 745 } };

// --- texteParcelle ---

test("texte_parcelle", () => {
  assert.deepEqual(texteParcelle({ section: "LA", numero: 51, contenance: 745 }), { reference: "section LA n° 51", contenance: "745 m²" });
  assert.equal(texteParcelle({ section: "LA", numero: 51, contenance: 1234 }).contenance, "1 234 m²");
  assert.equal(texteParcelle({ section: "LA", numero: 51, contenance: null }).contenance, null);
});

test("texte_parcelle_sans_section", () => {
  assert.equal(texteParcelle({ section: "", numero: 51, contenance: null }).reference, "n° 51");
});

// --- creerFiche ---

test("fiche_lecture", () => {
  const c = conteneurFactice();
  c.hidden = true;
  creerFiche(c, { fermer() {} }).lecture();
  assert.equal(c.hidden, false);
  const t = texteTotal(c);
  assert.ok(t.includes("Au point touché"), t);
  assert.ok(t.includes("Lecture…"), t);
  assert.equal(chercher(c, e => e.tagName === "H2").id, "fiche-titre");
});

test("fiche_complete", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({
    plum: { zones: [{ code: "UB", libelle: "Zone urbaine", url: "https://exemple.org/ub.pdf" }], prescriptions: [{ couche: 5, nom: "Emplacement réservé", code: "V090", details: ["Voie nouvelle"], date: null }] },
    cadastre: PARCELLE,
  });
  const t = texteTotal(c);
  for (const s of ["Au point touché", "Zone", "UB", "Zone urbaine", "Prescriptions", "Emplacement réservé (V090) : «\u00a0Voie nouvelle\u00a0»", "Parcelle", "section LA n° 51", "745 m²"]) {
    assert.ok(t.includes(s), `${s} : ${t}`);
  }
  assert.ok(!/null/i.test(t), t);
  const lien = chercher(c, e => e.tagName === "A");
  assert.equal(lien.textContent, "Règlement");
  assert.equal(lien.href, "https://exemple.org/ub.pdf");
  assert.equal(lien.target, "_blank");
  assert.equal(lien.rel, "noopener");
});

// Données du PLUm par parcelle (Métropole) : rubrique après les prescriptions, une parcelle par sous-titre,
// ses données en liste, la mention indicative et le lien vers la fiche du Géoportail de l'urbanisme.
test("fiche_parcelles_du_plum", () => {
  const c = conteneurFactice();
  const gpu = "https://www.geoportail-urbanisme.gouv.fr/map/parcel-info/06_027_000_000_AA_0326/";
  creerFiche(c, { fermer() {} }).afficher({ plum: { zones: [], prescriptions: [], commune: "06027", parcelles: [
    { section: "AA", numero: 326, insee: "06027", commune: "Cagnes-sur-Mer", zonage: "UFc1 : zones pavillonnaires", hauteur: "7", emprise: "10",
      reserve: "", marge: "", ebc: "", preemption: "", pprif: "B1 : (100%)", ppri: "", gpu },
  ] } });
  assert.deepEqual(titresDe(c), ["Zone", "Prescriptions", "Données de la parcelle"]);
  const t = texteTotal(c);
  for (const s of ["Section AA n° 326", "Zonage", "UFc1 : zones pavillonnaires", "Hauteur maximale", "7 m", "Emprise au sol", "10 %",
    "PPR incendies de forêt", "B1 : 100 %", "Indicatif : données du PLUm par parcelle"]) assert.ok(t.includes(s), `${s} : ${t}`);
  const liens = []; (function p(e) { if (e.tagName === "A") liens.push(e); for (const f of e.enfants ?? []) p(f); })(c);
  assert.deepEqual(liens.map((l) => [l.textContent, l.href, l.target, l.rel]), [["Géoportail", gpu, "_blank", "noopener"]]);
  // Sans donnée lue (service injoignable) ou hors parcelle : pas de rubrique.
  for (const parcelles of [null, []]) {
    const d = conteneurFactice();
    creerFiche(d, { fermer() {} }).afficher({ plum: { zones: [], prescriptions: [], commune: null, parcelles } });
    assert.deepEqual(titresDe(d), ["Zone", "Prescriptions"]);
  }
});

test("fiche_sans_lien_sans_url", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ plum: { zones: [{ code: "UB", libelle: "Zone urbaine", url: null }], prescriptions: [] } });
  assert.equal(chercher(c, e => e.tagName === "A"), null);
});

test("fiche_vides", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ plum: { zones: [], prescriptions: [] }, cadastre: { parcelle: null } });
  const t = texteTotal(c);
  for (const s of ["Aucune zone", "Aucune prescription", "Aucune parcelle"]) assert.ok(t.includes(s), t);
});

test("fiche_partielle", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ cadastre: PARCELLE });
  const t = texteTotal(c);
  assert.ok(t.includes("Parcelle"), t);
  assert.ok(!t.includes("Zone"), t);
  assert.ok(!t.includes("Prescriptions"), t);
});

test("fiche_erreur", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ plum: { erreur: true }, cadastre: PARCELLE });
  const t = texteTotal(c);
  assert.ok(t.includes("PLUm injoignable"), t);
  assert.ok(t.includes("section LA n° 51"), t);
  assert.ok(!t.includes("Prescriptions"), t);
  const c2 = conteneurFactice();
  creerFiche(c2, { fermer() {} }).afficher({ cadastre: { erreur: true } });
  assert.ok(texteTotal(c2).includes("Cadastre injoignable"));
});

test("fiche_fermer", () => {
  const c = conteneurFactice();
  let appels = 0;
  const fiche = creerFiche(c, { fermer: () => appels++ });
  fiche.afficher({ cadastre: PARCELLE });
  const b = chercher(c, e => e.tagName === "BUTTON");
  assert.equal(b.attributs["aria-label"], "Fermer la fiche");
  assert.equal(b.attributs.title, "Fermer la fiche");
  b.click();
  assert.equal(appels, 1);
  fiche.vider();
  assert.equal(c.hidden, true);
  assert.equal(c.enfants.length, 0);
});

// --- Cartes lues ---

function lignesClasse(c, classe) {
  const trouvees = [];
  (function parcourir(e) {
    if (e.classes?.has(classe)) trouvees.push(e);
    for (const f of e.enfants ?? []) parcourir(f);
  })(c);
  return trouvees;
}

const el = (type, numero, nom, detail = "") => ({ type, numero, nom, detail });
// Texte d'une ligne d'élément : ses spans mis bout à bout, sans séparateur ajouté.
const plat = (p) => p.enfants.map((s) => s.textContent).join("");
const titresDe = (c) => {
  const titres = [];
  (function parcourir(e) { if (e.tagName === "H3") titres.push(e.textContent); for (const f of e.enfants ?? []) parcourir(f); })(c);
  return titres;
};

test("fiche_monuments", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ monuments: { elements: [
    el("mh-inscrit", "64", "Musée Masséna"), el("abords", "64", "Musée Masséna (inscrit)"), el("abords", "103", "Porte Pairolière (classé)"),
  ] } });
  const lignes = lignesClasse(c, "fiche-element");
  assert.equal(lignes.length, 3);
  assert.equal(chercher(lignes[0], (e) => e.classes?.has("fiche-element-type")).textContent, "Monument historique inscrit");
  assert.equal(plat(lignes[0]), "Monument historique inscrit n°\u00a064, Musée Masséna");
  assert.equal(plat(lignes[1]), "Abords du monument historique n°\u00a064, Musée Masséna (inscrit)");
  assert.deepEqual(lignesClasse(c, "fiche-contrainte").map((e) => e.textContent),
    [CONTRAINTES["mh-inscrit"].contrainte, CONTRAINTES.abords.contrainte]);
  assert.equal(lignesClasse(c, "fiche-mention")[0].textContent, "Indicatif, à confirmer auprès de l'UDAP 06");
  assert.ok(texteTotal(c).includes("Monuments historiques"));
});

test("fiche_contrainte_commune", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ electricite: { elements: [el("ligne-aerienne", "", ""), el("ligne-souterraine", "", "")] } });
  assert.equal(lignesClasse(c, "fiche-element").length, 2);
  assert.deepEqual(lignesClasse(c, "fiche-contrainte").map((e) => e.textContent), [CONTRAINTES_SERVITUDES["ligne-aerienne"].contrainte]);
});

test("fiche_element_sans_numero_ni_nom", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ spr: { elements: [el("spr", "", "")] }, gaz: { elements: [el("zone-gaz", "", "")] } });
  const lignes = lignesClasse(c, "fiche-element");
  assert.equal(plat(lignes[0]), CONTRAINTES_SERVITUDES["zone-gaz"].libelle);
  assert.equal(plat(lignes[1]), CONTRAINTES.spr.libelle);
  assert.ok(!texteTotal(c).includes("n°"));
});

test("fiche_element_nom_sans_numero", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ captages: { elements: [el("captage", "", "Captage des Prairies")] } });
  assert.equal(plat(lignesClasse(c, "fiche-element")[0]), `${CONTRAINTES_SERVITUDES.captage.libelle}, Captage des Prairies`);
});

test("fiche_detail", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ radio: { elements: [
    el("pt2", "", "Antibes décret du 08 octobre 2008", "Zone primaire de protection R=200m, H= 24m"),
  ] } });
  assert.equal(lignesClasse(c, "fiche-detail")[0].textContent, "Zone primaire de protection R=200m, H= 24m");
  assert.equal(lignesClasse(c, "fiche-mention").at(-1).textContent, "Indicatif, à confirmer auprès du gestionnaire de la servitude");
});

test("fiche_couverture", () => {
  const ligne = (c) => lignesClasse(c, "fiche-ligne").map((e) => e.textContent);
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ gaz: { elements: [] } });
  assert.deepEqual(ligne(c), ["Aucune servitude de gaz", "Donnée disponible à Nice seulement.", "Indicatif, à confirmer auprès du gestionnaire de la servitude"]);
  assert.equal(lignesClasse(c, "fiche-mention")[0].textContent, "Donnée disponible à Nice seulement.");
  const m = conteneurFactice();
  creerFiche(m, { fermer() {} }).afficher({ monuments: { elements: [] } });
  assert.ok(!texteTotal(m).includes("Nice seulement"), texteTotal(m));
  const e = conteneurFactice();
  creerFiche(e, { fermer() {} }).afficher({ gaz: { erreur: true } });
  assert.ok(texteTotal(e).includes("Gaz injoignable"));
  assert.ok(!texteTotal(e).includes("Nice seulement"));
});

test("fiche_carte_vide", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ peb: { elements: [] }, sites: { elements: [el("inconnu", "", "x")] } });
  const t = texteTotal(c);
  for (const s of ["Bruit de l'aéroport (PEB)", "Hors des zones du plan d'exposition au bruit",
    "PEB approuvé le 25 octobre 2019 (date de la donnée), à confirmer auprès de la DGAC", "Aucun site classé ou inscrit"]) {
    assert.ok(t.includes(s), `${s} : ${t}`);
  }
});

test("fiche_carte_erreur", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ monuments: { erreur: true }, cadastre: PARCELLE });
  const t = texteTotal(c);
  assert.ok(t.includes("Monuments historiques injoignable"), t);
  assert.ok(t.includes("section LA n° 51"), t);
  assert.ok(!t.includes("Indicatif"), t);
  assert.deepEqual(titresDe(c), ["Parcelle"]);
});

test("fiche_ordre_du_menu", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({
    electricite: { elements: [] }, cadastre: PARCELLE, monuments: { elements: [] }, plum: { zones: [], prescriptions: [] },
  });
  assert.deepEqual(titresDe(c), ["Zone", "Prescriptions", "Parcelle", "Électricité", "Monuments historiques"]);
});

test("fiche_cartes_absentes", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ cadastre: PARCELLE });
  const t = texteTotal(c);
  assert.ok(!t.includes("Indicatif"), t);
  assert.deepEqual(titresDe(c), ["Parcelle"]);
});

// Cartes de risques : libellés et contraintes de app/risques.js, mention de Géorisques.
test("fiche_risques", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ sismicite: { elements: [] }, argiles: { elements: [el("argiles-moyenne", "", "")] } });
  assert.deepEqual(titresDe(c), ["Sismicité", "Argiles (retrait-gonflement)"]);
  assert.deepEqual(lignesClasse(c, "fiche-element").map(plat), ["Exposition moyenne au retrait-gonflement des argiles"]);
  assert.deepEqual(lignesClasse(c, "fiche-contrainte").map((e) => e.textContent), [CONTRAINTES_RISQUES["argiles-moyenne"].contrainte]);
  assert.deepEqual(lignesClasse(c, "fiche-vide").map((e) => e.textContent), ["Zonage sismique non renseigné"]);
  assert.deepEqual(lignesClasse(c, "fiche-mention").map((e) => e.textContent),
    ["Indicatif, d'après Géorisques (BRGM)", "Indicatif, d'après Géorisques (BRGM)"]);
});

test("fiche_lien_element", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ natura2000: { elements: [
    { type: "zsc", numero: "FR9301569", nom: "Vallons obscurs", detail: "", url: "https://inpn.mnhn.fr/site/natura2000/FR9301569" },
    { type: "zps", numero: "FR9312025", nom: "Basse Vallée du Var", detail: "", url: "" },
  ] } });
  const liens = []; (function p(e) { if (e.tagName === "A") liens.push(e); for (const f of e.enfants ?? []) p(f); })(c);
  assert.equal(liens.length, 1);
  assert.equal(liens[0].textContent, "Fiche INPN");
  assert.equal(liens[0].href, "https://inpn.mnhn.fr/site/natura2000/FR9301569");
  assert.equal(liens[0].target, "_blank");
  assert.equal(liens[0].rel, "noopener");
});

// Calque seul (potentiel solaire) : la fiche dit pourquoi rien n'est lu, sous le nom de la carte.
test("fiche_calque_seul", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ solaire: {} });
  const t = texteTotal(c);
  assert.ok(t.includes("Potentiel solaire des toitures"), t);
  assert.ok(t.includes("la Métropole n'en documente ni l'unité ni la méthode, aucune valeur n'est lue"), t);
  assert.ok(!/injoignable|undefined|null/i.test(t), t);
});

// --- « Lire toutes les cartes » et lecture par défaut ---

const interrupteurDe = (c) => chercher(c, (e) => e.attributs?.role === "switch");

test("fiche_tout_lire_interrupteur", () => {
  const c = conteneurFactice();
  const appels = [];
  const fiche = creerFiche(c, { fermer() {}, toutLire: (actif) => appels.push(actif) });
  fiche.lecture();
  const i = interrupteurDe(c);
  assert.equal(texteTotal(i), "Lire toutes les cartes");
  assert.equal(i.attributs["aria-checked"], "false");
  i.click();
  assert.deepEqual(appels, [true]);
  assert.equal(i.attributs["aria-checked"], "true");
  // Le même interrupteur reste en place, à la lecture comme à l'affichage : sa place ne change pas.
  fiche.lecture();
  assert.equal(interrupteurDe(c), i);
  fiche.afficher({ cadastre: PARCELLE });
  assert.equal(interrupteurDe(c), i);
  assert.equal(c.enfants.indexOf(i), 1);
  i.click();
  assert.deepEqual(appels, [true, false]);
  // Fiche fermée : la prochaine s'ouvre sur la règle ordinaire.
  i.click();
  fiche.vider();
  assert.equal(i.attributs["aria-checked"], "false");
});

test("fiche_tout_lire_regroupe_les_cartes_sans_element", () => {
  const c = conteneurFactice();
  const fiche = creerFiche(c, { fermer() {} });
  const lu = {
    plum: { zones: [], prescriptions: [] }, cadastre: PARCELLE,
    monuments: { elements: [] }, gaz: { elements: [] }, sites: { erreur: true },
    argiles: { elements: [el("argiles-moyenne", "", "")] },
  };
  // Règle ordinaire : une rubrique par carte lue, vide ou non.
  fiche.afficher(lu);
  assert.deepEqual(titresDe(c), ["Zone", "Prescriptions", "Parcelle", "Argiles (retrait-gonflement)", "Gaz", "Monuments historiques"]);
  // Toutes les cartes : celles qui n'ont rien sont réunies en une ligne, à la fin.
  interrupteurDe(c).click();
  fiche.afficher(lu);
  assert.deepEqual(titresDe(c), ["Zone", "Prescriptions", "Parcelle", "Argiles (retrait-gonflement)", "Rien de relevé ici"]);
  const t = texteTotal(c);
  assert.ok(t.includes("Gaz (Nice seulement), Monuments historiques"), t);
  assert.ok(t.includes("Sites classés et inscrits injoignable"), t);
  assert.ok(!t.includes("Aucun monument historique"), t);
});

test("fiche_lecture_par_defaut", () => {
  const c = conteneurFactice();
  const fiche = creerFiche(c, { fermer() {} });
  const mention = "Aucune carte allumée : le PLUm et le cadastre sont lus par défaut.";
  fiche.afficher({ plum: { zones: [], prescriptions: [] }, cadastre: PARCELLE }, { defaut: true });
  assert.ok(texteTotal(c).includes(mention), texteTotal(c));
  fiche.afficher({ cadastre: PARCELLE });
  assert.ok(!texteTotal(c).includes(mention));
});

// --- Règlement rédigé de la zone (lot 3 de l'audit du 13 décembre) ---

const regles = (c) => chercher(c, (e) => e.tagName === "BUTTON" && texteTotal(e) === "Principales règles");
const corpsDe = (c, bouton) => chercher(c, (e) => e.id === bouton.attributs["aria-controls"]);
const sujetsDe = (corps) => {
  const t = []; (function p(e) { if (e.tagName === "DT") t.push(texteTotal(e)); for (const f of e.enfants ?? []) p(f); })(corps);
  return t;
};
const ddDe = (corps, sujet) => {
  const dts = []; (function p(e) { if (e.tagName === "DL") dts.push(e); for (const f of e.enfants ?? []) p(f); })(corps);
  const dl = dts[0];
  const i = dl.enfants.findIndex((e) => e.tagName === "DT" && texteTotal(e) === sujet);
  return dl.enfants[i + 1];
};
const ZONE_UBE = { code: "UBe", libelle: "Zone UBe : extension des centres urbains", url: "https://exemple.fr/ube.pdf" };

test("fiche_regles_zone_plum", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ plum: { zones: [ZONE_UBE], prescriptions: [], commune: "06027" } });
  const b = regles(c);
  assert.ok(b, "bouton « Principales règles »");
  assert.equal(b.type, "button");
  assert.equal(b.attributs["aria-expanded"], "false");
  const corps = corpsDe(c, b);
  assert.equal(corps.hidden, true, "replié par défaut");
  assert.ok(chercher(b, (e) => e.attributs?.class === "chevron"), "chevron");
  b.click();
  assert.equal(b.attributs["aria-expanded"], "true");
  assert.equal(corps.hidden, false);
  b.click();
  assert.equal(corps.hidden, true);
  // Sujets dans l'ordre du règlement ; règle de la sous-zone, spécificités de Cagnes-sur-Mer, dispositions générales.
  const sujets = sujetsDe(corps);
  assert.equal(sujets[0], "Destinations interdites");
  assert.ok(sujets.includes("Hauteur") && sujets.includes("Stationnement"), sujets.join(" | "));
  const hauteur = texteTotal(ddDe(corps, "Hauteur"));
  assert.match(hauteur, /À Cagnes-sur-Mer/);
  assert.match(hauteur, /Bâtiments en R\+4/);
  assert.match(texteTotal(ddDe(corps, "Stationnement")), /Toutes zones/);
  // Obligations en liste, puis le document de référence et son lien.
  const items = []; (function p(e) { if (e.tagName === "LI") items.push(texteTotal(e)); for (const f of e.enfants ?? []) p(f); })(corps);
  assert.ok(items.length > 0);
  const t = texteTotal(corps);
  assert.match(t, /Obligations/);
  assert.match(t, /Le règlement fait seul foi/);
  assert.ok(!t.includes("non reprises"), t);
  const lien = chercher(corps, (e) => e.tagName === "A");
  assert.equal(lien.href, "https://www.nicecotedazur.org/services/urbanisme/plum/plu-metropolitain-en-vigueur/");
  assert.equal(lien.target, "_blank");
  assert.equal(lien.rel, "noopener");
  // Le lien « Règlement » de la zone reste sur sa ligne.
  assert.ok(texteTotal(c).includes("Règlement"));
});

test("fiche_regles_zone_plum_commune", () => {
  for (const commune of [null, "06088"]) {
    const c = conteneurFactice();
    creerFiche(c, { fermer() {} }).afficher({ plum: { zones: [ZONE_UBE], prescriptions: [], commune } });
    const corps = corpsDe(c, regles(c));
    const t = texteTotal(corps);
    assert.match(t, /Spécificités locales de la commune non reprises : voir le règlement\./, String(commune));
    assert.ok(!t.includes("À Cagnes-sur-Mer"), String(commune));
  }
});

test("fiche_regles_zone_sans_fiche", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ plum: { zones: [{ code: "UEb", libelle: "Zone UEb", url: null }], prescriptions: [], commune: "06088" } });
  assert.equal(regles(c), null);
});

test("fiche_regles_zone_ppr", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ ppri: { elements: [
    { type: "ppri-bleue", numero: "", nom: "B6", detail: "", ppr: "BVV_IN_2013" },
    { type: "ppri-bleue", numero: "", nom: "B9", detail: "", ppr: "BVV_IN_2013" }, // zone absente de la fiche
  ] } });
  const boutons = []; (function p(e) { if (e.tagName === "BUTTON" && texteTotal(e) === "Principales règles") boutons.push(e); for (const f of e.enfants ?? []) p(f); })(c);
  assert.equal(boutons.length, 1, "seule la zone connue de la fiche a ses règles");
  const corps = corpsDe(c, boutons[0]);
  const t = texteTotal(corps);
  assert.match(t, /^Zone B6 : /, "sens de la zone en tête");
  assert.match(texteTotal(ddDe(corps, "Cote d'implantation")), /Zones B1 à B6/);
  assert.match(t, /PPRi de la basse vallée du Var, approuvé le 18 avril 2011/);
  assert.equal(chercher(corps, (e) => e.tagName === "A").textContent, "Règlement et pièces du PPR");
  // Les règles suivent la ligne de l'élément, avant sa contrainte.
  const rubrique = c.enfants.find((e) => e.classes?.has("fiche-rubrique"));
  const i = rubrique.enfants.findIndex((e) => e.classes?.has("fiche-regles"));
  assert.ok(rubrique.enfants[i - 1].classes.has("fiche-element"), "après la ligne de l'élément");
});

test("fiche_regles_reserve_du_document", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ ppri: { elements: [{ type: "pac-digues-var", numero: "", nom: Object.keys(ficheReglement("NI_IN_2023").zones)[0], detail: "", ppr: "NI_IN_2023" }] } });
  const t = texteTotal(corpsDe(c, regles(c)));
  assert.match(t, /Seul le document de l'État fait foi\. /);
  assert.ok(!t.includes(".."), t);
});
