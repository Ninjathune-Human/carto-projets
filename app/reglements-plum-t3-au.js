// Règlement écrit du PLUm, tome 3 : fiches des sous-zones 1AUa, 1AUb, 1AUc (secteurs 1AUc1 à 1AUc4), 1AUd,
// 1AUe et 1AUph (zones à urbaniser ouvertes), rédigées comme celles de app/reglements-plum.js (modèle et usage :
// app/reglements.js). La sous-zone 1AUc n'a pas de fiche : elle sert de base à ses quatre secteurs. La zone 2AU a
// sa fiche dans app/reglements-plum.js.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, MIXITE, TOITURES_TERRASSES,
  O_OAP, O_COMPOSTAGE, O_PLUVIAL,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06021": "Bonson", "06025": "Le Broc", "06033": "Carros", "06034": "Castagniers",
  "06046": "Colomars", "06060": "Falicon", "06064": "Gattières", "06065": "La Gaude", "06066": "Gilette",
  "06088": "Nice", "06109": "La Roquette-sur-Var", "06114": "Saint-André-de-la-Roche", "06117": "Saint-Blaise",
  "06122": "Saint-Jeannet", "06123": "Saint-Laurent-du-Var", "06147": "Tourrette-Levens", "06157": "Vence",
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

// Textes propres aux zones 1AU du tome 3.
const VOIES_VALLONS = "affouillements de plus de 3 m en bordure des voies repérées par une bande de couleur aux documents graphiques, sur 20 m à partir de la largeur actuelle ou future de la voie ; le long des vallons repérés au plan de zonage, toutes constructions et installations dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe du vallon naturel ou canalisé, même couvert";
const INTERDITS_FIN = "campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées soumises à autorisation ou à déclaration que l'article 1.2 n'admet pas";
const NAPPE = `${NAPPE_DU_VAR}, matériaux déversés contrôlés par un organisme spécialisé`;
const OPERATION = "constructions réalisées dans le cadre d'une opération d'aménagement d'ensemble respectant les orientations d'aménagement et de programmation (OAP) du PLUm";
const DESTINATIONS_OAP = "destinations et sous-destinations compatibles avec les OAP du PLUm";
const ARTISANAT = "artisanat compatible avec la vocation de la zone, notamment en termes de voisinage, d'environnement et de paysage, et répondant aux besoins des usagers et habitants, sous réserve de l'article R.111-2 du code de l'urbanisme";
const DEPOTS = "dépôts et déversements de matériaux à l'air libre induits par des mouvements de sol non interdits à l'article 1.1 et liés à une opération de construction ou d'aménagement autorisée dans la zone";
const DECHETS = "dépôts de matériaux liés au service d'intérêt collectif de traitement des déchets";
const OUVRAGES = "installations et ouvrages techniques nécessaires au fonctionnement des services publics ; affouillements et exhaussements liés à une opération autorisée";
const EMPRISE_OAP = "Compatible avec les orientations d'aménagement et de programmation (art. 2.1.1)";
const ENR_350 = "systèmes solaires thermiques ou photovoltaïques, dispositifs individuels d'énergie renouvelable ou de récupération d'eau admis en superstructure technique au-dessus de l'égout du toit, dans la limite de 3,50 m";
const PISCINES_LIMITES = "piscines à 3 m au moins des limites séparatives, comptés depuis le bassin";
const TVB_PAYSAGE = "dans la trame verte et bleue, qualité paysagère du site conservée voire améliorée, topographie et profil existants pris en compte pour réduire les mouvements de terre";
const ASPECT_PRIMAUTE_OAP = "règles de l'article 2.2 applicables seulement si elles ne contredisent pas les OAP des opérations ou les orientations des ZAC";
const MUR_BAHUT_TVB = "dans la zone 4 de la trame verte et bleue, mur-bahut de 0,50 m au plus sous les clôtures en grillage, palissade ou grille, avec ouvertures et aspérités, l'ensemble laissant passer la petite faune";
const ASPECT_CORPS = `${TVB_PAYSAGE} ; architecture contemporaine admise si compatible avec l'environnement bâti et la topographie, pastiche exceptionnel ; mouvements de sol réduits au strict minimum ; annexes et locaux techniques intégrés au bâti principal ou au paysage ; façades secondaires ou aveugles traitées comme les façades principales, descentes d'eaux pluviales dissimulées ou verticales en limite de façade ; ${TOITURES_TERRASSES}, sans réseau ni étanchéité apparents, accès par tabatière ; caissons de fermeture des baies invisibles de l'extérieur ; blanc pur interdit en grande surface, couleurs vives réservées aux éléments de petite surface, imitations de matériaux et matériaux à enduire laissés à nu interdits ; installations en superstructure de 3 m au plus au-delà de l'égout du toit, regroupées ; climatiseurs non visibles des voies publiques ; soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins, en pierre ou enduits, béton réservé aux projets contemporains, enrochements cyclopéens interdits hors projet paysager ; ${MUR_BAHUT_TVB} ; ailleurs, clôtures discrètes en haie vive d'essence locale, grillage doublé d'une haie ou mur-bahut surmonté d'une grille, murs-bahuts de 0,50 m au plus, blanc pur proscrit, clôtures de 2 m au plus mur-bahut compris, portails de 2,50 m au plus, coffrets et boîtes aux lettres encastrés, brise-vues interdits, clôtures remarquables refaites à l'identique ; clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, des équipements scolaires et de petite enfance jusqu'à 5 m, filets pare-ballons des plateaux sportifs jusqu'à 5 m, murs antibruit au-delà de 2,50 m avec un traitement de qualité ; bassins de piscine ni blancs ni bleu vif (art. 2.2 et cahier de prescriptions architecturales)`;
const ASPECT = `${ASPECT_CORPS.charAt(0).toUpperCase()}${ASPECT_CORPS.slice(1)}`;
const COMPOSTAGE = "dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles";
const EV_OAP = `Pourcentages d'espaces libres et de plantations compatibles avec les OAP ; ${COMPOSTAGE} (art. 2.4)`;
const STATIONNEMENT_DG = "Normes des dispositions générales (art. 2.5)";
const PERFORMANCE_DG = "Dispositions générales (art. 2.3)";

