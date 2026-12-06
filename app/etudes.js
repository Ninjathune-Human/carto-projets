// Panneau de la vue Études : liste des études, étude ouverte dépliée (champs, emprise, fichiers) et
// coordonnées de l'architecte. Sans ArcGIS ; les éléments sont créés par le document du conteneur
// (ownerDocument), ce qui permet de tester ce module en Node avec un DOM factice.

import { chevron } from "./panneau.js";
import { texteCommunes, detailEtude } from "./etude.js";

const CHAMPS = [["nom", "Nom"], ["client", "Client"], ["adresse", "Adresse"], ["communes", "Commune(s)"], ["programme", "Programme"]];
const CHAMPS_ARCHITECTE = [["nom", "Nom", "text"], ["agence", "Agence", "text"], ["adresse", "Adresse", "text"], ["telephone", "Téléphone", "tel"], ["courriel", "Courriel", "email"]];
const MODES = [["dessin", "Dessiner"], ["parcelles", "Parcelles"]];
const PLUS = "M10 4v12M4 10h12";

/**
 * Crée le panneau dans `conteneur`. actions : nouvelle(), ouvrir(id | null), champ(id, nom, valeur),
 * mode(valeur), edition(), annuler(), effacer(), exporter(id), importer(fichier), supprimer(id),
 * reglage(nom, valeur), logo(fichier).
 * Rend { rendre(etat), focaliser(id) } ; etat : { etudes (ordre d'affichage), ouverte (id ou null),
 * edition (booléen), reglages, resumes ({ [id]: texte }) }. rendre met à jour sur place : un champ qui a
 * le focus garde sa saisie, et le bouton « Modifier l'emprise » / « Terminer » reste le même élément.
 */
