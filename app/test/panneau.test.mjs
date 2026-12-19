import test, { mock } from "node:test";
import assert from "node:assert/strict";
import {
  ligneProjet, creerBandeau, creerMessages, DUREE_BANDEAU_MS, appliquerRestauration, creerListeCartes,
  CLE_VUE, vueMemorisee, memoriserVue, vueInitiale, creerRecherche,
} from "../panneau.js";
import { groupesCalques } from "../calques.js";

// --- DOM factice : juste ce qu'utilisent creerBandeau, creerMessages et creerListeCartes ---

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
    getAttribute(n) { return this.attributs[n] ?? null; },
    removeAttribute(n) { delete this.attributs[n]; },
    addEventListener(type, f) { (this.ecouteurs[type] ??= []).push(f); },
    click() { for (const f of this.ecouteurs.click ?? []) f({ type: "click", currentTarget: this }); },
  };
}

function documentFactice() {
  const doc = { createElement: nom => element(nom, doc), createElementNS: (_ns, nom) => element(nom, doc) };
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

// --- creerListeCartes ---

test("liste_cartes", () => {
  const c = conteneurFactice();
  const appels = [];
  const { boutons } = creerListeCartes(c, { groupes: groupesCalques(), allumees: ["monuments"], ouvertes: [], basculer: (id, allume) => appels.push([id, allume]), basculerSection() {} });
  const titres = [];
  (function parcourir(e) { if (e.classes?.has("cartes-groupe-nom")) titres.push(e.textContent); for (const f of e.enfants ?? []) parcourir(f); })(c);
  assert.deepEqual(titres, ["Urbanisme", "Biodiversité et milieux naturels", "Ressource en eau", "Risque inondation", "Risque sismique",
    "Sols et autres risques naturels", "Risques incendie et technologique", "Servitudes", "Patrimoine", "Pollutions et nuisances"]);
  assert.equal(Object.keys(boutons).length, 33);
  const b = boutons.monuments;
  assert.equal(b.tagName, "BUTTON");
  assert.equal(b.type, "button");
  assert.equal(b.attributs.role, "switch");
  assert.equal(b.attributs["aria-checked"], "true");
  assert.equal(boutons.plum.attributs["aria-checked"], "false");
  assert.equal(chercher(b, (e) => e.classes?.has("carte-nom")).textContent, "Monuments historiques");
  assert.equal(chercher(b, (e) => e.classes?.has("interrupteur")).attributs["aria-hidden"], "true");
  b.click();
  boutons.plum.click();
  assert.deepEqual(appels, [["monuments", false], ["plum", true]]);
});

test("liste_cartes_couverture", () => {
  const { boutons } = creerListeCartes(conteneurFactice(), { groupes: groupesCalques(), allumees: [], ouvertes: [], basculer() {}, basculerSection() {} });
  const gaz = boutons.gaz;
  const texte = gaz.enfants[0];
  assert.ok(texte.classes.has("carte-texte"));
  assert.equal(texte.enfants[0].className, "carte-nom");
  assert.equal(texte.enfants[0].textContent, "Gaz");
  assert.equal(texte.enfants[1].className, "carte-couverture");
  assert.equal(texte.enfants[1].textContent, "Nice seulement");
  assert.ok(gaz.enfants.at(-1).classes.has("interrupteur"));
  assert.equal(chercher(boutons.monuments, (e) => e.classes?.has("carte-couverture")), null);
  assert.ok(boutons.monuments.enfants.at(-1).classes.has("interrupteur"));
});

test("liste_cartes_sections", () => {
  const c = conteneurFactice();
  const sections = [];
  creerListeCartes(c, { groupes: groupesCalques(), allumees: [], ouvertes: ["Servitudes"], basculer() {}, basculerSection: (nom, ouverte) => sections.push([nom, ouverte]) });
  const titre = s => s.enfants[0].enfants[0];
  const corps = s => s.enfants[1];
  const [urbanisme] = c.enfants;
  const servitudes = c.enfants.find((s) => chercher(s, (e) => e.classes?.has("cartes-groupe-nom")).textContent === "Servitudes");
  const b = titre(urbanisme);
  assert.equal(urbanisme.enfants[0].tagName, "H2");
  assert.equal(b.tagName, "BUTTON");
  assert.equal(b.type, "button");
  assert.equal(b.attributs["aria-expanded"], "false");
  assert.equal(b.attributs["aria-controls"], corps(urbanisme).id);
  assert.equal(corps(urbanisme).hidden, true);
  assert.ok(chercher(b, e => e.attributs?.class === "chevron"), "chevron (classe posée par setAttribute, className étant en lecture seule sur un SVG)");
  assert.equal(titre(servitudes).attributs["aria-expanded"], "true");
  assert.equal(corps(servitudes).hidden, false);
  b.click();
  assert.equal(b.attributs["aria-expanded"], "true");
  assert.equal(corps(urbanisme).hidden, false);
  b.click();
  assert.equal(corps(urbanisme).hidden, true);
  assert.deepEqual(sections, [["Urbanisme", true], ["Urbanisme", false]]);
  assert.equal(new Set(c.enfants.map(s => corps(s).id)).size, 10);
});

test("liste_cartes_nombres", () => {
  const c = conteneurFactice();
  const { boutons, majNombres } = creerListeCartes(c, { groupes: groupesCalques(), allumees: ["ppri", "submersion"], ouvertes: [], basculer() {}, basculerSection() {} });
  const section = nom => c.enfants.find(s => chercher(s, e => e.classes?.has("cartes-groupe-nom")).textContent === nom);
  const nombre = nom => chercher(section(nom), e => e.classes?.has("cartes-groupe-nombre"));
  const bouton = nom => section(nom).enfants[0].enfants[0];
  assert.equal(nombre("Risque inondation").textContent, "2");
  assert.equal(nombre("Risque inondation").attributs["aria-hidden"], "true");
  assert.equal(bouton("Risque inondation").attributs["aria-label"], "Risque inondation, 2 allumées");
  assert.equal(nombre("Urbanisme").textContent, "");
  assert.equal(bouton("Urbanisme").getAttribute("aria-label"), null);
  boutons.plum.setAttribute("aria-checked", "true");
  boutons.ppri.setAttribute("aria-checked", "false");
  majNombres();
  assert.equal(nombre("Urbanisme").textContent, "1");
  assert.equal(bouton("Urbanisme").attributs["aria-label"], "Urbanisme, 1 allumée");
  assert.equal(nombre("Risque inondation").textContent, "1");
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

// --- vue du panneau mémorisée ---

function stockage(valeurs = {}) {
  const m = new Map(Object.entries(valeurs));
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); } };
}

