// Règlement écrit du PLUm, tome 3 (version intégrant la mise en compatibilité de la ligne 5 du tramway) :
// fiches des sous-zones UPa (secteur UPa1), UPb, UPbr, UPc, UPd, UPf, UPg (secteur UPg1) et UPi (zone de
// projets), rédigées comme celles de app/reglements-plum.js (modèle et usage : app/reglements.js). UPh a sa
// fiche dans app/reglements-plum.js ; UPg, sans code nu au plan de zonage, n'est qu'une base non exportée.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, MIXITE_REGLES, MIXITE, COURS_D_EAU, TOITURES_TERRASSES, SOUTENEMENTS_TRANSPORT,
  O_OAP, O_COMPOSTAGE, O_PLUVIAL, O_COURS_D_EAU,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06021": "Bonson", "06025": "Le Broc", "06027": "Cagnes-sur-Mer", "06032": "Cap-d'Ail",
  "06033": "Carros", "06034": "Castagniers", "06046": "Colomars", "06059": "Èze", "06060": "Falicon",
  "06064": "Gattières", "06065": "La Gaude", "06066": "Gilette", "06088": "Nice", "06109": "La Roquette-sur-Var",
  "06114": "Saint-André-de-la-Roche", "06117": "Saint-Blaise", "06122": "Saint-Jeannet", "06123": "Saint-Laurent-du-Var",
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

// Textes propres aux chapitres de la zone UP.
const INTERDITS_LISTE = "dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisirs, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas, constructions et installations destinées à l'agriculture et à l'exploitation forestière, stockage de véhicules hors d'usage et constructions et installations liées à leur dépollution";
const INTERDITS = `Exploitations agricoles et forestières nouvelles, ${INTERDITS_LISTE} ; ${RISQUES_ET_BRUIT} (art. 1.1)`;
const OAP_ADMIS = "destinations compatibles avec les orientations d'aménagement et de programmation du PLUm";
const ICPE_QUARTIER = "installations classées liées à la vie quotidienne du quartier";
const TVB_PAYSAGE = "dans la trame verte et bleue, projets conservant ou améliorant la qualité paysagère et limitant les mouvements de terres";
const TOITURES = `${TOITURES_TERRASSES}, sans réseau ni étanchéité apparents, sol en carrelage ou dallage pas trop clair, autre matériau de qualité ou succulentes`;
const FACADES = "façades secondaires traitées comme les principales ; caissons de volets roulants invisibles de l'extérieur ; imitations de matériaux et parements bruts interdits";
const COULEURS = "blanc pur interdit en grande surface, couleurs vives réservées aux petits éléments";
const SUPERSTRUCTURES = "installations en superstructure de 3 m au plus au-delà de l'égout du toit, regroupées ; climatiseurs non visibles des voies publiques";
const SOUTENEMENTS_PIERRE = "soutènements en pierre ou enduits, béton réservé aux projets contemporains, enrochements cyclopéens interdits hors projet paysager";
const SOUTENEMENTS_3M = `soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins ; ${SOUTENEMENTS_PIERRE}`;
const MUR_BAHUT_TVB = "dans la zone 4 de la trame verte et bleue, mur-bahut de 0,50 m au plus avec ouvertures pour la petite faune";
const CLOTURES_COMPOSITION = "clôtures en haie vive d'essence locale, grille ou grillage doublé d'une haie, ou mur-bahut surmonté d'une grille, d'un grillage ou d'une balustrade ; mur-bahut de 0,50 m au plus, sans blanc pur, clôture de 2 m au plus mur-bahut compris, portails de 2,50 m au plus";
const CLOTURES_FIN = "clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, des équipements scolaires et de petite enfance jusqu'à 5 m, filets pare-ballons des plateaux sportifs jusqu'à 5 m ; murs antibruit au-delà de 2,50 m admis avec un traitement de qualité ; murs-bahuts proscrits le long des cours d'eau ; clôtures transparentes le long des voies et espaces publics ; bassins de piscine ni blancs ni bleu vif";
const CLOTURES = `${MUR_BAHUT_TVB} ; ${CLOTURES_COMPOSITION} ; coffrets et boîtes aux lettres encastrés ; brise-vues interdits ; clôtures remarquables refaites à l'identique ; ${CLOTURES_FIN}`;
const ASPECT_REF = "(art. 2.2 et cahier de prescriptions architecturales)";
const ASPECT = `Dans la trame verte et bleue, projets conservant ou améliorant la qualité paysagère et limitant les mouvements de terres ; ${TOITURES} ; ${FACADES} ; ${COULEURS} ; ${SUPERSTRUCTURES} ; ${SOUTENEMENTS_3M} ; ${CLOTURES} ${ASPECT_REF}`;
const EV_TVB = "dans la trame verte et bleue, pourcentage d'espaces verts augmenté de 5 %, dont 60 % en pleine terre, de préférence en continuité des espaces verts existants";
const COMPOSTAGE = "dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles";
const STATIONNEMENT = "Normes des dispositions générales (art. 2.5)";
const SURPLOMBS = "en surplomb des voies et emprises publiques : balcons, oriels, débords de toiture, modénatures, marquises de 3,50 m de saillie au plus, auvents et corniches, travaux de mise en valeur des bâtiments protégés (art. L.151-19), locaux techniques et industriels des administrations publiques";
const BANDE_CONTINUE = "bande continue de 22 m de large, augmentée de 40 cm pour les constructions à isolation thermique extérieure";
const LIMITES_BANDE = "parties de bâtiment de 6 m au plus à l'égout admises en limite sur toute l'unité foncière ; dans la bande continue, tout bâtiment admis en limite quelle que soit sa hauteur ; hors de la bande continue, parties de plus de 6 m à l'égout à 6 m au moins des limites séparatives ou accolées à un mur pignon existant";

