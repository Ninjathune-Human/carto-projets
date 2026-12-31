// Fiches des PPR incendies de forêt de La Roquette-sur-Var, Saint-Blaise et Saint-Jeannet, rédigées à partir des
// règlements en vigueur ; modèle et usage : app/reglements.js et app/reglements-incendie.js. Résumés du titre II
// (projets nouveaux et existants) ; les mesures de prévention, de protection et de sauvegarde à la charge des
// collectivités restent au règlement.

// Sujets des tableaux des PPR incendies de forêt.
const SUJETS_IF = ["Nouveaux projets interdits", "Accès et voirie", "Défense en eau", "Débroussaillement",
  "Implantation et matériaux", "Établissements recevant du public", "Stockages"];

const MATIERES = "Activités stockant ou produisant des matières dangereuses ou polluantes en cas de feu de forêt, sauf celles des services publics";
const VOIE = "voie d'accès nouvelle : rayons de courbure supérieurs à 9 m, pente inférieure à 15 %, bande de roulement d'au moins 3 m (5 m pour une voie interne desservant des constructions d'une opération groupée) ; impasse nouvelle de moins de 60 m ou terminée par une aire ou un té de retournement ; portail d'une opération groupée à déverrouillage agréé";
const OBLIGATION_VOIE = (art) => `La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse de plus de 60 m sera terminée par une aire ou un té de retournement (art. ${art})`;
const OBLIGATION_EAU = (point, voie, art, qualite) => `Le projet sera situé à ${point} m au plus d'un point d'eau normalisé ou, pour une habitation de 1re famille, à ${voie} m au plus d'une voie ${qualite} (art. ${art})`;
const OBLIGATION_ABORDS = (m, art) => `Les abords des constructions seront débroussaillés sur ${m} m et maintenus en état débroussaillé (art. ${art})`;
const REGLES_ROUGES = "murs coupe-feu une demi-heure, façades et couvertures M0 (couvertures M1 à M3 admises sur support continu incombustible ou en panneaux de bois), ouvertures occultables coupe-feu une demi-heure, cheminées à clapet et pare-étincelles, conduites apparentes coupe-feu une demi-heure, gouttières et auvents M1";
const ZONE_BLANCHE = {
  famille: null,
  sens: "zone blanche, non concernée par le risque d'incendie de forêt",
  dispositions: {},
  obligations: [],
};

// PPR incendies de forêt de La Roquette-sur-Var et de Saint-Blaise, règlements approuvés en novembre 2015, de
// rédaction identique : titre II, chap. 1 (zone rouge, art. 5 et 6) et chap. 2 (B1 et B1a, art. 7 et 8 ; B2,
// art. 9 et 10) ; titre III, art. 12 (ERP et réserves d'hydrocarbures, à la charge des propriétaires).
const CITERNES_2015 = (art, aeriennes) => `Citernes d'hydrocarbures et leurs conduites enterrées ou, si c'est techniquement impossible, ceintes d'un mur M0 coupe-feu 2 h dépassant de 0,50 m les soupapes, sans végétation ni combustible sur 5 m ; bouteilles de gaz derrière un muret M0 coupe-feu 1 h ; combustibles non enterrés, bois et combustibles solides à plus de 10 m des constructions ; citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées dans les cinq ans (art. ${art} et ${aeriennes})`;
const ERP_PRES_ROUGE = "établissement recevant du public, classé ERP ou non, à moins de 100 m d'une zone rouge : asperseurs (15 m³/h pour 500 m², autonomie de 30 min), débroussaillement sur 100 m et accès spécifique pour les secours, dans les cinq ans, sauf ERP de 5e catégorie sans locaux à sommeil";

