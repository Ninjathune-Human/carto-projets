// Point d'entrée de l'appli (index.html à la racine) : carte en Lambert 93, panneau, import des
// projets ZIP eTransmit et liste des projets conservée dans le navigateur (IndexedDB).
//
// La liste en mémoire (`projets`) est la référence de l'affichage ; le stock la recopie dans
// IndexedDB, une opération après l'autre (persister). Si le stockage est indisponible au démarrage,
// le stock est en mémoire : la carte marche, sans conserver les projets.

import { creerCarte, stockageLocal } from "./carte.js";
import { FONDS, fondMemorise } from "./fonds.js";
import { CALQUES, groupesCalques, calquesMemorises, memoriserCalques, sectionsMemorisees, memoriserSections } from "./calques.js";
import { lirePoint } from "./lecture.js";
import { creerFiche } from "./fiche.js";
import { creerCoucheProjets } from "./couche-projets.js";
import { etendueScene } from "./outils.js";
import { creerStock, supportIndexedDB, supportMemoire, cleProjet, nomAffiche, comparerFiches } from "./stock.js";
import { creerFile } from "./file-import.js";
import { boutonImport } from "./bouton-import.js";
import { ligneProjet, creerBandeau, creerMessages, creerListeCartes, appliquerRestauration } from "./panneau.js";
import { lireScene } from "../essais/commun/scene.js";
import { creerImporteur, messageErreur } from "../essais/commun/import-projet.js";
import { empriseACadrer } from "../essais/commun/rendu-scene.js";

const TEXTE_STOCK_INDISPONIBLE = "Projets non conservés sur cet appareil (stockage indisponible)";
const TEXTE_DEPOT_HORS_BOUTON = "Déposez le ZIP sur le bouton « Importer un projet ».";
const TEXTE_LISTE_VIDE = "Aucun projet. Importez un ZIP eTransmit.";
const texteIllisible = nom => `${nom} : projet illisible, supprimez-le et réimportez le ZIP`;

const $ = id => document.getElementById(id);

