// Règlement écrit du PLUm, tome 4 : fiches des sous-zones naturelles Nj (jardins familiaux), Njp (jardins
// publics), Nm (territoire marin), Nml (espaces marins protégés), Ns (domaines skiables) et des secteurs Nt1 et
// Nt2 (équipements sportifs et de loisir, stations de ski), rédigées comme celles de app/reglements-plum.js
// (modèle et usage : app/reglements.js). Njp a son propre chapitre dans le tome : c'est une sous-zone, non un
// secteur de Nj. Nt1 et Nt2, secteurs de la zone Nt selon les dispositions générales (art. 4), ont chacun le leur.

import {
  NAPPE_DU_VAR, CONDITIONS_RISQUES_ET_BRUIT, COURS_D_EAU, TOITURES_TERRASSES, A8_BRETELLES, INTERDITS_A_N,
  O_PLUVIAL, O_A8_BRETELLES, O_COURS_D_EAU,
} from "./reglements-plum-communs.js";

// Textes communs à plusieurs fiches de ce fichier.
const COMPATIBLES = "compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages";
const EQUIPEMENTS_LTI = `équipements d'intérêt collectif et services publics ${COMPATIBLES}, relevant des locaux techniques et industriels des administrations publiques et assimilées`;
const EXTENSIONS_HAUT_PAYS = `communes du Haut-Pays : extensions mesurées des constructions existantes, ${COMPATIBLES}`;
const MONTAGNE = "couvertures en harmonie avec le bâti existant (bardeaux de mélèze, bacs acier prélaqué…), lauze existante à conserver de préférence, barres à neige sur les toitures dont la pente s'ouvre sur les voies";
const SOUTENEMENTS = "restanques conservées hors emprise des constructions et de leur desserte ; soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins";
const CLOTURES_N = "clôtures de 2 m au plus et mur-bahut de 0,50 m au plus, hors équipements collectifs, brise-vues interdits, ouvertures pour la petite faune";
const ASPECT_MARIN = "Aspect compatible avec l'environnement bâti, insertion dans le paysage et respect de la topographie, pastiche interdit ; blanc pur interdit en grande surface et pour les murs de clôture, couleurs vives réservées aux petits éléments, imitations de matériaux et enduits rustiques grossiers ou tyroliens interdits ; installations regroupées et peu visibles de l'espace public ; dans la trame verte et bleue, qualité paysagère conservée ou améliorée et mouvements de terre minimisés (art. 2.2)";
const ASPECT_NT = `${TOITURES_TERRASSES} ; dans les communes de montagne, ${MONTAGNE} ; ${SOUTENEMENTS} ; clôtures de 2 m au plus et mur-bahut de 0,50 m au plus, hors équipements collectifs, sportifs et de loisirs, brise-vues interdits, ouvertures pour la petite faune ; blanc pur interdit en grande surface et pour les murs de clôture ; climatiseurs non visibles des voies publiques (art. 2.2 et cahier de prescriptions architecturales)`;
const HAUTEUR_NT = "7 m, sauf hauteur précisée au plan de zonage ; le texte ne dit pas si elle se mesure à l'égout (art. 2.1.2)";
const O_HAUTEUR_NT = "La hauteur des constructions ne dépassera pas 7 m, sauf hauteur précisée au plan de zonage (art. 2.1.2)";
const O_EXTENSIONS_HAUT_PAYS = `Dans les communes du Haut-Pays, les extensions mesurées des constructions existantes resteront ${COMPATIBLES} (art. 1.2.4)`;
const EAU_RACCORDEMENT = "eau potable : tout bâtiment qui en a besoin sera raccordé au réseau public d'eau potable (art. 3.2.1)";
const EAU_AUTONOME = "eau potable : raccordement obligatoire au réseau public, alimentation autonome (captage, puits, forage) admise à défaut pour les besoins agricoles ou l'alimentation humaine, comme dans la règle de la sous-zone (art. 3.2.1)";
const O_EAU_RACCORDEMENT = "Tout bâtiment nécessitant une desserte en eau potable sera raccordé au réseau public d'eau potable (art. 3.2.1)";
const SAINT_ETIENNE_INTERDITS = "changement de destination des constructions des sous-destinations hôtel, autre hébergement touristique, artisanat et commerce de détail (art. 1.1)";
const SAINT_ETIENNE_EXTENSIONS = `extensions mesurées des constructions existantes, ${COMPATIBLES}, limitées à 30 % de la surface de plancher existante à la date d'approbation du PLUm et à 50 m² supplémentaires`;
const O_SAINT_ETIENNE_EXTENSIONS = "Les extensions mesurées des constructions existantes ne dépasseront pas 30 % de la surface de plancher existante à la date d'approbation du PLUm ni 50 m² supplémentaires (art. 1.2.4)";
const O_SAINT_ETIENNE_INTERDITS = "Les constructions des sous-destinations hôtel, autre hébergement touristique, artisanat et commerce de détail ne changeront pas de destination (art. 1.1)";