const O_OPERATION = "Les constructions seront réalisées dans le cadre d'une opération d'aménagement d'ensemble respectant les orientations d'aménagement et de programmation du PLUm (art. 1.2.4)";
const O_VOLUMES_OAP = "L'emprise au sol, la hauteur et l'implantation des constructions seront compatibles avec les orientations d'aménagement et de programmation (art. 2.1)";
const O_VALLONS = "Aucune construction ni installation ne sera admise dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés au plan de zonage (art. 1.1.3)";
const O_COMMERCES_300 = "Les commerces de détail ne dépasseront pas 300 m² de surface de plancher (art. 1.2.4)";
const O_ENR_350 = "Les dispositifs solaires, d'énergie renouvelable ou de récupération d'eau ne dépasseront pas l'égout du toit de plus de 3,50 m (art. 2.1.2)";
const O_PISCINES_3 = "Les piscines se tiendront à 3 m au moins de la limite des emprises publiques des voies et des limites séparatives, comptés depuis le bassin (art. 2.1.3.1 et 2.1.3.2)";
const O_CLOTURES = "La hauteur totale des clôtures, mur-bahut compris, ne dépassera pas 2 m, et celle des portails 2,50 m (art. 2.2.9)";

// Spécificités locales de stationnement (art. 2.5).
const GROUPE_60 = ["06065", "06060", "06066", "06109", "06025", "06114", "06117", "06147", "06006", "06021", "06034", "06122"];
const ST_GROUPE_60 = "véhicules légers : logements, 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerce et activités de service, 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_GROUPE_60 = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
const ST_VENCE = "logements : 1 place par logement de moins de 60 m² de surface de plancher, 2 places par logement de 60 m² ou plus, 2 places au plus par logement ; bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires (art. 2.5)";
const O_ST_VENCE = "Chaque logement de 60 m² de surface de plancher ou plus disposera de 2 places de stationnement, les autres d'une place (art. 2.5)";
const ST_CARROS = "logements : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_CARROS = "Chaque logement disposera de 2 places de stationnement au moins (art. 2.5)";
const ST_COLOMARS = "logements : 1 place par logement plus 1 place par tranche entamée de 50 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)";
const O_ST_COLOMARS = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 50 m² de surface de plancher (art. 2.5)";
const ST_GATTIERES = "bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher ; logements : 1 place par tranche entamée de 60 m², 2 places de 60 à 120 m², 3 places de 120 à 180 m², au-delà de 180 m² 1 place par logement plus 1 place par tranche entamée de 60 m², 1 place par logement au moins en tout état de cause (art. 2.5)";
const O_ST_GATTIERES = "Le nombre de places de stationnement ne sera jamais inférieur à une place par logement (art. 2.5)";
const ST_SLV = "logements : 2 places au moins par logement, plus 1 place visiteur par tranche de 5 lots ou 5 logements, hors logements locatifs sociaux ; vélos : local de 2 m² par logement à l'intérieur du périmètre vélo, de 1 m² à l'extérieur (art. 2.5)";
const O_ST_SLV = "Chaque logement disposera de 2 places de stationnement au moins, plus une place visiteur par tranche de 5 lots ou 5 logements hors logements locatifs sociaux (art. 2.5)";
const ST_NICE_VELOS = "vélos : 1 place par habitation destinée à l'hébergement, 2 places par habitation destinée au logement (art. 2.5)";
const O_ST_NICE_VELOS = "Le projet comptera 2 places de stationnement vélo par logement et 1 par hébergement (art. 2.5)";

/**
 * Ajouts de stationnement des communes citées à l'article 2.5 : `groupe` est la liste des communes à 1 place par
 * logement plus 1 par tranche de 60 m² ; Gattières a sa propre règle quand elle n'est pas dans ce groupe.
 */
