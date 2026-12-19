// Règlement écrit du PLUm, tome 2 : fiches des sous-zones UEb, UEe, UEf, UEg, UEh, UEi et UEj (zone
// d'équipements d'intérêt collectif et de services publics), rédigées comme celles de app/reglements-plum.js
// (modèle et usage : app/reglements.js). UEa, UEc et UEd ont leur fiche dans app/reglements-plum.js.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, COURS_D_EAU, TOITURES_TERRASSES, CLOTURES, O_OAP, O_COMPOSTAGE, O_PLUVIAL,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06011": "Beaulieu-sur-Mer", "06020": "La Bollène-Vésubie", "06021": "Bonson", "06025": "Le Broc",
  "06033": "Carros", "06034": "Castagniers", "06046": "Colomars", "06059": "Èze", "06060": "Falicon", "06064": "Gattières",
  "06065": "La Gaude", "06066": "Gilette", "06075": "Levens", "06109": "La Roquette-sur-Var", "06114": "Saint-André-de-la-Roche",
  "06117": "Saint-Blaise", "06122": "Saint-Jeannet", "06123": "Saint-Laurent-du-Var", "06126": "Saint-Martin-du-Var",
  "06127": "Saint-Martin-Vésubie", "06147": "Tourrette-Levens", "06149": "La Trinité", "06153": "Valdeblore", "06157": "Vence",
};

/**
 * Spécificités locales par commune, à partir d'ajouts [codes INSEE, { dispositions, obligations }] : les textes
 * d'un même sujet pour une même commune se suivent, séparés par « ; », les obligations s'ajoutent.
 */
function communes(...ajouts) {
  const r = {};
  for (const [codes, { dispositions = {}, obligations = [] }] of ajouts) {
    for (const c of codes) {
      const e = (r[c] ??= { nom: NOMS[c], dispositions: {}, obligations: [] });
      for (const [s, t] of Object.entries(dispositions)) e.dispositions[s] = e.dispositions[s] ? `${e.dispositions[s]} ; ${t}` : t;
      for (const o of obligations) if (!e.obligations.includes(o)) e.obligations.push(o);
    }
  }
  return r;
}

// Textes communs aux chapitres UEb à UEj du tome 2.
const INTERDITS = `Tous les usages, affectations des sols, activités, destinations et sous-destinations que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`;
const SOUS_DESTINATIONS = "locaux et bureaux recevant du public des administrations publiques, locaux techniques et industriels des administrations publiques, équipements sportifs, autres équipements recevant du public";
const admis = (sousDestinations = SOUS_DESTINATIONS, depots = "") => `Équipements d'intérêt collectif et services publics (${sousDestinations}) ; installations classées sans nuisances pour le voisinage et intégrées à l'environnement urbain du secteur ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux à l'air libre induits par des mouvements de sol non interdits et liés à une opération autorisée dans la zone${depots} ; dépôts de matériaux liés au service de traitement des déchets ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`;
const MIXITE_NR = "Non réglementée (art. 1.3)";
const HAUTEUR_PLAN = "sauf hauteur précisée au plan de zonage";
const PISCINES_VOIES = "piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin";
const PISCINES_LIMITES = "piscines à 3 m au moins des limites séparatives, comptés depuis le bassin";
const CLOTURES_EQUIPEMENTS = "clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, celles des équipements scolaires et de petite enfance et les filets pare-ballons des plateaux sportifs jusqu'à 5 m ; murs et dispositifs antibruit le long des infrastructures routières au-delà de 2,50 m avec un traitement de qualité ; murs-bahuts proscrits pour les clôtures adjacentes aux cours d'eau, ajourées ou végétalisées";
const ASPECT_DEBUT = `${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-delà de l'égout du toit ; climatiseurs non visibles des voies publiques`;
const ASPECT_FIN = "bassins de piscine ni blancs ni bleu vif (art. 2.2 et cahier de prescriptions architecturales)";
const ASPECT = `${ASPECT_DEBUT} ; ${CLOTURES} ; ${CLOTURES_EQUIPEMENTS} ; ${ASPECT_FIN}`;
const TVB_60 = "pourcentage d'espaces verts augmenté de 5 % dans la trame verte et bleue, où 60 % des espaces verts seront en pleine terre";
const COMPOSTAGE = "dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles";
const STATIONNEMENT = "Normes des dispositions générales, sauf spécificités locales (art. 2.5)";
const CARROS_DIVISIONS = "règles de l'article appliquées à chaque lot issu d'une division, par exception à l'article R.151-21 du code de l'urbanisme";