test("vue_memorisee", () => {
  assert.equal(CLE_VUE, "carto-projets.vue");
  assert.equal(vueMemorisee(stockage()), null);
  assert.equal(vueMemorisee(stockage({ [CLE_VUE]: "cartes" })), "cartes");
  assert.equal(vueMemorisee(stockage({ [CLE_VUE]: "ailleurs" })), null);
  assert.equal(vueMemorisee(null), null);
  assert.equal(vueMemorisee({ getItem() { throw new Error("refusé"); } }), null);
  const s = stockage();
  memoriserVue(s, "etudes");
  assert.equal(vueMemorisee(s), "etudes");
  memoriserVue({ setItem() { throw new Error("plein"); } }, "etudes");
});

test("vue_initiale", () => {
  // La dernière vue l'emporte ; sans mémoire, Études dès qu'il en existe une, sinon Projets.
  assert.equal(vueInitiale("cartes", 3), "cartes");
  assert.equal(vueInitiale("projets", 3), "projets");
  assert.equal(vueInitiale(null, 3), "etudes");
  assert.equal(vueInitiale(null, 0), "projets");
});

// --- recherche d'un lieu ---

function recherche(actions) {
  const doc = documentFactice();
  const pieces = {
    formulaire: element("form", doc), saisie: element("input", doc), etat: element("p", doc), liste: element("ul", doc),
    localiser: element("button", doc), effacer: element("button", doc),
  };
  pieces.saisie.value = "";
  pieces.saisie.focus = () => { pieces.saisie.focalisee = true; };
  pieces.liste.hidden = true;
  pieces.effacer.hidden = true;
  creerRecherche(pieces, actions);
  const soumettre = () => { for (const f of pieces.formulaire.ecouteurs.submit) f({ preventDefault() {} }); };
  const boutons = () => pieces.liste.enfants.map(li => li.enfants[0]);
  return { ...pieces, soumettre, boutons };
}
const tic = () => new Promise(r => setImmediate(r));
const A = { libelle: "12 Avenue de Nice 06800 Cagnes-sur-Mer", detail: "" };
const B = { libelle: "Nice · section KX n° 135", detail: "366 m²" };