// Boutons aria-disabled : ils restent focusables, le clic ne déclenche rien (cahier des charges §2.7).
document.addEventListener("click", e => {
  if (e.target.closest('[aria-disabled="true"]')) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);

// Zone de message, une ligne par clé : « sdk », « fond », « contour », « calque-<id> » (carte), « projet » (file et
// import), « stock » (stockage et fiches illisibles), « couche » (couche des projets).
const message = creerMessages($("messages"));

// ---------------------------------------------------------------- panneau

const replier = $("replier");
const corps = $("corps");
function deplier(ouvert) {
  replier.setAttribute("aria-expanded", String(ouvert));
  corps.hidden = !ouvert;
}
replier.addEventListener("click", () => deplier(replier.getAttribute("aria-expanded") !== "true"));

const bandeau = creerBandeau($("bandeau"));

// Segment d'un contrôle segmenté (fonds, vues) : bouton radio `<groupe>-<valeur>` et son étiquette,
// libellé dans un span. choisir(valeur) est appelé quand le segment est coché.
function segment(groupe, valeur, texte, coche, choisir) {
  const choix = document.createElement("input");
  choix.type = "radio";
  choix.name = groupe;
  choix.id = `${groupe}-${valeur}`;
  choix.value = valeur;
  choix.checked = coche;
  choix.addEventListener("change", () => { if (choix.checked) choisir(valeur); });
  const etiquette = document.createElement("label");
  etiquette.htmlFor = choix.id;
  const libelle = document.createElement("span");
  libelle.textContent = texte;
  etiquette.append(libelle);
  return [choix, etiquette];
}

// Vues du panneau : Projets (import et liste des projets) ou Cartes (liste des cartes thématiques).
// Messages, choix du dessin maître et bandeau restent visibles dans les deux. Projets au
// démarrage, non mémorisée.
const nombreCartes = document.createElement("span"); // cartes allumées, vide sans carte allumée
nombreCartes.id = "vue-nombre";
nombreCartes.className = "vues-nombre";
nombreCartes.setAttribute("aria-hidden", "true");
const nombreCartesVoix = document.createElement("span"); // lu par les lecteurs d'écran : « Cartes, 2 allumées »
nombreCartesVoix.className = "visuellement-cache";
// Le span caché étant positionné en absolu, le calcul du nom accessible glisse une espace avant la virgule :
// le nom complet est donc aussi posé sur le bouton radio (aria-label), pour lire « Cartes, 2 allumées ».
const [choixCartes, etiquetteCartes] = segment("vue", "cartes", "Cartes", false, montrerVue);
etiquetteCartes.append(nombreCartes, nombreCartesVoix); // « Cartes » puis le nombre
$("vues").replaceChildren(...segment("vue", "projets", "Projets", true, montrerVue), choixCartes, etiquetteCartes);

function montrerVue(id) {
  $(`vue-${id}`).checked = true;
  const cartes = id === "cartes";
  $("import").hidden = cartes;
  $("projets").hidden = cartes;
  $("cartes").hidden = !cartes;
}

// ---------------------------------------------------------------- carte et fonds

let carte = null; // creerCarte, une fois la vue prête
let coucheProjets = null; // creerCoucheProjets, une fois la vue prête

const segments = $("fonds");
const fondInitial = fondMemorise(stockageLocal());
segments.replaceChildren(...FONDS.flatMap(f => segment("fond", f.id, f.nom, f.id === fondInitial, id => carte?.choisirFond(id))));

// ---------------------------------------------------------------- calques et fiche du point touché

// L'interrupteur coché dit « allumé ». Un jeton par calque écarte le résultat d'un allumage dépassé par
// un toucher plus récent (afficherCalque rend false aussi quand sa demande est remplacée).
const jetonsCalques = Object.fromEntries(CALQUES.map(c => [c.id, 0]));
const allumes = () => CALQUES.filter(c => boutonsCalques[c.id].getAttribute("aria-checked") === "true").map(c => c.id);
function majNombreCartes() {
  const n = allumes().length;
  nombreCartes.textContent = n ? String(n) : "";
  nombreCartesVoix.textContent = n ? `, ${n} ${n > 1 ? "allumées" : "allumée"}` : "";
  if (n) choixCartes.setAttribute("aria-label", `Cartes${nombreCartesVoix.textContent}`);
  else choixCartes.removeAttribute("aria-label");
  majNombresSections();
}

// Mémoire : un seul identifiant change à la fois, les autres restent comme ils sont (un calque en échec
// au démarrage garde donc sa place).
function memoriser(id, allume) {
  const ids = calquesMemorises(stockageLocal()).filter(x => x !== id);
  if (allume) ids.push(id);
  memoriserCalques(stockageLocal(), CALQUES.map(c => c.id).filter(x => ids.includes(x)));
}

// Sections de la liste : celles ouvertes sont mémorisées, toutes repliées au premier lancement.
function memoriserSection(nom, ouverte) {
  const noms = sectionsMemorisees(stockageLocal()).filter(x => x !== nom);
  if (ouverte) noms.push(nom);
  memoriserSections(stockageLocal(), noms);
}

const { boutons: boutonsCalques, majNombres: majNombresSections } = creerListeCartes($("cartes"), {
  groupes: groupesCalques(),
  allumees: calquesMemorises(stockageLocal()),
  ouvertes: sectionsMemorisees(stockageLocal()),
  basculer: basculerCalque,
  basculerSection: memoriserSection,
});
majNombreCartes();

function basculerCalque(id, allume) {
  boutonsCalques[id].setAttribute("aria-checked", String(allume));
  majNombreCartes();
  if (allume) {
    if (carte) allumerCalque(id); // sinon : appliqué à la carte prête, comme le fond
    majFicheCalques(true);
  } else {
    jetonsCalques[id]++;
    memoriser(id, false);
    carte?.afficherCalque(id, false);
    majFicheCalques(false);
  }
}

async function allumerCalque(id) {
  const jeton = ++jetonsCalques[id];
  const affiche = await carte.afficherCalque(id, true);
  if (jeton !== jetonsCalques[id]) return; // un toucher plus récent a la main
  if (affiche) {
    memoriser(id, true);
  } else {
    boutonsCalques[id].setAttribute("aria-checked", "false"); // le message « calque-<id> » est déjà donné
    majNombreCartes();
    majFicheCalques(false);
  }
}

// Fiche du point touché : dernier point lu, dernier résultat et lecture en cours.
let dernierPoint = null;
let dernierResultat = null;
let abandonLecture = null; // AbortController de la lecture en cours
let jetonLecture = 0;

const fichePoint = creerFiche($("fiche"), { fermer: fermerFiche });

const filtrer = resultat => Object.fromEntries(allumes().filter(id => id in resultat).map(id => [id, resultat[id]]));

function abandonnerLecture() {
  abandonLecture?.abort();
  abandonLecture = null;
  jetonLecture++;
}

function fermerFiche() {
  const focusDansFiche = $("fiche").contains(document.activeElement);
  abandonnerLecture();
  dernierPoint = null;
  dernierResultat = null;
  fichePoint.vider();
  carte?.poserRepere(null);
  // La fiche est hors du panneau : panneau replié, le focus revient au bouton qui le déplie.
  if (focusDansFiche) (corps.hidden ? replier : $("vues").querySelector("input:checked"))?.focus({ preventScroll: true });
}

// Échap ferme la fiche ouverte, où que soit le focus (fenêtre non modale).
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("fiche").hidden) fermerFiche();
});

