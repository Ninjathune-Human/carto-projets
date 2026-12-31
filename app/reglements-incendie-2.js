// Fiches des PPR incendies de forêt de Gilette, de Carros et de Castagniers, rédigées à partir des règlements en
// vigueur ; modèle : app/reglements-incendie.js, forme d'une fiche : app/reglements.js. Résumés du titre II
// (projets nouveaux et existants) et des travaux du titre III à la charge des propriétaires ; les mesures de
// prévention, de protection et de sauvegarde à la charge des collectivités restent au règlement.

// Sujets des tableaux des PPR incendies de forêt.
const SUJETS_IF = ["Nouveaux projets interdits", "Accès et voirie", "Défense en eau", "Débroussaillement",
  "Implantation et matériaux", "Établissements recevant du public", "Stockages"];

const zoneBlanche = () => ({
  famille: null,
  sens: "zone blanche, non concernée par le risque d'incendie de forêt",
  dispositions: {},
  obligations: [],
});
const OBLIGATION_ABORDS = (m, art) => `Les abords des constructions seront débroussaillés sur ${m} m et maintenus en état débroussaillé (art. ${art})`;
const OBLIGATION_EAU = (point, voie, art, qualite) => `Le projet sera situé à ${point} m au plus d'un point d'eau normalisé ou, pour une habitation de la 1re famille, à ${voie} m au plus d'une voie ${qualite} (art. ${art})`;

// PPR incendies de forêt de Gilette, règlement approuvé le 2 mai 2023 : titre II, chap. 1 (zone rouge, art. 5
// et 6) et chap. 2 (B1 et B1a, art. 7 et 8 ; B2, art. 9 et 10) ; titre III, art. 12.5 (ERP existants en zone
// rouge) et 12.6 (citernes aériennes), travaux à la charge des propriétaires.
const ENVELOPPE_GILETTE = "murs en dur coupe-feu une demi-heure, parois extérieures M0 (A2-s1,d0) ; structures M0 ou isolées du risque extérieur ; ouvertures E30 ou occultables E30 ; toitures Broof (t3), écran incombustible une demi-heure sous une couverture combustible, fenêtres de toit E30 à verre feuilleté 44.2, jonction toiture-murs M0, débords de toiture habillés ; aérations grillagées à mailles de 5 mm au plus ; cheminées à clapet coupe-feu une demi-heure et pare-étincelles ; conduites apparentes M0 ou thermodur armé ; gouttières, descentes et auvents M1 au moins";
const ASPERSEURS_GILETTE = "asperseurs ou dispositif validé par la sous-commission protégeant les occupants pendant 30 minutes (15 m³/h par asperseur, portée de 20 m, recouvrement de 70 %), débroussaillement sur 100 m autour des constructions, accès spécifique des secours";
const STOCKAGES_GILETTE = (art) => `Réserves d'hydrocarbures enterrées, conduites enfouies ou sous manchon isolant A2 ; autour des réservoirs, aucun matériau ni végétal combustible sur 3 m (jusqu'à 3,5 t), 5 m (de 3,5 à 6 t) ou 10 m (au-delà de 6 t) ; bouteilles de gaz derrière un muret maçonné de 0,10 m d'épaisseur dépassant le dispositif de 0,50 m ; écran A2 du côté de la lisière si elle est sous les vents dominants ; autres combustibles à 10 m au moins des constructions ; citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées dans les cinq ans (art. ${art} et 12.6)`;
const OBLIGATION_CITERNES_GILETTE = (art) => `Les réserves d'hydrocarbures seront enterrées ; les citernes aériennes existantes seront supprimées ou remplacées par des citernes enterrées dans les cinq ans (art. ${art} et 12.6)`;
const VOIES_GILETTE = "opération groupée : voies internes nouvelles de 3 m (5 m si elles desservent les constructions), pente inférieure à 15 %, rayons de courbure supérieurs à 9 m, portail à déverrouillage agréé ; opération individuelle : voie d'accès nouvelle de 3 m au moins, mêmes pente et courbure ; impasse nouvelle de 60 m au plus ou équipée d'un dispositif de retournement réglementaire";
const OBLIGATION_VOIE_GILETTE = (art) => `La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée desservant les constructions), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse de plus de 60 m sera équipée d'un dispositif de retournement (art. ${art})`;
const OBLIGATIONS_B1_GILETTE = [
  OBLIGATION_EAU(150, 100, "7.1", "défendable"),
  OBLIGATION_VOIE_GILETTE("7.1"),
  "Un bâtiment nouveau d'une opération individuelle sera proche de deux bâtiments existants, la somme des distances n'excédant pas 100 m (art. 7.1)",
  "Les bâtiments nouveaux, étendus ou reconstruits auront des murs coupe-feu une demi-heure à parois M0, des ouvertures E30 et une toiture Broof (t3) (art. 7.2 et 8.2)",
  OBLIGATION_CITERNES_GILETTE("7.2"),
];

