// Règlement écrit du PLUm, tome 2 : fiches des sous-zones ULa, ULb, ULc (équipements sportifs et de loisirs) et
// UMa, UMb, UMc, UMe (équipements portuaires et balnéaires), rédigées comme celles de app/reglements-plum.js
// (modèle et usage : app/reglements.js). ULd et UMd ont leur fiche dans app/reglements-plum.js ; ULe, absente
// du plan de zonage, n'a pas de fiche.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, COURS_D_EAU, A8_BRETELLES, O_OAP, O_COMPOSTAGE, O_PLUVIAL, O_A8_BRETELLES, O_COURS_D_EAU,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06011": "Beaulieu-sur-Mer", "06021": "Bonson", "06025": "Le Broc", "06032": "Cap-d'Ail",
  "06033": "Carros", "06034": "Castagniers", "06046": "Colomars", "06060": "Falicon", "06064": "Gattières", "06065": "La Gaude",
  "06066": "Gilette", "06088": "Nice", "06103": "Roquebillière", "06109": "La Roquette-sur-Var", "06114": "Saint-André-de-la-Roche",
  "06117": "Saint-Blaise", "06121": "Saint-Jean-Cap-Ferrat", "06122": "Saint-Jeannet", "06123": "Saint-Laurent-du-Var",
  "06147": "Tourrette-Levens", "06157": "Vence", "06159": "Villefranche-sur-Mer",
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

// Textes communs aux chapitres UL et UM du tome 2.
const DEPOTS = "dépôts et déversements de matériaux à l'air libre et dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas";
const INTERDITS_FIN = "carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas";
const LOISIRS = "campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés";
const VOIES_VALLONS = "affouillements de plus de 3 m sur 20 m en bordure des voies repérées par une bande de couleur ; le long des vallons repérés au plan de zonage, toute construction ou installation dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe, même couvert";
const ADMIS_DEPOTS = "destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux à l'air libre induits par des mouvements de sol non interdits et liés à une opération autorisée dans la zone ; dépôts de matériaux liés au service collectif de traitement des déchets";
const ADMIS_FIN = `${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`;
const HAUTEUR_PLAN = "règle sans effet là où le plan de zonage précise une hauteur";
const PISCINES_VOIES = "piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin";
const PISCINES_LIMITES = "piscines à 3 m au moins des limites séparatives, comptés depuis le bassin";
const EXCEPTIONS_VOIES = `constructions à ${A8_BRETELLES} ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`;
const FRONT_BATI = "Implantation inscrite dans le caractère environnant, assurant la continuité ou le rythme du front bâti";
const COMPOSTAGE = "dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles";
const TVB_5 = "pourcentage augmenté de 5 % dans la trame verte et bleue, où 60 % des espaces verts seront en pleine terre";
const PLEINE_TERRE_ARBRE = "10 m² au moins de pleine terre pour toute plantation d'arbre de moyen et grand développement";
const O_PLEINE_TERRE_ARBRE = "Une surface de 10 m² au moins sera aménagée en pleine terre pour toute plantation d'arbre de moyen et grand développement (art. 2.4)";
const O_PISCINES = "Les piscines se tiendront à 3 m au moins de la limite des emprises publiques des voies et des limites séparatives, comptés depuis le bassin (art. 2.1.3.1 et 2.1.3.2)";
const O_FRONT_BATI = "L'implantation des constructions s'inscrira dans le caractère environnant et assurera la continuité ou le rythme du front bâti (art. 2.1.3.1 et 2.1.3.2)";

// Zone UL : interdits, admis et aspect communs.
const ADMIS_UL_DEBUT = "Extension mesurée des habitations existantes, 30 % au plus de la surface de plancher existante à l'approbation du PLUm ; annexes et piscines nécessaires aux habitations existantes de la zone ; constructions agricoles sans bâtiment générant de périmètre de réciprocité";
const ADMIS_UL_FIN = `installations classées sans nuisance pour le voisinage, intégrées à l'environnement urbain du secteur ; ${ADMIS_DEPOTS} ; ${ADMIS_FIN}`;
const ASPECT_UL = "Dans la trame verte et bleue, conserver ou améliorer la qualité paysagère du site, tenir compte de la topographie pour minimiser les mouvements de terre ; en zone 4 de la trame verte et bleue, mur-bahut de clôture de 0,50 m au plus hors sol, avec ouvertures et aspérités, l'ensemble laissant circuler la petite faune (art. 2.2)";

