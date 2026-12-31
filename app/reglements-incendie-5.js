// Fiches des PPR incendies de forêt de Saint-Laurent-du-Var, de Saint-Martin-du-Var et de Vence, rédigées à
// partir des règlements en vigueur ; modèle et usage : app/reglements.js et app/reglements-incendie.js.
// Résumés du titre II (projets nouveaux et existants) et des mesures du titre III ou IV à la charge des
// propriétaires (établissements recevant du public, réserves d'hydrocarbures) ; les mesures de prévention, de
// protection et de sauvegarde à la charge des collectivités restent au règlement.

// Sujets des tableaux des PPR incendies de forêt.
const SUJETS_IF = ["Nouveaux projets interdits", "Accès et voirie", "Défense en eau", "Débroussaillement",
  "Implantation et matériaux", "Établissements recevant du public", "Stockages"];

const MATIERES = "Activités stockant ou produisant des matières dangereuses ou polluantes en cas de feu de forêt, sauf celles des services publics";
const VOIE = "voie d'accès nouvelle : rayons de courbure supérieurs à 9 m, pente inférieure à 15 %, bande de roulement d'au moins 3 m (5 m pour une voie interne desservant des constructions d'une opération groupée) ; impasse nouvelle de moins de 60 m ou terminée par une aire ou un té de retournement ; portail d'une opération groupée à déverrouillage agréé";
const OBLIGATION_VOIE = (art) => `La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse de plus de 60 m sera terminée par une aire ou un té de retournement (art. ${art})`;
const OBLIGATION_EAU = (point, voie, art, qualite) => `Le projet sera situé à ${point} m au plus d'un point d'eau normalisé ou, pour une habitation de 1re famille, à ${voie} m au plus d'une voie ${qualite} (art. ${art})`;
const OBLIGATION_ABORDS = (m, art) => `Les abords des constructions seront débroussaillés sur ${m} m et maintenus en état débroussaillé (art. ${art})`;
const ZONE_BLANCHE = {
  famille: null,
  sens: "zone blanche, non concernée par le risque d'incendie de forêt",
  dispositions: {},
  obligations: [],
};

// PPR incendies de forêt de Saint-Laurent-du-Var, approuvé le 8 juillet 2014 : titre II, chap. 1 (zone rouge, art. 5 à 10) et chap. 2 (B1a,
// art. 11 à 17 ; B1, art. 18 à 24 ; B2, art. 25 à 31) ; titre 4 (établissements recevant du public, sans numéro
// d'article).
const VOIE_SL = (lien) => `Voies internes d'une opération groupée de 5 m (ou solution agréée par le SDIS), impasse de moins de 60 m ${lien} terminée par une aire ou un té de retournement, portail automatique à déverrouillage agréé ; voie d'accès nouvelle d'une opération individuelle de 3 m au moins, impasse de moins de 60 m ou terminée par une aire ou un té ; rayons de courbure supérieurs à 9 m, pente inférieure à 15 %`;
const OBLIGATION_VOIE_SL = (art) => `La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse d'opération groupée aura moins de 60 m et une aire ou un té de retournement en bout, celle d'une opération individuelle de plus de 60 m en sera équipée (art. ${art})`;
const HYDROCARBURES_SL = (art) => `Réserves d'hydrocarbures aériennes et canalisations d'alimentation à l'air libre interdites ; citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées, conduites enfouies, dans les 5 ans suivant l'approbation (art. ${art})`;
const ERP_PROCHE_SL = "établissement recevant ou accueillant du public à moins de 100 m d'une zone rouge, sauf petit établissement sans locaux à sommeil : mêmes règles qu'en zone rouge (asperseurs ou dispositif validé par la sous-commission, débroussaillement sur 100 m, accès spécifique pour les secours)";
const OBLIGATIONS_B1_SL = [
  OBLIGATION_EAU(150, 100, "14 et 21", "défendue"),
  OBLIGATION_VOIE_SL("13 et 20"),
  "Un bâtiment nouveau d'une opération individuelle sera proche d'au moins deux bâtiments existants, la somme des distances n'excédant pas 100 m, sauf extension limitée (art. 15 et 22)",
  "Le bâtiment projeté ou rénové permettra le confinement de ses habitants en cas de feu de forêt et ne sera pas construit en bois (art. 11, 16, 18 et 23)",
  "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 16 et 23)",
];