const IF_GILETTE = {
  id: "06DREAL20210004",
  nom: "Plan de prévention des risques naturels prévisibles d'incendies de forêt de Gilette",
  nomCourt: "PPR incendies de forêt de Gilette",
  approbation: "approuvé le 2 mai 2023",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/50064/389777/file/R%C3%A9glement%20PPRIF%20Gilette.pdf",
  sujets: SUJETS_IF,
  familles: {
    R: {
      libelle: "zone rouge R",
      dispositions: {
        "Nouveaux projets interdits": "Tout ouvrage ou construction, sauf : travaux agricoles et forestiers, ouvrages réduisant les risques, locaux techniques de lutte contre les incendies, réseaux souterrains, plans d'eau et retenues collinaires, piscines et bassins ; sous conditions : annexes, lignes électriques enterrées ou isolées sous 63 kV, infrastructures et équipements publics compensant les risques induits, aménagements légers et constructions agricoles ou forestières hors habitation, aménagements légers de loisirs de plein air ; pour l'existant : une seule extension de 15 m² de surface de plancher par habitation, extensions de locaux techniques, changements de destination, reconstruction sans dépasser la surface de plancher initiale (art. 5.1 et 6.1)",
        "Accès et voirie": `Constructions agricoles ou forestières, opération groupée : voies internes de 3 m au moins, pente inférieure à 15 %, rayons de courbure supérieurs à 9 m, portail à déverrouillage agréé ; opération individuelle : voie d'accès de 3 m au moins, mêmes pente et courbure ; impasse nouvelle de 60 m au plus ou équipée d'une aire ou d'un té de retournement réglementaire ; opération groupée : voie périphérique de 3 m (5 m si elle dessert les constructions) avec points d'eau normalisés tous les 300 m ; reconstruction : voie de 3 m au moins depuis la voie publique, plate-forme ou té de retournement en impasse (art. 5.1 et 6.1)`,
        "Défense en eau": "Point d'eau normalisé à 150 m au plus des constructions agricoles ou forestières, des extensions, changements de destination et reconstructions ; motopompe de 15 m³/h conseillée pour les réserves d'eau annexes d'une habitation (art. 5.1, 5.3 et 6.1)",
        "Débroussaillement": "Abords des constructions, chantiers et installations sur 100 m, voies privées d'accès sur 10 m au plus de part et d'autre ; bande de 100 m côté espace naturel autour d'une opération groupée ; espèces très inflammables proscrites près des bâtiments, premiers feuillages des arbres à 3 m au moins des constructions (art. 5.1 et 5.3)",
        "Implantation et matériaux": `Constructions agricoles ou forestières (ou leur local-refuge), extensions et reconstructions : ${ENVELOPPE_GILETTE} ; reconstruction après un feu de forêt, sur avis favorable de la sous-commission départementale : réseau d'asperseurs autonome une demi-heure (15 m³/h, recouvrement de 70 %, portée de 20 m) (art. 5.2 et 6.2)`,
        "Établissements recevant du public": `Pas de changement de destination en établissement sensible (ERP des 1re à 3e catégories, maisons de retraite, campings, crèches, écoles...) ni en établissement indispensable à la sécurité publique et à la gestion de crise ; ERP existants, dans les cinq ans : ${ASPERSEURS_GILETTE} (art. 6.1 et 12.5)`,
        "Stockages": STOCKAGES_GILETTE("5.2"),
      },
    },
    B1: {
      libelle: "zones B1 et B1a",
      dispositions: {
        "Nouveaux projets interdits": "Installations classées présentant un danger d'incendie, d'explosion, d'émanation de produits nocifs ou un risque pour l'environnement en cas d'incendie, ainsi que leurs extensions (art. 7.1 et 8.1)",
        "Accès et voirie": `${VOIES_GILETTE} ; opération groupée au contact de la zone rouge : voie périphérique de 3 m (5 m si elle dessert les constructions), pente inférieure à 15 %, points d'eau normalisés tous les 300 m, à double issue ou avec retournement agréé (art. 7.1)`,
        "Défense en eau": "Constructions (habitation, hébergement hôtelier, bureaux, commerce, artisanat, industrie, entrepôt, équipements d'intérêt général) à 150 m au plus d'un point d'eau normalisé ; habitation de la 1re famille : à 100 m au plus d'une voie défendable ou à 150 m d'un point d'eau ; changement de destination et reconstruction : point d'eau à moins de 150 m ; motopompe de 15 m³/h recommandée pour les réserves d'eau annexes d'une habitation (art. 7.1, 7.3 et 8.1)",
        "Débroussaillement": "Voies privées d'accès sur 10 m au plus de part et d'autre ; espèces très inflammables proscrites près des bâtiments, premiers feuillages des arbres à 3 m au moins des constructions (art. 7.3)",
        "Implantation et matériaux": `Opération groupée de plusieurs bâtiments : 50 m au plus entre deux bâtiments ; bâtiment unique d'au moins deux logements ou locaux : 100 m au plus de deux bâtiments existants ; opération individuelle : somme des distances à deux bâtiments existants de 100 m au plus ; constructions nouvelles, extensions et reconstructions : ${ENVELOPPE_GILETTE} (art. 7.1, 7.2 et 8.2)`,
        "Établissements recevant du public": `Nouvel ERP soumis aux prescriptions des opérations groupées ; à moins de 100 m d'une zone rouge, sauf ERP de 5e catégorie sans locaux à sommeil : ${ASPERSEURS_GILETTE} ; aires d'accueil des gens du voyage, campings, caravanings et habitations légères de loisirs : voirie périmétrale de 3 m avec points d'eau tous les 300 m, débroussaillement sur 100 m au-delà, local-refuge de 2 personnes par m² (art. 7.1)`,
        "Stockages": STOCKAGES_GILETTE("7.2"),
      },
    },
    B2: {
      libelle: "zone bleue B2",
      dispositions: {
        "Nouveaux projets interdits": "Installations classées présentant un danger d'incendie, d'explosion, d'émanation de produits nocifs ou un risque pour l'environnement en cas d'incendie, ainsi que leurs extensions (art. 9.1 et 10.1)",
        "Accès et voirie": `${VOIES_GILETTE} (art. 9.1)`,
        "Défense en eau": "Constructions (habitation, hébergement hôtelier, bureaux, commerce, artisanat, industrie, entrepôt, équipements d'intérêt général) à 200 m au plus d'un point d'eau normalisé ; habitation de la 1re famille : à 150 m au plus d'une voie défendable ou à 200 m d'un point d'eau ; changement de destination et reconstruction : point d'eau à moins de 200 m (art. 9.1 et 10.1)",
        "Débroussaillement": "Abords des constructions, chantiers et installations sur 50 m, voies privées d'accès sur 10 m au plus de part et d'autre ; espèces très inflammables proscrites près des bâtiments, premiers feuillages des arbres à 3 m au moins des constructions (art. 9.3)",
        "Implantation et matériaux": "Cheminées à clapet coupe-feu une demi-heure et pare-étincelles ; gouttières et descentes M1 au moins (art. 9.2 et 10.2)",
        "Établissements recevant du public": `Nouvel ERP soumis aux prescriptions des opérations groupées ; à moins de 100 m d'une zone rouge, sauf ERP de 5e catégorie sans locaux à sommeil : ${ASPERSEURS_GILETTE} (art. 9.1)`,
        "Stockages": STOCKAGES_GILETTE("9.2"),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : risque d'incendie de forêt fort à très fort ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: [
        "Aucune construction nouvelle ne sera réalisée hors des exceptions de la zone rouge ; une habitation existante ne pourra recevoir qu'une seule extension de 15 m² de surface de plancher, défendue par un point d'eau normalisé à moins de 150 m (art. 5.1 et 6.1)",
        "Les extensions et les reconstructions respecteront les règles de construction de l'article 5.2 ; une construction agricole ou forestière les respectera ou disposera d'un local-refuge qui les respecte (art. 5.2 et 6.2)",
        "Une reconstruction ne dépassera pas la surface de plancher initiale et sera desservie par un point d'eau normalisé à moins de 150 m et une voie de 3 m au moins ; après un feu de forêt, elle sera soumise à l'avis de la sous-commission départementale et équipée d'un réseau d'asperseurs (art. 6.1 et 6.2)",
        OBLIGATION_ABORDS(100, "5.3"),
        OBLIGATION_CITERNES_GILETTE("5.2"),
        "Un ERP existant sera équipé d'asperseurs ou d'un dispositif validé, débroussaillé sur 100 m et doté d'un accès spécifique des secours dans les cinq ans (art. 12.5)",
      ],
    },
    B1a: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré à fort ; constructible sous prescriptions renforcées",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m le long de la voie périphérique d'une opération groupée (art. 7.1 et 7.3)",
        "Établissements recevant du public": "Établissements sensibles interdits, ainsi que leur extension et le changement de destination en établissement sensible (art. 7.1 et 8.1)",
      },
      obligations: [
        ...OBLIGATIONS_B1_GILETTE,
        OBLIGATION_ABORDS(100, "7.3"),
        "Aucun établissement sensible ne sera créé, étendu ou issu d'un changement de destination (art. 7.1 et 8.1)",
      ],
    },
    B1: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré ; constructible sous prescriptions",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 50 m ; bande de 50 m le long de la voie périphérique d'une opération groupée (art. 7.1 et 7.3)",
      },
      obligations: [...OBLIGATIONS_B1_GILETTE, OBLIGATION_ABORDS(50, "7.3")],
    },
    B2: {
      famille: "B2",
      sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        OBLIGATION_EAU(200, 150, "9.1", "défendable"),
        OBLIGATION_VOIE_GILETTE("9.1"),
        OBLIGATION_ABORDS(50, "9.3"),
        "Les cheminées auront un clapet coupe-feu une demi-heure et un pare-étincelles ; les gouttières et descentes seront en matériau M1 au moins (art. 9.2)",
        OBLIGATION_CITERNES_GILETTE("9.2"),
      ],
    },
    NCR: zoneBlanche(),
  },
};