// Zone UM : aspect extérieur (art. 2.2.1 à 2.2.10), commun aux sous-zones UMa, UMb et UMc ; UMe n'a pas les
// articles 2.2.8 à 2.2.10.
const ASPECT_UM_DEBUT = "Matériaux et techniques contemporains admis s'ils s'accordent avec le bâti environnant et la topographie, pastiche admis exceptionnellement ; mouvements de sol réduits au strict minimum ; annexes et locaux techniques intégrés au bâti principal ou au paysage ; façades secondaires ou aveugles traitées comme les principales, descentes d'eaux pluviales dissimulées ou verticales en limite de façade ; toitures-terrasses admises, traitées comme une cinquième façade, sans réseau ni étanchéité apparents ; caissons de fermeture des baies invisibles de l'extérieur ; blanc pur interdit en grande surface, couleurs vives réservées aux petits éléments, imitations de matériaux et matériaux à enduire laissés à nu interdits ; superstructures de 3 m au plus au-dessus de l'égout, regroupées et peu visibles de l'espace public ; climatiseurs invisibles des voies publiques";
const ASPECT_UM_SUITE = "soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins, en pierre ou enduits, enrochements cyclopéens interdits hors projet paysager ; clôtures discrètes : haie vive, grille ou grillage doublé d'une haie, ou mur-bahut de 0,50 m au plus surmonté d'une grille, d'un grillage ou d'une balustrade, 2 m au plus en tout, portails de 2,50 m au plus, brise-vues interdits, clôtures remarquables refaites à l'identique, clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, des équipements scolaires et de petite enfance et filets pare-ballons jusqu'à 5 m, murs antibruit au-delà de 2,50 m s'ils sont de qualité, murs-bahuts proscrits le long des cours d'eau, transparence le long des voies ; en zone 4 de la trame verte et bleue, mur-bahut de 0,50 m au plus avec ouvertures et aspérités, laissant circuler la petite faune ; bassins de piscine ni blancs ni bleu vif";
const ASPECT_UM_TVB = "dans la trame verte et bleue, qualité paysagère conservée ou améliorée et mouvements de terre minimisés (art. 2.2 et cahier de prescriptions architecturales)";
const ASPECT_UM = `${ASPECT_UM_DEBUT} ; ${ASPECT_UM_SUITE} ; ${ASPECT_UM_TVB}`;
const ASPECT_UME = `${ASPECT_UM_DEBUT} ; ${ASPECT_UM_TVB}`;
const O_SUPERSTRUCTURES = "Les installations en superstructure ne dépasseront pas l'égout du toit de plus de 3 m (art. 2.2.7)";
const O_CLOTURES = "La hauteur totale des clôtures ne dépassera pas 2 m, mur-bahut de 0,50 m au plus compris, et celle des portails 2,50 m (art. 2.2.9)";
const INTERDITS_UM_DEBUT = "Exploitations agricoles et forestières nouvelles, commerces de gros, hôtels et autres hébergements touristiques";
const ADMIS_UM = `Équipements d'intérêt collectif et services publics, artisanat et bureaux liés aux activités portuaires, nautiques ou balnéaires ; habitat nécessaire au gardiennage de la zone et lié aux activités portuaires, nautiques ou balnéaires, 80 m² de surface de plancher au plus ; commerces de détail de 500 m² de surface de plancher au plus, compatibles avec l'animation du port ; artisanat, bureaux, industrie et entrepôts compatibles avec la vocation de la zone (voisinage, environnement, paysage) ; infrastructures portuaires et aménagements liés à l'activité ; installations classées liées à l'activité de la zone, sans nuisance pour le voisinage et intégrées à l'environnement urbain ; ${ADMIS_DEPOTS} ; ${ADMIS_FIN}`;
const O_GARDIENNAGE_UM = "L'habitat sera limité au gardiennage de la zone, lié aux activités portuaires, nautiques ou balnéaires, dans la limite de 80 m² de surface de plancher (art. 1.2.4)";
const O_COMMERCES_500 = "Les commerces de détail ne dépasseront pas 500 m² de surface de plancher et seront compatibles avec l'animation du port (art. 1.2.4)";