const IF_SAINT_LAURENT = {
  id: "SL_IF_2003",
  nom: "Plan de prévention des risques naturels prévisibles d'incendies de forêt de Saint-Laurent-du-Var",
  nomCourt: "PPR incendies de forêt de Saint-Laurent-du-Var",
  approbation: "approuvé le 8 juillet 2014",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27629/226902/file/Reglement.pdf",
  sujets: SUJETS_IF,
  familles: {
    R: {
      libelle: "zone rouge R",
      dispositions: {
        "Nouveaux projets interdits": "Tout projet, sauf : travaux agricoles et forestiers, ouvrages de protection de la forêt ou des constructions existantes, locaux techniques de lutte contre les incendies, piscines et bassins, lignes HTB et THT ; sous conditions : annexes sans occupation humaine permanente, locaux techniques agricoles ou forestiers, lignes BT et HTA en conducteurs isolés, infrastructures et équipements publics compensant les risques induits ; pour l'existant : entretien et mise aux normes de confort, une seule extension de 15 m² de surface de plancher par habitation, changements de destination encadrés, reconstruction d'un bâtiment sinistré (art. 5 et 6)",
        "Accès et voirie": "Reconstruction après un feu de forêt : voirie d'au moins 3,5 m depuis la voie publique avec un té de retournement de 10 m de profondeur ; voies privées desservant plusieurs bâtiments assez larges pour le croisement de 2 véhicules sans ralentissement ni manœuvre (art. 6)",
        "Défense en eau": "Point d'eau normalisé à moins de 150 m pour une extension ou une reconstruction ; reconstruction après un feu de forêt : réseau d'asperseurs autonome une demi-heure (débit unitaire 15 m³/h, asperseurs tous les 10 m, motopompe) (art. 6)",
        "Débroussaillement": "Abords des constructions, chantiers et installations sur 100 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 5 m au moins des constructions ; reconstruction après un feu de forêt : haies à plus de 10 m, sans espèces très combustibles (art. 6 et 10)",
        "Implantation et matériaux": "Bâtiment étendu, rénové ou reconstruit permettant le confinement de ses occupants pendant une demi-heure au moins ; reconstruction après un feu de forêt, sur avis favorable de la sous-commission départementale et sans dépasser la surface de plancher initiale : murs coupe-feu une demi-heure, façades et couvertures M0, ouvertures occultables coupe-feu une demi-heure, cheminées à clapet et pare-étincelles, conduites apparentes coupe-feu une demi-heure, gouttières et auvents M1, maisons en bois et à ossature bois interdites (art. 6 et 9)",
        "Établissements recevant du public": "Pas de changement de destination en établissement indispensable à la sécurité publique ou à la gestion de crise, en commerce de plus de 500 m² de surface de vente ni en établissement sensible (maison de retraite, crèche, établissement de plus de 300 personnes...) ; établissement recevant ou accueillant du public : asperseurs (15 m³/h pour 500 m², autonomie de 30 minutes) ou dispositif validé par la sous-commission dans les 2 ans suivant l'approbation, débroussaillement sur 100 m et accès spécifique pour les secours (art. 6 et titre 4)",
        "Stockages": "Réserves d'hydrocarbures aériennes et canalisations d'alimentation à l'air libre interdites ; citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées, conduites enfouies, dans les 5 ans suivant l'approbation ; reconstruction après un feu de forêt : combustibles solides et tas de bois à plus de 10 m des bâtiments (art. 6 et 9)",
      },
    },
    B1: {
      libelle: "zones B1a et B1",
      dispositions: {
        "Nouveaux projets interdits": "Création et extension des campings, caravanings et habitations légères de loisirs ; constructions en bois (installations en bois en B1a, ossatures en bois en B1) (art. 11 et 18)",
        "Accès et voirie": `${VOIE_SL("et")} ; opération groupée au contact de la zone rouge : voie périphérique équipée de points d'eau normalisés, à double issue ou terminée par un retournement agréé (art. 13 et 20)`,
        "Défense en eau": "Projet à 150 m au plus d'un point d'eau normalisé ou, pour une habitation de 1re famille, à 100 m au plus d'une voie défendue, distances mesurées sur la voie des engins d'incendie ; reconstruction d'un bâtiment sinistré : point d'eau normalisé à moins de 150 m (art. 12, 14, 19 et 21)",
        "Débroussaillement": "Voies privées d'accès sur 10 m au plus de part et d'autre (art. 17 et 24)",
        "Implantation et matériaux": "Bâtiment nouveau d'une opération individuelle proche d'au moins deux bâtiments existants, la somme des distances n'excédant pas 100 m, sauf extension limitée (30 % de la surface de plancher, 200 m² au total) ; opération groupée : 4 bâtiments à l'hectare au moins ou plus de 600 m² de surface de plancher ; bâtiment projeté ou rénové permettant le confinement de ses habitants (art. 15, 16, 22 et 23)",
        "Établissements recevant du public": `Terrains publics d'accueil des gens du voyage : voirie périmétrale avec points d'eau tous les 300 m, débroussaillement sur 100 m, local de confinement de 1 m² par personne, fermeture en période rouge ; ${ERP_PROCHE_SL} (art. 12, 19 et titre 4)`,
        "Stockages": HYDROCARBURES_SL("16 et 23"),
      },
    },
    B2: {
      libelle: "zone bleue B2",
      dispositions: {
        "Accès et voirie": `${VOIE_SL("ou")} (art. 27)`,
        "Défense en eau": "Projet à 200 m au plus d'un point d'eau normalisé ou, pour une habitation de 1re famille, à 150 m au plus d'une voie défendue, distances mesurées sur la voie des engins d'incendie (art. 28)",
        "Débroussaillement": "Abords des constructions sur 50 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions (art. 31)",
        "Implantation et matériaux": "Règles de construction et de prévention de l'annexe 1 seulement recommandées (art. 30)",
        "Établissements recevant du public": `${ERP_PROCHE_SL.charAt(0).toUpperCase()}${ERP_PROCHE_SL.slice(1)} (titre 4)`,
        "Stockages": HYDROCARBURES_SL("30"),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : risque d'incendie de forêt fort ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: [
        "Aucune construction nouvelle ne sera réalisée hors des exceptions de la zone ; une habitation existante ne pourra recevoir qu'une seule extension de 15 m² de surface de plancher, défendue par un point d'eau normalisé à moins de 150 m (art. 5 et 6)",
        "Le bâtiment étendu, rénové ou reconstruit permettra le confinement de ses occupants pendant une demi-heure au moins (art. 9)",
        "Les abords des constructions seront débroussaillés sur 100 m et les premiers feuillages des arbres maintenus à 5 m au moins des constructions (art. 10)",
        "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 9)",
        "Un établissement recevant du public sera équipé d'asperseurs ou d'un dispositif validé par la sous-commission, avec un débroussaillement sur 100 m et un accès pour les secours (titre 4)",
      ],
    },
    B1a: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré, au contact de la zone de risque fort ; constructible sous prescriptions renforcées",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m le long de la voie périphérique d'une opération groupée ; premiers feuillages des arbres à 5 m au moins des constructions (art. 13 et 17)",
      },
      obligations: [
        ...OBLIGATIONS_B1_SL,
        "Les abords des constructions seront débroussaillés sur 100 m et les premiers feuillages des arbres maintenus à 5 m au moins des constructions (art. 17)",
      ],
    },
    B1: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré ; constructible sous prescriptions",
      dispositions: {
        "Débroussaillement": "Abords des constructions : profondeur fixée par le préfet dans une limite de 10 m, selon le texte de l'article, qui reprend la formule des voies privées ; bande de 50 m le long de la voie périphérique d'une opération groupée ; premiers feuillages des arbres à 3 m au moins des constructions (art. 20 et 24)",
      },
      obligations: [
        ...OBLIGATIONS_B1_SL,
        "Les abords des constructions et des voies privées d'accès seront débroussaillés sur la profondeur fixée par le préfet, 10 m au plus selon le texte (art. 24)",
      ],
    },
    B2: {
      famille: "B2",
      sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        OBLIGATION_EAU(200, 150, "28", "défendue"),
        "La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse de plus de 60 m sera terminée par une aire ou un té de retournement (art. 27)",
        OBLIGATION_ABORDS(50, "31"),
        "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 30)",
      ],
    },
    ZNC: ZONE_BLANCHE,
  },
};