// PPR incendies de forêt de Carros, règlement approuvé le 6 janvier 2014 : titre II, chap. 1 (zones rouge et
// rose, art. 5 à 10 ; zone rose R0, art. 11, et annexes 7 à 9 des quartiers des Rougières, de la Foux et de la
// Ginestière) et chap. 2 (B1a, art. 12 à 18 ; B1, art. 19 à 25 ; B2, art. 26 à 32) ; titre 4 (ERP).
const TERRAINS_CARROS = "terrains des zones urbaines du PLU et des opérations visées aux articles L. 311-1, L. 322-2, L. 442-1, L. 443-1 à L. 443-4 et L. 444-1 du code de l'urbanisme";
const HYDROCARBURES_CARROS = (art) => `Réserves d'hydrocarbures aériennes et canalisations à l'air libre interdites ; citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées, conduites enfouies, dans les cinq ans au plus (art. ${art})`;
const ERP_PROCHES_CARROS = "ERP à moins de 100 m d'une zone rouge, sauf petits établissements sans locaux à sommeil : asperseurs ou dispositif validé par la sous-commission (15 m³/h pour 500 m², autonomie de 30 minutes), débroussaillement sur 100 m, accès spécifique des secours, dans les deux ans";
const OBLIGATIONS_R_CARROS = [
  "Aucune construction nouvelle ne sera réalisée hors des exceptions de la zone ; une habitation existante ne pourra recevoir qu'une seule extension de 15 m² de surface de plancher, défendue par un point d'eau normalisé à moins de 150 m (art. 5 et 6)",
  "Le bâtiment étendu, rénové ou reconstruit permettra le confinement de ses habitants pendant une demi-heure au moins (art. 9)",
  "Une reconstruction après un feu de forêt sera soumise à la sous-commission départementale, ne dépassera pas la surface de plancher initiale et respectera les prescriptions de voirie, de construction et d'asperseurs de la zone (art. 6)",
  "Les abords des constructions seront débroussaillés sur 100 m et les premiers feuillages des arbres maintenus à 5 m au moins des constructions (art. 10)",
  "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 9)",
  "Un ERP sera équipé d'asperseurs dans les deux ans, débroussaillé sur 100 m et doté d'un accès spécifique des secours (titre 4)",
];
const OBLIGATIONS_B1_CARROS = [
  OBLIGATION_EAU(150, 100, "15 et 22", "défendue"),
  "La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m (art. 14 et 21)",
  "Un bâtiment nouveau d'une opération individuelle sera proche d'au moins deux bâtiments existants, la somme des distances n'excédant pas 100 m (art. 16 et 23)",
  "Le bâtiment projeté ou rénové permettra le confinement de ses habitants en cas de feu de forêt et ne sera pas construit en bois (art. 12, 17, 19 et 24)",
  "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 17 et 24)",
];

