// Fiches des PPR mouvements de terrain de Nice (hors Cimiez) et des cavités de Cimiez, rédigées à partir des
// règlements en vigueur ; modèle et usage : app/reglements.js. Résumés des projets nouveaux (titre II) ; les
// mesures sur les biens existants restent au règlement. Les fiches des autres communes sont dans
// reglements-mouvements-1.js à -6.js.

import { FICHES as F1 } from "./reglements-mouvements-1.js";
import { FICHES as F2 } from "./reglements-mouvements-2.js";
import { FICHES as F3 } from "./reglements-mouvements-3.js";
import { FICHES as F4 } from "./reglements-mouvements-4.js";
import { FICHES as F5 } from "./reglements-mouvements-5.js";
import { FICHES as F6 } from "./reglements-mouvements-6.js";

// Sujets des tableaux des PPR mouvements de terrain.
const SUJETS_MVT = ["Nouveaux projets interdits", "Projets admis", "Étude géotechnique", "Stabilité et parades",
  "Rejets d'eaux", "Implantation", "Accès, réseaux et terrassements", "Végétation", "Stockages"];

// PPR mouvements de terrain de Nice, règlement de janvier 2020 : titre II, chap. 1 (zones rouges, art. 2, 4, 6)
// et chap. 2 (zones bleues, art. 8, 10, 12, 14).
const ETUDE = (art) => `Étude géologique et géotechnique préalable à tout projet : aléa au droit du projet, fondations, terrassements, surcharges, voies et réseaux, eaux pluviales, chantier (art. ${art})`;
const REJETS = (art) => `Eaux usées, pluviales, de drainage et de piscine rejetées dans les réseaux collectifs ; à défaut, hors zones R* et RR*, dans un exutoire défini par une étude hydrogéologique (cours d'eau, vallon non érodable ou terrain permettant une bonne infiltration) (art. ${art})`;
const IMPLANTATION = (art) => `Recul d'au moins 3 m de la crête des berges des talwegs et du sommet des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. ${art})`;
const VEGETATION = (art) => `Déboisement limité à l'emprise des travaux, surfaces dénudées végétalisées ; coupes conformes à la gestion durable des forêts (art. ${art})`;
const STOCKAGES = (art) => `Produits dangereux ou polluants stockés à l'abri, et seulement ceux nécessaires aux bâtiments autorisés (art. ${art})`;
const RESEAUX_BLEUS = (art) => `Accès, aménagements, réseaux et terrassements conçus pour ne pas être fragilisés ni aggraver les mouvements de terrain, sur la parcelle comme chez les voisins ; canalisations et réservoirs résistant à des mouvements localisés (art. ${art})`;
const ADMIS_ROUGE = "ouvrages réduisant le risque, terrains de sport ou de loisirs sans hébergement, accès, voiries et réseaux (hors aires de stationnement), ouvrages techniques de services publics sans occupation permanente, busage des ravines limité à 10 m, bâtiments agricoles ou forestiers et carrières sans occupation permanente";

const OBLIGATIONS_COMMUNES = (art) => [
  `Une étude géologique et géotechnique sera réalisée avant le projet ; l'architecte ou un expert agréé en attestera la prise en compte au permis de construire (art. ${art}.2 ; art. I.4)`,
  `Les constructions respecteront un recul d'au moins 3 m des crêtes de berges et des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. ${art}.2)`,
  `Le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (art. ${art}.2)`,
];
const OBLIGATION_REJETS = (art) => `Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire défini par une étude hydrogéologique, hors zones R* et RR* (art. ${art}.2)`;
const OBLIGATION_PARADES = (art) => `Le projet précisera le risque d'atteinte par les éboulements et les parades retenues (art. ${art}.2)`;