// Spécificités locales de stationnement (art. 2.5). Les chapitres UL distinguent Gattières ; les chapitres UM la
// rangent avec le groupe à 1 place par tranche de 60 m².
const GROUPE_60 = ["06065", "06060", "06066", "06109", "06025", "06114", "06117", "06147", "06006", "06021", "06034", "06122"];
const ST_GROUPE_60 = "véhicules légers : logements, 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerce et activités de service, 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_GROUPE_60 = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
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
const ST_VILLEFRANCHE_NR = "stationnement des véhicules légers, des deux-roues motorisés et des vélos non réglementé (art. 2.5)";
const ST_BEAULIEU = "1 place à partir de 80 m² de surface de plancher créée pour les extensions dans le volume existant des constructions (art. 2.5)";

const ST_VENCE_AJOUT = [["06157"], { dispositions: { "Stationnement": ST_VENCE }, obligations: [O_ST_VENCE] }];
const ST_CARROS_AJOUT = [["06033"], { dispositions: { "Stationnement": ST_CARROS }, obligations: [O_ST_CARROS] }];
const ST_COLOMARS_AJOUT = [["06046"], { dispositions: { "Stationnement": ST_COLOMARS }, obligations: [O_ST_COLOMARS] }];
const ST_SLV_AJOUT = [["06123"], { dispositions: { "Stationnement": ST_SLV }, obligations: [O_ST_SLV] }];

/** Stationnement des chapitres UL : Gattières à part ; Colomars a sa règle propre en ULb. */
const stationnementUL = ({ colomars = true } = {}) => [
  ST_VENCE_AJOUT,
  [GROUPE_60, { dispositions: { "Stationnement": ST_GROUPE_60 }, obligations: [O_ST_GROUPE_60] }],
  [["06064"], { dispositions: { "Stationnement": ST_GATTIERES }, obligations: [O_ST_GATTIERES] }],
  ST_CARROS_AJOUT,
  ...(colomars ? [ST_COLOMARS_AJOUT] : []),
  ST_SLV_AJOUT,
];

/** Stationnement des chapitres UM : Gattières dans le groupe à 60 m². */
const stationnementUM = () => [
  ST_VENCE_AJOUT,
  [[...GROUPE_60, "06064"], { dispositions: { "Stationnement": ST_GROUPE_60 }, obligations: [O_ST_GROUPE_60] }],
  ST_CARROS_AJOUT,
  ST_COLOMARS_AJOUT,
  ST_SLV_AJOUT,
];

// Spécificités locales récurrentes.
const SLV_EXISTANT = "extension, reconstruction, surélévation ou changement de destination d'une construction existante implantée avec des retraits différents : implantation différente admise sans gêne pour la sécurité publique et avec une bonne intégration dans le paysage urbain";
const NICE_ASPECT_UM = "relais de communications téléphoniques, antennes paraboliques invisibles des voies publiques et antennes liées au fonctionnement des équipements publics admis sous réserve d'un impact visuel limité et d'une bonne intégration dans le site (art. 2.2.7) ; murs de soutènement pouvant être surmontés d'une clôture conforme aux règles de l'article (art. 2.2.8) ; clôtures de 2,50 m au plus, y compris en limites séparatives, sauf raisons de sécurité démontrées, hors équipements publics et portails (art. 2.2.9)";
const O_NICE_CLOTURES = "La hauteur des clôtures, y compris en limites séparatives, ne dépassera pas 2,50 m, sauf raisons de sécurité démontrées, hors équipements publics et portails (art. 2.2.9)";
const NICE_UM = [["06088"], { dispositions: { "Aspect extérieur": NICE_ASPECT_UM }, obligations: [O_NICE_CLOTURES] }];
const VILLEFRANCHE_BARRES = "bâtiments de type barre évités quand l'insertion du projet dans la composition d'ensemble de la rade le nécessite (art. 2.2.1)";
const VILLEFRANCHE_DEPOTS = "dépôts et déversements de matériaux de toute nature à l'air libre, nonobstant l'article 1.2 (art. 1.1.3)";
const O_VILLEFRANCHE_DEPOTS = "Aucun dépôt ni déversement de matériaux à l'air libre ne sera admis (art. 1.1.3)";
const RESTAURATION_PORT = "constructions de restauration liées aux activités portuaires, nautiques ou balnéaires";