const IF_CARROS = {
  id: "CR_IF_1997",
  nom: "Plan de prévention des risques naturels prévisibles d'incendies de forêt de Carros",
  nomCourt: "PPR incendies de forêt de Carros",
  approbation: "approuvé le 6 janvier 2014",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/25546/214315/file/Reglement.pdf",
  sujets: SUJETS_IF,
  familles: {
    R: {
      libelle: "zones rouge R et rose R0",
      dispositions: {
        "Nouveaux projets interdits": "Tout projet, sauf : travaux agricoles et forestiers, ouvrages de protection, locaux techniques de lutte contre les incendies, piscines et bassins, lignes électriques HTB et THT ; sous conditions : entretien et mise aux normes, annexes sans occupation humaine permanente, locaux agricoles ou forestiers, lignes BT et HTA en conducteurs isolés, infrastructures et équipements publics compensant les risques induits ; pour l'existant : une seule extension de 15 m² de surface de plancher par habitation, changements de destination encadrés, reconstruction d'un bâtiment sinistré (art. 5 et 6)",
        "Accès et voirie": "Reconstruction après un feu de forêt : voie d'au moins 3,5 m depuis la voie publique avec un té de retournement de 10 m de profondeur, voies privées desservant plusieurs bâtiments permettant le croisement de deux véhicules (art. 6)",
        "Défense en eau": "Point d'eau normalisé à moins de 150 m pour une extension ou une reconstruction (art. 6)",
        "Débroussaillement": `Abords des constructions, chantiers et installations sur 100 m, voies privées d'accès sur 10 m au plus de part et d'autre, ${TERRAINS_CARROS} ; premiers feuillages des arbres à 5 m au moins des constructions ; reconstruction après un feu de forêt : haies à plus de 10 m, sans espèces très combustibles (art. 6 et 10)`,
        "Implantation et matériaux": "Extension, rénovation ou reconstruction permettant le confinement des habitants pendant une demi-heure au moins ; reconstruction après un feu de forêt, sur avis favorable de la sous-commission départementale et sans dépasser la surface de plancher initiale : murs coupe-feu une demi-heure, façades et couvertures M0, ouvertures occultables coupe-feu une demi-heure, maisons en bois et à ossature bois interdites, cheminées à clapet et pare-étincelles, gouttières et auvents M1, réseau d'asperseurs autonome une demi-heure (15 m³/h, asperseurs espacés de 10 m) (art. 6 et 9)",
        "Établissements recevant du public": "Pas de changement de destination en établissement sensible (maison de retraite, crèche, établissement de plus de 300 personnes...), en établissement indispensable à la sécurité publique ou à la gestion de crise, ni en commerce de plus de 500 m² de surface de vente ; ERP : asperseurs ou dispositif validé par la sous-commission dans les deux ans (15 m³/h pour 500 m², autonomie de 30 minutes), débroussaillement sur 100 m, accès spécifique des secours (art. 6 et titre 4)",
        "Stockages": "Réserves d'hydrocarbures aériennes et canalisations à l'air libre interdites ; citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées, conduites enfouies, dans les cinq ans au plus ; reconstruction après un feu de forêt : combustibles solides et tas de bois à plus de 10 m des bâtiments (art. 6 et 9)",
      },
    },
    B1: {
      libelle: "zones B1a et B1",
      dispositions: {
        "Nouveaux projets interdits": "Création et extension de campings, caravanings et habitations légères de loisirs ; constructions et installations en bois en B1a, constructions et ossatures en bois en B1 (art. 12 et 19)",
        "Accès et voirie": "Opération groupée : voies internes nouvelles de 5 m au moins (ou solution agréée par le SDIS), pente inférieure à 15 %, rayons de courbure supérieurs à 9 m, portail à déverrouillage agréé ; au contact de la zone rouge : voie périphérique avec points d'eau normalisés, à double issue ou avec retournement agréé ; opération individuelle : voie d'accès nouvelle de 3 m au moins, mêmes pente et courbure, impasse de moins de 60 m ou équipée d'une aire ou d'un té de retournement (art. 14 et 21)",
        "Défense en eau": "Projet à 150 m au plus d'un point d'eau normalisé ou, pour une habitation de la 1re famille, à 100 m au plus d'une voie défendue (liste de l'annexe 5 : néant au 1er décembre 2013) ; reconstruction : point d'eau à moins de 150 m (art. 13, 15, 20 et 22)",
        "Débroussaillement": `Voies privées d'accès sur 10 m au plus de part et d'autre, ${TERRAINS_CARROS} ; premiers feuillages des arbres à 5 m au moins des constructions (art. 18 et 25)`,
        "Implantation et matériaux": "Bâtiment nouveau d'une opération individuelle proche d'au moins deux bâtiments existants, la somme des distances n'excédant pas 100 m, sauf extension limitée (30 % de la surface de plancher, 200 m² au total) ; opération groupée : quatre bâtiments à l'hectare au moins ou plus de 600 m² de surface hors œuvre nette ; bâtiment projeté ou rénové permettant le confinement de ses habitants (art. 16, 17, 23 et 24)",
        "Établissements recevant du public": `Terrains publics d'accueil des gens du voyage : voirie périmétrale avec points d'eau tous les 300 m, débroussaillement sur 100 m, local de confinement de 1 m² par personne, fermeture en période rouge ; ${ERP_PROCHES_CARROS} (art. 13, 20 et titre 4)`,
        "Stockages": HYDROCARBURES_CARROS("17 et 24"),
      },
    },
    B2: {
      libelle: "zone bleue B2",
      dispositions: {
        "Accès et voirie": "Opération groupée : voies internes nouvelles de 5 m au moins (ou solution agréée par le SDIS), pente inférieure à 15 %, rayons de courbure supérieurs à 9 m, impasse de moins de 60 m ou équipée d'une aire ou d'un té de retournement, portail à déverrouillage agréé ; opération individuelle : voie d'accès nouvelle de 3 m au moins, mêmes pente, courbure et impasse (art. 28)",
        "Défense en eau": "Projet à 200 m au plus d'un point d'eau normalisé ou, pour une habitation de la 1re famille, à 150 m au plus d'une voie défendue (art. 29)",
        "Débroussaillement": `Abords des constructions, chantiers et installations sur 50 m, voies privées d'accès sur 10 m au plus de part et d'autre, ${TERRAINS_CARROS} ; premiers feuillages des arbres à 5 m au moins des constructions (art. 32)`,
        "Implantation et matériaux": "Règles de construction et de prévention de l'annexe 1 recommandées pour les bâtiments à créer, à rénover ou existants (art. 31)",
        "Établissements recevant du public": `${ERP_PROCHES_CARROS} (titre 4)`,
        "Stockages": HYDROCARBURES_CARROS("31"),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : risque d'incendie de forêt fort ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: OBLIGATIONS_R_CARROS,
    },
    R0: {
      famille: "R",
      sens: "danger fort : risque fort que les protections existantes ne permettent pas de défendre (secteurs de la Foux, des Rougières et de la Ginestière) ; inconstructible sauf exceptions, jusqu'à la réalisation des travaux de réduction de la vulnérabilité et la modification du zonage",
      dispositions: {
        "Accès et voirie": "Travaux de protection admis pour rendre la zone défendable : voie de 3,5 m (5 m si elle dessert des constructions) entre l'espace naturel et le périmètre à protéger, pente inférieure à 15 %, rayons de courbure supérieurs à 9 m ; élargissement des voiries publiques pour le croisement de deux véhicules, mise en conformité des carrefours ; ouvrages entretenus par leur maître d'ouvrage ou une ASL ; annexe 8, quartier de la Foux : voirie normalisée de 5 m à créer, deux issues sur toutes les voiries du réseau public, barrières éventuelles à fermeture de type DFCI ; annexe 7, quartier des Rougières : gabarit de 5 m maintenu sur toute la longueur de la voie, plate-forme de retournement normalisée à créer ; annexe 9, quartier de la Ginestière : voirie normalisée de 5 m, plate-forme de retournement normalisée à créer, carrefour à aménager (art. 2 et 11, annexes 7 à 9)",
        "Défense en eau": "Points d'eau normalisés le long de la voie de protection, à chaque extrémité et tous les 300 m au plus, avec surlargeurs de 3 m sur 15 m ; annexes 8 et 9, quartiers de la Foux et de la Ginestière : hydrants normalisés tous les 300 m le long de la voirie (art. 2 et 11, annexes 8 et 9)",
        "Débroussaillement": "Bande de 100 m côté espace naturel le long de la voie de protection ; quartier de la Foux : bande de 100 m ; quartier des Rougières : bande de 100 m autour du lotissement ; quartier de la Ginestière : bande de 100 m au-delà de la voirie vers l'espace naturel (art. 2 et 11)",
      },
      obligations: [
        ...OBLIGATIONS_R_CARROS,
        "Les travaux de protection comprendront au moins une voie de 3,5 m (5 m si elle dessert des constructions) entre l'espace naturel et les constructions, des points d'eau normalisés tous les 300 m au plus et une bande débroussaillée de 100 m ; après leur réception, le zonage pourra être modifié par révision du PPRIF ou toute autre procédure réglementaire (art. 2 et 11)",
      ],
    },
    B1a: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré, au contact de la zone de risque fort ; constructible sous prescriptions renforcées",
      dispositions: {
        "Accès et voirie": "Impasse nouvelle d'une opération groupée de moins de 60 m et équipée en bout d'une aire ou d'un té de retournement (art. 14)",
        "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m le long de la voie périphérique d'une opération groupée (art. 14 et 18)",
      },
      obligations: [...OBLIGATIONS_B1_CARROS, OBLIGATION_ABORDS(100, "18"), "Les premiers feuillages des arbres seront maintenus à 5 m au moins des constructions (art. 18)"],
    },
    B1: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré ; constructible sous prescriptions",
      dispositions: {
        "Accès et voirie": "Impasse nouvelle d'une opération groupée de moins de 60 m ou équipée en bout d'une aire ou d'un té de retournement (art. 21)",
        "Débroussaillement": "Abords des constructions sur 50 m ; bande de 50 m le long de la voie périphérique d'une opération groupée (art. 21 et 25)",
      },
      obligations: [...OBLIGATIONS_B1_CARROS, OBLIGATION_ABORDS(50, "25"), "Les premiers feuillages des arbres seront maintenus à 5 m au moins des constructions (art. 25)"],
    },
    B2: {
      famille: "B2",
      sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        OBLIGATION_EAU(200, 150, "29", "défendue"),
        "La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse de 60 m ou plus sera équipée d'une aire ou d'un té de retournement (art. 28)",
        OBLIGATION_ABORDS(50, "32"),
        "Les premiers feuillages des arbres seront maintenus à 5 m au moins des constructions (art. 32)",
        "Les réserves d'hydrocarbures et leurs canalisations seront enterrées (art. 31)",
      ],
    },
    ZNR: zoneBlanche(),
  },
};

