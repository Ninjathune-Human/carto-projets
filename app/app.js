// Point d'entrée de l'appli (index.html à la racine) : carte en Lambert 93, panneau, import des
// projets ZIP eTransmit et liste des projets conservée dans le navigateur (IndexedDB).
//
// La liste en mémoire (`projets`) est la référence de l'affichage ; le stock la recopie dans
// IndexedDB, une opération après l'autre (persister). Si le stockage est indisponible au démarrage,
// le stock est en mémoire : la carte marche, sans conserver les projets.

import { creerCarte, stockageLocal } from "./carte.js";
import { FONDS, fondMemorise } from "./fonds.js";
import { CALQUES, groupesCalques, calquesMemorises, memoriserCalques, sectionsMemorisees, memoriserSections, calquesALire } from "./calques.js";
import { lirePoint, requeteParcelleGeo, lireParcelleGeo, requeteParcellesCoupees, lireParcellesCoupees, nomCommune } from "./lecture.js";
import { DELAI_FOND_MS } from "./fonds.js";
import {
  nouvelleEtude, creerStockEtudes, reglagesMemorises, memoriserReglages, versFichier, depuisFichier, nomFichierEtude,
  basculerParcelle, codesCommunes, completerCommunes, communesDepuisTexte, seRecoupe, anneauHoraire, etendueAnneaux,
  resumeEmprise, normaliserEtude, CHAMPS_REGLAGES, changerModeEmprise, lectureReprise, contoursEditables, milieux, appliquerContour,
  fermerTrace, retirerAnneau, chevauche, plusProche, dansAnneaux,
} from "./etude.js";
import { creerPanneauEtudes } from "./etudes.js";
import { lireEmprise, simplifierAnneaux } from "./lecture-emprise.js";
import { syntheseEnjeux } from "./enjeux.js";
import { vuesNote, planNote, nomFichierNote, echelleVue, echelleSituation } from "./note.js";
import { chargerDocx, composerDocx } from "./note-docx.js";
import { capturerAffichee } from "./capture-affichee.js";
import { creerFiche } from "./fiche.js";
import { creerLegende } from "./legende.js";
import { creerCoucheProjets } from "./couche-projets.js";
import { etendueScene } from "./outils.js";
import { creerStock, supportIndexedDB, supportMemoire, cleProjet, nomAffiche, comparerFiches } from "./stock.js";
import { creerFile } from "./file-import.js";
import { boutonImport } from "./bouton-import.js";
import {
  ligneProjet, creerBandeau, creerMessages, creerListeCartes, appliquerRestauration, creerRecherche,
  vueMemorisee, memoriserVue, vueInitiale,
} from "./panneau.js";
import { chercher as chercherLieu, listeCommunes, positionL93, etendueAutour } from "./recherche.js";
import { lireScene } from "../essais/commun/scene.js";
import { creerImporteur, messageErreur } from "../essais/commun/import-projet.js";
import { empriseACadrer } from "../essais/commun/rendu-scene.js";

const TEXTE_STOCK_INDISPONIBLE = "Projets non conservés sur cet appareil (stockage indisponible)";
const TEXTE_DEPOT_HORS_BOUTON = "Déposez le ZIP sur le bouton « Importer un projet ».";
const TEXTE_LISTE_VIDE = "Aucun projet. Importez un ZIP eTransmit.";
const texteIllisible = nom => `${nom} : projet illisible, supprimez-le et réimportez le ZIP`;

const $ = id => document.getElementById(id);
const fetchNavigateur = globalThis.fetch.bind(globalThis);

// Boutons aria-disabled : ils restent focusables, le clic ne déclenche rien (cahier des charges §2.7).
document.addEventListener("click", e => {
  if (e.target.closest('[aria-disabled="true"]')) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);

// Zone de message, une ligne par clé : « sdk », « fond », « contour », « calque-<id> » (carte), « projet » (file et
// import), « stock » (stockage et fiches illisibles), « couche » (couche des projets), « etude » (emprise,
// cadastre, fichiers d'étude), « etudes » (stockage des études), « etudes-reglages » (coordonnées).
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

// Vues du panneau : Projets (import et liste des projets), Cartes (liste des cartes thématiques) ou
// Études. Recherche, messages, choix du dessin maître et bandeau restent visibles dans les trois. La
// dernière vue montrée est mémorisée ; sans mémoire, l'appli s'ouvre sur Études dès qu'il en existe une
// (vueInitiale, une fois les études chargées). Quitter la vue Études termine la modification de l'emprise.
const vueDepart = vueMemorisee(stockageLocal());
let vueChoisie = false; // une vue a été demandée depuis l'ouverture : l'ouverture sur Études ne s'impose plus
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
$("vues").replaceChildren(
  ...segment("vue", "etudes", "Études", false, montrerVue), choixCartes, etiquetteCartes,
  ...segment("vue", "projets", "Projets", true, montrerVue),
);

function afficherVue(id) {
  $(`vue-${id}`).checked = true;
  $("import").hidden = id !== "projets";
  $("projets").hidden = id !== "projets";
  $("cartes").hidden = id !== "cartes";
  $("etudes").hidden = id !== "etudes";
}
function montrerVue(id) {
  vueChoisie = true;
  afficherVue(id);
  memoriserVue(stockageLocal(), id);
  if (id !== "etudes") terminerEdition();
}
afficherVue(vueDepart ?? "projets");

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
// Légende des cartes allumées, en encart sur la carte ; légendes REST lues sous le délai des cartes.
const legende = creerLegende($("legende"), {
  lire: async (adresse) => {
    const reponse = await fetchNavigateur(adresse, { signal: AbortSignal.timeout(DELAI_FOND_MS) });
    if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
    return reponse.json();
  },
});
function majNombreCartes() {
  const n = allumes().length;
  legende.afficher(allumes());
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
    majFicheCalques();
  } else {
    jetonsCalques[id]++;
    memoriser(id, false);
    carte?.afficherCalque(id, false);
    majFicheCalques();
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
    majFicheCalques();
  }
}

