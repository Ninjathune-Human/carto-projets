// Règlement écrit du PLUm, tome 2 : fiches des sous-zones UEk (secteur UEk1), UEl, UEm (secteur UEm1) et UEr
// (zone d'équipements d'intérêt collectif et de services publics), rédigées comme celles de
// app/reglements-plum.js (modèle et usage : app/reglements.js). UEn, UEp et UEq ont leur fiche dans
// app/reglements-plum.js ; UEv, absente du plan de zonage, n'a pas de fiche.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, COURS_D_EAU, TOITURES_TERRASSES, CLOTURES, SOUTENEMENTS_TRANSPORT,
  O_OAP, O_COMPOSTAGE, O_PLUVIAL, O_COURS_D_EAU,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06021": "Bonson", "06025": "Le Broc", "06027": "Cagnes-sur-Mer", "06033": "Carros",
  "06034": "Castagniers", "06046": "Colomars", "06060": "Falicon", "06064": "Gattières", "06065": "La Gaude",
  "06066": "Gilette", "06088": "Nice", "06109": "La Roquette-sur-Var", "06114": "Saint-André-de-la-Roche",
  "06117": "Saint-Blaise", "06122": "Saint-Jeannet", "06123": "Saint-Laurent-du-Var", "06147": "Tourrette-Levens",
  "06157": "Vence",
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
const VOIES_VALLONS = "affouillements de plus de 3 m en bordure des voies repérées par une bande de couleur aux documents graphiques, sur 20 m à partir de la largeur actuelle ou future de la voie ; le long des vallons repérés au plan de zonage, toutes constructions et installations dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe du vallon naturel ou canalisé, même couvert";
const INTERDITS = `Tous les usages, affectations des sols, activités, destinations et sous-destinations que l'article 1.2 n'admet pas ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`;
const ADMIS_FIN = `installations classées sans nuisances pour le voisinage et intégrées à l'environnement urbain du secteur ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux à l'air libre induits par des mouvements de sol non interdits et liés à une opération autorisée dans la zone ; dépôts de matériaux liés au service d'intérêt collectif de traitement des déchets ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`;
const PISCINES_VOIES = "piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin";
const AXES_A8_RM202 = "constructions destinées au bureau ou à l'habitat à 50 m au moins de l'axe de l'autoroute A8 et à 35 m au moins de l'axe de la RM202 et de l'axe des bretelles de l'autoroute";
const ASPECT_DEBUT = `${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-delà de l'égout du toit, regroupées ; climatiseurs non visibles des voies publiques ; relais téléphoniques, paraboles non visibles des voies publiques et antennes des équipements publics admis s'ils sont bien intégrés ; soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins`;
const ASPECT_FIN = "clôtures de 2,50 m au plus, hors portails et équipements publics, brise-vues interdits, clôtures remarquables refaites à l'identique, murs antibruit au-delà de 2,50 m admis avec un traitement de qualité ; blanc pur interdit en grande surface ; bassins de piscine ni blancs ni bleu vif";
const MUR_BAHUT_TVB = "dans la zone 4 de la trame verte et bleue, mur-bahut de 0,50 m au plus avec ouvertures pour la petite faune";
const COMPOSTAGE = "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles ; pas de part d'espaces verts fixée (art. 2.4)";
const STATIONNEMENT = "Normes des dispositions générales (art. 2.5)";