function fiche2015({ id, commune, approbation, lien, artErp, artHydro, loisirsExtension, voiesDefendables }) {
  const citernesRouge = CITERNES_2015("5.2 et 5.3", artHydro);
  const obligationsB1 = [
    OBLIGATION_EAU(150, 100, "7.1", "défendable"),
    OBLIGATION_VOIE("7.1"),
    "Les conduites apparentes seront coupe-feu une demi-heure et les gouttières en matériau M1 au moins (art. 7.2)",
    "Les citernes d'hydrocarbures et leurs conduites seront enterrées ou, à défaut, ceintes d'un mur M0 coupe-feu 2 h (art. 7.2)",
    "Les premiers feuillages des arbres seront maintenus à 3 m au moins des constructions (art. 7.3)",
  ];
  return {
    id,
    nom: `Plan de prévention des risques naturels prévisibles d'incendies de forêt de ${commune}`,
    nomCourt: `PPR incendies de forêt de ${commune}`,
    approbation,
    lien,
    sujets: SUJETS_IF,
    familles: {
      R: {
        libelle: "zone rouge R",
        dispositions: {
          "Nouveaux projets interdits": `Tout ouvrage ou construction, sauf : annexes, aménagements légers, constructions agricoles ou forestières hors habitation, locaux de loisirs de plein air, lignes électriques enterrées ou isolées sous 63 kV, infrastructures et équipements publics compensant les risques induits, ouvrages réduisant le risque, plans d'eau, piscines et bassins, reconstruction d'un bâtiment totalement sinistré sans dépasser la surface initiale (après avis de la sous-commission départementale si le sinistre est un feu de forêt) ; pour l'existant : une seule extension de 15 m² de surface de plancher par habitation, changements de destination encadrés, extensions limitées des locaux techniques agricoles, forestiers${loisirsExtension ? ", de loisirs de plein air" : ""} ou d'équipements publics, réparation des bâtiments partiellement sinistrés (art. 5.1 et 6.1)`,
          "Accès et voirie": "Reconstruction ou réparation après un feu de forêt : voirie d'au moins 3,5 m depuis la voie publique, avec un té de retournement de 10 m de profondeur (art. 5.1 et 6.1)",
          "Défense en eau": `Point d'eau normalisé à moins de 150 m pour une reconstruction, une extension, un changement de destination ou une réparation ; réserve d'eau annexe d'une habitation équipée d'une motopompe de 15 m³/h rangée dans un coffre incombustible ; ${voiesDefendables} (art. 5.1, 5.3, 6.1 et annexe 4)`,
          "Débroussaillement": "Abords des constructions, chantiers et installations sur 100 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions, essences très inflammables proscrites près des bâtiments ; curage au moins annuel des gouttières et toitures (art. 5.3 et 6.3)",
          "Implantation et matériaux": `Enveloppe : ${REGLES_ROUGES}, règles applicables aux extensions ; reconstruction ou réparation après un feu de forêt : réseau d'asperseurs autonome une demi-heure (15 m³/h, asperseurs tous les 10 m, motopompe) ; barbecues fixes à pare-étincelles et bac à cendres hors de l'aplomb de la végétation (art. 5.2, 5.3 et 6.2)`,
          "Établissements recevant du public": `Pas de changement de destination en établissement sensible (ERP des 1re à 3e catégories, maisons de retraite, écoles, crèches, campings...) ni en établissement de secours ; établissement recevant du public, classé ERP ou non : asperseurs (15 m³/h pour 500 m², autonomie de 30 min), débroussaillement sur 100 m et accès spécifique pour les secours, dans les cinq ans (art. 6.1 et ${artErp})`,
          "Stockages": citernesRouge,
        },
      },
      B1: {
        libelle: "zones B1 et B1a",
        dispositions: {
          "Nouveaux projets interdits": `${MATIERES}, et leur extension (art. 7.1 et 8.1)`,
          "Accès et voirie": `Opération individuelle ou groupée, ${VOIE} ; opération groupée au contact de la zone rouge : voie périphérique de 3 m (5 m si elle dessert des constructions), à double issue ou terminée par un retournement agréé, avec points d'eau normalisés tous les 300 m (art. 7.1)`,
          "Défense en eau": `Constructions à 150 m au plus d'un point d'eau normalisé ; habitation de 1re famille : à 100 m au plus d'une voie défendable ou à 150 m d'un point d'eau ; reconstruction, réparation ou changement de destination : point d'eau normalisé à moins de 150 m ; réserve d'eau annexe d'une habitation équipée d'une motopompe de 15 m³/h ; ${voiesDefendables} (art. 7.1, 7.3, 8.1 et annexe 4)`,
          "Débroussaillement": "Voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions, essences très inflammables proscrites près des bâtiments ; curage au moins annuel des gouttières et toitures (art. 7.3 et 8.3)",
          "Implantation et matériaux": "Conduites apparentes coupe-feu une demi-heure, gouttières et descentes en matériau M1 au moins ; infrastructures et équipements publics conçus pour compenser les risques induits ; barbecues fixes à pare-étincelles et bac à cendres (art. 7.2, 7.3 et 8.2)",
          "Établissements recevant du public": `Terrains publics d'accueil des gens du voyage, campings, caravanings et habitations légères de loisirs : voirie périmétrale de 3 m avec un point d'eau normalisé tous les 300 m, débroussaillement sur 100 m au-delà, local de confinement de 1 m² par personne ; ${ERP_PRES_ROUGE} (art. 7.1 et ${artErp})`,
          "Stockages": CITERNES_2015("7.2 et 7.3", artHydro),
        },
      },
      B2: {
        libelle: "zone bleue B2",
        dispositions: {
          "Nouveaux projets interdits": `${MATIERES}, et leur extension (art. 9.1 et 10.1)`,
          "Accès et voirie": `Opération individuelle ou groupée, ${VOIE} (art. 9.1)`,
          "Défense en eau": `Constructions à 200 m au plus d'un point d'eau normalisé ; habitation de 1re famille : à 150 m au plus d'une voie défendable ou à 200 m d'un point d'eau ; reconstruction, réparation ou changement de destination : point d'eau normalisé à moins de 200 m ; ${voiesDefendables} (art. 9.1, 10.1 et annexe 4)`,
          "Débroussaillement": "Abords des constructions sur 50 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions ; curage régulier des gouttières (art. 9.3 et 10.3)",
          "Implantation et matériaux": "Infrastructures et équipements publics conçus pour compenser les risques induits ; barbecues fixes à pare-étincelles et bac à cendres (art. 9.2 et 9.3)",
          "Établissements recevant du public": `É${ERP_PRES_ROUGE.slice(1)} (art. ${artErp})`,
          "Stockages": CITERNES_2015("9.2 et 9.3", artHydro),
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
          "Les reconstructions, extensions, changements de destination et réparations seront défendus par un point d'eau normalisé à moins de 150 m (art. 5.1 et 6.1)",
          `Les bâtiments et leurs extensions respecteront les règles de construction de la zone rouge : ${REGLES_ROUGES} (art. 5.2 et 6.2)`,
          OBLIGATION_ABORDS(100, "5.3 et 6.3"),
          `Les citernes d'hydrocarbures et leurs conduites seront enterrées ou, à défaut, ceintes d'un mur M0 coupe-feu 2 h ; les citernes aériennes existantes seront supprimées ou remplacées par des citernes enterrées dans les cinq ans (art. 5.2 et ${artHydro})`,
          `Un établissement recevant du public sera équipé d'asperseurs, débroussaillé sur 100 m et doté d'un accès spécifique pour les secours, dans les cinq ans (art. ${artErp})`,
        ],
      },
      B1a: {
        famille: "B1",
        sens: "danger limité : risque d'incendie de forêt modéré à fort ; constructible sous prescriptions renforcées",
        dispositions: {
          "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m côté espace naturel le long de la voie périphérique d'une opération groupée (art. 7.1 et 7.3)",
          "Implantation et matériaux": "À moins de 100 m d'une zone rouge : règles de construction de la zone rouge (art. 7.2)",
          "Établissements recevant du public": "Établissements sensibles interdits, y compris par extension ou changement de destination (art. 7.1 et 8.1)",
        },
        obligations: [
          ...obligationsB1,
          OBLIGATION_ABORDS(100, "7.3"),
          "À moins de 100 m d'une zone rouge, les bâtiments respecteront les règles de construction de la zone rouge (art. 7.2)",
          "Aucun établissement sensible ne sera créé, étendu ou obtenu par changement de destination (art. 7.1 et 8.1)",
        ],
      },
      B1: {
        famille: "B1",
        sens: "danger limité : risque d'incendie de forêt modéré ; constructible sous prescriptions",
        dispositions: {
          "Débroussaillement": "Abords des constructions sur 50 m ; bande de 50 m côté espace naturel le long de la voie périphérique d'une opération groupée (art. 7.1 et 7.3)",
        },
        obligations: [...obligationsB1, OBLIGATION_ABORDS(50, "7.3")],
      },
      B2: {
        famille: "B2",
        sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
        dispositions: {},
        obligations: [
          OBLIGATION_EAU(200, 150, "9.1", "défendable"),
          OBLIGATION_VOIE("9.1"),
          OBLIGATION_ABORDS(50, "9.3"),
          "Les citernes d'hydrocarbures et leurs conduites seront enterrées ou, à défaut, ceintes d'un mur M0 coupe-feu 2 h (art. 9.2)",
        ],
      },
      ZNR: ZONE_BLANCHE,
    },
  };
}

