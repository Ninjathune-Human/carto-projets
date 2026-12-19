// Règlement écrit du PLUm, tome 3 : fiches des secteurs des zones d'activités économiques UZ (UZa1 à UZa9 sauf
// UZa6, UZb1 à UZb7, UZd2 à UZd4) et de la sous-zone UZe, rédigées comme celles de app/reglements-plum.js
// (modèle et usage : app/reglements.js). UZa6, UZc et UZd1 ont leur fiche dans app/reglements-plum.js.
// Chaque secteur a son propre chapitre dans le tome : les bases UZA, UZB et UZD (non exportées) ne portent que ce
// que leurs secteurs ont en commun.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, COURS_D_EAU, TOITURES_TERRASSES,
  O_OAP, O_COMPOSTAGE, O_PLUVIAL, O_COURS_D_EAU,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06020": "La Bollène-Vésubie", "06021": "Bonson", "06025": "Le Broc", "06027": "Cagnes-sur-Mer",
  "06032": "Cap-d'Ail", "06033": "Carros", "06034": "Castagniers", "06046": "Colomars", "06060": "Falicon",
  "06064": "Gattières", "06065": "La Gaude", "06066": "Gilette", "06088": "Nice", "06103": "Roquebillière",
  "06109": "La Roquette-sur-Var", "06114": "Saint-André-de-la-Roche", "06117": "Saint-Blaise", "06122": "Saint-Jeannet",
  "06123": "Saint-Laurent-du-Var", "06127": "Saint-Martin-Vésubie", "06144": "La Tour", "06147": "Tourrette-Levens",
  "06149": "La Trinité", "06157": "Vence",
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

const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// Destinations interdites (art. 1.1).
const EXPLOITATIONS = "exploitations agricoles et forestières nouvelles";
const HABITAT = "habitat que l'article 1.2 n'admet pas";
const HOTELS = "hôtels et autres hébergements touristiques";
const ICPE_INTERDITES = "installations classées soumises à autorisation ou à déclaration que l'article 1.2 n'admet pas";
const DEPOTS_ETC = "dépôts de véhicules, dépôts et déversements de matériaux à l'air libre et dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, terrains de camping et de caravaning, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée";
const BANDE = "affouillements de plus de 3 m en bordure des voies repérées par une bande de couleur aux documents graphiques, sur 20 m à partir de la largeur actuelle ou future de la voie";
const VALLONS = "le long des vallons repérés au plan de zonage, toutes constructions et installations dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe du vallon naturel ou canalisé, même couvert";
/** Liste d'interdits séparés par des virgules, puis compléments séparés par « ; ». */
const interdits = (liste, ...complements) => `${majuscule(liste.join(", "))}${complements.map((c) => ` ; ${c}`).join("")} ; ${RISQUES_ET_BRUIT} (art. 1.1)`;
const TOUT_SAUF_1_2 = `Toutes constructions et installations que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`;

// Destinations admises sous conditions (art. 1.2).
const GARDIENNAGE = "habitation liée et nécessaire au gardiennage du site, de 80 m² de surface de plancher au plus";
const ICPE = "installations classées sans nuisance pour le voisinage et intégrées à l'environnement urbain du secteur";
const OAP = "destinations compatibles avec les orientations d'aménagement et de programmation du PLUm";
const DEPOTS_ADMIS = "dépôts et déversements de matériaux à l'air libre induits par des mouvements de sol non interdits et liés à une opération autorisée dans la zone";
const DECHETS = "dépôts de matériaux liés au service d'intérêt collectif de traitement des déchets";
const BUREAUX_COMMERCE = "bureaux liés et nécessaires aux activités commerciales";
const STOCKAGE = "aires de stockage nécessaires aux activités et intégrées au bâtiment principal par une structure couverte";
const ADMIS_STD = [GARDIENNAGE, ICPE, OAP, DEPOTS_ADMIS, DECHETS];
const admis = (...items) => `${majuscule(items.join(" ; "))} ; ${NAPPE_DU_VAR}, matériaux déversés contrôlés par un organisme spécialisé ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`;

// Volumétrie et implantation (art. 2.1).
const hauteur = (h) => `${h} à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)`;
const A8 = "10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement";
const PISCINES_VOIES = "piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin";
const PISCINES_LIMITES = "piscines à 3 m au moins, comptés depuis le bassin";
/** Implantation par rapport aux voies : règle propre au secteur, puis exceptions (piscines si le secteur les admet). */
const voies = (regle, piscines = true) => `${regle} ; ${A8}${piscines ? ` ; ${PISCINES_VOIES}` : ""} ; ${COURS_D_EAU} (art. 2.1.3.1)`;
const limites = (regle, piscines = true) => `${regle}${piscines ? ` ; ${PISCINES_LIMITES}` : ""} (art. 2.1.3.2)`;
const RETRAIT_5 = "À 5 m au moins de la limite d'emprise publique des voies";
const RETRAIT_8 = "À 8 m au moins de la limite d'emprise publique des voies";
const LIMITE_OU_5 = "En limite séparative ou à 5 m au moins";
const A_5 = "À 5 m au moins des limites séparatives";

// Qualité urbaine et architecturale (art. 2.2).
const ASPECT_DEBUT = `Expression architecturale contemporaine admise si elle s'harmonise avec le bâti et le paysage, mouvements de sol réduits au strict minimum ; dans la trame verte et bleue, qualité paysagère conservée ou améliorée et topographie respectée ; annexes et locaux techniques intégrés au bâti principal ou au paysage ; façades secondaires traitées comme les principales ; ${TOITURES_TERRASSES.charAt(0).toLowerCase()}${TOITURES_TERRASSES.slice(1)}, sans réseau ni étanchéité apparents ; caissons de volets invisibles de l'extérieur ; blanc pur interdit en grande surface, imitations de matériaux interdites ; installations en superstructure de 3 m au plus au-dessus de l'égout, regroupées et peu visibles de l'espace public ; soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins, en pierre ou enduits, enrochements cyclopéens interdits hors projet paysager ; dans la zone 4 de la trame verte et bleue, mur-bahut de 0,50 m au plus avec ouvertures pour la petite faune`;
const CLOTURES_UZ = "ailleurs, clôtures discrètes en haie vive, en grille ou grillage doublé d'une haie, ou en mur-bahut de 0,50 m au plus surmonté d'une grille, hauteur totale de 2 m au plus, portails de 2,50 m au plus, coffrets et boîtes aux lettres encastrés, brise-vues interdits, clôtures remarquables refaites à l'identique, clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, des équipements scolaires et de petite enfance et filets pare-ballons jusqu'à 5 m, murs antibruit au-delà de 2,50 m admis avec un traitement de qualité, murs-bahuts proscrits le long des cours d'eau, clôtures transparentes le long des voies et espaces publics";
const BASSINS = "bassins de piscine ni blancs ni bleu vif";
const NON_REFLECHISSANTS = "toitures et bardages en matériaux non réfléchissants";
const BARRES_A_NEIGE = "dans les communes à fort taux d'enneigement, barres à neige sur les toitures dont la pente s'ouvre sur les voies";
/** Aspect extérieur : `clotures` si le chapitre détaille les clôtures, puis compléments propres au secteur. */
const aspect = (clotures, ...complements) => `${ASPECT_DEBUT}${clotures ? ` ; ${CLOTURES_UZ}` : ""}${complements.map((c) => ` ; ${c}`).join("")} ; ${BASSINS} (art. 2.2 et cahier de prescriptions architecturales)`;

// Espaces verts (art. 2.4).
const TVB_PLUS_5 = "pourcentage d'espaces verts augmenté de 5 % dans la trame verte et bleue, où 60 % de ces espaces verts sont en pleine terre, de préférence en continuité des espaces verts existants";
const COMPOSTAGE = "dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles";
const EV_COMPOSTAGE = `${majuscule(COMPOSTAGE)} ; pas de part d'espaces verts fixée (art. 2.4)`;
const espacesVerts = (pct) => `${pct} au moins du terrain en espaces verts, ${TVB_PLUS_5} ; ${COMPOSTAGE} (art. 2.4)`;
const EV_ARBRES = `10 m² de pleine terre au moins par arbre de moyen et grand développement ; ${TVB_PLUS_5} ; ${COMPOSTAGE} (art. 2.4)`;

const PERFORMANCE = "Exigences des dispositions générales (art. 2.3)";
const STATIONNEMENT = "Normes des dispositions générales ; spécificités locales par commune (art. 2.5)";

