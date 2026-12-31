// Fiche du point touché : rendu, dans sa fenêtre posée sur la carte, de ce qui a été lu en un point de la carte
// (zone et prescriptions du PLUm, parcelle du cadastre, éléments de chaque carte lue, principales règles des
// zones qui ont leur fiche de règlement). Sans ArcGIS. Les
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
import { cleZone, ficheReglement, ficheZonesPlum, reglesDeZone } from "./reglements.js";
import { chevron } from "./panneau.js";
import { lignesParcellePlum, MENTION_PARCELLES_PLUM } from "./parcelles-plum.js";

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

const TEXTE_DEFAUT = "Aucune carte allumée : le PLUm et le cadastre sont lus par défaut.";
const TEXTE_SANS_SPECIFICITES = "Spécificités locales de la commune non reprises : voir le règlement.";
// Phrase terminée par un seul point.
const phrase = (t) => t.trim().replace(/[\s.;]+$/, "") + ".";

/**
 * Fiche dans `conteneur` : { lecture(), afficher(resultat, { defaut }), vider() }.
 * `fermer` est appelé par le bouton « Fermer la fiche », `toutLire(actif)` par l'interrupteur « Lire toutes
 * les cartes », qui garde sa place sous le titre. Allumé, les cartes sans élément sont réunies en une ligne,
 * « Rien de relevé ici ». `defaut` : mention des cartes lues par défaut, faute de carte allumée.
 */