const O_TOITURES = "Les toitures-terrasses ne laisseront apparaître ni réseau ni étanchéité (art. 2.2.4)";
const O_SUPERSTRUCTURES = "Les installations en superstructure ne dépasseront pas l'égout du toit de plus de 3 m (art. 2.2.7)";
const O_SOUTENEMENTS_3M = "Les murs de soutènement ne dépasseront pas 3 m et leur enchaînement sera fractionné par des restanques plantées de 1,5 m au moins (art. 2.2.8)";
const O_CLOTURES = "Les murs-bahuts ne dépasseront pas 0,50 m, les clôtures 2 m mur-bahut compris et les portails 2,50 m (art. 2.2.9)";
const O_LIMITES_BANDE = "Hors de la bande continue, toute partie de bâtiment de plus de 6 m à l'égout se tiendra à 6 m au moins des limites séparatives ou s'accolera à un mur pignon existant (art. 2.1.3.2)";

// Spécificités locales de Nice, communes à plusieurs chapitres (art. 1.3.2, 2.1.2, 2.1.3, 2.2, 2.4 et 2.5).
const NICE_T1_T2 = "opération de plus de 4 logements : 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors programmes relevant de l'hébergement";
const O_NICE_T1_T2 = "Une opération de plus de 4 logements comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const NICE_HAUTEUR = "dispositifs solaires, d'énergie renouvelable ou de récupération d'eau admis jusqu'à 3,50 m au-dessus de l'égout du toit, dans les conditions de l'article 2.2 ; garde-corps, acrotères, terrasses végétalisées et brise-vent translucides de moins de 1,70 m, édicules techniques et d'accès et pergolas de moins de 2,50 m admis au-dessus de l'égout ; œuvres architecturales non habitables, locaux techniques et industriels des administrations publiques, stades (tribunes et couverture), antennes et coupoles en toiture avec leurs armoires techniques, ouvrages techniques des services publics non soumis aux règles de hauteur ; travaux conservatoires, de sécurité, de protection et de mise en valeur admis sur la partie existante qui dépasse la hauteur ; éléments ponctuels de façade (dôme, fronton) jusqu'à 5 m au-dessus de la hauteur autorisée si leur projection au sol ne dépasse pas 15 % de l'emprise du bâtiment ; ces dispositions ne s'appliquent pas là où le plan de zonage précise une hauteur";
const O_NICE_HAUTEUR = "Au-dessus de l'égout du toit, les dispositifs d'énergie renouvelable ou de récupération d'eau ne dépasseront pas 3,50 m et les édicules techniques, d'accès et pergolas resteront sous 2,50 m (art. 2.1.2)";
const O_NICE_FACADE = "Les éléments ponctuels de composition de façade ne dépasseront pas la hauteur autorisée de plus de 5 m, ni 15 % de l'emprise du bâtiment en projection au sol (art. 2.1.2)";
const NICE_LIMITE_GRAPHIQUE = "bâtiments admis jusqu'à la limite de l'emprise publique, de la voie ou d'implantation graphique (emplacement réservé de voirie, limite d'implantation en trait continu rouge du plan de zonage, marge de recul graphique)";
const NICE_TREFONDS = "constructions de stationnement et passages souterrains admis en sous-sol et dans le tréfonds des voies et emprises publiques ; équipements publics et locaux techniques et industriels des administrations publiques admis en surplomb ou en enjambement des voies, emprises publiques et marges de recul, dans leur tréfonds ou sous les viaducs";
const NICE_RECULS_VOIES_BANDE = "dans les reculs induits : travaux de mise en valeur des bâtiments protégés (art. L.151-19), balcons et oriels, débords de toiture, corniches de 0,5 m et marquises de 3,50 m de saillie au plus, locaux techniques et industriels des administrations publiques, locaux techniques des infrastructures existantes (tunnel du Paillon : extraction d'air, grilles aérauliques, issues de secours), auvents légers et ouverts à l'entrée des hôtels et des équipements publics, accès et infrastructures techniques de voirie réduits au strict minimum sans remettre en cause la dominante d'espaces verts des marges de recul, murs de soutènement, aires de conteneurs d'ordures ménagères au niveau de la voie et végétalisées, isolation thermique par l'extérieur de 30 cm au plus";
/** Constructions admises par Nice dans les reculs induits par rapport aux limites séparatives ; `ajouts` complète la liste. */
const niceReculsLimites = (ajouts = "") => `dans les reculs induits : restauration de l'existant sans augmentation de volume ni de surface de plancher, dispositifs solaires, d'énergie renouvelable ou de récupération d'eau, travaux de mise en valeur des bâtiments protégés (art. L.151-19), débords de toiture et modénatures, balcons, oriels et saillies${ajouts}, parties enterrées affectées au stationnement, aires de stationnement à l'air libre, locaux techniques des infrastructures existantes (tunnel du Paillon : extraction d'air, grilles aérauliques, issues de secours), infrastructures publiques, accès et murs de soutènement, aires de conteneurs d'ordures ménagères au niveau de la voie et végétalisées, isolation thermique extérieure de 30 cm au plus (art. 2.1.3.2)`;
const NICE_ENR_FACADES = "dispositifs solaires et de production d'énergie renouvelable aérienne ou terrestre admis en façade ou en superstructure (art. 2.2.3)";
const NICE_TOITURES = "toitures-terrasses végétalisées ou toitures réservoirs admises si elles permettent la récupération des eaux pluviales ; 60 % au moins de la surface des toitures affectés à la production d'énergie renouvelable, à la végétalisation ou à la récupération des eaux pluviales (art. 2.2.4)";
const O_NICE_TOITURES = "60 % au moins de la surface des toitures sera affectée à la production d'énergie renouvelable, à des toitures végétalisées ou à la récupération des eaux pluviales (art. 2.2.4)";
const NICE_ARBRES = "espaces verts de pleine terre plantés d'un arbre de force 20/25 par tranche de 70 m², toute tranche entamée d'au moins 50 m² comptant, sauf impossibilité dûment démontrée (art. 2.4)";
const O_NICE_ARBRES = "Les espaces verts de pleine terre compteront un arbre de force 20/25 par tranche de 70 m², toute tranche entamée d'au moins 50 m² comptant (art. 2.4)";
const ST_NICE_VELOS = "vélos : 1 place par habitation destinée à l'hébergement, 2 places par habitation destinée au logement (art. 2.5)";
const O_NICE_VELOS = "Le projet comptera une place de stationnement vélo par habitation destinée à l'hébergement et deux par habitation destinée au logement (art. 2.5)";