// Obligations communes.
const O_A8 = `Les constructions se tiendront à ${A8} (art. 2.1.3.1)`;
const O_PISCINES = "Les piscines se tiendront à 3 m au moins de la limite des emprises publiques des voies et des limites séparatives, comptés depuis le bassin (art. 2.1.3.1 et 2.1.3.2)";
const O_VALLONS = "Aucune construction ni installation ne sera admise dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés au plan de zonage (art. 1.1.3)";
const O_GARDIENNAGE = "Une habitation ne sera admise que liée et nécessaire au gardiennage du site, avec 80 m² de surface de plancher au plus (art. 1.2.4)";
const O_SUPERSTRUCTURES = "Les installations en superstructure ne dépasseront pas l'égout du toit de plus de 3 m (art. 2.2)";
const O_CLOTURES = "La hauteur totale des clôtures, mur-bahut de 0,50 m au plus compris, ne dépassera pas 2 m, et celle des portails 2,50 m (art. 2.2)";
const oHauteur = (h) => `La hauteur des constructions ne dépassera pas ${h} à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)`;
const oEmprise = (pct) => `L'emprise au sol des constructions ne dépassera pas ${pct} (art. 2.1.1)`;
const oVoies = (d) => `Les constructions s'implanteront à ${d} au moins de la limite d'emprise publique des voies (art. 2.1.3.1)`;
const oEspacesVerts = (pct) => `${pct} au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue, où 60 % de ces espaces verts seront en pleine terre (art. 2.4)`;
const O_A_5 = "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)";
const O_LIMITE_OU_5 = "Les constructions s'implanteront en limite séparative ou à 5 m au moins (art. 2.1.3.2)";

// Spécificités locales de Nice (art. 2.1.2, 2.1.3, 2.4 et 2.5).
const NICE_HAUTEUR_DEBUT = "dépassement de 2 m au plus des hauteurs autorisées pour des motifs d'architecture et d'harmonie avec les bâtiments existants en bordure de voie ; dispositifs solaires, d'énergie renouvelable ou de récupération d'eau admis en superstructure jusqu'à 3,50 m au-dessus de l'égout du toit, dans les conditions de l'article 2.2";
const NICE_HAUTEUR_FIN = "travaux conservatoires, de sécurité, de protection et de mise en valeur admis sur la partie existante qui dépasse la hauteur, de même que cheminées, acrotères, garde-corps et adaptations architecturales mineures ; ces dispositions ne s'appliquent pas là où le plan de zonage précise une hauteur";
/** Hauteur à Nice ; `armoires` si les armoires techniques de téléphonie mobile sont limitées à 3,50 m, `tcsp` si les soutènements d'un transport en site propre sont exemptés. */
const niceHauteur = ({ armoires = false, tcsp = false } = {}) => `${NICE_HAUTEUR_DEBUT}${armoires ? " ; armoires techniques des antennes de téléphonie mobile admises en superstructure jusqu'à 3,50 m au-dessus de l'égout, dans les conditions de l'article 2.2" : ""} ; œuvres architecturales non habitables, équipements publics, superstructures techniques (édicules d'ascenseur, caissons, gaines), antennes et coupoles, antennes de téléphonie mobile${armoires ? "" : " et leurs armoires techniques"}, ouvrages techniques des services publics non soumis aux règles de hauteur ; ${NICE_HAUTEUR_FIN}${tcsp ? " ; murs de soutènement rendus nécessaires par un transport urbain en site propre non soumis aux règles de hauteur" : ""} (art. 2.1.2)`;
const NICE_LIMITE_VOIE = "bâtiments admis jusqu'à la limite de l'emprise publique ou de la voie existante, de la voie future si un emplacement réservé de voirie figure au plan de zonage, de la marge de recul graphique ou de la limite d'implantation graphique en trait continu rouge";
const NICE_RECULS_VOIES = "dans les reculs induits : infrastructures techniques de voirie, locaux techniques et industriels des administrations publiques, accès et dalles de couverture réduits au strict minimum sans remettre en cause la dominante paysagère, modénatures, balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,5 m, aires de conteneurs d'ordures ménagères, isolation thermique extérieure de 30 cm au plus, dispositifs enterrés de collecte des déchets et leur levage ; retrait supplémentaire des volumes d'habitat, hors annexes, de 10 m le long de la pénétrante du Paillon et de l'autoroute A8, de 8 m le long de leurs bretelles d'accès et de 5 m le long de la voie Pierre Mathis et de ses accès ; les équipements publics peuvent surplomber ou enjamber les voies, emprises publiques et reculs, occuper leur tréfonds ou être réalisés sous les viaducs, leurs points d'appui pouvant être réalisés dans les voies sous réserve de sécurité et de circulation ; en surplomb des voies et emprises publiques : balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,5 m, marquises de 3,50 m, travaux de mise en valeur des bâtiments protégés (art. L.151-19), locaux techniques et industriels des administrations publiques";
const NICE_RECULS_LIMITES = "dans les reculs induits : dispositifs solaires, d'énergie renouvelable ou de récupération d'eau, débords de toiture et modénatures à 5 m du sol au moins, balcons, oriels et saillies de 1,60 m au plus, parkings en sous-sol, accès réduits au strict minimum, murs de soutènement, locaux techniques et industriels des administrations publiques, aires de conteneurs d'ordures ménagères au niveau de la voie et végétalisées, isolation thermique extérieure de 30 cm au plus";
const NICE_BANDE = "bande continue de 22 m comptée depuis la limite d'implantation, augmentée de 40 cm en cas d'isolation thermique extérieure : bâtiments et sous-sols admis jusqu'aux limites, parties de plus de 6 m à l'égout non implantées en limite en retrait de 6 m ; hors de la bande : bâtiments et parties de moins de 6 m à l'égout et sous-sols admis jusqu'aux limites, parties de plus de 6 m à l'égout à 6 m au moins";
const NICE_6M = "bâtiments et installations de 6 m de hauteur au plus admis jusqu'aux limites ; parties de plus de 6 m à l'égout en limite si la façade latérale ne dépasse pas 22 m de longueur, sinon à 6 m au moins";
const NICE_ARBRES = "espaces verts de pleine terre plantés d'un arbre de force 20/25 par tranche de 70 m², toute tranche entamée de 50 m² au moins comptant, sauf impossibilité démontrée (art. 2.4)";
const NICE_VELOS = "vélos : 1 place par habitation destinée à l'hébergement, 2 places par habitation destinée au logement (art. 2.5)";
const O_NICE_RETRAIT = "À Nice, les volumes destinés à l'habitat se tiendront en retrait supplémentaire de 10 m de la pénétrante du Paillon et de l'autoroute A8, de 8 m de leurs bretelles d'accès et de 5 m de la voie Pierre Mathis, hors annexes (art. 2.1.3.1)";
const O_NICE_6M = "Les parties de bâtiment de plus de 6 m à l'égout s'implanteront en limite séparative si la façade latérale ne dépasse pas 22 m, sinon à 6 m au moins des limites (art. 2.1.3.2)";
const O_NICE_BANDE = "Hors de la bande continue de 22 m, les parties de bâtiment de plus de 6 m à l'égout se tiendront à 6 m au moins des limites séparatives (art. 2.1.3.2)";
const O_NICE_ARBRES = "Les espaces verts de pleine terre seront plantés d'un arbre de force 20/25 par tranche de 70 m² (art. 2.4)";
const O_NICE_VELOS = "Toute habitation destinée au logement disposera de 2 places de stationnement vélo, et toute habitation destinée à l'hébergement d'une place (art. 2.5)";

/** Ajout de Nice : `hauteur` (options de niceHauteur), `limiteVoie`, `limites` ("bande" ou "6m"), `arbres`, `velos`. */
function nice({ hauteur: h = {}, limiteVoie = false, limites: l = "6m", arbres = false, velos = false } = {}) {
  return [["06088"], {
    dispositions: {
      "Hauteur": niceHauteur(h),
      "Implantation par rapport aux voies": `${limiteVoie ? `${NICE_LIMITE_VOIE} ; ` : ""}${NICE_RECULS_VOIES} (art. 2.1.3.1)`,
      "Implantation par rapport aux limites séparatives": `${l === "bande" ? NICE_BANDE : NICE_6M} ; ${NICE_RECULS_LIMITES} (art. 2.1.3.2)`,
      ...(arbres ? { "Espaces verts et abords": NICE_ARBRES } : {}),
      ...(velos ? { "Stationnement": NICE_VELOS } : {}),
    },
    obligations: [O_NICE_RETRAIT, l === "bande" ? O_NICE_BANDE : O_NICE_6M, ...(arbres ? [O_NICE_ARBRES] : []), ...(velos ? [O_NICE_VELOS] : [])],
  }];
}

