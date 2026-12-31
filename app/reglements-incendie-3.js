// Fiches des PPR incendies de forêt de Colomars, de Gattières et de La Gaude, rédigées à partir des règlements
// en vigueur ; modèle et usage : app/reglements.js et app/reglements-incendie.js. Résumés du titre II (projets
// nouveaux et existants) et des mesures à la charge des propriétaires ou exploitants ; les mesures de
// prévention, de protection et de sauvegarde à la charge des collectivités restent au règlement.

// Sujets des tableaux des PPR incendies de forêt.
const SUJETS_IF = ["Nouveaux projets interdits", "Accès et voirie", "Défense en eau", "Débroussaillement",
  "Implantation et matériaux", "Établissements recevant du public", "Stockages"];

const ZONE_BLANCHE = {
  famille: null,
  sens: "zone blanche, non concernée par le risque d'incendie de forêt",
  dispositions: {},
  obligations: [],
};
const OBLIGATION_EAU = (point, voie, art, qualite) => `Le projet sera situé à ${point} m au plus d'un point d'eau normalisé ou, pour une habitation de 1re famille, à ${voie} m au plus d'une voie ${qualite} (art. ${art})`;
const OBLIGATION_ABORDS = (m, art) => `Les abords des constructions seront débroussaillés sur ${m} m et maintenus en état débroussaillé (art. ${art})`;

// PPR incendies de forêt de Colomars, règlement approuvé par arrêté du 23 novembre 2015 : titre II, chap. 1
// (zone rouge, art. 5 et 6) et chap. 2 (B1 et B1a, art. 7 et 8 ; B2, art. 9 et 10) ; mesures à la charge des
// propriétaires ou exploitants du titre III (ERP, art. 12.5 ; réserves d'hydrocarbures, art. 12.6).
const MATIERES_CO = "Activités stockant ou produisant des matières pouvant générer, en cas de feu de forêt, des pollutions ou un danger pour l'homme, et leurs extensions, sauf celles nécessaires aux services publics";
const VOIE_CO = "Opération groupée : voies internes nouvelles à rayons de courbure supérieurs à 9 m, pente inférieure à 15 %, bande de roulement d'au moins 3 m (5 m si elles desservent des constructions), portail automatique à déverrouillage agréé ; opération individuelle : voie d'accès nouvelle à rayons de courbure supérieurs à 9 m, pente inférieure à 15 %, bande de roulement d'au moins 3 m ; impasse nouvelle de moins de 60 m ou terminée par une aire ou un té de retournement";
const OBLIGATION_VOIE_CO = (art) => `La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée desservant des constructions), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse de plus de 60 m sera terminée par une aire ou un té de retournement (art. ${art})`;
const CITERNES_CO = (art) => `Citernes d'hydrocarbures et leurs conduites enterrées ou, si l'enfouissement est techniquement difficile, ceintes d'un mur M0 coupe-feu 2 h dépassant de 0,50 m les soupapes, sans végétation ni combustible sur 5 m ; bouteilles de gaz derrière un muret M0 coupe-feu 1 h ; stockages de combustible non enterrés, bois et combustibles solides à plus de 10 m des constructions ; citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées dans les cinq ans (art. ${art} et 12.6)`;
const REGLES_ROUGES_CO = "murs en dur coupe-feu une demi-heure, façades et couvertures M0 (couvertures M1 à M3 admises sur support continu incombustible), ouvertures occultables coupe-feu une demi-heure, cheminées à clapet coupe-feu et pare-étincelles, conduites apparentes coupe-feu une demi-heure, gouttières, descentes et auvents M1";
const ERP_CO = "Établissement recevant du public (classé ERP ou non) en zone rouge, ou à moins de 100 m d'elle sauf ERP de 5e catégorie sans locaux à sommeil : asperseurs de 15 m³/h pour 500 m² avec 30 min d'autonomie ou dispositif validé par la sous-commission, débroussaillement sur 100 m et accès spécifique pour les secours, dans les cinq ans à compter de l'approbation (art. 12.5)";
const OBLIGATIONS_B1_CO = [
  OBLIGATION_EAU(150, 100, "7.1", "défendable"),
  OBLIGATION_VOIE_CO("7.1"),
  "Une reconstruction, une réparation ou un changement de destination sera défendu par un point d'eau normalisé à moins de 150 m (art. 7.1 et 8.1)",
  "Les conduites apparentes seront coupe-feu une demi-heure et les gouttières et descentes en matériau M1 au moins (art. 7.2)",
  "Les citernes d'hydrocarbures et leurs conduites seront enterrées (art. 7.2 et 12.6)",
];

