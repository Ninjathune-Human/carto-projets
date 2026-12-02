import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { ligneProjet, creerBandeau, creerMessages, DUREE_BANDEAU_MS, appliquerRestauration, margesVue } from "../panneau.js";

// --- DOM factice : juste ce qu'utilisent creerBandeau et creerMessages ---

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
    get classList() {
      const c = this.classes;
      return { add: (...n) => n.forEach(x => c.add(x)), contains: n => c.has(n) };
    },
    append(...e) { this.enfants.push(...e); },
    replaceChildren(...e) { this.enfants = e; },
    setAttribute(n, v) { this.attributs[n] = String(v); },
    addEventListener(type, f) { (this.ecouteurs[type] ??= []).push(f); },
    click() { for (const f of this.ecouteurs.click ?? []) f({ type: "click", currentTarget: this }); },
  };
}

function documentFactice() {
  const doc = { createElement: nom => element(nom, doc) };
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

const bouton = c => chercher(c, e => e.tagName === "BUTTON");
// Le texte du bandeau est un paragraphe ; le libellé du bouton est dans un <span> (cahier des charges §2.2).
const texteVisible = c => chercher(c, e => e.tagName === "P")?.textContent;

test.afterEach(() => mock.timers.reset());

// --- ligneProjet ---

test("ligne_projet", () => {
  const l = ligneProjet({ nom: "Plan masse", date: "2026-12-02T10:00:00Z", systeme: "Lambert 93" }, new Date("2026-12-02T12:00:00Z"));
  assert.equal(l.nom, "Plan masse");
  assert.ok(l.detail.includes("2 déc. 2026"), l.detail);
  assert.ok(l.detail.includes("Lambert 93"), l.detail);
  assert.equal(l.detail, "2 déc. 2026 · Lambert 93");
});

test("ligne_projet_sans_systeme_ni_date_lisible", () => {
  assert.equal(ligneProjet({ nom: "A", date: "2026-12-02T10:00:00Z", systeme: null }, new Date()).detail, "2 déc. 2026");
  assert.equal(ligneProjet({ nom: "A", date: "pas une date", systeme: "CC43" }, new Date()).detail, "CC43");
});

// --- creerBandeau ---

test("bandeau_montre_texte_et_annuler", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const c = conteneurFactice();
  c.hidden = true;
  const b = creerBandeau(c);
  b.montrer("Plan masse supprimé", () => {});
  assert.equal(c.hidden, false);
  assert.equal(texteVisible(c), "Plan masse supprimé");
  assert.equal(chercher(bouton(c), e => e.tagName === "SPAN")?.textContent, "Annuler");
  assert.equal(DUREE_BANDEAU_MS, 6000);
});

test("bandeau_expire", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const c = conteneurFactice();
  const b = creerBandeau(c);
  let appels = 0;
  b.montrer("Plan masse supprimé", () => appels++);
  mock.timers.tick(5999);
  assert.equal(c.hidden, false, "encore visible juste avant 6 000 ms");
  mock.timers.tick(1);
  assert.equal(c.hidden, true, "masqué à 6 000 ms");
  bouton(c).click();
  assert.equal(appels, 0, "Annuler n'agit plus après expiration");
});

test("bandeau_annuler", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const c = conteneurFactice();
  const b = creerBandeau(c);
  let appels = 0;
  b.montrer("Plan masse remplacé", () => appels++);
  bouton(c).click();
  assert.equal(appels, 1);
  assert.equal(c.hidden, true);
  bouton(c).click();
  mock.timers.tick(6000);
  assert.equal(appels, 1, "une seule fois");
});

test("bandeau_remplace_le_precedent", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const c = conteneurFactice();
  const b = creerBandeau(c);
  const appels = [];
  b.montrer("A supprimé", () => appels.push("A"));
  mock.timers.tick(4000);
  b.montrer("B supprimé", () => appels.push("B"));
  assert.equal(texteVisible(c), "B supprimé");
  mock.timers.tick(4000);
  assert.equal(c.hidden, false, "le délai repart avec le nouveau bandeau");
  bouton(c).click();
  assert.deepEqual(appels, ["B"], "l'action du précédent est perdue");
  mock.timers.tick(2000);
  assert.equal(c.hidden, true);
});

// --- creerMessages ---