// Sous-zone Nj, jardins familiaux (tome 4, pages PDF 127 à 133).
const NJ = {
  sens: "espaces naturels, jardins familiaux (sous-zone Nj)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Constructions et installations nécessaires à l'exploitation agricole, notamment maraîchère, pastorale ou forestière ; ${EQUIPEMENTS_LTI} ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} ; ${EXTENSIONS_HAUT_PAYS} (art. 1.2)`,
    "Emprise au sol": "10 m² par unité foncière (art. 2.1.1)",
    "Hauteur": "3 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; dans les communes du Haut-Pays, ${MONTAGNE} ; bâtiments agricoles en bardage métallique admis ; annexes intégrées au bâti principal ou au paysage, de mêmes matériaux ; ${SOUTENEMENTS} ; ${CLOTURES_N} ; blanc pur interdit en grande surface et pour les murs de clôture ; climatiseurs non visibles des voies publiques (art. 2.2 et cahier de prescriptions architecturales)`,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "L'emprise au sol des constructions ne dépassera pas 10 m² par unité foncière (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 3 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_EXTENSIONS_HAUT_PAYS,
    O_PLUVIAL,
  ],
  communes: {
    "06109": {
      nom: "La Roquette-sur-Var",
      dispositions: {
        "Hauteur": "hauteur frontale limitée en outre à 9 m (art. 2.1.2)",
        "Équipements d'intérêt collectif et services publics": "eau potable : non réglementée (art. 3.2.1)",
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 9 m (art. 2.1.2)",
      ],
    },
    "06122": {
      nom: "Saint-Jeannet",
      dispositions: {
        "Hauteur": "5,5 m à l'égout et 7 m de hauteur frontale, au lieu de 3 m à l'égout (art. 2.1.2)",
        "Équipements d'intérêt collectif et services publics": "eau potable : non réglementée (art. 3.2.1)",
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 5,5 m à l'égout ni 7 m de hauteur frontale, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
      ],
    },
    "06149": {
      nom: "La Trinité",
      dispositions: {
        "Implantation par rapport aux voies": "recul de 20 m au moins de l'alignement de l'autoroute A8, sauf pour les unités foncières situées en dessous de l'autoroute (art. 2.1.3.1)",
        "Aspect extérieur": "aucun cabanon en bois (art. 2.2.4) ; murs de soutènement limités à 1,50 m (art. 2.2.10)",
        "Équipements d'intérêt collectif et services publics": EAU_RACCORDEMENT,
      },
      obligations: [
        "Les constructions se tiendront à 20 m au moins de l'alignement de l'autoroute A8, sauf sur les unités foncières situées en dessous de l'autoroute (art. 2.1.3.1)",
        "Aucun cabanon en bois ne sera édifié (art. 2.2.4)",
        "Les murs de soutènement ne dépasseront pas 1,50 m (art. 2.2.10)",
        O_EAU_RACCORDEMENT,
      ],
    },
    "06153": {
      nom: "Valdeblore",
      dispositions: {
        "Aspect extérieur": "règles propres aux abris de jardin dans le cahier de prescriptions architecturales (art. 2.2.4)",
        "Équipements d'intérêt collectif et services publics": EAU_AUTONOME,
      },
      obligations: [
        "Les abris de jardin respecteront les règles qui leur sont propres au cahier de prescriptions architecturales (art. 2.2.4)",
      ],
    },
  },
};