// Sous-zone ULa, équipements sportifs et de loisirs (tome 2, pages PDF 444 à 449).
const ULA = {
  sens: "équipements sportifs et de loisirs (sous-zone ULa)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, habitat que l'article 1.2 n'admet pas, artisanat et commerce de détail, commerces de gros, hôtels et autres hébergements touristiques que l'article 1.2 n'admet pas, entrepôts, industries, dépôts de véhicules, garages collectifs, ${DEPOTS}, ${INTERDITS_FIN} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `${ADMIS_UL_DEBUT} ; ${ADMIS_UL_FIN}`,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "40 % au plus (art. 2.1.1)",
    "Hauteur": `15 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; ${EXCEPTIONS_VOIES}`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_UL,
    "Espaces verts et abords": `${PLEINE_TERRE_ARBRE} ; 20 % au moins du terrain en espaces verts, ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'extension des habitations existantes ne dépassera pas 30 % de la surface de plancher existante à l'approbation du PLUm (art. 1.2.4)",
    "L'emprise au sol des constructions ne dépassera pas 40 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 15 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies, sauf spécificité locale (art. 2.1.3.1)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "20 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue, où 60 % des espaces verts seront en pleine terre (art. 2.4)",
    O_PLEINE_TERRE_ARBRE,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06103"], {
      dispositions: {
        "Destinations admises sous conditions": "autres hébergements touristiques admis s'ils s'intègrent bien au site et ne portent pas atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)",
      },
      obligations: [
        "Les autres hébergements touristiques s'intégreront au site sans porter atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)",
      ],
    }],
    [["06123"], {
      dispositions: {
        "Destinations admises sous conditions": "constructions d'habitation et leurs dépendances destinées au logement des personnes dont la présence permanente est nécessaire à la surveillance et au gardiennage des établissements et services de la zone (art. 1.2.4)",
        "Implantation par rapport aux voies": `piscines à 5 m au moins de la limite des emprises publiques des voies ; ${SLV_EXISTANT} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${SLV_EXISTANT} (art. 2.1.3.2)`,
      },
      obligations: [
        "Les constructions d'habitation seront destinées au logement des personnes dont la présence permanente est nécessaire à la surveillance et au gardiennage des établissements et services de la zone (art. 1.2.4)",
        "Les piscines se tiendront à 5 m au moins de la limite des emprises publiques des voies (art. 2.1.3.1)",
      ],
    }],
    ...stationnementUL(),
  ),
};

// Sous-zone ULb, équipements sportifs et de loisirs (tome 2, pages PDF 450 à 455).
const ULB = {
  sens: "équipements sportifs et de loisirs (sous-zone ULb)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, habitat (l'article 1.2 admet l'extension des habitations existantes, leurs annexes et piscines), commerces de gros, hôtels et autres hébergements touristiques, entrepôts, industries, terrains de camping et de caravaning, dépôts de véhicules, garages collectifs, ${DEPOTS}, ${INTERDITS_FIN} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `${ADMIS_UL_DEBUT} ; commerce de détail de 500 m² de surface de plancher au plus ; ${ADMIS_UL_FIN}`,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `12 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 3 m au moins de la limite d'emprise publique des voies ; ${EXCEPTIONS_VOIES}`,
    "Implantation par rapport aux limites séparatives": `À une distance au moins égale à la moitié de la hauteur à l'égout (H/2), 4 m au moins ; ${PISCINES_LIMITES} ; annexes admises en limite si leur hauteur est inférieure à 2,70 m à l'égout et 3,70 m au faîtage (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_UL,
    "Espaces verts et abords": `${PLEINE_TERRE_ARBRE} ; ${COMPOSTAGE} ; pas de part d'espaces verts fixée (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "Les commerces de détail ne dépasseront pas 500 m² de surface de plancher (art. 1.2.4)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 3 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Les constructions s'implanteront à une distance des limites séparatives au moins égale à la moitié de leur hauteur à l'égout, sans être inférieure à 4 m (art. 2.1.3.2)",
    O_PLEINE_TERRE_ARBRE,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06046"], {
      dispositions: {
        "Destinations admises sous conditions": "constructions d'habitation liées au gardiennage des destinations admises dans la zone (art. 1.2.4)",
        "Hauteur": "hauteur frontale limitée à 15 m (art. 2.1.2)",
        "Stationnement": "logements : 1 place par logement plus 1 place par tranche entamée de 50 m² de surface de plancher, 1 place par logement au moins en tout état de cause ; dans le périmètre SR1 du plan de zonage, habitation : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)",
      },
      obligations: [
        "Les constructions d'habitation seront liées au gardiennage des destinations admises dans la zone (art. 1.2.4)",
        "La hauteur frontale des constructions ne dépassera pas 15 m (art. 2.1.2)",
        O_ST_COLOMARS,
        "Dans le périmètre SR1 du plan de zonage, chaque logement disposera de 2 places de stationnement au moins (art. 2.5)",
      ],
    }],
    ...stationnementUL({ colomars: false }),
  ),
};

