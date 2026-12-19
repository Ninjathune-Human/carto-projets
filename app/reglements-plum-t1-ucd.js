// Règlement écrit du PLUm, tome 1 : fiches des sous-zones UCa, UCb, UCc, UCd, UCe, UCg, UCh, UCi (quartiers
// urbains denses discontinus, grands ensembles) et UDa, UDb, UDd, UDe, UDg (quartiers résidentiels, villes
// parcs), rédigées comme celles de app/reglements-plum.js (modèle et usage : app/reglements.js). UCf, UDc,
// UDf et UDh ont leur fiche dans app/reglements-plum.js.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, MIXITE_REGLES, MIXITE, COURS_D_EAU, TOITURES_TERRASSES, CLIMATISEURS, CLOTURES, EQUIPEMENTS_HORS_2_2, SOUTENEMENTS_TRANSPORT, BDM_CAGNES, VELOS_CAGNES, A8_BRETELLES, O_OAP, O_COMPOSTAGE, O_PLUVIAL, O_BDM, O_A8_BRETELLES, O_COURS_D_EAU,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06011": "Beaulieu-sur-Mer", "06021": "Bonson", "06025": "Le Broc", "06027": "Cagnes-sur-Mer",
  "06032": "Cap-d'Ail", "06033": "Carros", "06034": "Castagniers", "06046": "Colomars", "06059": "Èze", "06060": "Falicon",
  "06064": "Gattières", "06065": "La Gaude", "06066": "Gilette", "06088": "Nice", "06109": "La Roquette-sur-Var",
  "06110": "Roubion", "06114": "Saint-André-de-la-Roche", "06117": "Saint-Blaise", "06120": "Saint-Étienne-de-Tinée",
  "06122": "Saint-Jeannet", "06123": "Saint-Laurent-du-Var", "06127": "Saint-Martin-Vésubie", "06144": "La Tour",
  "06147": "Tourrette-Levens", "06149": "La Trinité", "06157": "Vence", "06159": "Villefranche-sur-Mer",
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

// Textes propres aux zones UC et UD du tome 1.
const INTERDITS_COMMUNS = "dépôts de véhicules, garages collectifs, dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction";
const INTERDITS_FIN = "terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas";
const INTERDITS_UC = `Commerces de gros, entrepôts, industries, ${INTERDITS_COMMUNS}, ${INTERDITS_FIN}`;
const INTERDITS_UC_NICE = `Commerces de gros, entrepôts (sauf à Nice), industries, ${INTERDITS_COMMUNS}, ${INTERDITS_FIN}`;
const INTERDITS_UD = `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, ${INTERDITS_COMMUNS}, parcs résidentiels de loisir, ${INTERDITS_FIN}`;
const INTERDITS_UD_NICE = `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts (sauf à Nice), industries, ${INTERDITS_COMMUNS}, parcs résidentiels de loisir, ${INTERDITS_FIN}`;
const VOIES_VALLONS = "affouillements de plus de 3 m sur 20 m en bordure des voies repérées par une bande de couleur ; le long des vallons repérés au plan de zonage, toute construction ou installation dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe, même couvert";
const ADMIS_COMMUNS = "artisanat compatible avec la vocation de la zone ; exploitations agricoles sans bâtiment générant de périmètre de réciprocité ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux liés à une opération autorisée dans la zone, ou liés au service de traitement des déchets";
const ADMIS_UD = "artisanat compatible avec la vocation de la zone ; constructions agricoles sans bâtiment générant de périmètre de réciprocité, et extension des constructions et installations agricoles existantes ; installations classées sans nuisances pour le voisinage et intégrées à l'environnement urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux liés à une opération autorisée dans la zone, ou liés au service de traitement des déchets";
const ADMIS_FIN = `${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`;
const TECHNIQUES_1M = "installations techniques en toiture de 1 m au plus, hors antennes et édicules d'ascenseur";
const TECHNIQUES_1M_ARMOIRES = "installations techniques en toiture de 1 m au plus, hors antennes, armoires techniques associées et édicules d'ascenseur";
const ASPECT = `${TOITURES_TERRASSES} ; ${TECHNIQUES_1M} ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`;
const ASPECT_ARMOIRES = `${TOITURES_TERRASSES} ; ${TECHNIQUES_1M_ARMOIRES} ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`;
const PISCINES_VOIES = "piscines à 3 m au moins de la limite des emprises publiques, comptés depuis le bassin";
const PISCINES_LIMITES = "piscines à 3 m au moins des limites séparatives, comptés depuis le bassin";
const ANNEXES_LIMITE = "annexes admises en limite si leur hauteur à l'égout ne dépasse pas 2,50 m, sur 5 m linéaires de façade au plus";
const COMPOSTAGE = "dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles";
const TVB_5 = "pourcentage augmenté de 5 % dans la trame verte et bleue, où 60 % des espaces verts seront en pleine terre";
const HAUTEUR_PLAN = "règle sans effet là où le plan de zonage précise une hauteur";
const RETRAITS_PAILLON = "en plus des limites d'implantation graphiques, retrait des volumes destinés à l'habitat de 10 m en bordure de la pénétrante du Paillon et de l'autoroute A8, de 8 m en bordure de leurs bretelles d'accès et de 5 m en bordure de la voie Pierre Mathis et de ses accès, hors annexes";
const SURPLOMBS = "en surplomb des voies et emprises publiques : oriels et éléments ponctuels d'architecture à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture de 1 m, auvents et corniches de 0,50 m, marquises de 3,50 m, auvents légers et ouverts, devantures commerciales de 0,20 m, restauration de l'existant sans augmentation de volume ni de surface de plancher, mise en valeur des bâtiments protégés (art. L.151-19), équipements publics d'infrastructure, saillies architecturales des terrains de plus de 2 000 m²";
const DEPASSEMENTS_NICE = "dépassements admis : dispositifs d'énergie renouvelable ou de récupération d'eau et toitures jardins jusqu'à 3,50 m au-dessus de l'égout, édicules techniques et d'accès jusqu'à 2,50 m, superstructures des hôtels (garde-corps, acrotères, brise-vent translucides de moins de 1,70 m, édicules et pergolas de moins de 2,50 m), fermeture de loggias et vérandas sous l'égout d'un bâtiment dépassant la hauteur, extension des hôtels en toiture sous l'altitude existante, 2 m de plus pour la cohérence avec les bâtiments existants en bordure de voie, éléments ponctuels de façade (dôme, fronton) de 5 m de plus sur 15 % de l'emprise au plus ; monuments, équipements publics d'infrastructure, stades, antennes et leurs armoires techniques, ouvrages techniques des services publics, signalisation, mâts, filets pare-ballons, accroches et câbles, éléments du plan lumière du port Lympia non soumis aux hauteurs ; travaux conservatoires, de sécurité et ascenseurs admis sur la partie existante dépassant la hauteur";
const RECULS_INDUITS_NICE = "dans les reculs induits : dispositifs d'énergie renouvelable ou de récupération d'eau, travaux de mise en valeur des bâtiments protégés (art. L.151-19), éléments architecturaux, débords de toiture et modénatures, balcons, oriels et saillies de 1,20 m au plus, escaliers de secours et ascenseurs ajoutés à l'existant, parkings et constructions en sous-sol, locaux techniques des infrastructures (tunnel du Paillon), infrastructures publiques, accès, réseaux de collecte pneumatique des déchets, isolation thermique extérieure de 30 cm au plus";
const ARBRES_REMARQUABLES = "arbres remarquables conservés, transplantés ou remplacés par deux arbres dont un de même essence";

