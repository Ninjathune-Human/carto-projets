// Milieux naturels : classement en éléments typés des sites Natura 2000 et des ZNIEFF (flux WFS de la
// Géoplateforme, données PatriNat) et de la continuité écologique de la Métropole (identify du service
// Environnement/Continuite_Ecologique). Module pur, sans ArcGIS ni réseau. app/lecture.js lit les
// services, app/fiche.js affiche le résultat.

import { texte, rangerElements } from "./patrimoine.js";

const INCIDENCES = "Évaluation des incidences Natura 2000 pour les projets figurant sur les listes nationale ou locales (C. env., art. L. 414-4).";
const INVENTAIRE = "Inventaire scientifique, sans portée réglementaire directe : à prendre en compte dans les études d'impact et les documents d'urbanisme.";
const TRAME = "Trame verte et bleue de la Métropole : à prendre en compte dans le projet.";
const FICHE_INPN = "Fiche INPN";

/** Types des milieux naturels : libellé, contrainte et texte du lien éventuel, dans l'ordre d'affichage. */
export const CONTRAINTES_NATURE = {
  "zsc": { libelle: "Site Natura 2000, directive Habitats (ZSC)", contrainte: INCIDENCES, lien: FICHE_INPN },
  "zps": { libelle: "Site Natura 2000, directive Oiseaux (ZPS)", contrainte: INCIDENCES, lien: FICHE_INPN },
  "znieff1": { libelle: "ZNIEFF de type 1", contrainte: INVENTAIRE, lien: FICHE_INPN },
  "znieff2": { libelle: "ZNIEFF de type 2", contrainte: INVENTAIRE, lien: FICHE_INPN },
  "reservoir-coeur": { libelle: "Réservoir de biodiversité, zone cœur", contrainte: TRAME },
  "reservoir-elargi": { libelle: "Réservoir de biodiversité, zone élargie", contrainte: TRAME },
  "corridor-conserver": { libelle: "Corridor écologique à conserver, à moins de 50 m", contrainte: TRAME },
  "corridor-restaurer": { libelle: "Corridor écologique à restaurer, à moins de 50 m", contrainte: TRAME },
};
const ORDRE = Object.keys(CONTRAINTES_NATURE);

const el = (type, numero = "", nom = "", detail = "", url = "") => ({ type, numero, nom, detail, url });
// Adresse de fiche gardée seulement en https (jamais un autre schéma dans un lien de la fiche).
const adresse = (valeur) => { const t = texte(valeur); return t.startsWith("https://") ? t : ""; };
const premiere = (t, haut) => (t ? (haut ? t.charAt(0).toUpperCase() : t.charAt(0).toLowerCase()) + t.slice(1) : "");

// Sites du flux WFS : type de l'élément selon le type WFS (layerId), numéro MNHN, nom et fiche INPN.
function classerSites(resultats, types) {
  const elements = [];
  for (const r of resultats || []) {
    const type = r && types[r.layerId];
    if (!type) continue;
    const a = r.attributes || {};
    elements.push(el(type, texte(a.id_mnhn), texte(a.nom_site), "", adresse(a.url_fiche)));
  }
  return rangerElements(elements, ORDRE);
}

/** Natura 2000 : sites de la directive Habitats (ZSC) et de la directive Oiseaux (ZPS). */
export function classerNatura2000(resultats) {
  return classerSites(resultats, { "patrinat_sic:sic": "zsc", "patrinat_zps:zps": "zps" });
}

/** ZNIEFF de type 1 et de type 2. */
export function classerZnieff(resultats) {
  return classerSites(resultats, { "patrinat_znieff1:znieff1": "znieff1", "patrinat_znieff2:znieff2": "znieff2" });
}

/** Continuité écologique : corridors (couche 0), réservoir zone cœur (1) et zone élargie (2). */
export function classerContinuite(resultats) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r) continue;
    const a = r.attributes || {};
    if (r.layerId === 0) {
      const etat = premiere(texte(a.etat_lib).replace(/fonnctionnel/i, "fonctionnel"), true);
      elements.push(el(/restaurer/i.test(texte(a.enjeu_lib)) ? "corridor-restaurer" : "corridor-conserver", "", "", etat));
    } else if (r.layerId === 1) {
      const milieu = texte(a.mil_dom);
      elements.push(el("reservoir-coeur", "", texte(a.nom_rb), milieu && milieu !== "0" ? `Milieu dominant : ${premiere(milieu, false)}` : ""));
    } else if (r.layerId === 2) elements.push(el("reservoir-elargi"));
  }
  return rangerElements(elements, ORDRE);
}