test("recherche_liste_et_choix", async () => {
  const choisis = [];
  const demandes = [];
  const r = recherche({ chercher: async (texte) => { demandes.push(texte); return { resultats: [A, B], reste: 0 }; }, choisir: x => choisis.push(x) });
  r.saisie.value = "  avenue de nice ";
  r.soumettre();
  assert.equal(r.etat.textContent, "Recherche…");
  await tic();
  assert.deepEqual(demandes, ["avenue de nice"]);
  assert.equal(r.etat.textContent, "");
  assert.equal(r.liste.hidden, false);
  assert.deepEqual(r.boutons().map(b => b.enfants.map(e => e.textContent)), [[A.libelle], [B.libelle, B.detail]]);
  assert.deepEqual(choisis, []);
  r.boutons()[1].click();
  assert.deepEqual(choisis, [B]);
  // Le résultat choisi reste nommé, la liste se referme.
  assert.equal(r.liste.hidden, true);
  assert.equal(r.liste.enfants.length, 0);
  assert.equal(r.etat.textContent, B.libelle);
});

test("recherche_resultat_unique_choisi_d_office", async () => {
  const choisis = [];
  const r = recherche({ chercher: async () => ({ resultats: [A], reste: 0 }), choisir: x => choisis.push(x) });
  r.saisie.value = "12 avenue de nice cagnes";
  r.soumettre();
  await tic();
  assert.deepEqual(choisis, [A]);
  assert.equal(r.liste.hidden, true);
  assert.equal(r.etat.textContent, A.libelle);
});

test("recherche_etats", async () => {
  let reponse = { resultats: [], reste: 0 };
  let appels = 0;
  const r = recherche({ chercher: async () => { appels++; return reponse; }, choisir() {} });
  r.saisie.value = "ab";
  r.soumettre();
  assert.equal(appels, 0);
  assert.equal(r.etat.textContent, "Saisissez une adresse, ou une parcelle : Cagnes BK 12.");
  r.saisie.value = "introuvable";
  r.soumettre();
  await tic();
  assert.equal(r.etat.textContent, "Aucun résultat dans la Métropole.");
  reponse = { resultats: [], reste: 0, erreur: true };
  r.soumettre();
  await tic();
  assert.equal(r.etat.textContent, "Recherche injoignable, réessayez.");
  reponse = { resultats: [A, B], reste: 30 };
  r.soumettre();
  await tic();
  assert.equal(r.etat.textContent, "30 autres parcelles : précisez la commune, par exemple Cagnes BK 12.");
  // Champ vidé : liste et état effacés.
  r.saisie.value = "";
  for (const f of r.saisie.ecouteurs.input) f({});
  assert.equal(r.liste.hidden, true);
  assert.equal(r.etat.textContent, "");
});

test("recherche_reponse_depassee_ignoree", async () => {
  const attentes = [];
  const signaux = [];
  const r = recherche({ chercher: (_t, signal) => new Promise(tenir => { signaux.push(signal); attentes.push(tenir); }), choisir() {} });
  r.saisie.value = "premiere";
  r.soumettre();
  r.saisie.value = "seconde";
  r.soumettre();
  assert.equal(signaux[0].aborted, true);
  attentes[1]({ resultats: [A, B], reste: 0 });
  await tic();
  attentes[0]({ resultats: [], reste: 0 });
  await tic();
  assert.equal(r.boutons().length, 2);
  assert.equal(r.etat.textContent, "");
});

test("recherche_localiser", async () => {
  let message = "Vous êtes hors de la Métropole.";
  const r = recherche({ chercher: async () => ({ resultats: [A, B], reste: 0 }), choisir() {}, localiser: async () => message });
  r.saisie.value = "avenue";
  r.soumettre();
  await tic();
  r.localiser.click();
  assert.equal(r.etat.textContent, "Localisation…");
  assert.equal(r.liste.hidden, true);
  await tic();
  assert.equal(r.etat.textContent, message);
  message = "";
  r.localiser.click();
  await tic();
  assert.equal(r.etat.textContent, "");
});

test("recherche_effacer", async () => {
  const r = recherche({ chercher: async () => ({ resultats: [A, B], reste: 0 }), choisir() {} });
  const saisir = (v) => { r.saisie.value = v; for (const f of r.saisie.ecouteurs.input) f({}); };
  assert.equal(r.effacer.hidden, true, "champ vide : pas de bouton");
  saisir("avenue");
  assert.equal(r.effacer.hidden, false);
  r.soumettre();
  await tic();
  assert.equal(r.liste.hidden, false);
  // Le bouton vide le champ, ferme les résultats et rend la main au champ.
  r.effacer.click();
  assert.equal(r.saisie.value, "");
  assert.equal(r.liste.hidden, true);
  assert.equal(r.etat.textContent, "");
  assert.equal(r.effacer.hidden, true);
  assert.equal(r.saisie.focalisee, true);
  saisir("a");
  saisir("");
  assert.equal(r.effacer.hidden, true, "vidé à la main : le bouton disparaît");
});