// Spécificités locales de stationnement communes à ces chapitres (art. 2.5).
const GROUPE_60 = ["06065", "06060", "06066", "06109", "06025", "06114", "06117", "06147", "06006", "06021", "06034", "06122"];
const ST_GROUPE_60 = "véhicules légers : logements, 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerce et activités de service, 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_GROUPE_60 = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
const ST_SAR_CHANGEMENT = "règle des logements applicable aussi aux changements de destination vers le logement (art. 2.5)";
const ST_CARROS = "logements : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_CARROS = "Chaque logement disposera de 2 places de stationnement au moins (art. 2.5)";
const ST_COLOMARS = "logements : 1 place par logement plus 1 place par tranche entamée de 50 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)";
const O_ST_COLOMARS = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 50 m² de surface de plancher (art. 2.5)";
const ST_GATTIERES = "bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher ; logements : 1 place par tranche entamée de 60 m², 2 places de 60 à 120 m², 3 places de 120 à 180 m², au-delà de 180 m² 1 place par logement plus 1 place par tranche entamée de 60 m², 1 place par logement au moins en tout état de cause (art. 2.5)";
const O_ST_GATTIERES = "Le nombre de places de stationnement ne sera jamais inférieur à une place par logement (art. 2.5)";
const ST_SLV = "logements : 2 places au moins par logement, plus 1 place visiteur par tranche de 5 lots ou 5 logements, hors logements locatifs sociaux ; vélos : local de 2 m² par logement à l'intérieur du périmètre vélo, de 1 m² à l'extérieur (art. 2.5)";
const O_ST_SLV = "Chaque logement disposera de 2 places de stationnement au moins, plus une place visiteur par tranche de 5 lots ou 5 logements hors logements locatifs sociaux (art. 2.5)";
const ST_VENCE = "logements : 1 place par logement de moins de 60 m² de surface de plancher, 2 places par logement de 60 m² ou plus, 2 places au plus par logement ; bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires (art. 2.5)";
const O_ST_VENCE = "Chaque logement de 60 m² de surface de plancher ou plus disposera de 2 places de stationnement, les autres d'une place (art. 2.5)";

/** Ajouts de stationnement des communes citées à l'article 2.5 ; `sar` : clause des changements de destination à Saint-André-de-la-Roche. */
const stationnementCommun = (sar = false) => [
  [GROUPE_60, { dispositions: { "Stationnement": ST_GROUPE_60 }, obligations: [O_ST_GROUPE_60] }],
  ...(sar ? [[["06114"], { dispositions: { "Stationnement": ST_SAR_CHANGEMENT } }]] : []),
  [["06033"], { dispositions: { "Stationnement": ST_CARROS }, obligations: [O_ST_CARROS] }],
  [["06046"], { dispositions: { "Stationnement": ST_COLOMARS }, obligations: [O_ST_COLOMARS] }],
  [["06064"], { dispositions: { "Stationnement": ST_GATTIERES }, obligations: [O_ST_GATTIERES] }],
  [["06123"], { dispositions: { "Stationnement": ST_SLV }, obligations: [O_ST_SLV] }],
  [["06157"], { dispositions: { "Stationnement": ST_VENCE }, obligations: [O_ST_VENCE] }],
];

// Sous-zone UEb, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 38 à 45).
const UEB = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEb)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": admis(),
    "Mixité sociale et fonctionnelle": MIXITE_NR,
    "Emprise au sol": "40 % au plus (art. 2.1.1)",
    "Hauteur": `13,5 m à l'égout, ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 9 m de la limite d'emprise des « voies privées communale » (sic), à 8 m de la limite d'emprise des voies privées, à 4 m de la limite d'emprise des chemins piétonniers et cycles ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Sur une ou deux limites séparatives ; en cas de retrait, 4 m au moins ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `50 % au moins du terrain en espaces verts, ${TVB_60} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 40 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 13,5 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 9 m de la limite d'emprise des « voies privées communale » (sic), à 8 m de celle des voies privées et à 4 m de celle des chemins piétonniers et cycles (art. 2.1.3.1)",
    "En cas de retrait par rapport aux limites séparatives, il sera de 4 m au moins (art. 2.1.3.2)",
    "50 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue où 60 % de ces espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(...stationnementCommun(true)),
};