const stationnementCommun = (groupe) => [
  [["06157"], { dispositions: { "Stationnement": ST_VENCE }, obligations: [O_ST_VENCE] }],
  [groupe, { dispositions: { "Stationnement": ST_GROUPE_60 }, obligations: [O_ST_GROUPE_60] }],
  ...(groupe.includes("06064") ? [] : [[["06064"], { dispositions: { "Stationnement": ST_GATTIERES }, obligations: [O_ST_GATTIERES] }]]),
  [["06033"], { dispositions: { "Stationnement": ST_CARROS }, obligations: [O_ST_CARROS] }],
  [["06046"], { dispositions: { "Stationnement": ST_COLOMARS }, obligations: [O_ST_COLOMARS] }],
  [["06123"], { dispositions: { "Stationnement": ST_SLV }, obligations: [O_ST_SLV] }],
];
const NICE_VELOS = [["06088"], { dispositions: { "Stationnement": ST_NICE_VELOS }, obligations: [O_ST_NICE_VELOS] }];

const NICE_T1_T2 = "toute opération immobilière de plus de 4 logements : 40 % au plus du nombre de logements en T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const O_NICE_T1_T2 = "Une opération de plus de 4 logements comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const NICE_MIXITE = [["06088"], { dispositions: { "Mixité sociale et fonctionnelle": NICE_T1_T2 }, obligations: [O_NICE_T1_T2] }];

// Sous-zone 1AUa, zones à urbaniser ouvertes (tome 3, pages PDF 561 à 569).
const Z1AUA = {
  sens: "zones à urbaniser ouvertes (sous-zone 1AUa)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, dépôts et déversements de matériaux à l'air libre et dépôts de ferraille, d'épaves et de matériaux de démolition non autorisés sous condition, ${INTERDITS_FIN} ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `${OPERATION.charAt(0).toUpperCase()}${OPERATION.slice(1)} ; ${DESTINATIONS_OAP} ; commerces de détail de 300 m² de surface de plancher au plus ; ${ARTISANAT} ; ${DEPOTS} ; ${DECHETS} ; ${OUVRAGES} ; ${NAPPE} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": EMPRISE_OAP,
    "Hauteur": `Hauteur à l'égout compatible avec les OAP ; ${ENR_350} (art. 2.1.2)`,
    "Implantation par rapport aux voies": "Compatible avec les OAP ; piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": `Compatible avec les OAP ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": `${ASPECT_PRIMAUTE_OAP.charAt(0).toUpperCase()}${ASPECT_PRIMAUTE_OAP.slice(1)} ; ${ASPECT_CORPS}`,
    "Espaces verts et abords": EV_OAP,
    "Stationnement": STATIONNEMENT_DG,
    "Performance énergétique": PERFORMANCE_DG,
  },
  obligations: [
    O_OPERATION,
    O_VALLONS,
    O_COMMERCES_300,
    O_VOLUMES_OAP,
    O_ENR_350,
    O_PISCINES_3,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06088"], {
      dispositions: {
        "Destinations admises sous conditions": "également admis : locaux et bureaux accueillant du public des administrations publiques et assimilées, de 300 m² de surface de plancher au plus par unité foncière ; installations classées intégrées à l'environnement urbain du secteur et compatibles avec les OAP ; serres (art. 1.2.4)",
      },
      obligations: ["Les locaux et bureaux accueillant du public des administrations publiques ne dépasseront pas 300 m² de surface de plancher par unité foncière (art. 1.2.4)"],
    }],
    NICE_MIXITE,
    [["06006"], {
      dispositions: {
        "Hauteur": "sur le périmètre de l'OAP Secteur Sud, 7 m à l'égout et 9 m au faîtage au plus (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": "constructions à 3 m au moins des limites séparatives (art. 2.1.3.2)",
      },
      obligations: [
        "Sur le périmètre de l'OAP Secteur Sud, la hauteur des constructions ne dépassera pas 7 m à l'égout et 9 m au faîtage (art. 2.1.2)",
        "Les constructions s'implanteront à 3 m au moins des limites séparatives (art. 2.1.3.2)",
      ],
    }],
    [["06066"], {
      dispositions: {
        "Implantation par rapport aux voies": "constructions à 5 m au moins de la limite des voies et emprises publiques (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "constructions à 5 m au moins des limites séparatives (art. 2.1.3.2)",
        "Espaces verts et abords": "70 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
      },
      obligations: [
        "Les constructions s'implanteront à 5 m au moins de la limite des voies et emprises publiques et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)",
        "70 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
      ],
    }],
    ...stationnementCommun(GROUPE_60),
    NICE_VELOS,
  ),
};

// Sous-zone 1AUb, zones à urbaniser ouvertes (tome 3, pages PDF 570 à 578).
const Z1AUB = {
  sens: "zones à urbaniser ouvertes (sous-zone 1AUb)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts que l'article 1.2 n'admet pas, industries (sauf à Nice), dépôts de véhicules, garages collectifs, dépôts et déversements de matériaux à l'air libre et dépôts de ferraille, de véhicules, d'épaves et de matériaux de démolition non autorisés sous condition, ${INTERDITS_FIN} ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Aménagement de la zone compatible avec les OAP du PLUm ; ${DESTINATIONS_OAP} ; logements de fonction nécessaires au gardiennage et au fonctionnement des activités, un seul par établissement, 20 % au plus de la surface de plancher totale autorisée et 100 m² au plus ; activités économiques et pédagogiques liées aux métiers du bois et de l'agroforesterie ; entrepôts nécessaires aux métiers du bois et de l'agroforesterie ; ${ARTISANAT} ; ${DEPOTS} ; ${OUVRAGES} ; ${NAPPE} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": EMPRISE_OAP,
    "Hauteur": "Hauteur à l'égout compatible avec les OAP, 10 m au plus (art. 2.1.2)",
    "Implantation par rapport aux voies": "Compatible avec les OAP ; piscines à 2 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": `Compatible avec les OAP ; distance horizontale de tout point du bâtiment au point le plus proche des limites au moins égale à la moitié de la différence d'altitude entre ces points, 5 m au moins ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `Pourcentages d'espaces libres et de plantations compatibles avec les OAP ; 30 % au moins du terrain en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue, où 60 % de ces espaces verts sont en pleine terre, de préférence en continuité des espaces verts et éléments paysagers existants ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT_DG,
    "Performance énergétique": PERFORMANCE_DG,
  },
  obligations: [
    O_OAP,
    O_VALLONS,
    "Un établissement ne comptera qu'un logement de fonction, nécessaire au gardiennage et au fonctionnement des activités, de 100 m² de surface de plancher au plus et 20 % au plus de la surface de plancher totale autorisée (art. 1.2.4)",
    O_VOLUMES_OAP,
    "La hauteur des constructions ne dépassera pas 10 m à l'égout (art. 2.1.2)",
    "Tout point d'un bâtiment se tiendra des limites séparatives à une distance au moins égale à la moitié de la différence d'altitude, sans être inférieure à 5 m (art. 2.1.3.2)",
    "Les piscines se tiendront à 2 m au moins de la limite des emprises publiques des voies et à 3 m au moins des limites séparatives, comptés depuis le bassin (art. 2.1.3.1 et 2.1.3.2)",
    O_CLOTURES,
    "30 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06088"], {
      dispositions: { "Destinations interdites": "industries non interdites (art. 1.1.3)" },
    }],
    [["06025"], {
      dispositions: {
        "Emprise au sol": "dans le périmètre de l'OAP Le Castellas, 15 % au plus (art. 2.1.1)",
        "Hauteur": "dans le périmètre SR1 du plan de zonage, jusqu'à 20 m ponctuellement sur 25 % des emprises des constructions au plus, hauteur non réglementée pour les locaux techniques et industriels des administrations publiques et assimilées ; dans le périmètre de l'OAP Le Castellas, 7 m à l'égout au plus (art. 2.1.2)",
        "Espaces verts et abords": "dans le périmètre de l'OAP Le Castellas, 60 % au moins du terrain en espaces verts, dont 35 % en pleine terre (art. 2.4)",
      },
      obligations: [
        "Dans le périmètre de l'OAP Le Castellas, l'emprise au sol ne dépassera pas 15 % et la hauteur 7 m à l'égout (art. 2.1.1 et 2.1.2)",
        "Dans le périmètre SR1, la hauteur n'atteindra 20 m au plus que ponctuellement, sur 25 % des emprises des constructions au plus (art. 2.1.2)",
        "Dans le périmètre de l'OAP Le Castellas, 60 % au moins du terrain sera aménagé en espaces verts, dont 35 % en pleine terre (art. 2.4)",
      ],
    }],
    ...stationnementCommun(["06065", "06060", "06064", "06066", "06109", "06114", "06117", "06147", "06006", "06021", "06034", "06122"]),
  ),
};

