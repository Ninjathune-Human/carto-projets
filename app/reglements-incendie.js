// Fiches des PPR incendies de forêt de la Métropole (Nice et Cagnes-sur-Mer ici, les quinze autres communes dans
// app/reglements-incendie-1.js à -5.js), rédigées à partir des règlements en vigueur ;
// modèle et usage : app/reglements.js. Résumés du titre II (projets nouveaux et existants) ; les mesures de
// prévention, de protection et de sauvegarde à la charge des collectivités restent au règlement.

import { FICHES as F1 } from "./reglements-incendie-1.js";
import { FICHES as F2 } from "./reglements-incendie-2.js";
import { FICHES as F3 } from "./reglements-incendie-3.js";
import { FICHES as F4 } from "./reglements-incendie-4.js";
import { FICHES as F5 } from "./reglements-incendie-5.js";

// Sujets des tableaux des PPR incendies de forêt.
const SUJETS_IF = ["Nouveaux projets interdits", "Accès et voirie", "Défense en eau", "Débroussaillement",
  "Implantation et matériaux", "Établissements recevant du public", "Stockages"];

const MATIERES = "Activités stockant ou produisant des matières dangereuses ou polluantes en cas de feu de forêt, sauf celles des services publics";
const VOIE = "voie d'accès nouvelle : rayons de courbure supérieurs à 9 m, pente inférieure à 15 %, bande de roulement d'au moins 3 m (5 m pour une voie interne desservant des constructions d'une opération groupée) ; impasse nouvelle de moins de 60 m ou terminée par une aire ou un té de retournement ; portail d'une opération groupée à déverrouillage agréé";
const OBLIGATION_VOIE = (art) => `La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse de plus de 60 m sera terminée par une aire ou un té de retournement (art. ${art})`;
const OBLIGATION_EAU = (point, voie, art, qualite = "défendable") => `Le projet sera situé à ${point} m au plus d'un point d'eau normalisé ou, pour une maison individuelle, à ${voie} m au plus d'une voie ${qualite} (art. ${art})`;
const OBLIGATION_ABORDS = (m, art) => `Les abords des constructions seront débroussaillés sur ${m} m et maintenus en état débroussaillé (art. ${art})`;

// PPR incendies de forêt de Nice, règlement approuvé le 7 février 2017 : titre II, chap. 1 (zone rouge, art. 5
// et 6 ; zone rose de Féric, art. 7, reclassée en B1a par la modification n° 1) et chap. 2 (B1 et B1a,
// art. 8 et 9 ; B2, art. 10 et 11).
const CITERNES_NICE = (art) => `Citernes d'hydrocarbures et leurs conduites enterrées, ou ceintes d'un mur M0 coupe-feu 2 h ; bouteilles de gaz derrière un muret coupe-feu 1 h ; combustibles non enterrés, bois et combustibles solides à 10 m au moins des constructions (art. ${art})`;
const REGLES_ROUGES = "murs coupe-feu une demi-heure, façades et couvertures M0, ouvertures occultables coupe-feu une demi-heure, cheminées à clapet et pare-étincelles, gouttières M1";
const OBLIGATIONS_B1_NICE = [
  OBLIGATION_EAU(150, 100, "8.1"),
  OBLIGATION_VOIE("8.1"),
  "Les conduites apparentes seront coupe-feu une demi-heure et les gouttières en matériau M1 au moins (art. 8.2)",
  "Les citernes d'hydrocarbures et leurs conduites seront enterrées (art. 8.2)",
];