const IF_COLOMARS = {
  id: "CO_IF_2003",
  nom: "Plan de prévention des risques naturels prévisibles d'incendies de forêt de Colomars",
  nomCourt: "PPR incendies de forêt de Colomars",
  approbation: "approuvé le 23 novembre 2015",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/25824/216019/file/Reglement.pdf",
  sujets: SUJETS_IF,
  familles: {
    R: {
      libelle: "zone rouge R",
      dispositions: {
        "Nouveaux projets interdits": "Tout ouvrage ou construction, sauf : travaux agricoles et forestiers, ouvrages réduisant les risques, locaux techniques de lutte contre les incendies, canalisations souterraines, plans d'eau, piscines et bassins ; sous conditions : annexes, aménagements légers et constructions agricoles ou forestières hors habitation, aménagements légers et locaux de loisirs de plein air, lignes électriques enterrées ou isolées sous 63 kV, infrastructures et équipements publics compensant les risques induits, reconstruction sans dépasser la surface de plancher initiale ; pour l'existant : une seule extension de 15 m² de surface de plancher par habitation, extensions limitées de locaux techniques, changements de destination, réparation des bâtiments partiellement sinistrés (art. 5.1 et 6.1)",
        "Accès et voirie": "Reconstruction ou réparation après un feu de forêt, sur avis de la sous-commission départementale : voirie d'au moins 3,5 m depuis la voie publique avec un té de retournement de 10 m de profondeur (art. 5.1 et 6.1)",
        "Défense en eau": "Point d'eau normalisé à moins de 150 m pour une reconstruction, une réparation, une extension ou un changement de destination ; réserve d'eau annexe d'une habitation équipée d'une motopompe thermique de 15 m³/h rangée dans un coffre incombustible (art. 5.1, 5.3, 6.1 et 6.3)",
        "Débroussaillement": "Abords des constructions, chantiers et installations sur 100 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions, essences très inflammables proscrites près des bâtiments ; curage au moins annuel des gouttières et toitures (art. 5.3 et 6.3)",
        "Implantation et matériaux": `Enveloppe, hors bâtiments agricoles ou forestiers : ${REGLES_ROUGES_CO} ; reconstruction ou réparation après un feu de forêt : réseau d'asperseurs autonome une demi-heure (15 m³/h, asperseurs tous les 10 m, motopompe) ; barbecues fixes à pare-étincelles et bac à cendres (art. 5.2, 5.3 et 6.2)`,
        "Établissements recevant du public": `Pas de changement de destination en établissement de secours ou en établissement sensible (ERP des 1re à 3e catégories, maisons de retraite, écoles, crèches, campings...) ; ${ERP_CO.charAt(0).toLowerCase()}${ERP_CO.slice(1)}`.replace(" (art. 12.5)", " (art. 6.1 et 12.5)"),
        "Stockages": CITERNES_CO("5.2, 5.3"),
      },
    },
    B1: {
      libelle: "zones B1 et B1a",
      dispositions: {
        "Nouveaux projets interdits": `${MATIERES_CO} (art. 7.1 et 8.1)`,
        "Accès et voirie": `${VOIE_CO} ; opération groupée au contact de la zone rouge : voie périphérique équipée de points d'eau normalisés, à double issue ou terminée par un retournement agréé (art. 7.1)`,
        "Défense en eau": "Constructions à 150 m au plus d'un point d'eau normalisé ; habitation de 1re famille : à 100 m au plus d'une voie défendable ou à 150 m d'un point d'eau ; reconstruction, réparation ou changement de destination : point d'eau à moins de 150 m ; réserve d'eau annexe d'une habitation équipée d'une motopompe de 15 m³/h (art. 7.1, 7.3 et 8.1)",
        "Débroussaillement": "Voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions, essences très inflammables proscrites près des bâtiments (art. 7.3)",
        "Implantation et matériaux": "Conduites apparentes coupe-feu une demi-heure, gouttières et descentes en matériau M1 au moins ; barbecues fixes à pare-étincelles et bac à cendres (art. 7.2 et 7.3)",
        "Établissements recevant du public": `Aires d'accueil des gens du voyage, campings, caravanings et habitations légères de loisirs : voirie périmétrale de 3 m avec un point d'eau normalisé tous les 300 m, débroussaillement sur 100 m au-delà, local de confinement de 1 m² par personne (art. 7.1) ; ${ERP_CO.charAt(0).toLowerCase()}${ERP_CO.slice(1)}`,
        "Stockages": CITERNES_CO("7.2, 7.3"),
      },
    },
    B2: {
      libelle: "zone bleue B2",
      dispositions: {
        "Nouveaux projets interdits": `${MATIERES_CO} (art. 9.1 et 10.1)`,
        "Accès et voirie": `${VOIE_CO} (art. 9.1)`,
        "Défense en eau": "Constructions à 200 m au plus d'un point d'eau normalisé ; habitation de 1re famille : à 150 m au plus d'une voie défendable ou à 200 m d'un point d'eau ; reconstruction, réparation ou changement de destination : point d'eau à moins de 200 m (art. 9.1 et 10.1)",
        "Débroussaillement": "Abords des constructions sur 50 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions (art. 9.3)",
        "Établissements recevant du public": ERP_CO,
        "Stockages": CITERNES_CO("9.2, 9.3"),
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
        "Les reconstructions, réparations, extensions et changements de destination admis seront défendus par un point d'eau normalisé à moins de 150 m (art. 5.1 et 6.1)",
        `Les bâtiments et leurs extensions respecteront les règles de construction de la zone rouge : ${REGLES_ROUGES_CO} (art. 5.2 et 6.2)`,
        OBLIGATION_ABORDS(100, "5.3 et 6.3"),
        "Les premiers feuillages des arbres seront maintenus à 3 m au moins des constructions (art. 5.3 et 6.3)",
        "Les citernes d'hydrocarbures et leurs conduites seront enterrées ou, à défaut, ceintes d'un mur M0 coupe-feu 2 h (art. 5.2)",
        "Un établissement recevant du public sera équipé d'asperseurs ou d'un dispositif validé, débroussaillé sur 100 m et doté d'un accès spécifique pour les secours (art. 12.5)",
      ],
    },
    B1a: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré à fort ; constructible sous prescriptions renforcées",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m côté espace naturel le long de la voie périphérique d'une opération groupée (art. 7.1 et 7.3)",
        "Implantation et matériaux": `À moins de 100 m d'une zone rouge : règles de construction de la zone rouge (${REGLES_ROUGES_CO}) (art. 7.2)`,
        "Établissements recevant du public": "Établissements sensibles interdits (définis à l'art. 4 : ERP des 1re à 3e catégories, maisons de retraite, écoles, crèches, campings...), y compris par extension ou changement de destination (art. 7.1 et 8.1)",
      },
      obligations: [
        ...OBLIGATIONS_B1_CO,
        OBLIGATION_ABORDS(100, "7.3"),
        "À moins de 100 m d'une zone rouge, les bâtiments respecteront les règles de construction de la zone rouge (art. 7.2)",
        "Aucun établissement sensible ne sera créé, étendu ni installé par changement de destination (art. 7.1 et 8.1)",
      ],
    },
    B1: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré ; constructible sous prescriptions",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 50 m ; bande de 50 m côté espace naturel le long de la voie périphérique d'une opération groupée (art. 7.1 et 7.3)",
      },
      obligations: [...OBLIGATIONS_B1_CO, OBLIGATION_ABORDS(50, "7.3")],
    },
    B2: {
      famille: "B2",
      sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        OBLIGATION_EAU(200, 150, "9.1", "défendable"),
        OBLIGATION_VOIE_CO("9.1"),
        "Une reconstruction, une réparation ou un changement de destination sera défendu par un point d'eau normalisé à moins de 200 m (art. 9.1 et 10.1)",
        OBLIGATION_ABORDS(50, "9.3"),
        "Les citernes d'hydrocarbures et leurs conduites seront enterrées (art. 9.2 et 12.6)",
      ],
    },
    ZNR: ZONE_BLANCHE,
  },
};