function lireDernierPoint() {
  abandonnerLecture();
  dernierResultat = null;
  const jeton = jetonLecture;
  abandonLecture = new AbortController();
  fichePoint.lecture();
  lirePoint({ point: dernierPoint, calques: allumes(), fetch: globalThis.fetch.bind(globalThis), signal: abandonLecture.signal })
    .then(resultat => {
      if (jeton !== jetonLecture) return;
      abandonLecture = null;
      dernierResultat = resultat;
      if (allumes().length) fichePoint.afficher(filtrer(resultat)); else fermerFiche();
    });
}

// Un calque vient d'être allumé (relire le point) ou éteint (fiche réaffichée sans sa partie, ou
// fermée s'il n'en reste aucun).
function majFicheCalques(allume) {
  if (!dernierPoint) return;
  if (!allumes().length) fermerFiche();
  else if (allume) lireDernierPoint();
  else if (dernierResultat) fichePoint.afficher(filtrer(dernierResultat)); // sinon : filtré à l'arrivée
}

// ---------------------------------------------------------------- projets

let stock = null;
let stockSain = true; // faux si le stockage est indisponible ou a refusé une écriture
let projets = []; // { fiche, scene, etendue }, ordre de comparerFiches ; scene null : fiche illisible

const nomDe = fiche => fiche.nom || "Projet sans nom";
const ordre = (a, b) => comparerFiches(a.fiche, b.fiche);

function lireFiche(fiche) {
  try {
    const scene = lireScene(fiche.scn);
    return { fiche, scene, etendue: etendueScene(scene) };
  } catch {
    return { fiche, scene: null, etendue: null };
  }
}

// Opérations du stock, une après l'autre ; un échec est signalé sans interrompre les suivantes.
let chaine = Promise.resolve();
function persister(operation) {
  chaine = chaine.then(operation).catch(() => {
    stockSain = false;
    majMessageStock();
  });
  return chaine;
}

function majMessageStock() {
  const lignes = [];
  if (!stockSain) lignes.push(TEXTE_STOCK_INDISPONIBLE);
  for (const p of projets) if (!p.scene) lignes.push(texteIllisible(nomDe(p.fiche)));
  message("stock", lignes.join("\n") || null, lignes.length > 0);
}

const liste = $("projets");
const modele = $("modele-projet");

function ligneDe(p) {
  const li = modele.content.firstElementChild.cloneNode(true);
  const [cadrage, suppression] = li.querySelectorAll("button");
  const { nom, detail } = ligneProjet({ ...p.fiche, nom: nomDe(p.fiche) }, new Date());
  li.dataset.id = p.fiche.id;
  li.querySelector(".projet-nom").textContent = nom;
  li.querySelector(".projet-detail").textContent = detail;
  if (!p.scene) {
    cadrage.setAttribute("aria-disabled", "true");
    cadrage.title = texteIllisible(nom); // §2.4 : l'état désactivé s'explique
  }
  cadrage.addEventListener("click", () => cadrerProjet(p.fiche.id));
  suppression.setAttribute("aria-label", `Supprimer ${nom}`);
  suppression.title = `Supprimer ${nom}`;
  suppression.addEventListener("click", () => supprimerProjet(p.fiche.id));
  return li;
}

// Reconstruit la liste ; le bouton qui avait le focus le retrouve s'il est toujours là.
function afficherListe() {
  const actif = document.activeElement;
  const ligneActive = actif && liste.contains(actif) ? actif.closest("li") : null;
  const repere = ligneActive?.dataset.id
    ? { id: ligneActive.dataset.id, rang: [...ligneActive.querySelectorAll("button")].indexOf(actif) }
    : null;
  if (projets.length === 0) {
    const vide = document.createElement("li");
    vide.className = "projet-vide";
    vide.textContent = TEXTE_LISTE_VIDE;
    liste.replaceChildren(vide);
  } else {
    liste.replaceChildren(...projets.map(ligneDe));
  }
  if (repere) {
    const li = [...liste.children].find(l => l.dataset.id === repere.id);
    li?.querySelectorAll("button")[repere.rang]?.focus({ preventScroll: true });
  }
}

