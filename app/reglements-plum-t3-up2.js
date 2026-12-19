// Règlement écrit du PLUm, tome 3 : fiches des sous-zones UPj (secteurs UPj1 et UPj2), UPk, UPm2, UPm3, UPm4,
// UPn, UPo1, UPo2, UPps et UPv (zone de projets) et US (équipements de centrales solaires), rédigées comme celles
// de app/reglements-plum.js (modèle et usage : app/reglements.js). UPm1 a sa fiche dans app/reglements-plum.js.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, MIXITE_REGLES, MIXITE, COURS_D_EAU, TOITURES_TERRASSES,
  O_OAP, O_COMPOSTAGE, O_PLUVIAL, O_COURS_D_EAU,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06021": "Bonson", "06025": "Le Broc", "06033": "Carros", "06034": "Castagniers",
  "06046": "Colomars", "06060": "Falicon", "06064": "Gattières", "06065": "La Gaude", "06066": "Gilette",
  "06088": "Nice", "06109": "La Roquette-sur-Var", "06114": "Saint-André-de-la-Roche", "06117": "Saint-Blaise",
  "06121": "Saint-Jean-Cap-Ferrat", "06122": "Saint-Jeannet", "06123": "Saint-Laurent-du-Var",
  "06147": "Tourrette-Levens", "06157": "Vence",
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

// Textes propres à ces chapitres.
const INTERDITS_FIN = "dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas, constructions et installations destinées à l'agriculture et à l'exploitation forestière, stockage des véhicules hors d'usage et installations de dépollution, villages de vacances";
const INTERDITS_OAP = "Dépôts de matériaux de toute nature, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs résidentiels de loisirs, carrières, constructions et installations destinées à l'agriculture ou à l'exploitation forestière, stockage de véhicules ou de moyens de transport hors d'usage (casses auto), installations classées que l'article 1.2 n'admet pas";
const ADMIS_OAP_ICPE = `Destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; installations classées liées à la vie quotidienne, sans incommodité anormale pour le voisinage ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`;
const HAUTEUR_PLAN = "règle sans effet là où le plan de zonage précise une hauteur";
const MUR_BAHUT_TVB = "dans la zone 4 de la trame verte et bleue, mur-bahut de 0,50 m au plus avec ouvertures et aspérités, clôture laissant passer la petite faune";
const CLOTURES_UP = "clôtures de 2 m au plus, mur-bahut de 0,50 m au plus, blanc pur proscrit, portails de 2,50 m au plus, brise-vues interdits, clôtures remarquables refaites à l'identique ; clôtures des équipements d'intérêt collectif de 2,50 m, des équipements scolaires et de petite enfance et filets pare-ballons de 5 m ; murs antibruit au-delà de 2,50 m admis avec un traitement de qualité ; murs-bahuts proscrits le long des cours d'eau";
const SOUTENEMENTS_UP = "murs de soutènement de 3 m au plus, en pierre ou enduits, séparés par des restanques plantées de 1,5 m au moins, enrochements cyclopéens interdits hors projet paysager";
const TERRASSES_UP = `${TOITURES_TERRASSES}, sans réseau ni étanchéité apparents, sol en dallage ou végétalisé`;
const SUPERSTRUCTURES_UP = "installations en superstructure de 3 m au plus au-dessus de l'égout du toit, regroupées et peu visibles de l'espace public ; climatiseurs non visibles des voies publiques";
const COULEURS_UP = "blanc pur interdit en grande surface, imitations de matériaux interdites ; bassins de piscine ni blancs ni bleu vif";
const ASPECT_UP = (debut = "") => `${debut}${TERRASSES_UP} ; ${SUPERSTRUCTURES_UP} ; ${SOUTENEMENTS_UP} ; ${MUR_BAHUT_TVB} ; ${CLOTURES_UP} ; ${COULEURS_UP} (art. 2.2 et cahier de prescriptions architecturales)`;
const TVB_5_60 = "dans la trame verte et bleue, pourcentage d'espaces verts augmenté de 5 %, dont 60 % en pleine terre";
const COMPOSTAGE = "dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles";
const EV_TVB = `${TVB_5_60.charAt(0).toUpperCase()}${TVB_5_60.slice(1)} ; ${COMPOSTAGE} (art. 2.4)`;
const STATIONNEMENT = "Normes des dispositions générales (art. 2.5)";
const SAILLIES_RECULS = "balcons et oriels de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,5 m, marquises de 3,50 m";
const R151_21_CARROS = "par exception à l'article R.151-21 du code de l'urbanisme, la règle s'applique aux lots issus de divisions";
const RETRAITS_PAILLON = "en plus des limites d'implantation graphiques, retrait des volumes destinés à l'habitat de 10 m en bordure de la pénétrante du Paillon et de l'autoroute A8, de 8 m en bordure de leurs bretelles d'accès et de 5 m en bordure de la voie Pierre Mathis et de ses accès, hors annexes";
const ESPACES_LIBRES_OAP = "surfaces libres en espaces verts d'un seul tenant autant que possible ; espaces libres des reculs sur voie paysagés, marges de recul en bordure de voie à dominante d'espace vert de pleine terre ; arbres remarquables repérés au plan de zonage conservés, transplantés ou remplacés par deux arbres dont un de même essence ; talus plantés dès leur création ; espaces libres et plantations compatibles avec les orientations d'aménagement et de programmation";

const O_POLYGONES = "Les constructions s'implanteront dans les polygones d'implantation prévus aux documents graphiques (art. 2.1.1 et 2.1.3)";
const O_SUPERSTRUCTURES = "Les installations en superstructure ne dépasseront pas l'égout du toit de plus de 3 m (art. 2.2.7)";
const O_CLOTURES = "Les clôtures ne dépasseront pas 2 m, mur-bahut de 0,50 m au plus compris, et les portails 2,50 m (art. 2.2.9)";
const O_TVB = "Dans la trame verte et bleue, le pourcentage d'espaces verts sera augmenté de 5 % et 60 % de ces espaces verts seront traités en pleine terre (art. 2.4)";
const O_ARBRES = "Les arbres remarquables repérés au plan de zonage seront conservés, transplantés ou remplacés par deux arbres dont un de même essence (art. 2.4)";