// Sous-zone Njp, jardins publics (tome 4, pages PDF 134 à 140).
const NJP = {
  sens: "espaces naturels, jardins publics (sous-zone Njp)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics sans atteinte à la sauvegarde des espaces naturels et des paysages, relevant des locaux techniques et industriels des administrations publiques et assimilées ou des autres équipements recevant du public, notamment les ouvrages de superstructure des parcs de stationnement ; constructions et installations nécessaires à l'exploitation agricole, notamment maraîchère, pastorale ou forestière ; ouvrages techniques de mise en accessibilité (ascenseurs…), sans atteinte aux espaces naturels et aux paysages ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, mesurés depuis le terrain naturel ou excavé, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Implantation admise jusqu'à la limite de l'emprise publique, de la voie existante ou la limite d'implantation graphique (emplacement réservé de voirie, trait continu rouge, marge de recul en tireté vert) ; dans les reculs : accès réduits au strict minimum et leurs dalles plantées, soutènements de moins de 2 m (sans limite pour reconstituer le terrain existant), bassins pluviaux enterrés, aire de conteneurs d'ordures ménagères végétalisée au niveau de la voie ; volumes habitables des habitations en retrait supplémentaire de 10 m de la pénétrante du Paillon et de l'autoroute A8 et de 8 m de leurs bretelles d'accès, hors annexes ; stationnement admis en sous-sol et sous les voies et emprises publiques ; en surplomb des voies : travaux de protection des bâtiments protégés au titre de l'article L.151-19 du Code de l'urbanisme et locaux techniques et industriels des administrations publiques ; ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; toitures généralement à 2 pentes ; bâtiments agricoles en bardage métallique admis ; nettoyage de la statuaire en marbre manuel ou par micro-gommage, décapants et sablage interdits, polissage manuel ; ${SOUTENEMENTS} ; ${CLOTURES_N} ; blanc pur interdit en grande surface et pour les murs de clôture ; climatiseurs non visibles des voies publiques (art. 2.2 et cahier de prescriptions architecturales)`,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les volumes habitables des habitations se tiendront en retrait supplémentaire de 10 m de la pénétrante du Paillon et de l'autoroute A8 et de 8 m de leurs bretelles d'accès, hors annexes (art. 2.1.3.1)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "La statuaire en marbre sera nettoyée manuellement ou par micro-gommage, sans décapant ni sablage, et polie à la main (art. 2.2.9)",
    O_PLUVIAL,
  ],
  communes: {
    "06088": {
      nom: "Nice",
      dispositions: {
        "Destinations admises sous conditions": "dans le périmètre du SR 17 du plan de zonage, équipements d'intérêt collectif et services publics de la sous-destination équipements sportifs ; dans le périmètre du SR 18, ceux de la sous-destination salles d'art et de spectacles, la mention du SR 18 suivant celle de Nice sans nommer de commune (art. 1.2.4)",
      },
      obligations: [
        "Dans le périmètre du SR 17, les équipements d'intérêt collectif et services publics relèveront de la sous-destination équipements sportifs (art. 1.2.4)",
        "Dans le périmètre du SR 18, les équipements d'intérêt collectif et services publics relèveront de la sous-destination salles d'art et de spectacles (art. 1.2.4)",
      ],
    },
  },
};

// Sous-zone Nm, territoire marin (tome 4, pages PDF 149 à 151).
const NM = {
  sens: "espaces naturels, territoire marin (sous-zone Nm)",
  dispositions: {
    "Destinations interdites": "Tout ce que l'article 1.2 ne mentionne pas (art. 1.1)",
    "Destinations admises sous conditions": "Non réglementé : l'article 1.2 n'admet rien expressément, alors que l'article 1.1 interdit tout ce qu'il ne mentionne pas (art. 1.2)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_MARIN,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "Les installations seront regroupées et placées de manière à limiter leur impact visuel depuis l'espace public (art. 2.2.4)",
    O_COURS_D_EAU,
    O_PLUVIAL,
  ],
  communes: {},
};

