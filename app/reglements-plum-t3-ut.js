// Règlement écrit du PLUm, tome 3 (mise en compatibilité de la ligne 5 du tramway) : fiches des sous-zones UTa,
// UTb, UTc, UTd, UTe, UTf, UTg, UTh, UTj, UTk et des secteurs UTm1 à UTm8 (zone d'hôtel et autre hébergement
// touristique), rédigées comme celles de app/reglements-plum.js (modèle et usage : app/reglements.js). UTi et
// UTl, absentes du plan de zonage, n'ont pas de fiche ; la sous-zone UTm n'y figure qu'en secteurs numérotés.
// L'article 2.2 de plusieurs chapitres distingue les communes du Littoral, du Moyen-Pays et du Haut-Pays : la
// liste des communes de chaque groupe est à l'article 40 des dispositions générales.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, MIXITE, MIXITE_REGLES, COURS_D_EAU, TOITURES_TERRASSES, A8_BRETELLES,
  O_OAP, O_COMPOSTAGE, O_PLUVIAL, O_PLEINE_TERRE_40, O_A8_BRETELLES, O_COURS_D_EAU,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06020": "La Bollène-Vésubie", "06021": "Bonson", "06025": "Le Broc", "06032": "Cap-d'Ail",
  "06033": "Carros", "06034": "Castagniers", "06046": "Colomars", "06059": "Èze", "06060": "Falicon", "06064": "Gattières",
  "06065": "La Gaude", "06066": "Gilette", "06109": "La Roquette-sur-Var", "06114": "Saint-André-de-la-Roche",
  "06117": "Saint-Blaise", "06120": "Saint-Étienne-de-Tinée", "06121": "Saint-Jean-Cap-Ferrat", "06122": "Saint-Jeannet",
  "06123": "Saint-Laurent-du-Var", "06127": "Saint-Martin-Vésubie", "06147": "Tourrette-Levens", "06153": "Valdeblore",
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

// Textes propres à la zone UT.
const INTERDITS_FIN = "dépôts de véhicules, garages collectifs, dépôts et déversements de matériaux à l'air libre et dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, aires de transport et de loisirs, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas";
/** Destinations interdites (art. 1.1) : `habitat` décrit l'habitat interdit, `ajouts` complète la liste. */
const interdits = (habitat, ajouts = "") =>
  `Exploitations agricoles et forestières nouvelles, ${habitat}, entrepôts, commerces de gros, industries, ${ajouts}${INTERDITS_FIN} ; ${RISQUES_ET_BRUIT} (art. 1.1)`;
const HABITAT_HORS_1_2 = "habitat que l'article 1.2 n'admet pas";
const GARDIENNAGE = "habitation liée au gardiennage, de 80 m² de surface de plancher au plus";
const GARDIENNAGE_SITE = "habitation liée et nécessaire au gardiennage du site, de 80 m² de surface de plancher au plus";
const COMMERCES_300 = "commerces de détail de 300 m² de surface de plancher au plus";
const ARTISANAT = "artisanat compatible avec la vocation de la zone (voisinage, environnement, paysage) et répondant aux besoins des usagers et habitants, sous réserve de l'article R.111-2 du code de l'urbanisme";
const ICPE = "installations classées sans nuisances pour le voisinage et intégrées à l'environnement urbain du secteur";
const OAP = "destinations compatibles avec les orientations d'aménagement et de programmation du PLUm";
const DEPOTS = "dépôts et déversements de matériaux à l'air libre induits par des mouvements de sol non interdits et liés à une opération autorisée dans la zone ; dépôts de matériaux liés au service d'intérêt collectif de traitement des déchets";
const ADMIS_FIN = `${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`;
const MIXITE_UT = `${MIXITE_REGLES.replace("Emplacements réservés pour logements : prescriptions de la liste du document n° 7 ; secteurs", "Secteurs")} ; emplacements réservés pour logements et autres règles de mixité non réglementés (art. 1.3)`;
const HAUTEUR_PLAN = "règle sans effet là où le plan de zonage précise une hauteur";
const PISCINES_VOIES = "piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin";
const PISCINES_LIMITES = "piscines à 3 m au moins des limites séparatives, comptés depuis le bassin";
const RM2565 = "10 m au moins de la limite d'emprise de la RM2565";
/** Implantation par rapport aux voies (art. 2.1.3.1) : règle propre, puis les exceptions communes. */
const voies = (regle, rm2565 = false) => `${regle} ; ${A8_BRETELLES}${rm2565 ? ` ; ${RM2565}` : ""} ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`;
const limites = (regle) => `${regle} ; ${PISCINES_LIMITES} (art. 2.1.3.2)`;

const VOLUMES = "constructions de la plus grande simplicité de volume possible, sans décrochement inutile";
const VOLUMES_MAJ = `${VOLUMES.charAt(0).toUpperCase()}${VOLUMES.slice(1)}`;
const SUPERSTRUCTURES = "installations en superstructure de 3 m au plus au-delà de l'égout du toit, regroupées et d'impact visuel limité";
const CLIM_PARABOLES = "climatiseurs et paraboles non visibles des voies publiques";
const CLIM = "climatiseurs non visibles des voies publiques";
const soutenements = (paysager) => `soutènements de 3 m au plus, en pierre ou enduits, séparés par des restanques plantées de 1,5 m au moins, enrochements cyclopéens interdits${paysager ? " sauf projet paysager" : ""}`;
const MUR_BAHUT_TVB = "dans la zone 4 de la trame verte et bleue, mur-bahut de 0,50 m au plus avec ouvertures pour la petite faune";
const CLOTURES_UT = "ailleurs, haie vive, grillage doublé d'une haie ou mur-bahut de 0,50 m au plus surmonté d'une grille, blanc pur proscrit, clôtures de 2 m au plus, portails de 2,50 m au plus, brise-vues interdits, clôtures remarquables refaites à l'identique, clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, des équipements scolaires et de la petite enfance et filets pare-ballons jusqu'à 5 m, murs antibruit au-delà de 2,50 m admis avec un traitement de qualité, murs-bahuts proscrits le long des cours d'eau";
const COULEURS = "blanc pur interdit en grande surface, couleurs vives réservées aux petits éléments, imitations de matériaux interdites";
const BASSINS = "bassins de piscine ni blancs ni bleu vif";
const REF_ASPECT = "(art. 2.2 et cahier de prescriptions architecturales)";
const LITTORAL_MOYEN_PAYS = "communes du Littoral et du Moyen-Pays : toitures à double pente, terrasses tropéziennes et terrasses en toiture admises à plus de 2,5 m en arrière de la ligne d'égout, moins visibles depuis l'espace public et proportionnées au bâtiment, éléments et édicules techniques en toiture habillés";
const HAUT_PAYS = "communes du Haut-Pays : toitures obligatoirement inclinées (mur gouttereau), faîtage parallèle ou perpendiculaire à la pente du terrain dans la mesure du possible, de préférence à double pente de 25° (45 %) au moins, barres à neige et gouttières sur rue pour les pans donnant sur les voies";
const OUVERTURES_TRADITION = "ouvertures de référence traditionnelle, sans multiplication de tailles différentes, pleins dominant les vides, baies obturées par des volets développants pleins (sans écharpe) ou à lames";
const COMPOSTAGE = "dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles";
const TVB_5 = "pourcentage d'espaces verts augmenté de 5 % dans la trame verte et bleue, en continuité des espaces paysagers existants";
const STATIONNEMENT = "Normes des dispositions générales (art. 2.5)";

