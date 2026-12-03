import test from "node:test";
import assert from "node:assert/strict";
import { texteParcelle, creerFiche } from "../fiche.js";
import { CONTRAINTES } from "../patrimoine.js";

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
});

test("fiche_complete", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({
    plum: { zones: [{ code: "UB", libelle: "Zone urbaine", url: "https://exemple.org/ub.pdf" }], prescriptions: ["Emplacement réservé"] },
    cadastre: PARCELLE,
  });
  const t = texteTotal(c);
  for (const s of ["Au point touché", "Zone", "UB", "Zone urbaine", "Prescriptions", "Emplacement réservé", "Parcelle", "section LA n° 51", "745 m²"]) {
    assert.ok(t.includes(s), `${s} : ${t}`);
  }
  assert.ok(!/null/i.test(t), t);
  const lien = chercher(c, e => e.tagName === "A");
  assert.equal(lien.textContent, "Règlement");
  assert.equal(lien.href, "https://exemple.org/ub.pdf");
  assert.equal(lien.target, "_blank");
  assert.equal(lien.rel, "noopener");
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

// --- Patrimoine ---

const PROTECTIONS = { protections: [{ type: "mh-classe", nom: "Chapelle Saint-Pierre" }, { type: "spr", nom: "" }] };

function lignesClasse(c, classe) {
  const trouvees = [];
  (function parcourir(e) {
    if (e.classes?.has(classe)) trouvees.push(e);
    for (const f of e.enfants ?? []) parcourir(f);
  })(c);
  return trouvees;
}

test("fiche_patrimoine", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ patrimoine: PROTECTIONS });
  const t = texteTotal(c);
  for (const s of ["Patrimoine", "Chapelle Saint-Pierre", "Indicatif, à confirmer auprès de l'UDAP 06"]) assert.ok(t.includes(s), t);
  const lignes = lignesClasse(c, "fiche-protection");
  assert.equal(lignes.length, 2);
  assert.equal(chercher(lignes[0], e => e.classes?.has("fiche-protection-type")).textContent, CONTRAINTES["mh-classe"].libelle);
  assert.equal(texteTotal(lignes[0]).replace(/\s+/g, " "), `${CONTRAINTES["mh-classe"].libelle} Chapelle Saint-Pierre`);
  assert.equal(texteTotal(lignes[1]), CONTRAINTES.spr.libelle);
  const contraintes = lignesClasse(c, "fiche-contrainte");
  assert.deepEqual(contraintes.map(e => e.textContent), [CONTRAINTES["mh-classe"].contrainte, CONTRAINTES.spr.contrainte]);
  assert.equal(lignesClasse(c, "fiche-mention")[0].textContent, "Indicatif, à confirmer auprès de l'UDAP 06");
});

test("fiche_patrimoine_vide", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ patrimoine: { protections: [] } });
  const t = texteTotal(c);
  assert.ok(t.includes("Patrimoine"), t);
  assert.ok(t.includes("Aucune protection patrimoniale"), t);
  assert.ok(t.includes("Indicatif, à confirmer auprès de l'UDAP 06"), t);
});

test("fiche_patrimoine_erreur", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ patrimoine: { erreur: true } });
  const t = texteTotal(c);
  assert.ok(t.includes("Patrimoine injoignable"), t);
  assert.equal(chercher(c, e => e.tagName === "H3"), null);
  assert.ok(!t.includes("Indicatif"), t);
});

test("fiche_patrimoine_absent", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ cadastre: PARCELLE });
  const t = texteTotal(c);
  assert.ok(!t.includes("Patrimoine"), t);
  assert.ok(!t.includes("Indicatif"), t);
});

test("fiche_patrimoine_ordre", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({
    plum: { zones: [], prescriptions: [] }, cadastre: PARCELLE, patrimoine: PROTECTIONS,
  });
  const titres = [];
  (function parcourir(e) {
    if (e.tagName === "H3") titres.push(e.textContent);
    for (const f of e.enfants ?? []) parcourir(f);
  })(c);
  assert.deepEqual(titres, ["Zone", "Prescriptions", "Parcelle", "Patrimoine"]);
});