// Spécificités locales de stationnement (art. 2.5).
const GROUPE_60 = ["06065", "06060", "06066", "06109", "06025", "06114", "06117", "06147", "06006", "06021", "06034", "06122"];
const ST_GROUPE_60 = "véhicules légers : logements, 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerce et activités de service, 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_GROUPE_60 = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
const ST_SAINT_ANDRE = "la règle des logements s'applique aussi aux changements de destination vers le logement (art. 2.5)";
const ST_SAINT_JEANNET = "opérations de plusieurs lots à bâtir ou logements : 1 place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)";
const O_ST_SAINT_JEANNET = "Une opération de plusieurs lots à bâtir ou logements comptera une place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)";
const ST_CARROS = "logements : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_CARROS = "Chaque logement disposera de 2 places de stationnement au moins (art. 2.5)";
const ST_COLOMARS = "logements : 1 place par logement plus 1 place par tranche entamée de 50 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)";
const O_ST_COLOMARS = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 50 m² de surface de plancher (art. 2.5)";
const ST_COLOMARS_TRANCHE = "logements : 1 place par tranche entamée de 50 m² de surface de plancher, 1 place par logement au moins ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)";
const O_ST_COLOMARS_TRANCHE = "Chaque logement disposera d'une place de stationnement par tranche entamée de 50 m² de surface de plancher, et d'une place au moins (art. 2.5)";
const ST_GATTIERES = "bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher ; logements : 1 place par tranche entamée de 60 m², 2 places de 60 à 120 m², 3 places de 120 à 180 m², au-delà de 180 m² 1 place par logement plus 1 place par tranche entamée de 60 m², 1 place par logement au moins en tout état de cause (art. 2.5)";
const O_ST_GATTIERES = "Le nombre de places de stationnement ne sera jamais inférieur à une place par logement (art. 2.5)";
const ST_GATTIERES_VISITEURS = "opérations de plusieurs lots à bâtir ou logements : places visiteurs égales à 7 % du nombre total de places réalisées (art. 2.5)";
const O_ST_GATTIERES_VISITEURS = "Une opération de plusieurs lots à bâtir ou logements comptera des places visiteurs égales à 7 % du nombre total de places réalisées (art. 2.5)";
const ST_SLV = "logements : 2 places au moins par logement, plus 1 place visiteur par tranche de 5 lots ou 5 logements, hors logements locatifs sociaux ; vélos : local de 2 m² par logement à l'intérieur du périmètre vélo, de 1 m² à l'extérieur (art. 2.5)";
const O_ST_SLV = "Chaque logement disposera de 2 places de stationnement au moins, plus une place visiteur par tranche de 5 lots ou 5 logements hors logements locatifs sociaux (art. 2.5)";
const ST_VENCE = "logements : 1 place par logement de moins de 60 m² de surface de plancher, 2 places par logement de 60 m² ou plus, 2 places au plus par logement ; bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires (art. 2.5)";
const O_ST_VENCE = "Chaque logement de 60 m² de surface de plancher ou plus disposera de 2 places de stationnement, les autres d'une place (art. 2.5)";
const ST_TRINITE = "bureaux et commerce de détail : 1 place par tranche de 40 m² de surface de plancher ; artisanat et activités ne relevant pas des autres destinations : 1 place par tranche de 100 m² ; deux-roues motorisés et vélos : 1 place par tranche de 150 m² pour ces deux catégories (art. 2.5)";
const ST_TRINITE_HOTELS = "hôtels et autres hébergements touristiques : 1 place pour 2 chambres, et 1 place de deux-roues motorisés ou vélos pour 4 chambres (art. 2.5)";
const O_ST_TRINITE = "Les bureaux et commerces de détail disposeront d'une place de stationnement par tranche de 40 m² de surface de plancher, et l'artisanat d'une place par tranche de 100 m² (art. 2.5)";
const ST_SAINT_BLAISE = "habitation : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const ST_LE_BROC = "logements : 2 places par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_DEUX_PLACES = "Chaque logement disposera de 2 places de stationnement (art. 2.5)";
const ST_SAINT_MARTIN = "nombre de places correspondant aux besoins du projet (art. 2.5)";
const ST_SLV_RESTAURATION = "restauration : 1 place pour 50 m² de surface de plancher ; vélos des commerces et activités de service : nombre correspondant aux besoins du projet ; deux-roues motorisés de la restauration : 1 place pour 140 m² de surface de plancher (art. 2.5)";

/**
 * Ajouts de stationnement des communes citées à l'article 2.5 : la liste commune (Vence, groupe des 12 communes à
 * 60 m², Gattières, Carros, Colomars, Saint-Laurent-du-Var), corrigée par les options du chapitre.
 */
function stationnement({ horsGroupe = [], gattieres = true, saintAndre = false, saintJeannet = false, gattieresVisiteurs = false,
  colomarsTranche = false, trinite = false, triniteHotels = false, saintBlaise = false, leBroc = false, saintMartin = false,
  slvRestauration = false } = {}) {
  const groupe = GROUPE_60.filter((c) => !horsGroupe.includes(c));
  return [
    [["06157"], { dispositions: { "Stationnement": ST_VENCE }, obligations: [O_ST_VENCE] }],
    [groupe, { dispositions: { "Stationnement": ST_GROUPE_60 }, obligations: [O_ST_GROUPE_60] }],
    ...(saintAndre ? [[["06114"], { dispositions: { "Stationnement": ST_SAINT_ANDRE } }]] : []),
    ...(saintJeannet ? [[["06122"], { dispositions: { "Stationnement": ST_SAINT_JEANNET }, obligations: [O_ST_SAINT_JEANNET] }]] : []),
    ...(leBroc ? [[["06025"], { dispositions: { "Stationnement": ST_LE_BROC }, obligations: [O_ST_DEUX_PLACES] }]] : []),
    ...(gattieres ? [[["06064"], { dispositions: { "Stationnement": ST_GATTIERES }, obligations: [O_ST_GATTIERES] }]] : []),
    ...(gattieresVisiteurs ? [[["06064"], { dispositions: { "Stationnement": ST_GATTIERES_VISITEURS }, obligations: [O_ST_GATTIERES_VISITEURS] }]] : []),
    [["06033"], { dispositions: { "Stationnement": ST_CARROS }, obligations: [O_ST_CARROS] }],
    colomarsTranche
      ? [["06046"], { dispositions: { "Stationnement": ST_COLOMARS_TRANCHE }, obligations: [O_ST_COLOMARS_TRANCHE] }]
      : [["06046"], { dispositions: { "Stationnement": ST_COLOMARS }, obligations: [O_ST_COLOMARS] }],
    ...(trinite ? [[["06149"], { dispositions: { "Stationnement": triniteHotels ? `${ST_TRINITE} ; ${ST_TRINITE_HOTELS}` : ST_TRINITE }, obligations: [O_ST_TRINITE] }]] : []),
    ...(saintBlaise ? [[["06117"], { dispositions: { "Stationnement": ST_SAINT_BLAISE }, obligations: [O_ST_DEUX_PLACES] }]] : []),
    ...(saintMartin ? [[["06127"], { dispositions: { "Stationnement": ST_SAINT_MARTIN } }]] : []),
    [["06123"], { dispositions: { "Stationnement": slvRestauration ? `${ST_SLV} ; ${ST_SLV_RESTAURATION}` : ST_SLV }, obligations: [O_ST_SLV] }],
  ];
}