// PPR incendies de forêt de Saint-Martin-du-Var, règlement approuvé le 9 novembre 2015 : titre II, chap. 1
// (zone rouge, art. 5 et 6 ; zone rose du plateau des Condamines, art. 7) et chap. 2 (B1 et B1a, art. 8 et 9 ;
// B2, art. 10 et 11) ; titre III, art. 13.4 (établissements recevant du public) et 13.5 (hydrocarbures).
const CITERNES_SM = (art) => `Citernes d'hydrocarbures et leurs conduites enterrées, ou ceintes d'un mur M0 coupe-feu 2 h si l'enfouissement est difficile ; bouteilles de gaz derrière un muret M0 coupe-feu 1 h ; combustibles non enterrés à 10 m au moins des constructions, bois et combustibles solides à plus de 10 m des bâtiments ; citernes aériennes existantes à supprimer ou à enterrer dans les 5 ans suivant l'approbation (art. ${art})`;
const REGLES_ROUGES_SM = "murs coupe-feu une demi-heure, façades et couvertures M0, ouvertures occultables coupe-feu une demi-heure, cheminées à clapet et pare-étincelles, conduites apparentes coupe-feu une demi-heure, gouttières et auvents M1";
const ERP_ROUGE = (delai) => `établissement recevant du public (classé ERP ou non) : asperseurs (15 m³/h pour 500 m², autonomie de 30 minutes) ou dispositif validé par la sous-commission, débroussaillement sur 100 m et accès spécifique pour les secours, dans les ${delai}`;
const OBLIGATIONS_R_SM = [
  "Aucune construction nouvelle ne sera réalisée hors des exceptions de la zone rouge ; une habitation existante ne pourra recevoir qu'une seule extension de 15 m² de surface de plancher, défendue par un point d'eau normalisé à moins de 150 m (art. 5.1 et 6.1)",
  "Les changements de destination, reconstructions et réparations de bâtiments sinistrés seront défendus par un point d'eau normalisé à moins de 150 m (art. 5.1 et 6.1)",
  `Les bâtiments respecteront les règles de construction de la zone rouge : ${REGLES_ROUGES_SM} (art. 5.2 et 6.2)`,
  OBLIGATION_ABORDS(100, "5.3 et 6.3"),
  "Les citernes d'hydrocarbures et leurs conduites seront enterrées (art. 5.2)",
  "Un établissement recevant du public sera équipé d'asperseurs ou d'un dispositif validé par la sous-commission, avec un débroussaillement sur 100 m et un accès pour les secours, dans les 5 ans suivant l'approbation (art. 13.4)",
];
const OBLIGATIONS_B1_SM = [
  OBLIGATION_EAU(150, 100, "8.1", "défendable"),
  OBLIGATION_VOIE("8.1"),
  "Les conduites apparentes seront coupe-feu une demi-heure et les gouttières en matériau M1 au moins (art. 8.2)",
  "Les citernes d'hydrocarbures et leurs conduites seront enterrées (art. 8.2)",
];