// Spécificités locales de stationnement, communes aux chapitres UTa à UTk (art. 2.5).
const GROUPE_60 = ["06065", "06060", "06066", "06109", "06025", "06114", "06117", "06147", "06006", "06021", "06034", "06122"];
const ST_VENCE = "logements : 1 place par logement de moins de 60 m² de surface de plancher, 2 places par logement de 60 m² ou plus, 2 places au plus par logement ; bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires (art. 2.5)";
const O_ST_VENCE = "Chaque logement de 60 m² de surface de plancher ou plus disposera de 2 places de stationnement, les autres d'une place (art. 2.5)";
const ST_GROUPE_60 = "véhicules légers : logements, 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerce et activités de service, 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_GROUPE_60 = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
const ST_SAINT_JEANNET = "opérations de plusieurs lots à bâtir ou logements : 1 place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)";
const O_ST_SAINT_JEANNET = "Une opération de plusieurs lots à bâtir ou logements comptera une place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)";
const ST_GATTIERES = "bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher ; logements : 1 place par tranche entamée de 60 m², 2 places de 60 à 120 m², 3 places de 120 à 180 m², au-delà de 180 m² 1 place par logement plus 1 place par tranche entamée de 60 m², 1 place par logement au moins en tout état de cause (art. 2.5)";
const O_ST_GATTIERES = "Le nombre de places de stationnement ne sera jamais inférieur à une place par logement (art. 2.5)";
const ST_CARROS = "logements : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_CARROS = "Chaque logement disposera de 2 places de stationnement au moins (art. 2.5)";
const ST_COLOMARS = "logements : 1 place par logement plus 1 place par tranche entamée de 50 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)";
const O_ST_COLOMARS = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 50 m² de surface de plancher (art. 2.5)";
const ST_COLOMARS_UTC = "logements : 1 place par tranche entamée de 50 m² de surface de plancher, 1 place par logement au moins ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)";
const O_ST_COLOMARS_UTC = "Chaque logement disposera d'une place de stationnement par tranche entamée de 50 m² de surface de plancher, une au moins (art. 2.5)";
const ST_SLV = "logements : 2 places au moins par logement, plus 1 place visiteur par tranche de 5 lots ou 5 logements, hors logements locatifs sociaux ; vélos : local de 2 m² par logement à l'intérieur du périmètre vélo, de 1 m² à l'extérieur (art. 2.5)";
const O_ST_SLV = "Chaque logement disposera de 2 places de stationnement au moins, plus une place visiteur par tranche de 5 lots ou 5 logements hors logements locatifs sociaux (art. 2.5)";

/** Ajouts de stationnement de l'article 2.5 ; `colomarsUtc` pour la règle propre au chapitre UTc, `visiteursSaintJeannet` pour UTf. */
const stationnementCommun = ({ colomarsUtc = false, visiteursSaintJeannet = false } = {}) => [
  [["06157"], { dispositions: { "Stationnement": ST_VENCE }, obligations: [O_ST_VENCE] }],
  [GROUPE_60, { dispositions: { "Stationnement": ST_GROUPE_60 }, obligations: [O_ST_GROUPE_60] }],
  ...(visiteursSaintJeannet ? [[["06122"], { dispositions: { "Stationnement": ST_SAINT_JEANNET }, obligations: [O_ST_SAINT_JEANNET] }]] : []),
  [["06064"], { dispositions: { "Stationnement": ST_GATTIERES }, obligations: [O_ST_GATTIERES] }],
  [["06033"], { dispositions: { "Stationnement": ST_CARROS }, obligations: [O_ST_CARROS] }],
  [["06046"], colomarsUtc
    ? { dispositions: { "Stationnement": ST_COLOMARS_UTC }, obligations: [O_ST_COLOMARS_UTC] }
    : { dispositions: { "Stationnement": ST_COLOMARS }, obligations: [O_ST_COLOMARS] }],
  [["06123"], { dispositions: { "Stationnement": ST_SLV }, obligations: [O_ST_SLV] }],
];

const O_PISCINES = "Les piscines se tiendront à 3 m au moins de la limite des emprises publiques des voies et des limites séparatives, comptés depuis le bassin (art. 2.1.3.1 et 2.1.3.2)";
const O_SUPERSTRUCTURES = "Les installations en superstructure ne dépasseront pas l'égout du toit de plus de 3 m (art. 2.2)";
const O_SOUTENEMENTS = "Les murs de soutènement ne dépasseront pas 3 m de hauteur et seront séparés par des restanques plantées de 1,5 m au moins (art. 2.2)";
const O_CLOTURES = "Les clôtures ne dépasseront pas 2 m, mur-bahut de 0,50 m au plus compris, et les portails 2,50 m (art. 2.2)";
const O_GARDIENNAGE = "Un logement ne sera admis que lié au gardiennage, dans la limite de 80 m² de surface de plancher (art. 1.2.4)";
const O_COMMERCES_300 = "Un commerce de détail ne dépassera pas 300 m² de surface de plancher (art. 1.2.4)";
const O_HAUT_PAYS = "Dans les communes du Haut-Pays, les toitures seront inclinées, de préférence à double pente de 25° (45 %) au moins, avec barres à neige et gouttières sur les pans donnant sur les voies (art. 2.2)";
const O_CARROS_LOTS = "Les règles d'emprise au sol, d'implantation et d'espaces verts s'appliqueront à chaque lot issu d'une division, par exception à l'article R.151-21 du code de l'urbanisme (art. 2.1.1, 2.1.3 et 2.4)";
const CARROS_LOTS = (article) => `par exception à l'article R.151-21 du code de l'urbanisme, règle appliquée aux lots issus de divisions (art. ${article})`;
const SLV_EXISTANT = "extension, reconstruction, surélévation ou changement de destination d'une construction existante implantée avec des retraits différents : implantation différente admise sans gêne pour la sécurité publique et avec une bonne intégration dans le paysage urbain";