// Spécificités locales partagées par plusieurs chapitres.
const CARROS_R151_21 = "par exception à l'article R. 151-21 du code de l'urbanisme, règle appliquée aux lots issus de divisions";
const CARROS_COURS_D_EAU = "dans les cours d'eau de la trame verte et bleue, recul de 10 m de l'axe et de 5 m des berges";
const LA_GAUDE_ANNEXES = "emprise au sol de chaque annexe limitée à 40 m² (art. 2.1.1)";
const LA_GAUDE_VOIES = "constructions à 5 m de la limite d'emprise publique des voies ou de la marge de recul graphique (art. 2.1.3.1)";
const SLV_EXTENSION = "en cas d'extension, de reconstruction, de surélévation ou de changement de destination d'une construction existante implantée avec des retraits différents, implantation différente admise sans gêne pour la sécurité publique et avec une bonne intégration dans le paysage urbain";
const SLV_PISCINES = "piscines à 5 m au moins de la limite des emprises publiques des voies";
const slvFacades = (article) => `fermeture des balcons, création de loggias ou de vérandas interdites hors projet architectural d'ensemble (art. ${article})`;
const SLV_CLOTURES = "murs-bahuts de 0,60 m au plus ; clôtures pleines admises si elles répondent au caractère des constructions du terrain ou à une utilité tenant à la nature de l'occupation";
const SLV_COMMERCES = "commerces de détail de 500 m² de surface de plancher au plus ; au-delà dans une opération d'aménagement d'ensemble portée par une orientation d'aménagement et de programmation, surface des commerces correspondant aux besoins de l'opération (art. 1.2.4)";
const SLV_EMPRISE_70_40 = "70 % au plus pour les constructions d'industrie et d'entrepôts, 40 % au plus pour les autres (art. 2.1.1)";
const TRINITE_DEPOTS = "dépôts et déversements de matériaux à l'air libre, totalement interdits (art. 1.2.4)";
const TRINITE_STOCKAGE = "aires de stockage nécessaires aux activités autorisées, intégrées à une structure couverte (art. 1.2.4)";
const TRINITE_FACADES = "aucune façade en bardage métallique ; façades sur les voies ouvertes à la circulation automobile composées d'au moins deux matériaux nobles (pierre, acier, bois, béton, façade maçonnée enduite, verre) (art. 2.2.3)";
const TRINITE_TOITURES = "toitures à 2 pans au moins, couvertes de tuiles (art. 2.2.4)";
const TRINITE_ABORDS = "dans les espaces paysagers des bords de voie repérés au document graphique, seuls le stationnement automobile sans vocation commerciale et les ouvrages techniques des services publics sont admis ; 50 % au moins de ces espaces maintenus en espaces verts plantés d'un arbre de haute tige par 50 m² d'emprise, sans occupation, stationnement ni artificialisation (art. 2.4)";
const O_TRINITE_ABORDS = "À La Trinité, 50 % au moins des espaces paysagers des bords de voie resteront en espaces verts plantés d'un arbre de haute tige par 50 m² (art. 2.4)";
const COLOMARS_ICPE_EXTENSION = "installations classées d'activités économiques autres que le stockage, la manutention et le conditionnement des ferrailles, de déchets ou de produits incompatibles avec un voisinage résidentiel, rendues compatibles avec les milieux avoisinants ; extension mesurée des habitations existantes (art. 1.2.4)";
const COLOMARS_TOITURES = "tous matériaux de couverture intégrés à l'environnement, sauf brillants et réfléchissants ; toitures-terrasses admises si elles sont végétalisées (art. 2.2.4)";
const VENCE_SOUTENEMENTS = "murs de soutènement de 2,50 m au plus (art. 2.2.8)";
const SAINT_JEANNET_POLYGONES = "constructions dans les polygones d'implantation des documents graphiques";
const SAINT_JEANNET_MURS_BAHUTS = "murs-bahuts limités à 0,70 m (art. 2.2.10)";
const SAINT_JEANNET_MURS_BAHUTS_229 = "murs-bahuts limités à 0,70 m (art. 2.2.9)";
// Dispositions générales, art. 41 : marge de recul propre aux vallons de Saint-Jeannet en zone UZa.
const SAINT_JEANNET_VALLONS_UZA = [["06122"], {
  dispositions: {
    "Implantation par rapport aux voies": "marge de recul de 5 m comptée depuis le haut de berge de tous les vallons ; toute construction, sous-sol, saillie et clôtures comprises, y est interdite, hors ouvrages de limitation du risque d'inondation, de confortement des berges maintenant ou augmentant la section d'écoulement, de franchissement des voies et réseaux associés, de rejet d'eaux pluviales et ouvrages publics des plages et des débouchés en mer (art. 41 des dispositions générales)",
  },
  obligations: ["À Saint-Jeannet, toute construction, sous-sol, saillie et clôture se tiendra à 5 m au moins du haut de berge des vallons (art. 41 des dispositions générales)"],
}];

// Base des secteurs UZa (sous-zone UZa, zone d'activités mixte).
const UZA = {
  sens: "zones d'activités économiques, zone d'activités mixte",
  dispositions: {
    "Destinations admises sous conditions": admis(...ADMIS_STD),
    "Performance énergétique": PERFORMANCE,
    "Stationnement": STATIONNEMENT,
  },
};

// Secteur UZa1, zones d'activités économiques, zone d'activités mixte (tome 3, pages PDF 347 à 356).
const UZA1 = {
  sens: `${UZA.sens} (secteur UZa1)`,
  dispositions: {
    ...UZA.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, "industries", "commerce de détail", DEPOTS_ETC], BANDE, VALLONS),
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": hauteur("21,5 m"),
    "Implantation par rapport aux voies": voies("Non réglementée"),
    "Implantation par rapport aux limites séparatives": limites("En limite séparative ou à 6 m au moins"),
    "Aspect extérieur": aspect(false),
    "Espaces verts et abords": espacesVerts("15 %"),
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    O_VALLONS,
    oHauteur("21,5 m"),
    O_A8,
    "Les constructions s'implanteront en limite séparative ou à 6 m au moins (art. 2.1.3.2)",
    O_PISCINES,
    O_COURS_D_EAU,
    O_SUPERSTRUCTURES,
    oEspacesVerts("15 %"),
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    nice({ limites: "bande", arbres: true, velos: true }),
    SAINT_JEANNET_VALLONS_UZA,
    ...stationnement(),
  ),
};

// Secteur UZa2, zones d'activités économiques, zone d'activités mixte (tome 3, pages PDF 357 à 367).
const UZA2 = {
  sens: `${UZA.sens} (secteur UZa2)`,
  dispositions: {
    ...UZA.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, HOTELS, DEPOTS_ETC], VALLONS),
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": hauteur("18 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_5),
    "Implantation par rapport aux limites séparatives": limites(A_5),
    "Aspect extérieur": aspect(true),
    "Espaces verts et abords": espacesVerts("10 %"),
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    O_VALLONS,
    oHauteur("18 m"),
    oVoies("5 m"),
    O_A8,
    O_A_5,
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    oEspacesVerts("10 %"),
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06033"], {
      dispositions: {
        "Destinations interdites": "commerces de gros et de détail de plus de 1000 m² de surface de plancher (art. 1.1.3)",
        "Destinations admises sous conditions": "installations classées soumises à déclaration, enregistrement ou autorisation, hors autorisation avec servitude ; entrepôts liés aux activités autorisées dans la zone, sans danger pour le voisinage (entreposage de gaz inflammable interdit par exemple) (art. 1.2.4)",
        "Emprise au sol": `${CARROS_R151_21} (art. 2.1.1)`,
        "Implantation par rapport aux voies": `${CARROS_COURS_D_EAU} ; ${CARROS_R151_21} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${CARROS_R151_21} (art. 2.1.3.2)`,
        "Aspect extérieur": "enrochements cyclopéens interdits (art. 2.2.8)",
        "Espaces verts et abords": `${CARROS_R151_21} (art. 2.4)`,
      },
      obligations: ["Dans les cours d'eau de la trame verte et bleue, les constructions se tiendront à 10 m de l'axe et à 5 m des berges (art. 2.1.3.1)"],
    }],
    [["06065"], {
      dispositions: {
        "Destinations interdites": "industries (art. 1.1.3)",
        "Emprise au sol": LA_GAUDE_ANNEXES,
        "Hauteur": "17 m à l'égout ; hauteur frontale des annexes de 4 m au plus (art. 2.1.2)",
        "Implantation par rapport aux voies": LA_GAUDE_VOIES,
        "Espaces verts et abords": "30 % au moins du terrain en espaces verts (art. 2.4)",
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 17 m à l'égout, et la hauteur frontale des annexes 4 m (art. 2.1.2)",
        "30 % au moins du terrain sera aménagé en espaces verts (art. 2.4)",
      ],
    }],
    [["06123"], {
      dispositions: {
        "Emprise au sol": "75 % au plus (art. 2.1.1)",
        "Aspect extérieur": `${slvFacades("2.2.3")} ; ${SLV_CLOTURES} (art. 2.2.9)`,
        "Espaces verts et abords": "part d'espaces verts non réglementée (art. 2.4)",
      },
      obligations: ["L'emprise au sol des constructions ne dépassera pas 75 % (art. 2.1.1)"],
    }],
    nice(),
    SAINT_JEANNET_VALLONS_UZA,
    ...stationnement(),
  ),
};