// Spécificités locales de Nice, communes aux chapitres UEk, UEl et UEm (art. 2.1.2 et 2.1.3).
const NICE_HAUTEUR_TECHNIQUE = "pas de hauteur maximale pour les hélistations conformes aux règles de l'aviation civile relatives aux équipements sanitaires ou de sécurité civile ; locaux techniques et industriels des administrations publiques et leurs ouvrages techniques, antennes, coupoles et antennes de téléphonie mobile avec leurs armoires techniques, signalisation, mâts, accroches et câbles, superstructures techniques du plan lumière du port Lympia, édicules techniques, escaliers de secours et émergences techniques portuaires dont la projection au sol ne dépasse pas 10 % de l'emprise au sol des bâtiments, œuvres architecturales non habitables, équipements publics d'infrastructure, stades (tribunes et leur couverture) non soumis aux règles de hauteur ; dispositifs solaires, d'énergie renouvelable ou de récupération d'eau admis jusqu'à 3,50 m au-dessus de l'égout du toit, dans les conditions de l'article 2.2, édicules techniques et d'accès jusqu'à 2,5 m ; travaux conservatoires, de sécurité, de protection et de mise en valeur admis sur la partie existante qui dépasse la hauteur ; ces dispositions ne s'appliquent pas là où le plan de zonage précise une hauteur";
const NICE_DEPASSEMENT_2M = "dépassement de 2 m au plus des hauteurs autorisées pour des motifs d'architecture et d'harmonie avec les constructions existantes en bordure de voie";
const NICE_RECULS_VOIES = "dans les reculs induits : balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture de 1 m, auvents et corniches de 0,5 m, porches d'entrée, auvents légers et ouverts, devantures commerciales, aires de stationnement au sol des équipements sanitaires ou de sécurité civile, accès et dalles de couverture réduits au strict minimum, murs de soutènement de moins de 2 m (hauteur non limitée en reconstitution du terrain existant), locaux techniques et industriels des administrations publiques, équipements publics de superstructure de stationnement, escaliers de secours et ascenseurs ajoutés à un bâtiment existant, bâtiments raccordés aux murs pignons existants, aires de conteneurs d'ordures ménagères au niveau de la voie et végétalisées, réseaux de collecte pneumatique des déchets, isolation thermique extérieure de 30 cm au plus, aires de dépose minute des équipements d'intérêt collectif sans remettre en cause la dominante d'espaces verts, dispositifs enterrés de collecte des déchets et leur levage, ouvrages de séparation (pare-ballons, grillages) des services publics";
const NICE_STATIONNEMENT_RECULS = "aires de stationnement nécessaires aux équipements d'intérêt collectif et services publics";
const NICE_SURPLOMBS = "en surplomb des voies et emprises publiques : balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture de 1 m, marquises de 3,50 m, corniches de 0,5 m, travaux de mise en valeur des bâtiments protégés (art. L.151-19), équipements publics d'infrastructure ; les équipements publics peuvent surplomber ou enjamber les voies, emprises publiques et marges de recul, occuper leur tréfonds ou être réalisés sous les viaducs, leurs points d'appui pouvant être réalisés dans les voies sous réserve de sécurité et de circulation";
const NICE_RECULS_LIMITES = "dans les reculs induits : accès réduits au strict minimum, murs de soutènement, débords de toiture de 1 m, balcons et oriels de 1,20 m de saillie au plus, escaliers de secours et ascenseurs ajoutés à un bâtiment existant, équipements publics d'infrastructure, travaux de mise en valeur des bâtiments protégés (art. L.151-19), aires de conteneurs d'ordures ménagères au niveau de la voie et végétalisées, réseaux de collecte pneumatique des déchets, isolation thermique extérieure de 30 cm au plus (art. 2.1.3.2)";
const O_NICE_HELISTATIONS = "Les éléments techniques admis au-dessus de l'égout du toit ne dépasseront pas 3,50 m pour les dispositifs d'énergie renouvelable ou de récupération d'eau, et 2,5 m pour les édicules techniques et d'accès (art. 2.1.2)";

// Spécificités locales de stationnement, communes aux quatre chapitres (art. 2.5).
const GROUPE_60 = ["06065", "06060", "06066", "06109", "06025", "06114", "06117", "06147", "06006", "06021", "06034", "06122"];
const ST_GROUPE_60 = "véhicules légers : logements, 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerce et activités de service, 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_GROUPE_60 = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
const ST_SAINT_JEANNET = "opérations de plusieurs lots à bâtir ou logements : 1 place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)";
const O_ST_SAINT_JEANNET = "Une opération de plusieurs lots à bâtir ou logements comptera une place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)";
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