// Spécificités locales de stationnement, communes à la plupart des chapitres (art. 2.5).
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

/**
 * Ajouts de stationnement des communes citées à l'article 2.5 ; `visiteursSaintJeannet` si le chapitre les
 * exige, `colomars` pour remplacer la règle de Colomars.
 */
const stationnementCommun = ({ visiteursSaintJeannet = false, colomars = [ST_COLOMARS, O_ST_COLOMARS] } = {}) => [
  [["06157"], { dispositions: { "Stationnement": ST_VENCE }, obligations: [O_ST_VENCE] }],
  [GROUPE_60, { dispositions: { "Stationnement": ST_GROUPE_60 }, obligations: [O_ST_GROUPE_60] }],
  ...(visiteursSaintJeannet ? [[["06122"], { dispositions: { "Stationnement": ST_SAINT_JEANNET }, obligations: [O_ST_SAINT_JEANNET] }]] : []),
  [["06064"], { dispositions: { "Stationnement": ST_GATTIERES }, obligations: [O_ST_GATTIERES] }],
  [["06033"], { dispositions: { "Stationnement": ST_CARROS }, obligations: [O_ST_CARROS] }],
  [["06046"], { dispositions: { "Stationnement": colomars[0] }, obligations: [colomars[1]] }],
  [["06123"], { dispositions: { "Stationnement": ST_SLV }, obligations: [O_ST_SLV] }],
];

/** Soutènements d'un transport urbain en site propre à Cagnes-sur-Mer, Nice et Saint-Laurent-du-Var. */
const soutenementsTransport = [["06027", "06088", "06123"], { dispositions: { "Aspect extérieur": `${SOUTENEMENTS_TRANSPORT} (art. 2.2.8)` } }];

// Sous-zone UPa, zone de projets (tome 3, pages PDF 33 à 43).
const AJOUTS_UPA_HORS_STATIONNEMENT = [
  [["06032"], {
    dispositions: {
      "Destinations interdites": "en outre, toutes les occupations et utilisations du sol que l'article 1.2 ne mentionne pas (art. 1.1.3)",
      "Destinations admises sous conditions": "en outre, ouvrages d'infrastructure liés et nécessaires à l'activité portuaire (postes d'amarrage et de mouillage, parkings publics, voirie et réseaux divers) (art. 1.2.4)",
      "Hauteur": "7 m à l'égout au plus (art. 2.1.2)",
    },
    obligations: ["La hauteur des constructions ne dépassera pas 7 m à l'égout (art. 2.1.2)"],
  }],
  [["06064"], {
    dispositions: { "Implantation par rapport aux voies": "constructions implantées à 5 m de la limite d'emprise publique des voies (art. 2.1.3.1)" },
    obligations: ["Les constructions s'implanteront à 5 m de la limite d'emprise publique des voies (art. 2.1.3.1)"],
  }],
  [["06088"], {
    dispositions: {
      "Mixité sociale et fonctionnelle": `${NICE_T1_T2} et, dans le périmètre SR 15 du plan de zonage, hors logements des jeunes, étudiants et seniors et structures collectives (résidences sociales, pensions de famille, structures médicalisées) (art. 1.3.2)`,
      "Hauteur": `${NICE_HAUTEUR} (art. 2.1.2)`,
      "Implantation par rapport aux voies": `locaux techniques de rassemblement des conteneurs d'ordures ménagères admis nonobstant les emprises de l'OAP Îlots du littoral ; dans les reculs induits, constructions, installations et aménagements admis au-dessus de l'emprise du tramway avec un surplomb au gabarit de 5 m ; toute partie de bâtiment admise en surplomb des voies et emprises publiques ; dans le périmètre SR6 du plan de zonage, toute partie du bâtiment admise en surplomb des voies et emprises publiques, surplombs de l'emprise du tramway au gabarit de 5 m, ${NICE_LIMITE_GRAPHIQUE} ; ${NICE_TREFONDS} (art. 2.1.3.1)`,
      "Implantation par rapport aux limites séparatives": `locaux techniques de rassemblement des conteneurs d'ordures ménagères admis nonobstant les emprises de l'OAP Îlots du littoral ; ${niceReculsLimites()}`,
      "Espaces verts et abords": NICE_ARBRES,
    },
    obligations: [
      O_NICE_T1_T2,
      O_NICE_HAUTEUR,
      O_NICE_FACADE,
      "Les constructions, installations, aménagements et surplombs au-dessus de l'emprise du tramway respecteront un gabarit de 5 m (art. 2.1.3.1)",
      O_NICE_ARBRES,
    ],
  }],
  soutenementsTransport,
];
const AJOUTS_UPA_STATIONNEMENT = [
  [["06088"], {
    dispositions: {
      "Stationnement": `ZAC Grand Arénas et pôle d'échanges multimodal : écoles avec hébergement, 1 place pour 20 unités d'hébergement au moins, mutualisables avec l'équipement ; dans le périmètre SR 15 du plan de zonage, stationnement de l'hébergement, des logements des jeunes, étudiants et seniors et des structures collectives selon les besoins du projet ; vélos dans la ZAC Grand Arénas : 0,75 m² de local par logement de 2 pièces au plus, 1,5 m² au-delà ; ${ST_NICE_VELOS}`,
    },
    obligations: [O_NICE_VELOS],
  }],
  ...stationnementCommun(),
];