// Sous-zone UTa, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 229 à 237).
const UTA = {
  sens: "zone d'hôtel et autre hébergement touristique (sous-zone UTa)",
  dispositions: {
    "Destinations interdites": interdits(HABITAT_HORS_1_2),
    "Destinations admises sous conditions": `${GARDIENNAGE} ; ${COMMERCES_300} ; ${ARTISANAT} ; ${ICPE} ; ${OAP} ; ${DEPOTS} ; ${ADMIS_FIN}`.replace(/^h/, "H"),
    "Mixité sociale et fonctionnelle": MIXITE_UT,
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": `17,5 m à l'égout ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": voies("Non réglementée"),
    "Implantation par rapport aux limites séparatives": limites("Non réglementée"),
    "Aspect extérieur": `${TOITURES_TERRASSES} ; ${SUPERSTRUCTURES} ; ${CLIM_PARABOLES} ; ${soutenements(true)} ; ${MUR_BAHUT_TVB} ; ${CLOTURES_UT} ; ${COULEURS} ; ${BASSINS} ${REF_ASPECT}`,
    "Espaces verts et abords": `40 % au moins du terrain en espaces verts de pleine terre ; ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    O_GARDIENNAGE,
    O_COMMERCES_300,
    "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 17,5 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    O_A8_BRETELLES,
    O_PISCINES,
    O_COURS_D_EAU,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    O_PLEINE_TERRE_40,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06032"], {
      dispositions: { "Hauteur": "17,5 m au plus à l'acrotère, ouvrages techniques inclus (art. 2.1.2)" },
      obligations: ["La hauteur des constructions ne dépassera pas 17,5 m à l'acrotère, ouvrages techniques inclus (art. 2.1.2)"],
    }],
    [["06121"], {
      dispositions: { "Aspect extérieur": "balcons de 1,50 m de profondeur au plus (art. 2.2.3) ; menuiseries (volets, persiennes, fenêtres, portes, portillons) de préférence en bois (art. 2.2.5)" },
      obligations: ["Les balcons ne dépasseront pas 1,50 m de profondeur (art. 2.2.3)"],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UTb, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 238 à 246).
const UTB = {
  sens: "zone d'hôtel et autre hébergement touristique (sous-zone UTb)",
  dispositions: {
    ...UTA.dispositions,
    "Destinations admises sous conditions": `Habitation liée au gardiennage, de 80 m² de surface de plancher au plus ; constructions et installations destinées à l'usage thermal et de remise en forme ; constructions et installations destinées à l'hôtel et autre hébergement touristique ; ${COMMERCES_300} ; ${ARTISANAT} ; ${ICPE} ; ${OAP} ; ${DEPOTS} ; ${ADMIS_FIN}`,
    "Emprise au sol": "25 % au plus (art. 2.1.1)",
    "Hauteur": `15 m à l'égout ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Espaces verts et abords": `Pas de part d'espaces verts fixée ; ${COMPOSTAGE} (art. 2.4)`,
  },
  obligations: [
    O_OAP,
    "Les constructions et installations nouvelles seront destinées à l'usage thermal et de remise en forme ou à l'hôtel et autre hébergement touristique, hors autres destinations admises par l'article 1.2.4 (art. 1.2.4)",
    O_GARDIENNAGE,
    O_COMMERCES_300,
    "L'emprise au sol des constructions ne dépassera pas 25 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 15 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    O_A8_BRETELLES,
    O_PISCINES,
    O_COURS_D_EAU,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(...stationnementCommun()),
};

// Sous-zone UTc, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 247 à 255).
const UTC = {
  sens: "zone d'hôtel et autre hébergement touristique (sous-zone UTc)",
  dispositions: {
    "Destinations interdites": interdits(HABITAT_HORS_1_2).replace(" ; dans les périmètres", ", dépôts de déchets ; dans les périmètres"),
    "Destinations admises sous conditions": `Extension mesurée des constructions d'habitation existantes, de 30 % au plus de la surface de plancher existante à la date d'approbation du PLUm ; ${COMMERCES_300} ; ${ARTISANAT} ; ${ICPE} ; ${OAP} ; ${DEPOTS} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE_UT,
    "Emprise au sol": "35 % au plus (art. 2.1.1)",
    "Hauteur": `12 m à l'égout ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": voies("5 m au moins de la limite de l'emprise publique des voies"),
    "Implantation par rapport aux limites séparatives": limites("5 m au moins des limites séparatives"),
    "Aspect extérieur": `${VOLUMES_MAJ} ; ${LITTORAL_MOYEN_PAYS} ; communes du Haut-Pays : toitures de préférence en bardeaux de bois, pentes de 25° (45 %) au moins ; ${OUVERTURES_TRADITION} ; ${SUPERSTRUCTURES} ; ${CLIM_PARABOLES} ; ${soutenements(false)} ; ${MUR_BAHUT_TVB} ; ${CLOTURES_UT} ; ${COULEURS} ; ${BASSINS} ${REF_ASPECT}`,
    "Espaces verts et abords": `Pas de part d'espaces verts fixée ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "L'extension d'une construction d'habitation existante n'accroîtra pas sa surface de plancher de plus de 30 % de celle existant à l'approbation du PLUm (art. 1.2.4)",
    O_COMMERCES_300,
    "L'emprise au sol des constructions ne dépassera pas 35 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions se tiendront à 5 m au moins de la limite de l'emprise publique des voies et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Dans les communes du Littoral et du Moyen-Pays, les toitures seront à double pente, les terrasses en toiture se tenant à plus de 2,5 m en arrière de la ligne d'égout (art. 2.2.4)",
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06020"], {
      dispositions: {
        "Destinations admises sous conditions": "dans le périmètre SR2 reporté au plan de zonage, changement de destination des constructions existantes vers l'habitation, sans porter atteinte aux activités hôtelières et touristiques (art. 1.2.4)",
        "Aspect extérieur": "balcons filants interdits, façades en pierre ou en bardeaux de bois (art. 2.2.3) ; seules les cheminées sont admises au-delà du plan de toiture (art. 2.2.7)",
      },
      obligations: [
        "Les façades seront en pierre ou en bardeaux de bois, sans balcon filant (art. 2.2.3)",
        "Seules les cheminées dépasseront le plan de toiture (art. 2.2.7)",
      ],
    }],
    [["06046"], {
      dispositions: {
        "Emprise au sol": "40 % au plus (art. 2.1.1)",
        "Hauteur": "hauteur frontale limitée en outre à 15 m (art. 2.1.2)",
        "Aspect extérieur": "murs-bahuts de 0,80 m au plus (art. 2.2.9)",
      },
      obligations: ["La hauteur frontale des constructions ne dépassera pas 15 m (art. 2.1.2)"],
    }],
    ...stationnementCommun({ colomarsUtc: true }),
  ),
};