// Liste, message du stock et couche : le premier de la liste est dessiné au-dessus.
function redessiner() {
  afficherListe();
  majMessageStock();
  coucheProjets?.definirProjets(projets.filter(p => p.scene).map(p => ({ id: p.fiche.id, scene: p.scene })));
}

// Cadrage d'un projet sur sa propre emprise, même règle que la visionneuse (empriseACadrer).
function cadrerProjet(id) {
  const p = projets.find(x => x.fiche.id === id);
  if (!carte || !p?.scene) return;
  const emprise = empriseACadrer(p.fiche.rapport, p.etendue);
  if (emprise) carte.cadrer(emprise);
}

function supprimerProjet(id) {
  const entree = projets.find(p => p.fiche.id === id);
  if (!entree) return;
  const focusDansLigne = liste.contains(document.activeElement) && document.activeElement.closest("li")?.dataset.id === id;
  projets = projets.filter(p => p !== entree);
  redessiner();
  bandeau.montrer(`${nomDe(entree.fiche)} supprimé`, () => {
    const depuisBandeau = $("bandeau").contains(document.activeElement);
    restaurerProjet(entree);
    // Annuler au clavier : le focus revient au Supprimer de la ligne rétablie ; si la liste est masquée
    // (vue Cartes), au segment de vue coché, la ligne n'étant pas atteignable.
    if (depuisBandeau) {
      if ($("projets").hidden) $("vues").querySelector("input:checked")?.focus();
      else [...liste.children].find(li => li.dataset.id === id)?.querySelector(".btn")?.focus();
    }
  });
  // Au clavier, le focus passe à Annuler plutôt que de se perdre avec la ligne retirée.
  if (focusDansLigne) $("bandeau").querySelector("button").focus();
  persister(() => stock.supprimer(id));
}

// Annuler (suppression ou remplacement) : le projet revient à sa place. Un projet de même clé importé
// entre-temps est remplacé par lui, en mémoire comme dans le stock, sans nouveau bandeau : une seule
// fiche par clé après chaque opération.
function restaurerProjet(entree) {
  const { projets: suite, aSupprimer } = appliquerRestauration(projets, entree);
  projets = suite;
  redessiner();
  persister(async () => {
    for (const p of aSupprimer) await stock.supprimer(p.fiche.id);
    await stock.restaurer(entree.fiche);
  });
}

// Persistance du stockage, demandée une fois, au premier import réussi.
let persistanceDemandee = false;
function demanderPersistance() {
  if (persistanceDemandee) return;
  persistanceDemandee = true;
  navigator.storage?.persist?.().catch(() => {});
}

// ---------------------------------------------------------------- démarrage : stock et carte

async function ouvrirStock() {
  try {
    const s = creerStock(await supportIndexedDB());
    return { stock: s, fiches: await s.lister() };
  } catch {
    return null; // IndexedDB absente, refusée, ou lecture impossible
  }
}

const pret = ouvrirStock().then(ouvert => {
  if (ouvert) {
    stock = ouvert.stock;
    projets = ouvert.fiches.map(lireFiche);
  } else {
    stock = creerStock(supportMemoire());
    stockSain = false;
  }
  redessiner();
});

// Le segment coché suit le fond à l'écran : un fond injoignable ne reste pas coché quand un autre est
// affiché. Sans fond à l'écran (démarrage), le segment choisi reste coché.
const cocherFondAffiche = id => { if (id) $(`fond-${id}`).checked = true; };

creerCarte({ conteneur: $("carte"), onMessage: message, onFond: cocherFondAffiche }).then(async c => {
  carte = c;
  coucheProjets = creerCoucheProjets(c.modules, {
    erreur: e => message("couche", "Couche WebGL des projets indisponible : " + e.message, true),
  });
  c.ajouterCouche(coucheProjets.couche);
  c.vue.on("layerview-create-error", ev => {
    if (ev.layer === coucheProjets.couche) message("couche", "Couche WebGL des projets indisponible", true);
  });
  // Fond choisi pendant le chargement de la carte.
  const coche = segments.querySelector("input:checked")?.value;
  if (coche && coche !== fondMemorise(stockageLocal())) c.choisirFond(coche);
  for (const id of allumes()) allumerCalque(id); // mémorisés au démarrage, ou touchés avant la carte
  c.vue.on("click", ev => {
    if (ev.button !== 0) return;
    if (!allumes().length) return;
    dernierPoint = [ev.mapPoint.x, ev.mapPoint.y];
    c.poserRepere(dernierPoint);
    lireDernierPoint();
  });
  await pret;
  redessiner();
}, () => { /* message « sdk » déjà affiché ; la liste reste utilisable */ });