export function creerFiche(conteneur, { fermer, toutLire = () => {} }) {
  const doc = conteneur.ownerDocument;
  let tout = false;
  let numeroRegles = 0; // identifiants des corps de règles (aria-controls)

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

  // Interrupteur de la liste des cartes (app/panneau.js), créé une fois : le même élément est reposé à chaque rendu.
  const bascule = noeud("button", "carte-ligne fiche-tout");
  bascule.type = "button";
  bascule.setAttribute("role", "switch");
  bascule.setAttribute("aria-checked", "false");
  const pastille = noeud("span", "interrupteur");
  pastille.setAttribute("aria-hidden", "true");
  bascule.append(noeud("span", "carte-nom", "Lire toutes les cartes"), pastille);
  function basculer(actif) {
    tout = actif;
    bascule.setAttribute("aria-checked", String(actif));
  }
  bascule.addEventListener("click", () => {
    basculer(!tout);
    toutLire(tout);
  });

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

  // Principales règles d'une zone qui a sa fiche de règlement (app/reglements.js), repliées sous sa ligne :
  // sens de la zone (`sens`, pour un PPR dont la ligne ne le dit pas), règles par sujet, obligations, réserve
  // éventuelle, puis le document de référence et son lien.
  function blocRegles(fiche, code, { sens = false, reserve = "" } = {}) {
    const { sens: texteSens, lignes, obligations } = reglesDeZone(fiche, code);
    const corps = noeud("div", "fiche-regles-corps");
    corps.id = `fiche-regles-${++numeroRegles}`;
    corps.hidden = true;
    if (sens) corps.append(noeud("p", "fiche-ligne fiche-sens", `Zone ${code} : ${texteSens}`));
    const liste = noeud("dl", "fiche-regles-liste");
    for (const { sujet, parties } of lignes) {
      const dd = noeud("dd");
      for (const { lieu, items } of parties) {
        if (lieu) dd.append(noeud("p", "fiche-regles-lieu", lieu));
        dd.append(...items.map((t) => noeud("p", "fiche-regles-item", t)));
      }
      liste.append(noeud("dt", "", sujet), dd);
    }
    corps.append(liste);
    if (obligations.length) {
      const ul = noeud("ul", "fiche-regles-obligations");
      ul.append(...obligations.map((o) => noeud("li", "", o)));
      corps.append(noeud("h4", "fiche-regles-titre", "Obligations"), ul);
    }
    if (reserve) corps.append(noeud("p", "fiche-ligne fiche-mention", reserve));
    const source = noeud("p", "fiche-ligne fiche-mention", `${phrase(`D'après le ${fiche.nomCourt}, ${fiche.approbation}`)} ${phrase(fiche.reserve ?? "Le règlement fait seul foi")} `);
    const lien = noeud("a", "fiche-lien", fiche.lienLibelle ?? "Règlement");
    lien.href = fiche.lien;
    lien.target = "_blank";
    lien.rel = "noopener";
    source.append(lien);
    corps.append(source);
    const bouton = noeud("button", "fiche-regles-bouton");
    bouton.type = "button";
    bouton.setAttribute("aria-expanded", "false");
    bouton.setAttribute("aria-controls", corps.id);
    bouton.append(noeud("span", "", "Principales règles"), chevron(doc));
    bouton.addEventListener("click", () => {
      corps.hidden = !corps.hidden;
      bouton.setAttribute("aria-expanded", String(!corps.hidden));
    });
    const bloc = noeud("div", "fiche-regles");
    bloc.append(bouton, corps);
    return bloc;
  }

  // Zones du PLUm : règles des sous-zones qui ont leur fiche, avec les spécificités locales de la commune du
  // point quand le règlement les donne pour elle.
  function rubriquesPlum(plum) {
    if (plum.erreur) return [erreurSeule("PLUm injoignable")];
    const { fiche, codes, sansSpecificites } = ficheZonesPlum(plum.zones.map((z) => z.code), plum.commune ? [{ code: plum.commune, nom: "" }] : []);
    const reserve = sansSpecificites === null || sansSpecificites.length ? TEXTE_SANS_SPECIFICITES : "";
    const zones = plum.zones.length
      ? plum.zones.flatMap((z) => [ligneZone(z), ...(codes.includes(z.code) ? [blocRegles(fiche, z.code, { reserve })] : [])])
      : [vide("Aucune zone")];
    const prescriptions = plum.prescriptions.length ? plum.prescriptions.map((p) => ligne(textePrescription(p))) : [vide("Aucune prescription")];
    return [rubrique("Zone", ...zones), rubrique("Prescriptions", ...prescriptions), ...(plum.parcelles?.length ? [rubriqueDonnees(plum.parcelles)] : [])];
  }

  // Données du PLUm par parcelle publiées par la Métropole : par parcelle, zonage puis valeurs lues, la
  // mention indicative et le lien vers la fiche de la parcelle du Géoportail de l'urbanisme.
  function rubriqueDonnees(parcelles) {
    const parties = parcelles.flatMap((p) => {
      const liste = noeud("dl", "fiche-regles-liste");
      for (const [sujet, valeur] of [["Zonage", p.zonage], ...lignesParcellePlum(p)].filter(([, v]) => v)) {
        liste.append(noeud("dt", "", sujet), noeud("dd", "", valeur));
      }
      const titre = noeud("p", "fiche-ligne fiche-zone");
      titre.append(noeud("span", "fiche-libelle", `Section ${p.section} n° ${p.numero}`));
      if (p.gpu) {
        const lien = noeud("a", "fiche-lien", "Géoportail");
        lien.href = p.gpu;
        lien.target = "_blank";
        lien.rel = "noopener";
        titre.append(lien);
      }
      return [titre, liste];
    });
    return rubrique("Données de la parcelle", ...parties, noeud("p", "fiche-ligne fiche-mention", MENTION_PARCELLES_PLUM));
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
  // Une zone de PPR que sa fiche de règlement connaît a ses principales règles sous sa ligne.
  function rubriqueCarte(calque, lu) {
    if (lu.erreur) return erreurSeule(`${calque.nom} injoignable`);
    const connus = lu.elements.filter((e) => texteType(e.type));
    const lignes = connus.flatMap((e, i) => {
      const suite = ligneElement(e);
      const fiche = e.ppr ? ficheReglement(e.ppr) : null;
      if (fiche?.zones[cleZone(fiche, e)]) suite.push(blocRegles(fiche, cleZone(fiche, e), { sens: true }));
      if ((connus[i + 1] && texteType(connus[i + 1].type).contrainte) !== texteType(e.type).contrainte) suite.push(noeud("p", "fiche-ligne fiche-contrainte", texteType(e.type).contrainte));
      return suite;
    });
    if (!lignes.length) lignes.push(vide(calque.vide));
    if (calque.couverture) lignes.push(noeud("p", "fiche-ligne fiche-mention", `Donnée disponible à ${calque.couverture}.`));
    return rubrique(calque.nom, ...lignes, noeud("p", "fiche-ligne fiche-mention", calque.mention));
  }

  // L'interrupteur reposé perd le focus : il lui est rendu.
  function montrer(...contenu) {
    const focus = doc.activeElement === bascule;
    conteneur.replaceChildren(entete(), bascule, ...contenu);
    conteneur.hidden = false;
    if (focus) bascule.focus({ preventScroll: true });
  }

  return {
    lecture() {
      montrer(noeud("p", "fiche-lecture", "Lecture…"));
    },
    afficher(resultat, { defaut = false } = {}) {
      const blocs = [];
      const sansElement = []; // toutes les cartes lues : noms de celles qui n'ont rien, réunis à la fin
      for (const calque of CALQUES) {
        const lu = resultat[calque.id];
        if (!lu) continue;
        if (calque.id === "plum") blocs.push(...rubriquesPlum(lu));
        else if (calque.id === "cadastre") blocs.push(rubriqueParcelle(lu));
        else if (calque.classer && tout && !lu.erreur && !lu.elements.some((e) => texteType(e.type))) {
          sansElement.push(calque.couverture ? `${calque.nom} (${calque.couverture})` : calque.nom);
        } else if (calque.classer) blocs.push(rubriqueCarte(calque, lu));
        else if (calque.mention) blocs.push(rubrique(calque.nom, noeud("p", "fiche-ligne fiche-mention", calque.mention)));
      }
      if (sansElement.length) blocs.push(rubrique("Rien de relevé ici", ligne(sansElement.join(", "))));
      if (defaut) blocs.push(noeud("p", "fiche-ligne fiche-mention", TEXTE_DEFAUT));
      montrer(...blocs);
    },
    vider() {
      basculer(false);
      conteneur.replaceChildren();
      conteneur.hidden = true;
    },
  };
}