// Fiche du point touché : dernier point lu, dernier résultat et lecture en cours. Le point lit les cartes
// allumées ; sans carte allumée, le PLUm et le cadastre ; toutes avec « Lire toutes les cartes », qui vaut
// tant que la fiche reste ouverte (calquesALire).
let dernierPoint = null;
let dernierResultat = null;
let abandonLecture = null; // AbortController de la lecture en cours
let jetonLecture = 0;
let toutLire = false;

const fichePoint = creerFiche($("fiche"), { fermer: fermerFiche, toutLire: basculerToutLire });

const calquesLus = () => calquesALire(allumes(), toutLire);
// Le dernier résultat couvre les cartes à lire : la fiche se réaffiche sans relire.
const resultatComplet = () => Boolean(dernierResultat) && calquesLus().every(id => id in dernierResultat);
function montrerResultat() {
  const lus = calquesLus();
  fichePoint.afficher(Object.fromEntries(lus.filter(id => id in dernierResultat).map(id => [id, dernierResultat[id]])),
    { defaut: !toutLire && !allumes().length });
}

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
  toutLire = false;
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
  lirePoint({ point: dernierPoint, calques: calquesLus(), fetch: fetchNavigateur, signal: abandonLecture.signal })
    .then(resultat => {
      if (jeton !== jetonLecture) return;
      abandonLecture = null;
      dernierResultat = resultat;
      montrerResultat();
    });
}

// Point touché, résultat de recherche ou position de l'appareil : repère posé, fiche ouverte.
function lireAu(point) {
  dernierPoint = point;
  carte.poserRepere(point);
  lireDernierPoint();
}

// Les cartes à lire ont changé (calque allumé ou éteint, « Lire toutes les cartes ») : la fiche ouverte est
// réaffichée si le dernier résultat les couvre, sinon le point est relu. Une lecture en cours est relancée.
function majFicheLue() {
  if (!dernierPoint) return;
  if (resultatComplet()) montrerResultat(); else lireDernierPoint();
}
// Toutes les cartes lues : allumer ou éteindre un calque ne change rien à la fiche.
function majFicheCalques() {
  if (!toutLire) majFicheLue();
}
function basculerToutLire(actif) {
  toutLire = actif;
  majFicheLue();
}

// ---------------------------------------------------------------- recherche d'un lieu

const TEXTE_LOCALISATION_ABSENTE = "Localisation indisponible sur cet appareil.";
const TEXTE_LOCALISATION_REFUSEE = "Localisation refusée : autorisez-la dans les réglages du navigateur.";
const TEXTE_POSITION_INTROUVABLE = "Position introuvable.";
const TEXTE_HORS_METROPOLE = "Vous êtes hors de la Métropole.";
const DEMI_VUE_POSITION_M = 150;

// Lieu retenu : la carte le cadre et, pour un numéro de voie, une parcelle ou la position de l'appareil, le lit
// comme un point touché (pas pendant le tracé d'une emprise, où le toucher édite). Sur un écran étroit le
// panneau se replie : il couvrirait la carte.
function allerAuLieu({ etendue, point, lire }) {
  if (!carte) return;
  carte.cadrer(etendue);
  if (lire && !edition) lireAu(point);
  if (matchMedia("(max-width: 599.98px)").matches) deplier(false);
}

// Position de l'appareil : rend le message à afficher, vide quand la carte y est allée.
function localiser() {
  return new Promise((tenir) => {
    if (!navigator.geolocation) { tenir(TEXTE_LOCALISATION_ABSENTE); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const point = positionL93(coords);
        if (point) allerAuLieu({ etendue: etendueAutour(point, DEMI_VUE_POSITION_M), point, lire: true });
        tenir(point ? "" : TEXTE_HORS_METROPOLE);
      },
      erreur => tenir(erreur.code === erreur.PERMISSION_DENIED ? TEXTE_LOCALISATION_REFUSEE : TEXTE_POSITION_INTROUVABLE),
      { enableHighAccuracy: true, timeout: DELAI_FOND_MS, maximumAge: 60000 },
    );
  });
}

const communes = listeCommunes(fetchNavigateur);
creerRecherche(
  {
    formulaire: $("recherche"), saisie: $("recherche-texte"), etat: $("recherche-etat"), liste: $("recherche-resultats"),
    localiser: $("localiser"), effacer: $("recherche-effacer"),
  },
  { chercher: (texte, signal) => chercherLieu({ texte, fetch: fetchNavigateur, signal, communes }), choisir: allerAuLieu, localiser },
);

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

// ---------------------------------------------------------------- études

const TEXTE_ETUDES_NON_CONSERVEES = "Études non conservées sur cet appareil (stockage indisponible)";
const TEXTE_RECOUPE = "Le polygone se recoupe : déplacez ou supprimez un sommet.";
const TEXTE_CHEVAUCHE = "Le polygone touche ou chevauche un autre polygone de l'emprise : déplacez ou supprimez un sommet.";
const TEXTE_RETOUCHE_RECOUPE = "Le polygone se recouperait : retouche annulée.";
const TEXTE_RETOUCHE_CHEVAUCHE = "Le polygone toucherait ou chevaucherait un autre polygone : retouche annulée.";
const TEXTE_TROIS_SOMMETS = "Un polygone garde au moins trois sommets. Pour l'effacer, sélectionnez-le.";
const FORMAT_DATE_ETUDE = new Intl.DateTimeFormat("fr", { dateStyle: "medium", timeStyle: "short" });
const RAYON_POIGNEE_PX = 22; // cible de 44 px autour d'un sommet
const RAYON_MILIEU_PX = 16; // cible de 32 px autour du milieu d'un côté
const TAILLE_LOGO_PX = 600;