// Sous-zone UTd, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 256 à 264).
const UTD = {
  sens: "zone d'hôtel et autre hébergement touristique (sous-zone UTd)",
  dispositions: {
    "Destinations interdites": interdits(HABITAT_HORS_1_2),
    "Destinations admises sous conditions": `Habitation liée et nécessaire au gardiennage, de 80 m² de surface de plancher au plus ; ${COMMERCES_300} ; ${ARTISANAT} ; ${ICPE} ; ${OAP} ; ${DEPOTS} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE_UT,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `12 m à l'égout, 7 m pour les constructions destinées à l'habitation ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": voies("Même retrait ou alignement que le bâtiment le plus proche"),
    "Implantation par rapport aux limites séparatives": limites("Sur les limites séparatives ou à 4 m au moins"),
    "Aspect extérieur": `${VOLUMES_MAJ} ; toits-terrasses interdits dans toutes les communes ; ${LITTORAL_MOYEN_PAYS} ; ${OUVERTURES_TRADITION} ; ${SUPERSTRUCTURES} ; ${CLIM_PARABOLES} ; ${soutenements(false)} ; ${MUR_BAHUT_TVB} ; ${CLOTURES_UT} ; ${COULEURS} ; ${BASSINS} ${REF_ASPECT}`,
    "Espaces verts et abords": `Pas de part d'espaces verts fixée ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "Un logement ne sera admis que lié et nécessaire au gardiennage, dans la limite de 80 m² de surface de plancher (art. 1.2.4)",
    O_COMMERCES_300,
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, 7 m pour l'habitation, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront avec le même retrait ou alignement que le bâtiment le plus proche (art. 2.1.3.1)",
    "Les constructions s'implanteront sur les limites séparatives ou à 4 m au moins (art. 2.1.3.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Les toitures n'auront pas de toit-terrasse et seront à double pente dans les communes du Littoral et du Moyen-Pays (art. 2.2.4)",
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06121"], {
      dispositions: {
        "Hauteur": "9 m à l'égout (art. 2.1.2)",
        "Aspect extérieur": "balcons de 1,50 m de profondeur au plus (art. 2.2.3) ; menuiseries (volets, persiennes, fenêtres, portes, portillons) de préférence en bois (art. 2.2.5)",
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 9 m à l'égout (art. 2.1.2)",
        "Les balcons ne dépasseront pas 1,50 m de profondeur (art. 2.2.3)",
      ],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UTe, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 265 à 274).
const UTE = {
  sens: "zone d'hôtel et autre hébergement touristique (sous-zone UTe)",
  dispositions: {
    "Destinations interdites": interdits("habitat"),
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ARTISANAT} ; ${ICPE} ; ${OAP} ; ${DEPOTS} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE_UT,
    "Emprise au sol": "15 % au plus (art. 2.1.1)",
    "Hauteur": `12 m à l'égout, 7 m pour les constructions destinées à l'habitation ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": voies("10 m au moins de la limite d'emprise publique des voies"),
    "Implantation par rapport aux limites séparatives": limites("5 m au moins des limites séparatives"),
    "Aspect extérieur": `${TOITURES_TERRASSES} ; ${SUPERSTRUCTURES} ; ${CLIM} ; ${soutenements(true)} ; ${MUR_BAHUT_TVB} ; ${CLOTURES_UT} ; ${COULEURS} ; ${BASSINS} ${REF_ASPECT}`,
    "Espaces verts et abords": `60 % au moins du terrain en espaces verts ; ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    O_COMMERCES_300,
    "L'emprise au sol des constructions ne dépassera pas 15 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, 7 m pour l'habitation, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions se tiendront à 10 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions se tiendront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    O_A8_BRETELLES,
    O_PISCINES,
    O_COURS_D_EAU,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    "60 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06123"], {
      dispositions: {
        "Implantation par rapport aux voies": `piscines à 5 m au moins de la limite des emprises publiques des voies ; ${SLV_EXISTANT} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${SLV_EXISTANT} (art. 2.1.3.2)`,
        "Aspect extérieur": "fermeture des balcons, création de loggias ou de vérandas interdites, hors projet architectural d'ensemble (art. 2.2.3) ; murs-bahuts de 0,60 m au plus, clôtures pleines admises si elles répondent au caractère des constructions du terrain ou à la nature de l'occupation (art. 2.2.9)",
        "Espaces verts et abords": "totalité des espaces verts en pleine terre (art. 2.4)",
      },
      obligations: [
        "Les piscines se tiendront à 5 m au moins de la limite des emprises publiques des voies (art. 2.1.3.1)",
        "La totalité des espaces verts sera traitée en pleine terre (art. 2.4)",
      ],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UTf, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 275 à 284).
const UTF = {
  sens: "zone d'hôtel et autre hébergement touristique (sous-zone UTf)",
  dispositions: {
    "Destinations interdites": `Tous les usages, affectations des sols, activités, destinations et sous-destinations que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Constructions et installations destinées aux hôtels et autres hébergements touristiques, aux loisirs et aux aires de jeux et de sports ; équipements d'infrastructure et de superstructure nécessaires au stationnement et au fonctionnement des services publics ; équipements d'intérêt collectif intégrés et compatibles avec la zone ; ${OAP} ; ${DEPOTS} ; affouillements et exhaussements liés et nécessaires à une opération autorisée ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE_UT,
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": `9 m à l'égout ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": voies("5 m au moins de la limite d'emprise publique des voies"),
    "Implantation par rapport aux limites séparatives": limites("5 m au moins des limites séparatives"),
    "Aspect extérieur": `${TOITURES_TERRASSES} ; ${HAUT_PAYS} ; ${SUPERSTRUCTURES} ; ${CLIM} ; ${soutenements(true)} ; ${MUR_BAHUT_TVB} ; ${CLOTURES_UT} ; ${COULEURS} ; ${BASSINS} ${REF_ASPECT}`,
    "Espaces verts et abords": `50 % au moins du terrain en espaces verts ; ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "Les constructions et installations seront destinées aux hôtels et autres hébergements touristiques, aux loisirs, aux aires de jeux et de sports ou aux services publics et équipements d'intérêt collectif (art. 1.2.4)",
    "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions se tiendront à 5 m au moins de la limite d'emprise publique des voies et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_HAUT_PAYS,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    "50 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06120"], {
      dispositions: {
        "Destinations interdites": "également interdits : habitations légères de loisirs ; changement de destination des constructions destinées à l'hôtel, à l'autre hébergement touristique, à l'artisanat et au commerce de détail (art. 1.1.3)",
        "Destinations admises sous conditions": "seuls admis : résidences de tourisme, hôtels et logements de fonction liés à un programme d'hôtels, d'autre hébergement touristique, de résidences hôtelières ou de tourisme ; affouillements et exhaussements nécessaires aux occupations autorisées, strictement limités à l'assise de la construction, à ses abords immédiats et aux voies d'accès (art. 1.2.4)",
        "Emprise au sol": "70 % au plus pour les hôtels et autres hébergements touristiques (art. 2.1.1)",
        "Hauteur": "hauteur à l'égout non réglementée ; hauteur frontale au faîtage de 15 m au plus, 18 m pour des raisons de composition architecturale sur 20 % de l'emprise au sol de la construction au plus ; longueur des constructions principales de 40 m au plus à partir du R+1 (art. 2.1.2)",
        "Implantation par rapport aux voies": "5 m au moins de la limite des voies et emprises publiques (art. 2.1.3.1)",
        "Aspect extérieur": "pignon face à la vallée, de largeur au plus égale à la longueur des murs gouttereaux (art. 2.2.4) ; toitures-terrasses interdites, hors constructions enterrées ou semi-enterrées de stationnement et liaisons architecturales limitées (art. 2.2.5) ; seuls les édicules d'ascenseur et les souches de cheminée admis en superstructure (art. 2.2.8)",
        "Espaces verts et abords": "part d'espaces verts non réglementée (art. 2.4)",
      },
      obligations: [
        "La hauteur frontale au faîtage ne dépassera pas 15 m, 18 m sur 20 % de l'emprise au sol au plus (art. 2.1.2)",
        "Les constructions principales ne dépasseront pas 40 m de longueur à partir du R+1 (art. 2.1.2)",
        "Les toitures-terrasses seront limitées aux constructions de stationnement enterrées ou semi-enterrées et aux liaisons architecturales limitées (art. 2.2.5)",
      ],
    }],
    [["06059"], {
      dispositions: {
        "Destinations interdites": "également interdit : changement de destination des constructions destinées à l'hôtel et autre hébergement touristique (art. 1.1.3)",
        "Emprise au sol": "non réglementée (art. 2.1.1)",
        "Hauteur": "hauteur frontale fixée à 36 m (art. 2.1.2)",
      },
      obligations: [
        "Les constructions destinées à l'hôtel et autre hébergement touristique garderont leur destination (art. 1.1.3)",
        "La hauteur frontale des constructions ne dépassera pas 36 m (art. 2.1.2)",
      ],
    }],
    [["06122"], {
      dispositions: {
        "Emprise au sol": "10 % au plus (art. 2.1.1)",
        "Hauteur": "4 m au plus au faîtage (art. 2.1.2)",
        "Aspect extérieur": "murs-bahuts de 0,70 m au plus (art. 2.2.10)",
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 10 % (art. 2.1.1)",
        "La hauteur des constructions ne dépassera pas 4 m au faîtage (art. 2.1.2)",
      ],
    }],
    [["06157"], {
      dispositions: { "Aspect extérieur": "capteurs solaires photovoltaïques et thermiques intégrés à la toiture ou surélevés de 10 cm au plus (art. 2.2.8) ; murs de soutènement de 2,5 m au plus (art. 2.2.9)" },
      obligations: ["Les murs de soutènement ne dépasseront pas 2,5 m de hauteur (art. 2.2.9)"],
    }],
    ...stationnementCommun({ visiteursSaintJeannet: true }),
  ),
};

// Sous-zone UTg, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 285 à 294).
const UTG = {
  sens: "zone d'hôtel et autre hébergement touristique (sous-zone UTg)",
  dispositions: {
    "Destinations interdites": interdits(HABITAT_HORS_1_2, "artisanat, "),
    "Destinations admises sous conditions": `${GARDIENNAGE_SITE} ; ${COMMERCES_300} ; ${ICPE} ; ${OAP} ; ${DEPOTS} ; ${ADMIS_FIN}`.replace(/^h/, "H"),
    "Mixité sociale et fonctionnelle": MIXITE_UT,
    "Emprise au sol": "35 % au plus (art. 2.1.1)",
    "Hauteur": `9 m à l'égout ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": voies("Même alignement ou retrait que le bâtiment contigu ; sans bâtiment voisin contigu, ou pour des motifs architecturaux, retrait de 4 m au moins de la limite d'emprise publique des voies"),
    "Implantation par rapport aux limites séparatives": limites("Non réglementée"),
    "Aspect extérieur": `${TOITURES_TERRASSES} ; ${HAUT_PAYS} ; ${SUPERSTRUCTURES} ; ${CLIM} ; ${soutenements(true)} ; ${MUR_BAHUT_TVB} ; ${CLOTURES_UT} ; ${COULEURS} ; ${BASSINS} ${REF_ASPECT}`,
    "Espaces verts et abords": `Pas de part d'espaces verts fixée, mais ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "Un logement ne sera admis que lié et nécessaire au gardiennage du site, dans la limite de 80 m² de surface de plancher (art. 1.2.4)",
    O_COMMERCES_300,
    "L'emprise au sol des constructions ne dépassera pas 35 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement ou au retrait du bâtiment contigu, sinon à 4 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    O_A8_BRETELLES,
    O_PISCINES,
    O_COURS_D_EAU,
    O_HAUT_PAYS,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06033"], {
      dispositions: {
        "Emprise au sol": CARROS_LOTS("2.1.1"),
        "Implantation par rapport aux voies": CARROS_LOTS("2.1.3.1"),
        "Implantation par rapport aux limites séparatives": CARROS_LOTS("2.1.3.2"),
        "Espaces verts et abords": CARROS_LOTS("2.4"),
      },
      obligations: [O_CARROS_LOTS],
    }],
    [["06127"], {
      dispositions: {
        "Hauteur": "hauteur frontale limitée en outre à 12 m (art. 2.1.2)",
        "Aspect extérieur": `${VOLUMES} (art. 2.2.2) ; balcons filants interdits (art. 2.2.3) ; toitures-terrasses interdites, couvertures en bardeaux de mélèze, en tuiles béton ou en tuiles plates dites de Marseille (art. 2.2.4) ; ouvertures de proportion traditionnelle, le plus souvent plus hautes que larges, persiennes développantes, volets roulants interdits sauf pour les locaux commerciaux (art. 2.2.5) ; seules les cheminées (conduit de fumée ou de ventilation) admises au-delà du plan de toiture (art. 2.2.7)`,
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 12 m (art. 2.1.2)",
        "Les toitures n'auront pas de toit-terrasse et seront couvertes de bardeaux de mélèze, de tuiles béton ou de tuiles plates dites de Marseille (art. 2.2.4)",
        "Seules les cheminées dépasseront le plan de toiture (art. 2.2.7)",
      ],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UTh, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 295 à 303).
const UTH = {
  sens: "zone d'hôtel et autre hébergement touristique (sous-zone UTh)",
  dispositions: {
    "Destinations interdites": interdits(HABITAT_HORS_1_2, "artisanat, "),
    "Destinations admises sous conditions": UTG.dispositions["Destinations admises sous conditions"],
    "Mixité sociale et fonctionnelle": MIXITE_UT,
    "Emprise au sol": "25 % au plus (art. 2.1.1)",
    "Hauteur": `9 m à l'égout ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": voies("4 m au moins de la limite d'emprise publique des voies", true),
    "Implantation par rapport aux limites séparatives": limites("4 m au moins des limites séparatives"),
    "Aspect extérieur": `${VOLUMES_MAJ} ; annexes intégrées au bâti principal ou au paysage, habitations légères de loisirs en bois et de forme simple ; façades d'un seul aplomb de l'égout du toit jusqu'au sol ; toitures obligatoirement inclinées (mur gouttereau), faîtage parallèle ou perpendiculaire à la pente du terrain dans la mesure du possible, de préférence à double pente de 25° (45 %) au moins, barres à neige et gouttières sur rue pour les pans donnant sur les voies ; une seule fenêtre de toit par pan, chiens-assis et œils-de-bœuf proscrits ; saillies interdites hors débords de toiture (mur gouttereau) et balcons de 100 cm de profondeur au plus, de forme traditionnelle (consoles en fer forgé et plaque de marbre ou d'ardoise, ou platelage et consoles en bois), balcons saillants en béton armé, faux linteaux en bois, rangs de tuiles sur linteaux ou appuis et écrans en maçonnerie ou en plastique interdits, garde-corps en fer forgé ou barreaudage bois à éléments verticaux simples ; ouvertures de proportion traditionnelle, persiennes développantes à lames rases pour les habitations et pleines pour les annexes, volets brisés et roulants exclus ; devantures sous le plancher du premier étage, de l'entresol ou du bandeau du rez-de-chaussée, sans englober de fenêtre d'appartement ni de porte d'immeuble, ni céramique ni grès cérame, à 15 cm au moins des embrasures ; ${COULEURS}, menuiseries de couleur bois ; seules les cheminées (conduit de fumée ou de ventilation) admises au-delà du plan de toiture ; ${CLIM} ; ${soutenements(true)} ; ${MUR_BAHUT_TVB} ; ailleurs, trois types de clôtures : mur-bahut de 30 cm et grillage masqué par une haie vive, 1,50 m au plus en tout, haie vive, ou clôture en bois à 2 lisses horizontales espacées de 30 à 50 cm, 1,50 m au plus ; ${BASSINS} ${REF_ASPECT}`,
    "Espaces verts et abords": `Pas de part d'espaces verts fixée, mais ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "Un logement ne sera admis que lié et nécessaire au gardiennage du site, dans la limite de 80 m² de surface de plancher (art. 1.2.4)",
    O_COMMERCES_300,
    "L'emprise au sol des constructions ne dépassera pas 25 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions se tiendront à 4 m au moins de la limite d'emprise publique des voies et des limites séparatives, et à 10 m au moins de la limite d'emprise de la RM2565 (art. 2.1.3.1 et 2.1.3.2)",
    O_PISCINES,
    O_COURS_D_EAU,
    "Les toitures seront inclinées, de préférence à double pente de 25° (45 %) au moins, avec une seule fenêtre de toit par pan (art. 2.2.4)",
    "Les balcons ne dépasseront pas 100 cm de profondeur et aucune autre saillie que les débords de toiture ne sera admise (art. 2.2.5)",
    "Les clôtures ne dépasseront pas 1,50 m de hauteur totale, mur-bahut de 30 cm au plus (art. 2.2.11)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06153"], {
      dispositions: {
        "Destinations admises sous conditions": "également admises : constructions et installations nécessaires aux services publics ou d'intérêt collectif (art. 1.2.4)",
        "Hauteur": "hauteur frontale limitée à 12 m (art. 2.1.2)",
      },
      obligations: ["La hauteur frontale des constructions ne dépassera pas 12 m (art. 2.1.2)"],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UTj, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 313 à 319).
const UTJ = {
  sens: "zone d'hôtel et autre hébergement touristique (sous-zone UTj)",
  dispositions: {
    "Destinations interdites": interdits(HABITAT_HORS_1_2, "artisanat, "),
    "Destinations admises sous conditions": UTG.dispositions["Destinations admises sous conditions"],
    "Mixité sociale et fonctionnelle": MIXITE_UT,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `7 m à l'égout ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": voies("5 m au moins de la limite d'emprise publique des voies"),
    "Implantation par rapport aux limites séparatives": limites("5 m au moins des limites séparatives"),
    "Aspect extérieur": "Constructions, clôtures et soutènements sans atteinte au caractère des lieux avoisinants, aux sites et aux paysages ; grande simplicité de volume respectant les architectures traditionnelles de la commune, annexes comprises ; façades secondaires traitées comme la façade principale, façades maçonnées obligatoirement enduites et teintées en harmonie avec les constructions anciennes ; ouvertures inspirées des bâtiments voisins ; panneaux solaires, châssis de toit, antennes, paraboles, climatiseurs et autres éléments techniques intégrés à la conception architecturale ; imitations de matériaux interdites (art. 2.2)",
    "Espaces verts et abords": `Pas de part d'espaces verts fixée ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "Un logement ne sera admis que lié et nécessaire au gardiennage du site, dans la limite de 80 m² de surface de plancher (art. 1.2.4)",
    O_COMMERCES_300,
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions se tiendront à 5 m au moins de la limite d'emprise publique des voies et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)",
    O_A8_BRETELLES,
    O_PISCINES,
    O_COURS_D_EAU,
    "Les façades maçonnées seront enduites et teintées en harmonie avec les constructions anciennes (art. 2.2.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(...stationnementCommun()),
};

// Sous-zone UTk, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 320 à 329).
const UTK = {
  sens: "zone d'hôtel et autre hébergement touristique (sous-zone UTk)",
  dispositions: {
    "Destinations interdites": interdits(HABITAT_HORS_1_2, "artisanat, "),
    "Destinations admises sous conditions": UTG.dispositions["Destinations admises sous conditions"],
    "Mixité sociale et fonctionnelle": MIXITE_UT,
    "Emprise au sol": "15 % au plus (art. 2.1.1)",
    "Hauteur": `7 m à l'égout ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": voies("4 m au moins de la limite d'emprise publique des voies", true),
    "Implantation par rapport aux limites séparatives": limites("4 m au moins des limites séparatives"),
    "Aspect extérieur": `${VOLUMES_MAJ} ; communes du Littoral et du Moyen-Pays : toitures à double pente, terrasses tropéziennes et terrasses en toiture admises ; ${HAUT_PAYS} ; saillies et devantures non réglementées ; baies obturées par des volets développants pleins (sans écharpe) ou à lames, sans multiplication de tailles d'ouverture, caissons de fermeture invisibles de l'extérieur ; ${SUPERSTRUCTURES} ; ${CLIM_PARABOLES} ; ${soutenements(false)} ; ${MUR_BAHUT_TVB} ; ${CLOTURES_UT} ; ${COULEURS} ; ${BASSINS} ${REF_ASPECT}`,
    "Espaces verts et abords": `Pas de part d'espaces verts fixée ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": STATIONNEMENT,
  },
  obligations: [
    O_OAP,
    "Un logement ne sera admis que lié et nécessaire au gardiennage du site, dans la limite de 80 m² de surface de plancher (art. 1.2.4)",
    O_COMMERCES_300,
    "L'emprise au sol des constructions ne dépassera pas 15 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions se tiendront à 4 m au moins de la limite d'emprise publique des voies et des limites séparatives, et à 10 m au moins de la limite d'emprise de la RM2565 (art. 2.1.3.1 et 2.1.3.2)",
    O_A8_BRETELLES,
    O_PISCINES,
    O_COURS_D_EAU,
    O_HAUT_PAYS,
    O_SUPERSTRUCTURES,
    O_CLOTURES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06157"], {
      dispositions: {
        "Emprise au sol": "20 % au plus (art. 2.1.1)",
        "Aspect extérieur": "murs de soutènement de 2,5 m au plus (art. 2.2.10)",
        "Espaces verts et abords": "60 % au moins du terrain en espaces verts paysagers (art. 2.4)",
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 20 % (art. 2.1.1)",
        "60 % au moins du terrain sera aménagé en espaces verts paysagers (art. 2.4)",
      ],
    }],
    [["06153"], {
      dispositions: {
        "Hauteur": "hauteur frontale limitée à 9 m (art. 2.1.2)",
        "Aspect extérieur": "habitations légères de loisirs en bois et de forme simple (art. 2.2.2) ; façades d'un seul aplomb de l'égout du toit jusqu'au sol (art. 2.2.3) ; une seule fenêtre de toit par pan, chiens-assis et œils-de-bœuf proscrits (art. 2.2.4) ; saillies interdites hors débords de toiture (mur gouttereau) et balcons d'1 m de profondeur au plus, de forme traditionnelle (consoles en fer forgé et plaque de marbre ou d'ardoise, ou platelage et consoles en bois), balcons saillants en béton armé, faux linteaux en bois, rangs de tuiles sur linteaux ou appuis et écrans en maçonnerie ou en plastique interdits, garde-corps en fer forgé ou barreaudage bois à éléments verticaux simples (art. 2.2.5) ; devantures sous le plancher du premier étage, de l'entresol ou du bandeau du rez-de-chaussée, sans englober de fenêtre d'appartement ni de porte d'immeuble, ni céramique ni grès cérame, à 15 cm au moins des embrasures (art. 2.2.7) ; seules les cheminées admises au-delà du plan de toiture (art. 2.2.9) ; clôture à grillage sur mur-bahut de 0,30 m au plus, 1,50 m au plus en tout, ou en bois à 2 lisses horizontales espacées de 30 à 50 cm, 1,50 m au plus (art. 2.2.11)",
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 9 m (art. 2.1.2)",
        "Les balcons ne dépasseront pas 1 m de profondeur et aucune autre saillie que les débords de toiture ne sera admise (art. 2.2.5)",
        "Les clôtures ne dépasseront pas 1,50 m de hauteur totale, mur-bahut de 0,30 m au plus (art. 2.2.11)",
      ],
    }],
    [["06066"], {
      dispositions: { "Implantation par rapport aux voies": "8 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)" },
      obligations: ["Les constructions se tiendront à 8 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)"],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UTm, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 339 à 346) : base des
// secteurs UTm1 à UTm8, non exportée (la sous-zone n'apparaît au plan qu'en secteurs numérotés).
const HAUTEUR_UTM = `2,50 m à l'égout pour les garages et les annexes dans toute la zone ; ${HAUTEUR_PLAN} (art. 2.1.2)`;
const LIMITES_UTM_EXCEPTIONS = `${PISCINES_LIMITES} ; façades sans baies, ouvrages de superstructure et abris de jardin admis jusqu'en limite, abris de jardin pouvant aussi être annexés à la construction (art. 2.1.3.2)`;
const VOIES_UTM_EXCEPTIONS = `${A8_BRETELLES} ; ${RM2565} ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`;
/** Aspect extérieur de la sous-zone UTm ; `terrasses` pour les secteurs UTm1 et UTm5. */
const aspectUtm = (terrasses) => `Constructions, clôtures et soutènements sans atteinte au caractère des lieux avoisinants, aux sites et aux paysages, en harmonie avec les constructions anciennes, le patrimoine montagnard et l'identité de la commune ; grande simplicité de volume respectant les architectures traditionnelles, annexes comprises ; soubassement en pierres du site de 80 cm au moins à privilégier ; façades en bardage bois ou en maçonnerie obligatoirement enduite et teintée dans la masse, en harmonie avec les constructions anciennes ; ouvertures inspirées des bâtiments voisins, plus hautes que larges, exceptionnellement carrées ; toitures obligatoirement à une ou deux pentes${terrasses ? ", toitures-terrasses admises dans ce secteur, traitées comme une cinquième façade sans réseau ni étanchéité apparents" : ", toitures-terrasses admises seulement dans les secteurs UTm1 et UTm5"} ; couvertures de préférence en bardeaux de bois (mélèze) ou lauzes de schiste, tuiles béton plates de montagne ou bacs acier de teinte lauze tolérés ; panneaux solaires, châssis de toit, antennes, paraboles et climatiseurs intégrés à la conception architecturale ; menuiseries brun sombre, PVC de teinte bois sombre pour ses parties vues ; imitations de matériaux interdites (art. 2.2)`;
const UTM = {
  sens: "zone d'hôtel et autre hébergement touristique (sous-zone UTm)",
  dispositions: {
    "Destinations interdites": `Entrepôts que l'article 1.2 n'admet pas, commerce de gros, industries, ${INTERDITS_FIN} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Installations classées sans nuisances pour le voisinage et intégrées à l'environnement urbain du secteur ; ${OAP} ; affouillements et exhaussements liés et nécessaires aux constructions, installations et infrastructures autorisées ou à l'aménagement paysager des espaces libres ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "35 % au plus pour les constructions destinées à l'habitation, 70 % pour l'hôtel et autre hébergement touristique et les équipements d'intérêt collectif et services publics ; règle sans effet sur les travaux de superstructure des constructions existantes dont l'emprise dépasse déjà ces taux (art. 2.1.1)",
    "Hauteur": `Fixée par secteur ; ${HAUTEUR_UTM}`,
    "Implantation par rapport aux voies": `En aval de la RM97, 5 m au moins de la limite d'emprise publique des voies ; 6 m au moins de la limite d'emprise publique des autres voies ; ${VOIES_UTM_EXCEPTIONS}`,
    "Implantation par rapport aux limites séparatives": `4 m au moins des limites séparatives ; ${LIMITES_UTM_EXCEPTIONS}`,
    "Aspect extérieur": aspectUtm(false),
    "Espaces verts et abords": `Pas de part d'espaces verts fixée ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Logements : 1 place pour 50 m² de surface de plancher, 1 place par logement au moins ; commerce : 1 place pour 60 m² de surface de vente ; artisanat : 1 place pour 80 m² de surface de plancher ; bureaux et services : 1 place pour 60 m² de surface de plancher ; hôtellerie : 1 place pour 80 m² de surface de plancher et 1 place par tranche de 10 places réservée au personnel ; résidences de tourisme : 1 place pour 80 m² de surface de plancher ; restauration : 1 place pour 30 m² de surface de plancher de salle de restaurant ; équipements d'intérêt collectif et services publics : selon les besoins du projet (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 35 % pour l'habitation et 70 % pour l'hôtel, l'hébergement touristique et les équipements d'intérêt collectif (art. 2.1.1)",
    "La hauteur des garages et des annexes ne dépassera pas 2,50 m à l'égout (art. 2.1.2)",
    "Les constructions se tiendront à 5 m au moins de la limite d'emprise publique des voies en aval de la RM97, à 6 m au moins des autres voies (art. 2.1.3.1)",
    "Les constructions se tiendront à 4 m au moins des limites séparatives, sauf façade sans baie (art. 2.1.3.2)",
    O_COURS_D_EAU,
    "Les toitures seront à une ou deux pentes, couvertes de préférence de bardeaux de mélèze ou de lauzes de schiste (art. 2.2.4)",
    "Chaque logement disposera d'une place de stationnement par 50 m² de surface de plancher, une au moins (art. 2.5)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {},
};
const O_UTM_PENTES = UTM.obligations[6];
const O_UTM_TERRASSES = "Les toitures seront à une ou deux pentes, ou en terrasse traitée comme une cinquième façade (art. 2.2.4)";
/** Obligations de la sous-zone UTm, avec `hauteur` (texte d'obligation propre au secteur) en tête des règles. */
const obligationsUtm = (hauteur, { remplace = {}, ajouts = [] } = {}) => {
  const base = UTM.obligations.map((o) => (o in remplace ? remplace[o] : o)).filter(Boolean);
  return [base[0], ...ajouts, hauteur, ...base.slice(1)];
};

// Secteur UTm1, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 339 à 346).
const UTM1 = {
  ...UTM,
  sens: "zone d'hôtel et autre hébergement touristique, sous-zone UTm (secteur UTm1)",
  dispositions: {
    ...UTM.dispositions,
    "Destinations interdites": `Constructions à usage d'habitation que l'article 1.2 n'admet pas ; ${UTM.dispositions["Destinations interdites"].charAt(0).toLowerCase()}${UTM.dispositions["Destinations interdites"].slice(1)}`,
    "Destinations admises sous conditions": `Logements de fonction liés aux constructions nouvelles autorisées ; dans le périmètre SR1 reporté au plan de zonage, constructions à usage d'habitation ; aménagement des habitations existantes sans surface de plancher supplémentaire ; ${UTM.dispositions["Destinations admises sous conditions"].charAt(0).toLowerCase()}${UTM.dispositions["Destinations admises sous conditions"].slice(1)}`,
    "Hauteur": `25 m à l'égout, hauteur frontale de 50 m au plus ; ${HAUTEUR_UTM}`,
    "Implantation par rapport aux voies": `Non réglementée ; ${VOIES_UTM_EXCEPTIONS}`,
    "Implantation par rapport aux limites séparatives": `2 m au moins des limites séparatives, constructions destinées aux services publics admises en limite ; ${LIMITES_UTM_EXCEPTIONS}`,
    "Aspect extérieur": aspectUtm(true),
  },
  obligations: obligationsUtm("La hauteur des constructions ne dépassera pas 25 m à l'égout ni 50 m de hauteur frontale, sauf hauteur précisée au plan de zonage (art. 2.1.2)", {
    remplace: {
      [UTM.obligations[3]]: null,
      [UTM.obligations[4]]: "Les constructions se tiendront à 2 m au moins des limites séparatives, hors services publics admis en limite (art. 2.1.3.2)",
      [O_UTM_PENTES]: O_UTM_TERRASSES,
    },
    ajouts: ["Hors du périmètre SR1, une habitation nouvelle ne sera admise que comme logement de fonction lié aux constructions nouvelles autorisées (art. 1.2.4)"],
  }),
};

// Secteur UTm2, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 339 à 346).
const LINEAIRE_UTM = "le long du linéaire figuré au plan de zonage, extensions des constructions de restauration, d'artisanat, de commerce de détail et de services d'accueil du public admises jusqu'en limites séparatives ou à l'alignement des voies, sous forme de terrasse ou de véranda (art. 1.3.7)";
const O_LINEAIRE_UTM = "Le long du linéaire figuré au plan de zonage, l'extension en limite ou à l'alignement d'un restaurant, d'un commerce, d'un artisanat ou d'un service d'accueil du public prendra la forme d'une terrasse ou d'une véranda (art. 1.3.7)";
const UTM2 = {
  ...UTM,
  sens: "zone d'hôtel et autre hébergement touristique, sous-zone UTm (secteur UTm2)",
  dispositions: {
    ...UTM.dispositions,
    "Destinations admises sous conditions": `Logements créés par changement de destination des constructions existantes situées en rez-de-chaussée ; ${UTM.dispositions["Destinations admises sous conditions"].charAt(0).toLowerCase()}${UTM.dispositions["Destinations admises sous conditions"].slice(1)}`,
    "Mixité sociale et fonctionnelle": `${MIXITE.replace(/ \(art\. 1\.3\.1 et 1\.3\.3\)$/, "")} ; ${LINEAIRE_UTM.replace("(art. 1.3.7)", "(art. 1.3.1, 1.3.3 et 1.3.7)")}`,
    "Hauteur": `25 m à l'égout ; ${HAUTEUR_UTM}`,
  },
  obligations: obligationsUtm("La hauteur des constructions ne dépassera pas 25 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)", {
    ajouts: ["Un logement ne sera créé que par changement de destination d'une construction existante en rez-de-chaussée (art. 1.2.4)", O_LINEAIRE_UTM],
  }),
};

// Secteur UTm3, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 339 à 346).
const ENTREPOTS_STATION = "constructions à usage d'entrepôt liées à une activité implantée dans la station";
const UTM3 = {
  ...UTM,
  sens: "zone d'hôtel et autre hébergement touristique, sous-zone UTm (secteur UTm3)",
  dispositions: {
    ...UTM.dispositions,
    "Destinations admises sous conditions": `${ENTREPOTS_STATION.charAt(0).toUpperCase()}${ENTREPOTS_STATION.slice(1)} ; ${UTM.dispositions["Destinations admises sous conditions"].charAt(0).toLowerCase()}${UTM.dispositions["Destinations admises sous conditions"].slice(1)}`,
    "Hauteur": `18 m à l'égout, 3 m pour les constructions destinées à l'entrepôt ; ${HAUTEUR_UTM}`,
  },
  obligations: obligationsUtm("La hauteur des constructions ne dépassera pas 18 m à l'égout, 3 m pour les entrepôts, sauf hauteur précisée au plan de zonage (art. 2.1.2)", {
    ajouts: ["Un entrepôt ne sera admis que lié à une activité implantée dans la station (art. 1.2.4)"],
  }),
};

// Secteur UTm4, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 339 à 346).
const UTM4 = {
  ...UTM,
  sens: "zone d'hôtel et autre hébergement touristique, sous-zone UTm (secteur UTm4)",
  dispositions: {
    ...UTM.dispositions,
    "Hauteur": `18 m à l'égout pour les constructions destinées à l'hébergement hôtelier et touristique, 9 m pour celles destinées à l'habitation ; ${HAUTEUR_UTM}`,
  },
  obligations: obligationsUtm("La hauteur des constructions ne dépassera pas 18 m à l'égout pour l'hébergement hôtelier et touristique et 9 m pour l'habitation, sauf hauteur précisée au plan de zonage (art. 2.1.2)"),
};

// Secteur UTm5, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 339 à 346).
const UTM5 = {
  ...UTM,
  sens: "zone d'hôtel et autre hébergement touristique, sous-zone UTm (secteur UTm5)",
  dispositions: {
    ...UTM.dispositions,
    "Destinations admises sous conditions": `Constructions non interdites à l'article 1.1, à condition de maintenir une liaison par ski entre le secteur du Hameau et la piste de ski « Sierra », à Isola ; ${UTM.dispositions["Destinations admises sous conditions"].charAt(0).toLowerCase()}${UTM.dispositions["Destinations admises sous conditions"].slice(1)}`,
    "Hauteur": `25 m à l'égout ; ${HAUTEUR_UTM}`,
    "Implantation par rapport aux voies": `Non réglementée ; ${VOIES_UTM_EXCEPTIONS}`,
    "Implantation par rapport aux limites séparatives": `Non réglementée ; ${LIMITES_UTM_EXCEPTIONS}`,
    "Aspect extérieur": aspectUtm(true),
  },
  obligations: obligationsUtm("La hauteur des constructions ne dépassera pas 25 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)", {
    remplace: { [UTM.obligations[3]]: null, [UTM.obligations[4]]: null, [O_UTM_PENTES]: O_UTM_TERRASSES },
    ajouts: ["Toute construction maintiendra une liaison par ski entre le secteur du Hameau et la piste de ski « Sierra » (art. 1.2.4)"],
  }),
};

// Secteur UTm6, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 339 à 346).
const UTM6 = {
  ...UTM,
  sens: "zone d'hôtel et autre hébergement touristique, sous-zone UTm (secteur UTm6)",
  dispositions: {
    ...UTM.dispositions,
    "Destinations interdites": `Constructions à usage d'hôtel ; ${UTM.dispositions["Destinations interdites"].charAt(0).toLowerCase()}${UTM.dispositions["Destinations interdites"].slice(1)}`,
    "Hauteur": `9 m à l'égout ; ${HAUTEUR_UTM}`,
  },
  obligations: obligationsUtm("La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)", {
    ajouts: ["Aucune construction à usage d'hôtel ne sera admise (art. 1.1.3)"],
  }),
};

// Secteur UTm7, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 339 à 346).
const UTM7 = {
  ...UTM,
  sens: "zone d'hôtel et autre hébergement touristique, sous-zone UTm (secteur UTm7)",
  dispositions: { ...UTM.dispositions, "Hauteur": `9 m à l'égout ; ${HAUTEUR_UTM}` },
  obligations: obligationsUtm("La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)"),
};

// Secteur UTm8, zone d'hôtel et autre hébergement touristique (tome 3, pages PDF 339 à 346).
const UTM8 = {
  ...UTM,
  sens: "zone d'hôtel et autre hébergement touristique, sous-zone UTm (secteur UTm8)",
  dispositions: {
    ...UTM.dispositions,
    "Destinations admises sous conditions": `${ENTREPOTS_STATION.charAt(0).toUpperCase()}${ENTREPOTS_STATION.slice(1)} ; constructions, installations et aménagements liés à la pratique du ski ; ${UTM.dispositions["Destinations admises sous conditions"].charAt(0).toLowerCase()}${UTM.dispositions["Destinations admises sous conditions"].slice(1)}`,
    "Mixité sociale et fonctionnelle": UTM2.dispositions["Mixité sociale et fonctionnelle"],
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `15 m à l'égout ; ${HAUTEUR_UTM}`,
    "Implantation par rapport aux limites séparatives": `3 m au moins des limites séparatives ; ${LIMITES_UTM_EXCEPTIONS}`,
  },
  obligations: obligationsUtm("La hauteur des constructions ne dépassera pas 15 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)", {
    remplace: {
      [UTM.obligations[1]]: null,
      [UTM.obligations[4]]: "Les constructions se tiendront à 3 m au moins des limites séparatives, sauf façade sans baie (art. 2.1.3.2)",
    },
    ajouts: [
      "Un entrepôt ne sera admis que lié à une activité implantée dans la station (art. 1.2.4)",
      O_LINEAIRE_UTM,
    ],
  }),
};

export const ZONES = {
  UTa: UTA, UTb: UTB, UTc: UTC, UTd: UTD, UTe: UTE, UTf: UTF, UTg: UTG, UTh: UTH, UTj: UTJ, UTk: UTK,
  UTm1: UTM1, UTm2: UTM2, UTm3: UTM3, UTm4: UTM4, UTm5: UTM5, UTm6: UTM6, UTm7: UTM7, UTm8: UTM8,
};