// Sous-zone Nml, espaces marins protégés (tome 4, pages PDF 152 à 156).
const NML = {
  sens: "espaces naturels, espaces marins protégés par la DTA des Alpes-Maritimes (sous-zone Nml)",
  dispositions: {
    "Destinations interdites": "Tout ce que l'article 1.2 n'admet pas (art. 1.1)",
    "Destinations admises sous conditions": `Constructions et aménagements légers liés à la gestion et à la mise en valeur des espaces, prévus à l'article R.121-5 du Code de l'urbanisme, si leur localisation et leur aspect ne dénaturent pas le caractère des sites, ne compromettent pas leur qualité architecturale et paysagère et ne portent pas atteinte à la préservation des milieux, notamment du biotope marin ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_MARIN,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "Les constructions et aménagements légers relèveront de l'article R.121-5 du Code de l'urbanisme et ne porteront pas atteinte au caractère des sites ni à la préservation des milieux, notamment du biotope marin (art. 1.2.4)",
    O_COURS_D_EAU,
    O_PLUVIAL,
  ],
  communes: {
    "06011": {
      nom: "Beaulieu-sur-Mer",
      dispositions: {
        "Destinations admises sous conditions": "aménagements légers nécessaires à la gestion et à la mise en valeur de l'espace marin et à l'exercice des activités de pêche, de cultures marines ou conchylicoles (art. 1.2.4)",
        "Implantation par rapport aux voies": "objets mobiliers autorisés implantés discrètement, posés ou ancrés superficiellement au sol, réversibles (art. 2.1.3.1)",
        "Équipements d'intérêt collectif et services publics": EAU_RACCORDEMENT,
      },
      obligations: [
        "Les objets mobiliers seront implantés discrètement, posés ou ancrés superficiellement au sol, et réversibles (art. 2.1.3.1)",
        O_EAU_RACCORDEMENT,
      ],
    },
    "06032": {
      nom: "Cap-d'Ail",
      dispositions: {
        "Équipements d'intérêt collectif et services publics": EAU_RACCORDEMENT,
      },
      obligations: [O_EAU_RACCORDEMENT],
    },
    "06059": {
      nom: "Èze",
      dispositions: {
        "Équipements d'intérêt collectif et services publics": EAU_RACCORDEMENT,
      },
      obligations: [O_EAU_RACCORDEMENT],
    },
    "06088": {
      nom: "Nice",
      dispositions: {
        "Hauteur": "7 m à l'égout, mesurés depuis le terrain naturel ou excavé (art. 2.1.2)",
        "Implantation par rapport aux voies": "sans marge de recul graphique, 5 m au moins de la limite de l'emprise publique, de la voie ou de la limite d'implantation graphique (emplacement réservé de voirie, trait continu rouge) ; implantation en bordure de voie admise pour les constructions repérées par une trame de cercles évidés ; dans les reculs : accès réduits et leurs dalles plantées, soutènements de moins de 2 m (sans limite pour reconstituer le terrain existant), bassins pluviaux enterrés, aire de conteneurs d'ordures ménagères végétalisée au niveau de la voie ; volumes habitables des habitations en retrait supplémentaire de 10 m de la pénétrante du Paillon et de l'autoroute A8 et de 8 m de leurs bretelles d'accès, hors annexes ; en surplomb des voies : travaux de protection des bâtiments protégés au titre de l'article L.151-19 du Code de l'urbanisme et locaux techniques et industriels des administrations publiques (art. 2.1.3.1)",
        "Équipements d'intérêt collectif et services publics": EAU_RACCORDEMENT,
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 7 m à l'égout (art. 2.1.2)",
        "Sans marge de recul graphique, les constructions s'implanteront à 5 m au moins de la limite de l'emprise publique, de la voie ou de la limite d'implantation graphique, sauf constructions repérées par une trame de cercles évidés (art. 2.1.3.1)",
        "Les volumes habitables des habitations se tiendront en retrait supplémentaire de 10 m de la pénétrante du Paillon et de l'autoroute A8 et de 8 m de leurs bretelles d'accès, hors annexes (art. 2.1.3.1)",
        O_EAU_RACCORDEMENT,
      ],
    },
    "06159": {
      nom: "Villefranche-sur-Mer",
      dispositions: {
        "Destinations admises sous conditions": "zones de mouillage et aménagements légers nécessaires à la gestion et à la mise en valeur de l'espace marin (art. 1.2.4)",
        "Équipements d'intérêt collectif et services publics": EAU_AUTONOME,
      },
      obligations: [
        "Les zones de mouillage et aménagements légers serviront à la gestion et à la mise en valeur de l'espace marin (art. 1.2.4)",
      ],
    },
  },
};

// Sous-zone Ns, domaines skiables (tome 4, pages PDF 170 à 176).
const NS = {
  sens: "espaces naturels, domaines skiables (sous-zone Ns)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Constructions et installations nécessaires à l'exploitation agricole, notamment maraîchère, pastorale ou forestière ; constructions et installations d'aménagement du domaine skiable (gares et supports de remontées mécaniques, abris de matériel, bureaux, locaux techniques, pistes de ski, production de neige artificielle) ; aires de jeux et de sport compatibles avec la pratique du ski et des loisirs verts ; ${EQUIPEMENTS_LTI} ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} ; ${EXTENSIONS_HAUT_PAYS} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; dans les communes de montagne, ${MONTAGNE} ; annexes intégrées au bâti principal ou au paysage ; installations regroupées et peu visibles de l'espace public ; ${SOUTENEMENTS} ; ${CLOTURES_N} ; blanc pur interdit en grande surface et pour les murs de clôture (art. 2.2 et cahier de prescriptions architecturales)`,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_EXTENSIONS_HAUT_PAYS,
    O_PLUVIAL,
  ],
  communes: {
    "06073": {
      nom: "Isola",
      dispositions: {
        "Destinations admises sous conditions": "restaurants d'altitude et refuges, implantés à proximité du départ ou de l'arrivée d'une remontée mécanique (art. 1.2.4)",
      },
      obligations: [
        "Les restaurants d'altitude et refuges s'implanteront à proximité du départ ou de l'arrivée d'une remontée mécanique (art. 1.2.4)",
      ],
    },
    "06120": {
      nom: "Saint-Étienne-de-Tinée",
      dispositions: {
        "Destinations interdites": SAINT_ETIENNE_INTERDITS,
        "Destinations admises sous conditions": `restaurants d'altitude et refuges, implantés à proximité du départ ou de l'arrivée d'une remontée mécanique ; ${SAINT_ETIENNE_EXTENSIONS} (art. 1.2.4)`,
      },
      obligations: [
        O_SAINT_ETIENNE_INTERDITS,
        "Les restaurants d'altitude et refuges s'implanteront à proximité du départ ou de l'arrivée d'une remontée mécanique (art. 1.2.4)",
        O_SAINT_ETIENNE_EXTENSIONS,
      ],
    },
    "06153": {
      nom: "Valdeblore",
      dispositions: {
        "Équipements d'intérêt collectif et services publics": EAU_AUTONOME,
      },
      obligations: [],
    },
  },
};