// Secteur UZa3, zones d'activités économiques, zone d'activités mixte (tome 3, pages PDF 368 à 376).
const UZA3 = {
  sens: `${UZA.sens} (secteur UZa3)`,
  dispositions: {
    ...UZA.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, HOTELS, DEPOTS_ETC]),
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": hauteur("15 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_8),
    "Implantation par rapport aux limites séparatives": limites(LIMITE_OU_5),
    "Aspect extérieur": aspect(true),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    oHauteur("15 m"),
    oVoies("8 m"),
    O_A8,
    O_LIMITE_OU_5,
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06122"], {
      dispositions: {
        "Destinations interdites": "piscines (art. 1.1.3)",
        "Emprise au sol": "70 % au plus (art. 2.1.1)",
        "Implantation par rapport aux voies": `${SAINT_JEANNET_POLYGONES} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${SAINT_JEANNET_POLYGONES} (art. 2.1.3.2)`,
        "Aspect extérieur": `seules les superstructures indispensables, souches de cheminées, conduits de fumée et de ventilation admis au-delà du plan de toiture ; antennes, paraboles et climatiseurs interdits en façade (art. 2.2.8) ; ${SAINT_JEANNET_MURS_BAHUTS}`,
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 70 % (art. 2.1.1)",
        "Les constructions s'implanteront dans les polygones d'implantation des documents graphiques (art. 2.1.3)",
      ],
    }],
    [["06114"], {
      dispositions: {
        "Destinations admises sous conditions": "constructions et installations liées à l'hôtel et aux autres hébergements touristiques (art. 1.2.4)",
        "Implantation par rapport aux voies": "recul indiqué au plan de zonage (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "4 m au moins des limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "passerelles au-dessus des voies ouvertes à la circulation admises si elles sont nécessaires aux activités admises et respectent les règlements de voirie et le gabarit routier (art. 2.2.2)",
      },
      obligations: [
        "Les constructions respecteront le recul indiqué au plan de zonage et se tiendront à 4 m au moins des limites séparatives (art. 2.1.3)",
      ],
    }],
    SAINT_JEANNET_VALLONS_UZA,
    ...stationnement({ saintAndre: true, saintJeannet: true }),
  ),
};

// Secteur UZa4, zones d'activités économiques, zone d'activités mixte (tome 3, pages PDF 377 à 387).
const UZA4 = {
  sens: `${UZA.sens} (secteur UZa4)`,
  dispositions: {
    ...UZA.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, HOTELS, DEPOTS_ETC], VALLONS, "piscines"),
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": hauteur("15 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_5, false),
    "Implantation par rapport aux limites séparatives": limites(LIMITE_OU_5, false),
    "Aspect extérieur": aspect(true),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    O_VALLONS,
    oEmprise("50 %"),
    oHauteur("15 m"),
    oVoies("5 m"),
    O_A8,
    O_LIMITE_OU_5,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06149"], {
      dispositions: {
        "Destinations interdites": TRINITE_DEPOTS,
        "Destinations admises sous conditions": TRINITE_STOCKAGE,
        "Emprise au sol": "70 % au plus (art. 2.1.1)",
        "Espaces verts et abords": TRINITE_ABORDS,
      },
      obligations: ["L'emprise au sol des constructions ne dépassera pas 70 % (art. 2.1.1)", O_TRINITE_ABORDS],
    }],
    [["06157"], {
      dispositions: { "Hauteur": "10 m à l'égout, plus un niveau en attique de 2,5 m de hauteur au plus, en retrait de 3 m au moins du nu de la façade (art. 2.1.2)" },
      obligations: ["La hauteur des constructions ne dépassera pas 10 m à l'égout, l'attique éventuel ne dépassant pas 2,5 m et se tenant à 3 m au moins en retrait de la façade (art. 2.1.2)"],
    }],
    nice({ velos: true }),
    SAINT_JEANNET_VALLONS_UZA,
    ...stationnement({ trinite: true }),
  ),
};

// Secteur UZa5, zones d'activités économiques, zone d'activités mixte (tome 3, pages PDF 388 à 397).
const UZA5 = {
  sens: `${UZA.sens} (secteur UZa5)`,
  dispositions: {
    ...UZA.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, HOTELS, DEPOTS_ETC], "piscines"),
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": hauteur("12 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_5, false),
    "Implantation par rapport aux limites séparatives": limites(LIMITE_OU_5, false),
    "Aspect extérieur": aspect(true),
    "Espaces verts et abords": EV_ARBRES,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    oEmprise("50 %"),
    oHauteur("12 m"),
    oVoies("5 m"),
    O_A8,
    O_LIMITE_OU_5,
    O_COURS_D_EAU,
    O_CLOTURES,
    "Toute plantation d'arbre de moyen et grand développement disposera de 10 m² de pleine terre au moins (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06149"], {
      dispositions: {
        "Destinations interdites": `commerces de détail et commerces de gros de plus de 1000 m² de surface de plancher (art. 1.1.3) ; ${TRINITE_DEPOTS}`,
        "Destinations admises sous conditions": `${TRINITE_STOCKAGE} ; ${COLOMARS_ICPE_EXTENSION}`,
        "Emprise au sol": "non réglementée (art. 2.1.1)",
        "Aspect extérieur": `${TRINITE_FACADES} ; ${TRINITE_TOITURES}`,
        "Espaces verts et abords": TRINITE_ABORDS,
      },
      obligations: [O_TRINITE_ABORDS, "Les toitures auront 2 pans au moins et seront couvertes de tuiles (art. 2.2.4)"],
    }],
    [["06144"], {
      dispositions: {
        "Destinations admises sous conditions": "dans le périmètre de l'orientation d'aménagement et de programmation La Condamine, constructions d'habitation respectant cette orientation (art. 1.2.4)",
        "Emprise au sol": "75 % au plus (art. 2.1.1)",
        "Implantation par rapport aux voies": "implantation également admise à l'alignement de la limite d'emprise publique des voies (art. 2.1.3.1)",
      },
      obligations: ["L'emprise au sol des constructions ne dépassera pas 75 % (art. 2.1.1)"],
    }],
    [["06046"], {
      dispositions: {
        "Destinations admises sous conditions": COLOMARS_ICPE_EXTENSION,
        "Aspect extérieur": COLOMARS_TOITURES,
      },
      obligations: ["Les toitures-terrasses seront végétalisées (art. 2.2.4)"],
    }],
    [["06064"], {
      dispositions: {
        "Emprise au sol": "non réglementée (art. 2.1.1)",
        "Aspect extérieur": "30 % de la façade donnant sur la RD 6202bis et sa bretelle de dégagement composés d'au moins deux matériaux nobles (verre, pierre, éléments maçonnés enduits, béton lissé ou acier) (art. 2.2.3) ; toitures-terrasses admises si elles sont végétalisées (art. 2.2.4)",
      },
      obligations: [
        "30 % de la façade donnant sur la RD 6202bis et sa bretelle de dégagement seront composés d'au moins deux matériaux nobles (art. 2.2.3)",
        "Les toitures-terrasses seront végétalisées (art. 2.2.4)",
      ],
    }],
    [["06066"], { dispositions: { "Emprise au sol": "non réglementée (art. 2.1.1)" } }],
    [["06103"], {
      dispositions: {
        "Emprise au sol": "60 % au plus (art. 2.1.1)",
        "Hauteur": "9,50 m à l'égout (art. 2.1.2)",
      },
      obligations: ["L'emprise au sol des constructions ne dépassera pas 60 % et leur hauteur 9,50 m à l'égout (art. 2.1.1 et 2.1.2)"],
    }],
    SAINT_JEANNET_VALLONS_UZA,
    ...stationnement({ horsGroupe: ["06117"], gattieresVisiteurs: true, colomarsTranche: true, trinite: true, saintBlaise: true }),
  ),
};