// Spécificités locales de stationnement, communes à la plupart des chapitres (art. 2.5).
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
const stVence = (seuil) => `logements : 1 place par logement de moins de ${seuil} m² de surface de plancher, 2 places par logement de ${seuil} m² ou plus, 2 places au plus par logement ; bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires (art. 2.5)`;
const oStVence = (seuil) => `Chaque logement de ${seuil} m² de surface de plancher ou plus disposera de 2 places de stationnement, les autres d'une place (art. 2.5)`;
const ST_VILLEFRANCHE = "1 place pour 80 m² de surface de plancher, 1 place par logement au moins ; démolition et reconstruction, totale ou partielle : normes du présent article ou, à défaut, de l'article 15.1 des dispositions générales (art. 2.5)";
const O_ST_VILLEFRANCHE = "Le projet comptera une place de stationnement pour 80 m² de surface de plancher, et une place par logement au moins (art. 2.5)";
const ST_BEAULIEU = "1 place à partir de 80 m² de surface de plancher créée pour les extensions dans le volume existant des constructions (art. 2.5)";
const ST_NICE_VELOS = "vélos : 1 place par habitation destinée à l'hébergement, 2 places par habitation destinée au logement (art. 2.5)";
const O_ST_NICE_VELOS = "Le projet comptera 2 places de stationnement vélo par logement et 1 par hébergement (art. 2.5)";
const ST_SAR_CHANGEMENT = "règle des logements applicable aussi aux changements de destination vers le logement (art. 2.5)";

/** Ajouts de stationnement des communes citées à l'article 2.5 de la plupart des chapitres. */
const stationnementCommun = (seuilVence = 60) => [
  [GROUPE_60, { dispositions: { "Stationnement": ST_GROUPE_60 }, obligations: [O_ST_GROUPE_60] }],
  [["06033"], { dispositions: { "Stationnement": ST_CARROS }, obligations: [O_ST_CARROS] }],
  [["06046"], { dispositions: { "Stationnement": ST_COLOMARS }, obligations: [O_ST_COLOMARS] }],
  [["06064"], { dispositions: { "Stationnement": ST_GATTIERES }, obligations: [O_ST_GATTIERES] }],
  [["06123"], { dispositions: { "Stationnement": ST_SLV }, obligations: [O_ST_SLV] }],
  [["06157"], { dispositions: { "Stationnement": stVence(seuilVence) }, obligations: [oStVence(seuilVence)] }],
];

// Spécificités locales récurrentes.
const SLV_EXISTANT = "extension, reconstruction, surélévation ou changement de destination d'une construction existante implantée avec des retraits différents : implantation différente admise sans gêne pour la sécurité publique et avec une bonne intégration dans le paysage urbain";
const SLV_ENTRE_BATIMENTS = "bâtiments d'une même propriété à 10 m au moins les uns des autres, 5 m pour les équipements collectifs et les annexes ; recul non exigé pour une annexe de 30 m² d'emprise et 3 m à l'égout au plus, les constructions enterrées, les rampes de parking, accès, escaliers, murets et clôtures (art. 2.1.3.3)";
const SLV_LIMITES_H4 = "tout point de toute construction, balcons compris, à une distance des limites au moins égale à sa hauteur diminuée de 4 m, 4 m au moins ; implantation en limite admise contre une construction voisine sans baies déjà édifiée en limite, sans en dépasser la hauteur, et pour une annexe de 30 m² d'emprise et 3 m à l'égout au plus";
const SLV_FACADES = "modification de l'aspect extérieur et création de surface par fermeture de balcons, loggias ou vérandas interdites, hors architecture d'ensemble respectant la qualité et l'harmonie des constructions";
const SLV_CLOTURES = "murs-bahuts de 0,60 m au plus ; clôtures pleines admises si elles répondent au caractère des constructions du terrain ou à la nature de l'occupation";
const SLV_ART_33 = "l'article 33 des dispositions générales (secteurs à proportion de logements d'une taille minimale) s'applique (art. 1.3.2)";
const SLV_COMMERCES_500 = "commerces de détail de 500 m² de surface de plancher au plus";
const SAR_FACADES = "création de surface par fermeture de balcons, loggias, terrasses ou vérandas interdite, hors architecture d'ensemble respectant la qualité et l'harmonie des constructions ; terrasses tropéziennes interdites (art. 2.2.3 et 2.2.4)";
const CARROS_DIVISIONS = "règles de l'article appliquées à chaque lot issu d'une division, par exception à l'article R.151-21 du code de l'urbanisme";
const VILLEFRANCHE_BARRES = "bâtiments de type barre évités quand l'insertion du projet dans la composition d'ensemble de la rade le nécessite (art. 2.2.1)";
const NICE_T1_T2 = "toute opération de plus de 4 logements : 40 % au plus du nombre de logements en T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const O_NICE_T1_T2 = "Une opération de plus de 4 logements comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const NICE_ARBRES = "espaces verts de pleine terre plantés d'un arbre de force 20/25 par tranche de 70 m², toute tranche entamée d'au moins 50 m² comptant, sur un espace garantissant leur développement pérenne, sauf impossibilité démontrée (art. 2.4)";
const O_NICE_ARBRES = "Les espaces verts de pleine terre seront plantés d'un arbre de force 20/25 par tranche de 70 m² (art. 2.4)";
const NICE_ENTREPOTS = "entrepôts non interdits (art. 1.1.3)";
const LA_GAUDE_ANNEXES = "emprise au sol de chaque annexe limitée à 40 m² (art. 2.1.1)";
const LA_GAUDE_ANNEXES_HAUTEUR = "hauteur frontale des annexes de 4 m au plus (art. 2.1.2)";
const ANNEXES_ACCOLEES = "annexes accolées à la construction principale et réalisées dans les mêmes matériaux, sauf impossibilité technique démontrée";