const IF_SAINT_MARTIN = {
  id: "SM_IF_2003",
  nom: "Plan de prévention des risques naturels prévisibles d'incendies de forêt de Saint-Martin-du-Var",
  nomCourt: "PPR incendies de forêt de Saint-Martin-du-Var",
  approbation: "approuvé le 9 novembre 2015",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27666/227170/file/Reglement.pdf",
  sujets: SUJETS_IF,
  familles: {
    R: {
      libelle: "zones rouge R et rose R0",
      dispositions: {
        "Nouveaux projets interdits": "Tout ouvrage ou construction, sauf : annexes, aménagements légers et constructions agricoles ou forestières hors habitation, aménagements légers et locaux de loisirs de plein air, lignes électriques enterrées ou isolées sous 63 kV, infrastructures et équipements publics compensant les risques induits, travaux agricoles et forestiers, ouvrages réduisant les risques, plans d'eau, piscines et bassins ; pour l'existant : une seule extension de 15 m² de surface de plancher par habitation, extensions limitées des locaux techniques agricoles, forestiers ou publics, changements de destination, reconstruction ou réparation d'un bâtiment sinistré sans dépasser la surface de plancher initiale (art. 5.1 et 6.1)",
        "Accès et voirie": "Reconstruction ou réparation après un feu de forêt, sur avis de la sous-commission départementale : voirie d'au moins 3,5 m depuis la voie publique avec un té de retournement de 10 m de profondeur en bout (art. 5.1 et 6.1)",
        "Défense en eau": "Point d'eau normalisé à moins de 150 m pour une reconstruction, une réparation, une extension ou un changement de destination ; réserve d'eau annexe d'une habitation équipée d'une motopompe de 15 m³/h (art. 5.1, 5.3 et 6.1)",
        "Débroussaillement": "Abords des constructions, chantiers et installations sur 100 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions, essences très inflammables ou combustibles proscrites près des bâtiments (art. 5.3 et 6.3)",
        "Implantation et matériaux": `Enveloppe (hors bâtiments agricoles ou forestiers) : ${REGLES_ROUGES_SM}, règles applicables aux extensions ; reconstruction ou réparation après un feu de forêt : réseau d'asperseurs autonome une demi-heure (débit unitaire 15 m³/h, asperseurs tous les 10 m, motopompe) (art. 5.2 et 6.2)`,
        "Établissements recevant du public": `Pas de changement de destination en établissement de secours ni en établissement sensible (ERP des 1re à 3e catégories, maisons de retraite, écoles, crèches, campings...) ; ${ERP_ROUGE("5 ans suivant l'approbation")} (art. 6.1 et 13.4)`,
        "Stockages": CITERNES_SM("5.2, 5.3 et 13.5"),
      },
    },
    B1: {
      libelle: "zones B1 et B1a",
      dispositions: {
        "Nouveaux projets interdits": `${MATIERES} (art. 8.1 et 9.1)`,
        "Accès et voirie": `Opération individuelle ou groupée, ${VOIE} ; opération groupée au contact de la zone rouge : voie périphérique de 3 m (5 m si elle dessert des constructions) avec points d'eau normalisés tous les 300 m (art. 8.1)`,
        "Défense en eau": "Constructions (habitation, hébergement hôtelier, bureaux, commerces, artisanat, industrie, entrepôts, équipements d'intérêt général) à 150 m au plus d'un point d'eau normalisé ; habitation de 1re famille : à 100 m au plus d'une voie défendable ou à 150 m d'un point d'eau ; reconstruction, réparation ou changement de destination : point d'eau normalisé à moins de 150 m ; réserve d'eau annexe d'une habitation équipée d'une motopompe de 15 m³/h (art. 8.1, 8.3 et 9.1)",
        "Débroussaillement": "Voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions, essences très inflammables proscrites près des bâtiments (art. 8.3)",
        "Implantation et matériaux": "Conduites apparentes coupe-feu une demi-heure, gouttières et descentes en matériau M1 au moins, règles applicables aux extensions (art. 8.2 et 9.2)",
        "Établissements recevant du public": "Terrains publics d'accueil des gens du voyage, campings, caravanings et habitations légères de loisirs : voirie périmétrale de 3 m avec points d'eau tous les 300 m, débroussaillement sur 100 m, local de confinement de 1 m² par personne ; établissement recevant du public à moins de 100 m d'une zone rouge, sauf ERP de 5e catégorie sans locaux à sommeil : mêmes aménagements qu'en zone rouge dans les 5 ans (art. 8.1 et 13.4)",
        "Stockages": CITERNES_SM("8.2, 8.3 et 13.5"),
      },
    },
    B2: {
      libelle: "zone bleue B2",
      dispositions: {
        "Nouveaux projets interdits": `${MATIERES} (art. 10.1 et 11.1)`,
        "Accès et voirie": `Opération individuelle ou groupée, ${VOIE} (art. 10.1)`,
        "Défense en eau": "Constructions à 200 m au plus d'un point d'eau normalisé ; habitation de 1re famille : à 150 m au plus d'une voie défendable ou à 200 m d'un point d'eau ; reconstruction, réparation ou changement de destination : point d'eau normalisé à moins de 200 m (art. 10.1 et 11.1)",
        "Débroussaillement": "Abords des constructions sur 50 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions (art. 10.3)",
        "Établissements recevant du public": "Établissement recevant du public à moins de 100 m d'une zone rouge, sauf ERP de 5e catégorie sans locaux à sommeil : mêmes aménagements qu'en zone rouge dans les 5 ans (art. 13.4)",
        "Stockages": CITERNES_SM("10.2, 10.3 et 13.5"),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort à très fort : risque d'incendie de forêt fort à très fort ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: OBLIGATIONS_R_SM,
    },
    R0: {
      famille: "R",
      sens: "danger fort : risque fort que les protections existantes ne permettent pas de défendre (plateau des Condamines) ; inconstructible sauf exceptions, jusqu'à la réalisation des travaux de défense prévus",
      dispositions: {
        "Accès et voirie": "Plateau des Condamines, protections à réaliser pour rendre la zone défendable : voie de 3,5 m (5 m si elle dessert des constructions) entre l'espace naturel et les constructions, bande débroussaillée de 50 m côté espace naturel, points d'eau normalisés à chaque extrémité et tous les 300 m au plus, sur-largeurs de 3 m sur 30 m à chaque point d'eau, pente inférieure à 15 %, rayons de courbure supérieurs à 9 m ; deux issues, au sud et au nord du plateau, sur le réseau public (art. 7.1)",
      },
      obligations: OBLIGATIONS_R_SM,
    },
    B1a: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré à fort ; constructible sous prescriptions renforcées",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m le long de la voie périphérique d'une opération groupée (art. 8.1 et 8.3)",
        "Implantation et matériaux": `À moins de 100 m d'une zone rouge : règles de construction de la zone rouge (${REGLES_ROUGES_SM}) (art. 8.2)`,
        "Établissements recevant du public": "Établissements sensibles interdits, y compris par extension ou changement de destination (art. 8.1 et 9.1)",
      },
      obligations: [
        ...OBLIGATIONS_B1_SM,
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
      obligations: [...OBLIGATIONS_B1_SM, OBLIGATION_ABORDS(50, "8.3")],
    },
    B2: {
      famille: "B2",
      sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        OBLIGATION_EAU(200, 150, "10.1", "défendable"),
        OBLIGATION_VOIE("10.1"),
        OBLIGATION_ABORDS(50, "10.3"),
        "Les citernes d'hydrocarbures et leurs conduites seront enterrées (art. 10.2)",
      ],
    },
    ZNR: ZONE_BLANCHE,
  },
};