// Règlements de Gattières (approuvé le 11 décembre 2013) et de La Gaude (approuvé le 17 février 2014, modifié le
// 8 septembre 2025), de même plan : titre II, chap. 1 (zones rouge et rose, art. 5 à 10 ; zone rose R0, art. 11)
// et chap. 2 (B1a, art. 12 à 18 ; B1, art. 19 à 25 ; B2, art. 26 à 32) ; titre 4 (établissements accueillant du
// public) ; annexe 1 (règles de construction).
const HYDROCARBURES = (art) => `Réserves d'hydrocarbures aériennes et canalisations d'alimentation à l'air libre interdites ; citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées, dans les cinq ans au plus (art. ${art})`;
const VOIE = (impasseGroupee) => `Opération groupée : voies internes de 5 m au moins (ou solution agréée par le SDIS), rayons de courbure supérieurs à 9 m, pente inférieure à 15 %, impasse nouvelle de moins de 60 m ${impasseGroupee} une aire ou un té de retournement, portail automatique à déverrouillage agréé ; opération individuelle : voie d'accès nouvelle de 3 m au moins, rayons de courbure supérieurs à 9 m, pente inférieure à 15 %, impasse nouvelle de moins de 60 m ou terminée par une aire ou un té de retournement`;
const OBLIGATION_VOIE = (art) => `La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée, ou solution agréée par le SDIS), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse de plus de 60 m sera terminée par une aire ou un té de retournement (art. ${art})`;
const RECONSTRUCTION = "murs en dur coupe-feu une demi-heure, façades et couvertures M0, ouvertures occultables coupe-feu une demi-heure, cheminées à clapet et pare-étincelles, conduites apparentes coupe-feu une demi-heure, gouttières et auvents M1, maisons en bois et à ossature bois interdites, réseau d'asperseurs autonome une demi-heure, haies à plus de 10 m";
const ROUGE = (art6) => `Tout projet, sauf : travaux agricoles et forestiers, ouvrages de protection, locaux techniques de lutte contre les incendies, piscines et bassins, lignes électriques HTB et THT ; sous conditions : annexes sans occupation humaine permanente, locaux agricoles ou forestiers, ${art6}lignes BT et HTA en conducteurs isolés, infrastructures et équipements publics compensant les risques induits ; pour l'existant : une seule extension de 15 m² de surface de plancher par habitation, changements de destination encadrés, reconstruction d'un bâtiment sinistré (art. 5 et 6)`;
const OBLIGATION_ISOLE = "Un bâtiment nouveau d'une opération individuelle sera proche d'au moins deux bâtiments existants, la somme des distances n'excédant pas 100 m ; une opération groupée comptera au moins 4 bâtiments à l'hectare ou plus de 600 m² de surface de plancher (art. 16 et 23)";