const UPA = {
  sens: "zone de projets (sous-zone UPa)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, ${INTERDITS_LISTE}, démontage, découpage ou broyage ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `${OAP_ADMIS.charAt(0).toUpperCase()}${OAP_ADMIS.slice(1)} ; ${ICPE_QUARTIER} ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": "Emplacements réservés pour logements : prescriptions de la liste du document n° 7 ; secteurs à pourcentage de logements sociaux : part de la surface de plancher de logements fixée au tableau de l'article 33 des dispositions générales, nombre de logements arrondi à l'unité supérieure ; un emplacement réservé pour mixité sociale l'emporte sur le périmètre qui le contient (art. 1.3.1 et 1.3.3)",
    "Emprise au sol": "Non réglementée ; dans le secteur UPa1, dispositions de l'OAP Îlots du littoral (art. 2.1.1)",
    "Hauteur": "Non réglementée ; dans le secteur UPa1, dispositions de l'OAP Îlots du littoral (art. 2.1.2)",
    "Implantation par rapport aux voies": `Implantation admise jusqu'à l'alignement d'emprise publique des voies ; dans le secteur UPa1, limites d'implantation du plan de délimitation des emprises de l'OAP Îlots du littoral ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Implantation admise jusqu'en limite séparative ; dans le secteur UPa1, limites d'implantation du plan de délimitation des emprises de l'OAP Îlots du littoral (art. 2.1.3.2)",
    "Aspect extérieur": `Dans la trame verte et bleue, projets conservant ou améliorant la qualité paysagère et limitant les mouvements de terres ; règles de l'article 2.2 écartées si elles contredisent les orientations d'aménagement des opérations ou des ZAC ; ${TOITURES_TERRASSES}, sans réseau ni étanchéité apparents, sol en carrelage ou dallage pas trop clair, autre matériau de qualité ou succulentes hors secteur UPa1 ; ${FACADES} ; hors secteur UPa1, ${COULEURS} ; installations en superstructure de 3 m au plus au-delà de l'égout du toit, regroupées ; climatiseurs non visibles des voies publiques, ni des emprises circulées dans le secteur UPa1 ; ${SOUTENEMENTS_PIERRE} ; ${MUR_BAHUT_TVB} ; ${CLOTURES_COMPOSITION} ; hors secteur UPa1, clôtures remarquables refaites à l'identique, coffrets et boîtes aux lettres encastrés, brise-vues interdits ; ${CLOTURES_FIN} ${ASPECT_REF}`,
    "Espaces verts et abords": `${EV_TVB.charAt(0).toUpperCase()}${EV_TVB.slice(1)} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    O_COURS_D_EAU,
    O_TOITURES,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    "Dans la trame verte et bleue, le pourcentage d'espaces verts sera augmenté de 5 % et 60 % de ces espaces verts seront traités en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(...AJOUTS_UPA_HORS_STATIONNEMENT, ...AJOUTS_UPA_STATIONNEMENT),
};