const IF_LA_ROQUETTE = fiche2015({
  id: "LR_IF_2003",
  commune: "La Roquette-sur-Var",
  approbation: "approuvé le 19 novembre 2015",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27333/225105/file/Reglement.pdf",
  artErp: "12.4",
  artHydro: "12.5",
  loisirsExtension: false,
  voiesDefendables: "aucune voie défendable recensée au 15 octobre 2015",
});

const IF_SAINT_BLAISE = fiche2015({
  id: "SB_IF_1997",
  commune: "Saint-Blaise",
  approbation: "approuvé le 12 novembre 2015",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27466/225969/file/Reglement.pdf",
  artErp: "12.5",
  artHydro: "12.6",
  loisirsExtension: true,
  voiesDefendables: "voie défendable recensée au 1er décembre 2014 : route de Castagniers (M14) entre les poteaux n° 7 et n° 17",
});

// PPR incendies de forêt de Saint-Jeannet, approuvé le 15 mars 2013, règlement modifié n° 1 : titre II, chap. 1
// (zones rouge et rose, art. 5 à 10 ; rose R0, art. 11) et chap. 2 (B1a, art. 12 à 18 ; B1, art. 19 à 25 ; B2,
// art. 26 à 32) ; titre 4 (établissements accueillant du public, art. 38 et 39).
const HYDROCARBURES_SJ = (art) => `Réserves d'hydrocarbures aériennes et canalisations d'alimentation à l'air libre interdites ; citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées, dans les cinq ans au plus (art. ${art})`;
const VOIE_SJ = "Opération groupée : voies internes de 5 m au moins (ou autre solution agréée par le SDIS), à double issue de préférence, impasse de moins de 60 m ou terminée par une aire ou un té de retournement, portail automatique à déverrouillage agréé ; opération individuelle : voie d'accès nouvelle de 3 m au moins, impasse de moins de 60 m ou terminée par une aire ou un té ; rayons de courbure supérieurs à 9 m, pente inférieure à 15 %";
const OBLIGATION_VOIE_SJ = (art) => `La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse aura moins de 60 m ou sera terminée par une aire ou un té de retournement (art. ${art})`;
const ERP_PRES_ROUGE_SJ = "établissement accueillant du public, classé ERP ou non, à moins de 100 m d'une zone rouge : asperseurs (15 m³/h pour 500 m², autonomie de 30 min) dans les deux ans, débroussaillement sur 100 m et accès spécifique pour les secours, sauf petits établissements sans locaux à sommeil";
const OBLIGATIONS_R_SJ = [
  "Aucune construction nouvelle ne sera réalisée hors des exceptions de la zone ; une habitation existante ne pourra recevoir qu'une seule extension de 15 m² de surface de plancher, défendue par un point d'eau normalisé à moins de 150 m (art. 5 et 6)",
  "Le bâtiment étendu, rénové ou reconstruit permettra le confinement de ses habitants pendant une demi-heure au moins (art. 9)",
  "Les abords des constructions seront débroussaillés sur 100 m et les premiers feuillages des arbres maintenus à 5 m au moins des constructions (art. 10)",
  "Les réserves d'hydrocarbures et leurs canalisations seront enterrées ; les citernes aériennes existantes seront supprimées dans les cinq ans au plus (art. 9)",
  "Un établissement accueillant du public sera équipé d'asperseurs dans les deux ans, débroussaillé sur 100 m et doté d'un accès spécifique pour les secours (art. 38 et 39)",
];
const OBLIGATIONS_B1_SJ = [
  OBLIGATION_EAU(150, 100, "15 et 22", "défendue"),
  OBLIGATION_VOIE_SJ("14 et 21"),
  "Un bâtiment nouveau d'une opération individuelle sera proche d'au moins deux bâtiments existants, la somme des distances n'excédant pas 100 m (art. 16 et 23)",
  "Le bâtiment nouveau ou rénové permettra le confinement de ses habitants en cas de feu de forêt et ne sera pas construit en bois (art. 13, 17, 20 et 24)",
  "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 17 et 24)",
];