// Sous-zone 1AUc, zones à urbaniser ouvertes (tome 3, pages PDF 579 à 586) : base des secteurs 1AUc1 à 1AUc4.
const INTERDITS_1AUC = "Constructions destinées à l'exploitation agricole et forestière, dépôts et déversements de matériaux à l'air libre hors mouvements de sol, dépôts de ferraille, d'épaves et de matériaux de démolition, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs résidentiels de loisirs, stockage de véhicules hors d'usage (casses autos) et installations de dépollution, démontage, découpage ou broyage, dont les installations classées de la rubrique 2712, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées soumises à autorisation ou à déclaration que l'article 1.2 n'admet pas";
const interdits1AUc = (secteur) => `${INTERDITS_1AUC} ; ${secteur} ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`;
const hauteur1AUc = (egout, faitage) => `${egout} à l'égout et ${faitage} au faîtage au plus ; ${ENR_350}, dans les conditions de l'article 2.2 ; équipements d'intérêt collectif et services publics, superstructures techniques (édicules d'ascenseur, caissons, gaines), antennes et coupoles, antennes de téléphonie mobile et leurs armoires techniques non soumis aux règles de hauteur (art. 2.1.2)`;
const oHauteur1AUc = (egout, faitage) => `La hauteur des constructions ne dépassera pas ${egout} à l'égout et ${faitage} au faîtage, hors équipements d'intérêt collectif et superstructures techniques (art. 2.1.2)`;
const ST_1AUC_DEBUT = "Deux-roues : selon les besoins pour les équipements publics, sinon 1 aire pour 70 m² de surface de plancher, dont 50 % pour les deux-roues non motorisés, sans exigence pour les commerces dispensés de places de véhicules légers ; véhicules légers : habitation (résidences de tourisme et résidences-service comprises), logement social 1 aire par 120 m² de surface de plancher, aucune si un parc ouvert au public se trouve à moins de 300 m, autres logements 1 aire par 60 m² ; bureaux, 1 aire par 80 m²";
const ST_1AUC_FIN = "hôtels et autres hébergements touristiques, 1 aire par 80 m² jusqu'à 100 chambres, au-delà 1 aire par 120 m² et une aire de dépose-minute pour deux voitures ou un car au moins ; artisanat, industrie et entrepôt, 1 aire par 150 m² ; agricole ou forestier, non réglementé ; équipements d'intérêt collectif et services publics, nombre et localisation selon les besoins du projet (art. 2.5)";
const ST_COMMERCE_PALIERS = "commerce : jusqu'à 300 m² de surface de plancher, 1 aire par 60 m² et une aire de livraison de 3,50 m x 5 m par 300 m² ; de 300 à 1 000 m², 1 aire par 50 m², livraison de 3,50 m x 5 m par 300 m² et 1 aire poids lourd par 1 200 m² ; au-delà de 1 000 m², 1 aire par 20 m², livraison de 3,50 m x 5 m par 300 m², 1 aire poids lourd pour les 1 200 premiers m² puis 1 par tranche de 3 000 m²";
const ST_COMMERCE_50 = "commerce : 1 aire par 50 m² de surface de plancher";
const stationnement1AUc = (commerce) => `${ST_1AUC_DEBUT} ; ${commerce} ; ${ST_1AUC_FIN}`;
const O_SANS_HABITATION = "Aucune construction destinée à l'habitation ni à l'hébergement touristique autre qu'hôtelier ne sera admise (art. 1.1.3)";
const O_COMMERCE_PALIERS = "Un commerce comptera une aire de livraison de 3,50 m x 5 m par 300 m² de surface de plancher et, au-delà de 300 m², une aire poids lourd par 1 200 m², ramenée au-delà de 1 000 m² à une aire pour les 1 200 premiers m² puis une par tranche de 3 000 m² (art. 2.5)";
const O_ST_LOGEMENTS_1AUC = "Les logements autres que sociaux compteront une aire de stationnement par 60 m² de surface de plancher (art. 2.5)";
// Obligations de la sous-zone sans celle des logements, pour les secteurs où l'habitation est interdite (art. 1.1.3).
const sansLogements1AUc = (obligations) => obligations.filter((o) => o !== O_ST_LOGEMENTS_1AUC);