const IF_NICE = {
  id: "NI_IF_2019",
  nom: "Plan de prévention des risques naturels prévisibles d'incendies de forêt de Nice",
  nomCourt: "PPR incendies de forêt de Nice",
  approbation: "approuvé le 7 février 2017 et modifié le 2 février 2021 (secteur de Féric, reclassé en zone B1a)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26804/222082/file/Reglement.pdf",
  sujets: SUJETS_IF,
  familles: {
    R: {
      libelle: "zone rouge R",
      dispositions: {
        "Nouveaux projets interdits": "Tout ouvrage ou construction, sauf : annexes, aménagements légers, constructions agricoles ou forestières hors habitation, lignes électriques enterrées ou isolées sous 63 kV, infrastructures et équipements publics compensant les risques induits, ouvrages réduisant le risque, piscines et bassins ; pour l'existant : une seule extension de 15 m² de surface de plancher par habitation, changements de destination et reconstruction sans dépasser la surface initiale (art. 5.1 et 6.1)",
        "Accès et voirie": "Reconstruction : voie d'au moins 3,5 m depuis la voie publique, avec plate-forme ou té de retournement en impasse (art. 6.1)",
        "Défense en eau": "Point d'eau normalisé à moins de 150 m pour une extension, un changement de destination ou une reconstruction ; réserve d'eau annexe d'une habitation équipée d'une motopompe de 15 m³/h (art. 5.3 et 6.1)",
        "Débroussaillement": "Abords des constructions et installations sur 100 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions (art. 5.3)",
        "Implantation et matériaux": `Enveloppe : ${REGLES_ROUGES} ; reconstruction après un feu de forêt : réseau d'asperseurs autonome une demi-heure (art. 5.2 et 6.2)`,
        "Établissements recevant du public": "Pas de changement de destination en établissement sensible (ERP des 1re à 3e catégories, maisons de retraite, écoles, crèches, campings...) ni en établissement de secours (art. 6.1)",
        "Stockages": CITERNES_NICE("5.2 et 5.3"),
      },
    },
    B1: {
      libelle: "zones B1 et B1a",
      dispositions: {
        "Nouveaux projets interdits": `${MATIERES} (art. 8.1 et 9.1)`,
        "Accès et voirie": `Opération individuelle ou groupée, ${VOIE} ; opération groupée au contact de la zone rouge : voie périphérique de 3 m avec points d'eau normalisés tous les 300 m (art. 8.1)`,
        "Défense en eau": "Constructions à 150 m au plus d'un point d'eau normalisé ; maison individuelle : à 100 m au plus d'une voie défendable ou à 150 m d'un point d'eau ; réserve d'eau annexe d'une habitation équipée d'une motopompe de 15 m³/h (art. 8.1 et 8.3)",
        "Débroussaillement": "Voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions, essences très inflammables proscrites près des bâtiments (art. 8.3)",
        "Implantation et matériaux": "Conduites apparentes coupe-feu une demi-heure, gouttières et descentes en matériau M1 au moins (art. 8.2)",
        "Établissements recevant du public": "Campings, caravanings, aires d'accueil des gens du voyage et habitations légères de loisirs : voirie périmétrale de 3 m avec points d'eau tous les 300 m, débroussaillement sur 100 m, local de confinement de 1 m² par personne (art. 8.1)",
        "Stockages": CITERNES_NICE("8.2 et 8.3"),
      },
    },
    B2: {
      libelle: "zone bleue B2",
      dispositions: {
        "Nouveaux projets interdits": `${MATIERES} (art. 10.1 et 11.1)`,
        "Accès et voirie": `Opération individuelle ou groupée, ${VOIE} (art. 10.1)`,
        "Défense en eau": "Constructions à 200 m au plus d'un point d'eau normalisé ; maison individuelle : à 150 m au plus d'une voie défendable ou à 200 m d'un point d'eau (art. 10.1)",
        "Débroussaillement": "Abords des constructions sur 50 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions (art. 10.3)",
        "Stockages": CITERNES_NICE("10.2 et 10.3"),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort à très fort : risque d'incendie de forêt fort à très fort ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: [
        "Aucune construction nouvelle ne sera réalisée hors des exceptions de la zone rouge ; une habitation existante ne pourra recevoir qu'une seule extension de 15 m² de surface de plancher (art. 5.1 et 6.1)",
        "Les extensions, changements de destination et reconstructions seront défendus par un point d'eau normalisé à moins de 150 m (art. 6.1)",
        `Les bâtiments respecteront les règles de construction de la zone rouge : ${REGLES_ROUGES} (art. 5.2 et 6.2)`,
        OBLIGATION_ABORDS(100, "5.3"),
        "Les citernes d'hydrocarbures et leurs conduites seront enterrées (art. 5.2)",
      ],
    },
    B1a: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré à fort (dont le secteur de Féric depuis 2021) ; constructible sous prescriptions renforcées",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m le long de la voie périphérique d'une opération groupée (art. 8.1 et 8.3)",
        "Implantation et matériaux": `À moins de 100 m d'une zone rouge : règles de construction de la zone rouge (${REGLES_ROUGES}) (art. 8.2)`,
        "Établissements recevant du public": "Établissements sensibles interdits, y compris par extension ou changement de destination (art. 8.1 et 9.1)",
      },
      obligations: [
        ...OBLIGATIONS_B1_NICE,
        OBLIGATION_ABORDS(100, "8.3"),
        "À moins de 100 m d'une zone rouge, les bâtiments respecteront les règles de construction de la zone rouge (art. 8.2)",
        "Aucun établissement sensible ne sera créé (art. 8.1)",
      ],
    },
    B1: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré ; constructible sous prescriptions",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 50 m ; bande de 50 m le long de la voie périphérique d'une opération groupée (art. 8.1 et 8.3)",
      },
      obligations: [...OBLIGATIONS_B1_NICE, OBLIGATION_ABORDS(50, "8.3")],
    },
    B2: {
      famille: "B2",
      sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        OBLIGATION_EAU(200, 150, "10.1"),
        OBLIGATION_VOIE("10.1"),
        OBLIGATION_ABORDS(50, "10.3"),
        "Les citernes d'hydrocarbures et leurs conduites seront enterrées (art. 10.2)",
      ],
    },
    ZNCR: {
      famille: null,
      sens: "zone non concernée par le risque d'incendie de forêt",
      dispositions: {},
      obligations: [],
    },
  },
};