let stockEtudes = null;
let etudes = []; // ordre d'affichage : chargé par date de modification, nouvelle étude en tête, figé ensuite
let ouverte = null; // id de l'étude ouverte
let edition = false; // emprise de l'étude ouverte en cours de modification
let reglagesArchitecte = reglagesMemorises(stockageLocal());
let fileCadastre = Promise.resolve(); // touchers du mode Parcelles, traités dans l'ordre
const minuteries = new Map(); // id -> enregistrement différé pendant la saisie
// Lectures de l'emprise, en mémoire : id -> { emprise lue, statut « lecture », « faite » ou « echec », jeton ;
// en cours : controle (AbortController) et promesse ; faite : date, synthese, resultat }. Une lecture dont
// l'emprise n'est plus celle de l'étude est périmée : interrompue et retirée au rendu.
const lectures = new Map();
// Emprise de l'autre méthode (dessin ou parcelles), gardée le temps de la session : id -> réserve de
// changerModeEmprise.
const reservesModes = new Map();
let jetonEmprise = 0;
// Retouche de l'emprise dessinée, sur la carte, pendant la modification : sélection ({ contour: k, sommet: i }
// dans contoursEditables, ou { contour: k } pour un polygone entier) et glisser en cours d'une poignée
// ({ e, k, contour, sommets, i, decalage }).
let selection = null;
let glisse = null;
const boutonSupprimer = $("supprimer-selection");
const TOLERANCE_LECTURE_M = 0.5;
const DISTANCE_PROXIMITE_M = 1000;
// Production de la note, une à la fois : id -> { etape, controle (AbortController) }.
const productions = new Map();

const nomEtude = e => e.nom.trim() || "Étude sans nom";
const etudeOuverte = () => etudes.find(e => e.id === ouverte) ?? null;
const presente = e => etudes.includes(e);

const panneauEtudes = creerPanneauEtudes($("etudes"), {
  nouvelle: creerEtude,
  ouvrir: ouvrirEtude,
  champ: changerChamp,
  mode: changerMode,
  edition: () => (edition ? terminerEdition() : commencerEdition()),
  lire: lireEtude,
  produire: produireNote,
  annulerProduction: id => productions.get(id)?.controle.abort(),
  exporter: exporterEtude,
  importer: importerEtude,
  supprimer: supprimerEtude,
  reglage: changerReglage,
  logo: changerLogo,
});

// Panneau, et tracé de l'étude ouverte sur la carte (sauf `trace` faux : saisie d'un champ).
function rendreEtudes(trace = true) {
  const resumes = Object.fromEntries(etudes.map(e => [e.id, resumeEmprise(e, edition && e.id === ouverte)]));
  for (const [id, l] of lectures) {
    if (etudes.find(e => e.id === id)?.emprise === l.emprise) continue;
    l.controle?.abort();
    lectures.delete(id);
  }
  panneauEtudes.rendre({
    etudes, ouverte, edition, reglages: reglagesArchitecte, resumes, lectures: Object.fromEntries(lectures),
    productions: Object.fromEntries([...productions].map(([id, p]) => [id, { etape: p.etape }])),
  });
  // L'étude ouverte est lue dès qu'elle a une emprise, hors tracé : aucune commande à toucher pour cela. Une
  // lecture en échec reste en place (« Relire les cartes ») : elle n'est pas relancée d'elle-même.
  const e = etudeOuverte();
  if (e && carte && !edition && e.emprise.length && !lectures.has(e.id) && !productions.has(e.id)) lireEtude(e.id);
  if (!trace) return;
  tracerEtude();
}

// Tracé de l'étude ouverte, et bouton « Supprimer » de la sélection. `retouche` ({ k, sommets }) : sommets du
// contour k en cours de glisser, pas encore enregistrés. Hors modification, rien n'est sélectionné.
function tracerEtude(retouche) {
  const e = etudeOuverte();
  const contours = e && edition ? contoursEditables(e) : [];
  if (retouche) contours[retouche.k] = { ...contours[retouche.k], sommets: retouche.sommets };
  const c = selection ? contours[selection.contour] : null;
  if (!c || (selection.sommet == null ? !c.ferme : selection.sommet >= c.sommets.length)) selection = null;
  boutonSupprimer.hidden = !selection;
  boutonSupprimer.lastElementChild.textContent = selection?.sommet != null ? "Supprimer le sommet"
    : e?.emprise.length > 1 || e?.sommets.length ? "Supprimer le polygone" : "Supprimer l'emprise";
  if (!e) { carte?.tracerEmprise(); return; }
  const fermes = contours.filter(x => x.ferme);
  const trace = contours.find(x => !x.ferme);
  carte?.tracerEmprise({
    anneaux: edition && e.mode === "dessin" ? fermes.map(x => [...x.sommets, x.sommets[0]]) : e.emprise,
    anneauChoisi: selection && selection.sommet == null ? fermes.indexOf(contours[selection.contour]) : -1,
    sommets: edition ? (trace?.sommets ?? []) : e.sommets,
    parcelles: e.parcelles, edition,
    poignees: fermes.flatMap(x => x.sommets),
    milieux: contours.flatMap(x => milieux(x.sommets, x.ferme)),
    sommetChoisi: selection?.sommet != null ? contours[selection.contour].sommets[selection.sommet] : null,
  });
}