const Z1AUC = {
  sens: "zones à urbaniser ouvertes (sous-zone 1AUc)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_1AUC} ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `${OPERATION.charAt(0).toUpperCase()}${OPERATION.slice(1)} ; ${DESTINATIONS_OAP} ; affouillements et exhaussements liés à une opération autorisée ou nécessaires aux services publics ou d'intérêt collectif ; ${NAPPE} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": EMPRISE_OAP,
    "Hauteur": "Hauteur fixée par secteur (art. 2.1.2)",
    "Implantation par rapport aux voies": "Compatible avec les OAP et conforme aux mentions du plan de zonage ; dans les zones de retrait, réseaux d'aspiration et ouvrages de collecte pneumatique des déchets, dispositifs enterrés de collecte des déchets ménagers et leur levage admis (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Compatible avec les OAP (art. 2.1.3.2)",
    "Aspect extérieur": `${TVB_PAYSAGE.charAt(0).toUpperCase()}${TVB_PAYSAGE.slice(1)} ; architecture contemporaine admise si compatible avec l'environnement bâti et la topographie, pastiche exceptionnel ; mouvements de sol réduits au strict minimum ; dispositifs solaires, d'énergie renouvelable ou de récupération d'eau, équipements publics, superstructures techniques et antennes en cohérence avec le bâtiment et son environnement ; ${MUR_BAHUT_TVB} ; ailleurs, clôtures perméables à la petite faune, murs de clôture avec ouvertures et aspérités, de préférence en pierre sèche, murs bétonnés lisses de 50 cm au plus (art. 2.2)`,
    "Espaces verts et abords": `Proportion d'espaces libres et de plantations compatible avec les OAP ; espaces hors bâtiment aménagés en espaces paysagers, 1 arbre de haute tige par tranche de 50 m² d'espace vert ; haies et plantations d'essences locales et variées non envahissantes, 3 essences au moins par haie ; espaces verts de pleine terre conformes au plan de prévention du risque inondation ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": stationnement1AUc(`${ST_COMMERCE_PALIERS} dans les secteurs 1AUc1, 1AUc3 et 1AUc4 ; ${ST_COMMERCE_50} dans le secteur 1AUc2`),
    "Performance énergétique": "Non réglementée (art. 2.3)",
    "Équipements d'intérêt collectif et services publics": "Non soumis aux règles de hauteur (art. 2.1.2) ; stationnement deux-roues et véhicules légers selon les besoins du projet (art. 2.5)",
  },
  obligations: [
    O_OPERATION,
    O_VALLONS,
    "L'emprise au sol, l'implantation et les espaces libres des constructions seront compatibles avec les orientations d'aménagement et de programmation (art. 2.1.1, 2.1.3 et 2.4)",
    O_ENR_350,
    "Les espaces verts compteront un arbre de haute tige par tranche de 50 m² (art. 2.4)",
    "Chaque haie comptera au moins 3 essences locales différentes, non envahissantes (art. 2.4)",
    "Toute construction autre qu'un équipement public comptera une aire de stationnement deux-roues pour 70 m² de surface de plancher, dont la moitié pour les deux-roues non motorisés (art. 2.5)",
    O_ST_LOGEMENTS_1AUC,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(NICE_MIXITE, NICE_VELOS),
};

// Secteur 1AUc1, zones à urbaniser ouvertes (tome 3, pages PDF 579 à 586).
const Z1AUC1 = {
  ...Z1AUC,
  sens: "zones à urbaniser ouvertes (secteur 1AUc1)",
  dispositions: {
    ...Z1AUC.dispositions,
    "Destinations interdites": interdits1AUc("dans le secteur 1AUc1 : habitation, autres hébergements touristiques, bureaux, entrepôts, industrie et artisanat"),
    "Hauteur": hauteur1AUc("7 m", "10,50 m"),
    "Stationnement": stationnement1AUc(ST_COMMERCE_PALIERS),
  },
  obligations: [
    ...sansLogements1AUc(Z1AUC.obligations),
    "Aucune construction destinée à l'habitation, aux autres hébergements touristiques, aux bureaux, aux entrepôts, à l'industrie ni à l'artisanat ne sera admise (art. 1.1.3)",
    oHauteur1AUc("7 m", "10,50 m"),
    O_COMMERCE_PALIERS,
  ],
};

// Secteur 1AUc2, zones à urbaniser ouvertes (tome 3, pages PDF 579 à 586).
const Z1AUC2 = {
  ...Z1AUC,
  sens: "zones à urbaniser ouvertes (secteur 1AUc2)",
  dispositions: {
    ...Z1AUC.dispositions,
    "Destinations interdites": interdits1AUc("dans le secteur 1AUc2 : habitation, autres hébergements touristiques et commerce de gros"),
    "Hauteur": hauteur1AUc("15 m", "15,50 m"),
    "Stationnement": stationnement1AUc(ST_COMMERCE_50),
  },
  obligations: [
    ...sansLogements1AUc(Z1AUC.obligations),
    O_SANS_HABITATION,
    oHauteur1AUc("15 m", "15,50 m"),
    "Les commerces compteront une aire de stationnement par 50 m² de surface de plancher (art. 2.5)",
  ],
};

// Secteur 1AUc3, zones à urbaniser ouvertes (tome 3, pages PDF 579 à 586).
const Z1AUC3 = {
  ...Z1AUC,
  sens: "zones à urbaniser ouvertes (secteur 1AUc3)",
  dispositions: {
    ...Z1AUC.dispositions,
    "Destinations interdites": interdits1AUc("dans le secteur 1AUc3 : commerces de détail de plus de 300 m² de surface de plancher, entrepôts et industrie"),
    "Hauteur": hauteur1AUc("12 m", "15,50 m"),
    "Stationnement": stationnement1AUc(ST_COMMERCE_PALIERS),
  },
  obligations: [
    ...Z1AUC.obligations,
    "Les commerces de détail ne dépasseront pas 300 m² de surface de plancher, et aucun entrepôt ni industrie ne sera admis (art. 1.1.3)",
    oHauteur1AUc("12 m", "15,50 m"),
    O_COMMERCE_PALIERS,
  ],
};

// Secteur 1AUc4, zones à urbaniser ouvertes (tome 3, pages PDF 579 à 586).
const Z1AUC4 = {
  ...Z1AUC,
  sens: "zones à urbaniser ouvertes (secteur 1AUc4)",
  dispositions: {
    ...Z1AUC.dispositions,
    "Destinations interdites": interdits1AUc("dans le secteur 1AUc4 : habitation, autres hébergements touristiques, commerce de gros et commerce de détail"),
    "Hauteur": hauteur1AUc("21,50 m", "25 m"),
    "Stationnement": stationnement1AUc(ST_COMMERCE_PALIERS),
  },
  obligations: [
    ...sansLogements1AUc(Z1AUC.obligations),
    O_SANS_HABITATION,
    "Aucune construction destinée au commerce de gros ni au commerce de détail ne sera admise (art. 1.1.3)",
    oHauteur1AUc("21,50 m", "25 m"),
  ],
};

// Sous-zone 1AUd, zones à urbaniser ouvertes (tome 3, pages PDF 587 à 595).
const Z1AUD = {
  sens: "zones à urbaniser ouvertes (sous-zone 1AUd)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, dépôts et déversements de matériaux à l'air libre et dépôts de ferraille, d'épaves et de matériaux de démolition non autorisés sous condition, ${INTERDITS_FIN} ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `${OPERATION.charAt(0).toUpperCase()}${OPERATION.slice(1)} ; ${DESTINATIONS_OAP} ; commerces de détail de 300 m² de surface de plancher au plus ; ${ARTISANAT} ; ${DEPOTS} ; ${DECHETS} ; ${OUVRAGES} ; ${NAPPE} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": EMPRISE_OAP,
    "Hauteur": "Hauteur à l'égout compatible avec les OAP (art. 2.1.2)",
    "Implantation par rapport aux voies": "Compatible avec les OAP ; piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": `À 6 m au moins des limites séparatives ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": EV_OAP,
    "Stationnement": STATIONNEMENT_DG,
    "Performance énergétique": PERFORMANCE_DG,
  },
  obligations: [
    O_OPERATION,
    O_VALLONS,
    O_COMMERCES_300,
    "L'emprise au sol, la hauteur et l'implantation sur voie des constructions seront compatibles avec les orientations d'aménagement et de programmation (art. 2.1)",
    "Les constructions s'implanteront à 6 m au moins des limites séparatives (art. 2.1.3.2)",
    O_PISCINES_3,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    NICE_MIXITE,
    ...stationnementCommun([...GROUPE_60, "06064"]),
    NICE_VELOS,
  ),
};

// Sous-zone 1AUe, zones à urbaniser ouvertes (tome 3, pages PDF 596 à 601).
const Z1AUE = {
  sens: "zones à urbaniser ouvertes (sous-zone 1AUe)",
  dispositions: {
    "Destinations interdites": `Toutes occupations et utilisations du sol que l'article 1.2 ne mentionne pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Sous réserve de la réalisation des constructions techniques nécessaires au fonctionnement des services publics, constructions techniques conçues spécialement pour le fonctionnement de réseaux ou de services urbains et constructions industrielles concourant à la production d'énergie ; constructions des activités administratives et de logistique liées aux organisations professionnelles agricoles, notamment les bureaux ; constructions et installations liées et nécessaires au fonctionnement du Marché d'intérêt national (notamment commerces de détail, restauration, services bancaires, stations-service) ; constructions et installations liées aux activités agro-alimentaires ; commerces de gros et activités de logistique ; habitation directement liée et nécessaire au fonctionnement, à la gestion ou à la surveillance des occupations autorisées dans la zone ; installations classées nécessaires au fonctionnement de la plate-forme agro-alimentaire ; aires et constructions de stationnement nécessaires aux activités de la zone ; affouillements et exhaussements liés et nécessaires aux constructions, à leur desserte et aux infrastructures autorisées ; locaux techniques et industriels des administrations publiques et assimilés ; ${DESTINATIONS_OAP} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": EMPRISE_OAP,
    "Hauteur": "Hauteur relative de 12 m à l'égout du toit, ou à l'étanchéité pour une toiture-terrasse (art. 2.1.2)",
    "Implantation par rapport aux voies": "À une distance de l'alignement existant ou projeté de 45 m au moins de la RM6202bis et de sa bretelle d'accès, et de 50 m au moins de la RM2209 ; implantation en limite du canal OH18 et du canal des Iscles admise sous réserve des prescriptions du PPRI Basse vallée du Var, notamment de la cote de référence ; implantation compatible avec les OAP (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Implantation en limite séparative admise, compatible avec les OAP (art. 2.1.3.2)",
    "Aspect extérieur": `Aspect compatible avec le caractère ou l'intérêt des lieux avoisinants, des sites et des paysages ; mouvements de sol réduits au strict minimum ; ${TVB_PAYSAGE} ; ${MUR_BAHUT_TVB} (art. 2.2)`,
    "Espaces verts et abords": `Pourcentages d'espaces libres et de plantations compatibles avec les OAP ; ${COMPOSTAGE} ; espaces à planter du plan de zonage libres de tout bâtiment (voiries d'accès interne, stationnement, cheminements piétons et bassins de rétention admis), constitués le long des RM 6202 bis et RM 2209 d'arbres de haute futaie et d'arbustes formant un masque végétal ; espaces verts à composer (percées visuelles entre la RM 6202 bis et la RM 2209) : 6 % au moins de l'unité foncière en pleine terre, cheminements piétons et bassins d'ornement paysagers admis ; autres espaces libres hors bâtiments, stationnement et voirie aménagés en espaces verts, 1 arbre de 2 m par 100 m², 80 % en pleine terre ; aires de stationnement à l'air libre plantées d'un arbre de 2 m au moins pour 4 places (art. 2.4)`,
    "Stationnement": STATIONNEMENT_DG,
    "Performance énergétique": PERFORMANCE_DG,
  },
  obligations: [
    O_OAP,
    "Une habitation ne sera admise que directement liée et nécessaire au fonctionnement, à la gestion ou à la surveillance des occupations autorisées dans la zone (art. 1.2.3)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout du toit, ou à l'étanchéité d'une toiture-terrasse (art. 2.1.2)",
    "Les constructions se tiendront à 45 m au moins de l'alignement de la RM6202bis et de sa bretelle d'accès, et à 50 m au moins de celui de la RM2209 (art. 2.1.3.1)",
    "Les espaces à planter du plan de zonage resteront libres de tout bâtiment, et formeront un masque végétal d'arbres de haute futaie et d'arbustes le long des RM 6202 bis et RM 2209 (art. 2.4.1)",
    "6 % au moins de l'unité foncière sera maintenu en pleine terre (art. 2.4.2)",
    "Les autres espaces libres seront plantés d'un arbre de 2 m par 100 m² et constitués à 80 % de pleine terre (art. 2.4.3)",
    "Les aires de stationnement à l'air libre seront plantées d'un arbre de 2 m au moins pour 4 places (art. 2.4.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(...stationnementCommun([...GROUPE_60, "06064"])),
};