// PPR incendies de forêt de Cagnes-sur-Mer, règlement approuvé le 11 mai 2012 : titre II, chap. 1 (zones rouge
// et rose, art. 5 à 11) et chap. 2 (B1a, art. 12 à 18 ; B1, art. 19 à 25 ; B2, art. 26 à 32). La modification
// n° 1 reclasse en B1a la zone rose du Pain de Sucre ; celle des Jardins de Cocagne demeure.
const HYDROCARBURES_CAGNES = (art) => `Réserves d'hydrocarbures aériennes et canalisations d'alimentation à l'air libre interdites ; citernes aériennes existantes à supprimer ou à enterrer (art. ${art})`;
const VOIE_CAGNES = "Voies internes d'une opération groupée de 5 m, impasse de moins de 60 m et terminée par une aire ou un té de retournement, portail à déverrouillage agréé ; voie d'accès nouvelle d'une opération individuelle de 3 m au moins, impasse de moins de 60 m ou terminée par une aire ou un té ; rayons de courbure supérieurs à 9 m, pente inférieure à 15 %";
const OBLIGATION_VOIE_CAGNES = (art) => `La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse d'opération groupée aura moins de 60 m et une aire ou un té de retournement en bout, celle d'une opération individuelle de plus de 60 m en sera équipée (art. ${art})`;
const OBLIGATIONS_B1_CAGNES = [
  OBLIGATION_EAU(150, 100, "15 et 22", "défendue"),
  OBLIGATION_VOIE_CAGNES("14 et 21"),
  "Un bâtiment nouveau d'une opération individuelle sera proche d'au moins deux bâtiments existants, la somme des distances n'excédant pas 100 m (art. 16 et 23)",
  "Le bâtiment permettra le confinement de ses occupants en cas de feu de forêt et ne sera pas construit en bois (art. 13, 17, 20 et 24)",
  "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 17 et 24)",
];
const OBLIGATIONS_R_CAGNES = [
  "Aucune construction nouvelle ne sera réalisée hors des exceptions de la zone ; une habitation existante ne pourra recevoir qu'une seule extension de 15 m² de surface de plancher, défendue par un point d'eau normalisé à moins de 150 m (art. 5 et 6)",
  "Le bâtiment étendu, rénové ou reconstruit permettra le confinement de ses occupants pendant une demi-heure au moins (art. 9)",
  "Les abords des constructions seront débroussaillés sur 100 m et les premiers feuillages des arbres maintenus à 5 m au moins des constructions (art. 10)",
  "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 9)",
];

