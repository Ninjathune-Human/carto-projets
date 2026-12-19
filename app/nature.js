// Milieux naturels : classement en éléments typés des sites Natura 2000 et des ZNIEFF (flux WFS de la
// Géoplateforme, données PatriNat), de la continuité écologique de la Métropole (identify du service
// Environnement/Continuite_Ecologique) et de la trame verte et bleue du PLUm (service
// PLU/Trame_Verte_et_Bleue_PLUm, règles des dispositions générales du PLUm). Module pur, sans ArcGIS ni réseau. app/lecture.js lit les
// services, app/fiche.js affiche le résultat.

import { texte, rangerElements } from "./patrimoine.js";

const INCIDENCES = "Évaluation des incidences Natura 2000 pour les projets figurant sur les listes nationale ou locales (C. env., art. L. 414-4).";
const INVENTAIRE = "Inventaire scientifique, sans portée réglementaire directe : à prendre en compte dans les études d'impact et les documents d'urbanisme.";
const TRAME = "Trame verte et bleue de la Métropole : à prendre en compte dans le projet.";
const FICHE_INPN = "Fiche INPN";
// Trame verte et bleue du PLUm (dispositions générales, « continuités écologiques »).
const DG = "(PLUm, dispositions générales)";
const REGLES_TVB = "Murs et clôtures perméables à la petite faune, murs-bahuts de 0,50 m au plus ; haies de plusieurs espèces, "
  + `aucune espèce végétale envahissante ; haies, fossés et arbres isolés maintenus, déplacés ou remplacés ${DG}`;
const CORRIDOR = "Corridor et bande de 50 m de part et d'autre inconstructibles, sauf projet qui en garantit la fonctionnalité, "
  + `démontré par une analyse conclusive (étude approfondie dans une OAP sectorielle) ; ${REGLES_TVB.charAt(0).toLowerCase()}${REGLES_TVB.slice(1)}`;
const HORS_TVB = "Élément informatif de la carte, hors des règles de la trame verte et bleue";

/** Types des milieux naturels : libellé, contrainte et texte du lien éventuel, dans l'ordre d'affichage. */
export const CONTRAINTES_NATURE = {
  "zsc": { libelle: "Site Natura 2000, directive Habitats (ZSC)", contrainte: INCIDENCES, lien: FICHE_INPN },
  "zps": { libelle: "Site Natura 2000, directive Oiseaux (ZPS)", contrainte: INCIDENCES, lien: FICHE_INPN },
  "znieff1": { libelle: "ZNIEFF de type 1", contrainte: INVENTAIRE, lien: FICHE_INPN },
  "znieff2": { libelle: "ZNIEFF de type 2", contrainte: INVENTAIRE, lien: FICHE_INPN },
  "reservoir-coeur": { libelle: "Réservoir de biodiversité, zone cœur", contrainte: TRAME },
  "reservoir-elargi": { libelle: "Réservoir de biodiversité, zone élargie", contrainte: TRAME },
  "corridor-conserver": { libelle: "Corridor écologique à conserver, à proximité", contrainte: TRAME },
  "corridor-restaurer": { libelle: "Corridor écologique à restaurer, à proximité", contrainte: TRAME },
  "tvb-zone1": { libelle: "Trame verte, zone 1 : enjeu écologique très fort (réservoir de biodiversité)", contrainte: REGLES_TVB },
  "tvb-zone2": { libelle: "Trame verte, zone 2 : enjeu écologique fort", contrainte: REGLES_TVB },
  "tvb-zone3": { libelle: "Trame verte, zone 3 : enjeu écologique secondaire", contrainte: REGLES_TVB },
  "tvb-zone4": { libelle: "Trame verte, zone 4 : enjeu écologique en milieux anthropisés ou en développement", contrainte: REGLES_TVB },
  "tvb-zones-humides": { libelle: "Trame bleue : zone humide", contrainte: "Toute construction ou installation interdite, sauf découverte et entretien "
    + "du milieu, ouvrages contre les inondations, berges, franchissements, eaux pluviales, défense incendie, énergies renouvelables, eau potable "
    + `et vie aquatique, qui assurent les continuités hydrauliques et écologiques ${DG}` },
  "tvb-corridor": { libelle: "Trame verte, zone 1 : corridor écologique, à proximité", contrainte: CORRIDOR },
  "tvb-bande-corridor": { libelle: "Bande tampon de corridor écologique (50 m de part et d'autre)", contrainte: CORRIDOR },
  "tvb-cours-eau": { libelle: "Trame bleue : cours d'eau, à proximité", contrainte: "Dans la marge de recul du cours d'eau, toute construction, "
    + `sous-sol, saillie et clôture interdits, sauf ouvrages contre les inondations, berges, franchissements et ouvrages listés ${DG}` },
  "tvb-canaux": { libelle: "Trame bleue : relais écologique (canal ou fossé), à proximité", contrainte: "Canal ou fossé à ciel ouvert bordé "
    + "d'une bande en pleine terre végétalisée de 2,5 m de chaque côté, ou de 4 m d'un seul ; pas de couverture hors voies d'accès ; "
    + `tracé modifiable en assurant les continuités écologique et hydraulique ${DG}` },
  "tvb-relais-paysager": { libelle: "Relais paysager avec rôle écologique potentiel (hors trame verte et bleue)", contrainte: HORS_TVB },
  "tvb-marin": { libelle: "Réservoir de biodiversité marine (hors trame verte et bleue)", contrainte: HORS_TVB },
  "tvb-autre": { libelle: "Élément de la carte de la trame verte et bleue", contrainte: "Prescription à lire sur la carte de la trame verte et bleue du PLUm" },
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

// Surfaces (couche 1) et lignes (couche 0) de la trame verte et bleue du PLUm, selon le libellé de la prescription.
const TYPES_TVB = [
  [/très fort.*réservoir/i, "tvb-zone1"], [/^enjeu écologique fort/i, "tvb-zone2"], [/secondaire/i, "tvb-zone3"],
  [/anthropis/i, "tvb-zone4"], [/zones? humides?/i, "tvb-zones-humides"], [/très fort.*corridor/i, "tvb-corridor"],
  [/cours d'eau/i, "tvb-cours-eau"], [/canaux|fossés/i, "tvb-canaux"], [/relais paysager/i, "tvb-relais-paysager"], [/marine/i, "tvb-marin"],
];

/** Trame verte et bleue du PLUm : lignes (couche 0), surfaces (1), bande tampon des corridors (2). */
export function classerTvbPlum(resultats) {
  const elements = [];
  for (const r of resultats || []) {
    if (!r) continue;
    if (r.layerId === 2) { elements.push(el("tvb-bande-corridor")); continue; }
    const libelle = texte(r.attributes?.LIBELLE);
    const type = TYPES_TVB.find(([motif]) => motif.test(libelle))?.[1];
    elements.push(type ? el(type) : el("tvb-autre", "", libelle));
  }
  return rangerElements(elements, ORDRE);
}