// Spécificités locales de stationnement (art. 2.5).
const GROUPE_60 = ["06065", "06060", "06066", "06109", "06025", "06114", "06117", "06147", "06006", "06021", "06034", "06122"];
const ST_GROUPE_60 = "véhicules légers : logements, 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerce et activités de service, 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_GROUPE_60 = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
const ST_VENCE = "logements : 1 place par logement de moins de 60 m² de surface de plancher, 2 places par logement de 60 m² ou plus, 2 places au plus par logement ; bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires (art. 2.5)";
const O_ST_VENCE = "Chaque logement de 60 m² de surface de plancher ou plus disposera de 2 places de stationnement, les autres d'une place (art. 2.5)";
const ST_GATTIERES = "bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher ; logements : 1 place par tranche entamée de 60 m², 2 places de 60 à 120 m², 3 places de 120 à 180 m², au-delà de 180 m² 1 place par logement plus 1 place par tranche entamée de 60 m², 1 place par logement au moins en tout état de cause";
const O_ST_GATTIERES = "Le nombre de places de stationnement ne sera jamais inférieur à une place par logement (art. 2.5)";
const ST_CARROS = "logements : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_CARROS = "Chaque logement disposera de 2 places de stationnement au moins (art. 2.5)";
const ST_SLV = "logements : 2 places au moins par logement, plus 1 place visiteur par tranche de 5 lots ou 5 logements, hors logements locatifs sociaux ; vélos : local de 2 m² par logement à l'intérieur du périmètre vélo, de 1 m² à l'extérieur (art. 2.5)";
const O_ST_SLV = "Chaque logement disposera de 2 places de stationnement au moins, plus une place visiteur par tranche de 5 lots ou 5 logements hors logements locatifs sociaux (art. 2.5)";

/** Ajouts de stationnement communs à UPj et UPk ; `gattieres` et `colomars` portent les textes propres au chapitre. */
const stationnementCommun = (gattieres, colomars) => [
  [["06157"], { dispositions: { "Stationnement": ST_VENCE }, obligations: [O_ST_VENCE] }],
  [GROUPE_60, { dispositions: { "Stationnement": ST_GROUPE_60 }, obligations: [O_ST_GROUPE_60] }],
  [["06064"], gattieres],
  [["06033"], { dispositions: { "Stationnement": ST_CARROS }, obligations: [O_ST_CARROS] }],
  [["06046"], colomars],
  [["06123"], { dispositions: { "Stationnement": ST_SLV }, obligations: [O_ST_SLV] }],
];

// Sous-zone UPj, zone de projets (tome 3, pages PDF 132 à 141).
const AJOUTS_UPJ = [
  [["06033"], {
    dispositions: {
      "Emprise au sol": `30 % au plus ; ${R151_21_CARROS} (art. 2.1.1)`,
      "Implantation par rapport aux voies": `à 5 m des voies et emprises publiques ; dans les zones cours d'eau de la trame verte et bleue, recul de 10 m de l'axe et de 5 m des berges des cours d'eau à ciel ouvert ; ${R151_21_CARROS} (art. 2.1.3.1)`,
      "Implantation par rapport aux limites séparatives": `à 5 m au moins des limites séparatives ; ${R151_21_CARROS} (art. 2.1.3.2)`,
      "Espaces verts et abords": `30 % au moins de la superficie du terrain en espaces verts ; ${R151_21_CARROS} (art. 2.4)`,
    },
    obligations: [
      "L'emprise au sol des constructions ne dépassera pas 30 % (art. 2.1.1)",
      "Les constructions se tiendront à 5 m des voies et emprises publiques, et à 10 m de l'axe et 5 m des berges des cours d'eau à ciel ouvert de la trame verte et bleue (art. 2.1.3.1)",
      "30 % au moins de la superficie du terrain sera aménagée en espaces verts (art. 2.4)",
    ],
  }],
  [["06046"], {
    dispositions: {
      "Emprise au sol": "30 % au plus (art. 2.1.1)",
      "Hauteur": "équipements d'intérêt collectif et services publics jusqu'à 12 m ; hauteur frontale limitée à 12 m, à 15 m pour les équipements d'intérêt collectif et services publics ; dans le périmètre de l'orientation d'aménagement Le Village, 12 m à l'égout au plus (art. 2.1.2)",
      "Implantation par rapport aux voies": "non réglementée (art. 2.1.3.1)",
      "Implantation par rapport aux limites séparatives": "non réglementée (art. 2.1.3.2)",
      "Aspect extérieur": "toitures à 2 pans au moins, toits-terrasses interdits, seules admises les terrasses tropéziennes et les terrasses en toiture, à plus de 2,5 m en arrière de la ligne d'égout, peu visibles de l'espace public et proportionnées au bâtiment ; enrochements cyclopéens et gabions interdits ; murs-bahuts limités à 0,80 m (art. 2.2.4, 2.2.8 et 2.2.9)",
      "Espaces verts et abords": "50 % au moins de la superficie du terrain en espaces verts (art. 2.4)",
    },
    obligations: [
      "L'emprise au sol des constructions ne dépassera pas 30 % (art. 2.1.1)",
      "Les toitures présenteront 2 pans au moins, les toits-terrasses étant interdits (art. 2.2.4)",
      "50 % au moins de la superficie du terrain sera aménagée en espaces verts (art. 2.4)",
    ],
  }],
  [["06064"], {
    dispositions: {
      "Hauteur": "hauteur frontale limitée à 10,5 m et hauteur au faîtage à 12 m (art. 2.1.2)",
      "Aspect extérieur": "façades d'un seul aplomb de l'égout de la toiture jusqu'au sol, balcons filants interdits (art. 2.2.3)",
    },
    obligations: ["La hauteur frontale ne dépassera pas 10,5 m ni la hauteur au faîtage 12 m (art. 2.1.2)"],
  }],
  ...stationnementCommun(
    {
      dispositions: { "Stationnement": `${ST_GATTIERES} ; opérations de plusieurs lots à bâtir ou logements : places visiteurs égales à 7 % du nombre total de places réalisées (art. 2.5)` },
      obligations: [O_ST_GATTIERES, "Une opération de plusieurs lots à bâtir ou logements comptera des places visiteurs égales à 7 % du nombre total de places réalisées (art. 2.5)"],
    },
    {
      dispositions: { "Stationnement": "logements : 1 place par tranche entamée de 50 m² de surface de plancher, 1 place par logement au moins ; dans le périmètre SR1 du plan de zonage, habitation : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)" },
      obligations: ["Chaque logement disposera d'une place de stationnement par tranche entamée de 50 m² de surface de plancher, une place au moins, et de 2 places au moins dans le périmètre SR1 (art. 2.5)"],
    },
  ),
];