// Secteur UPa1, zone de projets, secteur de l'OAP Îlots du littoral (tome 3, pages PDF 33 à 43).
const UPA1 = {
  ...UPA,
  sens: "zone de projets, secteur de l'OAP Îlots du littoral (secteur UPa1)",
  dispositions: {
    ...UPA.dispositions,
    "Emprise au sol": "Dispositions de l'OAP Îlots du littoral (art. 2.1.1)",
    "Hauteur": "Dispositions de l'OAP Îlots du littoral (art. 2.1.2)",
    "Implantation par rapport aux voies": `Limites d'implantation du plan de délimitation des emprises de l'OAP Îlots du littoral ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Limites d'implantation du plan de délimitation des emprises de l'OAP Îlots du littoral (art. 2.1.3.2)",
    "Stationnement": "Normes de stationnement de l'OAP Îlots du littoral ; aires de livraison de l'artisanat et du commerce de détail : 1 aire pour 700 m² de surface de plancher (art. 2.5)",
  },
  obligations: [
    "L'emprise au sol, la hauteur et l'implantation des constructions respecteront les dispositions et le plan de délimitation des emprises de l'OAP Îlots du littoral (art. 2.1.1 à 2.1.3)",
    "Le stationnement respectera les normes de l'OAP Îlots du littoral (art. 2.5)",
    "L'artisanat et le commerce de détail compteront une aire de livraison pour 700 m² de surface de plancher (art. 2.5)",
    ...UPA.obligations,
  ],
  communes: communes(...AJOUTS_UPA_HORS_STATIONNEMENT),
};

// Sous-zone UPb, zone de projets (tome 3, pages PDF 44 à 53).
const UPB = {
  sens: "zone de projets (sous-zone UPb)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": `Destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; ${ICPE_QUARTIER} ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; diversité commerciale : dispositions générales (art. 1.3.1, 1.3.3 et 1.3.7)`,
    "Emprise au sol": "Non réglementée, sauf emprise au sol précisée au plan de zonage (art. 2.1.1)",
    "Hauteur": "Non réglementée, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 6 m au moins de la limite d'emprise publique des voies ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 4 m au moins des limites séparatives (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `${EV_TVB.charAt(0).toUpperCase()}${EV_TVB.slice(1)} ; ${COMPOSTAGE} ; sauf précision aux documents graphiques (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "Les constructions se tiendront à 6 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions se tiendront à 4 m au moins des limites séparatives (art. 2.1.3.2)",
    O_COURS_D_EAU,
    O_TOITURES,
    O_SUPERSTRUCTURES,
    O_SOUTENEMENTS_3M,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06059"], {
      dispositions: {
        "Mixité sociale et fonctionnelle": "dans les linéaires commerciaux du plan de zonage, changements de destination interdits sauf vers le commerce de proximité, l'accueil touristique (hébergement et restauration) et les équipements collectifs et services publics (art. 1.3.7)",
        "Hauteur": "hauteur compatible avec l'orientation d'aménagement et de programmation (art. 2.1.2)",
        "Implantation par rapport aux voies": "non réglementée (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "non réglementée (art. 2.1.3.2)",
        "Aspect extérieur": "balcons tolérés, sauf sur les façades à l'alignement de la moyenne corniche (avenue de Verdun), avec 1,2 m de saillie au plus et sur les 2/3 de la longueur de façade au plus ; balcons filants interdits (art. 2.2.3)",
        "Stationnement": "véhicules légers, vélos, deux-roues motorisés et aires de livraison non réglementés (art. 2.5)",
      },
      obligations: [
        "Dans les linéaires commerciaux, un changement de destination ne se fera que vers le commerce de proximité, l'accueil touristique ou les équipements collectifs (art. 1.3.7)",
        "Les balcons ne dépasseront pas 1,2 m de saillie ni les 2/3 de la longueur de la façade, et ne seront pas filants (art. 2.2.3)",
      ],
    }],
    [["06123"], {
      dispositions: {
        "Implantation par rapport aux voies": "dans le périmètre SR2 du plan de zonage, constructions implantées à 5 m de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "tout point de la construction, balcons compris, à une distance des limites au moins égale à sa hauteur diminuée de 4 m, avec 4 m au moins ; implantation en limite admise par adossement à une construction voisine sans baies déjà édifiée en limite, sans dépasser sa hauteur, ou pour une annexe de 30 m² d'emprise au sol et 3 m à l'égout au plus (art. 2.1.3.2)",
        "Aspect extérieur": "fermeture des balcons, loggias et vérandas interdites hors projet architectural d'ensemble ; enrochements cyclopéens interdits ; murs-bahuts limités à 0,60 m ; clôtures pleines admises si elles répondent au caractère des constructions du terrain ou à la nature de l'occupation (art. 2.2.3, 2.2.8 et 2.2.9)",
        "Performance énergétique": "bâtiments collectifs de plus de 9 m de hauteur : niveau BBC amélioré, équivalent à -20 % de la RT 2012 (art. 2.3)",
        "Espaces verts et abords": "dans le triangle Nord des Paluds, 40 % au moins du terrain en espaces verts, dont 20 % en pleine terre (art. 2.4)",
      },
      obligations: [
        "Tout point d'une construction se tiendra des limites séparatives à une distance au moins égale à sa hauteur diminuée de 4 m, avec 4 m au moins (art. 2.1.3.2)",
        "Les bâtiments collectifs de plus de 9 m atteindront le niveau BBC amélioré, équivalent à -20 % de la RT 2012 (art. 2.3)",
        "Dans le triangle Nord des Paluds, 40 % au moins du terrain sera aménagé en espaces verts, dont 20 % en pleine terre (art. 2.4)",
      ],
    }],
    soutenementsTransport,
    ...stationnementCommun(),
  ),
};

