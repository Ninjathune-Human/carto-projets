import test from "node:test";
import assert from "node:assert/strict";
import { creerPanneauEtudes } from "../etudes.js";
import { nouvelleEtude } from "../etude.js";

// --- DOM factice : ce qu'utilise creerPanneauEtudes ---

function element(nom, doc) {
  const e = {
    tagName: nom.toUpperCase(), ownerDocument: doc, enfants: [], attributs: {}, classes: new Set(),
    textContent: "", hidden: false, value: "", ecouteurs: {},
    get className() { return [...this.classes].join(" "); },
    set className(v) { this.classes = new Set(String(v).split(/\s+/).filter(Boolean)); },
    get classList() { const c = this.classes; return { add: (...n) => n.forEach(x => c.add(x)), contains: n => c.has(n) }; },
    get children() { return this.enfants; },
    get lastChild() { return this.enfants[this.enfants.length - 1] ?? null; },
    append(...l) { this.enfants.push(...l); },
    replaceChildren(...l) { this.enfants = l; },
    setAttribute(n, v) { this.attributs[n] = String(v); },
    getAttribute(n) { return this.attributs[n] ?? null; },
    addEventListener(type, f) { (this.ecouteurs[type] ??= []).push(f); },
    emettre(type) { for (const f of this.ecouteurs[type] ?? []) f({ type, currentTarget: this }); },
    click() { this.emettre("click"); },
    focus() { doc.activeElement = this; },
  };
  return e;
}

function documentFactice() {
  const doc = { activeElement: null };
  doc.createElement = nom => element(nom, doc);
  doc.createElementNS = (_ns, nom) => element(nom, doc);
  return doc;
}

// Premier élément (parcours en profondeur) qui satisfait `test`.
function trouver(racine, test) {
  for (const e of racine.enfants ?? []) {
    if (typeof e !== "object") continue;
    if (test(e)) return e;
    const r = trouver(e, test);
    if (r) return r;
  }
  return null;
}
const parClasse = (racine, c) => trouver(racine, e => e.classes?.has(c));
const texteDe = e => e.textContent || (e.enfants ?? []).map(texteDe).join("");
const boutonNomme = (racine, t) => trouver(racine, e => e.tagName === "BUTTON" && texteDe(e) === t);

function panneau() {
  const appels = [];
  const actions = new Proxy({}, { get: (_o, nom) => (...args) => appels.push([nom, ...args]) });
  const conteneur = element("div", documentFactice());
  return { conteneur, appels, p: creerPanneauEtudes(conteneur, actions) };
}

const reglages = { nom: "", agence: "", adresse: "", telephone: "", courriel: "", logo: "" };
const e1 = { ...nouvelleEtude({ id: "e1", maintenant: "2026-12-06T10:00:00.000Z" }), nom: "Villa Martin", communes: [{ code: "06123", nom: "Saint-Laurent-du-Var" }] };
const e2 = { ...nouvelleEtude({ id: "e2", maintenant: "2026-12-05T10:00:00.000Z" }), nom: "Extension Rossi" };

test("panneau_etudes", () => {
  const { conteneur, appels, p } = panneau();
  p.rendre({ etudes: [e1, e2], ouverte: null, edition: false, reglages, resumes: { e1: "Pas d'emprise", e2: "Pas d'emprise" } });
  const liste = parClasse(conteneur, "etudes-liste");
  assert.equal(liste.enfants.length, 2);
  const [l1, l2] = liste.enfants.map(li => parClasse(li, "etude-ligne"));
  assert.equal(l1.getAttribute("aria-expanded"), "false");
  assert.equal(l2.getAttribute("aria-expanded"), "false");
  assert.equal(texteDe(parClasse(l1, "etude-nom")), "Villa Martin");
  assert.equal(texteDe(parClasse(l1, "etude-detail")), "Saint-Laurent-du-Var");

  l1.click();
  assert.deepEqual(appels.at(-1), ["ouvrir", "e1"]);

  p.rendre({ etudes: [e1, e2], ouverte: "e1", edition: false, reglages, resumes: { e1: "LA 51 · 745 m²" } });
  const li1 = liste.enfants[0];
  assert.equal(l1.getAttribute("aria-expanded"), "true");
  assert.equal(parClasse(li1, "etude-corps").hidden, false);
  const modifier = parClasse(li1, "etude-modifier");
  const empriseBloc = parClasse(li1, "etude-emprise");
  const position = empriseBloc.enfants.indexOf(modifier);
  assert.equal(texteDe(modifier), "Modifier l'emprise");
  assert.equal(modifier.getAttribute("aria-pressed"), "false");
  assert.equal(parClasse(li1, "etude-edition").hidden, true);
  assert.equal(texteDe(parClasse(li1, "etude-resume")), "LA 51 · 745 m²");

  p.rendre({ etudes: [e1, e2], ouverte: "e1", edition: true, reglages, resumes: {} });
  assert.equal(parClasse(li1, "etude-modifier"), modifier, "même élément");
  assert.equal(empriseBloc.enfants.indexOf(modifier), position, "même place");
  assert.equal(texteDe(modifier), "Terminer");
  assert.equal(modifier.getAttribute("aria-pressed"), "true");
  assert.equal(parClasse(li1, "etude-edition").hidden, false);
  modifier.click();
  assert.deepEqual(appels.at(-1), ["edition"]);
  boutonNomme(li1, "Annuler").click();
  assert.deepEqual(appels.at(-1), ["annuler"]);

  const nom = parClasse(li1, "champ-saisie");
  assert.equal(nom.value, "Villa Martin");
  nom.value = "Villa Martin 2";
  nom.focus();
  nom.emettre("input");
  assert.deepEqual(appels.at(-1), ["champ", "e1", "nom", "Villa Martin 2"]);
  // Le champ qui a le focus garde sa saisie quand le panneau est rendu.
  p.rendre({ etudes: [e1, e2], ouverte: "e1", edition: true, reglages, resumes: {} });
  assert.equal(nom.value, "Villa Martin 2");

  l1.click();
  assert.deepEqual(appels.at(-1), ["ouvrir", null], "replier l'étude ouverte");
});