// Zone rouge : article, sens, interdictions propres.
function zoneRouge(art, sens, interdits, rejets) {
  return {
    famille: "R",
    sens,
    dispositions: {
      "Nouveaux projets interdits": `${interdits} (art. ${art}.1 A)`,
      "Projets admis": `Seuls sont admis : ${ADMIS_ROUGE} (art. ${art}.1 B)`,
      "Étude géotechnique": ETUDE(`${art}.2`),
      ...(rejets ? { "Rejets d'eaux": REJETS(`${art}.2`) } : {}),
      "Implantation": IMPLANTATION(`${art}.2`),
      "Végétation": VEGETATION(`${art}.2 et ${art}.3`),
      "Stockages": STOCKAGES(`${art}.3`),
    },
    obligations: [
      `Aucune construction hors des exceptions de la zone rouge ne sera réalisée, et aucun bâtiment de classe 1 ou 2 (art. ${art}.1)`,
      ...OBLIGATIONS_COMMUNES(art),
      ...(rejets ? [OBLIGATION_REJETS(art)] : []),
    ],
  };
}

// Phénomènes nommés par les lettres du code d'une zone bleue (E, Eb, Ebp, G, Ra).
const PHENOMENES = [["Ebp", "éboulements dans les poudingues"], ["Eb", "éboulements (chutes de blocs ou de pierres)"],
  ["E", "effondrement"], ["G", "glissement de terrain"], ["Ra", "ravinement"]];
function sensBleu(code) {
  const noms = [];
  let reste = code;
  while (reste) {
    const p = PHENOMENES.find(([l]) => reste.startsWith(l));
    if (!p) break;
    noms.push(p[1]);
    reste = reste.slice(p[0].length);
  }
  const liste = noms.length > 1 ? `${noms.slice(0, -1).join(", ")} et ${noms.at(-1)}` : noms[0];
  return `${liste} ; aléa faible à moyen ; constructible sous prescriptions`;
}

// Groupe de zones bleues tel que le règlement le définit (un article par groupe).
function groupeBleu({ art, libelle, interdits, cavites, eboulements, rejets, camping }) {
  const dispositions = {
    "Nouveaux projets interdits": `${interdits} (art. ${art}.1 A)`,
    "Projets admis": `Tous travaux, ouvrages et constructions hors interdictions ; remblaiement d'une ravine limité aux services publics, busage limité à 10 m (art. ${art}.1 B)`,
    "Étude géotechnique": `${ETUDE(`${art}.2`).replace(/ \(art\. .*\)$/, "")}${cavites ? ", recherche des vides sous l'emprise" : ""} ; impact du projet sur la stabilité des terrains voisins (art. ${art}.2)`,
    "Stabilité et parades": `Projet adapté à la stabilité précaire du terrain et résistant aux tassements différentiels${cavites ? ", tenant compte des cavités" : ""}${eboulements ? " ; parades contre les éboulements précisées" : ""} (art. ${art}.2)`,
    ...(rejets ? { "Rejets d'eaux": REJETS(`${art}.2`) } : {}),
    "Implantation": IMPLANTATION(`${art}.2`),
    "Accès, réseaux et terrassements": RESEAUX_BLEUS(`${art}.2`),
    "Végétation": VEGETATION(`${art}.2 et ${art}.3`),
    "Stockages": `${STOCKAGES(`${art}.3`).replace(/ \(art\. .*\)$/, "")}${camping ? " ; camping et caravaning admis avec information, alerte et évacuation" : ""} (art. ${art}.3)`,
  };
  const obligations = [
    ...OBLIGATIONS_COMMUNES(art),
    ...(eboulements ? [OBLIGATION_PARADES(art)] : []),
    ...(rejets ? [OBLIGATION_REJETS(art)] : []),
    `Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, chez soi comme chez les voisins (art. ${art}.2)`,
  ];
  return { famille: { libelle, dispositions }, obligations };
}