const UPJ = {
  sens: "zone de projets (sous-zone UPj)",
  dispositions: {
    "Destinations interdites": `Entrepôts, industries, garages collectifs, ${INTERDITS_FIN} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": ADMIS_OAP_ICPE,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; le long du linéaire figuré au plan de zonage, pour les locaux en rez-de-chaussée sur rue sur 20 m de profondeur depuis l'alignement, changement de destination des commerces et de l'artisanat interdit et locaux créés destinés au commerce et à l'artisanat ; diversité commerciale selon les dispositions générales (art. 1.3)`,
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": `9 m au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 4 m des voies et emprises publiques ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 4 m des limites séparatives ; piscines à 5 m des limites séparatives (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_UP(),
    "Espaces verts et abords": EV_TVB,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions se tiendront à 4 m des voies et emprises publiques et des limites séparatives, les piscines à 5 m des limites séparatives (art. 2.1.3)",
    O_COURS_D_EAU,
    "Le long du linéaire commercial du plan de zonage, les locaux créés en rez-de-chaussée sur rue, sur 20 m de profondeur, seront destinés au commerce et à l'artisanat (art. 1.3.6)",
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    O_TVB,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(...AJOUTS_UPJ),
};

// Secteur UPj1, zone de projets (tome 3, pages PDF 132 à 141).
const UPJ1 = {
  ...UPJ,
  sens: "zone de projets, sous-zone UPj (secteur UPj1)",
  dispositions: {
    ...UPJ.dispositions,
    "Destinations admises sous conditions": `Logements ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; installations classées liées à la vie quotidienne, sans incommodité anormale pour le voisinage ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${UPJ.dispositions["Mixité sociale et fonctionnelle"].slice(0, -" (art. 1.3)".length)} ; dans le secteur UPj1, locaux créés en rez-de-chaussée destinés au commerce et à l'artisanat (art. 1.3)`,
    "Hauteur": `9 m au plus, surhauteur à 12 m admise pour une construction en attique ; hauteur frontale limitée à 15 m ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 5 m des limites séparatives (art. 2.1.3.2)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m, 12 m pour une construction en attique, et la hauteur frontale 15 m, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions se tiendront à 4 m des voies et emprises publiques et à 5 m au moins des limites séparatives (art. 2.1.3)",
    O_COURS_D_EAU,
    "Les locaux créés en rez-de-chaussée seront destinés au commerce et à l'artisanat (art. 1.3.6)",
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    O_TVB,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
};

// Secteur UPj2, zone de projets (tome 3, pages PDF 132 à 141).
const UPJ2 = {
  ...UPJ,
  sens: "zone de projets, sous-zone UPj (secteur UPj2)",
  dispositions: {
    ...UPJ.dispositions,
    "Destinations interdites": `Logements, commerces de gros, entrepôts, industries, garages collectifs, ${INTERDITS_FIN} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Hauteur": `12 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 5 m des limites séparatives (art. 2.1.3.2)",
  },
  obligations: [
    O_OAP,
    "Aucun logement ni commerce de gros ne sera créé (art. 1.1.3)",
    "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions se tiendront à 4 m des voies et emprises publiques et à 5 m au moins des limites séparatives (art. 2.1.3)",
    O_COURS_D_EAU,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    O_TVB,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
};

// Sous-zone UPk, zone de projets (tome 3, pages PDF 142 à 150).
const UPK = {
  sens: "zone de projets (sous-zone UPk)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles (sauf à Carros), entrepôts, industries, garages collectifs, ${INTERDITS_FIN} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": ADMIS_OAP_ICPE,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "20 % au plus (art. 2.1.1)",
    "Hauteur": `7 m au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 5 m des voies et emprises publiques ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_UP(),
    "Espaces verts et abords": EV_TVB,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 20 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 7 m, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions se tiendront à 5 m des voies et emprises publiques et des limites séparatives, les piscines à 3 m au moins des limites séparatives (art. 2.1.3)",
    O_COURS_D_EAU,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    O_TVB,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06033"], {
      dispositions: {
        "Destinations interdites": "les exploitations agricoles et forestières nouvelles ne sont pas interdites, mais la même liste interdit sans exception les constructions et installations destinées à l'agriculture et à l'exploitation forestière (art. 1.1.3)",
        "Emprise au sol": `${R151_21_CARROS} (art. 2.1.1)`,
        "Implantation par rapport aux voies": `à l'alignement des voies et emprises publiques ou dans les marges de recul prévues aux documents graphiques ; ${R151_21_CARROS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${R151_21_CARROS} (art. 2.1.3.2)`,
        "Espaces verts et abords": `45 % au moins de la superficie du terrain en espaces verts ; ${R151_21_CARROS} (art. 2.4)`,
      },
      obligations: [
        "Les constructions s'implanteront à l'alignement des voies et emprises publiques ou dans les marges de recul des documents graphiques (art. 2.1.3.1)",
        "45 % au moins de la superficie du terrain sera aménagée en espaces verts (art. 2.4)",
      ],
    }],
    ...stationnementCommun(
      { dispositions: { "Stationnement": `${ST_GATTIERES} (art. 2.5)` }, obligations: [O_ST_GATTIERES] },
      {
        dispositions: { "Stationnement": "logements : 1 place par logement plus 1 place par tranche entamée de 50 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)" },
        obligations: ["Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 50 m² de surface de plancher (art. 2.5)"],
      },
    ),
  ),
};