// Sous-zone 1AUph, zones à urbaniser ouvertes (tome 3, pages PDF 602 à 607).
const Z1AUPH = {
  sens: "zones à urbaniser ouvertes (sous-zone 1AUph)",
  dispositions: {
    "Destinations interdites": `Tout ce que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `${OPERATION.charAt(0).toUpperCase()}${OPERATION.slice(1)} ; équipements d'intérêt collectif et services publics de la sous-destination locaux techniques et industriels des administrations publiques et assimilées ; ${NAPPE} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": EMPRISE_OAP,
    "Hauteur": "Hauteur à l'égout compatible avec les OAP, 5 m au plus en tout état de cause (art. 2.1.2)",
    "Implantation par rapport aux voies": "Compatible avec les OAP ; si une marge de recul est portée au document graphique, le recul se compte depuis la limite de cette marge (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Compatible avec les OAP (art. 2.1.3.2)",
    "Aspect extérieur": `${ASPECT_PRIMAUTE_OAP.charAt(0).toUpperCase()}${ASPECT_PRIMAUTE_OAP.slice(1)} ; ${TVB_PAYSAGE} ; architecture contemporaine admise si compatible avec l'environnement bâti et la topographie ; mouvements de sol réduits au strict minimum ; annexes et locaux techniques intégrés au bâti principal ou au paysage, locaux techniques regroupés, intégrés aux terrassements existants, semi-enterrés et maçonnés sur place avec les matériaux du site ; câbles des réseaux enterrés jusqu'aux postes ; matériaux excavés réutilisés sur place ; citernes d'eau partiellement enterrées et recouvertes de 30 cm de terre ; façades secondaires ou aveugles traitées comme les façades principales ; toitures, menuiseries et murs de soutènement non réglementés ; blanc pur interdit en grande surface, couleurs vives réservées aux éléments de petite surface, imitations de matériaux interdites, pierres du site à privilégier pour parer les locaux techniques ; installations en superstructure de 3 m au plus au-delà de l'égout du toit, regroupées ; clôtures au choix du maître d'ouvrage, à grandes mailles de 150 mm x 150 mm au moins pour la petite faune, enterrées, fixées et recouvertes de grosses pierres, de 2 m de hauteur au moins ; murs-bahuts soignés, blanc pur proscrit ; portails de 2,50 m au plus ; coffrets et boîtes aux lettres encastrés (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Espaces boisés classés des documents graphiques soumis aux articles L.113-1 et L.113-2 du code de l'urbanisme, défrichement irrecevable, coupes et abattages soumis à autorisation ; pourcentages d'espaces libres et de plantations compatibles avec les OAP (art. 2.4)",
    "Stationnement": "Non réglementé (art. 2.5)",
    "Performance énergétique": PERFORMANCE_DG,
  },
  obligations: [
    O_OPERATION,
    O_VOLUMES_OAP,
    "La hauteur des constructions ne dépassera pas 5 m à l'égout (art. 2.1.2)",
    "Les locaux techniques seront regroupés, semi-enterrés et maçonnés sur place avec les matériaux du site (art. 2.2.2)",
    "Les citernes d'eau seront partiellement enterrées et recouvertes de 30 cm de terre (art. 2.2.2)",
    "Les clôtures auront des mailles de 150 mm x 150 mm au moins, seront enterrées, fixées et recouvertes de grosses pierres, et mesureront 2 m de hauteur au moins (art. 2.2.9)",
    "Aucun défrichement ne sera demandé dans les espaces boisés classés, où les coupes et abattages d'arbres seront soumis à autorisation (art. 2.4)",
    O_PLUVIAL,
  ],
  communes: {},
};

export const ZONES = {
  "1AUa": Z1AUA, "1AUb": Z1AUB, "1AUc1": Z1AUC1, "1AUc2": Z1AUC2, "1AUc3": Z1AUC3, "1AUc4": Z1AUC4,
  "1AUd": Z1AUD, "1AUe": Z1AUE, "1AUph": Z1AUPH,
};