// Sous-zone UEe, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 65 à 72).
const UEE = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEe)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": admis(),
    "Mixité sociale et fonctionnelle": MIXITE_NR,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `12 m à l'égout, ${HAUTEUR_PLAN} ; hauteur non réglementée pour les équipements d'intérêt collectif et de services publics (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `Pas de pourcentage minimal d'espaces verts fixé par l'article, qui ne cite que sa majoration de 5 % dans la trame verte et bleue, où 60 % des espaces verts seront en pleine terre ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf hauteur précisée au plan de zonage ou équipement d'intérêt collectif et de services publics (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "Dans la trame verte et bleue, 60 % des espaces verts seront traités en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06033"], {
      dispositions: {
        "Destinations admises sous conditions": "seules les aires d'accueil des gens du voyage sont admises (art. 1.2.4)",
        "Emprise au sol": `${CARROS_DIVISIONS} (art. 2.1.1)`,
        "Implantation par rapport aux voies": `${CARROS_DIVISIONS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${CARROS_DIVISIONS} (art. 2.1.3.2)`,
        "Espaces verts et abords": `${CARROS_DIVISIONS} (art. 2.4)`,
      },
      obligations: [
        "Seules les aires d'accueil des gens du voyage seront admises dans la sous-zone (art. 1.2.4)",
      ],
    }],
    [["06059"], {
      dispositions: {
        "Destinations admises sous conditions": "autres activités des secteurs secondaire ou tertiaire admises en outre dans la sous-destination entrepôt (art. 1.2.4)",
      },
    }],
    [["06075", "06147"], {
      dispositions: {
        "Destinations admises sous conditions": "équipements d'intérêt collectif et de services publics admis en outre dans la sous-destination des établissements d'enseignement, de santé et d'action sociale (art. 1.2.4)",
      },
    }],
    [["06075"], {
      dispositions: {
        "Aspect extérieur": "clôtures occultantes autorisées (art. 2.2.10)",
        "Performance énergétique": "éclairage extérieur économe en énergie, tenant compte de la pollution lumineuse nocturne pour la faune (art. 3.2.1)",
      },
      obligations: [
        "L'éclairage extérieur sera économe en énergie et limitera la pollution lumineuse nocturne pour la faune (art. 3.2.1)",
      ],
    }],
    [["06153"], {
      dispositions: {
        "Aspect extérieur": "mur-bahut de 0,30 m au plus, clôture de 1,50 m au plus de hauteur totale, grillage et mur-bahut compris (art. 2.2.10)",
      },
      obligations: [
        "Les clôtures ne dépasseront pas 1,50 m de hauteur totale, avec un mur-bahut de 0,30 m au plus (art. 2.2.10)",
      ],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UEf, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 73 à 80).
const UEF = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEf)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": admis(),
    "Mixité sociale et fonctionnelle": MIXITE_NR,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `12 m à l'égout, ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Implantation admise à l'alignement des voies et emprises publiques ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Implantation admise en limites séparatives ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `30 % au moins du terrain en espaces verts, ${TVB_60} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les piscines se tiendront à 3 m au moins de la limite des emprises publiques des voies et des limites séparatives, comptés depuis le bassin (art. 2.1.3.1 et 2.1.3.2)",
    "30 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue où 60 % de ces espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06127"], {
      dispositions: {
        "Hauteur": "hauteur des constructions limitée au niveau de la route métropolitaine (art. 2.1.2)",
      },
      obligations: [
        "La hauteur des constructions n'excédera pas le niveau de la route métropolitaine (art. 2.1.2)",
      ],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UEg, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 81 à 88).