/** Fiche commune de Gattières et de La Gaude ; `p` porte ce qui diffère d'un règlement à l'autre. */
function ficheGattieresLaGaude(p) {
  const feuillages = (art) => (p.feuillagesBleus ? ` ; premiers feuillages des arbres à 5 m au moins des constructions (art. ${art})` : ` (art. ${art})`);
  const erpProches = `Établissement accueillant du public à moins de 100 m d'une zone rouge, sauf petit établissement sans locaux à sommeil : ${p.erp} (titre 4)`;
  return {
    id: p.id,
    nom: `Plan de prévention des risques naturels prévisibles d'incendies de forêt de ${p.commune}`,
    nomCourt: `PPR incendies de forêt de ${p.commune}`,
    approbation: p.approbation,
    lien: p.lien,
    sujets: SUJETS_IF,
    familles: {
      R: {
        libelle: "zones rouge R et rose R0",
        dispositions: {
          "Nouveaux projets interdits": ROUGE(p.loisirs ? "aménagements légers de loisirs de plein air, " : ""),
          "Accès et voirie": "Reconstruction après un feu de forêt, sur avis favorable de la sous-commission départementale : voirie d'au moins 3,5 m depuis la voie publique avec un té de retournement de 10 m de profondeur, voies privées desservant plusieurs bâtiments permettant le croisement de deux véhicules (art. 6)",
          "Défense en eau": "Point d'eau normalisé à moins de 150 m pour l'extension de 15 m² et pour une reconstruction (art. 6)",
          "Débroussaillement": "Abords des constructions, chantiers et installations sur 100 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 5 m au moins des constructions (art. 10)",
          "Implantation et matériaux": `Extension, rénovation ou reconstruction : bâtiment permettant le confinement de ses habitants pendant une demi-heure au moins (annexe 1) ; reconstruction après un feu de forêt, sans dépasser la surface de plancher initiale : ${RECONSTRUCTION} (art. 6 et 9)`,
          "Établissements recevant du public": `Pas de changement de destination en établissement indispensable à la sécurité publique ou à la gestion de crise, en commerce de plus de 500 m² de surface de vente ni en établissement sensible (maison de retraite, crèche, établissement de plus de 300 personnes...) (art. 6) ; établissement accueillant du public : ${p.erp} (titre 4)`,
          "Stockages": `${HYDROCARBURES("9")} ; reconstruction après un feu de forêt : combustibles solides et bois à plus de 10 m des bâtiments (art. 6)`,
        },
      },
      B1: {
        libelle: "zones B1a et B1",
        dispositions: {
          "Nouveaux projets interdits": "Création et extension de campings, caravanings et habitations légères de loisirs ; constructions et installations en bois en B1a, constructions et ossatures en bois en B1 (art. 12 et 19)",
          "Accès et voirie": `Opération groupée au contact de la zone rouge : voie périphérique équipée de points d'eau normalisés, à double issue ou terminée par un retournement agréé${p.perennisation ? " ; ouvrages de protection privés pérennisés par le règlement de copropriété, le cahier des charges du lotissement ou les statuts d'une ASL" : ""} (art. 14 et 21)`,
          "Défense en eau": "Projet à 150 m au plus d'un point d'eau normalisé ou, pour une habitation de 1re famille, à 100 m au plus d'une voie défendue ; reconstruction : point d'eau à moins de 150 m (art. 13, 15, 20 et 22)",
          "Débroussaillement": `Voies privées d'accès sur 10 m au plus de part et d'autre${feuillages("18 et 25")}`,
          "Implantation et matériaux": "Bâtiment nouveau d'une opération individuelle proche d'au moins deux bâtiments existants, la somme des distances n'excédant pas 100 m (sauf extension limitée) ; opération groupée : 4 bâtiments à l'hectare au moins ou plus de 600 m² de surface de plancher ; bâtiment nouveau ou rénové permettant le confinement de ses habitants (annexe 1) ; mesures de l'annexe 1 recommandées pour les bâtiments existants (art. 16, 17, 23 et 24)",
          "Établissements recevant du public": `Terrains publics d'accueil des gens du voyage : voirie périmétrale avec un point d'eau normalisé tous les 300 m, débroussaillement sur 100 m au-delà, local de confinement de 1 m² par personne, fermeture en période rouge (art. 13 et 20) ; ${erpProches.charAt(0).toLowerCase()}${erpProches.slice(1)}`,
          "Stockages": HYDROCARBURES("17 et 24"),
        },
      },
      B2: {
        libelle: "zone bleue B2",
        dispositions: {
          "Accès et voirie": `${VOIE("ou terminée par")} (art. 28)`,
          "Défense en eau": "Projet à 200 m au plus d'un point d'eau normalisé ou, pour une habitation de 1re famille, à 150 m au plus d'une voie défendue (art. 29)",
          "Débroussaillement": `Abords des constructions sur 50 m, voies privées d'accès sur 10 m au plus de part et d'autre${feuillages("32")}`,
          "Implantation et matériaux": "Règles de construction et de prévention de l'annexe 1 recommandées pour les bâtiments à créer, à rénover ou existants (art. 31)",
          "Établissements recevant du public": erpProches,
          "Stockages": HYDROCARBURES("31"),
        },
      },
    },
    zones: {
      R: {
        famille: "R",
        sens: "danger fort : risque d'incendie de forêt fort ; inconstructible sauf exceptions",
        dispositions: {},
        obligations: p.obligationsR,
      },
      R0: {
        famille: "R",
        sens: `danger fort : risque fort que les protections existantes ne permettent pas de défendre (${p.secteursR0}) ; inconstructible sauf exceptions, zonage révisable après les travaux de défense prévus`,
        dispositions: {
          "Accès et voirie": `${p.travauxR0} ; travaux de protection admis pour rendre la zone défendable : voie de 3,5 m (5 m si elle dessert des constructions) entre l'espace naturel et les constructions, pente inférieure à 15 %, rayons de courbure supérieurs à 9 m, points d'eau normalisés à chaque extrémité et tous les 300 m au plus avec sur-largeurs de 3 m sur 15 m, bande débroussaillée de 100 m côté espace naturel, deux issues sur les voies publiques, voies publiques élargies pour le croisement ; entretien par le maître d'ouvrage ou une ASL (art. 2 et 11)`,
        },
        obligations: p.obligationsR,
      },
      B1a: {
        famille: "B1",
        sens: "danger limité : risque d'incendie de forêt modéré, au contact de la zone de risque fort ; constructible sous prescriptions renforcées",
        dispositions: {
          "Accès et voirie": `${VOIE("et terminée par")} (art. 14)`,
          "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m côté espace naturel le long de la voie périphérique d'une opération groupée (art. 14 et 18)",
        },
        obligations: [
          OBLIGATION_EAU(150, 100, "15", "défendue"),
          `${OBLIGATION_VOIE("14").slice(0, -" (art. 14)".length)} ; dans une opération groupée, elle aura moins de 60 m et en sera équipée (art. 14)`,
          OBLIGATION_ISOLE.replace("art. 16 et 23", "art. 16"),
          "Le bâtiment permettra le confinement de ses habitants en cas de feu de forêt et ne sera pas construit en bois (art. 12 et 17)",
          OBLIGATION_ABORDS(100, "18"),
          "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 17)",
        ],
      },
      B1: {
        famille: "B1",
        sens: "danger limité : risque d'incendie de forêt modéré ; constructible sous prescriptions",
        dispositions: {
          "Accès et voirie": `${VOIE("ou terminée par")} (art. 21)`,
          "Débroussaillement": "Abords des constructions sur 50 m ; bande de 50 m côté espace naturel le long de la voie périphérique d'une opération groupée (art. 21 et 25)",
        },
        obligations: [
          OBLIGATION_EAU(150, 100, "22", "défendue"),
          OBLIGATION_VOIE("21"),
          OBLIGATION_ISOLE.replace("art. 16 et 23", "art. 23"),
          "Le bâtiment permettra le confinement de ses habitants en cas de feu de forêt et ne sera pas construit en bois (art. 19 et 24)",
          OBLIGATION_ABORDS(50, "25"),
          "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 24)",
        ],
      },
      B2: {
        famille: "B2",
        sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
        dispositions: {},
        obligations: [
          OBLIGATION_EAU(200, 150, "29", "défendue"),
          OBLIGATION_VOIE("28"),
          OBLIGATION_ABORDS(50, "32"),
          "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 31)",
        ],
      },
      ...p.blanches,
    },
  };
}