// Secteur UZa7, zones d'activités économiques, zone d'activités mixte (tome 3, pages PDF 408 à 417).
const UZA7 = {
  sens: `${UZA.sens} (secteur UZa7)`,
  dispositions: {
    ...UZA.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, HOTELS, DEPOTS_ETC]),
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": hauteur("9 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_5),
    "Implantation par rapport aux limites séparatives": limites("En limite séparative ou à une distance au moins égale à H/2, H étant la hauteur de la construction à l'égout"),
    "Aspect extérieur": aspect(true, BARRES_A_NEIGE, NON_REFLECHISSANTS),
    "Espaces verts et abords": `${majuscule(TVB_PLUS_5)} ; ${COMPOSTAGE} (art. 2.4)`,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    oHauteur("9 m"),
    oVoies("5 m"),
    O_A8,
    "Les constructions s'implanteront en limite séparative ou à une distance au moins égale à H/2, H étant la hauteur à l'égout (art. 2.1.3.2)",
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06032"], {
      dispositions: {
        "Emprise au sol": "30 % au plus (art. 2.1.1)",
        "Hauteur": "9 m à l'égout ; 7 m à l'égout à l'entrée ouest de la ville, le long de l'avenue du 3 Septembre ; hauteur frontale de 10 m au plus (art. 2.1.2)",
        "Implantation par rapport aux voies": "dans la bande de 20 m représentée au plan de zonage le long de la moyenne et de la basse corniche, comptée depuis la limite de la voie ou de l'emprise publique, linéaire de façade de 12 m au plus (art. 2.2.2)",
        "Espaces verts et abords": "50 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 30 % (art. 2.1.1)",
        "La hauteur frontale des constructions ne dépassera pas 10 m (art. 2.1.2)",
        "Dans la bande d'ordonnancement de 20 m, le linéaire de façade ne dépassera pas 12 m (art. 2.2.2)",
        "50 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
      ],
    }],
    [["06065"], { dispositions: { "Emprise au sol": LA_GAUDE_ANNEXES } }],
    [["06123"], {
      dispositions: {
        "Destinations admises sous conditions": SLV_COMMERCES,
        "Emprise au sol": SLV_EMPRISE_70_40,
        "Implantation par rapport aux voies": `${SLV_PISCINES} ; ${SLV_EXTENSION} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${SLV_EXTENSION} (art. 2.1.3.2)`,
        "Aspect extérieur": `${slvFacades("2.2.4")} ; ${SLV_CLOTURES} (art. 2.2.10)`,
        "Espaces verts et abords": "20 % au moins du terrain en espaces verts (art. 2.4)",
      },
      obligations: [
        "L'emprise au sol ne dépassera pas 70 % pour les constructions d'industrie et d'entrepôts, 40 % pour les autres (art. 2.1.1)",
        "Les piscines se tiendront à 5 m au moins de la limite des emprises publiques des voies (art. 2.1.3.1)",
        "20 % au moins du terrain sera aménagé en espaces verts (art. 2.4)",
      ],
    }],
    [["06127"], {
      dispositions: {
        "Destinations admises sous conditions": "dépôts de matériaux liés aux équipements d'intérêt collectif et services publics (art. 1.2.4)",
        "Hauteur": "10 m à l'égout, mesurés depuis le terrain fini (art. 2.1.2)",
        "Implantation par rapport aux voies": "implantation également admise jusqu'à l'alignement de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Aspect extérieur": "les règles de conservation de la topographie dans la trame verte et bleue et de limitation des mouvements de sol ne s'appliquent pas (art. 2.2 et 2.2.1)",
      },
      obligations: ["La hauteur des constructions ne dépassera pas 10 m à l'égout, mesurés depuis le terrain fini (art. 2.1.2)"],
    }],
    SAINT_JEANNET_VALLONS_UZA,
    ...stationnement({ saintMartin: true }),
  ),
};

// Secteur UZa8, zones d'activités économiques, zone d'activités mixte (tome 3, pages PDF 418 à 426).
const UZA8 = {
  sens: `${UZA.sens} (secteur UZa8)`,
  dispositions: {
    ...UZA.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, HOTELS, DEPOTS_ETC]),
    "Emprise au sol": "25 % au plus (art. 2.1.1)",
    "Hauteur": hauteur("9 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_8),
    "Implantation par rapport aux limites séparatives": limites(A_5),
    "Aspect extérieur": aspect(true, BARRES_A_NEIGE, NON_REFLECHISSANTS),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    oEmprise("25 %"),
    oHauteur("9 m"),
    oVoies("8 m"),
    O_A8,
    O_A_5,
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06065"], {
      dispositions: {
        "Emprise au sol": LA_GAUDE_ANNEXES,
        "Hauteur": "hauteur frontale des annexes de 4 m au plus (art. 2.1.2)",
        "Implantation par rapport aux voies": LA_GAUDE_VOIES,
      },
      obligations: ["La hauteur frontale des annexes ne dépassera pas 4 m (art. 2.1.2)"],
    }],
    SAINT_JEANNET_VALLONS_UZA,
    ...stationnement({ horsGroupe: ["06034"] }),
  ),
};

// Secteur UZa9, zones d'activités économiques, zone d'activités mixte (tome 3, pages PDF 427 à 435).
const UZA9 = {
  sens: `${UZA.sens} (secteur UZa9)`,
  dispositions: {
    ...UZA.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, HOTELS, DEPOTS_ETC]),
    "Emprise au sol": "20 % au plus (art. 2.1.1)",
    "Hauteur": hauteur("7 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_5),
    "Implantation par rapport aux limites séparatives": limites("À 4 m au moins des limites séparatives"),
    "Aspect extérieur": aspect(true, BARRES_A_NEIGE, NON_REFLECHISSANTS),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    oEmprise("20 %"),
    oHauteur("7 m"),
    oVoies("5 m"),
    O_A8,
    "Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)",
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06020"], {
      dispositions: {
        "Aspect extérieur": "balcons filants interdits (art. 2.2.4) ; baies obturées par des volets développants pleins (sans écharpe) ou à lames (art. 2.2.6) ; seules les cheminées (conduit de fumée ou ventilation) admises au-delà du plan de toiture (art. 2.2.8)",
      },
      obligations: ["Les baies seront obturées par des volets développants pleins, sans écharpe, ou à lames (art. 2.2.6)"],
    }],
    SAINT_JEANNET_VALLONS_UZA,
    ...stationnement({ gattieres: false }),
  ),
};

// Base des secteurs UZb (sous-zone UZb, zone d'activités industrielles et artisanales).
const UZB = {
  sens: "zones d'activités économiques, zone d'activités industrielles et artisanales",
  dispositions: {
    "Destinations admises sous conditions": admis(...ADMIS_STD),
    "Performance énergétique": PERFORMANCE,
    "Stationnement": STATIONNEMENT,
  },
};

// Secteur UZb1, zones d'activités économiques, zone d'activités industrielles et artisanales (tome 3, pages PDF
// 436 à 443).
const UZB1 = {
  sens: `${UZB.sens} (secteur UZb1)`,
  dispositions: {
    ...UZB.dispositions,
    "Destinations interdites": TOUT_SAUF_1_2,
    "Destinations admises sous conditions": admis(
      "équipements d'intérêt collectif et services publics des sous-destinations locaux techniques et industriels des administrations publiques et assimilés, équipements de superstructure tels que les ouvrages des parcs de stationnement, installations et équipements nécessaires aux activités d'EDF",
      GARDIENNAGE, ICPE, OAP, "affouillements et exhaussements liés à une opération autorisée dans la zone", DEPOTS_ADMIS, DECHETS,
    ),
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": voies(RETRAIT_5),
    "Implantation par rapport aux limites séparatives": limites(A_5),
    "Aspect extérieur": aspect(true, NON_REFLECHISSANTS),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    "Seuls seront admis les équipements d'intérêt collectif et services publics énumérés à l'article 1.2.4, le logement de gardiennage et les installations et dépôts admis sous conditions (art. 1.1.3 et 1.2.4)",
    O_GARDIENNAGE,
    oVoies("5 m"),
    O_A8,
    O_A_5,
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06021"], {
      dispositions: { "Aspect extérieur": "toitures-terrasses interdites (art. 2.2.5)" },
      obligations: ["Aucune toiture-terrasse ne sera réalisée (art. 2.2.5)"],
    }],
    ...stationnement(),
  ),
};

// Secteur UZb2, zones d'activités économiques, zone d'activités industrielles et artisanales (tome 3, pages PDF
// 444 à 453).
const UZB2 = {
  sens: `${UZB.sens} (secteur UZb2)`,
  dispositions: {
    ...UZB.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, DEPOTS_ETC], VALLONS),
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "21,50 m à l'égout, sauf hauteur précisée au plan de zonage ; non réglementée pour les locaux techniques des administrations publiques et assimilés (art. 2.1.2)",
    "Implantation par rapport aux voies": voies("Non réglementée"),
    "Implantation par rapport aux limites séparatives": limites(A_5),
    "Aspect extérieur": aspect(true, NON_REFLECHISSANTS),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    O_VALLONS,
    oHauteur("21,50 m"),
    O_A8,
    O_A_5,
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    nice({ hauteur: { tcsp: true }, limiteVoie: true, velos: true }),
    ...stationnement(),
  ),
};

// Secteur UZb3, zones d'activités économiques, zone d'activités industrielles et artisanales (tome 3, pages PDF
// 454 à 462).
const UZB3 = {
  sens: `${UZB.sens} (secteur UZb3)`,
  dispositions: {
    ...UZB.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, "commerces de détail et commerces de gros", DEPOTS_ETC]),
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": hauteur("18 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_5),
    "Implantation par rapport aux limites séparatives": limites(A_5),
    "Aspect extérieur": aspect(true, NON_REFLECHISSANTS),
    "Espaces verts et abords": espacesVerts("20 %"),
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    oHauteur("18 m"),
    oVoies("5 m"),
    O_A8,
    O_A_5,
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    oEspacesVerts("20 %"),
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06033"], {
      dispositions: {
        "Emprise au sol": `${CARROS_R151_21} (art. 2.1.1)`,
        "Implantation par rapport aux voies": `${CARROS_COURS_D_EAU} ; ${CARROS_R151_21} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${CARROS_R151_21} (art. 2.1.3.2)`,
        "Aspect extérieur": "antennes et climatiseurs interdits sur les façades vues depuis l'espace public (art. 2.2.8) ; enrochements cyclopéens et gabions interdits (art. 2.2.9)",
        "Espaces verts et abords": `${CARROS_R151_21} (art. 2.4)`,
      },
      obligations: [
        "Dans les cours d'eau de la trame verte et bleue, les constructions se tiendront à 10 m de l'axe et à 5 m des berges (art. 2.1.3.1)",
        "Les antennes et climatiseurs ne seront pas posés sur les façades vues depuis l'espace public (art. 2.2.8)",
      ],
    }],
    ...stationnement({ horsGroupe: ["06025"], leBroc: true }),
  ),
};