// Sous-zone ULc, équipements sportifs et de loisirs (tome 2, pages PDF 456 à 461).
const ULC = {
  sens: "équipements sportifs et de loisirs (sous-zone ULc)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, habitat (l'article 1.2 admet l'extension des habitations existantes, leurs annexes et piscines), artisanat et commerce de détail, commerces de gros, bureaux, hôtels et autres hébergements touristiques, entrepôts, industries, dépôts de véhicules, garages collectifs, ${DEPOTS}, ${INTERDITS_FIN} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `${ADMIS_UL_DEBUT} ; ${ADMIS_UL_FIN}`,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée ; hauteur précisée au plan de zonage applicable là où elle existe (art. 2.1.2)",
    "Implantation par rapport aux voies": `${FRONT_BATI} ; ${EXCEPTIONS_VOIES}`,
    "Implantation par rapport aux limites séparatives": `${FRONT_BATI} ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_UL,
    "Espaces verts et abords": `${PLEINE_TERRE_ARBRE} ; ${COMPOSTAGE} ; pas de part d'espaces verts fixée (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    O_FRONT_BATI,
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PISCINES,
    O_PLEINE_TERRE_ARBRE,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06032"], {
      dispositions: {
        "Hauteur": "en cas de reconstruction, hauteur limitée au point le plus haut du bâti existant (art. 2.1.2)",
      },
      obligations: [
        "En cas de reconstruction, la construction ne dépassera pas le point le plus haut du bâti existant (art. 2.1.2)",
      ],
    }],
    ...stationnementUL(),
  ),
};