// Études enregistrées, complétées et typées (une étude illisible est écartée) ; le rendu suit, hors de
// la promesse : une erreur de rendu ne bloque pas les enregistrements.
const pretEtudes = (async () => {
  try {
    const s = creerStockEtudes(await supportIndexedDB("carto-etudes"));
    etudes = (await s.lister()).map(normaliserEtude).filter(Boolean);
    stockEtudes = s;
  } catch {
    stockEtudes = creerStockEtudes(supportMemoire());
    message("etudes", TEXTE_ETUDES_NON_CONSERVEES, true);
  }
})();
pretEtudes.then(() => {
  rendreEtudes();
  if (!vueChoisie) afficherVue(vueInitiale(vueDepart, etudes.length));
});

function persisterEtude(e) {
  pretEtudes.then(() => stockEtudes.enregistrer(e)).catch(() => message("etudes", TEXTE_ETUDES_NON_CONSERVEES, true));
}
function annulerEnregistrement(id) {
  clearTimeout(minuteries.get(id));
  minuteries.delete(id);
}
// Date de modification mise à jour ; `differe` : écrit après 400 ms sans nouvelle saisie.
function enregistrer(e, differe = false) {
  e.modifiee = new Date().toISOString();
  annulerEnregistrement(e.id);
  if (!differe) { persisterEtude(e); return; }
  minuteries.set(e.id, setTimeout(() => { minuteries.delete(e.id); persisterEtude(e); }, 400));
}
const enregistrerEtRendre = e => { enregistrer(e); rendreEtudes(); };