// PPR incendies de forêt de Vence, approuvé le 24 octobre 2016, règlement modifié (modification n° 1) approuvé
// le 26 mai 2021 : titre II, chap. 1 (zone rouge, art. 5 et 6 ; zones roses, art. 7) et chap. 2 (B1 et B1a,
// art. 8 et 9 ; B2, art. 10 et 11) ; titre III, art. 13.5 (établissements recevant du public) et 13.6
// (hydrocarbures).
const OBLIGATIONS_R_VENCE = [
  "Aucune construction nouvelle ne sera réalisée hors des exceptions de la zone rouge ; une habitation existante ne pourra recevoir qu'une seule extension de 15 m² de surface de plancher, défendue par un point d'eau normalisé à moins de 150 m (art. 5.1 et 6.1)",
  "Les changements de destination et reconstructions seront défendus par un point d'eau normalisé à moins de 150 m ; une reconstruction ne dépassera pas la surface de plancher initiale et sera desservie par une voirie d'au moins 3,5 m, avec une plate-forme ou un té de retournement en impasse (art. 6.1)",
  `Les bâtiments respecteront les règles de construction de la zone rouge : ${REGLES_ROUGES_SM} (art. 5.2 et 6.2)`,
  OBLIGATION_ABORDS(100, "5.3 et 6.3"),
  "Les citernes d'hydrocarbures et leurs conduites seront enterrées (art. 5.2)",
  "Un établissement recevant du public sera équipé d'asperseurs ou d'un dispositif validé par la sous-commission, avec un débroussaillement sur 100 m et un accès pour les secours, dans les 5 ans suivant l'approbation (art. 13.5)",
];
const OBLIGATIONS_B1_VENCE = [
  OBLIGATION_EAU(150, 100, "8.1", "défendable"),
  OBLIGATION_VOIE("8.1"),
  "Les conduites apparentes seront coupe-feu une demi-heure et les gouttières en matériau M1 au moins (art. 8.2)",
  "Les citernes d'hydrocarbures et leurs conduites seront enterrées (art. 8.2)",
];