// Sous-zone UPbr, zone de projets (tome 3, pages PDF 54 à 61).
const UPBR = {
  sens: "zone de projets (sous-zone UPbr)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": `Dépôts et déversements de matériaux à l'air libre induits par des mouvements de sol non interdits et liés à une opération de construction ou d'aménagement autorisée dans la zone ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `Emplacements réservés pour logements : prescriptions de la liste du document n° 7 ; secteurs à pourcentage de logements sociaux : part de la surface de plancher de logements fixée au tableau du document n° 7, nombre de logements arrondi à l'unité supérieure ; article 33 des dispositions générales applicable (proportion de logements d'une taille minimale) ; opération de plus de 4 logements : 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors logements inclusifs et programmes relevant de l'hébergement (art. 1.3.1 à 1.3.3)`,
    "Emprise au sol": "55 % au plus (art. 2.1.1)",
    "Hauteur": "Cote de 153,75 m NGF à l'égout au plus, sauf hauteur précisée au plan de zonage ; dispositifs solaires, d'énergie renouvelable ou de récupération d'eau admis jusqu'à 3,50 m au-dessus de l'égout, dans les conditions de l'article 2.2 ; garde-corps, acrotères, terrasses végétalisées et brise-vent translucides de moins de 1,70 m, édicules techniques (cages d'ascenseur) et d'accès et pergolas de moins de 2,50 m admis au-dessus de l'égout ; œuvres architecturales non habitables et antennes, coupoles et armoires techniques en toiture non soumises aux règles de hauteur (art. 2.1.2)",
    "Implantation par rapport aux voies": "Implantation libre ; surplombs et enjambements de l'emprise publique admis (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Implantation libre, sous réserve du code civil (art. 2.1.3.2)",
    "Aspect extérieur": `Dans la trame verte et bleue, projets conservant ou améliorant la qualité paysagère et limitant les mouvements de terres ; ${TOITURES_TERRASSES}, réseaux et étanchéités intégrés sans impact paysager, sol en carrelage ou dallage pas trop clair, autre matériau de qualité ou succulentes ; ${FACADES} ; ${COULEURS} ; ${SUPERSTRUCTURES} ; soutènements de 3 m au plus ; ${SOUTENEMENTS_PIERRE} ; ${CLOTURES} ${ASPECT_REF}`,
    "Espaces verts et abords": "Espaces boisés classés soumis aux articles L.113-1 et L.113-2 du code de l'urbanisme ; 40 % au moins du terrain en espaces verts ou paysagers, dont 35 % au moins d'espaces verts ; dans la trame verte et bleue, pourcentage d'espace paysager augmenté de 5 % et 20 % de l'unité foncière en pleine terre ; espaces verts de pleine terre plantés d'un arbre de force 20/25 par tranche de 70 m², toute tranche entamée d'au moins 50 m² comptant, sauf impossibilité démontrée ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales, sauf logement inclusif : 0,5 place par logement inclusif (art. 2.5)",
  },
  obligations: [
    "Une opération de plus de 4 logements comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors logements inclusifs et hébergement (art. 1.3.2)",
    "L'emprise au sol des constructions ne dépassera pas 55 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas la cote de 153,75 m NGF à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les dispositifs d'énergie renouvelable ou de récupération d'eau ne dépasseront pas l'égout du toit de plus de 3,50 m (art. 2.1.2)",
    O_SUPERSTRUCTURES,
    "Les murs de soutènement ne dépasseront pas 3 m (art. 2.2.8)",
    O_CLOTURES,
    "40 % au moins du terrain sera aménagé en espaces verts ou paysagers, dont 35 % au moins d'espaces verts (art. 2.4)",
    "Les espaces verts de pleine terre compteront un arbre de force 20/25 par tranche de 70 m², toute tranche entamée d'au moins 50 m² comptant (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {},
};