// Sous-zone UMa, équipements portuaires et balnéaires (tome 2, pages PDF 474 à 482).
const UMA = {
  sens: "équipements portuaires et balnéaires (sous-zone UMa)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UM_DEBUT}, habitat que l'article 1.2 n'admet pas, industries, dépôts de véhicules, garages collectifs, ${DEPOTS}, ${LOISIRS}, ${INTERDITS_FIN} ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Constructions et installations nécessaires aux activités nautiques et portuaires et à la gestion du domaine public maritime ; équipements d'intérêt collectif contribuant à l'animation de la zone, dans les sous-destinations locaux techniques et industriels des administrations publiques, établissements d'enseignement, de santé et d'action sociale, salles d'art et de spectacle, équipements sportifs, lieux de culte, salles polyvalentes et équipements de superstructure ; centres de congrès et d'exposition ; commerces de détail de 500 m² de surface de plancher au plus, compatibles avec l'animation du port ; habitat nécessaire au gardiennage de la zone, 80 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone (voisinage, environnement, paysage) ; constructions agricoles sans bâtiment générant de périmètre de réciprocité ; installations classées sans nuisance pour le voisinage, intégrées à l'environnement urbain du secteur ; ${ADMIS_DEPOTS} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `Non réglementée, hors quais du port Lympia à Nice (voir Nice) ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Non réglementée, sauf ${EXCEPTIONS_VOIES}`,
    "Implantation par rapport aux limites séparatives": `Non réglementée, sauf ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_UM,
    "Espaces verts et abords": `20 % au moins du terrain en espaces verts, ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'habitat sera limité au gardiennage de la zone, dans la limite de 80 m² de surface de plancher (art. 1.2.4)",
    O_COMMERCES_500,
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PISCINES,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    "20 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue, où 60 % des espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06088"], {
      dispositions: {
        "Hauteur": "port Lympia : sur les quais en contrebas du boulevard Franck Pilate, hauteur au faîtage limitée par le niveau du trottoir sud de ce boulevard et par un plan partant d'une ligne fictive à 1 m au-dessus de ce trottoir, incliné de 4 % sous l'horizontale (art. 2.1.2)",
        "Espaces verts et abords": "espaces verts de pleine terre plantés d'un arbre de force 20/25 par tranche de 70 m², toute tranche entamée d'au moins 50 m² comptant, sur un espace garantissant leur développement pérenne, sauf impossibilité démontrée ; aucun pourcentage d'espaces verts exigé pour les centres de congrès et d'exposition (art. 2.4)",
      },
      obligations: [
        "Sur les quais du port Lympia en contrebas du boulevard Franck Pilate, les bâtiments ne dépasseront au faîtage ni le niveau du trottoir sud du boulevard ni un plan incliné de 4 % partant de 1 m au-dessus de ce trottoir (art. 2.1.2)",
        "Les espaces verts de pleine terre seront plantés d'un arbre de force 20/25 par tranche de 70 m² (art. 2.4)",
      ],
    }],
    NICE_UM,
    ...stationnementUM(),
  ),
};

