// Fiche du point touché : rendu, dans le panneau latéral, de ce qui a été lu en un point de la carte
// (zone et prescriptions du PLUm, parcelle du cadastre, protections patrimoniales). Sans ArcGIS. Les
// éléments sont créés par le document du conteneur (ownerDocument), ce qui permet de tester en Node
// avec un DOM factice.

import { CONTRAINTES } from "./patrimoine.js";

const FORMAT_NOMBRE = new Intl.NumberFormat("fr");
const ESPACE_SVG = "http://www.w3.org/2000/svg";

/**
 * Texte d'une parcelle : { reference, contenance }, par exemple « section LA n° 51 » et « 745 m² ».
 * `contenance` vaut null quand la contenance n'est pas un nombre.
 */
export function texteParcelle({ section, numero, contenance }) {
  return {
    reference: section ? `section ${section} n° ${numero}` : `n° ${numero}`,
    contenance: typeof contenance === "number" && Number.isFinite(contenance) ? `${FORMAT_NOMBRE.format(contenance)} m²` : null,
  };
}

/**
 * Fiche dans `conteneur` : { lecture(), afficher(resultat), vider() }.
 * `fermer` est appelé par le bouton « Fermer la fiche ».
 */
export function creerFiche(conteneur, { fermer }) {
  const doc = conteneur.ownerDocument;

  function noeud(balise, classe, texte) {
    const el = doc.createElement(balise);
    if (classe) el.className = classe;
    if (texte !== undefined) el.textContent = texte;
    return el;
  }

  function entete() {
    const bloc = noeud("div", "fiche-entete");
    const bouton = noeud("button", "btn");
    bouton.type = "button";
    bouton.setAttribute("data-variant", "discret");
    bouton.setAttribute("aria-label", "Fermer la fiche");
    bouton.setAttribute("title", "Fermer la fiche");
    const svg = doc.createElementNS(ESPACE_SVG, "svg");
    svg.setAttribute("viewBox", "0 0 20 20");
    svg.setAttribute("aria-hidden", "true");
    const trait = doc.createElementNS(ESPACE_SVG, "path");
    trait.setAttribute("d", "M5.5 5.5l9 9m0-9l-9 9");
    trait.setAttribute("fill", "none");
    trait.setAttribute("stroke", "currentColor");
    trait.setAttribute("stroke-width", "1.6");
    trait.setAttribute("stroke-linecap", "round");
    trait.setAttribute("stroke-linejoin", "round");
    svg.append(trait);
    bouton.append(svg);
    bouton.addEventListener("click", () => fermer());
    bloc.append(noeud("h2", "fiche-titre", "Au point touché"), bouton);
    return bloc;
  }

  const rubrique = (titre, ...lignes) => {
    const bloc = noeud("section", "fiche-rubrique");
    bloc.append(noeud("h3", "fiche-rubrique-titre", titre), ...lignes);
    return bloc;
  };

  const ligne = texte => noeud("p", "fiche-ligne", texte);
  const vide = texte => noeud("p", "fiche-ligne fiche-vide", texte);

  function ligneZone({ code, libelle, url }) {
    const l = noeud("p", "fiche-ligne fiche-zone");
    l.append(noeud("span", "fiche-code", code), noeud("span", "fiche-libelle", libelle));
    if (url) {
      const lien = noeud("a", "fiche-lien", "Règlement");
      lien.href = url;
      lien.target = "_blank";
      lien.rel = "noopener";
      l.append(lien);
    }
    return l;
  }

  function rubriquesPlum(plum) {
    if (plum.erreur) return [erreurSeule("PLUm injoignable")];
    const zones = plum.zones.length ? plum.zones.map(ligneZone) : [vide("Aucune zone")];
    const prescriptions = plum.prescriptions.length ? plum.prescriptions.map(ligne) : [vide("Aucune prescription")];
    return [rubrique("Zone", ...zones), rubrique("Prescriptions", ...prescriptions)];
  }

  // Un échec de service remplace les rubriques par une seule ligne, sans titre de rubrique.
  function erreurSeule(texte) {
    const bloc = noeud("section", "fiche-rubrique fiche-erreur");
    bloc.append(vide(texte));
    return bloc;
  }

  function rubriqueParcelle(cadastre) {
    if (cadastre.erreur) return erreurSeule("Cadastre injoignable");
    if (!cadastre.parcelle) return rubrique("Parcelle", vide("Aucune parcelle"));
    const { reference, contenance } = texteParcelle(cadastre.parcelle);
    return rubrique("Parcelle", ligne(reference), ...(contenance ? [ligne(contenance)] : []));
  }

  // Une protection : sa ligne (libellé puis nom éventuel) suivie de sa contrainte. Type inconnu : ignoré.
  function lignesProtection({ type, nom }) {
    const texte = CONTRAINTES[type];
    if (!texte) return [];
    const l = noeud("p", "fiche-ligne fiche-protection");
    l.append(noeud("span", "fiche-protection-type", texte.libelle));
    if (nom) l.append(noeud("span", "fiche-protection-nom", ` ${nom}`));
    return [l, noeud("p", "fiche-ligne fiche-contrainte", texte.contrainte)];
  }

  function rubriquePatrimoine(patrimoine) {
    if (patrimoine.erreur) return erreurSeule("Patrimoine injoignable");
    const lignes = patrimoine.protections.flatMap(lignesProtection);
    if (!lignes.length) lignes.push(vide("Aucune protection patrimoniale"));
    return rubrique("Patrimoine", ...lignes, noeud("p", "fiche-ligne fiche-mention", "Indicatif, à confirmer auprès de l'UDAP 06"));
  }

  function montrer(...contenu) {
    conteneur.replaceChildren(entete(), ...contenu);
    conteneur.hidden = false;
  }

  return {
    lecture() {
      montrer(noeud("p", "fiche-lecture", "Lecture…"));
    },
    afficher(resultat) {
      const blocs = [];
      if (resultat.plum) blocs.push(...rubriquesPlum(resultat.plum));
      if (resultat.cadastre) blocs.push(rubriqueParcelle(resultat.cadastre));
      if (resultat.patrimoine) blocs.push(rubriquePatrimoine(resultat.patrimoine));
      montrer(...blocs);
    },
    vider() {
      conteneur.replaceChildren();
      conteneur.hidden = true;
    },
  };
}