// Sous-zone UCa, quartiers urbains denses discontinus, grands ensembles (tome 1, pages PDF 265 à 277).
const UCA = {
  sens: "quartiers urbains denses discontinus, grands ensembles (sous-zone UCa)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UC} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_COMMUNS.replace("autorisée dans la zone,", "autorisée dans la zone (sauf à La Trinité),")} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "40 % au plus (art. 2.1.1)",
    "Hauteur": `22 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 5 m de la limite des emprises publiques des voies ; ${PISCINES_VOIES} (sauf à Saint-Laurent-du-Var) ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À une distance au moins égale à la hauteur à l'égout diminuée de 4 m, 4 m au moins ; ${PISCINES_LIMITES} ; ${ANNEXES_LIMITE} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `40 % au moins du terrain en espaces verts, dont la moitié au moins en pleine terre, ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 40 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 22 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m de la limite des emprises publiques des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à une distance des limites séparatives au moins égale à leur hauteur à l'égout diminuée de 4 m, sans être inférieure à 4 m (art. 2.1.3.2)",
    "40 % au moins du terrain sera aménagé en espaces verts, dont la moitié au moins en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06123"], {
      dispositions: {
        "Destinations admises sous conditions": `${SLV_COMMERCES_500}, davantage dans une opération d'aménagement d'ensemble couverte par une orientation d'aménagement et de programmation, à la mesure des besoins de l'opération (art. 1.2.4)`,
        "Mixité sociale et fonctionnelle": SLV_ART_33,
        "Implantation par rapport aux voies": `piscines à 5 m au moins de la limite des emprises publiques des voies ; ${SLV_EXISTANT} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${SLV_EXISTANT} (art. 2.1.3.2) ; ${SLV_ENTRE_BATIMENTS}`,
        "Aspect extérieur": `${SLV_FACADES} ; ${SLV_CLOTURES} (art. 2.2.3 et 2.2.9)`,
        "Performance énergétique": "bâtiments collectifs de plus de 9 m de hauteur : niveau BBC amélioré, soit 20 % de moins que la RT 2012 (art. 2.3)",
      },
      obligations: [
        "Les piscines se tiendront à 5 m au moins de la limite des emprises publiques des voies (art. 2.1.3.1)",
        "Les bâtiments d'une même propriété se tiendront à 10 m au moins les uns des autres, 5 m pour les équipements collectifs et les annexes (art. 2.1.3.3)",
        "Un bâtiment collectif de plus de 9 m de hauteur atteindra le niveau BBC amélioré, 20 % sous la RT 2012 (art. 2.3)",
      ],
    }],
    [["06149"], {
      dispositions: {
        "Destinations interdites": "dépôts et déversements de matériaux de toute nature à l'air libre interdits sans exception, même liés à une opération autorisée (art. 1.2.4)",
        "Implantation par rapport aux voies": "recul mesuré perpendiculairement de tout point de la façade ; bâtiments à l'alignement des voies et emprises publiques existantes ou projetées, ou en recul de 5 m ; dans les marges de recul, seuls admis les balcons, oriels, décors et débords de toiture de 50 cm de profondeur au plus et 25 % de la surface de façade au plus, les constructions de 60 cm au plus au-dessus du sol avant travaux, marquises, auvents de rez-de-chaussée et emmarchements, et les dispositifs d'énergie renouvelable (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "distance au moins égale à la moitié de la hauteur à l'égout ; bâtiments en ordre continu d'une limite latérale à l'autre, en ordre semi-continu sur une limite latérale à H/2 et 3 m au moins de l'autre, ou en retrait des deux à H/2 et 3 m au moins ; fond de propriété jouxtant une parcelle hors zone UC : H/2 et 3 m au moins ; constructions non contiguës à la moitié de la hauteur du plus élevé, 4 m au moins, hors annexes ; mêmes seules saillies admises dans les marges de recul qu'en bordure de voie (art. 2.1.3.2)",
        "Aspect extérieur": `${ANNEXES_ACCOLEES} ; balcons filants, terrasses tropéziennes et volets pleins interdits (art. 2.2.2 à 2.2.5)`,
        "Espaces verts et abords": "25 % au moins du terrain en espaces verts (art. 2.4)",
        "Stationnement": "véhicules légers : logements, 1 place par tranche de 80 m² de surface de plancher et 1 place par logement au moins, plus 1 place visiteur par tranche de 5 lots ou 5 logements ; bureaux et commerce de détail, 1 place par tranche de 40 m² ; artisanat et autres activités, 1 place par tranche de 40 m² ; hôtels et autres hébergements touristiques, 1 place pour 2 chambres ; deux-roues motorisés et vélos : logements, 1 place par tranche de 150 m² au-delà de 200 m² ; bureaux et commerce de détail, 1 place par tranche de 50 m² au-delà de 100 m² ; artisanat et autres activités, 1 place par tranche de 100 m² ; hôtels, 1 place pour 4 chambres (art. 2.5)",
      },
      obligations: [
        "Les bâtiments s'implanteront à l'alignement des voies et emprises publiques ou en recul de 5 m (art. 2.1.3.1)",
        "Les constructions se tiendront des limites séparatives à une distance au moins égale à la moitié de leur hauteur à l'égout (art. 2.1.3.2)",
        "25 % au moins du terrain sera aménagé en espaces verts (art. 2.4)",
        "Chaque opération de logements comptera une place pour 80 m² de surface de plancher, une par logement au moins, et une place visiteur par tranche de 5 lots ou 5 logements (art. 2.5)",
      ],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UCb, quartiers urbains denses discontinus, grands ensembles (tome 1, pages PDF 279 à 288).
const UCB = {
  sens: "quartiers urbains denses discontinus, grands ensembles (sous-zone UCb)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UC} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_COMMUNS} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `15 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À l'alignement des emprises publiques des voies ; ordonnancement différent admis pour une composition urbaine et architecturale mieux organisée avec les terrains limitrophes ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 4 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${ANNEXES_LIMITE} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `Pas de part d'espaces verts fixée ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 15 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement des emprises publiques des voies, sauf composition d'ensemble (art. 2.1.3.1)",
    "Les constructions s'implanteront à 4 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06027"], {
      dispositions: { "Implantation par rapport aux limites séparatives": "seules les annexes non habitables de 3,50 m au plus à l'égout et de moins de 12 m de linéaire peuvent être en limite, sinon recul de 3 m au moins (art. 2.1.3.2)" },
      obligations: ["Seules les annexes non habitables de 3,50 m au plus à l'égout et de moins de 12 m de linéaire s'implanteront en limite séparative, les autres à 3 m au moins (art. 2.1.3.2)"],
    }],
    [["06110"], {
      dispositions: { "Implantation par rapport aux limites séparatives": "implantation admise sur une ou deux limites séparatives (art. 2.1.3.2)" },
    }],
    [["06006"], {
      dispositions: { "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} ; toitures-terrasses interdites, hors constructions et installations nécessaires aux services publics ou d'intérêt collectif (art. 2.2 et 2.2.4)` },
      obligations: ["Les toitures ne seront pas en terrasse, hors constructions nécessaires aux services publics ou d'intérêt collectif (art. 2.2.4)"],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UCc, quartiers urbains denses discontinus, grands ensembles (tome 1, pages PDF 289 à 301).
const UCC = {
  sens: "quartiers urbains denses discontinus, grands ensembles (sous-zone UCc)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UC_NICE} ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail admis sans limite de surface, ni l'article 1.1 ni l'article 1.2 ne les mentionnant ; ${ADMIS_COMMUNS} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `15 m à l'égout et 5 niveaux (R+4) au plus ; ${HAUTEUR_PLAN} ; ${DEPASSEMENTS_NICE} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Non réglementée ; ${PISCINES_VOIES} ; ${COURS_D_EAU} ; ${RETRAITS_PAILLON} ; ${SURPLOMBS} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 3 m au moins des limites séparatives ; accolement à un mur pignon existant admis dans la limite de l'épaisseur des bâtiments voisins, hors de la bande continue sans dépasser ce mur de plus de 2 m ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_ARMOIRES,
    "Espaces verts et abords": `15 % au moins du terrain en espaces verts, dont la moitié au moins en pleine terre, ${TVB_5} ; marges de recul sur voie à dominante d'espace vert en pleine terre, hors viaducs ; reculs sur voie aménagés en espaces paysagers ; stationnement à l'air libre planté d'un arbre de haute tige pour 3 places ; ${ARBRES_REMARQUABLES} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
    "Équipements d'intérêt collectif et services publics": "Ils peuvent surplomber ou enjamber les voies, emprises publiques et reculs, occuper leur tréfonds ou être réalisés sous les viaducs, leurs points d'appui pouvant être dans les voies (art. 2.1.3.1)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 15 m à l'égout ni 5 niveaux (R+4), sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les volumes destinés à l'habitat se tiendront à 10 m au moins de la pénétrante du Paillon et de l'A8, à 8 m de leurs bretelles et à 5 m de la voie Pierre Mathis, en plus des limites d'implantation graphiques (art. 2.1.3.1)",
    "Les constructions s'implanteront à 3 m au moins des limites séparatives, sauf accolement à un mur pignon existant (art. 2.1.3.2)",
    "15 % au moins du terrain sera aménagé en espaces verts, dont la moitié au moins en pleine terre (art. 2.4)",
    "Les espaces de stationnement à l'air libre seront plantés d'un arbre de haute tige pour 3 places (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06088"], {
      dispositions: {
        "Destinations interdites": NICE_ENTREPOTS,
        "Mixité sociale et fonctionnelle": NICE_T1_T2,
        "Hauteur": "18,5 m au faîtage au plus (art. 2.1.2)",
        "Implantation par rapport aux voies": `${RECULS_INDUITS_NICE}, ainsi que la surélévation des constructions dans les hauteurs de l'article 2.1.2, hors emplacements réservés (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${RECULS_INDUITS_NICE} (art. 2.1.3.2)`,
        "Espaces verts et abords": NICE_ARBRES,
        "Stationnement": ST_NICE_VELOS,
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 18,5 m au faîtage (art. 2.1.2)",
        O_NICE_T1_T2,
        O_NICE_ARBRES,
        O_ST_NICE_VELOS,
      ],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UCd, quartiers urbains denses discontinus, grands ensembles (tome 1, pages PDF 302 à 312).
const UCD = {
  sens: "quartiers urbains denses discontinus, grands ensembles (sous-zone UCd)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UC} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_COMMUNS} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `15 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 4 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${ANNEXES_LIMITE} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `30 % au moins du terrain en espaces verts, ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 15 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 4 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "30 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06011"], {
      dispositions: {
        "Implantation par rapport aux voies": "à l'alignement ou à 4 m au moins de la limite d'emprise publique des voies ; garages non réglementés le long des voies publiques et des routes métropolitaines (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "sur une limite séparative au moins, retrait éventuel de 3 m au moins ; garages admis sur les limites (art. 2.1.3.2)",
        "Aspect extérieur": `${ANNEXES_ACCOLEES} ; pergolas et piscines en toiture interdites (art. 2.2.2 et 2.2.4)`,
        "Stationnement": ST_BEAULIEU,
      },
      obligations: [
        "Les constructions s'implanteront à l'alignement ou à 4 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Les constructions s'implanteront sur une limite séparative au moins, tout retrait étant de 3 m au moins (art. 2.1.3.2)",
      ],
    }],
    [["06027"], {
      dispositions: { "Performance énergétique": BDM_CAGNES, "Stationnement": `${VELOS_CAGNES} (art. 2.5)` },
      obligations: [O_BDM],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UCe, quartiers urbains denses discontinus, grands ensembles (tome 1, pages PDF 313 à 322).
const UCE = {
  sens: "quartiers urbains denses discontinus, grands ensembles (sous-zone UCe)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UC} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_COMMUNS} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": `15 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À l'alignement ou à 3 m au moins de la limite d'emprise publique des voies ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Non réglementée ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `40 % au moins du terrain en espaces verts, ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 15 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement ou à 3 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "40 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06114"], {
      dispositions: {
        "Destinations interdites": "commerces de détail également interdits, que l'article 1.2.4 admet ailleurs jusqu'à 300 m² (art. 1.1.3)",
        "Aspect extérieur": SAR_FACADES,
      },
      obligations: ["Aucun commerce de détail ne sera créé (art. 1.1.3)"],
    }],
    ...stationnementCommun(),
    [["06114"], { dispositions: { "Stationnement": ST_SAR_CHANGEMENT } }],
  ),
};

// Sous-zone UCg, quartiers urbains denses discontinus, grands ensembles (tome 1, pages PDF 343 à 355).
const UCG = {
  sens: "quartiers urbains denses discontinus, grands ensembles (sous-zone UCg)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UC_NICE} ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail admis sans limite de surface, ni l'article 1.1 ni l'article 1.2 ne les mentionnant ; ${ADMIS_COMMUNS} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "20 % au plus (art. 2.1.1)",
    "Hauteur": `15 m à l'égout au plus ; ${HAUTEUR_PLAN} ; hors rampe d'accès au sous-sol, la différence d'altitude entre le point le plus bas de la construction (terrain naturel ou excavé apparent après travaux) et l'égout le plus haut ne dépasse pas de plus de 2 m la hauteur maximale, sans compter les murs de soutènement distants du pied de façade d'au moins leur hauteur apparente (6 m au moins, en pleine terre) ni les murs en bordure des voies ; monuments, équipements publics d'infrastructure, stades, antennes et locaux techniques des administrations non soumis aux hauteurs ; édicules techniques et d'accès jusqu'à 2,50 m et dispositifs d'énergie renouvelable ou de récupération d'eau jusqu'à 3,50 m au-dessus de l'égout ; travaux conservatoires, de sécurité et ascenseurs admis sur la partie existante dépassant la hauteur (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies, 3 m pour les serres agricoles ; constructions repérées par une trame de cercles évidés : implantation admise en bordure de voie ; dans les marges de recul en tireté vert, dominante d'espace vert en pleine terre ; ${RETRAITS_PAILLON} ; en surplomb des voies : balcons et oriels à 5 m du sol au moins de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,50 m, marquises de 3,50 m, éléments ponctuels d'architecture ; parcs de stationnement ouverts au public admis en tréfonds ; dans les reculs : mêmes saillies, surélévations hors emplacements réservés, stationnement en sous-sol, aires et constructions de stationnement en contre-haut des voies à 1 m au plus au-dessus du terrain naturel ou en contre-bas sans dépasser le niveau de la voie ni excaver de plus de 1 m, accès limités, soutènements de moins de 2 m (sans limite pour reconstituer le terrain existant ou réaliser les accès), bassins pluviaux enterrés, aires de conteneurs, locaux techniques, isolation extérieure de 30 cm au plus ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives, 3 m pour les serres agricoles ; dans les reculs : dispositifs d'énergie renouvelable hors trame verte et bleue, débords et modénatures de 1,20 m au plus, balcons, oriels et saillies, escaliers de secours et ascenseurs ajoutés, stationnement sous le terrain naturel, accès limités, murs de soutènement, bassins pluviaux enterrés, locaux et installations techniques, aires de conteneurs, isolation extérieure de 30 cm au plus, ouvrages de séparation ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": `${TOITURES_TERRASSES} ; modénatures et ornements des bâtiments existants reconstitués à l'identique ; ${TECHNIQUES_1M_ARMOIRES} ; ${CLIMATISEURS} ; soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins ; clôtures de 2 m au plus, mur-bahut de 0,80 m au plus sauf raison de sécurité démontrée, portails de 2,50 m au plus, brise-vues interdits ; blanc pur interdit en grande surface (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": `50 % au moins du terrain en espaces verts, dont 35 % en pleine terre, hors emplacement réservé, ${TVB_5} ; espaces libres aménagés en paysager ; marges de recul sur voie à dominante d'espace vert en pleine terre, hors viaducs ; reculs sur limite séparative végétalisés ; ${ARBRES_REMARQUABLES} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
    "Équipements d'intérêt collectif et services publics": "Les équipements publics peuvent surplomber ou enjamber les voies, emprises publiques et reculs, occuper leur tréfonds ou être réalisés sous les viaducs, leurs points d'appui pouvant être dans les voies (art. 2.1.3.1)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 20 %, sauf spécificité locale (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 15 m à l'égout, ni de plus de 2 m depuis le point le plus bas de la construction, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies, 3 m pour les serres agricoles (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, 3 m pour les serres agricoles (art. 2.1.3.2)",
    "50 % au moins du terrain sera aménagé en espaces verts, dont 35 % en pleine terre, hors emplacement réservé (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06088"], {
      dispositions: {
        "Destinations interdites": NICE_ENTREPOTS,
        "Mixité sociale et fonctionnelle": NICE_T1_T2,
        "Emprise au sol": "40 % au plus dans le périmètre SR14 du plan de zonage (art. 2.1.1)",
        "Implantation par rapport aux voies": "dans le périmètre SR14, implantation admise à l'alignement de la limite des voies et emprises publiques ou des marges de recul du plan de zonage ; implantation admise au droit ou en retrait des limites d'implantation et des marges de recul graphiques (art. 2.1.3.1)",
        "Espaces verts et abords": `${NICE_ARBRES} ; dans le périmètre SR14, terrains de 4 500 m² ou plus : 15 % au moins du terrain en espaces verts (art. 2.4)`,
        "Stationnement": `dans le périmètre SR14, places de véhicules légers de l'hébergement selon les besoins du projet ; ${ST_NICE_VELOS}`,
      },
      obligations: [
        "Dans le périmètre SR14, l'emprise au sol des constructions ne dépassera pas 40 % (art. 2.1.1)",
        O_NICE_T1_T2,
        O_NICE_ARBRES,
        O_ST_NICE_VELOS,
      ],
    }],
  ),
};