// Sous-zone UMb, équipements portuaires et balnéaires (tome 2, pages PDF 483 à 491).
const UMB = {
  sens: "équipements portuaires et balnéaires (sous-zone UMb)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UM_DEBUT}, artisanat et commerce de détail, industrie, entrepôts et bureaux que l'article 1.2 n'admet pas, habitat que l'article 1.2 n'admet pas, dépôts de véhicules et garages collectifs que l'article 1.2 n'admet pas, ${DEPOTS}, ${LOISIRS}, ${INTERDITS_FIN} ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": ADMIS_UM,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `9 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `${FRONT_BATI} ; ${EXCEPTIONS_VOIES}`,
    "Implantation par rapport aux limites séparatives": `${FRONT_BATI} ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_UM,
    "Espaces verts et abords": `${COMPOSTAGE.charAt(0).toUpperCase()}${COMPOSTAGE.slice(1)} ; pas de part d'espaces verts fixée (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE_UM,
    O_COMMERCES_500,
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    O_FRONT_BATI,
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PISCINES,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06159"], {
      dispositions: {
        "Destinations interdites": `commerces de détail ; ${VILLEFRANCHE_DEPOTS}`,
        "Destinations admises sous conditions": "constructions, aménagements et installations liés aux établissements d'enseignement et de recherche et aux activités culturelles ; habitat nécessaire au gardiennage de la zone et lié aux activités portuaires, nautiques, balnéaires, d'enseignement et de recherche ou culturelles, 80 m² de surface de plancher au plus ; dépôts et garages de véhicules liés aux activités portuaires (art. 1.2.4)",
        "Hauteur": "hauteur frontale de 9 m au plus (art. 2.1.2)",
        "Implantation par rapport aux voies": "implantation non réglementée (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "implantation non réglementée (art. 2.1.3.2)",
        "Aspect extérieur": `${VILLEFRANCHE_BARRES} ; fermetures de balcons interdites (art. 2.2.3)`,
        "Stationnement": ST_VILLEFRANCHE_NR,
      },
      obligations: [
        "Aucun commerce de détail ne sera admis (art. 1.1.3)",
        O_VILLEFRANCHE_DEPOTS,
        "La hauteur frontale des constructions ne dépassera pas 9 m (art. 2.1.2)",
        "Les balcons ne seront pas fermés (art. 2.2.3)",
      ],
    }],
    NICE_UM,
    ...stationnementUM(),
  ),
};

// Sous-zone UMc, équipements portuaires et balnéaires (tome 2, pages PDF 492 à 500).
const UMC = {
  sens: "équipements portuaires et balnéaires (sous-zone UMc)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UM_DEBUT}, artisanat et commerce de détail, industrie, entrepôts et bureaux que l'article 1.2 n'admet pas, habitat que l'article 1.2 n'admet pas, dépôts de véhicules, garages collectifs, ${DEPOTS}, ${LOISIRS}, ${INTERDITS_FIN} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": ADMIS_UM,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `9 m à l'égout au plus ; équipements et installations liés à la capitainerie et à la signalisation maritime : 10 m au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Non réglementée, sauf ${EXCEPTIONS_VOIES}`,
    "Implantation par rapport aux limites séparatives": `Non réglementée, sauf ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_UM,
    "Espaces verts et abords": `${COMPOSTAGE.charAt(0).toUpperCase()}${COMPOSTAGE.slice(1)} ; pas de part d'espaces verts fixée (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE_UM,
    O_COMMERCES_500,
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, 10 m pour les équipements et installations liés à la capitainerie et à la signalisation maritime, sauf hauteur précisée au plan de zonage ou spécificité locale (art. 2.1.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PISCINES,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06011"], {
      dispositions: {
        "Hauteur": "hauteur à l'égout de 6 m NGF au plus, 11 m NGF pour la capitainerie, 8 m NGF pour le chantier naval (art. 2.1.2)",
        "Aspect extérieur": "pergolas et piscines en toiture interdites (art. 2.2.4)",
        "Stationnement": ST_BEAULIEU,
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 6 m NGF à l'égout, 11 m NGF pour la capitainerie et 8 m NGF pour le chantier naval (art. 2.1.2)",
        "Aucune pergola ni piscine ne sera installée en toiture (art. 2.2.4)",
      ],
    }],
    [["06032"], {
      dispositions: {
        "Hauteur": "7 m à l'égout ou R+1 au plus (art. 2.1.2)",
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 7 m à l'égout ou R+1 (art. 2.1.2)",
      ],
    }],
    [["06121"], {
      dispositions: {
        "Destinations admises sous conditions": `${RESTAURATION_PORT} (art. 1.2.4)`,
        "Aspect extérieur": "balcons de 1,50 m de profondeur au plus (art. 2.2.3) ; menuiseries (volets, persiennes, fenêtres, portes, portillons) de préférence en bois (art. 2.2.5)",
      },
      obligations: [
        "La profondeur des balcons ne dépassera pas 1,50 m (art. 2.2.3)",
        "Les constructions de restauration seront liées aux activités portuaires, nautiques ou balnéaires (art. 1.2.4)",
      ],
    }],
    [["06159"], {
      dispositions: {
        "Destinations interdites": VILLEFRANCHE_DEPOTS,
        "Destinations admises sous conditions": `${RESTAURATION_PORT} ; commerces de détail de 100 m² de surface de plancher au plus, compatibles avec l'animation du port (art. 1.2.4)`,
        "Hauteur": "hauteur frontale de 9 m au plus (art. 2.1.2)",
        "Stationnement": ST_VILLEFRANCHE_NR,
      },
      obligations: [
        O_VILLEFRANCHE_DEPOTS,
        "Les commerces de détail ne dépasseront pas 100 m² de surface de plancher et seront compatibles avec l'animation du port (art. 1.2.4)",
        "La hauteur frontale des constructions ne dépassera pas 9 m (art. 2.1.2)",
      ],
    }],
    ...stationnementUM(),
  ),
};