// Secteur UZb4, zones d'activités économiques, zone d'activités industrielles et artisanales (tome 3, pages PDF
// 463 à 473).
const UZB4 = {
  sens: `${UZB.sens} (secteur UZb4)`,
  dispositions: {
    ...UZB.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, DEPOTS_ETC]),
    "Emprise au sol": "75 % au plus (art. 2.1.1)",
    "Hauteur": hauteur("18 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_5),
    "Implantation par rapport aux limites séparatives": limites(A_5),
    "Aspect extérieur": aspect(true),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    oEmprise("75 %"),
    oHauteur("18 m"),
    oVoies("5 m"),
    O_A8,
    O_A_5,
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06157"], {
      dispositions: {
        "Destinations interdites": "commerces de détail et commerces de gros (art. 1.1.3)",
        "Hauteur": "9 m à l'égout ; hauteur frontale de 12 m au plus avec un retrait de 3 m par rapport au nu de la façade ; 12 m à l'égout au plus pour les équipements publics (art. 2.1.2)",
        "Aspect extérieur": VENCE_SOUTENEMENTS,
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 9 m à l'égout et 12 m de hauteur frontale (art. 2.1.2)",
        "Les murs de soutènement ne dépasseront pas 2,50 m (art. 2.2.8)",
      ],
    }],
    nice({ hauteur: { armoires: true }, limiteVoie: true, velos: true }),
    ...stationnement(),
  ),
};

// Secteur UZb5, zones d'activités économiques, zone d'activités industrielles et artisanales (tome 3, pages PDF
// 474 à 483).
const UZB5 = {
  sens: `${UZB.sens} (secteur UZb5)`,
  dispositions: {
    ...UZB.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, DEPOTS_ETC], "piscines"),
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": hauteur("12 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_8, false),
    "Implantation par rapport aux limites séparatives": limites(LIMITE_OU_5, false),
    "Aspect extérieur": aspect(true),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    oEmprise("50 %"),
    oHauteur("12 m"),
    oVoies("8 m"),
    O_A8,
    O_LIMITE_OU_5,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06149"], {
      dispositions: {
        "Destinations interdites": `commerces de gros et commerces de détail de plus de 1000 m² de surface de plancher (art. 1.1.3) ; ${TRINITE_DEPOTS}`,
        "Destinations admises sous conditions": TRINITE_STOCKAGE,
        "Emprise au sol": "non réglementée (art. 2.1.1)",
        "Implantation par rapport aux voies": "5 m au moins de la limite d'emprise publique des voies ; 20 m au moins de l'alignement de l'autoroute A8, sauf pour les unités foncières situées en dessous de l'autoroute (art. 2.1.3.1)",
        "Aspect extérieur": `${TRINITE_FACADES} ; ${TRINITE_TOITURES}`,
        "Espaces verts et abords": TRINITE_ABORDS,
      },
      obligations: [
        "Les constructions se tiendront à 20 m au moins de l'alignement de l'autoroute A8, sauf unités foncières situées en dessous de l'autoroute (art. 2.1.3.1)",
        O_TRINITE_ABORDS,
      ],
    }],
    [["06046"], {
      dispositions: {
        "Destinations admises sous conditions": "extension mesurée des habitations existantes (art. 1.2.4)",
        "Aspect extérieur": COLOMARS_TOITURES,
      },
      obligations: ["Les toitures-terrasses seront végétalisées (art. 2.2.4)"],
    }],
    [["06034"], {
      dispositions: {
        "Emprise au sol": "40 % au plus pour les constructions destinées à l'aménagement de la scierie (art. 2.1.1)",
        "Hauteur": "hauteur frontale de 15 m au plus (art. 2.1.2)",
        "Aspect extérieur": "toitures à 2 pans au moins, inclinés à environ 30 % (art. 2.2.4)",
      },
      obligations: ["La hauteur frontale des constructions ne dépassera pas 15 m (art. 2.1.2)"],
    }],
    [["06122"], { dispositions: { "Destinations interdites": "piscines (art. 1.1.3)", "Aspect extérieur": SAINT_JEANNET_MURS_BAHUTS_229 } }],
    ...stationnement({ saintJeannet: true, colomarsTranche: true, trinite: true, triniteHotels: true }),
  ),
};

// Secteur UZb6, zones d'activités économiques, zone d'activités industrielles et artisanales (tome 3, pages PDF
// 484 à 493).
const UZB6 = {
  sens: `${UZB.sens} (secteur UZb6)`,
  dispositions: {
    ...UZB.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, DEPOTS_ETC]),
    "Emprise au sol": "60 % au plus (art. 2.1.1)",
    "Hauteur": hauteur("10 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_5),
    "Implantation par rapport aux limites séparatives": limites(LIMITE_OU_5),
    "Aspect extérieur": aspect(true),
    "Espaces verts et abords": EV_ARBRES,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    oEmprise("60 %"),
    oHauteur("10 m"),
    oVoies("5 m"),
    O_A8,
    O_LIMITE_OU_5,
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    "Toute plantation d'arbre de moyen et grand développement disposera de 10 m² de pleine terre au moins (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06157"], {
      dispositions: {
        "Destinations interdites": "commerces de détail et commerces de gros (art. 1.1.3)",
        "Hauteur": "9 m à l'égout ; hauteur frontale de 12 m au plus, avec un dernier étage en retrait de 3 m par rapport au nu de la façade ; 12 m à l'égout au plus pour les équipements publics (art. 2.1.2)",
        "Aspect extérieur": VENCE_SOUTENEMENTS,
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 9 m à l'égout et 12 m de hauteur frontale (art. 2.1.2)",
        "Les murs de soutènement ne dépasseront pas 2,50 m (art. 2.2.8)",
      ],
    }],
    [["06123"], {
      dispositions: {
        "Destinations interdites": "commerces de détail (art. 1.1.3)",
        "Emprise au sol": "70 % de l'unité foncière au plus pour les constructions d'industrie et d'entrepôts, 40 % au plus pour les autres (art. 2.1.1)",
        "Hauteur": "9 m à l'égout (art. 2.1.2)",
        "Implantation par rapport aux voies": `${SLV_PISCINES} ; ${SLV_EXTENSION} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${SLV_EXTENSION} (art. 2.1.3.2)`,
        "Aspect extérieur": `${slvFacades("2.2.3")} ; ${SLV_CLOTURES} (art. 2.2.9)`,
        "Espaces verts et abords": "20 % au moins du terrain en espaces verts (art. 2.4)",
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 9 m à l'égout (art. 2.1.2)",
        "Les piscines se tiendront à 5 m au moins de la limite des emprises publiques des voies (art. 2.1.3.1)",
        "20 % au moins du terrain sera aménagé en espaces verts (art. 2.4)",
      ],
    }],
    ...stationnement(),
  ),
};

// Secteur UZb7, zones d'activités économiques, zone d'activités industrielles et artisanales (tome 3, pages PDF
// 494 à 503).
const UZB7 = {
  sens: `${UZB.sens} (secteur UZb7)`,
  dispositions: {
    ...UZB.dispositions,
    "Destinations interdites": interdits([EXPLOITATIONS, HABITAT, DEPOTS_ETC], VALLONS),
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": hauteur("9 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_8),
    "Implantation par rapport aux limites séparatives": limites("En limite séparative ou à une distance au moins égale à H/2, H étant la hauteur à l'égout"),
    "Aspect extérieur": aspect(false),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    O_VALLONS,
    oHauteur("9 m"),
    oVoies("8 m"),
    O_A8,
    "Les constructions s'implanteront en limite séparative ou à une distance au moins égale à H/2, H étant la hauteur à l'égout (art. 2.1.3.2)",
    O_PISCINES,
    O_COURS_D_EAU,
    O_SUPERSTRUCTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06117"], {
      dispositions: { "Hauteur": "12 m à l'égout (art. 2.1.2)" },
      obligations: ["La hauteur des constructions ne dépassera pas 12 m à l'égout (art. 2.1.2)"],
    }],
    nice({ limiteVoie: true, velos: true }),
    ...stationnement({ horsGroupe: ["06117"], saintAndre: true, saintBlaise: true }),
  ),
};