async function lireJson(adresse) {
  const r = await fetch(adresse, { signal: AbortSignal.timeout(DELAI_FOND_MS) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

// Communes des parcelles absentes de l'étude, nommées par geo.api.gouv.fr ; puis enregistrement.
function completerCommunesEtude(e, parcelles) {
  const codes = codesCommunes(parcelles).filter(code => !e.communes.some(c => c.code === code));
  if (!codes.length) return;
  Promise.all(codes.map(code => nomCommune(globalThis.fetch.bind(globalThis), code))).then(noms => {
    if (!presente(e)) return;
    e.communes = completerCommunes(e.communes, codes.map((code, i) => ({ code, nom: noms[i] })));
    enregistrerEtRendre(e);
  });
}

function creerEtude() {
  const e = nouvelleEtude({ id: crypto.randomUUID(), maintenant: new Date().toISOString() });
  etudes = [e, ...etudes];
  enregistrer(e);
  ouvrirEtude(e.id);
  panneauEtudes.focaliser(e.id);
}

function ouvrirEtude(id) {
  terminerEdition();
  ouverte = id;
  rendreEtudes();
  const etendue = etendueAnneaux(etudeOuverte()?.emprise ?? []);
  if (etendue) carte?.cadrer(etendue);
}

// Emprise élargie à DISTANCE_PROXIMITE_M pour les cartes lues aussi à proximité ; null si la carte ne peut pas
// la donner : ces cartes sont alors injoignables, jamais « rien ».
function empriseElargie(emprise) {
  try {
    const anneaux = carte?.elargirAnneaux(emprise, DISTANCE_PROXIMITE_M) ?? [];
    return anneaux.length ? simplifierAnneaux(anneaux, TOLERANCE_LECTURE_M) : null;
  } catch {
    return null;
  }
}

// Lecture mesurée de toutes les cartes sur `emprise` : la même pour la synthèse du panneau et pour la note.
function lireCartes(emprise, elargie, signal) {
  return lireEmprise({
    emprise: simplifierAnneaux(emprise, TOLERANCE_LECTURE_M), elargie, fetch: globalThis.fetch.bind(globalThis), signal,
    mesurer: mesureur(emprise),
  });
}

// Lecture de l'emprise d'une étude, pour la synthèse du panneau ; la note la reprend (lectureReprise). Elle
// part seule pour l'étude ouverte (rendreEtudes) ; « Relire les cartes » la refait. Son résultat est ignoré si
// une autre lecture l'a remplacée, si l'étude a disparu ou si son emprise a changé (rendreEtudes l'interrompt).
function lireEtude(id) {
  const e = etudes.find(x => x.id === id);
  if (!e || !e.emprise.length || productions.has(id) || lectures.get(id)?.statut === "lecture") return;
  const emprise = e.emprise;
  const jeton = ++jetonEmprise;
  const controle = new AbortController();
  // Ne rejette jamais (la note peut l'attendre) : une erreur imprévue donne « Cartes non lues », la relecture
  // reste possible.
  const promesse = Promise.resolve().then(() => lireCartes(emprise, empriseElargie(emprise), controle.signal))
    .then(resultat => ({ statut: "faite", date: new Date(), synthese: syntheseEnjeux(resultat), resultat }))
    .catch(() => ({ statut: "echec" }))
    .then((lecture) => {
      if (lectures.get(id)?.jeton !== jeton) return;
      lectures.set(id, { emprise, jeton, ...lecture });
      rendreEtudes(false);
    });
  lectures.set(id, { emprise, statut: "lecture", jeton, controle, promesse });
  rendreEtudes(false);
}

// Passages de la page en arrière-plan : une vue de la note capturée pendant l'un d'eux est recommencée.
let masquages = 0;
document.addEventListener("visibilitychange", () => { if (document.hidden) masquages++; });

// Se résout quand la page est affichée ; rejette (AbortError) si `signal` est interrompu.
function quandAffichee(signal) {
  return new Promise((resoudre, rejeter) => {
    const fin = () => { document.removeEventListener("visibilitychange", vu); signal?.removeEventListener("abort", annuler); };
    const vu = () => { if (!document.hidden) { fin(); resoudre(); } };
    const annuler = () => { fin(); rejeter(new DOMException("Production annulée", "AbortError")); };
    if (signal?.aborted) return annuler();
    document.addEventListener("visibilitychange", vu);
    signal?.addEventListener("abort", annuler);
    vu();
  });
}

// Mesureur de l'emprise (parts, distances) pour la note ; null si la carte ne peut pas le fournir : lecture
// sans mesure.
function mesureur(emprise) {
  try { return carte?.creerMesureur(emprise) ?? null; } catch { return null; }
}

function telecharger(blob, nom) {
  const url = URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = nom;
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// Se rejette (AbortError) quand `signal` est interrompu.
const interruption = signal => new Promise((_, rejeter) => {
  const annuler = () => rejeter(new DOMException("Production annulée", "AbortError"));
  if (signal.aborted) annuler(); else signal.addEventListener("abort", annuler, { once: true });
});

// Note d'enjeux de l'étude : lecture de toutes les cartes (celle du jour sur cette emprise est reprise, une
// lecture en cours est attendue), vues sur la carte cachée, mise en page, téléchargement du .docx, date du
// dossier enregistrée. Une production à la fois ; « Interrompre » arrête lecture et vues, rien n'est
// téléchargé ; un échec est annoncé, l'étude reste intacte.
async function produireNote(id) {
  const e = etudes.find(x => x.id === id);
  if (!e || !e.emprise.length || productions.size) return;
  if (!carte) { message("etude", "Carte indisponible : la note ne peut pas être produite.", true); return; }
  const controle = new AbortController();
  const etape = texte => { productions.set(id, { etape: texte, controle }); rendreEtudes(false); };
  const arreter = () => { if (controle.signal.aborted) throw new DOMException("Production annulée", "AbortError"); };
  let capture = null;
  message("etude", null);
  // La note est faite de l'étude telle qu'au lancement : une modification pendant la production ne la
  // rend pas incohérente (contexte d'une emprise, vues d'une autre).
  const instantane = structuredClone(e);
  try {
    etape("Lecture des cartes…");
    const emprise = instantane.emprise;
    const empriseEtude = e.emprise; // le tableau de l'étude : c'est lui qui identifie une lecture
    const elargie = empriseElargie(emprise);
    let lue = lectures.get(id);
    if (lue?.statut === "lecture") {
      await Promise.race([lue.promesse, interruption(controle.signal)]);
      lue = lectures.get(id);
    }
    let resultat, synthese;
    if (lectureReprise(lue, empriseEtude, new Date())) {
      ({ resultat, synthese } = lue);
    } else {
      resultat = await lireCartes(emprise, elargie, controle.signal);
      arreter();
      synthese = syntheseEnjeux(resultat);
      // La synthèse du panneau suit la note, si l'emprise de l'étude n'a pas changé entre-temps.
      if (presente(e) && e.emprise === empriseEtude) lectures.set(id, { emprise: empriseEtude, statut: "faite", date: new Date(), synthese, resultat, jeton: ++jetonEmprise });
    }

    const vues = vuesNote(synthese);
    const cadreEmprise = etendueAnneaux(emprise);
    const cadreElargi = elargie ? etendueAnneaux(elargie) : cadreEmprise;
    const echelle = echelleVue(cadreEmprise);
    capture = await carte.creerCapture();
    const images = {};
    for (const [i, v] of vues.entries()) {
      etape(`Vues ${i + 1}/${vues.length}…`);
      const cadre = v.proches ? cadreElargi : cadreEmprise;
      const echelleVueCourante = v.situation ? echelleSituation(echelle) : v.proches ? echelleVue(cadreElargi) : echelle;
      try {
        // La carte ne se dessine que page affichée : la vue attend le retour sur l'onglet.
        images[v.cle] = await capturerAffichee({
          capturer: () => capture.capturer({ fond: v.fond, calque: v.calque, anneaux: emprise, cadre, echelle: echelleVueCourante, signal: controle.signal }),
          estMasquee: () => document.hidden, compteMasquages: () => masquages, quandAffichee, signal: controle.signal,
        });
      } catch (err) {
        if (err?.name === "AbortError") throw err;
        images[v.cle] = null; // une vue en échec : « Vue indisponible », la note continue
      }
    }

    etape("Mise en page…");
    const date = new Date();
    const docx = await chargerDocx();
    arreter();
    const blob = await composerDocx(planNote({ etude: instantane, reglages: reglagesArchitecte, synthese, cadastre: resultat.cadastre, date, altitude: resultat.altitude, plumParcelles: resultat.plumParcelles }), images, docx);
    arreter();
    telecharger(blob, nomFichierNote(instantane, date));
    if (presente(e)) {
      e.dossier = date.toISOString();
      enregistrer(e);
    }
  } catch (err) {
    if (err?.name !== "AbortError") message("etude", `Note non produite (${err?.message || err}). L'étude est intacte.`, true);
  } finally {
    capture?.detruire();
    productions.delete(id);
    rendreEtudes(false);
  }
}

function changerChamp(id, nom, valeur) {
  const e = etudes.find(x => x.id === id);
  if (!e) return;
  if (nom === "communes") e.communes = communesDepuisTexte(valeur, e.communes);
  else e[nom] = valeur;
  enregistrer(e, true);
  rendreEtudes(false);
}

function commencerEdition() {
  if (!etudeOuverte()) return;
  edition = true;
  rendreEtudes();
}

// Fin de la modification : un tracé de trois sommets ou plus est fermé s'il ne se recoupe pas et ne touche
// aucun autre polygone ; sinon il reste ouvert et le message le dit.
function terminerEdition() {
  if (!edition) return;
  edition = false;
  const e = etudeOuverte();
  const aFermer = e?.mode === "dessin" && e.sommets.length >= 3;
  const refus = aFermer ? refusFermeture(e) : null;
  if (aFermer && !refus) { fermerPolygone(e); return; }
  if (refus) message("etude", refus, true);
  rendreEtudes();
}

// Raison de ne pas fermer le tracé en cours, ou null.
function refusFermeture(e) {
  if (seRecoupe(e.sommets)) return TEXTE_RECOUPE;
  if (chevauche(anneauHoraire(e.sommets), e.emprise)) return TEXTE_CHEVAUCHE;
  return null;
}

// Toucher la carte pendant la modification. Méthode Parcelles : la parcelle touchée est ajoutée ou retirée.
// Dessin, sur l'ensemble des polygones et du tracé en cours : un sommet touché est sélectionné, ou
// désélectionné (le premier d'un tracé de trois sommets ou plus le ferme) ; le milieu d'un côté devient un
// sommet ; l'intérieur d'un polygone le sélectionne. Ailleurs, un toucher pose un sommet du tracé en cours,
// ou en commence un (nouveau polygone) ; s'il n'y a pas de tracé et qu'une sélection est faite, il la défait.
function toucherEmprise(point, ecran) {
  const e = etudeOuverte();
  if (!e || !carte) return;
  if (e.mode === "parcelles") { toucherParcelle(e, point); return; }
  const contours = contoursEditables(e);
  const sommets = contours.flatMap((c, k) => c.sommets.map((p, i) => ({ k, i, p })));
  const j = plusProche(sommets.map(x => carte.versEcran(x.p)), ecran, RAYON_POIGNEE_PX);
  if (j >= 0) {
    const { k, i } = sommets[j];
    const c = contours[k];
    if (i === 0 && !c.ferme && c.sommets.length >= 3) {
      const refus = refusFermeture(e);
      if (refus) message("etude", refus, true);
      else fermerPolygone(e);
      return;
    }
    selectionner(selection?.contour === k && selection?.sommet === i ? null : { contour: k, sommet: i });
    return;
  }
  const cotes = contours.flatMap((c, k) => milieux(c.sommets, c.ferme).map((p, i) => ({ k, i, p })));
  const m = plusProche(cotes.map(x => carte.versEcran(x.p)), ecran, RAYON_MILIEU_PX);
  if (m >= 0) {
    const { k, i, p } = cotes[m];
    const c = contours[k];
    retoucher(e, k, [...c.sommets.slice(0, i + 1), p, ...c.sommets.slice(i + 1)], p);
    return;
  }
  const dedans = contours.findIndex(c => c.ferme && dansAnneaux(point, [c.sommets]));
  if (dedans >= 0) { selectionner({ contour: dedans }); return; }
  if (selection && !e.sommets.length) { selectionner(null); return; }
  selection = null;
  message("etude", null);
  e.sommets = [...e.sommets, point];
  enregistrerEtRendre(e);
}

function selectionner(s) {
  selection = s;
  message("etude", null);
  tracerEtude();
}

// Retouche des sommets du contour k (déplacement, insertion, suppression) ; `choisi` : point gardé
// sélectionné, ou null. Un polygone qui se recouperait, toucherait un autre polygone ou tomberait sous trois
// sommets est refusé : le message le dit et le tracé revient à l'emprise enregistrée. Rend vrai si la
// retouche est faite.
function retoucher(e, k, sommets, choisi) {
  const contour = contoursEditables(e)[k];
  if (contour.ferme) {
    const autres = e.emprise.filter((_, n) => n !== contour.anneau);
    const refus = sommets.length < 3 ? TEXTE_TROIS_SOMMETS : seRecoupe(sommets) ? TEXTE_RETOUCHE_RECOUPE
      : chevauche(anneauHoraire(sommets), autres) ? TEXTE_RETOUCHE_CHEVAUCHE : null;
    if (refus) {
      message("etude", refus, true);
      tracerEtude();
      return false;
    }
  }
  Object.assign(e, appliquerContour(e, contour, sommets));
  if (contour.ferme) e.parcelles = [];
  const i = choisi ? contoursEditables(e)[k].sommets.indexOf(choisi) : -1;
  selection = i >= 0 ? { contour: k, sommet: i } : null;
  message("etude", null);
  enregistrerEtRendre(e);
  if (contour.ferme) releverParcellesCoupees(e);
  return true;
}

// Supprime le sommet sélectionné, ou le polygone sélectionné : seul (et sans tracé en cours), c'est l'emprise
// entière qui est effacée ; le bandeau permet de le rétablir.
function supprimerSelection() {
  const e = etudeOuverte();
  if (!e || !edition || !selection) return;
  const { contour: k, sommet } = selection;
  const c = contoursEditables(e)[k];
  if (!c) return;
  if (sommet != null) { retoucher(e, k, c.sommets.filter((_, i) => i !== sommet), null); return; }
  selection = null;
  if (e.emprise.length === 1 && !e.sommets.length) { viderEmprise(e); return; }
  retirerPolygone(e, c.anneau);
}

// Retire un polygone de l'emprise ; le bandeau permet de le rétablir.
function retirerPolygone(e, anneau) {
  const avant = { emprise: e.emprise, sommets: e.sommets, parcelles: e.parcelles };
  Object.assign(e, retirerAnneau(e, anneau), { parcelles: [] });
  message("etude", null);
  enregistrerEtRendre(e);
  if (e.emprise.length) releverParcellesCoupees(e);
  bandeau.montrer("Polygone effacé", () => { if (presente(e)) { Object.assign(e, avant); enregistrerEtRendre(e); } });
}

// Glisser une poignée pendant la modification : le sommet suit le doigt au pixel près (l'écart entre le
// toucher et le centre de la poignée est gardé) ; le milieu d'un côté devient un sommet que l'on tire. La
// carte ne se déplace pas pendant ce glisser ; partout ailleurs, glisser déplace la carte.
function glisserEmprise(ev) {
  if (glisse) {
    ev.stopPropagation();
    if (ev.action === "update") suivreGlisse(ev);
    else if (ev.action === "end") finirGlisse();
    return;
  }
  if (ev.action !== "start" || !edition || ev.button !== 0) return;
  const e = etudeOuverte();
  const contours = e ? contoursEditables(e) : [];
  if (!contours.length || !carte) return;
  const origine = [ev.origin.x, ev.origin.y];
  const points = contours.flatMap((c, k) => c.sommets.map((p, i) => ({ k, i, p })));
  const j = plusProche(points.map(x => carte.versEcran(x.p)), origine, RAYON_POIGNEE_PX);
  let k, i, sommets, depart;
  if (j >= 0) {
    ({ k, i } = points[j]);
    sommets = contours[k].sommets;
    depart = carte.versEcran(points[j].p);
  } else {
    const cotes = contours.flatMap((c, n) => milieux(c.sommets, c.ferme).map((p, m) => ({ k: n, m, p })));
    const m = plusProche(cotes.map(x => carte.versEcran(x.p)), origine, RAYON_MILIEU_PX);
    if (m < 0) return;
    k = cotes[m].k;
    i = cotes[m].m + 1;
    sommets = [...contours[k].sommets.slice(0, i), cotes[m].p, ...contours[k].sommets.slice(i)];
    depart = carte.versEcran(cotes[m].p);
  }
  if (!depart) return;
  ev.stopPropagation();
  glisse = { e, k, sommets, i, decalage: [depart[0] - origine[0], depart[1] - origine[1]] };
  selection = { contour: k, sommet: i };
  suivreGlisse(ev);
}

function suivreGlisse(ev) {
  const p = carte.versCarte([ev.x + glisse.decalage[0], ev.y + glisse.decalage[1]]);
  if (!p) return;
  glisse.sommets = glisse.sommets.map((s, j) => (j === glisse.i ? p : s));
  tracerEtude({ k: glisse.k, sommets: glisse.sommets });
}

function finirGlisse() {
  const { e, k, sommets, i } = glisse;
  glisse = null;
  if (edition && etudeOuverte() === e) retoucher(e, k, sommets, sommets[i]);
  else tracerEtude();
}

boutonSupprimer.addEventListener("click", supprimerSelection);
// Suppr ou Retour arrière : supprime la sélection, sauf dans un champ de saisie.
document.addEventListener("keydown", (ev) => {
  if (!selection || !edition || (ev.key !== "Delete" && ev.key !== "Backspace")) return;
  if (ev.target.closest?.("input, textarea, select, [contenteditable]")) return;
  ev.preventDefault();
  supprimerSelection();
});

// Ferme le tracé en cours : il s'ajoute aux polygones de l'emprise.
function fermerPolygone(e) {
  message("etude", null);
  Object.assign(e, fermerTrace(e));
  e.parcelles = [];
  enregistrerEtRendre(e);
  releverParcellesCoupees(e);
}

// Références des parcelles coupées par le polygone dessiné (sans géométrie).
async function releverParcellesCoupees(e) {
  const emprise = e.emprise;
  let parcelles;
  try {
    parcelles = lireParcellesCoupees(await lireJson(requeteParcellesCoupees(emprise)));
  } catch {
    if (presente(e) && e.emprise === emprise) message("etude", "Parcelles coupées non relevées (cadastre injoignable)", true);
    return;
  }
  if (!presente(e) || e.emprise !== emprise) return; // emprise changée entre-temps
  e.parcelles = parcelles;
  enregistrerEtRendre(e);
  completerCommunesEtude(e, parcelles);
}

function toucherParcelle(e, point) {
  // Une erreur imprévue n'arrête pas la file : les touchers suivants restent lus.
  fileCadastre = fileCadastre.catch(() => {}).then(async () => {
    let parcelle;
    try {
      parcelle = lireParcelleGeo(await lireJson(requeteParcelleGeo(point)));
    } catch {
      message("etude", "Cadastre injoignable : parcelle non lue", true);
      return;
    }
    if (!parcelle || !presente(e) || e.mode !== "parcelles") return; // mer, voirie : rien
    message("etude", null);
    e.parcelles = basculerParcelle(e.parcelles, parcelle);
    e.emprise = carte.reunirAnneaux(e.parcelles.map(p => p.anneaux));
    enregistrerEtRendre(e);
    completerCommunesEtude(e, [parcelle]);
  });
}


// Vide l'emprise (emprise sélectionnée, puis supprimée) ; le bandeau permet de la rétablir.
function viderEmprise(e) {
  const avant = { mode: e.mode, emprise: e.emprise, sommets: e.sommets, parcelles: e.parcelles };
  const avaitEmprise = e.emprise.length || e.sommets.length || e.parcelles.length;
  Object.assign(e, { emprise: [], sommets: [], parcelles: [] });
  message("etude", null);
  enregistrerEtRendre(e);
  if (avaitEmprise) bandeau.montrer("Emprise effacée", () => { if (presente(e)) { Object.assign(e, avant); enregistrerEtRendre(e); } });
}

// Changement de méthode : l'emprise de la méthode quittée est gardée le temps de la session, et revient
// quand on y retourne ; rien n'est effacé.
function changerMode(mode) {
  const e = etudeOuverte();
  if (!e || e.mode === mode) return;
  const { etat, reserve } = changerModeEmprise(e, mode, reservesModes.get(e.id) ?? {});
  reservesModes.set(e.id, reserve);
  Object.assign(e, etat);
  message("etude", null);
  enregistrerEtRendre(e);
}

function exporterEtude(id) {
  const e = etudes.find(x => x.id === id);
  if (!e) return;
  const url = URL.createObjectURL(new Blob([versFichier(e, reglagesArchitecte)], { type: "application/json" }));
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = nomFichierEtude(e);
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// Import d'un fichier .etude.json : une étude de même identifiant n'est remplacée qu'après confirmation,
// dates de modification à l'appui ; les coordonnées du fichier sont reprises si celles de l'appareil
// sont vides.
async function importerEtude(fichier) {
  deplier(true);
  montrerVue("etudes");
  let lu;
  try {
    lu = depuisFichier(await fichier.text());
  } catch (err) {
    message("etude", `${fichier.name} : ${err.message}`, true);
    return;
  }
  message("etude", null);
  const { etude, reglages } = lu;
  const ancienne = etudes.find(x => x.id === etude.id);
  if (ancienne) {
    const date = iso => FORMAT_DATE_ETUDE.format(new Date(iso));
    const question = `Remplacer l'étude « ${nomEtude(ancienne)} » de cet appareil (modifiée le ${date(ancienne.modifiee)}) `
      + `par celle du fichier (modifiée le ${date(etude.modifiee)}) ?`;
    if (!confirm(question)) return;
  }
  if (CHAMPS_REGLAGES.every(c => !reglagesArchitecte[c]) && CHAMPS_REGLAGES.some(c => reglages[c])) {
    reglagesArchitecte = reglages;
    memoriserReglages(stockageLocal(), reglages);
  }
  annulerEnregistrement(etude.id);
  reservesModes.delete(etude.id); // l'étude du fichier ne reprend pas un tracé mis de côté sur cet appareil
  etudes = ancienne ? etudes.map(x => (x === ancienne ? etude : x)) : [etude, ...etudes];
  persisterEtude(etude);
  ouvrirEtude(etude.id);
}

function supprimerEtude(id) {
  const i = etudes.findIndex(x => x.id === id);
  if (i < 0) return;
  const e = etudes[i];
  const focusDansEtudes = $("etudes").contains(document.activeElement);
  productions.get(id)?.controle.abort(); // pas de note téléchargée pour une étude supprimée
  if (ouverte === id) { edition = false; ouverte = null; }
  annulerEnregistrement(id);
  etudes = etudes.filter(x => x !== e);
  rendreEtudes();
  pretEtudes.then(() => stockEtudes.supprimer(id)).catch(() => message("etudes", TEXTE_ETUDES_NON_CONSERVEES, true));
  bandeau.montrer(`${nomEtude(e)} supprimée`, () => {
    if (etudes.some(x => x.id === id)) return; // réimportée entre-temps
    etudes = [...etudes.slice(0, i), e, ...etudes.slice(i)];
    persisterEtude(e);
    rendreEtudes();
  });
  if (focusDansEtudes) $("bandeau").querySelector("button").focus();
}

function changerReglage(nom, valeur) {
  reglagesArchitecte = { ...reglagesArchitecte, [nom]: valeur };
  if (memoriserReglages(stockageLocal(), reglagesArchitecte)) message("etudes-reglages", null);
  else message("etudes-reglages", "Coordonnées non conservées sur cet appareil (stockage refusé)", true);
}

// Logo réduit à TAILLE_LOGO_PX de côté au plus, gardé en PNG (data URL).
async function changerLogo(fichier) {
  try {
    const image = await createImageBitmap(fichier);
    const k = Math.min(1, TAILLE_LOGO_PX / Math.max(image.width, image.height));
    const toile = document.createElement("canvas");
    toile.width = Math.max(1, Math.round(image.width * k));
    toile.height = Math.max(1, Math.round(image.height * k));
    toile.getContext("2d").drawImage(image, 0, 0, toile.width, toile.height);
    image.close?.();
    changerReglage("logo", toile.toDataURL("image/png"));
    rendreEtudes(false);
  } catch {
    message("etudes-reglages", `${fichier.name} : image illisible`, true);
  }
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
    if (edition) { toucherEmprise([ev.mapPoint.x, ev.mapPoint.y], [ev.x, ev.y]); return; }
    lireAu([ev.mapPoint.x, ev.mapPoint.y]);
  });
  c.vue.on("drag", glisserEmprise);
  await pret;
  redessiner();
  await pretEtudes;
  rendreEtudes();
  // Carte, projets et études prêts : signal lu par les essais de bout en bout (essais/bout-en-bout).
  document.documentElement.dataset.carte = "prete";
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
// Les fichiers .json sont des études, où qu'ils soient déposés ; les autres vont à l'import des projets.
const estEtude = f => /\.json$/i.test(f.name);
zoneImport.addEventListener("fichiers", e => {
  const etudesDeposees = e.detail.filter(estEtude);
  for (const f of etudesDeposees) importerEtude(f);
  if (!etudesDeposees.length || etudesDeposees.length < e.detail.length) file.ajouter(e.detail.filter(f => !estEtude(f)));
});
zoneImport.addEventListener("survol-fichier", e => { deplier(true); montrerVue(e.detail?.etude ? "etudes" : "projets"); });
zoneImport.addEventListener("depot-hors-bouton", e => {
  const fichiers = e.detail ?? [];
  const etudesDeposees = fichiers.filter(estEtude);
  for (const f of etudesDeposees) importerEtude(f);
  if (etudesDeposees.length < fichiers.length || !fichiers.length) file.noter(TEXTE_DEPOT_HORS_BOUTON, true);
});