// Sous-zone UPc, zone de projets (tome 3, pages PDF 62 à 70).
const UPC = {
  sens: "zone de projets (sous-zone UPc)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": `Destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; habitation liée au gardiennage, au logement de fonction ou au logement des personnes dont la présence est nécessaire ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Cote de 42 m NGF au plus (art. 2.1.2)",
    "Implantation par rapport aux voies": "Implantation admise à l'alignement des voies et emprises publiques ; dans les reculs induits, toute construction, installation ou aménagement admis ; toute partie du bâtiment admise en surplomb des voies et emprises publiques (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Implantation admise jusqu'en limite séparative (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `${EV_TVB.charAt(0).toUpperCase()}${EV_TVB.slice(1)} ; ${COMPOSTAGE} ; sauf précision aux documents graphiques (art. 2.4)`,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'habitation sera liée au gardiennage, au logement de fonction ou au logement des personnes dont la présence est nécessaire (art. 1.2.4)",
    "La hauteur des constructions ne dépassera pas la cote de 42 m NGF (art. 2.1.2)",
    O_TOITURES,
    O_SUPERSTRUCTURES,
    O_SOUTENEMENTS_3M,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes([["06088"], {
    dispositions: {
      "Mixité sociale et fonctionnelle": `${NICE_T1_T2} (art. 1.3.2)`,
      "Hauteur": `${NICE_HAUTEUR} (art. 2.1.2)`,
      "Implantation par rapport aux voies": `${NICE_LIMITE_GRAPHIQUE} ; ${NICE_TREFONDS} (art. 2.1.3.1)`,
      "Implantation par rapport aux limites séparatives": niceReculsLimites(),
      "Aspect extérieur": `${NICE_ENR_FACADES} ; ${NICE_TOITURES}`,
      "Espaces verts et abords": NICE_ARBRES,
    },
    obligations: [O_NICE_T1_T2, O_NICE_HAUTEUR, O_NICE_FACADE, O_NICE_TOITURES, O_NICE_ARBRES],
  }]),
};

// Sous-zone UPd, zone de projets (tome 3, pages PDF 71 à 81).
const UPD = {
  sens: "zone de projets (sous-zone UPd)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": `Destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Cote de 34 m NGF au plus, applicable à tout le terrain en l'absence de bande continue, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Implantation admise à l'alignement des voies et emprises publiques ; ${BANDE_CONTINUE} ; ${COURS_D_EAU} ; ${SURPLOMBS} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Implantation admise jusqu'en limite séparative ; ${LIMITES_BANDE} ; dans un lotissement autorisé, règles appliquées à l'ensemble du lotissement et non lot par lot (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles, sauf précision aux documents graphiques ; pas de part d'espaces verts fixée (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas la cote de 34 m NGF, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    O_COURS_D_EAU,
    O_LIMITES_BANDE,
    O_TOITURES,
    O_SUPERSTRUCTURES,
    O_SOUTENEMENTS_3M,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06088"], {
      dispositions: {
        "Hauteur": `équipements d'intérêt collectif et services publics non réglementés ; ${NICE_HAUTEUR} (art. 2.1.2)`,
        "Implantation par rapport aux voies": `${NICE_RECULS_VOIES_BANDE}, dispositifs enterrés de collecte et d'évacuation des déchets ménagers et leur levage ; ${NICE_LIMITE_GRAPHIQUE} ; ${NICE_TREFONDS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": niceReculsLimites(", escaliers de secours et ascenseurs ajoutés à un bâtiment existant, réseaux d'aspiration et ouvrages de collecte pneumatique des déchets"),
        "Stationnement": ST_NICE_VELOS,
      },
      obligations: [O_NICE_HAUTEUR, O_NICE_FACADE, O_NICE_VELOS],
    }],
    soutenementsTransport,
    ...stationnementCommun(),
  ),
};

// Sous-zone UPf, zone de projets (tome 3, pages PDF 90 à 99).
const UPF = {
  sens: "zone de projets (sous-zone UPf)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": `Destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "25 m au plus, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": "Implantation admise jusqu'à l'alignement d'emprise publique des voies ; dans les reculs induits, toute construction, installation ou aménagement admis ; toute partie du bâtiment admise en surplomb des voies et emprises publiques (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Implantation admise jusqu'en limite séparative ; dans les reculs induits, toute construction, installation ou aménagement admis ; toute partie du bâtiment admise en surplomb des voies et emprises publiques (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles, sauf précision aux documents graphiques ; pas de part d'espaces verts fixée (art. 2.4)",
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 25 m, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    O_TOITURES,
    O_SUPERSTRUCTURES,
    O_SOUTENEMENTS_3M,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06088"], {
      dispositions: {
        "Mixité sociale et fonctionnelle": `${NICE_T1_T2} (art. 1.3.2)`,
        "Hauteur": `${NICE_HAUTEUR} (art. 2.1.2)`,
        "Implantation par rapport aux voies": `${NICE_LIMITE_GRAPHIQUE} ; ${NICE_TREFONDS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": niceReculsLimites(),
        "Stationnement": ST_NICE_VELOS,
      },
      obligations: [O_NICE_T1_T2, O_NICE_HAUTEUR, O_NICE_FACADE, O_NICE_VELOS],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UPg, zone de projets (tome 3, pages PDF 100 à 110) : base du secteur UPg1, seul code du plan.
const AJOUTS_UPG = [
  [["06088"], {
    dispositions: {
      "Mixité sociale et fonctionnelle": `${NICE_T1_T2} (art. 1.3.2)`,
      "Hauteur": `${NICE_HAUTEUR} (art. 2.1.2)`,
      "Implantation par rapport aux voies": `bâtiments admis jusqu'en limite d'espaces publics projetés ; ${NICE_LIMITE_GRAPHIQUE} ; ${NICE_TREFONDS} ; ${NICE_RECULS_VOIES_BANDE}, dispositifs enterrés de collecte et d'évacuation (phrase inachevée au règlement) (art. 2.1.3.1)`,
      "Implantation par rapport aux limites séparatives": niceReculsLimites(),
      "Aspect extérieur": `${NICE_ENR_FACADES} ; ${NICE_TOITURES}`,
      "Espaces verts et abords": NICE_ARBRES,
      "Stationnement": ST_NICE_VELOS,
    },
    obligations: [O_NICE_T1_T2, O_NICE_HAUTEUR, O_NICE_FACADE, O_NICE_TOITURES, O_NICE_ARBRES, O_NICE_VELOS],
  }],
  ...stationnementCommun(),
];