test("resume_ecrit_si_change", () => {
  const { conteneur, p } = panneau();
  const etat = { etudes: [e1], ouverte: "e1", edition: false, reglages, resumes: { e1: "Pas d'emprise" } };
  p.rendre(etat);
  const resume = parClasse(conteneur, "etude-resume");
  let ecritures = 0;
  let valeur = resume.textContent;
  Object.defineProperty(resume, "textContent", { get: () => valeur, set: v => { ecritures++; valeur = v; } });
  p.rendre(etat);
  assert.equal(ecritures, 0, "même texte : rien d'écrit (zone aria-live)");
  p.rendre({ ...etat, resumes: { e1: "LA 51 · 745 m²" } });
  assert.equal(ecritures, 1);
});

test("panneau_lecture", async () => {
  const { syntheseEnjeux } = await import("../enjeux.js");
  const { CALQUES } = await import("../calques.js");
  const { conteneur, appels, p } = panneau();
  const avecEmprise = { ...e1, emprise: [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]] };
  const etat = { etudes: [e2, avecEmprise], ouverte: "e1", edition: false, reglages, resumes: {}, lectures: {} };
  p.rendre({ ...etat, etudes: [e2, { ...e1 }] });
  const li = () => conteneur.enfants[2].enfants.find((x) => x.getAttribute("data-id") === "e1");
  const lire = () => boutonNomme(li(), "Lire l'emprise");
  assert.equal(lire().getAttribute("aria-disabled"), "true", "sans emprise");
  p.rendre({ ...etat, lectures: { e1: { statut: "lecture" } } });
  assert.equal(lire().getAttribute("aria-disabled"), "true");
  assert.equal(lire().getAttribute("aria-busy"), "true");
  p.rendre(etat);
  assert.equal(lire().getAttribute("aria-disabled"), "false");
  assert.equal(lire().getAttribute("aria-busy"), "false");
  lire().click();
  assert.deepEqual(appels.at(-1), ["lire", "e1"]);

  const resultat = Object.fromEntries(CALQUES.map((c) => [c.id, { elements: [] }]));
  resultat.plum = { zones: [{ code: "UEl", libelle: "Zone urbaine", url: null }], prescriptions: [{ couche: 53, nom: "Périmètre de mixité sociale", code: "", details: ["30 % de logements sociaux"], date: null }] };
  resultat.znieff = { elements: [{ type: "znieff1", numero: "930020001", nom: "Vallon A", detail: "", proche: true }] };
  resultat.ppri = { erreur: true };
  p.rendre({ ...etat, lectures: { e1: { statut: "faite", synthese: syntheseEnjeux(resultat) } } });
  const lignes = [];
  (function parcourir(e) { for (const x of e.enfants ?? []) { if (x.classes?.has("enjeu-ligne")) lignes.push(x); parcourir(x); } })(li());
  assert.equal(lignes.length, 10);
  assert.equal(texteDe(lignes[0]), "UrbanismeContrainte relevée");
  assert.equal(texteDe(lignes[1]), "Biodiversité et milieux naturelsContrainte relevée");
  assert.equal(texteDe(lignes[3]), "Risque inondationInjoignable");
  assert.equal(texteDe(lignes[4]), "Risque sismiqueRien à signaler");
  const corps = (ligne) => li().enfants[1] && trouver(li(), (x) => x.id === ligne.getAttribute("aria-controls"));
  assert.equal(corps(lignes[1]).hidden, true);
  lignes[1].click();
  assert.equal(lignes[1].getAttribute("aria-expanded"), "true");
  assert.equal(corps(lignes[1]).hidden, false);
  assert.match(texteDe(corps(lignes[1])), /ZNIEFF de type 1 n°\s930020001, Vallon A \(à moins de 1 km\)/);
  assert.match(texteDe(corps(lignes[0])), /UEl Zone urbaine/);
  assert.match(texteDe(corps(lignes[0])), /Périmètre de mixité sociale : «\u00a030 % de logements sociaux\u00a0»/);
  assert.match(texteDe(corps(lignes[3])), /PPR inondation : injoignable/);
  // Lire l'emprise, Exporter et Supprimer sur une même ligne, la synthèse dessous : ils ne bougent pas.
  const corpsEtude = parClasse(li(), "etude-corps");
  const actions = parClasse(corpsEtude, "etude-actions");
  assert.deepEqual(actions.enfants.map(texteDe), ["Lire l'emprise", "Produire la note Word", "Exporter", "Supprimer"]);
  assert.ok(corpsEtude.enfants.indexOf(actions) < corpsEtude.enfants.indexOf(parClasse(corpsEtude, "etude-lecture")));
  resultat.cadastre = { parcelles: [{ commune: "06123" }] };
  p.rendre({ ...etat, lectures: { e1: { statut: "faite", synthese: syntheseEnjeux(resultat) } } });
  const eau = trouver(li(), (x) => x.classes?.has("enjeu-ligne") && texteDe(x).startsWith("Ressource en eau"));
  assert.equal(texteDe(eau), "Ressource en eauDonnée absente ici");
  assert.match(texteDe(trouver(li(), (x) => x.id === eau.getAttribute("aria-controls"))), /Captages d'eau : donnée disponible à Nice seulement/);
  // Voies ferrées sans rien de relevé : la réserve sur la ligne que la donnée ne couvre pas reste lisible.
  resultat.voiesferrees = { elements: [] };
  p.rendre({ ...etat, lectures: { e1: { statut: "faite", synthese: syntheseEnjeux(resultat) } } });
  const servitudes = trouver(li(), (x) => x.classes?.has("enjeu-ligne") && texteDe(x).startsWith("Servitudes"));
  assert.match(texteDe(trouver(li(), (x) => x.id === servitudes.getAttribute("aria-controls"))), /Voies ferrées : rien à signaler \(hors ligne des Chemins de fer de Provence\)/);
});