const LOISIRS = "habitations légères et parcs résidentiels de loisirs, parcs d'attraction, création de campings";
const SURCHARGE = "dépôts apportant une surcharge dangereuse, actions déstabilisant le sol (déboisement, excavations, remblais ou déblais excessifs)";
const GROUPES = {
  B8: groupeBleu({ art: 8, libelle: "zones EbERa, EbpERa et EbpEGRa", interdits: `Pompage dans les nappes, ${LOISIRS}, ${SURCHARGE}`, cavites: true, eboulements: true, rejets: true }),
  B10: groupeBleu({ art: 10, libelle: "zones G, Ra et GRa", interdits: `${SURCHARGE.charAt(0).toUpperCase()}${SURCHARGE.slice(1)}`, rejets: true, camping: true }),
  B12: groupeBleu({ art: 12, libelle: "zones EbG, EbpG, EbRa, EbpRa, EbGRa et EbpGRa", interdits: `${LOISIRS.charAt(0).toUpperCase()}${LOISIRS.slice(1)}, ${SURCHARGE}`, eboulements: true, rejets: true }),
  B14: groupeBleu({ art: 14, libelle: "zone Eb", interdits: `${LOISIRS.charAt(0).toUpperCase()}${LOISIRS.slice(1)}, actions déstabilisant le sol (déboisement, excavations, remblais ou déblais excessifs)`, eboulements: true }),
};
// Codes du service PPR (EbG, EbpG) et du règlement (GEb, GEbp) : même groupe.
const CODES_GROUPES = {
  B8: ["EbERa", "EbpERa", "EbpEGRa"], B10: ["G", "Ra", "GRa"], B12: ["EbG", "EbpG", "EbRa", "EbpRa", "EbGRa", "EbpGRa"], B14: ["Eb"],
};

const zonesBleues = Object.fromEntries(Object.entries(CODES_GROUPES).flatMap(([g, codes]) =>
  codes.map((c) => [c, { famille: g, sens: sensBleu(c), dispositions: {}, obligations: GROUPES[g].obligations }])));

const MVT_NICE = {
  id: "NI_MT_2020",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de la commune de Nice (hors colline de Cimiez)",
  nomCourt: "PPR mouvements de terrain de Nice",
  approbation: "approuvé le 16 mars 2020",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/33589/261172/file/3_R%C3%A8glement_compressed.pdf",
  sujets: SUJETS_MVT,
  familles: {
    R: { libelle: "zones rouges R, R* et RR*", dispositions: {} },
    ...Object.fromEntries(Object.entries(GROUPES).map(([g, v]) => [g, v.famille])),
  },
  zones: {
    "R": zoneRouge(2, "risque fort d'éboulements (chutes de blocs ou de pierres) ; inconstructible sauf exceptions",
      "Tous travaux, ouvrages et constructions hors exceptions, dont les bâtiments de classe 1 ou 2", false),
    "R*": zoneRouge(4, "risque fort de glissement, de ravinement ou d'effondrement ; inconstructible sauf exceptions",
      "Tous travaux, ouvrages et constructions hors exceptions, dont les bâtiments de classe 1 ou 2 ; dépôts en surcharge, infiltration des eaux dans le sol, canaux d'irrigation non étanches", true),
    "RR*": zoneRouge(6, "risque fort d'éboulements et d'au moins un autre mouvement de terrain ; inconstructible sauf exceptions",
      "Tous travaux, ouvrages et constructions hors exceptions, dont les bâtiments de classe 1 ou 2 ; dépôts en surcharge, infiltration des eaux dans le sol, canaux d'irrigation non étanches", true),
    ...zonesBleues,
    C: { famille: null, sens: "colline de Cimiez, hors du champ de ce PPR : elle relève du PPR des cavités souterraines de Cimiez", dispositions: {}, obligations: [] },
  },
};