const UEG = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEg)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": admis(
      "locaux et bureaux recevant du public des administrations publiques, notamment les constructions et installations de toute destination liées au service ferroviaire ou à son fonctionnement ou utilisées par ses voyageurs, locaux techniques et industriels des administrations publiques, équipements sportifs, autres équipements recevant du public",
      " (sauf à La Trinité)",
    ),
    "Mixité sociale et fonctionnelle": MIXITE_NR,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `9 m à l'égout, ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Non réglementée ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Non réglementée ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `30 % au moins du terrain en espaces verts, ${TVB_60} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les piscines se tiendront à 3 m au moins de la limite des emprises publiques des voies et des limites séparatives, comptés depuis le bassin (art. 2.1.3.1 et 2.1.3.2)",
    "30 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue où 60 % de ces espaces verts seront en pleine terre, sauf spécificité locale (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06065"], {
      dispositions: {
        "Destinations admises sous conditions": "équipements d'intérêt collectif et services publics admis en outre, sans restriction de sous-destination (art. 1.2.4)",
        "Emprise au sol": "emprise au sol de chaque annexe limitée à 40 m² (art. 2.1.1)",
        "Espaces verts et abords": "article non réglementé (art. 2.4)",
      },
      obligations: [
        "L'emprise au sol de chaque annexe ne dépassera pas 40 m² (art. 2.1.1)",
      ],
    }],
    [["06149"], {
      dispositions: {
        "Destinations interdites": "dépôts et déversements de matériaux de toute nature à l'air libre interdits sans exception, même liés à une opération autorisée (art. 1.2.4)",
        "Emprise au sol": "30 % au plus (art. 2.1.1)",
        "Aspect extérieur": "balcons filants interdits ; façades en bois enduites et admises seulement pour les bâtiments de bonne performance énergétique (art. 2.2.3) ; volets roulants interdits, sauf pour les équipements publics (art. 2.2.5) ; seules les cheminées admises en superstructure (art. 2.2.7)",
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 30 % (art. 2.1.1)",
        "Les façades ne comporteront ni balcon filant ni, hors équipements publics, volet roulant (art. 2.2.3 et 2.2.5)",
      ],
    }],
    [["06011"], {
      dispositions: {
        "Implantation par rapport aux voies": "implantation des garages non réglementée le long des voies publiques et de toutes les routes métropolitaines (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "garages admis sur les limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "pergolas et piscines en toiture interdites (art. 2.2.4)",
        "Espaces verts et abords": "article non réglementé (art. 2.4)",
      },
      obligations: [
        "Les toitures ne porteront ni pergola ni piscine (art. 2.2.4)",
      ],
    }],
    ...stationnementCommun(),
    [["06126"], {
      dispositions: {
        "Stationnement": "véhicules légers : habitation, 1 place par 80 m² de surface de plancher, 1,5 place par logement au moins ; hôtels et autres hébergements touristiques, 1 place pour 3,5 chambres ; établissements d'enseignement, de santé et d'action sociale, 1 place pour 5 chambres ; restauration, 1 place par 25 m² de surface de plancher ; commerce et activités de service, 30 % de la surface de plancher totale de l'établissement, réserves comprises ; bureaux, 60 % de la surface de plancher totale de l'établissement ; autres, 1 place pour 50 m² de surface de plancher (art. 2.5)",
      },
      obligations: [
        "Chaque opération d'habitation comptera une place pour 80 m² de surface de plancher, et 1,5 place par logement au moins (art. 2.5)",
      ],
    }],
  ),
};