// Secteur Nt1, équipements sportifs et de loisir et stations de ski (tome 4, pages PDF 177 à 183).
const NT1 = {
  sens: "espaces naturels, équipements sportifs et de loisir et stations de ski (secteur Nt1)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Aménagements et constructions nécessaires à la pratique du ski (gares et supports de remontées mécaniques, abris de matériel, pistes de ski, locaux techniques, production de neige artificielle) ; constructions et installations nécessaires à l'exploitation pastorale, agricole ou forestière ; ${EQUIPEMENTS_LTI} ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} ; ${EXTENSIONS_HAUT_PAYS} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": HAUTEUR_NT,
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_NT,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    O_HAUTEUR_NT,
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Les piscines se tiendront à 3 m au moins de la limite des emprises publiques des voies et des limites séparatives, comptés depuis le bassin (art. 2.1.3)",
    O_EXTENSIONS_HAUT_PAYS,
    O_PLUVIAL,
  ],
  communes: {
    "06120": {
      nom: "Saint-Étienne-de-Tinée",
      dispositions: {
        "Destinations interdites": SAINT_ETIENNE_INTERDITS,
        "Destinations admises sous conditions": `${SAINT_ETIENNE_EXTENSIONS} ; logements saisonniers inscrits dans le volume des constructions existantes des sous-destinations restauration et hôtel (art. 1.2.4)`,
      },
      obligations: [
        O_SAINT_ETIENNE_INTERDITS,
        O_SAINT_ETIENNE_EXTENSIONS,
        "Les logements saisonniers s'inscriront dans le volume des constructions existantes des sous-destinations restauration et hôtel (art. 1.2.4)",
      ],
    },
  },
};

// Secteur Nt2, équipements sportifs et de loisir et stations de ski (tome 4, pages PDF 184 à 190).
const NT2 = {
  sens: "espaces naturels, équipements sportifs et de loisir et stations de ski (secteur Nt2)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Constructions et installations nécessaires à l'exploitation agricole, notamment maraîchère, pastorale ou forestière ; extensions mesurées des constructions et installations destinées aux activités touristiques et de loisirs et à l'hébergement de type refuge, ${COMPATIBLES} ; ${EQUIPEMENTS_LTI} ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": HAUTEUR_NT,
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_NT,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    O_HAUTEUR_NT,
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    `Les extensions mesurées des constructions et installations seront destinées aux activités touristiques et de loisirs et à l'hébergement de type refuge, et resteront ${COMPATIBLES} (art. 1.2.4)`,
    O_PLUVIAL,
  ],
  communes: {},
};

export const ZONES = { Nj: NJ, Njp: NJP, Nm: NM, Nml: NML, Ns: NS, Nt1: NT1, Nt2: NT2 };