const OBLIGATIONS_R = (erp) => [
  "Aucune construction nouvelle ne sera réalisée hors des exceptions de la zone ; une habitation existante ne pourra recevoir qu'une seule extension de 15 m² de surface de plancher, défendue par un point d'eau normalisé à moins de 150 m (art. 5 et 6)",
  "Le bâtiment étendu, rénové ou reconstruit permettra le confinement de ses habitants pendant une demi-heure au moins (art. 9)",
  "Les abords des constructions seront débroussaillés sur 100 m et les premiers feuillages des arbres maintenus à 5 m au moins des constructions (art. 10)",
  "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 9)",
  `Un établissement accueillant du public sera équipé ${erp} (titre 4)`,
];

const IF_GATTIERES = ficheGattieresLaGaude({
  id: "GA_IF_2003",
  commune: "Gattières",
  approbation: "approuvé le 11 décembre 2013",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26236/218754/file/Reglement.pdf",
  loisirs: false,
  perennisation: false,
  feuillagesBleus: true,
  erp: "asperseurs de 15 m³/h pour 500 m² avec 30 min d'autonomie, ou dispositif validé par la sous-commission, dans les deux ans à compter de l'approbation, à la charge des propriétaires ou exploitants",
  secteursR0: "secteur des Feraillons",
  travauxR0: "Secteur des Feraillons : voie de liaison entre les accès nord et sud, hydrant normalisé, débroussaillement sur 100 m, barrières éventuelles à fermeture de type DFCI",
  obligationsR: OBLIGATIONS_R("d'asperseurs ou d'un dispositif validé par la sous-commission dans les deux ans à compter de l'approbation"),
  blanches: { ZNR: ZONE_BLANCHE },
});

