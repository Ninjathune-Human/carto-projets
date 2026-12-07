// Fiche du point touché : rendu, dans sa fenêtre posée sur la carte, de ce qui a été lu en un point de la carte
// (zone et prescriptions du PLUm, parcelle du cadastre, éléments de chaque carte lue). Sans ArcGIS. Les
// éléments sont créés par le document du conteneur (ownerDocument), ce qui permet de tester en Node
// avec un DOM factice.

import { CALQUES } from "./calques.js";
import { textePrescription } from "./plum.js";
import { CONTRAINTES } from "./patrimoine.js";
import { CONTRAINTES_SERVITUDES } from "./servitudes.js";
import { CONTRAINTES_RISQUES } from "./risques.js";
import { CONTRAINTES_NATURE } from "./nature.js";
import { CONTRAINTES_POLLUTIONS } from "./pollutions.js";
import { CONTRAINTES_BRUIT } from "./bruit.js";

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

/** Libellé, contrainte et lien éventuel d'un type d'élément ; undefined pour un type inconnu. */
export const texteType = (type) => CONTRAINTES[type] ?? CONTRAINTES_SERVITUDES[type] ?? CONTRAINTES_RISQUES[type] ?? CONTRAINTES_NATURE[type] ?? CONTRAINTES_POLLUTIONS[type] ?? CONTRAINTES_BRUIT[type];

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
    const titre = noeud("h2", "fiche-titre", "Au point touché");
    titre.id = "fiche-titre"; // nomme la fenêtre de la fiche (aria-labelledby dans index.html)
    bloc.append(titre, bouton);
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
    const prescriptions = plum.prescriptions.length ? plum.prescriptions.map((p) => ligne(textePrescription(p))) : [vide("Aucune prescription")];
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

  // Un élément : sa ligne (libellé, numéro, nom, lien vers sa fiche si son type en prévoit un) puis son
  // détail éventuel. Type inconnu : ignoré.
  function ligneElement({ type, numero, nom, detail, url }) {
    const l = noeud("p", "fiche-ligne fiche-element");
    l.append(noeud("span", "fiche-element-type", texteType(type).libelle));
    if (numero) l.append(noeud("span", "fiche-element-numero", ` n°\u00a0${numero}`));
    if (nom) l.append(noeud("span", "fiche-element-nom", `, ${nom}`));
    if (url && texteType(type).lien) {
      const lien = noeud("a", "fiche-lien", texteType(type).lien);
      lien.href = url;
      lien.target = "_blank";
      lien.rel = "noopener";
      l.append(lien);
    }
    return detail ? [l, noeud("p", "fiche-ligne fiche-detail", detail)] : [l];
  }

  // La contrainte suit le dernier élément de chaque suite d'éléments qui portent le même texte de contrainte.
  function rubriqueCarte(calque, lu) {
    if (lu.erreur) return erreurSeule(`${calque.nom} injoignable`);
    const connus = lu.elements.filter((e) => texteType(e.type));
    const lignes = connus.flatMap((e, i) => {
      const suite = ligneElement(e);
      if ((connus[i + 1] && texteType(connus[i + 1].type).contrainte) !== texteType(e.type).contrainte) suite.push(noeud("p", "fiche-ligne fiche-contrainte", texteType(e.type).contrainte));
      return suite;
    });
    if (!lignes.length) lignes.push(vide(calque.vide));
    if (calque.couverture) lignes.push(noeud("p", "fiche-ligne fiche-mention", `Donnée disponible à ${calque.couverture}.`));
    return rubrique(calque.nom, ...lignes, noeud("p", "fiche-ligne fiche-mention", calque.mention));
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
      for (const calque of CALQUES) {
        const lu = resultat[calque.id];
        if (!lu) continue;
        if (calque.id === "plum") blocs.push(...rubriquesPlum(lu));
        else if (calque.id === "cadastre") blocs.push(rubriqueParcelle(lu));
        else if (calque.classer) blocs.push(rubriqueCarte(calque, lu));
        else if (calque.mention) blocs.push(rubrique(calque.nom, noeud("p", "fiche-ligne fiche-mention", calque.mention)));
      }
      montrer(...blocs);
    },
    vider() {
      conteneur.replaceChildren();
      conteneur.hidden = true;
    },
  };
}
