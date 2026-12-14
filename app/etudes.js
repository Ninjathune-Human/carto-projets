// Panneau de la vue Études : liste des études, étude ouverte dépliée (champs, emprise, fichiers) et
// coordonnées de l'architecte. Sans ArcGIS ; les éléments sont créés par le document du conteneur
// (ownerDocument), ce qui permet de tester ce module en Node avec un DOM factice.

import { chevron } from "./panneau.js";
import { texteCommunes, detailEtude, libelleEmprise } from "./etude.js";
import { texteType } from "./fiche.js";
import { textePrescription } from "./plum.js";

const CHAMPS = [["nom", "Nom"], ["client", "Client"], ["adresse", "Adresse"], ["communes", "Commune(s)"], ["programme", "Programme"]];
const CHAMPS_ARCHITECTE = [["nom", "Nom", "text"], ["agence", "Agence", "text"], ["adresse", "Adresse", "text"], ["telephone", "Téléphone", "tel"], ["courriel", "Courriel", "email"]];
const MODES = [["dessin", "Dessiner"], ["parcelles", "Parcelles"]];
const PLUS = "M10 4v12M4 10h12";
const ETATS = { releve: "Contrainte relevée", "a-verifier": "À vérifier", rien: "Rien à signaler", injoignable: "Injoignable", "hors-couverture": "Donnée absente ici" };