// Sous-zone UMe, équipements portuaires et balnéaires (tome 2, pages PDF 508 à 514).
const IMPLANTATION_UME = "Dans l'emprise des constructions existantes, ou selon les implantations obligatoires indiquées au document graphique, ou dans les polygones d'implantation du plan de zonage";
const TECHNIQUES_UME = "installations et ouvrages techniques nécessaires aux services publics (notamment systèmes liés aux activités portuaires et nautiques et à la salubrité du bassin, locaux poubelles) et escaliers extérieurs";
const UME = {
  sens: "équipements portuaires et balnéaires (sous-zone UMe)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UM_DEBUT}, artisanat et commerce de détail, industrie, entrepôts et bureaux que l'article 1.2 n'admet pas, habitat que l'article 1.2 n'admet pas, dépôts de véhicules, garages collectifs, ${DEPOTS}, ${LOISIRS}, ${INTERDITS_FIN} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": ADMIS_UM,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée ; hauteur précisée au plan de zonage applicable là où elle existe (art. 2.1.2)",
    "Implantation par rapport aux voies": `${IMPLANTATION_UME} ; ${TECHNIQUES_UME} à l'alignement des voies ou en retrait ; constructions à ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${IMPLANTATION_UME} ; ${TECHNIQUES_UME} en limite séparative ou en retrait (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_UME,
    "Espaces verts et abords": `Espaces libres, hors construction, voirie et stationnement, aménagés en espaces paysagers avec des parties minéralisées et des parties végétalisées ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE_UM,
    O_COMMERCES_500,
    "Les constructions s'implanteront dans l'emprise des constructions existantes, selon les implantations obligatoires du document graphique ou dans les polygones d'implantation du plan de zonage (art. 2.1.3.1 et 2.1.3.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_SUPERSTRUCTURES,
    "Les espaces libres, hors construction, voirie et stationnement, seront aménagés en espaces paysagers comportant des parties minéralisées et des parties végétalisées (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06123"], {
      dispositions: {
        "Aspect extérieur": "entre la promenade Alain Gerbault et le quai La Pérouse, bâtiments du plan de masse couverts d'une toiture-terrasse plantée ou circulable, avec ou sans les installations techniques nécessaires (édicules, tours de ventilation, d'extraction), maintenue accessible et ouverte aux circulations douces, et/ou d'une toiture plane ou de très faible pente d'un matériau identique, conçue en tenant compte de la vue sur le port depuis la promenade ; parties « terrasses couvertes » du plan de masse couvertes selon un principe unique, d'un matériau identique, obligatoirement mobile et découvrable ; autres bâtiments du port en toiture plane ou de très faible pente d'un matériau identique (art. 2.2.4) ; dans les bâtiments accueillant plusieurs établissements autorisés dans la zone, tours de ventilation et d'extraction individuelles interdites, réalisées à l'identique en matériaux non réfléchissants (art. 2.2.7)",
      },
      obligations: [
        "Entre la promenade Alain Gerbault et le quai La Pérouse, les bâtiments du plan de masse seront couverts d'une toiture-terrasse plantée ou circulable ouverte aux circulations douces, ou d'une toiture plane ou de très faible pente d'un matériau identique (art. 2.2.4)",
        "Les couvertures des « terrasses couvertes » seront d'un principe unique, d'un matériau identique, mobiles et découvrables (art. 2.2.4)",
        "Dans un bâtiment accueillant plusieurs établissements, les tours de ventilation et d'extraction seront communes, réalisées à l'identique en matériaux non réfléchissants (art. 2.2.7)",
      ],
    }],
    ...stationnementUM(),
  ),
};

export const ZONES = { ULa: ULA, ULb: ULB, ULc: ULC, UMa: UMA, UMb: UMB, UMc: UMC, UMe: UME };