const IF_LA_GAUDE = ficheGattieresLaGaude({
  id: "LG_IF_2003",
  commune: "La Gaude",
  approbation: "approuvé le 17 février 2014 et modifié le 8 septembre 2025 (modification n° 1)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/56987/437371/file/20250905_PPRIF_LaGaude_page_garde_reglement_signee.pdf",
  loisirs: true,
  perennisation: true,
  feuillagesBleus: false,
  erp: "asperseurs de 15 m³/h pour 500 m² avec 30 min d'autonomie, ou dispositif validé par la sous-commission, dans les deux ans à compter de l'approbation ; débroussaillement sur 100 m ; accès spécifique pour les secours ; à la charge des propriétaires ou exploitants",
  secteursR0: "secteurs de Montgros et des Chauvets",
  travauxR0: "Montgros : voie périmétrale de 3,50 m au moins et de pente inférieure à 15 % entre le chemin d'accès et la RD 118, hydrant normalisé existant complété si besoin pour 300 m au plus entre hydrants, débroussaillement sur 100 m, barrières éventuelles aux normes DFCI ; Chauvets ouest : voie de liaison entre l'allée et la fin du chemin des Chauvets, hydrants tous les 300 m au plus, débroussaillement sur 100 m ; Chauvets est : voie périmétrale du chemin des Chauvets à la RD 118, hydrants tous les 300 m au plus, débroussaillement sur 100 m ; sous-secteur nord : liaison entre l'impasse des Chauvets et la RD 118",
  obligationsR: OBLIGATIONS_R("d'asperseurs ou d'un dispositif validé par la sous-commission dans les deux ans à compter de l'approbation, débroussaillé sur 100 m et doté d'un accès spécifique pour les secours"),
  blanches: { NCR: ZONE_BLANCHE },
});

/** Fiches des documents incendies de forêt, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [IF_COLOMARS, IF_GATTIERES, IF_LA_GAUDE];