test("messages_une_ligne_par_cle", () => {
  const liste = element("ul", documentFactice());
  const message = creerMessages(liste);
  message("sdk", "Chargement…");
  message("projet", "a.zip n'est pas un ZIP eTransmit d'AutoCAD.", true);
  assert.deepEqual(liste.enfants.map(li => li.textContent), ["Chargement…", "a.zip n'est pas un ZIP eTransmit d'AutoCAD."]);
  assert.ok(!liste.enfants[0].classes.has("alerte"));
  assert.ok(liste.enfants[1].classes.has("alerte"));
  message("sdk", "Prêt");
  assert.deepEqual(liste.enfants.map(li => li.textContent), ["Prêt", "a.zip n'est pas un ZIP eTransmit d'AutoCAD."], "une clé garde sa place");
  message("sdk", null);
  assert.deepEqual(liste.enfants.map(li => li.textContent), ["a.zip n'est pas un ZIP eTransmit d'AutoCAD."]);
});

// --- appliquerRestauration (R8 : une seule entrée par clé après Annuler) ---

const entree = (id, cle, date) => ({ fiche: { id, cle, nom: id, date }, scene: {} });

test("restauration_apres_reimport_meme_maitre", () => {
  const X = entree("x", "plan masse", "2026-12-01T10:00:00Z");
  const Z = entree("z", "voirie", "2026-12-01T12:00:00Z");
  // Supprimer X, puis import de Y (même maître) : Y n'a rien remplacé, X était déjà retiré.
  let projets = [Z];
  const Y = entree("y", "plan masse", "2026-12-02T10:00:00Z");
  projets = [Y, ...projets];
  // Annuler la suppression de X : X revient, Y est à supprimer.
  const r = appliquerRestauration(projets, X);
  assert.deepEqual(r.projets.map(p => p.fiche.id), ["z", "x"], "X à sa place par date, Y retiré");
  assert.deepEqual(r.aSupprimer.map(p => p.fiche.id), ["y"]);
  assert.equal(r.projets.filter(p => p.fiche.cle === "plan masse").length, 1, "une seule entrée par clé");
});

test("restauration_sans_homonyme", () => {
  const X = entree("x", "plan masse", "2026-12-01T10:00:00Z");
  const Y = entree("y", "voirie", "2026-12-02T10:00:00Z");
  const W = entree("w", "cadastre", "2026-11-30T10:00:00Z");
  const r = appliquerRestauration([Y, W], X);
  assert.deepEqual(r.projets.map(p => p.fiche.id), ["y", "x", "w"]);
  assert.deepEqual(r.aSupprimer, []);
});

test("restauration_d_une_entree_deja_presente", () => {
  const X = entree("x", "plan masse", "2026-12-01T10:00:00Z");
  const r = appliquerRestauration([X], X);
  assert.deepEqual(r.projets.map(p => p.fiche.id), ["x"], "pas de doublon");
  assert.deepEqual(r.aSupprimer, [], "elle ne se supprime pas elle-même");
});

// Rectangles du panneau mesurés dans le rendu (getBoundingClientRect), marge de 12 px aux bords.
const IPHONE = { left: 12, top: 12, right: 378, bottom: 367.4 };   // pleine largeur en haut, 390 px
const LATERAL = { left: 12, top: 12, right: 364, bottom: 343 };    // 22rem à gauche

test("marges_vue_panneau_lateral", () => {
  assert.deepEqual(margesVue(LATERAL, 1280, true), { top: 0, right: 0, bottom: 0, left: 364 });
  assert.deepEqual(margesVue(LATERAL, 834, true), { top: 0, right: 0, bottom: 0, left: 364 }, "iPad portrait");
  assert.deepEqual(margesVue(LATERAL, 600, true), { top: 0, right: 0, bottom: 0, left: 364 }, "600 px : panneau à gauche");
  assert.deepEqual(margesVue({ ...LATERAL, right: 363.2 }, 1280, true).left, 364, "arrondi vers le haut : le bord est couvert");
});

test("marges_vue_panneau_en_haut", () => {
  assert.deepEqual(margesVue(IPHONE, 390, true), { top: 368, right: 0, bottom: 0, left: 0 });
  assert.deepEqual(margesVue(IPHONE, 599, true), { top: 368, right: 0, bottom: 0, left: 0 }, "sous 600 px");
});

test("marges_vue_panneau_replie", () => {
  const nul = { top: 0, right: 0, bottom: 0, left: 0 };
  assert.deepEqual(margesVue(IPHONE, 390, false), nul);
  assert.deepEqual(margesVue(LATERAL, 1280, false), nul);
});