const IF_VENCE = {
  id: "06DREAL20140092",
  nom: "Plan de prévention des risques naturels prévisibles d'incendies de forêt de Vence",
  nomCourt: "PPR incendies de forêt de Vence",
  approbation: "approuvé le 24 octobre 2016 et modifié le 26 mai 2021 (modification n° 1, règlement modifié)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/38993/293553/file/07_Reglement%20modifi%C3%A9.pdf",
  sujets: SUJETS_IF,
  familles: {
    R: {
      libelle: "zones rouge R et rose R0",
      dispositions: {
        "Nouveaux projets interdits": "Tout ouvrage ou construction, sauf : annexes, aménagements légers et constructions agricoles ou forestières hors habitation, aménagements légers de loisirs de plein air, lignes électriques enterrées ou isolées sous 63 kV, infrastructures et équipements publics compensant les risques induits, travaux agricoles et forestiers, ouvrages réduisant les risques, plans d'eau, piscines et bassins ; pour l'existant : une seule extension de 15 m² de surface de plancher par habitation, extensions limitées des locaux techniques agricoles, forestiers ou publics, changements de destination, reconstruction totale ou partielle d'un bâtiment sinistré sans dépasser la surface de plancher initiale (art. 5.1 et 6.1)",
        "Accès et voirie": "Reconstruction d'un bâtiment sinistré : voirie d'au moins 3,5 m depuis la voie publique, avec une plate-forme ou un té de retournement réglementaire en impasse ; avis de la sous-commission départementale si le sinistre vient d'un feu de forêt (art. 6.1)",
        "Défense en eau": "Point d'eau normalisé à moins de 150 m pour une extension, un changement de destination ou une reconstruction ; réserve d'eau annexe d'une habitation équipée d'une motopompe de 15 m³/h (art. 5.3 et 6.1)",
        "Débroussaillement": "Abords des constructions, chantiers et installations sur 100 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions, essences très inflammables ou combustibles proscrites près des bâtiments (art. 5.3 et 6.3)",
        "Implantation et matériaux": `Enveloppe (hors bâtiments agricoles ou forestiers) : ${REGLES_ROUGES_SM}, règles applicables aux extensions et reconstructions ; reconstruction après un feu de forêt : réseau d'asperseurs autonome une demi-heure (débit unitaire 15 m³/h, asperseurs tous les 10 m, motopompe) (art. 5.2 et 6.2)`,
        "Établissements recevant du public": `Pas de changement de destination en établissement de secours ni en établissement sensible (ERP des 1re à 3e catégories, maisons de retraite, écoles, crèches, campings, aires d'accueil des gens du voyage...) ; ${ERP_ROUGE("5 ans suivant l'approbation")} (art. 6.1 et 13.5)`,
        "Stockages": CITERNES_SM("5.2, 5.3 et 13.6"),
      },
    },
    B1: {
      libelle: "zones B1 et B1a",
      dispositions: {
        "Nouveaux projets interdits": `${MATIERES} (art. 8.1 et 9.1)`,
        "Accès et voirie": `Opération individuelle ou groupée, ${VOIE} ; opération groupée au contact de la zone rouge : voie périphérique de 3 m (5 m si elle dessert des constructions) avec points d'eau normalisés tous les 300 m (art. 8.1)`,
        "Défense en eau": "Constructions (habitation, hébergement hôtelier, bureaux, commerces, artisanat, industrie, entrepôts, équipements d'intérêt général) à 150 m au plus d'un point d'eau normalisé ; habitation de 1re famille : à 100 m au plus d'une voie défendable ou à 150 m d'un point d'eau ; changement de destination ou reconstruction : point d'eau normalisé à moins de 150 m ; réserve d'eau annexe d'une habitation équipée d'une motopompe de 15 m³/h (art. 8.1, 8.3 et 9.1)",
        "Débroussaillement": "Voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions, essences très inflammables proscrites près des bâtiments (art. 8.3)",
        "Implantation et matériaux": "Conduites apparentes coupe-feu une demi-heure, gouttières et descentes en matériau M1 au moins, règles applicables aux extensions et reconstructions (art. 8.2 et 9.2)",
        "Établissements recevant du public": "Terrains publics d'accueil des gens du voyage, campings, caravanings et habitations légères de loisirs : voirie périmétrale de 3 m avec points d'eau tous les 300 m, débroussaillement sur 100 m, local de confinement de 1 m² par personne ; nouvel établissement recevant du public à moins de 100 m d'une zone rouge, sauf ERP de 5e catégorie sans locaux à sommeil : mêmes aménagements qu'en zone rouge (art. 8.1 et 13.5)",
        "Stockages": CITERNES_SM("8.2, 8.3 et 13.6"),
      },
    },
    B2: {
      libelle: "zone bleue B2",
      dispositions: {
        "Nouveaux projets interdits": `${MATIERES} (art. 10.1 et 11.1)`,
        "Accès et voirie": `Opération individuelle ou groupée, ${VOIE} (art. 10.1)`,
        "Défense en eau": "Constructions à 200 m au plus d'un point d'eau normalisé ; habitation de 1re famille : à 150 m au plus d'une voie défendable ou à 200 m d'un point d'eau ; changement de destination ou reconstruction : point d'eau normalisé à moins de 200 m (art. 10.1 et 11.1)",
        "Débroussaillement": "Abords des constructions sur 50 m, voies privées d'accès sur 10 m au plus de part et d'autre ; premiers feuillages des arbres à 3 m au moins des constructions (art. 10.3)",
        "Établissements recevant du public": "Nouvel établissement recevant du public à moins de 100 m d'une zone rouge, sauf ERP de 5e catégorie sans locaux à sommeil : mêmes aménagements qu'en zone rouge (art. 13.5)",
        "Stockages": CITERNES_SM("10.2, 10.3 et 13.6"),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort à très fort : risque d'incendie de forêt fort à très fort ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: OBLIGATIONS_R_VENCE,
    },
    R0: {
      famille: "R",
      sens: "danger fort à très fort : risque que les protections existantes ne permettent pas de défendre (Cairègues, Poutaouch, Poutaouchoun, Bonde Longue) ; inconstructible sauf exceptions, jusqu'à la réalisation des travaux de défense prévus",
      dispositions: {
        "Accès et voirie": "Protections à réaliser pour rendre la zone défendable. Cairègues (annexe 7) : voie de 3,5 m (5 m si elle dessert des constructions) entre l'espace naturel et les constructions, bande débroussaillée de 100 m côté espace naturel, points d'eau normalisés à chaque extrémité et tous les 300 m au plus, sur-largeurs de 3 m sur 30 m à chaque point d'eau, pente inférieure à 15 %, rayons de courbure supérieurs à 9 m, aire ou té de retournement en bout ; Fond du Poutaouchoun, secteur ouest du Poutaouch (annexes 8a et 8b) : deux aires de croisement sur le chemin de la Gaude, voie de bouclage interne de 3,5 m au moins (pente inférieure à 15 %, rayons supérieurs à 9 m) avec aire ou té de retournement, bande débroussaillée de 100 m, point d'eau normalisé à 300 m au plus des points existants ; Plan du Poutaouch, secteur est (annexes 8a et 8b) : une aire de croisement sur le chemin de la Gaude, deux aires ou tés de retournement aux extrémités nord et est de ce chemin, voie de bouclage interne de 3,5 m au moins, bande débroussaillée de 100 m, point d'eau normalisé avec sur-largeur de 3 m sur 30 m, à 300 m au plus des points existants ; Poutaouchoun (annexe 9) : élargissement et bouclage de la voie au contact de l'espace naturel, aux caractéristiques des Cairègues ; Bonde Longue (annexe 10) : voie aux caractéristiques des Cairègues sans retournement, avec une issue sur le chemin de la Bonde Longue et une sur le chemin de la Sine (art. 7.1)",
      },
      obligations: OBLIGATIONS_R_VENCE,
    },
    B1a: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré à fort ; constructible sous prescriptions renforcées",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m le long de la voie périphérique d'une opération groupée (art. 8.1 et 8.3)",
        "Implantation et matériaux": `À moins de 100 m d'une zone rouge : règles de construction de la zone rouge (${REGLES_ROUGES_SM}) (art. 8.2)`,
        "Établissements recevant du public": "Établissements sensibles interdits, y compris par extension ou changement de destination (art. 8.1 et 9.1)",
      },
      obligations: [
        ...OBLIGATIONS_B1_VENCE,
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
      obligations: [...OBLIGATIONS_B1_VENCE, OBLIGATION_ABORDS(50, "8.3")],
    },
    B2: {
      famille: "B2",
      sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        OBLIGATION_EAU(200, 150, "10.1", "défendable"),
        OBLIGATION_VOIE("10.1"),
        OBLIGATION_ABORDS(50, "10.3"),
        "Les citernes d'hydrocarbures et leurs conduites seront enterrées (art. 10.2)",
      ],
    },
    NR: ZONE_BLANCHE,
  },
};

// Le service PPR nomme « B0 » la zone rose dont le code est R0 : même fiche que R0.
IF_VENCE.zones.B0 = IF_VENCE.zones.R0;

/** Fiches des documents incendies de forêt (lot 5), par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [IF_SAINT_LAURENT, IF_SAINT_MARTIN, IF_VENCE];