const UPG = {
  sens: "zone de projets (sous-zone UPg)",
  dispositions: {
    "Destinations interdites": INTERDITS,
    "Destinations admises sous conditions": `Destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "19,5 m au plus, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Implantation admise jusqu'en limite des voies et emprises publiques ou en limite d'implantation graphique ; ${BANDE_CONTINUE} ; ${SURPLOMBS} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${LIMITES_BANDE.charAt(0).toUpperCase()}${LIMITES_BANDE.slice(1)} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles ; pas de part d'espaces verts fixée hors du secteur UPg1 (art. 2.4)",
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    O_COURS_D_EAU,
    O_LIMITES_BANDE,
    O_TOITURES,
    O_SUPERSTRUCTURES,
    O_SOUTENEMENTS_3M,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(...AJOUTS_UPG),
};

// Secteur UPg1, zone de projets (tome 3, pages PDF 100 à 110).
const UPG1 = {
  ...UPG,
  sens: "zone de projets (secteur UPg1)",
  dispositions: {
    ...UPG.dispositions,
    "Hauteur": "19,5 m au plus ; sur 30 % au plus du terrain d'assiette du projet, 55 m pour les constructions à destination principale d'habitation ou d'autre hébergement touristique et 35 m pour les constructions à autre destination principale ; sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Espaces verts et abords": "Surfaces libres traitées en espaces verts, d'un seul tenant si possible, sur 25 % au moins du terrain d'assiette du projet ; 15 % au moins du terrain en espaces verts de pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 19,5 m, ni, sur 30 % au plus du terrain d'assiette, 55 m pour l'habitation et l'autre hébergement touristique et 35 m pour les autres destinations (art. 2.1.2)",
    "Les espaces verts couvriront 25 % au moins du terrain d'assiette du projet, dont 15 % au moins du terrain en pleine terre (art. 2.4)",
    ...UPG.obligations,
  ],
  communes: communes(...AJOUTS_UPG),
};

// Sous-zone UPi, zone de projets (tome 3, pages PDF 122 à 131).
const UPI = {
  sens: "zone de projets (sous-zone UPi)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles (sauf à Carros), entrepôts, industries, ${INTERDITS_LISTE}, villages de vacances ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; installations classées liées à la vie quotidienne, sans incommodité anormale pour le voisinage ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "12 m au plus, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m des voies et emprises publiques ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Implantation admise jusqu'en limite séparative (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT.replace("limitant les mouvements de terres ; ", "limitant les mouvements de terres ; règles de l'article 2.2 écartées si elles contredisent les orientations d'aménagement des opérations ou des ZAC ; "),
    "Espaces verts et abords": `${EV_TVB.charAt(0).toUpperCase()}${EV_TVB.slice(1)} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 12 m, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m des voies et emprises publiques (art. 2.1.3.1)",
    O_COURS_D_EAU,
    O_TOITURES,
    O_SUPERSTRUCTURES,
    O_SOUTENEMENTS_3M,
    O_CLOTURES,
    "Dans la trame verte et bleue, le pourcentage d'espaces verts sera augmenté de 5 % et 60 % de ces espaces verts seront traités en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06046"], {
      dispositions: {
        "Emprise au sol": "emprise au sol conforme à l'OAP sectorielle La Manda (art. 2.1.1)",
        "Hauteur": "en outre, hauteur frontale limitée à 12 m (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": "annexes admises en limite séparative, sauf piscines, bassins et plans d'eau, à 3 m au moins (art. 2.1.3.2)",
        "Aspect extérieur": "installations en superstructure de 2,50 m au plus au-delà de l'égout du toit ; enrochements cyclopéens et gabions interdits ; murs-bahuts limités à 0,80 m (art. 2.2.7 à 2.2.9)",
      },
      obligations: [
        "L'emprise au sol des constructions sera conforme à l'OAP sectorielle La Manda (art. 2.1.1)",
        "La hauteur frontale ne dépassera pas 12 m (art. 2.1.2)",
        "Les piscines, bassins et plans d'eau se tiendront à 3 m au moins des limites séparatives (art. 2.1.3.2)",
        "Les installations en superstructure ne dépasseront pas l'égout du toit de plus de 2,50 m (art. 2.2.7)",
      ],
    }],
    [["06033"], {
      dispositions: {
        "Destinations interdites": "les exploitations agricoles et forestières nouvelles ne sont pas interdites, mais la liste interdit toujours les constructions et installations destinées à l'agriculture et à l'exploitation forestière (art. 1.1.3)",
        "Emprise au sol": "20 % au plus, règle appliquée aux lots issus de divisions par exception à l'article R.151-21 du code de l'urbanisme (art. 2.1.1)",
        "Implantation par rapport aux voies": "règle appliquée aux lots issus de divisions par exception à l'article R.151-21 du code de l'urbanisme (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "à 5 m au moins des limites séparatives, règle appliquée aux lots issus de divisions par exception à l'article R.151-21 du code de l'urbanisme (art. 2.1.3.2)",
        "Espaces verts et abords": "20 % au moins du terrain en espaces verts, règle appliquée aux lots issus de divisions par exception à l'article R.151-21 du code de l'urbanisme (art. 2.4)",
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 20 %, y compris lot par lot en cas de division (art. 2.1.1)",
        "Les constructions se tiendront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
        "20 % au moins de la superficie du terrain sera aménagée en espaces verts (art. 2.4)",
      ],
    }],
    [["06122"], {
      dispositions: {
        "Hauteur": "en outre, hauteur frontale limitée à 15 m ; sur 20 % de l'emprise au plus, 15 m à l'égout et 18 m de hauteur frontale ; dispositifs solaires, d'énergie renouvelable ou de récupération d'eau admis jusqu'à 3,50 m au-dessus de l'égout (art. 2.1.2)",
        "Implantation par rapport aux voies": "opérations d'aménagement d'ensemble : implantation admise jusqu'en limite des voies et emprises publiques (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "constructions sur les limites séparatives ou à une distance au moins égale à la moitié de leur hauteur, avec 5 m au moins (art. 2.1.3.2)",
        "Aspect extérieur": "murs-bahuts limités à 0,70 m (art. 2.2.9)",
      },
      obligations: [
        "La hauteur frontale ne dépassera pas 15 m, ni 18 m sur les 20 % de l'emprise où la hauteur à l'égout peut atteindre 15 m (art. 2.1.2)",
        "Les constructions s'implanteront sur les limites séparatives ou à une distance au moins égale à la moitié de leur hauteur, avec 5 m au moins (art. 2.1.3.2)",
        "Les murs-bahuts des clôtures ne dépasseront pas 0,70 m (art. 2.2.9)",
      ],
    }],
    ...stationnementCommun({
      visiteursSaintJeannet: true,
      colomars: [
        "logements : 1 place par tranche entamée de 50 m² de surface de plancher, 1 place par logement au moins ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)",
        "Chaque logement disposera d'une place par tranche entamée de 50 m² de surface de plancher, et d'une place au moins (art. 2.5)",
      ],
    }),
  ),
};

export const ZONES = { UPa: UPA, UPa1: UPA1, UPb: UPB, UPbr: UPBR, UPc: UPC, UPd: UPD, UPf: UPF, UPg1: UPG1, UPi: UPI };