test("panneau_production", () => {
  const { conteneur, appels, p } = panneau();
  const avecEmprise = { ...e1, emprise: [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]] };
  const etat = { etudes: [avecEmprise, e2], ouverte: "e1", edition: false, reglages, resumes: {}, lectures: {}, productions: {} };
  p.rendre({ ...etat, etudes: [{ ...e1 }, e2] });
  const li = () => conteneur.enfants[2].enfants.find((x) => x.getAttribute("data-id") === "e1");
  const produire = () => boutonNomme(li(), "Produire la note Word");
  const bloc = () => parClasse(li(), "etude-production");
  assert.equal(produire().getAttribute("aria-disabled"), "true", "sans emprise");
  p.rendre(etat);
  assert.equal(produire().getAttribute("aria-disabled"), "false");
  assert.equal(bloc().hidden, true);
  produire().click();
  assert.deepEqual(appels.at(-1), ["produire", "e1"]);
  p.rendre({ ...etat, productions: { e1: { etape: "Vues 3/8…" } } });
  assert.equal(produire().getAttribute("aria-disabled"), "true");
  assert.equal(produire().getAttribute("aria-busy"), "true");
  assert.equal(boutonNomme(li(), "Lire l'emprise").getAttribute("aria-disabled"), "true", "pas de lecture pendant la production");
  assert.equal(bloc().hidden, false);
  assert.equal(texteDe(parClasse(bloc(), "etude-production-etape")), "Vues 3/8…");
  boutonNomme(bloc(), "Annuler").click();
  assert.deepEqual(appels.at(-1), ["annulerProduction", "e1"]);
  // Une production à la fois : celle d'une autre étude rend le bouton inactif.
  p.rendre({ ...etat, productions: { e2: { etape: "Lecture des cartes…" } } });
  assert.equal(produire().getAttribute("aria-disabled"), "true");
  assert.equal(bloc().hidden, true);
});