export function creerPanneauEtudes(conteneur, actions) {
  const doc = conteneur.ownerDocument;
  const el = (nom, classe, texte) => {
    const e = doc.createElement(nom);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    return e;
  };
  const bouton = (texte, variante, action, icone) => {
    const b = el("button", "btn");
    b.type = "button";
    if (variante) b.setAttribute("data-variant", variante);
    if (icone) b.append(icone);
    b.append(el("span", null, texte));
    b.addEventListener("click", action);
    return b;
  };
  const champTexte = (libelle, type, action) => {
    const etiquette = el("label", "champ");
    const saisie = el(type === "textarea" ? "textarea" : "input", "champ-saisie");
    if (type === "textarea") saisie.rows = 4; else saisie.type = type;
    saisie.addEventListener("input", () => action(saisie.value));
    etiquette.append(el("span", "champ-libelle", libelle), saisie);
    return [etiquette, saisie];
  };
  const majValeur = (saisie, valeur) => {
    if (saisie !== doc.activeElement && saisie.value !== valeur) saisie.value = valeur;
  };

  // ------------------------------------------------ tête : nouvelle étude, import
  const plus = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
  plus.setAttribute("viewBox", "0 0 20 20");
  plus.setAttribute("aria-hidden", "true");
  const trait = doc.createElementNS("http://www.w3.org/2000/svg", "path");
  trait.setAttribute("d", PLUS);
  trait.setAttribute("fill", "none");
  trait.setAttribute("stroke", "currentColor");
  trait.setAttribute("stroke-width", "1.6");
  trait.setAttribute("stroke-linecap", "round");
  plus.append(trait);
  const fichier = el("input");
  fichier.type = "file";
  fichier.accept = ".json,application/json";
  fichier.multiple = true;
  fichier.hidden = true;
  fichier.addEventListener("change", () => {
    const liste = [...fichier.files];
    fichier.value = "";
    for (const f of liste) actions.importer(f);
  });
  const tete = el("div", "etudes-tete");
  tete.append(bouton("Nouvelle étude", null, () => actions.nouvelle(), plus), bouton("Importer", "secondaire", () => fichier.click()), fichier);

  const vide = el("p", "etudes-vide", "Aucune étude. Créez-en une, ou importez un fichier .etude.json.");
  const liste = el("ul", "etudes-liste");
  liste.setAttribute("aria-label", "Études");

  // ------------------------------------------------ coordonnées de l'architecte (section repliable)
  const reglagesCorps = el("div", "etudes-reglages-corps");
  reglagesCorps.id = "etudes-reglages-corps";
  reglagesCorps.hidden = true;
  const reglagesBouton = el("button", "btn");
  reglagesBouton.type = "button";
  reglagesBouton.setAttribute("data-variant", "discret");
  reglagesBouton.setAttribute("aria-expanded", "false");
  reglagesBouton.setAttribute("aria-controls", reglagesCorps.id);
  reglagesBouton.append(el("span", null, "Vos coordonnées"), chevron(doc));
  reglagesBouton.addEventListener("click", () => {
    const ouvrir = reglagesBouton.getAttribute("aria-expanded") !== "true";
    reglagesBouton.setAttribute("aria-expanded", String(ouvrir));
    reglagesCorps.hidden = !ouvrir;
  });
  const saisiesArchitecte = {};
  for (const [nom, libelle, type] of CHAMPS_ARCHITECTE) {
    const [etiquette, saisie] = champTexte(libelle, type, v => actions.reglage(nom, v));
    saisiesArchitecte[nom] = saisie;
    reglagesCorps.append(etiquette);
  }
  const logoSaisie = el("input");
  logoSaisie.type = "file";
  logoSaisie.accept = "image/*";
  logoSaisie.hidden = true;
  logoSaisie.addEventListener("change", () => {
    const f = logoSaisie.files[0];
    logoSaisie.value = "";
    if (f) actions.logo(f);
  });
  const logoApercu = el("img", "etudes-logo");
  logoApercu.alt = "Logo";
  logoApercu.hidden = true;
  const logo = el("div", "etudes-logo-ligne");
  logo.append(bouton("Choisir un logo", "secondaire", () => logoSaisie.click()), logoSaisie, logoApercu);
  reglagesCorps.append(logo);
  const reglagesTitre = el("h2", "etudes-reglages-titre");
  reglagesTitre.append(reglagesBouton);
  const reglages = el("section", "etudes-reglages");
  reglages.append(reglagesTitre, reglagesCorps);

  conteneur.replaceChildren(tete, vide, liste, reglages);

  // ------------------------------------------------ lignes
  const lignes = new Map(); // id -> { li, ligne, nom, detail, corps, refs }

  function creerLigne(id) {
    const li = el("li", "etude");
    li.setAttribute("data-id", id);
    const ligne = el("button", "etude-ligne");
    ligne.type = "button";
    ligne.setAttribute("aria-expanded", "false");
    ligne.setAttribute("aria-controls", `etude-corps-${id}`);
    const texte = el("span", "etude-texte");
    const nom = el("span", "etude-nom");
    const detail = el("span", "etude-detail");
    texte.append(nom, detail);
    ligne.append(texte, chevron(doc));
    ligne.addEventListener("click", () => actions.ouvrir(ligne.getAttribute("aria-expanded") === "true" ? null : id));
    const corps = el("div", "etude-corps");
    corps.id = `etude-corps-${id}`;
    corps.hidden = true;
    const refs = remplirCorps(corps, id);
    li.append(ligne, corps);
    return { li, ligne, nom, detail, corps, refs };
  }

  function remplirCorps(corps, id) {
    const champs = {};
    const blocChamps = el("div", "etude-champs");
    for (const [nom, libelle] of CHAMPS) {
      const [etiquette, saisie] = champTexte(libelle, nom === "programme" ? "textarea" : "text", v => actions.champ(id, nom, v));
      champs[nom] = saisie;
      blocChamps.append(etiquette);
    }

    const emprise = el("div", "etude-emprise");
    const segments = el("div", "segments");
    segments.setAttribute("role", "radiogroup");
    segments.setAttribute("aria-label", "Emprise");
    const modes = {};
    for (const [valeur, libelle] of MODES) {
      const choix = el("input");
      choix.type = "radio";
      choix.name = `mode-${id}`;
      choix.id = `mode-${id}-${valeur}`;
      choix.value = valeur;
      choix.addEventListener("change", () => { if (choix.checked) actions.mode(valeur); });
      const etiquette = el("label");
      etiquette.htmlFor = choix.id;
      etiquette.append(el("span", null, libelle));
      segments.append(choix, etiquette);
      modes[valeur] = choix;
    }
    const modifier = bouton("Modifier l'emprise", "secondaire", () => actions.edition());
    modifier.classList.add("etude-modifier");
    modifier.setAttribute("aria-pressed", "false");
    const edition = el("div", "etude-edition");
    edition.append(bouton("Annuler", "secondaire", () => actions.annuler()), bouton("Effacer", "secondaire", () => actions.effacer()));
    const resume = el("p", "etude-resume");
    resume.setAttribute("aria-live", "polite");
    emprise.append(segments, modifier, edition, resume);

    const fichiers = el("div", "etude-actions");
    fichiers.append(bouton("Exporter", "secondaire", () => actions.exporter(id)), bouton("Supprimer", "secondaire", () => actions.supprimer(id)));

    corps.append(blocChamps, emprise, fichiers);
    return { champs, modes, modifier, libelleModifier: modifier.lastChild, edition, resume };
  }

  function rendre({ etudes, ouverte, edition, reglages: r, resumes }) {
    const ids = new Set(etudes.map(e => e.id));
    for (const id of [...lignes.keys()]) if (!ids.has(id)) lignes.delete(id);
    for (const e of etudes) {
      if (!lignes.has(e.id)) lignes.set(e.id, creerLigne(e.id));
      const l = lignes.get(e.id);
      const ouverteIci = e.id === ouverte;
      l.nom.textContent = e.nom.trim() || "Étude sans nom";
      l.detail.textContent = detailEtude(e);
      l.ligne.setAttribute("aria-expanded", String(ouverteIci));
      l.corps.hidden = !ouverteIci;
      const { champs, modes, modifier, edition: blocEdition, resume } = l.refs;
      for (const [nom] of CHAMPS) majValeur(champs[nom], nom === "communes" ? texteCommunes(e.communes) : e[nom]);
      for (const [valeur] of MODES) modes[valeur].checked = e.mode === valeur;
      const enEdition = ouverteIci && edition;
      l.refs.libelleModifier.textContent = enEdition ? "Terminer" : "Modifier l'emprise";
      modifier.setAttribute("aria-pressed", String(enEdition));
      blocEdition.hidden = !enEdition;
      // Zone aria-live : réécrite seulement si le texte change, sinon relue à chaque frappe.
      const texteResume = resumes[e.id] ?? "";
      if (resume.textContent !== texteResume) resume.textContent = texteResume;
    }
    // Les lignes ne bougent que si l'ordre change (création, import, suppression) : un élément déplacé
    // perd le focus.
    const voulues = etudes.map(e => lignes.get(e.id).li);
    const actuelles = [...liste.children];
    if (voulues.length !== actuelles.length || voulues.some((li, i) => li !== actuelles[i])) liste.replaceChildren(...voulues);
    vide.hidden = etudes.length > 0;

    for (const [nom] of CHAMPS_ARCHITECTE) majValeur(saisiesArchitecte[nom], r[nom]);
    logoApercu.hidden = !r.logo;
    if (r.logo && logoApercu.src !== r.logo) logoApercu.src = r.logo;
  }

  function focaliser(id) {
    const saisie = lignes.get(id)?.refs.champs.nom;
    saisie?.focus();
    saisie?.select?.();
  }

  return { rendre, focaliser };
}