const IF_CAGNES = {
  id: "CM_IF_2003",
  nom: "Plan de prévention des risques naturels prévisibles d'incendies de forêt de Cagnes-sur-Mer",
  nomCourt: "PPR incendies de forêt de Cagnes-sur-Mer",
  approbation: "approuvé le 11 mai 2012 et modifié le 31 mars 2022 (quartier du Pain de Sucre, reclassé en zone B1a)",
  lien: "https://www2.nice.fr/urbanisme/plu-metropolitain/2-pieces-annexes/cagnes-sur-mer/2-autresannexes_plum/x-ppr/feu-de-foret/pprn_fe_06027_2012_reg.pdf",
  sujets: SUJETS_IF,
  familles: {
    R: {
      libelle: "zones rouge R et rose R0",
      dispositions: {
        "Nouveaux projets interdits": "Tout projet, sauf : travaux agricoles et forestiers, ouvrages de protection, piscines et bassins, annexes sans occupation permanente, locaux agricoles ou forestiers, lignes électriques (BT et HTA en conducteurs isolés), infrastructures et équipements publics compensant les risques induits ; pour l'existant : une seule extension de 15 m² de surface de plancher par habitation, changements de destination encadrés, reconstruction d'un bâtiment sinistré (art. 5 et 6)",
        "Accès et voirie": "Reconstruction après un feu de forêt : voie d'accès d'au moins 3,5 m avec un té de retournement de 10 m de profondeur (art. 5)",
        "Défense en eau": "Point d'eau normalisé à moins de 150 m pour une extension ou une reconstruction (art. 5)",
        "Débroussaillement": "Abords des constructions et installations sur 100 m, voies privées d'accès sur 10 m de part et d'autre ; premiers feuillages des arbres à 5 m au moins des constructions (art. 10)",
        "Implantation et matériaux": "Bâtiment étendu, rénové ou reconstruit permettant le confinement de ses occupants pendant une demi-heure ; reconstruction après un feu de forêt : murs et ouvertures coupe-feu une demi-heure, façades et couvertures M0, maisons en bois interdites, réseau d'asperseurs (art. 5 et 9)",
        "Établissements recevant du public": "Pas de changement de destination en établissement sensible (maison de retraite, crèche, établissement de plus de 300 personnes...), en établissement indispensable à la sécurité publique ou à la gestion de crise, ni en commerce de plus de 500 m² de surface de vente (art. 5)",
        "Stockages": HYDROCARBURES_CAGNES("9"),
      },
    },
    B1: {
      libelle: "zones B1a et B1",
      dispositions: {
        "Nouveaux projets interdits": "Création et extension de campings, caravanings et habitations légères de loisirs ; constructions en bois (art. 13 et 20)",
        "Accès et voirie": `${VOIE_CAGNES} ; opération groupée au contact de la zone rouge : voie périphérique avec points d'eau normalisés (art. 14 et 21)`,
        "Défense en eau": "Projet à 150 m au plus d'un point d'eau normalisé ; maison individuelle : ou à 100 m au plus d'une voie défendue (art. 15 et 22)",
        "Débroussaillement": "Voies privées d'accès sur 10 m de part et d'autre (art. 18 et 25)",
        "Implantation et matériaux": "Bâtiment nouveau d'une opération individuelle proche d'au moins deux bâtiments existants, la somme des distances n'excédant pas 100 m ; opération groupée : 4 bâtiments à l'hectare au moins ou plus de 600 m² de surface de plancher ; bâtiment permettant le confinement de ses occupants (art. 16, 17, 23 et 24)",
        "Établissements recevant du public": "Terrains publics d'accueil des gens du voyage : voirie périmétrale avec points d'eau tous les 300 m, débroussaillement sur 100 m, local de confinement de 1 m² par personne, fermeture en période rouge (art. 12 et 19)",
        "Stockages": HYDROCARBURES_CAGNES("17 et 24"),
      },
    },
    B2: {
      libelle: "zone bleue B2",
      dispositions: {
        "Accès et voirie": `${VOIE_CAGNES} (art. 28)`,
        "Défense en eau": "Projet à 200 m au plus d'un point d'eau normalisé ; maison individuelle : ou à 150 m au plus d'une voie défendue (art. 29)",
        "Débroussaillement": "Abords des constructions sur 50 m, voies privées d'accès sur 10 m de part et d'autre (art. 32)",
        "Stockages": HYDROCARBURES_CAGNES("31"),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : risque d'incendie de forêt fort ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: OBLIGATIONS_R_CAGNES,
    },
    R0: {
      famille: "R",
      sens: "danger fort : risque fort que les protections existantes ne permettent pas de défendre (Jardins de Cocagne) ; inconstructible sauf exceptions, jusqu'à la réalisation des travaux de défense prévus",
      dispositions: {
        "Accès et voirie": "Travaux de protection admis pour rendre la zone défendable : voie de 3,5 m (5 m si elle dessert des constructions) entre l'espace naturel et les constructions, points d'eau normalisés tous les 300 m, bande débroussaillée de 100 m, deux issues sur les voies publiques (art. 11)",
      },
      obligations: OBLIGATIONS_R_CAGNES,
    },
    B1a: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré, au contact de la zone de risque fort (dont le Pain de Sucre depuis 2022) ; constructible sous prescriptions renforcées",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m le long de la voie périphérique d'une opération groupée (art. 14 et 18)",
      },
      obligations: [...OBLIGATIONS_B1_CAGNES, OBLIGATION_ABORDS(100, "18")],
    },
    B1: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré ; constructible sous prescriptions",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 50 m ; bande de 50 m le long de la voie périphérique d'une opération groupée (art. 21 et 25)",
      },
      obligations: [...OBLIGATIONS_B1_CAGNES, OBLIGATION_ABORDS(50, "25")],
    },
    B2: {
      famille: "B2",
      sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        OBLIGATION_EAU(200, 150, "29", "défendue"),
        OBLIGATION_VOIE_CAGNES("28"),
        OBLIGATION_ABORDS(50, "32"),
        "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 31)",
      ],
    },
    NR: {
      famille: null,
      sens: "zone blanche, non concernée par le risque d'incendie de forêt",
      dispositions: {},
      obligations: [],
    },
  },
};

/** Fiches des documents incendies de forêt, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const REGLEMENTS_INCENDIE = [IF_NICE, IF_CAGNES, ...F1, ...F2, ...F3, ...F4, ...F5];