// Sous-zone UCh, quartiers urbains denses discontinus, grands ensembles (tome 1, pages PDF 356 à 370).
const UCH = {
  sens: "quartiers urbains denses discontinus, grands ensembles (sous-zone UCh)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UC_NICE} ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus, sans limite à Nice ; ${ADMIS_COMMUNS} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `12 m à l'égout et 4 niveaux (R+3) au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Non réglementée ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 3 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${ANNEXES_LIMITE}, sauf à Nice (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_ARMOIRES,
    "Espaces verts et abords": `25 % au moins du terrain en espaces verts, dont 15 % du terrain en pleine terre, ${TVB_5} ; marges de recul sur voie à dominante d'espace vert en pleine terre, hors viaducs ; espaces libres et reculs sur voie aménagés en paysager ; stationnement à l'air libre planté d'un arbre de haute tige pour 3 places ; ${ARBRES_REMARQUABLES} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales, compatibles avec l'orientation d'aménagement et de programmation Plaine du Var (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 12 m à l'égout ni 4 niveaux (R+3), sauf spécificité locale ou hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 3 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "25 % au moins du terrain sera aménagé en espaces verts, dont 15 % du terrain en pleine terre (art. 2.4)",
    "Les espaces de stationnement à l'air libre seront plantés d'un arbre de haute tige pour 3 places (art. 2.4)",
    "Le stationnement sera compatible avec l'orientation d'aménagement et de programmation Plaine du Var (art. 2.5)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06033"], {
      dispositions: {
        "Emprise au sol": `${CARROS_DIVISIONS} (art. 2.1.1)`,
        "Hauteur": "10 m à l'égout au plus, 13,5 m admis sur 60 % de l'emprise de la construction (art. 2.1.2)",
        "Implantation par rapport aux voies": `à 5 m au moins de la limite d'emprise publique des voies ; dans les cours d'eau de la trame verte et bleue, recul de 10 m de l'axe et de 5 m des berges ; ${CARROS_DIVISIONS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `à 5 m au moins des limites séparatives ; ${CARROS_DIVISIONS} (art. 2.1.3.2)`,
        "Espaces verts et abords": `65 % au moins du terrain en espaces verts de pleine terre ; ${CARROS_DIVISIONS} (art. 2.4)`,
        "Stationnement": ST_CARROS,
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 10 m à l'égout, 13,5 m sur 60 % de l'emprise au plus (art. 2.1.2)",
        "Les constructions s'implanteront à 5 m au moins des voies et des limites séparatives, et à 10 m de l'axe et 5 m des berges des cours d'eau de la trame verte et bleue (art. 2.1.3.1 et 2.1.3.2)",
        "65 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
        O_ST_CARROS,
      ],
    }],
    [["06059"], {
      dispositions: {
        "Destinations admises sous conditions": "établissements d'enseignement, de santé et d'action sociale également admis (art. 1.2.4)",
        "Hauteur": "14 m au plus pour les établissements d'enseignement, de santé et d'action sociale (art. 2.1.2)",
      },
      obligations: ["La hauteur d'un établissement d'enseignement, de santé ou d'action sociale ne dépassera pas 14 m (art. 2.1.2)"],
    }],
    [["06088"], {
      dispositions: {
        "Destinations interdites": NICE_ENTREPOTS,
        "Destinations admises sous conditions": "commerces de détail sans limite de surface (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": NICE_T1_T2,
        "Hauteur": `constructions repérées au plan de zonage : 7 m au faîtage au plus (un étage sur rez-de-chaussée en bordure de voie) ; constructions repérées par une trame de points noirs en bordure de la promenade des Anglais à Carras : un seul rez-de-chaussée en bordure de voie, sous le plancher bas du premier étage des bâtiments existants ; hauteur relative limitée à 1,6 fois la largeur actuelle ou future de la voie, de l'emprise ou des espaces bordés par la limite d'implantation (trait rouge), et à 12 m à l'égout, 4 niveaux (R+3) et 15,5 m au faîtage ; hauteur du plan de zonage mesurée à l'égout ; ${DEPASSEMENTS_NICE} (art. 2.1.2)`,
        "Implantation par rapport aux voies": `dans les reculs induits : travaux de mise en valeur des bâtiments protégés, modénatures et oriels à 5 m du sol au moins de 1,20 m de saillie au plus, marquises de 3,50 m, débords de toiture de 1 m, corniches de 0,50 m, équipements publics d'infrastructure, locaux techniques des infrastructures, escaliers de secours et ascenseurs ajoutés, auvents légers, accès limités, soutènements de moins de 2 m (sans limite pour reconstituer le terrain existant), isolation extérieure de 30 cm au plus, collecte des déchets, restauration et surélévation d'un niveau au plus des constructions existantes, balcons à 5 m du sol au moins de 1,20 m de saillie (voie de moins de 12 m), de 10 % de la largeur (12 à 20 m) ou de 2 m (plus de 20 m) ; marges de recul en tireté vert à dominante d'espace vert en pleine terre ; ${RETRAITS_PAILLON} ; ${SURPLOMBS}, balcons selon la même règle ; stationnement public, passages souterrains et locaux balnéaires admis en sous-sol et en tréfonds des voies ; équipements d'intérêt collectif admis en surplomb, en enjambement, en tréfonds ou sous les viaducs (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `accolement à un mur pignon existant admis dans la limite de l'épaisseur des bâtiments voisins, reste de la bande continue en composition urbaine de qualité ; ${RECULS_INDUITS_NICE.replace("infrastructures publiques, ", "")}, locaux techniques des administrations et aires de stationnement des équipements d'intérêt collectif ; annexes en limite non admises par l'exception générale (art. 2.1.3.2)`,
        "Aspect extérieur": "modénatures et ornements des bâtiments existants reconstitués à l'identique, sauf mise en cohérence historique ou architecturale ; murs-bahuts de 0,80 m au plus sauf raison de sécurité démontrée (art. 2.2.3 et 2.2.9)",
        "Espaces verts et abords": `${NICE_ARBRES} ; espaces verts précisés au plan de zonage non concernés par les règles de la trame verte et bleue (art. 2.4)`,
        "Stationnement": ST_NICE_VELOS,
      },
      obligations: [
        "La hauteur relative des constructions ne dépassera pas 1,6 fois la largeur de la voie, ni 12 m à l'égout, 4 niveaux (R+3) et 15,5 m au faîtage (art. 2.1.2)",
        O_NICE_T1_T2,
        O_NICE_ARBRES,
        O_ST_NICE_VELOS,
      ],
    }],
    [["06147"], {
      dispositions: {
        "Aspect extérieur": `${ANNEXES_ACCOLEES} ; balcons filants interdits ; toitures-terrasses interdites, hors constructions et installations nécessaires aux services publics ou d'intérêt collectif (art. 2.2.2 à 2.2.4)`,
        "Stationnement": ST_GROUPE_60,
      },
      obligations: [
        "Les toitures ne seront pas en terrasse, hors constructions nécessaires aux services publics ou d'intérêt collectif (art. 2.2.4)",
        O_ST_GROUPE_60,
      ],
    }],
  ),
};