// Sous-zone UPm2, zone de projets (tome 3, pages PDF 167 à 176).
const UPM2 = {
  sens: "zone de projets (sous-zone UPm2)",
  dispositions: {
    "Destinations interdites": `Tout ce que l'article 1.2 n'admet pas, notamment dépôts et déversements de matériaux à l'air libre hors mouvements de sol liés à une opération autorisée, dépôts de ferraille, d'épaves et de matériaux de démolition, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs résidentiels de loisirs, carrières, commerces et entrepôts que l'article 1.2 n'admet pas, installations classées que l'article 1.2 n'admet pas, affouillements de plus de 3 m en bordure des voies repérées par une bande rose aux documents graphiques, sur 20 m à partir de la largeur actuelle ou future de la voie, constructions destinées au bureau, au commerce ou à l'autre hébergement touristique ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Ouvrages techniques nécessaires aux services publics ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; constructions destinées au commerce, à l'autre hébergement touristique, au stationnement, au logement de fonction et logements annexes aux commerces, hors tout logement privatif permanent ou secondaire, sans compromettre le bon fonctionnement du port ; constructions et installations liées et nécessaires à l'activité portuaire ; bâtiments d'exploitation agricole dans et hors des polygones d'implantation, et hors polygones, extension mesurée des bâtiments existants d'une autre destination dans la limite de 200 m² de surface de plancher par unité foncière ; habitation limitée à un bâtiment par polygone d'implantation et à 200 m² de surface de plancher ; commerces de moins de 450 m² de surface de plancher ; entrepôts de moins de 300 m² de surface de plancher ; modification et extension des installations classées existantes pour une activité de même nature ; création d'installations classées liées aux locaux techniques et industriels des administrations publiques, au stationnement, à l'artisanat ou au commerce de détail ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Constructions à implanter dans les polygones d'implantation des documents graphiques (art. 2.1.1)",
    "Hauteur": `7 m au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Dans les polygones d'implantation des documents graphiques ; bâtiments d'exploitation agricole sur toute la parcelle, au droit ou en recul des marges de recul graphiques (tireté vert), à défaut à 3 m au moins de la limite de l'emprise publique, de la voie existante ou future (emplacement réservé) ou de la limite d'implantation graphique (trait rouge), 2 m en bordure des plateformes de retournement ; aucune partie surélevée ni débord hors du polygone ; en l'absence de polygone, dans les reculs induits : ${SAILLIES_RECULS}, stationnement en sous-sol, en contre-haut ou en contre-bas des voies sans excavation de plus de 1 m, accès réduits au minimum, murs de soutènement de moins de 2 m, bassins pluviaux enterrés, piscine ou tennis hors trame verte et bleue au niveau du terrain naturel derrière une bande de jardin de 3 m, aires de conteneurs, collecte pneumatique des déchets, équipements publics d'infrastructure, auvents légers, isolation thermique extérieure de 30 cm au plus, ouvrages de séparation, escaliers ouverts ; dans les marges de recul en tireté vert, dominante d'espace vert de pleine terre ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Dans les polygones d'implantation des documents graphiques ; bâtiments d'exploitation agricole à 5 m au moins, serres agricoles à 3 m au moins ; en l'absence de polygone, constructions à 5 m au moins, serres à 3 m, et dans les reculs : éléments architecturaux, ${SAILLIES_RECULS}, dispositifs solaires et d'énergie renouvelable hors trame verte et bleue, travaux sans augmentation de volume, escaliers de secours et ascenseurs ajoutés à l'existant, équipements publics d'infrastructure, stationnement en sous-sol, accès, murs de soutènement de moins de 2 m, bassins pluviaux enterrés, piscine ou tennis hors trame verte et bleue derrière une bande de jardin de 3 m, mise en valeur des bâtiments protégés (art. L.151-19), aires de conteneurs, isolation thermique extérieure de 30 cm au plus (art. 2.1.3.2)`,
    "Aspect extérieur": `Modénatures et ornements des bâtiments existants reconstitués sans atténuation ni suppression ; ${TERRASSES_UP} ; ${SUPERSTRUCTURES_UP} ; ${SOUTENEMENTS_UP} ; ${MUR_BAHUT_TVB} ; murs de clôture en pierre sèche de 50 cm au plus, surmontés éventuellement d'une clôture à claire-voie, clôture de 1,5 m au plus, portails de 2,50 m au plus, brise-vues interdits, clôtures remarquables refaites à l'identique ; clôtures des équipements d'intérêt collectif de 2,50 m, des équipements scolaires et de petite enfance et filets pare-ballons de 5 m ; murs-bahuts proscrits le long des cours d'eau ; ${COULEURS_UP} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles ; pas de part d'espaces verts fixée (art. 2.4)",
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    O_POLYGONES,
    "La hauteur des constructions ne dépassera pas 7 m, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Une construction d'habitation sera seule dans son polygone d'implantation et ne dépassera pas 200 m² de surface de plancher (art. 1.2.3)",
    "Les commerces auront moins de 450 m² et les entrepôts moins de 300 m² de surface de plancher (art. 1.2.3)",
    "Les bâtiments d'exploitation agricole se tiendront à 5 m au moins des limites séparatives, les serres à 3 m au moins (art. 2.1.3.2)",
    O_COURS_D_EAU,
    "Les murs de clôture seront en pierre sèche de 50 cm au plus et la clôture ne dépassera pas 1,5 m (art. 2.2.9)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {},
};

// Sous-zone UPm3, zone de projets (tome 3, pages PDF 177 à 182).
const UPM3 = {
  sens: "zone de projets (sous-zone UPm3)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, habitat que l'article 1.2 n'admet pas, entrepôts, commerces de gros, industries, dépôts de véhicules, garages collectifs, dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, aires de transport et de loisirs, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 400 m² de surface de plancher au plus ; dépôts et déversements de matériaux induits par des mouvements de sol non interdits et liés à une opération autorisée ; dépôts de matériaux liés au service d'intérêt collectif de traitement des déchets ; locaux techniques et industriels des administrations publiques ; habitation liée au gardiennage ou au logement de fonction, dans la limite de 100 m² de surface de plancher ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": "20 % du linéaire des façades sur quai destinés à l'artisanat et au commerce de détail, à la restauration et aux activités de service avec accueil d'une clientèle ; diversité commerciale selon les dispositions générales ; pas d'emplacement réservé ni de secteur de mixité sociale (art. 1.3)",
    "Emprise au sol": "Constructions à implanter dans les polygones d'implantation des documents graphiques (art. 2.1.1)",
    "Hauteur": "Hauteurs NGF maximales mesurées à l'égout, indiquées sur les documents graphiques (art. 2.1.2)",
    "Implantation par rapport aux voies": "Dans les polygones d'implantation des documents graphiques (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Dans les polygones d'implantation des documents graphiques (art. 2.1.3.2)",
    "Aspect extérieur": "Locaux techniques intégrés à l'environnement du bâti existant ; façades en pierres de type marbrier ou enduites, façades secondaires traitées comme les principales ; toitures en tuiles dominant les toitures-terrasses, toits des 4 blocs dont la hauteur est fixée à 23,10 m NGF et de la villa en tuiles ; climatiseurs en sous-sol, paraboles invisibles du domaine public ; clôtures faites d'un mur-bahut de 70 cm surmonté d'une grille et doublé d'une haie vive, coffrets encastrés ; bassins de piscine ni blancs ni bleu vif (art. 2.2 et cahier de prescriptions architecturales)",
    "Espaces verts et abords": "10 % des espaces libres en espaces verts de pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Article des dispositions générales non applicable ; voitures : logements de moins de 50 m² de surface de plancher, 1 place par logement, de 50 m² ou plus, 2 places ; bureaux, 1 place pour 35 m² ; commerces et activités de service de plus de 300 m², 1 place pour 50 m² ; hôtels et autres hébergements touristiques, 1 place par chambre ; restauration, 1 place pour 20 m² ; équipements d'intérêt collectif, selon les besoins ; deux-roues motorisés : bureaux et commerces et activités de service, 1 place pour 140 m², hôtels, 1 place pour 15 chambres, restauration, 1 place pour 80 m², équipements, selon les besoins (art. 2.5)",
  },
  obligations: [
    O_POLYGONES,
    "La hauteur à l'égout ne dépassera pas les cotes NGF indiquées sur les documents graphiques (art. 2.1.2)",
    "Les commerces de détail ne dépasseront pas 400 m² de surface de plancher (art. 1.2.3)",
    "20 % du linéaire des façades sur quai sera destiné à l'artisanat, au commerce de détail, à la restauration et aux activités de service avec accueil d'une clientèle (art. 1.3.7)",
    "Les climatiseurs seront disposés en sous-sol (art. 2.2.6)",
    "10 % des espaces libres seront traités en espaces verts de pleine terre (art. 2.4)",
    "Chaque logement de 50 m² de surface de plancher ou plus disposera de 2 places de stationnement, les autres d'une place (art. 2.5)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes([["06121"], {
    dispositions: { "Aspect extérieur": "balcons de 1,50 m de profondeur au plus ; menuiseries (volets, persiennes, fenêtres, portes, portillons) de préférence en bois (art. 2.2.2 et 2.2.4)" },
    obligations: ["Les balcons ne dépasseront pas 1,50 m de profondeur (art. 2.2.2)"],
  }]),
};

// Sous-zone UPm4, zone de projets (tome 3, pages PDF 183 à 190).
const UPM4 = {
  sens: "zone de projets (sous-zone UPm4)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, entrepôts, industries, ${INTERDITS_FIN}, habitation non liée directement et accessoirement à l'activité hôtelière de la zone ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Installations classées liées à la vie quotidienne, sans incommodité anormale pour le voisinage ; affouillements et exhaussements indispensables aux constructions et installations autorisées ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": "Diversité commerciale selon les dispositions générales ; pas d'emplacement réservé ni de secteur de mixité sociale (art. 1.3)",
    "Emprise au sol": "Non réglementée ; constructions à implanter dans les polygones d'implantation des documents graphiques, selon les règles graphiques du plan de zonage (art. 2.1 et 2.1.1)",
    "Hauteur": "Hauteur maximale fixée par les indications du plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": "Non réglementée (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Non réglementée, sauf piscines en recul de 3 m (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_UP(),
    "Espaces verts et abords": `35 % de la superficie du terrain en espaces verts de pleine terre ; espaces verts du plan de zonage paysagés ; espaces boisés classés soumis aux articles L.113-1 et L.113-2 du code de l'urbanisme, défrichement irrecevable, coupes et abattages soumis à autorisation ; dans la trame verte et bleue, pourcentage d'espaces verts augmenté de 5 % ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales ; véhicules légers : 1 place pour 2 chambres, 1 place pour 20 m² de surface de restauration, 1 place à partir de 80 m² de surface de plancher créée pour les extensions dans le volume existant ; vélos : 0,25 m² de local par chambre ; deux-roues motorisés : 1 place pour 50 chambres (art. 2.5)",
  },
  obligations: [
    "Toute habitation sera directement et accessoirement liée à l'activité hôtelière de la zone (art. 1.1.3)",
    O_POLYGONES,
    "La hauteur des constructions ne dépassera pas celle indiquée au plan de zonage (art. 2.1.2)",
    "Les piscines se tiendront à 3 m des limites séparatives (art. 2.1.3.2)",
    "35 % de la superficie du terrain sera aménagée en espaces verts de pleine terre (art. 2.4)",
    "Le projet comptera une place de stationnement pour 2 chambres et une place pour 20 m² de surface de restauration (art. 2.5)",
    O_SUPERSTRUCTURES.replace("2.2.7", "2.2.9"),
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {},
};

// Sous-zone UPn, zone de projets (tome 3, pages PDF 191 à 199).
const UPN = {
  sens: "zone de projets (sous-zone UPn)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_OAP} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Toutes constructions, activités et destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "40 m au plus ; 60 m sur 30 % au plus du terrain d'assiette pour les constructions à destination principale d'habitation, d'hébergement hôtelier et touristique ou d'artisanat et commerce de détail ; projet de plusieurs bâtiments : 70 m sur 17 % de l'emprise du premier bâtiment et sur 33 % de l'emprise du second ; dispositifs solaires et d'énergie renouvelable jusqu'à 3,50 m au-dessus de l'égout, garde-corps, acrotères, terrasses végétalisées, brise-vent translucides de moins de 1,70 m, édicules et pergolas de moins de 2,50 m admis au-dessus de l'égout ; monuments, locaux techniques et industriels des administrations publiques, stades, équipements publics d'infrastructure, antennes et leurs armoires, ouvrages techniques des services publics non soumis aux hauteurs ; éléments ponctuels de façade (dôme, fronton) jusqu'à 5 m de plus sur 15 % de l'emprise du bâtiment au plus ; travaux conservatoires et de mise en valeur admis sur la partie existante dépassant la hauteur (art. 2.1.2)",
    "Implantation par rapport aux voies": "Jusqu'en limite des voies et emprises publiques existantes ou futures, de façon compatible avec les orientations d'aménagement et de programmation ; dans les reculs induits : mise en valeur des bâtiments protégés (art. L.151-19), balcons, oriels et débords de toiture, corniches de 0,5 m, marquises de 3,50 m, équipements publics d'infrastructure, locaux techniques du tunnel du Paillon, auvents légers, accès réduits au minimum, murs de soutènement, aires de conteneurs, isolation thermique extérieure de 30 cm au plus, collecte enterrée des déchets ; stationnement et passages souterrains admis dans le tréfonds des voies ; équipements publics et locaux techniques des administrations pouvant surplomber ou enjamber les voies ; en surplomb : balcons et oriels à 5 m du sol au moins, débords de toiture, modénatures, marquises de 3,50 m, auvents et corniches, équipements d'infrastructure (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Jusqu'aux limites séparatives, si l'implantation est compatible avec l'orientation d'aménagement de la pièce n° 6 ; dans les reculs induits : dispositifs solaires et d'énergie renouvelable, restauration sans augmentation de volume ni de surface de plancher, mise en valeur des bâtiments protégés (art. L.151-19), éléments architecturaux, balcons, oriels et saillies, stationnement en sous-sol et à l'air libre, locaux techniques du tunnel du Paillon, infrastructures publiques, accès, murs de soutènement, aires de conteneurs, isolation thermique extérieure de 30 cm au plus (art. 2.1.3.2)",
    "Aspect extérieur": `Article 2.2 applicable seulement s'il ne contredit pas les orientations d'aménagement des opérations ou des ZAC ; dispositifs solaires et d'énergie renouvelable admis en façade et en superstructure ; toitures-terrasses végétalisées ou toitures réservoirs admises si elles récupèrent les eaux pluviales, 60 % au moins de la surface des toitures affectés à la production d'énergie renouvelable, à la végétalisation ou à la récupération des eaux pluviales ; ${SUPERSTRUCTURES_UP} ; ${SOUTENEMENTS_UP} ; ${MUR_BAHUT_TVB} ; ${CLOTURES_UP} ; ${COULEURS_UP} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": `${ESPACES_LIBRES_OAP.charAt(0).toUpperCase()}${ESPACES_LIBRES_OAP.slice(1)} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales et de l'orientation d'aménagement Nice-Méridia (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 40 m, ni 60 m sur 30 % du terrain d'assiette pour l'habitation, l'hébergement hôtelier et touristique ou l'artisanat et le commerce de détail (art. 2.1.2)",
    "60 % au moins de la surface des toitures sera affectée à la production d'énergie renouvelable, à la végétalisation ou à la récupération des eaux pluviales (art. 2.2.4)",
    "Les marges de recul en bordure de voie seront à dominante d'espace vert de pleine terre (art. 2.4)",
    O_ARBRES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes([["06088"], {
    dispositions: { "Stationnement": "vélos, dans le périmètre de la ZAC Nice-Méridia : 0,75 m² de local par logement de 2 pièces au plus, 1,5 m² par logement de plus de 2 pièces (art. 2.5)" },
    obligations: ["Dans la ZAC Nice-Méridia, le local vélos comptera 0,75 m² par logement de 2 pièces au plus et 1,5 m² par logement plus grand (art. 2.5)"],
  }]),
};

// Sous-zone UPo1, zone de projets (tome 3, pages PDF 200 à 206).
const UPO1 = {
  sens: "zone de projets (sous-zone UPo1)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_OAP} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Toutes constructions, activités et destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; rénovation, extension ou reconstruction des bâtiments identifiés aux documents graphiques de l'orientation d'aménagement, compatibles avec elle ; installations classées nécessaires aux constructions et aménagements admis ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée ; construction prévue par l'orientation d'aménagement sur le site de l'ancien bâtiment de la DDE : 41,10 m NGF à l'égout, superstructures en sus limitées à 2,5 m et bien intégrées ; extensions des autres bâtiments non réglementées (art. 2.1.2)",
    "Implantation par rapport aux voies": "Non réglementée (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_UP("Toitures-terrasses accessibles seulement pour l'entretien et la réparation ; "),
    "Espaces verts et abords": `${ESPACES_LIBRES_OAP.charAt(0).toUpperCase()}${ESPACES_LIBRES_OAP.slice(1)} ; arbres supprimés remplacés ; ${COMPOSTAGE}, sauf impossibilité technique ou topographique démontrée (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales ; en cas de démolition et reconstruction, totale ou partielle, normes du présent article ou, à défaut, de l'article 15.1 des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La construction prévue sur le site de l'ancien bâtiment de la DDE ne dépassera pas 41,10 m NGF à l'égout, ni de plus de 2,5 m pour ses superstructures (art. 2.1.2)",
    "Les toitures-terrasses ne seront accessibles que pour l'entretien et la réparation (art. 2.2.4)",
    "Les arbres supprimés seront remplacés (art. 2.4)",
    O_ARBRES,
    O_CLOTURES,
    "Les espaces libres d'une construction d'habitation, ou produisant des ordures ménagères fermentescibles, comporteront un dispositif de compostage, sauf impossibilité technique ou topographique démontrée (art. 2.4)",
    O_PLUVIAL,
  ],
  communes: {},
};

// Sous-zone UPo2, zone de projets (tome 3, pages PDF 207 à 212).
const UPO2 = {
  sens: "zone de projets (sous-zone UPo2)",
  dispositions: {
    "Destinations interdites": `Habitation que l'article 1.2 n'admet pas ; ${INTERDITS_OAP.charAt(0).toLowerCase()}${INTERDITS_OAP.slice(1)} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Toutes constructions, activités et destinations conformes aux orientations d'aménagement et de programmation du PLUm ; logements liés et nécessaires au fonctionnement et à la gestion des activités admises ; installations classées liées aux activités admises, aux équipements publics ou d'intérêt collectif, au stationnement ou à la vie quotidienne du quartier, compatibles avec l'environnement urbain ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Constructions à implanter dans les polygones d'implantation des documents graphiques (art. 2.1.1)",
    "Hauteur": "Zone d'implantation du secteur gabaritaire divisée en 6 sous-secteurs à cotes NGF de 26, 28, 32, 34 et 36 m, applicables aux toitures du sous-secteur et non aux débords des constructions limitrophes ; hauteur à l'égout ou à l'étanchéité des toitures-terrasses limitée à la cote du plan gabaritaire ; édicules techniques et accès sécuritaires de 1,5 m au plus au-dessus de la cote ; aménagements des jardins et plages de piscine des toitures à 26 ou 28 m limités à 2,5 m ; hauteur frontale égale à la hauteur maximale à l'égout (art. 2.1.2)",
    "Implantation par rapport aux voies": "Toute construction, balcons, oriels, marquises et auvents compris, hors saillies de toiture, dans les zones d'implantation du plan de zonage (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Selon les plans gabaritaires des documents graphiques de l'orientation d'aménagement ; toute construction, balcons, oriels, marquises et auvents compris, hors saillies de toiture, dans les zones d'implantation du plan de zonage (art. 2.1.3.2)",
    "Aspect extérieur": "Aspect compatible avec les lieux avoisinants ; volumes évitant tout effet de barre, par des ruptures compatibles avec les volumes du quartier ; piscines ni blanches ni bleues ; toitures traitées avec qualité, édicules techniques et accès sécuritaires intégrés sans faire obstacle à la vue de la rade depuis l'esplanade belvédère du stade, au-dessus de l'avenue du Général de Gaulle ; toitures-terrasses accessibles pouvant recevoir jardins et plages de piscine, terrasses non accessibles végétalisées (végétation méditerranéenne) ou dallées (art. 2.2)",
    "Espaces verts et abords": `Éléments de paysage à protéger du plan de zonage préservés, mis en valeur ou requalifiés, n'admettant que canalisations et ouvrages techniques des équipements publics, cheminements piétonniers, rampes pour personnes à mobilité réduite, aménagements de gestion et de mise en valeur, aires de jeux et de repos ; espaces verts de transition du plan de zonage plantés, arbres existants préservés ; espaces libres hors zones d'implantation pouvant être plantés et aménagés de même ; ${ESPACES_LIBRES_OAP} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Dispositions compatibles avec les orientations d'aménagement et de programmation du PLUm ; en cas de démolition et reconstruction, totale ou partielle, normes du présent article ou, à défaut, de l'article 15.1 des dispositions générales (art. 2.5)",
  },
  obligations: [
    "Le projet sera conforme aux orientations d'aménagement et de programmation du PLUm (art. 1.2.3)",
    O_POLYGONES,
    "La hauteur à l'égout ou à l'étanchéité ne dépassera pas la cote NGF du plan gabaritaire du sous-secteur, les édicules techniques et accès sécuritaires ne la dépassant pas de plus de 1,5 m (art. 2.1.2)",
    "Les édicules techniques et accès sécuritaires ne feront pas obstacle à la vue de la rade depuis l'esplanade belvédère du stade (art. 2.2)",
    "Les espaces verts de transition repérés au plan de zonage seront plantés et leurs arbres existants préservés (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {},
};

// Sous-zone UPps, zone de projets, pôle de santé de la ZAC Parc Méridia (tome 3, pages PDF 213 à 218).
const UPPS = {
  sens: "zone de projets, pôle de santé de la ZAC Parc Méridia (sous-zone UPps)",
  dispositions: {
    "Destinations interdites": "Exploitations agricoles et forestières nouvelles, dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas, constructions et installations destinées à l'agriculture, à l'exploitation forestière et à l'industrie, stockage des véhicules hors d'usage et installations de dépollution, démontage, découpage ou broyage ; dans les périmètres de risques naturels, tout ce que l'article 1.2 n'admet pas (art. 1.1)",
    "Destinations admises sous conditions": `Destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; installations classées liées à la vie quotidienne du quartier ; ${NAPPE_DU_VAR}, matériaux déversés contrôlés par un organisme spécialisé ; dans les périmètres de risques naturels, conditions des plans de prévention des risques (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "36 m au plus (art. 2.1.2)",
    "Implantation par rapport aux voies": "À l'alignement de l'emprise publique de l'avenue Simone Veil ; en surplomb : balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture, modénatures, marquises de 3,50 m, auvents et corniches, équipements d'infrastructure ; recul de 10 m de l'axe du canal des Arrosants, à ciel ouvert, où ne sont admis que deux franchissements par unité foncière justifiés par l'exploitation des activités d'intérêt public ou collectif, des aménagements de surface exceptionnels conformes au projet paysager d'ensemble, les éléments architecturaux, débords, balcons, oriels et modénatures à plus de 5 m du sol et de 1,20 m de saillie au plus, et les forages de captage et de réinjection d'eau dans la nappe (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "À 2 m au moins de la limite séparative nord et à 6 m au moins de la limite séparative ouest ; dans les reculs induits : éléments architecturaux, débords de toiture et modénatures, parties enterrées affectées au stationnement, accès et murs de soutènement (art. 2.1.3.2)",
    "Aspect extérieur": "Article 2.2 applicable seulement s'il ne contredit pas les orientations d'aménagement des opérations ou de la ZAC ; toitures-terrasses admises, traitées comme une cinquième façade, sol en matériaux de qualité ou végétalisé avec 40 cm de terre au moins ; installations en superstructure de 3 m au plus au-dessus de l'égout, à 3 m au moins des aplombs des façades, regroupées, émergences techniques masquées ; imitations de matériaux interdites ; murs de soutènement de qualité, enrochements cyclopéens interdits hors projet paysager ; clôtures discrètes, mur-bahut de 0,50 m au plus, blanc pur proscrit, clôture totale et portails de 2,50 m au plus, brise-vues interdits, murs antibruit au-delà de 2,50 m admis avec un traitement de qualité (art. 2.2 et cahier de prescriptions architecturales)",
    "Espaces verts et abords": `20 % au moins de la parcelle en espaces verts de pleine terre ; ${TVB_5_60} ; espaces végétalisés en continuité des éléments paysagers existants (art. 2.4)`,
    "Stationnement": "Places de véhicules légers et de vélos adaptées aux besoins propres des équipements (visiteurs, patients, activités, personnel), favorisant les mobilités douces (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 36 m (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement de l'emprise publique de l'avenue Simone Veil (art. 2.1.3.1)",
    "Les constructions se tiendront à 10 m de l'axe du canal des Arrosants, hors deux franchissements au plus par unité foncière (art. 2.1.3.1)",
    "Les constructions se tiendront à 2 m au moins de la limite séparative nord et à 6 m au moins de la limite séparative ouest (art. 2.1.3.2)",
    "20 % au moins de la parcelle sera aménagée en espaces verts de pleine terre (art. 2.4)",
    O_PLUVIAL,
  ],
  communes: {},
};

// Sous-zone UPv, zone de projets (tome 3, pages PDF 219 à 224).
const UPV = {
  sens: "zone de projets (sous-zone UPv)",
  dispositions: {
    "Destinations interdites": "Tous les usages, affectations des sols, activités, destinations et sous-destinations que l'article 1.2 n'admet pas (art. 1.1)",
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics des sous-destinations locaux et bureaux recevant du public des administrations publiques, locaux techniques et industriels des administrations publiques, salles d'art et de spectacles ; constructions destinées à une activité culturelle ou audiovisuelle ; établissements d'enseignement, autres équipements recevant du public, commerces de détail et activités de service avec accueil d'une clientèle liés au cinéma, aux activités culturelles ou audiovisuelles ; hébergement ; équipements d'intérêt collectif accueillant la production cinématographique ou audiovisuelle ; habitation liée et nécessaire au gardiennage du site, de 80 m² de surface de plancher au plus ; aménagement, réhabilitation ou création de voies d'accès ; ${NAPPE_DU_VAR}, matériaux déversés contrôlés par un organisme spécialisé ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée ; dispositifs solaires et d'énergie renouvelable jusqu'à 3,50 m au-dessus de l'égout ; monuments, équipements publics, superstructures techniques, antennes et armoires techniques, ouvrages techniques des services publics non soumis aux hauteurs (art. 2.1.2)",
    "Implantation par rapport aux voies": `Jusqu'à l'alignement d'emprise publique des voies ; dans les reculs induits : infrastructures techniques de voirie, locaux techniques des administrations, accès réduits au minimum, modénatures, balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,5 m, escaliers de secours, isolation thermique extérieure de 30 cm au plus, collecte enterrée des déchets ; ${RETRAITS_PAILLON} ; équipements publics pouvant surplomber ou enjamber les voies ; en surplomb : balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,5 m, marquises de 3,50 m, mise en valeur des bâtiments protégés (art. L.151-19), locaux techniques des administrations ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Jusqu'en limites séparatives ; dans les reculs induits : dispositifs solaires et d'énergie renouvelable, éléments architecturaux à 5 m du sol au moins, balcons, oriels et saillies de 1,60 m au plus, parkings en sous-sol, accès, murs de soutènement, locaux techniques des administrations, aires de conteneurs, isolation thermique extérieure de 30 cm au plus (art. 2.1.3.2)",
    "Aspect extérieur": `Dans la trame verte et bleue, qualité paysagère conservée ou améliorée et mouvements de terre réduits ; ${MUR_BAHUT_TVB} (art. 2.2)`,
    "Espaces verts et abords": EV_TVB,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    "L'habitation sera liée et nécessaire au gardiennage du site et ne dépassera pas 80 m² de surface de plancher (art. 1.2.4)",
    "Les volumes destinés à l'habitat se tiendront à 10 m de la pénétrante du Paillon et de l'autoroute A8, à 8 m de leurs bretelles et à 5 m de la voie Pierre Mathis, en plus des limites d'implantation graphiques (art. 2.1.3.1)",
    O_COURS_D_EAU,
    O_TVB,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes([["06088"], {
    dispositions: { "Espaces verts et abords": "espaces verts de pleine terre plantés d'un arbre de force 20/25 par tranche de 70 m², toute tranche entamée d'au moins 50 m² comptant, sauf impossibilité dûment démontrée (art. 2.4)" },
    obligations: ["Les espaces verts de pleine terre compteront un arbre de force 20/25 par tranche de 70 m², toute tranche entamée d'au moins 50 m² comptant (art. 2.4)"],
  }]),
};

// Sous-zone US, équipements de centrales solaires (tome 3, pages PDF 225 à 228).
const US = {
  sens: "zone d'équipements de centrales solaires (sous-zone US)",
  dispositions: {
    "Destinations interdites": "Dans les périmètres de risques naturels et du plan d'exposition au bruit, tout ce que l'article 1.2 n'admet pas ; l'article ne fixe pas d'autre interdiction (art. 1.1)",
    "Destinations admises sous conditions": `Constructions et installations destinées à l'industrie et aux équipements, nécessaires au fonctionnement et à l'aménagement de photovoltaïque au sol ; ${NAPPE_DU_VAR}, matériaux déversés contrôlés par un organisme spécialisé ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `5 m au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Non réglementée ; piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": `Dans la trame verte et bleue, qualité paysagère conservée ou améliorée et mouvements de terre réduits ; ${MUR_BAHUT_TVB} (art. 2.2)`,
    "Espaces verts et abords": `10 m² de pleine terre au moins pour tout arbre de moyen ou grand développement ; ${TVB_5_60} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Non réglementé (art. 2.5)",
    "Performance énergétique": "Non réglementée (art. 2.3)",
  },
  obligations: [
    "Les constructions et installations seront nécessaires au fonctionnement et à l'aménagement de photovoltaïque au sol (art. 1.2.4)",
    "La hauteur des constructions ne dépassera pas 5 m, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    O_COURS_D_EAU,
    "Tout arbre de moyen ou grand développement disposera de 10 m² de pleine terre au moins (art. 2.4)",
    O_TVB,
    O_PLUVIAL,
  ],
  communes: {},
};

export const ZONES = {
  UPj: UPJ, UPj1: UPJ1, UPj2: UPJ2, UPk: UPK, UPm2: UPM2, UPm3: UPM3, UPm4: UPM4, UPn: UPN, UPo1: UPO1,
  UPo2: UPO2, UPps: UPPS, UPv: UPV, US,
};