// PPR mouvements de terrain et cavités souterraines de Cimiez (Nice), règlement approuvé le 5 décembre 2008 :
// titre II, chap. 1 (zone rouge R*, art. 211 et 212), chap. 2 (zones B1 et B2, art. 221 et 222), chap. 3 (B2, art. 231).
const REJETS_CIMIEZ = (art) => `Eaux usées, pluviales, de drainage et de piscine rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors des zones R*, B1 et B2 ; ni épandage, ni assainissement autonome rejetant au milieu naturel (art. ${art})`;
const ETUDE_VIDES = "étude géotechnique : recherche des vides résiduels sur la parcelle ou l'emprise, mode de fondations, impact sur la stabilité des terrains et des propriétés voisines";
const CIMIEZ = {
  id: "NI_MT_2005",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain et de cavités souterraines de Nice (colline de Cimiez)",
  nomCourt: "PPR des cavités de Cimiez",
  approbation: "approuvé le 5 décembre 2008",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26832/222194/file/Reglement.pdf",
  sujets: SUJETS_MVT,
  familles: {
    R: { libelle: "zone rouge R*", dispositions: {} },
    B: {
      libelle: "zones B1 et B2",
      dispositions: {
        "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur (sauf irrigation contrôlée), rejets hors des réseaux collectifs, assainissement autonome rejetant au milieu naturel, pompage dans les nappes (art. 221)",
        "Projets admis": "Tous travaux, ouvrages et constructions hors interdictions ; coupes de bois conformes à la gestion durable des forêts (art. 222)",
        "Stabilité et parades": "Projet tenant compte de la présence éventuelle de cavités et résistant aux tassements différentiels (art. 222)",
        "Rejets d'eaux": REJETS_CIMIEZ("221 et 222"),
        "Accès, réseaux et terrassements": "Affouillements et excavations tenus hors d'eau pendant les travaux ; canalisations de fluides et de gaz et réservoirs étanches et résistant à des mouvements localisés (art. 222)",
      },
    },
  },
  zones: {
    "R*": {
      famille: "R",
      sens: "danger fort : présomption de cavités importantes (anciennes galeries de gypse) ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages et constructions hors exceptions, dont les habitations nouvelles ; épandage d'eau, rejets hors réseaux, assainissement autonome, pompage dans les nappes (art. 211)",
        "Projets admis": "Entretien et réparation des bâtiments existants, accès, ouvrages réduisant le risque ; extensions et changements de destination (sauf établissements recevant du public de types J, R, S, U) si les eaux sont évacuées hors zone ; infrastructures et ouvrages de services publics ; annexes et constructions agricoles sans occupation permanente (art. 212)",
        "Étude géotechnique": `Toute extension, tout changement de destination de plus de 100 m² de SHOB, annexes de plus de 15 m², infrastructures : ${ETUDE_VIDES} (art. 212)`,
        "Rejets d'eaux": REJETS_CIMIEZ("211 et 212"),
      },
      obligations: [
        "Aucune habitation nouvelle ni construction hors des exceptions de la zone rouge ne sera réalisée (art. 211)",
        "Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou dans un exutoire hors des zones R*, B1 et B2 (art. 212)",
        `Toute extension, et tout changement de destination de plus de 100 m² de SHOB, sera précédé d'une ${ETUDE_VIDES} (art. 212)`,
      ],
    },
    B1: {
      famille: "B",
      sens: "danger limité : aléa d'affaissement ou d'effondrement faible à moyen ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        "Le projet tiendra compte de la présence éventuelle de cavités et résistera aux tassements différentiels (art. 222)",
        "Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou dans un exutoire hors des zones R*, B1 et B2 (art. 222)",
        "Les excavations seront tenues hors d'eau pendant les travaux et les canalisations seront étanches (art. 222)",
      ],
    },
    B2: {
      famille: "B",
      sens: "danger limité : aléa d'affaissement ou d'effondrement fort (niveau 5) ; constructible sous prescriptions",
      dispositions: {
        "Étude géotechnique": `Tout projet de construction ou d'extension, et tout changement de destination de plus de 100 m² de SHOB : dispositions constructives garantissant la stabilité, ${ETUDE_VIDES} (art. 231)`,
      },
      obligations: [
        `Tout projet de construction sera précédé d'une ${ETUDE_VIDES}, et ses dispositions constructives garantiront sa stabilité (art. 231)`,
        "Le projet tiendra compte de la présence éventuelle de cavités et résistera aux tassements différentiels (art. 222)",
        "Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou dans un exutoire hors des zones R*, B1 et B2 (art. 222)",
        "Les excavations seront tenues hors d'eau pendant les travaux et les canalisations seront étanches (art. 222)",
      ],
    },
  },
};

/** Fiches des documents mouvements de terrain, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const REGLEMENTS_MOUVEMENTS = [MVT_NICE, CIMIEZ, ...F1, ...F2, ...F3, ...F4, ...F5, ...F6];