/** Ajouts de stationnement des communes citées à l'article 2.5 ; `visiteursSaintJeannet` si le chapitre les exige. */
const stationnementCommun = (visiteursSaintJeannet) => [
  [["06157"], { dispositions: { "Stationnement": ST_VENCE }, obligations: [O_ST_VENCE] }],
  [GROUPE_60, { dispositions: { "Stationnement": ST_GROUPE_60 }, obligations: [O_ST_GROUPE_60] }],
  ...(visiteursSaintJeannet ? [[["06122"], { dispositions: { "Stationnement": ST_SAINT_JEANNET }, obligations: [O_ST_SAINT_JEANNET] }]] : []),
  [["06064"], { dispositions: { "Stationnement": ST_GATTIERES }, obligations: [O_ST_GATTIERES] }],
  [["06033"], { dispositions: { "Stationnement": ST_CARROS }, obligations: [O_ST_CARROS] }],
  [["06046"], { dispositions: { "Stationnement": ST_COLOMARS }, obligations: [O_ST_COLOMARS] }],
  [["06123"], { dispositions: { "Stationnement": ST_SLV }, obligations: [O_ST_SLV] }],
];

/** Soutènements d'un transport urbain en site propre à Cagnes-sur-Mer, Nice et Saint-Laurent-du-Var. */
const soutenementsTransport = (article) => [["06027", "06088", "06123"], { dispositions: { "Aspect extérieur": `${SOUTENEMENTS_TRANSPORT} (art. ${article})` } }];

const O_PISCINES = "Les piscines se tiendront à 3 m au moins de la limite des emprises publiques des voies et des limites séparatives, comptés depuis le bassin (art. 2.1.3.1 et 2.1.3.2)";
const O_AXES_A8_RM202 = "Les constructions destinées au bureau ou à l'habitat se tiendront à 50 m au moins de l'axe de l'autoroute A8 et à 35 m au moins de l'axe de la RM202 et des bretelles de l'autoroute (art. 2.1.3.1)";
const O_SUPERSTRUCTURES = "Les installations en superstructure ne dépasseront pas l'égout du toit de plus de 3 m (art. 2.2.6)";

// Sous-zone UEk, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 113 à 122).
const AJOUTS_UEK = [
  [["06034"], {
    dispositions: {
      "Destinations admises sous conditions": "la fonction d'équipement collectif cultuel doit être maintenue (art. 1.2.4)",
      "Aspect extérieur": "aspect extérieur des bâtiments préservé, aucune modification significative admise, extensions et réhabilitations maintenant le caractère traditionnel des bâtiments (art. 2.2.1)",
    },
    obligations: [
      "La fonction d'équipement collectif cultuel sera maintenue (art. 1.2.4)",
      "Les extensions et réhabilitations maintiendront le caractère traditionnel des bâtiments, sans modification significative de leur aspect extérieur (art. 2.2.1)",
    ],
  }],
  [["06088"], {
    dispositions: {
      "Destinations admises sous conditions": "également admis : bureaux et entrepôts liés à un équipement d'intérêt collectif et services publics ; constructions et installations de la destination équipements d'intérêt collectif et services publics ; commerces intégrés à l'aménagement du parc public, sur le plan esthétique et de la circulation ; habitat lié au gardiennage ou aux logements de fonction ; stationnement et constructions nécessaires à son fonctionnement ; bureaux et locaux techniques et industriels des administrations publiques liés à la production, au traitement, au stockage et à la distribution de l'eau (art. 1.2.4)",
      "Hauteur": `${NICE_HAUTEUR_TECHNIQUE} (art. 2.1.2)`,
      "Implantation par rapport aux voies": `${NICE_RECULS_VOIES} ; ${NICE_SURPLOMBS} (art. 2.1.3.1)`,
      "Implantation par rapport aux limites séparatives": NICE_RECULS_LIMITES,
    },
    obligations: [O_NICE_HELISTATIONS],
  }],
  soutenementsTransport("2.2.7"),
  [["06122"], {
    dispositions: { "Aspect extérieur": "murs-bahuts limités à 0,70 m (art. 2.2.8)" },
    obligations: ["Les murs-bahuts des clôtures ne dépasseront pas 0,70 m (art. 2.2.8)"],
  }],
  ...stationnementCommun(true),
];