const IF_SAINT_JEANNET = {
  id: "SJ_IF_2003",
  nom: "Plan de prévention des risques naturels prévisibles d'incendies de forêt de Saint-Jeannet",
  nomCourt: "PPR incendies de forêt de Saint-Jeannet",
  approbation: "approuvé le 15 mars 2013 et modifié le 15 octobre 2015 (modification n° 1)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27608/226778/file/ReglementModif1.pdf",
  sujets: SUJETS_IF,
  familles: {
    R: {
      libelle: "zones rouge R et rose R0",
      dispositions: {
        "Nouveaux projets interdits": "Tout projet, sauf : travaux agricoles et forestiers, ouvrages protégeant la forêt ou les constructions, locaux techniques de lutte contre l'incendie, piscines et bassins, lignes électriques HTB et THT (BT et HTA en conducteurs isolés), annexes sans occupation humaine permanente, locaux techniques agricoles ou forestiers, infrastructures et équipements publics compensant les risques induits ; pour l'existant : entretien et mise aux normes, une seule extension de 15 m² de surface de plancher par habitation, changements de destination encadrés, reconstruction d'un bâtiment sinistré (art. 5 et 6)",
        "Accès et voirie": "Reconstruction après un feu de forêt : voirie d'au moins 3,5 m depuis la voie publique avec un té de retournement de 10 m de profondeur, et voies privées ouvertes à la circulation desservant plusieurs bâtiments assez larges pour le croisement de deux véhicules sans ralentissement ni manœuvre (art. 6)",
        "Défense en eau": "Point d'eau normalisé à moins de 150 m pour une extension ou une reconstruction ; aucune voie défendue recensée au 21 janvier 2013 (art. 6 et annexe 5)",
        "Débroussaillement": "Abords des constructions, chantiers et installations sur 100 m, voies privées d'accès sur 10 m de part et d'autre ; premiers feuillages des arbres à 5 m au moins des constructions ; reconstruction après un feu de forêt : haies à plus de 10 m, sans espèces très combustibles, curage régulier des gouttières (art. 6 et 10)",
        "Implantation et matériaux": "Bâtiment étendu, rénové ou reconstruit permettant le confinement de ses habitants pendant une demi-heure au moins ; reconstruction après un feu de forêt, sur avis favorable de la sous-commission départementale et sans dépasser la surface initiale : murs et ouvertures coupe-feu une demi-heure, façades et couvertures M0, maisons en bois et à ossature bois interdites, cheminées à clapet et pare-étincelles, gouttières et auvents M1, réseau d'asperseurs autonome une demi-heure (15 m³/h, asperseurs tous les 10 m, motopompe) (art. 6 et 9)",
        "Établissements recevant du public": "Pas de changement de destination en établissement indispensable à la sécurité publique ou à la gestion de crise, en commerce de plus de 500 m² de surface de vente, en établissement accueillant des populations sensibles (crèches, écoles, collèges, lycées...) ni en établissement de plus de 300 personnes ; établissement accueillant du public, classé ERP ou non : asperseurs (15 m³/h pour 500 m², autonomie de 30 min) dans les deux ans, débroussaillement sur 100 m, accès spécifique pour les secours (art. 6, 38 et 39)",
        "Stockages": "Réserves d'hydrocarbures aériennes et canalisations d'alimentation à l'air libre interdites ; citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées, dans les cinq ans au plus ; reconstruction après un feu de forêt : combustibles solides et bois à plus de 10 m des bâtiments (art. 6 et 9)",
      },
    },
    B1: {
      libelle: "zones B1a et B1",
      dispositions: {
        "Nouveaux projets interdits": "Création et extension de campings, caravanings et habitations légères de loisirs ; constructions en bois (art. 13 et 20)",
        "Accès et voirie": `${VOIE_SJ} ; opération groupée au contact de la zone rouge : voie périphérique équipée de points d'eau normalisés, à double issue ou terminée par un retournement agréé, ouvrages privés pérennisés par le règlement de copropriété, le cahier des charges ou une ASL (art. 14 et 21)`,
        "Défense en eau": "Projet à 150 m au plus d'un point d'eau normalisé ; habitation de 1re famille : ou à 100 m au plus d'une voie défendue (aucune recensée au 21 janvier 2013) ; reconstruction d'un bâtiment sinistré : point d'eau normalisé à moins de 150 m (art. 12, 15, 19, 22 et annexe 5)",
        "Débroussaillement": "Voies privées d'accès sur 10 m de part et d'autre ; abords des installations classées présentant un danger d'explosion ou d'émanation nocive sur 100 m (art. 18 et 25)",
        "Implantation et matériaux": "Bâtiment nouveau d'une opération individuelle proche d'au moins deux bâtiments existants, la somme des distances n'excédant pas 100 m (sauf extension limitée) ; opération groupée : 4 bâtiments à l'hectare au moins ou plus de 600 m² de surface de plancher ; bâtiment nouveau ou rénové permettant le confinement de ses habitants (art. 16, 17, 23 et 24)",
        "Établissements recevant du public": `Terrains publics d'accueil des gens du voyage : voirie périmétrale avec un point d'eau normalisé tous les 300 m, débroussaillement sur 100 m, local de confinement de 1 m² par personne, fermeture en période rouge ; aménagement des campings existants admis ; ${ERP_PRES_ROUGE_SJ} (art. 12, 19, 38 et 39)`,
        "Stockages": HYDROCARBURES_SJ("17 et 24"),
      },
    },
    B2: {
      libelle: "zone bleue B2",
      dispositions: {
        "Accès et voirie": `${VOIE_SJ} (art. 28)`,
        "Défense en eau": "Projet à 200 m au plus d'un point d'eau normalisé ; habitation de 1re famille : ou à 150 m au plus d'une voie défendue (aucune recensée au 21 janvier 2013) (art. 29 et annexe 5)",
        "Débroussaillement": "Abords des constructions sur 50 m, voies privées d'accès sur 10 m de part et d'autre (art. 32)",
        "Établissements recevant du public": `${ERP_PRES_ROUGE_SJ.charAt(0).toUpperCase()}${ERP_PRES_ROUGE_SJ.slice(1)} (art. 38 et 39)`,
        "Stockages": HYDROCARBURES_SJ("31"),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : risque d'incendie de forêt fort ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: OBLIGATIONS_R_SJ,
    },
    R0: {
      famille: "R",
      sens: "danger fort : risque fort que les protections existantes ne permettent pas de défendre (secteurs de la ZAC Saint-Estève et du Collet de Moure) ; inconstructible sauf exceptions ; zonage modifiable par une modification du PPRIF une fois les travaux de défense prévus réalisés et réceptionnés",
      dispositions: {
        "Accès et voirie": "Travaux de protection admis pour rendre la zone défendable : voie de 3,5 m (5 m si elle dessert des constructions) entre l'espace naturel et le périmètre à protéger, pente inférieure à 15 %, rayons de courbure supérieurs à 9 m, deux issues sur les voies publiques, voies publiques élargies pour le croisement de deux véhicules ; ZAC Saint-Estève : accès existant recalibré (3,50 m, pente inférieure à 15 %) et second accès, au nord sur la RD 2210 ou par la piste située de l'autre côté du vallon ; Collet de Moure : piste périmétrale recalibrée, prolongée pour ceinturer le secteur et raccordée à l'accès sud vers la RD 2210 ; barrières éventuelles aux normes DFCI (art. 2 et 11)",
        "Défense en eau": "Points d'eau normalisés à chaque extrémité de la voie de protection et tous les 300 m au plus, avec des sur-largeurs de 3 m sur 15 m ; ZAC Saint-Estève et Collet de Moure : hydrants normalisés le long de la voie, distants de 300 m au plus (art. 2 et 11)",
        "Débroussaillement": "Bande de 100 m côté espace naturel à partir de la voie de protection ; ZAC Saint-Estève et Collet de Moure : débroussaillement maintenu sur 100 m vers l'espace naturel (art. 2 et 11)",
      },
      obligations: [
        ...OBLIGATIONS_R_SJ,
        "Les ouvrages de protection seront maintenus en état par leur maître d'ouvrage ou une association syndicale de propriétaires (art. 11)",
      ],
    },
    B1a: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré, au contact de la zone de risque fort ; constructible sous prescriptions renforcées",
      dispositions: {
        "Nouveaux projets interdits": "Aussi : parcs résidentiels de loisirs, villages vacances, stationnement isolé de caravanes ; constructions et installations en bois (art. 13)",
        "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m côté espace naturel le long de la voie périphérique d'une opération groupée (art. 14 et 18)",
      },
      obligations: [...OBLIGATIONS_B1_SJ, OBLIGATION_ABORDS(100, "18")],
    },
    B1: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré ; constructible sous prescriptions",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 50 m ; bande de 50 m côté espace naturel le long de la voie périphérique d'une opération groupée (art. 21 et 25)",
      },
      obligations: [...OBLIGATIONS_B1_SJ, OBLIGATION_ABORDS(50, "25")],
    },
    B2: {
      famille: "B2",
      sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        OBLIGATION_EAU(200, 150, "29", "défendue"),
        OBLIGATION_VOIE_SJ("28"),
        OBLIGATION_ABORDS(50, "32"),
        "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 31)",
      ],
    },
    NCR: ZONE_BLANCHE,
  },
};

/** Fiches des documents incendies de forêt, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [IF_LA_ROQUETTE, IF_SAINT_BLAISE, IF_SAINT_JEANNET];