/**
 * Crée le panneau dans `conteneur`. actions : nouvelle(), ouvrir(id | null), champ(id, nom, valeur),
 * mode(valeur), edition(), lire(id), produire(id), annulerProduction(id), exporter(id),
 * importer(fichier), supprimer(id), reglage(nom, valeur), logo(fichier).
 * Rend { rendre(etat), focaliser(id) } ; etat : { etudes (ordre d'affichage), ouverte (id ou null),
 * edition (booléen), reglages, resumes ({ [id]: texte }), lectures ({ [id]: { statut: "lecture" | "faite" |
 * "echec", synthese } }, synthese de syntheseEnjeux), productions ({ [id]: { etape } } : une production à la
 * fois) }. rendre met à jour sur place : un champ qui a le focus garde sa saisie, et la commande de l'emprise
 * (« Dessiner l'emprise », « Choisir les parcelles », « Modifier l'emprise » ou « Terminer ») reste le même
 * élément ; l'emprise elle-même se retouche sur la carte. Une étude ouverte, de haut en bas : l'emprise, les
 * champs, la note (seule action principale), la synthèse de la lecture et « Relire les cartes », puis le
 * fichier d'étude et la suppression, discrets.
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
  tete.append(bouton("Nouvelle étude", null, () => actions.nouvelle(), plus), bouton("Ouvrir un fichier d'étude", "secondaire", () => fichier.click()), fichier);

  const vide = el("p", "etudes-vide", "Aucune étude. Créez-en une, ou ouvrez un fichier .etude.json.");

  // ------------------------------------------------ liste des études (section repliable)
  // Repliée par défaut ; une étude qui s'ouvre la déplie ; la replier referme l'étude ouverte.
  const liste = el("ul", "etudes-liste");
  liste.id = "etudes-liste";
  liste.setAttribute("aria-label", "Études");
  liste.hidden = true;
  const nombreEtudes = el("span", "etudes-nombre");
  const listeBouton = el("button", "btn");
  listeBouton.type = "button";
  listeBouton.setAttribute("data-variant", "discret");
  listeBouton.setAttribute("aria-expanded", "false");
  listeBouton.setAttribute("aria-controls", liste.id);
  const listeLibelle = el("span", "etudes-liste-libelle");
  listeLibelle.append(el("span", "etudes-liste-nom", "Études"), nombreEtudes);
  listeBouton.append(listeLibelle, chevron(doc));
  let ouverteRendue = null; // étude ouverte au dernier rendu : seule une nouvelle ouverture déplie la liste
  function deplierListe(ouvrir) {
    listeBouton.setAttribute("aria-expanded", String(ouvrir));
    liste.hidden = !ouvrir;
  }
  listeBouton.addEventListener("click", () => {
    const ouvrir = liste.hidden;
    deplierListe(ouvrir);
    if (!ouvrir && ouverteRendue) actions.ouvrir(null);
  });
  const listeTitre = el("h2", "etudes-liste-titre");
  listeTitre.append(listeBouton);
  const sectionListe = el("section", "etudes-section");
  sectionListe.append(listeTitre, liste);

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

  conteneur.replaceChildren(tete, vide, sectionListe, reglages);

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
    const modifier = bouton("", "secondaire", () => actions.edition());
    modifier.classList.add("etude-modifier");
    modifier.setAttribute("aria-pressed", "false");
    const resume = el("p", "etude-resume");
    resume.setAttribute("aria-live", "polite");
    emprise.append(segments, modifier, resume);

    // La note, seule action principale, sur sa ligne ; avancement de la production et synthèse dessous : ni
    // l'un ni l'autre ne la déplace. La lecture part seule (appli) : « Relire les cartes » ne paraît qu'après.
    const produire = bouton("Produire la note Word", null, () => actions.produire(id));
    const note = el("div", "etude-note");
    note.append(produire);
    const production = el("div", "etude-production");
    production.hidden = true;
    const etape = el("p", "etude-production-etape");
    etape.setAttribute("aria-live", "polite");
    production.append(etape, bouton("Interrompre", "secondaire", () => actions.annulerProduction(id)));
    const lecture = el("div", "etude-lecture");
    lecture.setAttribute("aria-live", "polite");
    const relire = bouton("Relire les cartes", "discret", () => actions.lire(id));
    relire.classList.add("etude-relire");
    relire.hidden = true;

    // Fichier d'étude et suppression : à part de la note, en bas.
    const fichiers = el("div", "etude-fichier");
    fichiers.append(bouton("Enregistrer l'étude (fichier)", "discret", () => actions.exporter(id)), bouton("Supprimer l'étude", "discret", () => actions.supprimer(id)));

    corps.append(emprise, blocChamps, note, production, lecture, relire, fichiers);
    return {
      champs, modes, modifier, libelleModifier: modifier.lastChild, resume,
      relire, lecture, lectureRendue: null, produire, production, etape,
    };
  }

  // Lignes d'une carte dans la synthèse : éléments (libellé, numéro, nom, « à moins de 1 km »), zones et
  // prescriptions du PLUm, ou son état s'il n'y a rien à montrer.
  function lignesCarte({ nom, etat, couverture, reserve, resultat, remarque }) {
    const limite = couverture ? `donnée disponible à ${couverture}` : reserve ?? "";
    if (etat === "a-verifier") return [el("p", "enjeu-carte", `${nom} : ${remarque}`)];
    if (etat === "hors-couverture") return [el("p", "enjeu-carte", `${nom} : ${limite}`)];
    if (etat === "rien") return [el("p", "enjeu-carte", `${nom} : rien à signaler${limite ? ` (${limite})` : ""}`)];
    if (etat === "injoignable") return [el("p", "enjeu-carte", `${nom} : injoignable`)];
    const lignes = [el("p", "enjeu-carte", nom)];
    if (resultat.zones) {
      for (const z of resultat.zones) lignes.push(el("p", "enjeu-element", [z.code, z.libelle].filter(Boolean).join(" ")));
      for (const pr of resultat.prescriptions) lignes.push(el("p", "enjeu-element", textePrescription(pr)));
      return lignes;
    }
    for (const e of resultat.elements) {
      const t = texteType(e.type);
      if (!t) continue;
      const texte = t.libelle + (e.numero ? ` n°\u00a0${e.numero}` : "") + (e.nom ? `, ${e.nom}` : "") + (e.proche ? " (à moins de 1 km)" : "");
      lignes.push(el("p", "enjeu-element", texte));
      if (e.detail) lignes.push(el("p", "enjeu-detail", e.detail));
    }
    return lignes;
  }

  // Synthèse par enjeu : une ligne repliable par enjeu (intitulé, état), ses cartes au dépli.
  function rendreSynthese(conteneurLecture, idEtude, synthese) {
    const liste = el("ul", "enjeux");
    for (const enjeu of synthese) {
      const li = el("li", "enjeu");
      const corps = el("div", "enjeu-corps");
      corps.id = `enjeu-${idEtude}-${enjeu.id}`;
      corps.hidden = true;
      for (const c of enjeu.cartes) corps.append(...lignesCarte(c));
      const ligne = el("button", "enjeu-ligne");
      ligne.type = "button";
      ligne.setAttribute("data-etat", enjeu.etat);
      ligne.setAttribute("aria-expanded", "false");
      ligne.setAttribute("aria-controls", corps.id);
      const texte = el("span", "enjeu-texte");
      texte.append(el("span", "enjeu-nom", enjeu.intitule), el("span", "enjeu-etat", ETATS[enjeu.etat]));
      ligne.append(texte, chevron(doc));
      ligne.addEventListener("click", () => {
        const ouvrir = ligne.getAttribute("aria-expanded") !== "true";
        ligne.setAttribute("aria-expanded", String(ouvrir));
        corps.hidden = !ouvrir;
      });
      li.append(ligne, corps);
      liste.append(li);
    }
    conteneurLecture.replaceChildren(liste);
  }

  function rendre({ etudes, ouverte, edition, reglages: r, resumes, lectures = {}, productions = {} }) {
    const productionEnCours = Object.keys(productions).length > 0;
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
      const { champs, modes, modifier, resume } = l.refs;
      for (const [nom] of CHAMPS) majValeur(champs[nom], nom === "communes" ? texteCommunes(e.communes) : e[nom]);
      for (const [valeur] of MODES) modes[valeur].checked = e.mode === valeur;
      const enEdition = ouverteIci && edition;
      l.refs.libelleModifier.textContent = libelleEmprise(e, enEdition);
      modifier.setAttribute("aria-pressed", String(enEdition));
      // Zone aria-live : réécrite seulement si le texte change, sinon relue à chaque frappe.
      const texteResume = resumes[e.id] ?? "";
      if (resume.textContent !== texteResume) resume.textContent = texteResume;
      const lu = lectures[e.id] ?? null;
      const enLecture = lu?.statut === "lecture";
      const enProduction = productions[e.id] ?? null;
      l.refs.relire.hidden = lu?.statut !== "faite" && lu?.statut !== "echec";
      l.refs.relire.setAttribute("aria-disabled", String(Boolean(enProduction)));
      // Une lecture en cours ne bloque pas la note : la production l'attend.
      l.refs.produire.setAttribute("aria-disabled", String(!e.emprise.length || productionEnCours));
      l.refs.produire.setAttribute("aria-busy", String(Boolean(enProduction)));
      l.refs.production.hidden = !enProduction;
      const texteEtape = enProduction?.etape ?? "";
      if (l.refs.etape.textContent !== texteEtape) l.refs.etape.textContent = texteEtape;
      // Synthèse reconstruite seulement quand la lecture change : les enjeux dépliés le restent.
      if (lu !== l.refs.lectureRendue) {
        l.refs.lectureRendue = lu;
        if (lu?.statut === "faite") rendreSynthese(l.refs.lecture, e.id, lu.synthese);
        else {
          const texte = enLecture ? "Lecture des cartes…" : lu?.statut === "echec" ? "Cartes non lues" : null;
          l.refs.lecture.replaceChildren(...(texte ? [el("p", "etude-lecture-attente", texte)] : []));
        }
      }
    }
    // Les lignes ne bougent que si l'ordre change (création, import, suppression) : un élément déplacé
    // perd le focus.
    const voulues = etudes.map(e => lignes.get(e.id).li);
    const actuelles = [...liste.children];
    if (voulues.length !== actuelles.length || voulues.some((li, i) => li !== actuelles[i])) liste.replaceChildren(...voulues);
    vide.hidden = etudes.length > 0;
    sectionListe.hidden = etudes.length === 0;
    nombreEtudes.textContent = String(etudes.length);
    if (ouverte && ouverte !== ouverteRendue) deplierListe(true);
    ouverteRendue = ouverte;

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