// Base des secteurs UZd (sous-zone UZd, zone d'activités tertiaires).
const UZD = {
  sens: "zones d'activités économiques, zone d'activités tertiaires",
  dispositions: {
    "Destinations admises sous conditions": admis(GARDIENNAGE, BUREAUX_COMMERCE, ICPE, OAP, DEPOTS_ADMIS, DECHETS, STOCKAGE),
    "Performance énergétique": PERFORMANCE,
    "Stationnement": STATIONNEMENT,
  },
};
const INTERDITS_UZD = [EXPLOITATIONS, "industrie", HABITAT, ICPE_INTERDITES, DEPOTS_ETC];
const O_BUREAUX = "Les bureaux ne seront admis que liés et nécessaires aux activités commerciales (art. 1.2.4)";

// Secteur UZd2, zones d'activités économiques, zone d'activités tertiaires (tome 3, pages PDF 525 à 535).
const UZD2 = {
  sens: `${UZD.sens} (secteur UZd2)`,
  dispositions: {
    ...UZD.dispositions,
    "Destinations interdites": interdits(INTERDITS_UZD, "piscines"),
    "Emprise au sol": "75 % au plus (art. 2.1.1)",
    "Hauteur": hauteur("18 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_5, false),
    "Implantation par rapport aux limites séparatives": limites(A_5, false),
    "Aspect extérieur": aspect(true),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    O_BUREAUX,
    oEmprise("75 %"),
    oHauteur("18 m"),
    oVoies("5 m"),
    O_A8,
    O_A_5,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06149"], {
      dispositions: {
        "Destinations interdites": TRINITE_DEPOTS,
        "Destinations admises sous conditions": TRINITE_STOCKAGE,
        "Hauteur": "12 m à l'égout (art. 2.1.2)",
        "Aspect extérieur": TRINITE_FACADES,
        "Espaces verts et abords": TRINITE_ABORDS,
      },
      obligations: ["La hauteur des constructions ne dépassera pas 12 m à l'égout (art. 2.1.2)", O_TRINITE_ABORDS],
    }],
    [["06027"], {
      dispositions: {
        "Emprise au sol": "non réglementée (art. 2.1.1)",
        "Implantation par rapport aux voies": "constructions à 25 m de l'axe du terre-plein central de l'avenue des Alpes (art. 2.1.3.1)",
      },
      obligations: ["Les constructions s'implanteront à 25 m de l'axe du terre-plein central de l'avenue des Alpes (art. 2.1.3.1)"],
    }],
    nice({ limiteVoie: true, velos: true }),
    ...stationnement({ trinite: true, triniteHotels: true }),
  ),
};

// Secteur UZd3, zones d'activités économiques, zone d'activités tertiaires (tome 3, pages PDF 536 à 545).
const UZD3 = {
  sens: `${UZD.sens} (secteur UZd3)`,
  dispositions: {
    ...UZD.dispositions,
    "Destinations interdites": interdits(INTERDITS_UZD, VALLONS),
    "Emprise au sol": "40 % au plus (art. 2.1.1)",
    "Hauteur": hauteur("12 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_8),
    "Implantation par rapport aux limites séparatives": limites(A_5),
    "Aspect extérieur": aspect(true, "multiplication d'ouvertures de taille différente évitée"),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    O_BUREAUX,
    O_VALLONS,
    oEmprise("40 %"),
    oHauteur("12 m"),
    oVoies("8 m"),
    O_A8,
    O_A_5,
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06123"], {
      dispositions: {
        "Destinations admises sous conditions": SLV_COMMERCES,
        "Emprise au sol": "75 % au plus (art. 2.1.1)",
        "Hauteur": "dans le polygone d'implantation A du plan graphique, 18 m à l'égout, jusqu'à 23 m sur 20 % au plus du polygone pour les édicules techniques et les installations renforçant l'éclairage naturel, les qualités bioclimatiques ou les économies d'énergie ; dans le polygone B, 23 m à l'égout, jusqu'à 28 m édicules compris sur 50 % au plus du polygone, dans les limites des servitudes aéronautiques (art. 2.1.2)",
        "Implantation par rapport aux voies": `constructions dans les polygones d'implantation du document graphique ; ${SLV_PISCINES} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": "constructions dans les polygones d'implantation du document graphique (art. 2.1.3.2)",
        "Aspect extérieur": `${SLV_CLOTURES} (art. 2.2.9)`,
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 75 % (art. 2.1.1)",
        "La hauteur à l'égout ne dépassera pas 18 m dans le polygone A et 23 m dans le polygone B, hors dépassements admis sur une part du polygone (art. 2.1.2)",
        "Les constructions s'implanteront dans les polygones d'implantation du document graphique (art. 2.1.3)",
      ],
    }],
    [["06122"], {
      dispositions: {
        "Destinations interdites": "piscines (art. 1.1.3)",
        "Aspect extérieur": `balcons de 10 m de longueur au plus (art. 2.2.3) ; antennes, paraboles et climatiseurs visibles depuis l'espace public interdits (art. 2.2.7) ; murs-bahuts limités à 0,70 m (art. 2.2.9)`,
      },
      obligations: ["Les balcons ne dépasseront pas 10 m de longueur (art. 2.2.3)"],
    }],
    ...stationnement({ saintJeannet: true, slvRestauration: true }),
  ),
};

// Secteur UZd4, zones d'activités économiques, zone d'activités tertiaires (tome 3, pages PDF 546 à 554).
const UZD4 = {
  sens: `${UZD.sens} (secteur UZd4)`,
  dispositions: {
    ...UZD.dispositions,
    "Destinations interdites": interdits(INTERDITS_UZD),
    "Emprise au sol": "30 % au plus (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, jusqu'à 9 m sur 50 % au plus de l'emprise des constructions, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": voies(RETRAIT_5),
    "Implantation par rapport aux limites séparatives": limites(A_5),
    "Aspect extérieur": aspect(true),
    "Espaces verts et abords": EV_COMPOSTAGE,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    O_BUREAUX,
    oEmprise("30 %"),
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, ni 9 m sur plus de 50 % de leur emprise, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    oVoies("5 m"),
    O_A8,
    O_A_5,
    O_PISCINES,
    O_COURS_D_EAU,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06122"], { dispositions: { "Aspect extérieur": SAINT_JEANNET_MURS_BAHUTS_229 } }],
    ...stationnement({ saintJeannet: true }),
  ),
};

// Sous-zone UZe, zones d'activités économiques, zone destinée à l'extraction des matériaux (tome 3, pages PDF 555
// à 560).
const UZE = {
  sens: "zones d'activités économiques, zone destinée à l'extraction des matériaux (sous-zone UZe)",
  dispositions: {
    "Destinations interdites": `Tous les usages, affectations des sols, activités, destinations et sous-destinations que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": admis(
      "équipements d'intérêt collectif et services publics des sous-destinations locaux techniques et industriels des administrations publiques et équipements de superstructure",
      GARDIENNAGE, "constructions et installations nécessaires à l'exploitation des carrières", ICPE, OAP, DEPOTS_ADMIS, DECHETS,
      "affouillements et exhaussements liés à une opération autorisée ou à l'exploitation de la carrière",
    ),
    "Emprise au sol": "10 % au plus (art. 2.1.1)",
    "Hauteur": hauteur("7 m"),
    "Implantation par rapport aux voies": voies(RETRAIT_5),
    "Implantation par rapport aux limites séparatives": limites(A_5),
    "Aspect extérieur": "Dans la trame verte et bleue, qualité paysagère du site conservée ou améliorée, topographie et profil existants respectés pour minimiser les mouvements de terre ; dans la zone 4 de la trame verte et bleue, mur-bahut des clôtures de 0,50 m au plus, avec ouvertures et aspérités, l'ensemble laissant passer la petite faune (art. 2.2)",
    "Espaces verts et abords": EV_COMPOSTAGE,
    "Performance énergétique": PERFORMANCE,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    "Seules seront admises les constructions et installations nécessaires à l'exploitation des carrières, les équipements et les installations énumérés à l'article 1.2.4 (art. 1.1.3 et 1.2.4)",
    O_GARDIENNAGE,
    oEmprise("10 %"),
    oHauteur("7 m"),
    oVoies("5 m"),
    O_A8,
    O_A_5,
    O_PISCINES,
    O_COURS_D_EAU,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(...stationnement()),
};

export const ZONES = {
  UZa1: UZA1, UZa2: UZA2, UZa3: UZA3, UZa4: UZA4, UZa5: UZA5, UZa7: UZA7, UZa8: UZA8, UZa9: UZA9,
  UZb1: UZB1, UZb2: UZB2, UZb3: UZB3, UZb4: UZB4, UZb5: UZB5, UZb6: UZB6, UZb7: UZB7,
  UZd2: UZD2, UZd3: UZD3, UZd4: UZD4, UZe: UZE,
};