// Sous-zone UEh, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 89 à 96).
const UEH = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEh)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": admis(),
    "Mixité sociale et fonctionnelle": MIXITE_NR,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `9 m à l'égout, ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 4 m au moins de la limite d'emprise publique des voies ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 4 m au moins des limites séparatives ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `Pas de pourcentage minimal d'espaces verts fixé par l'article, qui ne cite que sa majoration de 5 % dans la trame verte et bleue, où 60 % des espaces verts seront en pleine terre ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 4 m au moins de la limite d'emprise publique des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 4 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "Dans la trame verte et bleue, 60 % des espaces verts seront traités en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06114"], {
      dispositions: {
        "Destinations interdites": "commerce de détail interdit dans le périmètre SR2 reporté au plan de zonage (art. 1.1.3)",
        "Implantation par rapport aux voies": "dans le périmètre SR1 reporté au plan de zonage, constructions en recul de la limite d'emprise publique des voies (art. 2.1.3.1)",
      },
      obligations: [
        "Dans le périmètre SR1 du plan de zonage, les constructions s'implanteront en recul de la limite d'emprise publique des voies (art. 2.1.3.1)",
      ],
    }],
    [["06020"], {
      dispositions: {
        "Destinations admises sous conditions": "dans la zone non aedificandi mentionnée au plan de zonage, toute construction interdite, sauf compatibilité démontrée avec l'aléa mouvement de terrain, sans aggraver les risques ou leurs effets ni en créer de nouveaux (art. 1.2.4)",
      },
      obligations: [
        "Dans la zone non aedificandi du plan de zonage, une construction ne sera admise que si sa compatibilité avec l'aléa mouvement de terrain est démontrée, sans aggraver ni créer de risque (art. 1.2.4)",
      ],
    }],
    [["06033"], {
      dispositions: {
        "Emprise au sol": `${CARROS_DIVISIONS} (art. 2.1.1)`,
        "Implantation par rapport aux voies": `à 5 m au moins de la limite d'emprise publique des voies, hors équipements d'intérêt collectif et services publics ; ${CARROS_DIVISIONS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `à 5 m au moins des limites séparatives, hors équipements d'intérêt collectif et services publics ; ${CARROS_DIVISIONS} (art. 2.1.3.2)`,
        "Espaces verts et abords": `5 % au moins du terrain en espaces verts ; ${CARROS_DIVISIONS} (art. 2.4)`,
      },
      obligations: [
        "Hors équipements d'intérêt collectif et services publics, les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)",
        "5 % au moins du terrain sera aménagé en espaces verts (art. 2.4)",
      ],
    }],
    ...stationnementCommun(true),
  ),
};

// Sous-zone UEi, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 97 à 104).
const UEI = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEi)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": admis(),
    "Mixité sociale et fonctionnelle": MIXITE_NR,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `7 m à l'égout, ${HAUTEUR_PLAN} ; hauteur non réglementée pour les autres équipements recevant du public, tels que les équipements de superstructure (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À l'alignement ou à 5 m au moins de la limite d'emprise publique des voies ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `Pas de pourcentage d'espaces verts ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage ou autre équipement recevant du public (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement ou à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06122"], {
      dispositions: {
        "Hauteur": "hauteur frontale limitée en outre à 10 m (art. 2.1.2)",
        "Aspect extérieur": "murs-bahuts limités à 0,70 m (art. 2.2.9)",
        "Stationnement": "en outre, opérations de plusieurs lots à bâtir ou logements : 1 place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)",
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 10 m (art. 2.1.2)",
        "Une opération de plusieurs lots à bâtir ou logements comptera une place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)",
      ],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UEj, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 105 à 112).
const UEJ = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEj)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": admis(),
    "Mixité sociale et fonctionnelle": MIXITE_NR,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `Constructions alignées sur la hauteur du bâtiment limitrophe le plus élevé, ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Non réglementée ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Non réglementée ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": `${ASPECT_DEBUT} ; volumes de la plus grande simplicité possible, sans décrochement inutile ; façades sur rue d'un seul aplomb de l'égout du toit jusqu'au sol ; descentes d'eaux pluviales dissimulées ou verticales, de préférence en limite extérieure de façade, toute autre descente ou conduit interdit en façade ; clôtures composées de haies vives ou de claires-voies ; ${CLOTURES} ; ${CLOTURES_EQUIPEMENTS} ; ${ASPECT_FIN}`,
    "Espaces verts et abords": `Pas de pourcentage d'espaces verts ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions s'alignera sur celle du bâtiment limitrophe le plus élevé, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les façades sur rue n'auront qu'un seul aplomb de l'égout du toit jusqu'au sol (art. 2.2.3)",
    "Les clôtures seront composées de haies vives ou de claires-voies (art. 2.2.9)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(...stationnementCommun()),
};

export const ZONES = {
  UEb: UEB, UEe: UEE, UEf: UEF, UEg: UEG, UEh: UEH, UEi: UEI, UEj: UEJ,
};