// ---------------------------------------------------------------- import

const maitres = $("maitres");
const listeMaitres = $("liste-maitres");

// Boutons du choix du dessin maître, créés par l'importeur : boutons secondaires du cahier des charges.
function habillerMaitres() {
  for (const b of listeMaitres.querySelectorAll("button")) {
    if (b.classList.contains("btn")) continue;
    const libelle = document.createElement("span");
    libelle.textContent = b.textContent;
    b.title = b.textContent;
    b.replaceChildren(libelle);
    b.className = "btn";
    b.dataset.variant = "secondaire";
  }
}

// Fin d'un import réussi : fiche construite depuis la scène et les octets SCN1 du worker, ajoutée en
// tête de liste, dessinée, cadrée et enregistrée. Ne rejette jamais.
async function accueillir(scene, nomFichier, octets) {
  try {
    const rapport = scene.rapport || {};
    const maitre = rapport.maitre || nomFichier;
    const etendue = etendueScene(scene);
    if (!etendue) {
      file.noter(`${nomAffiche(maitre)} : aucun objet à afficher`, true);
      return;
    }
    const fiche = {
      id: crypto.randomUUID(),
      cle: cleProjet(maitre),
      nom: nomAffiche(maitre),
      date: new Date().toISOString(),
      systeme: rapport.systeme ?? null,
      facteur: rapport.facteur ?? null,
      emprise: rapport.emprise ?? null,
      rapport,
      scn: octets,
    };
    await pret;
    const entree = { fiche, scene, etendue };
    const remplacee = projets.find(p => p.fiche.cle === fiche.cle) ?? null;
    projets = [entree, ...projets.filter(p => p !== remplacee)].sort(ordre);
    redessiner();
    cadrerProjet(fiche.id);
    if (remplacee) bandeau.montrer(`${nomDe(remplacee.fiche)} remplacé`, () => restaurerProjet(remplacee));
    demanderPersistance();
    await persister(() => stock.ajouter(fiche));
  } catch (e) {
    file.noter(`${nomFichier} : projet non ajouté (${e?.message || e})`, true);
  }
}

// Adaptateur de la file : importer(f) rend une promesse résolue au `fin` du fichier (« ok »,
// « erreur » ou « abandon »), après l'enregistrement de la fiche.
let finFichier = null;
let accueil = null;
let fichierEnCours = null;
const importer = creerImporteur({
  repere: "l93",
  // L'invite du choix du dessin maître n'est pas une erreur : passée comme simple avancement, elle
  // est remplacée par l'import du maître choisi au lieu de rester parmi les alertes du lot.
  message: (texte, alerte) => {
    const invite = fichierEnCours && texte === messageErreur({ code: "plusieurs_maitres" }, fichierEnCours.name);
    file.noter(texte, alerte && !invite);
  },
  ouvrirScene: (scene, nomFichier, ms, octets) => { accueil = accueillir(scene, nomFichier, octets); },
  maitres,
  listeMaitres,
  choixPropose: () => { habillerMaitres(); deplier(true); },
  fin: ({ statut }) => {
    const resoudre = finFichier;
    const attente = accueil;
    finFichier = null;
    accueil = null;
    fichierEnCours = null;
    Promise.resolve(attente).then(() => resoudre?.({ statut }));
  },
});
const file = creerFile({
  importer: f => new Promise(resolve => {
    finFichier = resolve;
    fichierEnCours = f;
    importer(f);
  }),
  message: (texte, alerte) => message("projet", texte, alerte),
});

const zoneImport = $("import");
boutonImport(zoneImport);
zoneImport.addEventListener("fichiers", e => file.ajouter(e.detail));
zoneImport.addEventListener("survol-fichier", () => { deplier(true); montrerVue("projets"); });
zoneImport.addEventListener("depot-hors-bouton", () => file.noter(TEXTE_DEPOT_HORS_BOUTON, true));