// Sous-zone UCi, quartiers urbains denses discontinus, grands ensembles (tome 1, pages PDF 371 à 380).
const UCI = {
  sens: "quartiers urbains denses discontinus, grands ensembles (sous-zone UCi)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UC} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_COMMUNS} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "30 % au plus (art. 2.1.1)",
    "Hauteur": `12 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Non réglementée ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Non réglementée ; ${PISCINES_LIMITES} ; ${ANNEXES_LIMITE} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `Pas de part d'espaces verts fixée ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 30 %, sauf spécificité locale (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf spécificité locale ou hauteur précisée au plan de zonage (art. 2.1.2)",
    O_COURS_D_EAU,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06123"], {
      dispositions: {
        "Destinations admises sous conditions": `${SLV_COMMERCES_500}, davantage dans une opération d'aménagement d'ensemble couverte par une orientation d'aménagement et de programmation, à la mesure des besoins de l'opération (art. 1.2.4)`,
        "Mixité sociale et fonctionnelle": SLV_ART_33,
        "Emprise au sol": "35 % au plus (art. 2.1.1)",
        "Hauteur": "hauteur à l'égout portée à 15 m sur 50 % de l'emprise de la construction (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": `${SLV_LIMITES_H4} (art. 2.1.3.2)`,
        "Espaces verts et abords": "40 % au moins du terrain en espaces verts paysagers, dont la moitié au moins en pleine terre (art. 2.4)",
        "Stationnement": ST_SLV,
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 35 % (art. 2.1.1)",
        "Tout point d'une construction se tiendra des limites séparatives à une distance au moins égale à sa hauteur diminuée de 4 m, sans être inférieure à 4 m (art. 2.1.3.2)",
        "40 % au moins du terrain sera aménagé en espaces verts paysagers, dont la moitié au moins en pleine terre (art. 2.4)",
        O_ST_SLV,
      ],
    }],
    [["06159"], {
      dispositions: {
        "Hauteur": "hauteur frontale de 12 m au plus (art. 2.1.2 et 2.1.3.1)",
        "Implantation par rapport aux voies": "à 5 m au moins des voies et emprises publiques (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "à 5 m au moins des limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": VILLEFRANCHE_BARRES,
        "Espaces verts et abords": "40 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
        "Stationnement": ST_VILLEFRANCHE,
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 12 m (art. 2.1.2)",
        "Les constructions s'implanteront à 5 m au moins des voies, des emprises publiques et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)",
        "40 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
        O_ST_VILLEFRANCHE,
      ],
    }],
  ),
};