// PPR incendies de forêt de Castagniers, règlement approuvé le 12 novembre 2015 : titre II, chap. 1 (zone rouge,
// art. 5 et 6) et chap. 2 (B1 et B1a, art. 7 et 8 ; B2, art. 9 et 10) ; titre III, art. 12.4 (ERP) et 12.5
// (citernes aériennes), travaux à la charge des propriétaires.
const REGLES_ROUGES_CASTAGNIERS = "murs coupe-feu une demi-heure, façades et couvertures M0 (M1 à M3 sur support incombustible), ouvertures occultables coupe-feu une demi-heure, cheminées à clapet coupe-feu une demi-heure et pare-étincelles, conduites apparentes coupe-feu une demi-heure, gouttières et auvents M1";
const CITERNES_CASTAGNIERS = (art) => `Citernes d'hydrocarbures et conduites enterrées ; à défaut, enceinte : mur M0 coupe-feu 2 h dépassant de 0,50 m les soupapes, porte pare-flamme un quart d'heure, ouverture grillagée au ras du sol, toiture légère, 5 m sans végétaux ni matériaux combustibles ; bouteilles de gaz derrière un muret M0 coupe-feu 1 h dépassant de 0,50 m ; combustibles non enterrés, bois et combustibles solides à plus de 10 m des constructions ; citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées dans les cinq ans (art. ${art} et 12.5)`;
const OBLIGATION_CITERNES_CASTAGNIERS = (art) => `Les citernes d'hydrocarbures et leurs conduites seront enterrées ou, à défaut, ceintes d'un mur M0 coupe-feu 2 h ; les citernes aériennes existantes seront supprimées ou remplacées dans les cinq ans (art. ${art} et 12.5)`;
const VOIES_CASTAGNIERS = "opération groupée : voies internes nouvelles de 3 m (5 m si elles desservent les constructions), pente inférieure à 15 %, rayons de courbure supérieurs à 9 m, portail à déverrouillage agréé ; opération individuelle : voie d'accès nouvelle de 3 m au moins, mêmes pente et courbure ; impasse nouvelle de moins de 60 m ou équipée en bout d'une aire ou d'un té de retournement";
const OBLIGATION_VOIE_CASTAGNIERS = (art) => `La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne d'opération groupée desservant les constructions), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse de 60 m ou plus sera équipée d'une aire ou d'un té de retournement (art. ${art})`;
const ERP_PROCHES_CASTAGNIERS = "ERP à moins de 100 m d'une zone rouge, sauf ERP de 5e catégorie sans locaux à sommeil : asperseurs ou dispositif validé par la sous-commission (15 m³/h pour 500 m², autonomie de 30 minutes), débroussaillement sur 100 m, accès spécifique des secours, dans les cinq ans";
const OBLIGATIONS_B1_CASTAGNIERS = [
  OBLIGATION_EAU(150, 100, "7.1", "défendable"),
  OBLIGATION_VOIE_CASTAGNIERS("7.1"),
  "Les conduites apparentes seront coupe-feu une demi-heure et les gouttières en matériau M1 au moins (art. 7.2)",
  "Les réserves d'eau annexes d'une habitation seront munies d'une motopompe de 15 m³/h (art. 7.3)",
  OBLIGATION_CITERNES_CASTAGNIERS("7.2"),
];