const UEK = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEk)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics (locaux et bureaux recevant du public des administrations publiques, locaux techniques et industriels des administrations publiques, équipements sportifs, établissements d'enseignement, de santé et d'action sociale, autres équipements recevant du public) ; ${ADMIS_FIN}`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${AXES_A8_RM202} ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée ; piscines à 3 m au moins des limites séparatives, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${ASPECT_DEBUT} ; ${MUR_BAHUT_TVB} ; murs-bahuts de 0,50 m au plus, blanc pur proscrit ; ${ASPECT_FIN} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": COMPOSTAGE,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    O_AXES_A8_RM202,
    O_PISCINES,
    O_COURS_D_EAU,
    O_SUPERSTRUCTURES,
    "Les murs-bahuts des clôtures ne dépasseront pas 0,50 m et les clôtures 2,50 m, hors portails et équipements publics (art. 2.2.8)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(...AJOUTS_UEK),
};

// Secteur UEk1, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 113 à 122).
const UEK1 = {
  ...UEK,
  sens: "zone d'équipements d'intérêt collectif et de services publics, zone aéroportuaire (secteur UEk1)",
  obligations: [...UEK.obligations],
  communes: communes(...AJOUTS_UEK, [["06088"], {
    dispositions: {
      "Destinations admises sous conditions": "dans le secteur UEk1 : artisanat et commerce de détail, autres hébergements touristiques, bureaux, industrie et entrepôts liés à l'activité aéroportuaire et aéronautique ; équipements d'intérêt collectif et services publics liés à cette activité ; habitat lié au gardiennage ou au logement des personnes dont la présence est nécessaire à la direction ou à la surveillance des établissements de la zone aéroportuaire ; stationnement et constructions nécessaires à son fonctionnement ; serres de production des plantations d'ornement de l'aéroport ; locaux techniques et industriels liés aux transports en commun en site propre (art. 1.2.4)",
      "Implantation par rapport aux voies": "dans le secteur UEk1, constructions admises en surplomb des voies de service réservées au service interne de l'aéroport, et des autres voies si le gabarit routier est respecté (art. 2.1.3.1)",
    },
    obligations: [
      "Dans le secteur UEk1, les commerces, hébergements touristiques, bureaux, industries, entrepôts et équipements d'intérêt collectif seront liés à l'activité aéroportuaire et aéronautique (art. 1.2.4)",
      "Une construction en surplomb d'une voie autre qu'une voie de service interne de l'aéroport respectera le gabarit routier (art. 2.1.3.1)",
    ],
  }]),
};

// Sous-zone UEl, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 123 à 132).
const UEL = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEl)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics de la sous-destination locaux techniques et industriels des administrations publiques et des gestionnaires et concessionnaires de réseaux ; ${ADMIS_FIN}`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "21,5 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; constructions destinées au bureau ou à l'habitat à 50 m au moins de l'axe de l'autoroute A8 ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée ; constructions de plus de 6 m à l'égout à 6 m au moins des limites séparatives ; piscines à 3 m au moins des limites séparatives, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${ASPECT_DEBUT} ; ${MUR_BAHUT_TVB} ; murs-bahuts soigneusement traités, blanc pur proscrit ; ${ASPECT_FIN} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": COMPOSTAGE,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 21,5 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions destinées au bureau ou à l'habitat se tiendront à 50 m au moins de l'axe de l'autoroute A8 (art. 2.1.3.1)",
    "Les constructions de plus de 6 m à l'égout se tiendront à 6 m au moins des limites séparatives (art. 2.1.3.2)",
    O_PISCINES,
    O_COURS_D_EAU,
    O_SUPERSTRUCTURES,
    "Les clôtures ne dépasseront pas 2,50 m, hors portails et équipements publics (art. 2.2.8)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06060"], {
      dispositions: {
        "Destinations admises sous conditions": "également admis, en équipements d'intérêt collectif et services publics : établissements d'enseignement, de santé et d'action sociale, locaux techniques et industriels des administrations publiques et des gestionnaires et concessionnaires de réseaux, équipements sportifs, autres équipements recevant du public (art. 1.2.4)",
        "Aspect extérieur": "murs de soutènement non réglementés en dehors de la trame verte et bleue (art. 2.2.7)",
      },
    }],
    [["06088"], {
      dispositions: {
        "Destinations admises sous conditions": "également admis : équipements d'intérêt collectif et services publics des sous-destinations établissements d'enseignement, de santé et d'action sociale, équipements sportifs, salles d'art et de spectacles, locaux et bureaux accueillant du public des administrations publiques ; habitat nécessaire et lié au gardiennage du site ; hébergement nécessaire au logement des étudiants ; stationnement ; constructions et installations de transport (parking, tramway, pôle d'échange) et locaux techniques et industriels des administrations publiques, centre de maintenance du tramway, son animation, son fonctionnement et son parc relais, y compris les équipements d'intérêt collectif, commerces de détail et installations classées qui y sont liés (art. 1.2.4)",
        "Hauteur": `hauteur frontale non applicable aux équipements d'intérêt collectif et services publics ; 30 m à l'égout pour les équipements d'intérêt collectif et services publics dans le périmètre de l'emplacement réservé E016 ; ${NICE_DEPASSEMENT_2M} ; ${NICE_HAUTEUR_TECHNIQUE} (art. 2.1.2)`,
        "Implantation par rapport aux voies": `${NICE_RECULS_VOIES}, ${NICE_STATIONNEMENT_RECULS} ; ${NICE_SURPLOMBS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": NICE_RECULS_LIMITES,
      },
      obligations: [
        "Dans le périmètre de l'emplacement réservé E016, la hauteur des équipements d'intérêt collectif et services publics ne dépassera pas 30 m à l'égout (art. 2.1.2)",
        O_NICE_HELISTATIONS,
      ],
    }],
    soutenementsTransport("2.2.7"),
    ...stationnementCommun(false),
  ),
};

// Sous-zone UEm, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 133 à 142).
const AJOUTS_UEM = [
  [["06088"], {
    dispositions: {
      "Hauteur": `${NICE_DEPASSEMENT_2M} ; ${NICE_HAUTEUR_TECHNIQUE} (art. 2.1.2)`,
      "Implantation par rapport aux voies": `${NICE_RECULS_VOIES}, ${NICE_STATIONNEMENT_RECULS} ; ${NICE_SURPLOMBS} (art. 2.1.3.1)`,
      "Implantation par rapport aux limites séparatives": NICE_RECULS_LIMITES,
    },
    obligations: [O_NICE_HELISTATIONS],
  }],
  ...stationnementCommun(false),
];

const UEM = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEm)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics : établissements d'enseignement, de santé et d'action sociale, locaux techniques et industriels des administrations publiques, équipements publics et leurs annexes, locaux et bureaux accueillant du public des administrations publiques ; équipements collectifs et commerces de détail liés au centre de maintenance du tramway, à son animation, à son fonctionnement ou à son parc relais ; autres équipements recevant du public liés au stationnement et constructions nécessaires à leur fonctionnement ; hébergement, bureaux et commerce de détail liés à la santé ; habitat lié et nécessaire au gardiennage et à la surveillance du site ; ${ADMIS_FIN}`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée hors du secteur UEm1, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${AXES_A8_RM202} ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée ; piscines à 3 m au moins des limites séparatives, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${ASPECT_DEBUT} ; ${MUR_BAHUT_TVB} ; murs-bahuts soigneusement traités, blanc pur proscrit ; clôtures de 2,50 m au plus, hors portails, équipements publics et centre de maintenance du tramway à Nice, brise-vues interdits, clôtures remarquables refaites à l'identique, murs antibruit au-delà de 2,50 m admis avec un traitement de qualité ; blanc pur interdit en grande surface ; bassins de piscine ni blancs ni bleu vif (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": COMPOSTAGE,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    O_AXES_A8_RM202,
    O_PISCINES,
    O_COURS_D_EAU,
    O_SUPERSTRUCTURES,
    "Les clôtures ne dépasseront pas 2,50 m, hors portails, équipements publics et centre de maintenance du tramway à Nice (art. 2.2.8)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(...AJOUTS_UEM),
};

// Secteur UEm1, zone d'équipements d'intérêt collectif et de services publics, partie couverte du Paillon
// (tome 2, pages PDF 133 à 142).
const UEM1 = {
  ...UEM,
  sens: "zone d'équipements d'intérêt collectif et de services publics, partie couverte du Paillon (secteur UEm1)",
  dispositions: {
    ...UEM.dispositions,
    "Destinations admises sous conditions": `${UEM.dispositions["Destinations admises sous conditions"].replace(/ \(art\. 1\.2\)$/, "")} ; dans le secteur UEm1, en outre : autres hébergements touristiques, bureaux, commerce de détail et entrepôts liés aux loisirs, au tourisme d'affaires et de congrès, aux centres de congrès et d'exposition ; habitat lié au gardiennage ; stationnement et constructions nécessaires à son fonctionnement ; équipements d'intérêt collectif et services publics liés à l'enseignement, aux loisirs, au sport et à la culture ; installations et locaux techniques d'entretien, de mise en sécurité et de fonctionnement du tunnel du Paillon (stations d'extraction d'air, grilles de transparence aérauliques, issues de secours) ; ouvrages d'infrastructure et de superstructure de transport (passerelles piétons et autres ponts) ; locaux techniques et industriels des administrations publiques liés aux transports en commun en site propre (art. 1.2)`,
    "Hauteur": "28 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 28 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les hébergements touristiques, bureaux, commerces et entrepôts seront liés aux loisirs, au tourisme d'affaires et de congrès ou aux centres de congrès et d'exposition (art. 1.2.4)",
    ...UEM.obligations,
  ],
  communes: communes(...AJOUTS_UEM),
};

// Sous-zone UEr, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 168 à 175).
const UER = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEr)",
  dispositions: {
    "Destinations interdites": `Tous les usages, affectations des sols, activités, destinations et sous-destinations que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics de la sous-destination des équipements et installations nécessaires et liés aux cimetières ; ${ADMIS_FIN}`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement ou à 5 m au moins de la limite d'emprise publique des voies ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À une distance au moins égale à H/2, avec 4 m au moins, H étant la hauteur de la construction à l'égout ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `Annexes et locaux techniques intégrés au bâti principal ou au paysage ; ${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-delà de l'égout du toit ; climatiseurs non visibles des voies publiques ; ${CLOTURES} ; soutènements en pierre ou enduits, béton réservé aux projets contemporains, enrochements cyclopéens interdits hors projet paysager ; ${MUR_BAHUT_TVB} ; coffrets et boîtes aux lettres encastrés ; clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, des équipements scolaires et de petite enfance jusqu'à 5 m, filets pare-ballons des plateaux sportifs jusqu'à 5 m ; murs antibruit au-delà de 2,50 m admis avec un traitement de qualité ; clôtures remarquables refaites à l'identique ; murs-bahuts proscrits le long des cours d'eau ; clôtures transparentes le long des voies et espaces publics ; bassins de piscine ni blancs ni bleu vif (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "15 % au moins du terrain en espaces verts de pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue, où 60 % de ces espaces verts sont en pleine terre, de préférence en continuité des espaces verts existants ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement ou à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à une distance des limites séparatives au moins égale à H/2, avec 4 m au moins, H étant la hauteur à l'égout (art. 2.1.3.2)",
    "La hauteur totale des clôtures, mur-bahut compris, ne dépassera pas 2 m, et celle des portails 2,50 m (art. 2.2.9)",
    "15 % au moins du terrain sera aménagé en espaces verts de pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06122"], {
      dispositions: { "Aspect extérieur": "murs-bahuts limités à 0,70 m (art. 2.2.9)" },
      obligations: ["Les murs-bahuts des clôtures ne dépasseront pas 0,70 m (art. 2.2.9)"],
    }],
    ...stationnementCommun(true),
  ),
};

export const ZONES = { UEk: UEK, UEk1: UEK1, UEl: UEL, UEm: UEM, UEm1: UEM1, UEr: UER };