// Sous-zone UDa, quartiers résidentiels, villes parcs (tome 1, pages PDF 381 à 390).
const UDA = {
  sens: "quartiers résidentiels, villes parcs (sous-zone UDa)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UD_NICE} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_UD} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": `12 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À l'alignement ou à 5 m au moins de la limite d'emprise publique des voies ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Sur une ou deux limites séparatives, ou en retrait d'au moins H/2 avec 4 m au minimum (H = hauteur à l'égout) ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `25 % au moins du terrain en espaces verts, ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 50 %, sauf spécificité locale (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement ou à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront sur une ou deux limites séparatives, ou en retrait d'au moins H/2 avec 4 m au minimum, H étant la hauteur à l'égout (art. 2.1.3.2)",
    "25 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06011"], {
      dispositions: {
        "Emprise au sol": "non réglementée (art. 2.1.1)",
        "Implantation par rapport aux voies": "garages non réglementés le long des voies publiques et des routes métropolitaines (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "garages admis sur les limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "annexes accolées à la construction principale, sauf impossibilité technique démontrée ; pergolas et piscines en toiture interdites (art. 2.2.2 et 2.2.4)",
        "Stationnement": ST_BEAULIEU,
      },
      obligations: ["Les annexes seront accolées à la construction principale, sauf impossibilité technique démontrée (art. 2.2.2)"],
    }],
    [["06065"], {
      dispositions: {
        "Destinations admises sous conditions": "commerces de détail sans limite de surface de plancher (art. 1.2.4)",
        "Emprise au sol": LA_GAUDE_ANNEXES,
        "Hauteur": LA_GAUDE_ANNEXES_HAUTEUR,
        "Implantation par rapport aux limites séparatives": "constructions en retrait des limites séparatives, d'au moins H/2 avec 4 m au minimum (art. 2.1.3.2)",
      },
      obligations: [
        "Les constructions s'implanteront en retrait des limites séparatives (art. 2.1.3.2)",
        "L'emprise au sol de chaque annexe ne dépassera pas 40 m² (art. 2.1.1)",
      ],
    }],
    [["06123"], {
      dispositions: { "Emprise au sol": "60 % au plus (art. 2.1.1)" },
    }],
    [["06088"], {
      dispositions: { "Destinations interdites": NICE_ENTREPOTS },
    }],
    [["06127"], {
      dispositions: { "Aspect extérieur": "annexes accolées à la construction principale, sauf impossibilité technique démontrée (art. 2.2.2)" },
      obligations: ["Les annexes seront accolées à la construction principale, sauf impossibilité technique démontrée (art. 2.2.2)"],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UDb, quartiers résidentiels, villes parcs (tome 1, pages PDF 391 à 402).
const UDB = {
  sens: "quartiers résidentiels, villes parcs (sous-zone UDb)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UD} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_UD} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "40 % au plus (art. 2.1.1)",
    "Hauteur": `12 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 3 m au moins de la limite d'emprise publique des voies ; à 15 m au moins de l'axe de la RM 1 ; ${PISCINES_VOIES} (sauf à Saint-Laurent-du-Var) ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 3 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${ANNEXES_LIMITE} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `50 % au moins du terrain en espaces verts, ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 40 %, sauf spécificité locale (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf spécificité locale ou hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 3 m au moins de la limite d'emprise publique des voies, et à 15 m au moins de l'axe de la RM 1 (art. 2.1.3.1)",
    "Les constructions s'implanteront à 3 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "50 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06033"], {
      dispositions: {
        "Emprise au sol": `${CARROS_DIVISIONS} (art. 2.1.1)`,
        "Implantation par rapport aux voies": `${CARROS_DIVISIONS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${CARROS_DIVISIONS} (art. 2.1.3.2 et 2.1.3.3)`,
        "Espaces verts et abords": `${CARROS_DIVISIONS} (art. 2.4)`,
      },
      obligations: ["Les règles d'emprise, d'implantation et d'espaces verts seront appliquées à chaque lot issu d'une division (art. 2.1.1 à 2.4)"],
    }],
    [["06144"], {
      dispositions: {
        "Implantation par rapport aux limites séparatives": "implantation également admise sur les limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "cheminées et superstructures non techniques admises au-delà du plan de toiture (art. 2.2.7)",
      },
    }],
    [["06123"], {
      dispositions: {
        "Destinations admises sous conditions": `${SLV_COMMERCES_500} ; sans limite de surface dans le périmètre SR7 du plan de zonage (art. 1.2.4)`,
        "Mixité sociale et fonctionnelle": `${SLV_ART_33} ; dans le périmètre SR1 du plan de zonage, programmes de logements comprenant des logements locatifs sociaux : majoration du volume constructible (gabarit, hauteur, emprise au sol) de 50 % au plus, sans dépasser pour chaque opération le rapport entre le nombre de logements locatifs sociaux et le nombre total de logements (art. 1.3.9)`,
        "Emprise au sol": "35 % au plus (art. 2.1.1)",
        "Hauteur": "15 m à l'égout au plus dans le périmètre SR1 du plan de zonage (art. 2.1.2)",
        "Implantation par rapport aux voies": `à 5 m au moins de la limite d'emprise publique des voies, piscines comprises ; ${SLV_EXISTANT} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `à 4 m au moins ; ${SLV_EXISTANT} ; ${SLV_LIMITES_H4} (art. 2.1.3.2) ; ${SLV_ENTRE_BATIMENTS}`,
        "Aspect extérieur": `${SLV_FACADES} ; ${SOUTENEMENTS_TRANSPORT} ; ${SLV_CLOTURES} (art. 2.2.3, 2.2.8 et 2.2.9)`,
        "Performance énergétique": "bâtiments collectifs de plus de 9 m de hauteur : niveau BBC amélioré, soit 20 % de moins que la RT 2012 (art. 2.3)",
        "Espaces verts et abords": "50 % au moins du terrain en espaces verts paysagers, dont la moitié au moins en pleine terre (25 %) ; constructions à usage de commerce : plus de 30 % du terrain en espaces verts, dont 15 % au moins en pleine terre, le complément sur dalle (80 cm de terre) ou en surfaces végétalisées (art. 2.4)",
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 35 % (art. 2.1.1)",
        "Les constructions et les piscines s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Tout point d'une construction se tiendra des limites séparatives à une distance au moins égale à sa hauteur diminuée de 4 m, sans être inférieure à 4 m (art. 2.1.3.2)",
        "Les bâtiments d'une même propriété se tiendront à 10 m au moins les uns des autres, 5 m pour les équipements collectifs et les annexes (art. 2.1.3.3)",
        "Un bâtiment collectif de plus de 9 m de hauteur atteindra le niveau BBC amélioré, 20 % sous la RT 2012 (art. 2.3)",
      ],
    }],
    [["06159"], {
      dispositions: {
        "Emprise au sol": "30 % au plus ; 60 % pour l'hébergement (EHPAD) (art. 2.1.1)",
        "Hauteur": "hauteur frontale de 12 m au plus (art. 2.1.2)",
        "Implantation par rapport aux voies": "implantation non réglementée pour l'hébergement (EHPAD) (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "implantation non réglementée pour l'hébergement (EHPAD) (art. 2.1.3.2)",
        "Aspect extérieur": VILLEFRANCHE_BARRES,
        "Espaces verts et abords": "30 % au moins du terrain en espaces verts pour l'hébergement (EHPAD) (art. 2.4)",
        "Stationnement": ST_VILLEFRANCHE,
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 30 %, 60 % pour un EHPAD (art. 2.1.1)",
        "La hauteur frontale des constructions ne dépassera pas 12 m (art. 2.1.2)",
        O_ST_VILLEFRANCHE,
      ],
    }],
    [["06027", "06088"], {
      dispositions: { "Aspect extérieur": `${SOUTENEMENTS_TRANSPORT} (art. 2.2.8)` },
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UDd, quartiers résidentiels, villes parcs (tome 1, pages PDF 417 à 427).
const UDD = {
  sens: "quartiers résidentiels, villes parcs (sous-zone UDd)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UD} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_UD} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": `9 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Même retrait ou même alignement que le bâtiment voisin le plus proche ; ordonnancement différent admis pour une composition urbaine et architecturale mieux organisée avec les terrains limitrophes ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Sur une ou deux limites séparatives, ou en retrait d'au moins H/2 avec 4 m au minimum (H = hauteur à l'égout) ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `Pas de part d'espaces verts fixée ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf spécificité locale ou hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront avec le même retrait ou le même alignement que le bâtiment voisin le plus proche, sauf composition d'ensemble (art. 2.1.3.1)",
    "Les constructions s'implanteront sur une ou deux limites séparatives, ou en retrait d'au moins H/2 avec 4 m au minimum, sauf spécificité locale (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06114"], {
      dispositions: {
        "Destinations interdites": "commerces de détail également interdits, que l'article 1.2.4 admet ailleurs jusqu'à 300 m² (art. 1.1.3)",
        "Destinations admises sous conditions": "premier niveau habité hors d'eau de la nappe phréatique, niveaux inférieurs exposés à ses remontées protégés par tous dispositifs appropriés (art. 1.2.4)",
        "Hauteur": "12 m à l'égout au plus, comptés à partir de 1,50 m au-dessus du sol naturel avant travaux (art. 2.1.2)",
        "Implantation par rapport aux voies": "à moins de 65 m de l'axe du boulevard du 8 mai 1945, implantation en tout ou partie à l'alignement directionnel du plan de zonage, retraits admis parallèles à cet alignement ou pour des pans coupés à 45° ; au-delà de 65 m, retrait admis ; recul de 8 m de l'axe des voies publiques, 6 m des voies privées communes, 4 m des sentiers piétonniers et cyclables ; pan coupé de 5 m possible à l'angle de deux voies sur 2 niveaux au moins ; saillies sur le domaine public et les emplacements réservés interdites, hors corniches, modénatures, toitures et acrotères, balcons de 0,90 m au plus admis à partir du premier étage ; parties sous le niveau de référence des hauteurs interdites sous le domaine public et les emplacements réservés, admises sous l'espace à planter si elles ne sont visibles en aucun point de l'extérieur (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "à 4 m au moins des limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": `annexes incorporées, dans la mesure du possible, aux constructions principales et réalisées dans les mêmes matériaux (art. 2.2.2) ; ${SAR_FACADES}`,
        "Stationnement": ST_SAR_CHANGEMENT,
      },
      obligations: [
        "Le premier niveau habité sera hors d'eau de la nappe phréatique et les niveaux inférieurs protégés de ses remontées (art. 1.2.4)",
        "La hauteur des constructions ne dépassera pas 12 m à l'égout, comptés à partir de 1,50 m au-dessus du sol naturel (art. 2.1.2)",
        "Les constructions se tiendront à 8 m au moins de l'axe des voies publiques, 6 m des voies privées communes et 4 m des sentiers piétonniers (art. 2.1.3.1)",
        "Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)",
      ],
    }],
    [["06066"], {
      dispositions: { "Aspect extérieur": "constructions annexes incorporées aux constructions principales (art. 2.2.2)" },
      obligations: ["Les constructions annexes seront incorporées aux constructions principales (art. 2.2.2)"],
    }],
    ...stationnementCommun(),
  ),
};

// Sous-zone UDe, quartiers résidentiels, villes parcs (tome 1, pages PDF 428 à 438).
const UDE = {
  sens: "quartiers résidentiels, villes parcs (sous-zone UDe)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UD} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_UD} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": `9 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 3 m au moins de la limite d'emprise publique des voies ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À une distance au moins égale à H/2 avec 4 m au minimum (H = hauteur à l'égout) ; ${PISCINES_LIMITES} ; ${ANNEXES_LIMITE} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT,
    "Espaces verts et abords": `40 % au moins du terrain en espaces verts, ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 50 %, sauf spécificité locale (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf spécificité locale ou hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 3 m au moins de la limite d'emprise publique des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à une distance des limites séparatives au moins égale à H/2, sans être inférieure à 4 m (art. 2.1.3.2)",
    "40 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06120"], {
      dispositions: {
        "Destinations interdites": "changement de destination des constructions d'hôtel, d'autre hébergement touristique, d'artisanat et de commerce de détail (art. 1.1.3)",
        "Destinations admises sous conditions": `${SLV_COMMERCES_500} (art. 1.2.4)`,
        "Aspect extérieur": "balcons admis s'ils ne débordent pas sur l'emprise des voies (art. 2.2.3)",
        "Espaces verts et abords": "part d'espaces verts non réglementée (art. 2.4)",
      },
      obligations: ["Les hôtels, hébergements touristiques, locaux d'artisanat et commerces de détail existants garderont leur destination (art. 1.1.3)"],
    }],
    [["06032"], {
      dispositions: {
        "Hauteur": "12 m à l'égout et hauteur frontale de 15 m au plus (art. 2.1.2)",
        "Aspect extérieur": "dans la bande de 20 m du plan de zonage, comptée depuis la limite de la voie ou de l'emprise publique sur la moyenne et la basse corniche, façades de 12 m de longueur au plus (art. 2.2.1)",
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 12 m à l'égout ni 15 m de hauteur frontale (art. 2.1.2)",
        "Dans la bande de 20 m portée au plan de zonage, le linéaire de façade ne dépassera pas 12 m (art. 2.2.1)",
      ],
    }],
    [["06065"], {
      dispositions: {
        "Emprise au sol": `30 % au plus dans le secteur précisé au plan de zonage ; ${LA_GAUDE_ANNEXES}`,
        "Hauteur": `12 m à l'égout admis sur un tiers de l'emprise de la construction ; ${LA_GAUDE_ANNEXES_HAUTEUR}`,
        "Implantation par rapport aux voies": "à 5 m (2 m pour les piscines) de la limite d'emprise publique des voies ou de la marge de recul graphique (art. 2.1.3.1)",
        "Espaces verts et abords": "30 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
      },
      obligations: [
        "Les constructions s'implanteront à 5 m, les piscines à 2 m, de la limite d'emprise publique des voies ou de la marge de recul graphique (art. 2.1.3.1)",
        "30 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
      ],
    }],
    [["06157"], {
      dispositions: {
        "Hauteur": "un niveau en attique de 3 m au plus admis, en retrait de 3 m au moins du nu de la façade, la hauteur frontale à l'égout étant alors de 12 m au plus ; équipements d'intérêt collectif et services publics : 18 m à l'égout et de hauteur frontale au plus (art. 2.1.2)",
        "Implantation par rapport aux voies": "à 5 m (2 m pour les piscines) de la limite d'emprise publique des voies ou de la marge de recul graphique (art. 2.1.3.1)",
        "Espaces verts et abords": "40 % au moins du terrain en espaces verts, dont la moitié en pleine terre (art. 2.4)",
      },
      obligations: [
        "Les constructions s'implanteront à 5 m, les piscines à 2 m, de la limite d'emprise publique des voies ou de la marge de recul graphique (art. 2.1.3.1)",
        "La moitié des espaces verts sera en pleine terre (art. 2.4)",
      ],
    }],
    ...stationnementCommun(40),
  ),
};

// Sous-zone UDg, quartiers résidentiels, villes parcs (tome 1, pages PDF 456 à 471).
const UDG = {
  sens: "quartiers résidentiels, villes parcs (sous-zone UDg)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UD_NICE} ; ${VOIES_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus, sans limite à Nice ; ${ADMIS_UD} ; ${ADMIS_FIN}`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; diversité commerciale : dispositions générales (art. 1.3.1, 1.3.3 et 1.3.7)`,
    "Emprise au sol": "25 % au plus (art. 2.1.1)",
    "Hauteur": `9 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; ${A8_BRETELLES} ; à 22 m au moins de l'axe de la pénétrante du Paillon ; ${PISCINES_VOIES} (sauf à La Gaude et à Saint-Laurent-du-Var) ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${ANNEXES_LIMITE}, sauf à Nice (art. 2.1.3.2)`,
    "Aspect extérieur": `Toitures-terrasses, là où elles sont autorisées, traitées comme une cinquième façade ; ${TECHNIQUES_1M} ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": `35 % au moins du terrain en espaces verts de pleine terre, hors emplacement réservé, ${TVB_5} ; jardins d'intérêt majeur et espaces verts identifiés du plan de zonage soumis aux dispositions générales ; espaces libres aménagés en paysager ; marges de recul sur voie à dominante d'espace vert en pleine terre, hors viaducs ; reculs sur limite séparative végétalisés ; 10 m² de pleine terre au moins par arbre de moyen et grand développement ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 25 %, sauf spécificité locale (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies et à 22 m au moins de l'axe de la pénétrante du Paillon (art. 2.1.3.1)",
    O_A8_BRETELLES,
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "35 % au moins du terrain sera aménagé en espaces verts de pleine terre, hors emplacement réservé, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06065", "06147", "06159"], {
      dispositions: { "Emprise au sol": "20 % au plus (art. 2.1.1)" },
      obligations: ["L'emprise au sol des constructions ne dépassera pas 20 % (art. 2.1.1)"],
    }],
    [["06065"], {
      dispositions: {
        "Emprise au sol": LA_GAUDE_ANNEXES,
        "Hauteur": LA_GAUDE_ANNEXES_HAUTEUR,
        "Implantation par rapport aux voies": "à 5 m (2 m pour les piscines) de la limite d'emprise publique des voies ou de la marge de recul graphique (art. 2.1.3.1)",
      },
    }],
    [["06088"], {
      dispositions: {
        "Destinations interdites": NICE_ENTREPOTS,
        "Destinations admises sous conditions": "commerces de détail sans limite de surface (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": NICE_T1_T2,
        "Hauteur": "hors rampe d'accès au sous-sol, la différence d'altitude entre le point le plus bas de la construction (terrain naturel ou excavé apparent après travaux) et l'égout le plus haut ne dépasse pas de plus de 2 m la hauteur maximale, sans compter les murs de soutènement distants du pied de façade d'au moins leur hauteur apparente (6 m au moins, en pleine terre) ni les murs en bordure des voies ; constructions nouvelles et surélévations : 9 m à l'égout au plus ; niveau habitable supplémentaire sur l'existant admis sous 9 m à l'égout ou dans le volume existant ; monuments, stades, antennes et locaux techniques non soumis aux hauteurs ; édicules techniques jusqu'à 2,50 m et dispositifs d'énergie renouvelable jusqu'à 3,50 m au-dessus de l'égout ; travaux conservatoires, de sécurité et ascenseurs admis sur la partie existante dépassant la hauteur (art. 2.1.2)",
        "Implantation par rapport aux voies": `serres agricoles à 3 m au moins ; implantation admise au droit ou en retrait des limites d'implantation et des marges de recul graphiques ; constructions repérées par une trame de cercles évidés : implantation admise en bordure de voie ; dans les reculs : balcons et oriels à 5 m du sol au moins de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,50 m, marquises de 3,50 m, stationnement en sous-sol, aires et constructions de stationnement en contre-haut des voies à 1 m au plus au-dessus du terrain naturel ou en contre-bas sans dépasser le niveau de la voie ni excaver de plus de 1 m, accès limités, soutènements de moins de 2 m (sans limite pour reconstituer le terrain existant ou réaliser les accès), bassins pluviaux enterrés, aires de conteneurs, locaux techniques, isolation extérieure de 30 cm au plus ; marges de recul en tireté vert à dominante d'espace vert en pleine terre ; ${RETRAITS_PAILLON} ; mêmes saillies et éléments ponctuels d'architecture admis en surplomb des voies, parcs de stationnement ouverts au public en tréfonds ; équipements publics admis en surplomb, en enjambement, en tréfonds ou sous les viaducs (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": "serres agricoles à 3 m au moins ; dans les reculs : dispositifs d'énergie renouvelable hors trame verte et bleue, débords et modénatures de 1,20 m au plus, balcons, oriels et saillies, escaliers de secours et ascenseurs ajoutés, stationnement sous le terrain naturel, accès limités, murs de soutènement, bassins pluviaux enterrés, locaux et installations techniques, aires de conteneurs, isolation extérieure de 30 cm au plus, ouvrages de séparation ; annexes en limite non admises par l'exception générale (art. 2.1.3.2)",
        "Espaces verts et abords": `dans le périmètre SR1 du plan de zonage, espaces en surface maintenus en espaces verts sur 1,50 m de terre au moins (art. 2.4) ; ${NICE_ARBRES}`,
        "Stationnement": `dans le périmètre SR1 du plan de zonage, places exigées réalisées en sous-sol (art. 2.5) ; ${ST_NICE_VELOS}`,
      },
      obligations: [
        "Les constructions ne dépasseront pas de plus de 2 m la hauteur maximale entre leur point le plus bas et l'égout le plus haut (art. 2.1.2)",
        O_NICE_T1_T2,
        O_NICE_ARBRES,
        "Dans le périmètre SR1, les places de stationnement exigées seront réalisées en sous-sol (art. 2.5)",
        O_ST_NICE_VELOS,
      ],
    }],
    [["06123"], {
      dispositions: {
        "Destinations admises sous conditions": `${SLV_COMMERCES_500} (art. 1.2.4)`,
        "Mixité sociale et fonctionnelle": SLV_ART_33,
        "Emprise au sol": "dans le périmètre SR4 du plan de zonage, emprise majorée de 20 % pour les constructions respectant les critères de performance énergétique de l'article 2.3 (art. 1.3.5)",
        "Implantation par rapport aux voies": `piscines à 5 m au moins de la limite des emprises publiques des voies ; ${SLV_EXISTANT} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `à 4 m au moins ; ${SLV_EXISTANT} (art. 2.1.3.2)`,
        "Aspect extérieur": `${SLV_FACADES} ; ${SLV_CLOTURES} (art. 2.2.3 et 2.2.9)`,
        "Performance énergétique": "bâtiments collectifs de 9 m de hauteur au plus : niveau BBC amélioré, soit 10 % de moins que la RT 2012 (art. 2.3)",
        "Espaces verts et abords": "50 % au moins du terrain en espaces verts paysagers, dont la moitié au moins en pleine terre (25 %) (art. 2.4)",
      },
      obligations: [
        "Les piscines se tiendront à 5 m au moins de la limite des emprises publiques des voies (art. 2.1.3.1)",
        "Un bâtiment collectif de 9 m de hauteur au plus atteindra le niveau BBC amélioré, 10 % sous la RT 2012 (art. 2.3)",
        "50 % au moins du terrain sera aménagé en espaces verts paysagers, dont la moitié au moins en pleine terre (art. 2.4)",
      ],
    }],
    [["06147"], {
      dispositions: {
        "Implantation par rapport aux voies": "implantation non réglementée (art. 2.1.3.1)",
        "Espaces verts et abords": "10 % au moins du terrain en espaces verts (art. 2.4)",
      },
    }],
    [["06159"], {
      dispositions: {
        "Emprise au sol": "emprise des pergolas et treilles fixes exclue du calcul (art. 2.2.1)",
        "Hauteur": "hauteur frontale de 9 m au plus, soutènements compris s'ils sont à moins de 4 m du pied de la façade la plus basse, sauf soutènements de moins de 2 m ou bordant une voie extérieure au terrain (art. 2.1.2)",
        "Implantation par rapport aux voies": "dans les reculs, aires et constructions de stationnement de 2,50 m à l'égout et 3 m au faîtage au plus, soutènements de 2 m au plus (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "dans les reculs, aires et constructions de stationnement de 2,50 m à l'égout et 3 m au faîtage au plus, soutènements de 2 m au plus (art. 2.1.3.2) ; constructions non contiguës à 10 m au moins l'une de l'autre, hors annexes et piscines (art. 2.1.3.3)",
        "Aspect extérieur": `${VILLEFRANCHE_BARRES} ; en toiture, équipements et superstructures sans nécessité technique ou de sécurité propre au bâtiment interdits, brise-soleil de la composition architecturale admis à 1 m au plus au-dessus de l'étanchéité (art. 2.2.4)`,
        "Espaces verts et abords": "50 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
        "Stationnement": ST_VILLEFRANCHE,
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 9 m (art. 2.1.2)",
        "Deux constructions non contiguës se tiendront à 10 m au moins l'une de l'autre, hors annexes et piscines (art. 2.1.3.3)",
        "50 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
        O_ST_VILLEFRANCHE,
      ],
    }],
    ...stationnementCommun(),
  ),
};

export const ZONES = {
  UCa: UCA, UCb: UCB, UCc: UCC, UCd: UCD, UCe: UCE, UCg: UCG, UCh: UCH, UCi: UCI,
  UDa: UDA, UDb: UDB, UDd: UDD, UDe: UDE, UDg: UDG,
};