const IF_CASTAGNIERS = {
  id: "CT_IF_1997",
  nom: "Plan de prévention des risques naturels prévisibles d'incendies de forêt de Castagniers",
  nomCourt: "PPR incendies de forêt de Castagniers",
  approbation: "approuvé le 12 novembre 2015",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/25612/214642/file/Reglement.pdf",
  sujets: SUJETS_IF,
  familles: {
    R: {
      libelle: "zone rouge R",
      dispositions: {
        "Nouveaux projets interdits": "Tout ouvrage ou construction, sauf : travaux agricoles et forestiers, ouvrages réduisant les risques, locaux techniques de lutte contre les incendies, réseaux souterrains, plans d'eau et retenues collinaires, piscines et bassins ; sous conditions : annexes, aménagements légers et constructions agricoles ou forestières hors habitation, locaux de loisirs de plein air, lignes électriques enterrées ou isolées sous 63 kV, infrastructures et équipements publics compensant les risques induits, reconstruction d'un bâtiment totalement sinistré sans dépasser la surface de plancher initiale ; pour l'existant : une seule extension de 15 m² de surface de plancher par habitation, extensions limitées de locaux techniques, changements de destination, réparation d'un bâtiment partiellement sinistré (art. 5.1 et 6.1)",
        "Accès et voirie": "Reconstruction ou réparation après un feu de forêt : voie d'au moins 3,5 m depuis la voie publique avec en bout un té de retournement de 10 m de profondeur (art. 5.1 et 6.1)",
        "Défense en eau": "Point d'eau normalisé à moins de 150 m pour une reconstruction, une réparation, une extension ou un changement de destination ; réserves d'eau annexes d'une habitation munies d'une motopompe thermique de 15 m³/h remisée dans un coffre incombustible (art. 5.1, 5.3 et 6.1)",
        "Débroussaillement": "Abords des constructions, chantiers et installations sur 100 m, voies privées d'accès sur 10 m au plus de part et d'autre ; essences très inflammables ou combustibles proscrites près des bâtiments (annexe 5), premiers feuillages des arbres à 3 m au moins des constructions ; curage au moins annuel des gouttières et toitures (art. 5.3 et 6.3)",
        "Implantation et matériaux": `Bâtiments et extensions : ${REGLES_ROUGES_CASTAGNIERS}, murs, ouvertures et couvertures exceptés pour un usage agricole ou forestier ; reconstruction ou réparation après un feu de forêt, sur avis favorable de la sous-commission départementale : réseau d'asperseurs autonome une demi-heure (15 m³/h, asperseurs espacés de 10 m) (art. 5.2 et 6.2)`,
        "Établissements recevant du public": `Pas de changement de destination en établissement de secours ou en établissement sensible (ERP des 1re à 3e catégories, maisons de retraite, campings, crèches, écoles...) ; ERP : asperseurs ou dispositif validé par la sous-commission (15 m³/h pour 500 m², autonomie de 30 minutes), débroussaillement sur 100 m, accès spécifique des secours, dans les cinq ans (art. 6.1 et 12.4)`,
        "Stockages": CITERNES_CASTAGNIERS("5.2, 5.3"),
      },
    },
    B1: {
      libelle: "zones B1 et B1a",
      dispositions: {
        "Nouveaux projets interdits": "Activités stockant ou produisant des matières pouvant générer, en cas de feu de forêt, des pollutions ou un danger pour la sécurité publique et l'hygiène, et leurs extensions, sauf celles des services publics (art. 7.1 et 8.1)",
        "Accès et voirie": `${VOIES_CASTAGNIERS} ; opération groupée au contact de la zone rouge : voie périphérique de 3 m (5 m si elle dessert les constructions) avec points d'eau normalisés tous les 300 m, à double issue ou avec retournement agréé (art. 7.1)`,
        "Défense en eau": "Constructions (habitation, hébergement hôtelier, bureaux, commerce, artisanat, industrie, entrepôt, équipements d'intérêt général) à 150 m au plus d'un point d'eau normalisé ; habitation de la 1re famille : à 100 m au plus d'une voie défendable ou à 150 m d'un point d'eau ; reconstruction, réparation et changement de destination : point d'eau à moins de 150 m ; réserves d'eau annexes d'une habitation munies d'une motopompe thermique de 15 m³/h (art. 7.1, 7.3 et 8.1)",
        "Débroussaillement": "Voies privées d'accès sur 10 m au plus de part et d'autre ; essences très inflammables ou combustibles proscrites près des bâtiments (annexe 5), premiers feuillages des arbres à 3 m au moins des constructions ; curage au moins annuel des gouttières et toitures (art. 7.3)",
        "Implantation et matériaux": "Conduites apparentes coupe-feu une demi-heure, gouttières et descentes M1 au moins ; infrastructures et équipements publics conçus pour compenser les risques induits ; selon les définitions du règlement, opération groupée de quatre bâtiments à l'hectare au moins et de 50 m au plus entre deux bâtiments, opération individuelle à 100 m au plus, en somme des distances, de deux bâtiments existants (art. 4 et 7.2)",
        "Établissements recevant du public": `Aires d'accueil des gens du voyage, campings, caravanings et habitations légères de loisirs : voirie périmétrale de 3 m avec point d'eau normalisé tous les 300 m, débroussaillement sur 100 m au-delà, local de confinement de 1 m² par personne ; ${ERP_PROCHES_CASTAGNIERS} (art. 7.1 et 12.4)`,
        "Stockages": CITERNES_CASTAGNIERS("7.2, 7.3"),
      },
    },
    B2: {
      libelle: "zone bleue B2",
      dispositions: {
        "Nouveaux projets interdits": "Activités stockant ou produisant des matières pouvant générer, en cas de feu de forêt, des pollutions ou un danger pour la sécurité publique et l'hygiène, et leurs extensions, sauf celles des services publics (art. 9.1 et 10.1)",
        "Accès et voirie": `${VOIES_CASTAGNIERS} (art. 9.1)`,
        "Défense en eau": "Constructions (habitation, hébergement hôtelier, bureaux, commerce, artisanat, industrie, entrepôt, équipements d'intérêt général) à 200 m au plus d'un point d'eau normalisé ; habitation de la 1re famille : à 150 m au plus d'une voie défendable ou à 200 m d'un point d'eau ; reconstruction, réparation et changement de destination : point d'eau à moins de 200 m (art. 9.1 et 10.1)",
        "Débroussaillement": "Abords des constructions, chantiers et installations sur 50 m, voies privées d'accès sur 10 m au plus de part et d'autre ; essences très inflammables ou combustibles proscrites près des bâtiments (annexe 5), premiers feuillages des arbres à 3 m au moins des constructions ; curage régulier des gouttières (art. 9.3)",
        "Implantation et matériaux": "Infrastructures et équipements publics conçus pour compenser les risques induits (art. 9.2)",
        "Établissements recevant du public": `${ERP_PROCHES_CASTAGNIERS} (art. 12.4)`,
        "Stockages": CITERNES_CASTAGNIERS("9.2, 9.3"),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : risque d'incendie de forêt fort à très fort ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: [
        "Aucune construction nouvelle ne sera réalisée hors des exceptions de la zone rouge ; une habitation existante ne pourra recevoir qu'une seule extension de 15 m² de surface de plancher, défendue par un point d'eau normalisé à moins de 150 m (art. 5.1 et 6.1)",
        `Les bâtiments et leurs extensions respecteront les règles de construction de la zone rouge : ${REGLES_ROUGES_CASTAGNIERS} (art. 5.2 et 6.2)`,
        "Une reconstruction ne dépassera pas la surface de plancher initiale et sera défendue par un point d'eau normalisé à moins de 150 m ; après un feu de forêt, elle sera soumise à l'avis de la sous-commission départementale, desservie par une voie de 3,5 m avec té de retournement et équipée d'un réseau d'asperseurs (art. 5.1 et 5.2)",
        OBLIGATION_ABORDS(100, "5.3"),
        "Les réserves d'eau annexes d'une habitation seront munies d'une motopompe de 15 m³/h (art. 5.3)",
        OBLIGATION_CITERNES_CASTAGNIERS("5.2"),
        "Un ERP sera équipé d'asperseurs ou d'un dispositif validé, débroussaillé sur 100 m et doté d'un accès spécifique des secours dans les cinq ans (art. 12.4)",
      ],
    },
    B1a: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré à fort ; constructible sous prescriptions renforcées",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 100 m ; bande de 100 m le long de la voie périphérique d'une opération groupée (art. 7.1 et 7.3)",
        "Implantation et matériaux": `À moins de 100 m d'une zone rouge : règles de construction de la zone rouge, ${REGLES_ROUGES_CASTAGNIERS} (art. 7.2)`,
        "Établissements recevant du public": "Établissements sensibles interdits, ainsi que leur extension et le changement de destination en établissement sensible (art. 7.1 et 8.1)",
      },
      obligations: [
        ...OBLIGATIONS_B1_CASTAGNIERS,
        OBLIGATION_ABORDS(100, "7.3"),
        "À moins de 100 m d'une zone rouge, les bâtiments respecteront les règles de construction de la zone rouge (art. 7.2)",
        "Aucun établissement sensible ne sera créé, étendu ou issu d'un changement de destination (art. 7.1 et 8.1)",
      ],
    },
    B1: {
      famille: "B1",
      sens: "danger limité : risque d'incendie de forêt modéré ; constructible sous prescriptions",
      dispositions: {
        "Débroussaillement": "Abords des constructions sur 50 m ; bande de 50 m le long de la voie périphérique d'une opération groupée (art. 7.1 et 7.3)",
      },
      obligations: [...OBLIGATIONS_B1_CASTAGNIERS, OBLIGATION_ABORDS(50, "7.3")],
    },
    B2: {
      famille: "B2",
      sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        OBLIGATION_EAU(200, 150, "9.1", "défendable"),
        OBLIGATION_VOIE_CASTAGNIERS("9.1"),
        OBLIGATION_ABORDS(50, "9.3"),
        OBLIGATION_CITERNES_CASTAGNIERS("9.2"),
      ],
    },
    NCR: zoneBlanche(),
  },
};

/** Fiches des documents incendies de forêt de Gilette, Carros et Castagniers, par identifiant ID_GASPAR. */
export const FICHES = [IF_GILETTE, IF_CARROS, IF_CASTAGNIERS];
