// Règlement écrit du PLUm, tome 1 : fiches des sous-zones UBf à UBl (extension des centres urbains, quartiers
// denses continus) et de leurs secteurs numérotés, rédigées comme celles de app/reglements-plum.js.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, MIXITE_REGLES, MIXITE, COURS_D_EAU, TOITURES_TERRASSES, CLIMATISEURS, CLOTURES,
  O_OAP, O_COMPOSTAGE, O_PLUVIAL,
} from "./reglements-plum-communs.js";

// Communes du chapitre, par code INSEE (noms de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06021": "Bonson", "06025": "Le Broc", "06034": "Castagniers", "06060": "Falicon", "06065": "La Gaude",
  "06066": "Gilette", "06109": "La Roquette-sur-Var", "06114": "Saint-André-de-la-Roche", "06117": "Saint-Blaise",
  "06122": "Saint-Jeannet", "06147": "Tourrette-Levens",
};

// Stationnement des véhicules légers, spécificités locales communes à plusieurs sous-zones UB (art. 2.5).
const STAT_60_TEXTE = "logements : 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher";
const STAT_60 = `${STAT_60_TEXTE} (art. 2.5)`;
const STAT_60_SAINT_ANDRE = "logements : 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher, règle applicable aussi aux changements de destination vers le logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_STAT_60 = "Le projet comptera 1 place de stationnement par logement plus 1 place par tranche entamée de 60 m² de surface de plancher, et 1 place par tranche de 40 m² de surface de plancher de bureaux, commerce et activités de service (art. 2.5)";
const STAT_CARROS = "logements : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_STAT_CARROS = "Le projet comptera 2 places de stationnement au moins par logement et 1 place par tranche de 40 m² de surface de plancher de bureaux, commerce et activités de service (art. 2.5)";
const STAT_COLOMARS = "logements : 1 place par logement plus 1 place par tranche entamée de 50 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_STAT_COLOMARS = "Le projet comptera 1 place de stationnement par logement plus 1 place par tranche entamée de 50 m² de surface de plancher, et 1 place par tranche de 40 m² de surface de plancher de bureaux, commerce et activités de service (art. 2.5)";
const GATTIERES = "bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher ; logements : 1 place par tranche entamée de 60 m² de surface de plancher, 2 places pour un logement de 60 à 120 m², 3 places de 120 à 180 m², au-delà de 180 m² 1 place par logement plus 1 place par tranche entamée de 60 m², 1 place par logement au moins en tout état de cause";
const STAT_GATTIERES = `${GATTIERES} (art. 2.5)`;
const O_STAT_GATTIERES = "Le projet comptera 1 place de stationnement par logement au moins, et 1 place par tranche entamée de 60 m² de surface de plancher de logement selon le barème de l'article (art. 2.5)";
const SLV_LOGEMENTS = "logements : 2 places au moins par logement, plus 1 place visiteur par tranche de 5 lots ou 5 logements pour une opération de plusieurs lots ou logements, hors logements locatifs sociaux";
const SLV_VELOS = "vélos : local de 2 m² par logement dans le périmètre vélo, de 1 m² hors de ce périmètre";
const STAT_SLV = `${SLV_LOGEMENTS} ; ${SLV_VELOS} (art. 2.5)`;
const O_STAT_SLV = "Le projet comptera 2 places de stationnement au moins par logement, plus 1 place visiteur par tranche de 5 lots ou 5 logements, hors logements locatifs sociaux (art. 2.5)";
const VENCE_BUREAUX = "bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires";
const STAT_VENCE_60 = `logements : 1 place par logement de moins de 60 m² de surface de plancher, 2 places par logement de 60 m² ou plus, 2 places au plus par logement ; ${VENCE_BUREAUX} (art. 2.5)`;
const O_STAT_VENCE_60 = "Le projet comptera 1 place de stationnement par logement de moins de 60 m² de surface de plancher et 2 places par logement de 60 m² ou plus (art. 2.5)";
const STAT_VILLEFRANCHE = "1 place pour 80 m² de surface de plancher, 1 place par logement au moins ; en cas de démolition et reconstruction, même partielles, normes du présent article ou, à défaut, de l'article 15.1 des dispositions générales (art. 2.5)";
const O_STAT_VILLEFRANCHE = "Le projet comptera 1 place de stationnement pour 80 m² de surface de plancher, et 1 place par logement au moins (art. 2.5)";
const LA_TRINITE_VL = "logements : 1 place par tranche de 80 m² de surface de plancher, 1 place par logement au moins, plus 1 place visiteur par tranche de 5 lots ou 5 logements ; bureaux, commerce de détail, artisanat et activités ne relevant pas des autres destinations : 1 place par tranche de 40 m² de surface de plancher ; hôtels et autres hébergements touristiques : 1 place pour 2 chambres";
const LA_TRINITE_2R = "deux-roues motorisés et vélos : logements, 1 place par tranche de 150 m² de surface de plancher au-delà de 200 m² ; bureaux et commerce de détail, 1 place par tranche de 50 m² au-delà de 100 m² ; artisanat et autres activités, 1 place par tranche de 100 m² ; hôtels, 1 place pour 4 chambres";
const O_STAT_LA_TRINITE = "Le projet comptera 1 place de stationnement par tranche de 80 m² de surface de plancher de logement, 1 place par logement au moins, plus 1 place visiteur par tranche de 5 lots ou 5 logements (art. 2.5)";
const LEVENS_STAT = "logements : 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerces et activités de service de 100 à 1 000 m² de surface de plancher : 1 place pour 80 m², de plus de 1 000 m² : 1 place pour 50 m²";
const O_STAT_LEVENS = "Le projet comptera 1 place de stationnement par logement plus 1 place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
const BEAULIEU_STAT = "extension dans le volume existant des constructions : 1 place à partir de 80 m² de surface de plancher créée (art. 2.5)";
const NICE_VELOS = "1 place de stationnement vélo par habitation destinée à l'hébergement et 2 places par habitation destinée au logement (art. 2.5)";
const O_NICE_VELOS = "Le projet comptera 1 place de stationnement vélo par habitation destinée à l'hébergement et 2 places par habitation destinée au logement (art. 2.5)";
const CARROS_LOTS = "par exception à l'article R.151-21 du Code de l'urbanisme, la règle s'applique aux lots issus de divisions";

// Communes à la seule règle de stationnement de 60 m² (une entrée par code).
const stat60 = (codes) => Object.fromEntries(codes.map((c) => [c, { nom: NOMS[c], dispositions: { "Stationnement": STAT_60 }, obligations: [O_STAT_60] }]));

// Communes d'une sous-zone sans leurs spécificités de stationnement (secteurs à normes de stationnement propres).
const sansStationnement = (communes) => Object.fromEntries(Object.entries(communes)
  .map(([code, c]) => {
    const { "Stationnement": _, ...dispositions } = c.dispositions;
    return [code, { ...c, dispositions, obligations: c.obligations.filter((o) => !o.endsWith("(art. 2.5)")) }];
  })
  .filter(([, c]) => Object.keys(c.dispositions).length));

const ASPECT_UB = `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes et édicules d'ascenseur ; ${CLIMATISEURS} ; ${CLOTURES}`;
const HAUT_PAYS = "communes du Haut-Pays : façades d'un seul aplomb de l'égout au sol, toitures obligatoirement inclinées, en tuiles, bardeaux de mélèze ou bac acier, faîtage de préférence parallèle ou perpendiculaire à la pente, à double pente de 25° (45 %) au moins de préférence en montagne, barres à neige et gouttières sur rue pour les toitures dont la pente donne sur les voies";
const INTERDITS_UB = "industries, dépôts de véhicules, garages collectifs, dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas";
const BANDES_ET_VALLONS = "affouillements de plus de 3 m sur 20 m le long des voies repérées par une bande de couleur ; toute construction ou installation dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés au plan de zonage, même couverts";
const ADMIS_UB = "artisanat compatible avec la vocation de la zone ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux induits par une opération autorisée";
const ADMIS_FIN = `dépôts liés au traitement des déchets ; extension des constructions agricoles existantes ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT}`;
const LA_TRINITE_MARGES_VOIES = "recul mesuré perpendiculairement de tout point de la façade ; dans les marges de recul, seuls balcons, oriels, décors et débords de toiture de 50 cm de profondeur au plus et 25 % de la façade au plus, constructions de 60 cm au plus au-dessus du sol, marquises, auvents de rez-de-chaussée, emmarchements et dispositifs d'énergie renouvelable";
const LA_TRINITE_LIMITES = "en cas de retrait, la moitié de la hauteur à l'égout et 3 m au moins ; recul mesuré perpendiculairement de tout point de la façade, mêmes saillies admises que sur voie ; ordre continu, semi-continu ou discontinu, à la moitié de la hauteur du bâtiment et 3 m au moins de la limite latérale non bâtie et du fond de terrain jouxtant une parcelle hors zone UB ; parkings souterrains et rampes admis en limite ; constructions non contiguës distantes de la moitié de la hauteur du plus haut et de 4 m au moins, hors annexes de 2,50 m à l'égout et 3 m au faîtage au plus";
const O_LA_TRINITE_LIMITES = "En cas de retrait, les constructions se tiendront des limites séparatives à la moitié de leur hauteur à l'égout, et à 3 m au moins (art. 2.1.3.2)";

// Sous-zone UBf, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 174 à 183).
const UBF = {
  sens: "extension des centres urbains, quartiers denses continus (sous-zone UBf)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, ${INTERDITS_UB} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_UB} ; ${ADMIS_FIN} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "50 % au plus, sauf équipements d'intérêt collectif et services publics (art. 2.1.1)",
    "Hauteur": "15 m à l'égout (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 8 m au moins de la limite d'emprise des voies publiques, 6 m des voies privées et 4 m des chemins ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${ASPECT_UB} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 50 %, hors équipements d'intérêt collectif et services publics (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 15 m à l'égout (art. 2.1.2)",
    "Les constructions s'implanteront à 8 m au moins de la limite d'emprise des voies publiques, 6 m des voies privées et 4 m des chemins, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06114": {
      nom: "Saint-André-de-la-Roche",
      dispositions: {
        "Destinations admises sous conditions": "premier niveau habité hors d'eau de la nappe phréatique, niveaux inférieurs exposés à ses remontées protégés par des dispositifs appropriés (art. 1.2.4)",
        "Implantation par rapport aux voies": "5 m au moins des voies et emprises publiques (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "en limite ou à 4 m au moins (art. 2.1.3.2)",
        "Aspect extérieur": "création de surface par fermeture de balcons, loggias, terrasses ou vérandas interdite, sauf architecture d'ensemble (art. 2.2.3) ; hauteur des clôtures non réglementée (art. 2.2.9)",
        "Stationnement": STAT_60_SAINT_ANDRE,
      },
      obligations: [
        "Le premier niveau habité sera mis hors d'eau de la nappe phréatique (art. 1.2.4)",
        "Les constructions s'implanteront à 5 m au moins des voies et emprises publiques (art. 2.1.3.1)",
        "Les constructions s'implanteront en limite séparative ou à 4 m au moins (art. 2.1.3.2)",
        O_STAT_60,
      ],
    },
    ...stat60(["06065", "06060", "06066", "06109", "06025", "06117", "06147", "06006", "06021", "06034", "06122"]),
    "06033": { nom: "Carros", dispositions: { "Stationnement": STAT_CARROS }, obligations: [O_STAT_CARROS] },
    "06046": { nom: "Colomars", dispositions: { "Stationnement": STAT_COLOMARS }, obligations: [O_STAT_COLOMARS] },
    "06064": { nom: "Gattières", dispositions: { "Stationnement": STAT_GATTIERES }, obligations: [O_STAT_GATTIERES] },
    "06123": { nom: "Saint-Laurent-du-Var", dispositions: { "Stationnement": STAT_SLV }, obligations: [O_STAT_SLV] },
    "06157": { nom: "Vence", dispositions: { "Stationnement": STAT_VENCE_60 }, obligations: [O_STAT_VENCE_60] },
  },
};

// Sous-zone UBg, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 184 à 201).
const UBG = {
  sens: "extension des centres urbains, quartiers denses continus (sous-zone UBg)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts (sauf à Nice et à Èze), ${INTERDITS_UB} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_UB} (interdiction totale à La Trinité) ; ${ADMIS_FIN} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; le long du linéaire figuré au plan de zonage, rez-de-chaussée sur rue sur 20 m de profondeur depuis l'alignement : changement de destination des surfaces de commerce ou d'artisanat interdit, locaux créés destinés au commerce et à l'artisanat, hors locaux techniques des administrations et locaux d'accès et de desserte, déchets ménagers compris (art. 1.3.1, 1.3.3 et 1.3.7)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "12 m à l'égout ; polygones du plan de zonage : n° 1 et 2, 12 m ; n° 3, 15 m ; n° 4, 18 m ; n° 9, 21 m, soit 68,70 m NGF ; règle et spécificités locales sans effet là où le plan de zonage précise une hauteur (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement ou à 5 m au moins de la limite d'emprise publique des voies ; 35 m au moins de la limite d'emprise de la RM6202 et 10 m au moins de celle de la RM2210 ; piscines à 3 m au moins, comptés depuis le bassin, sauf à Saint-Laurent-du-Var ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Sur une limite séparative au moins ; en cas de retrait, 3 m au moins ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${ASPECT_UB} ; ${HAUT_PAYS} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Pourcentage d'espaces verts augmenté de 5 % dans la trame verte et bleue, 60 % de ces espaces verts en pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, ou la hauteur du polygone ou du plan de zonage, sauf spécificité locale (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement ou à 5 m au moins de la limite d'emprise publique des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions se tiendront à 35 m au moins de la limite d'emprise de la RM6202 et à 10 m au moins de celle de la RM2210 (art. 2.1.3.1)",
    "Les constructions s'implanteront sur une limite séparative au moins, ou en retrait de 3 m au moins, sauf spécificité locale (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06088": { nom: "Nice", dispositions: { "Destinations interdites": "entrepôts admis (art. 1.1.3)" }, obligations: [] },
    "06059": {
      nom: "Èze",
      dispositions: {
        "Destinations interdites": "entrepôts admis (art. 1.1.3)",
        "Hauteur": "hôtels et autres hébergements touristiques : 15 m à l'égout ; annexes : 2,70 m à l'égout (art. 2.1.2)",
        "Espaces verts et abords": "15 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
      },
      obligations: ["15 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"],
    },
    "06075": {
      nom: "Levens",
      dispositions: {
        "Destinations interdites": "camping-cars, dépôts et déversements de matériaux de toute nature (art. 1.1.3)",
        "Hauteur": "annexes : 3 m ; hauteur frontale de 14 m au plus ; 13 m si des commerces ou activités de service occupent le rez-de-chaussée en tenant compte de la cote du plan de prévention des risques (art. 2.1.2)",
        "Implantation par rapport aux voies": "5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "à la moitié de la hauteur frontale au moins, et 4 m au moins (art. 2.1.3.2)",
        "Aspect extérieur": "murs de soutènement de 3,50 m au plus sans remblais, 1,50 m avec remblais (art. 2.2.8)",
        "Espaces verts et abords": "20 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
        "Stationnement": `${LEVENS_STAT} (art. 2.5)`,
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 14 m (art. 2.1.2)",
        "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Les constructions se tiendront des limites séparatives à la moitié de leur hauteur frontale, et à 4 m au moins (art. 2.1.3.2)",
        "20 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
        O_STAT_LEVENS,
      ],
    },
    "06153": {
      nom: "Valdeblore",
      dispositions: {
        "Destinations interdites": "changement de destination des hôtels et autres hébergements touristiques ; habitation sur les parcelles où une construction est identifiée en violet (art. 1.1.3)",
        "Hauteur": "hauteur frontale de 15 m au plus (art. 2.1.2)",
        "Implantation par rapport aux voies": "4 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "4 m au moins des limites séparatives ; le même article prévoit aussi, avec Cap-d'Ail, un retrait de 4 m au moins en cas de retrait (art. 2.1.3.2)",
        "Aspect extérieur": "garages et abris-voiture de préférence incorporés ou accolés aux constructions principales (art. 2.2.2) ; balcons de 1 m de profondeur au plus (art. 2.2.3) ; clôtures de 1,5 m au plus, mur-bahut de 30 cm au plus, ou clôture en bois à 2 lisses horizontales espacées de 30 à 50 cm (art. 2.2.9)",
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 15 m (art. 2.1.2)",
        "Les constructions s'implanteront à 4 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)",
        "Les clôtures ne dépasseront pas 1,5 m de hauteur, mur-bahut de 30 cm au plus (art. 2.2.9)",
      ],
    },
    "06046": {
      nom: "Colomars",
      dispositions: {
        "Destinations admises sous conditions": "commerces de détail en rez-de-chaussée, de 500 m² de surface de plancher au plus (art. 1.2.4)",
        "Hauteur": "annexes : 2,70 m à l'égout et 3,70 m au faîtage ; 13 m si des commerces ou activités de service occupent le rez-de-chaussée en tenant compte de la cote du plan de prévention des risques (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": "à la moitié de la hauteur à l'égout au moins, et 5 m au moins (art. 2.1.3.2)",
        "Aspect extérieur": "constructions en bois obligatoirement enduites (art. 2.2.3)",
        "Espaces verts et abords": "30 % au moins du terrain en espaces verts (art. 2.4)",
        "Stationnement": STAT_COLOMARS,
      },
      obligations: [
        "Les constructions se tiendront des limites séparatives à la moitié de leur hauteur à l'égout, et à 5 m au moins (art. 2.1.3.2)",
        "30 % au moins du terrain sera aménagé en espaces verts (art. 2.4)",
        O_STAT_COLOMARS,
      ],
    },
    "06123": {
      nom: "Saint-Laurent-du-Var",
      dispositions: {
        "Destinations admises sous conditions": "commerces de détail de 500 m² de surface de plancher au plus (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": "secteurs à proportion de logements d'une taille minimale de l'article 33 des dispositions générales applicables (art. 1.3.2) ; le long du linéaire figuré au plan de zonage, rez-de-chaussée sur rue sur 20 m de profondeur depuis l'alignement ou la marge de recul : changement de destination vers des bureaux d'activité médicale admis (art. 1.3.6) ; changement de destination de l'artisanat, du commerce de détail et de la restauration interdit, activités de service avec accueil de clientèle seulement vers l'artisanat, le commerce de détail ou la restauration, locaux créés dans ces sous-destinations, hors locaux des administrations et locaux d'accès et de desserte (art. 1.3.7)",
        "Implantation par rapport aux voies": "alignement des voies et emprises publiques ; retrait admis en continuité d'une construction voisine en retrait, ou pour la composition urbaine ou des espaces verts à protéger, recul de 2 à 5 m ; piscines à 5 m au moins ; surplomb de l'espace public de 80 cm au plus, à partir du troisième niveau seulement ; débord de 0,30 m toléré pour la réhabilitation énergétique d'un bâtiment (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "ordre continu d'une limite latérale à l'autre sur 16 m de profondeur au plus depuis l'alignement ; au-delà, en limite seulement adossé à des constructions de hauteur équivalente sans baies sur la parcelle voisine, sinon distance de tout point du bâtiment au point le plus proche de la limite au moins égale à la moitié de leur différence d'altitude, 4 m au moins ; dans les marges, dispositifs de réhabilitation énergétique, balcons, oriels, décors et dispositifs d'énergie renouvelable de 80 cm au plus, constructions de 60 cm au plus au-dessus du sol, clôtures, marquises, auvents et emmarchements ; extension d'un bâtiment existant en retrait admise dans l'alignement du bâtiment principal (art. 2.1.3.2)",
        "Performance énergétique": "bâtiments collectifs de plus de 9 m : niveau BBC amélioré, soit 20 % de moins que la réglementation thermique 2012 (art. 2.3)",
        "Stationnement": `commerces et activités de service de moins de 300 m² de surface de plancher : aucune place exigée ; ${SLV_LOGEMENTS} ; ${SLV_VELOS} (art. 2.5)`,
      },
      obligations: [
        "Les constructions s'implanteront à l'alignement des voies et emprises publiques, sauf retrait de 2 à 5 m dans les cas prévus (art. 2.1.3.1)",
        "Les constructions s'implanteront en ordre continu d'une limite latérale à l'autre sur 16 m de profondeur au plus depuis l'alignement (art. 2.1.3.2)",
        "Les bâtiments collectifs de plus de 9 m atteindront le niveau BBC amélioré, 20 % sous la réglementation thermique 2012 (art. 2.3)",
        O_STAT_SLV,
      ],
    },
    "06126": {
      nom: "Saint-Martin-du-Var",
      dispositions: {
        "Destinations admises sous conditions": "activités artisanales de 300 m² de surface de plancher au plus (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": "hauteur libre du premier plancher haut de 3,50 m au moins depuis le niveau fini de l'espace public contigu (art. 1.3.6)",
        "Hauteur": "activités hôtelières : 26 m ; équipements d'intérêt collectif et services publics : non réglementée (art. 2.1.2)",
        "Implantation par rapport aux voies": "alignement des voies et emprises publiques ; seul le dernier niveau peut être en retrait, de 2 à 4 m du plan de la façade (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "deux constructions non contiguës sur une même unité foncière distantes au moins de la hauteur à l'égout de la plus haute (art. 2.1.3.3)",
        "Espaces verts et abords": "40 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
        "Stationnement": "habitation : 1 place pour 80 m² de surface de plancher, 1,5 place par logement au moins ; hôtel et autre hébergement touristique : 1 place pour 5 chambres ; établissements d'enseignement, de santé et d'action sociale : 1 place pour 5 chambres ; restauration : 1 place pour 25 m² ; commerce et activités de service : 30 % de la surface de plancher totale, réserves comprises ; bureau : 60 % de la surface de plancher totale ; autres : 1 place pour 50 m² (art. 2.5)",
      },
      obligations: [
        "Les constructions s'implanteront à l'alignement des voies et emprises publiques (art. 2.1.3.1)",
        "Le premier plancher haut aura une hauteur libre de 3,50 m au moins (art. 1.3.6)",
        "40 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
        "Le projet comptera 1 place de stationnement pour 80 m² de surface de plancher d'habitation, et 1,5 place par logement au moins (art. 2.5)",
      ],
    },
    "06033": {
      nom: "Carros",
      dispositions: {
        "Emprise au sol": `${CARROS_LOTS} (art. 2.1.1)`,
        "Hauteur": "équipements d'intérêt collectif et services publics : 18 m (art. 2.1.2)",
        "Implantation par rapport aux voies": `alignement des voies et emprises publiques ; recul de 10 m de l'axe et 5 m des berges des cours d'eau à ciel ouvert de la trame verte et bleue ; ${CARROS_LOTS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `sur les limites séparatives ; ${CARROS_LOTS} (art. 2.1.3.2 et 2.1.3.3)`,
        "Espaces verts et abords": `${CARROS_LOTS} (art. 2.4)`,
        "Stationnement": STAT_CARROS,
      },
      obligations: [
        "Les constructions s'implanteront à l'alignement des voies et emprises publiques (art. 2.1.3.1)",
        "Les constructions se tiendront à 10 m de l'axe et à 5 m des berges des cours d'eau à ciel ouvert de la trame verte et bleue (art. 2.1.3.1)",
        "Les constructions s'implanteront sur les limites séparatives (art. 2.1.3.2)",
        O_STAT_CARROS,
      ],
    },
    "06065": {
      nom: "La Gaude",
      dispositions: { "Emprise au sol": "40 m² au plus par annexe (art. 2.1.1)", "Stationnement": STAT_60 },
      obligations: ["L'emprise au sol de chaque annexe ne dépassera pas 40 m² (art. 2.1.1)", O_STAT_60],
    },
    "06011": {
      nom: "Beaulieu-sur-Mer",
      dispositions: {
        "Hauteur": "hauteur frontale supérieure de un niveau et 3 m au plus à la hauteur à l'égout (art. 2.1.2)",
        "Implantation par rapport aux voies": "implantation des garages non réglementée le long des voies publiques et des routes métropolitaines (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "garages admis sur les limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "annexes accolées à la construction principale, sauf impossibilité technique (art. 2.2.2) ; pergolas et piscines en toiture interdites (art. 2.2.4)",
        "Stationnement": BEAULIEU_STAT,
      },
      obligations: [
        "La hauteur frontale ne dépassera la hauteur à l'égout que d'un niveau et de 3 m au plus (art. 2.1.2)",
        "Les annexes seront accolées à la construction principale, sauf impossibilité technique démontrée (art. 2.2.2)",
      ],
    },
    "06032": {
      nom: "Cap-d'Ail",
      dispositions: {
        "Hauteur": "dans le périmètre des hauteurs maximales du document graphique, hors indication contraire, 0,5 m au plus au-dessus du bâtiment voisin le plus élevé, à l'égout ou à l'acrotère (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": "en cas de retrait, 4 m au moins (art. 2.1.3.2)",
        "Aspect extérieur": "dans la bande de 20 m du plan de zonage le long de la moyenne et de la basse corniche, façades de 12 m de long au plus (art. 2.2.1)",
      },
      obligations: [
        "Dans le périmètre des hauteurs maximales, la hauteur ne dépassera pas de plus de 0,5 m celle du bâtiment voisin le plus élevé (art. 2.1.2)",
        "En cas de retrait, les constructions se tiendront à 4 m au moins des limites séparatives (art. 2.1.3.2)",
      ],
    },
    "06114": {
      nom: "Saint-André-de-la-Roche",
      dispositions: {
        "Hauteur": "dans le périmètre de l'orientation d'aménagement et de programmation La Pointe, hauteur conforme à cette orientation (art. 2.1.2)",
        "Implantation par rapport aux voies": "dans le périmètre de l'orientation d'aménagement et de programmation La Pointe, implantation conforme à cette orientation (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "orientation d'aménagement et de programmation La Pointe ; implantation dans les polygones d'emprise du plan de zonage ; parties sous le niveau de référence des hauteurs admises plus près ou sur les limites (art. 2.1.3.2)",
        "Aspect extérieur": "hauteur des clôtures non réglementée (art. 2.2.9)",
        "Espaces verts et abords": "plantations conformes à l'orientation d'aménagement et de programmation La Pointe dans son périmètre (art. 2.4)",
        "Stationnement": STAT_60_SAINT_ANDRE,
      },
      obligations: [
        "Dans le périmètre de l'orientation d'aménagement et de programmation La Pointe, la hauteur, l'implantation et les plantations s'y conformeront (art. 2.1.2)",
        "Les constructions s'implanteront dans les polygones d'emprise figurés au plan de zonage (art. 2.1.3.2)",
        O_STAT_60,
      ],
    },
    "06117": {
      nom: "Saint-Blaise",
      dispositions: {
        "Hauteur": "9 m à l'égout (art. 2.1.2)",
        "Implantation par rapport aux voies": "2 m au moins des voies et emprises publiques (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "5 m au moins des limites séparatives (art. 2.1.3.2)",
        "Espaces verts et abords": "25 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
        "Stationnement": STAT_CARROS,
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 9 m à l'égout (art. 2.1.2)",
        "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
        "25 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
        O_STAT_CARROS,
      ],
    },
    "06073": {
      nom: "Isola",
      dispositions: {
        "Implantation par rapport aux voies": "3 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "2 m au moins, réductibles par servitude de cour commune ; constructions et aires de stationnement admises en limite (art. 2.1.3.2)",
      },
      obligations: [
        "Les constructions s'implanteront à 3 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Les constructions s'implanteront à 2 m au moins des limites séparatives, sauf servitude de cour commune (art. 2.1.3.2)",
      ],
    },
    "06149": {
      nom: "La Trinité",
      dispositions: {
        "Destinations admises sous conditions": "dépôts et déversements de matériaux totalement interdits (art. 1.2.4)",
        "Implantation par rapport aux voies": `${LA_TRINITE_MARGES_VOIES} ; alignement exigé le long des voies à dispositions architecturales particulières (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${LA_TRINITE_LIMITES} ; ordre continu exigé le long des voies à dispositions architecturales particulières (art. 2.1.3.2)`,
        "Espaces verts et abords": "20 % au moins du terrain en espaces verts (art. 2.4)",
        "Stationnement": `${LA_TRINITE_VL} ; ${LA_TRINITE_2R} ; vélos des salles d'art et de spectacle selon les besoins du projet (art. 2.5)`,
      },
      obligations: [
        O_LA_TRINITE_LIMITES,
        "20 % au moins du terrain sera aménagé en espaces verts (art. 2.4)",
        O_STAT_LA_TRINITE,
      ],
    },
    "06127": {
      nom: "Saint-Martin-Vésubie",
      dispositions: {
        "Implantation par rapport aux limites séparatives": "non réglementée (art. 2.1.3.2)",
        "Aspect extérieur": "règles des toitures sans effet pour les constructions de stationnement et les équipements d'intérêt collectif et services publics (art. 2.2.4) ; hauteur des murs de soutènement non réglementée sur le site de la place de la Gare (art. 2.2.8)",
      },
      obligations: [],
    },
    "06157": {
      nom: "Vence",
      dispositions: {
        "Hauteur": "hauteur frontale de 14 m au plus ; en aval des avenues Joffre et Leclerc, du boulevard Emmanuel Maurel et à partir du n° 550 de l'avenue Émile Hugues, hauteur à l'égout mesurée sur la façade sur rue au niveau de la chaussée, hauteur frontale non réglementée ; équipements d'intérêt collectif et services publics : 18 m à l'égout et en hauteur frontale (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": "sur une limite séparative au moins lorsqu'une construction voisine est en limite ; en cas de retrait, 3 m au moins (art. 2.1.3.2)",
        "Stationnement": `logements : 1 place par logement de moins de 40 m² de surface de plancher, 2 places par logement de 40 m² ou plus, 2 places au plus par logement ; ${VENCE_BUREAUX} (art. 2.5)`,
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 14 m, sauf dans les secteurs en aval des avenues désignées (art. 2.1.2)",
        "Le projet comptera 1 place de stationnement par logement de moins de 40 m² de surface de plancher et 2 places par logement de 40 m² ou plus (art. 2.5)",
      ],
    },
    "06159": {
      nom: "Villefranche-sur-Mer",
      dispositions: { "Hauteur": "hauteur frontale de 12 m au plus (art. 2.1.2)", "Stationnement": STAT_VILLEFRANCHE },
      obligations: ["La hauteur frontale des constructions ne dépassera pas 12 m (art. 2.1.2)", O_STAT_VILLEFRANCHE],
    },
    "06064": {
      nom: "Gattières",
      dispositions: { "Stationnement": `${GATTIERES} ; opérations de plusieurs lots ou logements : places visiteurs égales à 7 % du nombre total de places réalisées (art. 2.5)` },
      obligations: [O_STAT_GATTIERES, "Une opération de plusieurs lots ou logements comptera des places visiteurs égales à 7 % des places réalisées (art. 2.5)"],
    },
    "06109": {
      nom: "La Roquette-sur-Var",
      dispositions: {
        "Implantation par rapport aux limites séparatives": "à la moitié de la hauteur à l'égout au moins, et 5 m au moins (art. 2.1.3.2)",
        "Stationnement": STAT_60,
      },
      obligations: ["Les constructions se tiendront des limites séparatives à la moitié de leur hauteur à l'égout, et à 5 m au moins (art. 2.1.3.2)", O_STAT_60],
    },
    ...stat60(["06060", "06066", "06025", "06147", "06006", "06021", "06034", "06122"]),
  },
};

// Sous-zone UBh, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 202 à 211).
const UBH = {
  sens: "extension des centres urbains, quartiers denses continus (sous-zone UBh)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, ${INTERDITS_UB} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_UB} ; ${ADMIS_FIN} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "60 % au plus (art. 2.1.1)",
    "Hauteur": "12 m à l'égout (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 3 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin ; annexes admises en limite si leur hauteur à l'égout ne dépasse pas 2,50 m, sur un développé de façade de 5 m linéaires au plus (art. 2.1.3.2)",
    "Aspect extérieur": `${ASPECT_UB} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 60 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 3 m au moins des limites séparatives (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06033": {
      nom: "Carros",
      dispositions: {
        "Emprise au sol": `${CARROS_LOTS} (art. 2.1.1)`,
        "Implantation par rapport aux voies": `${CARROS_LOTS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${CARROS_LOTS} (art. 2.1.3.2)`,
        "Espaces verts et abords": `${CARROS_LOTS} (art. 2.4)`,
        "Stationnement": STAT_CARROS,
      },
      obligations: ["Les règles d'emprise, d'implantation et d'espaces verts s'appliqueront à chaque lot issu d'une division (art. 2.1.1)", O_STAT_CARROS],
    },
    "06121": {
      nom: "Saint-Jean-Cap-Ferrat",
      dispositions: {
        "Hauteur": "hauteur frontale supérieure de 3 m au plus à la hauteur maximale à l'égout (art. 2.1.2)",
        "Aspect extérieur": "balcons de 1,50 m de profondeur au plus (art. 2.2.3) ; menuiseries de préférence en bois : volets, persiennes, fenêtres, portes et portillons (art. 2.2.5)",
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas de plus de 3 m la hauteur maximale à l'égout (art. 2.1.2)",
        "Les balcons ne dépasseront pas 1,50 m de profondeur (art. 2.2.3)",
      ],
    },
    ...stat60(["06065", "06060", "06066", "06109", "06025", "06114", "06117", "06147", "06006", "06021", "06034", "06122"]),
    "06046": { nom: "Colomars", dispositions: { "Stationnement": STAT_COLOMARS }, obligations: [O_STAT_COLOMARS] },
    "06064": { nom: "Gattières", dispositions: { "Stationnement": STAT_GATTIERES }, obligations: [O_STAT_GATTIERES] },
    "06123": { nom: "Saint-Laurent-du-Var", dispositions: { "Stationnement": STAT_SLV }, obligations: [O_STAT_SLV] },
    "06157": { nom: "Vence", dispositions: { "Stationnement": STAT_VENCE_60 }, obligations: [O_STAT_VENCE_60] },
  },
};

const NICE_T1_T2 = "toute opération de plus de 4 logements : 40 % au plus du nombre de logements en T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const O_NICE_T1_T2 = "Une opération de plus de 4 logements comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const NICE_ARBRES = "espaces verts de pleine terre plantés d'un arbre de force 20/25 par tranche de 70 m², toute tranche entamée de 50 m² au moins comptant, sauf impossibilité démontrée";
const O_NICE_ARBRES = "Les espaces verts de pleine terre seront plantés d'un arbre de force 20/25 par tranche de 70 m², toute tranche entamée de 50 m² au moins comptant (art. 2.4)";
const RECULS_INDUITS_LIMITES = "dans les reculs induits, dispositifs d'énergie renouvelable ou de récupération d'eau, travaux sur les bâtiments protégés, éléments architecturaux et débords de toiture, balcons, oriels et saillies de 1,20 m au plus, escaliers de secours et ascenseurs ajoutés, parkings et constructions en sous-sol, locaux techniques des infrastructures (tunnel du Paillon), infrastructures publiques, accès, collecte pneumatique des déchets, isolation thermique extérieure empiétant de 30 cm au plus";
const BALCONS_SURPLOMB = "balcons en surplomb à 5 m du sol au moins, saillie de 1,20 m au plus pour une voie de moins de 12 m, de 10 % de la largeur de la voie de 12 à 20 m, de 2 m au plus au-delà de 20 m";

// Sous-zone UBi, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 212 à 224).
const UBI = {
  sens: "extension des centres urbains, quartiers denses continus (sous-zone UBi)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts (sauf à Nice), ${INTERDITS_UB} ; ${BANDES_ET_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Artisanat compatible avec la vocation de la zone ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux induits par une opération autorisée ; ${ADMIS_FIN} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "11 m au faîtage, 11 m à l'étanchéité en cas de toiture-terrasse, sur tout le terrain en l'absence de bande continue ; dans la bande continue, sans hauteur graphique, hauteur mesurée depuis le niveau de la voie ou de l'emprise publique ; hors bande continue, hauteur mesurée depuis le terrain naturel ou excavé, unité foncière de plus de 2 000 m² : même hauteur que dans la bande continue, sans limite à 1,6 fois la largeur de la voie, de moins de 2 000 m² : 6 m à l'égout au plus ; superstructures admises : dispositifs d'énergie renouvelable ou de récupération d'eau et toitures jardins jusqu'à 3,50 m, édicules techniques et d'accès jusqu'à 2,50 m, pour les hôtels garde-corps, acrotères et brise-vent de moins de 1,70 m, édicules et pergolas de moins de 2,50 m ; dépassement de 2 m au plus pour la cohérence avec les bâtiments voisins sur voie ; fermeture de loggias et vérandas admises sous l'égout d'un bâtiment dépassant la hauteur ; extension des volumes et terrasses existants en toiture sans dépasser l'altitude maximale de la construction existante, hors édicules ; travaux conservatoires, de sécurité, d'ascenseur ou de mise en valeur admis sur la partie d'un bâtiment existant qui dépasse la hauteur (art. 2.1.2)",
    "Implantation par rapport aux voies": `Au droit ou en retrait de la limite de la voie, des limites d'implantation ou des marges de recul graphiques ; bande continue de 20 m depuis la limite d'implantation, augmentée de 40 cm pour une isolation thermique extérieure ; retrait supplémentaire de 10 m le long de la pénétrante du Paillon et de l'A8, 8 m le long de leurs bretelles d'accès, 5 m le long de la voie Pierre Mathis, hors annexes d'habitation ; équipements d'intérêt collectif et services publics admis en surplomb, enjambement ou tréfonds des voies et reculs induits, ou sous les viaducs ; surplombs : oriels et éléments ponctuels à 5 m du sol au moins et de 1,20 m au plus, débords de toiture de 1 m, auvents et corniches de 0,5 m, marquises de 3,50 m, devantures de 0,20 m, ${BALCONS_SURPLOMB} ; stationnement public, passages souterrains et locaux balnéaires admis en tréfonds ; surélévation admise dans les reculs induits à 1,6 fois la largeur de la voie au plus, marges en tireté vert à dominante d'espace vert en pleine terre ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `En limites ; accolement à un mur pignon existant, dans la bande continue sans limite de hauteur mais dans l'épaisseur des bâtiments voisins, hors bande continue à 2 m au plus au-dessus du mur ; dans la bande continue, tout bâtiment jusqu'aux limites ; parties de 6 m au plus à l'égout jusqu'aux limites sur toute l'unité foncière ; unité foncière de moins de 2 000 m² : parties de plus de 6 m dans la bande continue ; de plus de 2 000 m² : hors bande continue, parties de plus de 6 m à 6 m au moins des limites ; hors bande continue, balcons de 1,20 m au plus ; ${RECULS_INDUITS_LIMITES} ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)`,
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes, armoires techniques associées et édicules d'ascenseur ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Unité foncière de plus de 2 000 m² : 20 % au moins du terrain en espaces verts paysagers ; pourcentage augmenté de 5 % dans la trame verte et bleue, 60 % de ces espaces verts en pleine terre ; marges de recul sur voie à dominante d'espace vert en pleine terre, hors viaducs ; reculs induits et espaces libres aménagés en espaces paysagers ; stationnement à l'air libre planté d'un arbre de haute tige pour 3 places ; arbres remarquables conservés, transplantés ou remplacés par deux arbres dont un de même essence ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 11 m au faîtage, ou 11 m à l'étanchéité en cas de toiture-terrasse (art. 2.1.2)",
    "Hors bande continue, sur une unité foncière de moins de 2 000 m², la hauteur ne dépassera pas 6 m à l'égout (art. 2.1.2)",
    "Les constructions s'implanteront en limites séparatives ; sur une unité foncière de plus de 2 000 m², hors bande continue, les parties de plus de 6 m à l'égout se tiendront à 6 m au moins des limites (art. 2.1.3.2)",
    "Les constructions se tiendront en outre à 10 m de la limite d'implantation le long de la pénétrante du Paillon et de l'A8, 8 m le long de leurs bretelles et 5 m le long de la voie Pierre Mathis (art. 2.1.3.1)",
    "Sur une unité foncière de plus de 2 000 m², 20 % au moins du terrain sera aménagé en espaces verts paysagers (art. 2.4)",
    "Les places de stationnement à l'air libre seront plantées d'un arbre de haute tige pour 3 places (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06088": {
      nom: "Nice",
      dispositions: {
        "Destinations interdites": "entrepôts admis (art. 1.1.3)",
        "Mixité sociale et fonctionnelle": NICE_T1_T2,
        "Espaces verts et abords": `${NICE_ARBRES} (art. 2.4)`,
        "Stationnement": NICE_VELOS,
      },
      obligations: [O_NICE_T1_T2, O_NICE_ARBRES, O_NICE_VELOS],
    },
  },
};

const ASPECT_UBJ = `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes, armoires techniques associées et édicules d'ascenseur ; ${CLIMATISEURS} ; ${CLOTURES} ; ${HAUT_PAYS}`;
const HAUTEUR_UBJ = "9 m à l'égout et 3 niveaux (R+2) ; polygones du plan de zonage : n° 5 et 7, 12 m ; n° 6, 15 m ; n° 8, 9 m ; règle et spécificités locales sans effet là où le plan de zonage précise une hauteur";
const EXCEPTIONS_VOIES_UBJ = "retrait supplémentaire de 10 m le long de la pénétrante du Paillon et de l'A8, 8 m le long de leurs bretelles d'accès, 5 m le long de la voie Pierre Mathis, hors annexes d'habitation ; équipements d'intérêt collectif et services publics admis en surplomb, enjambement ou tréfonds des voies et reculs induits, ou sous les viaducs ; surplombs : oriels et éléments ponctuels à 5 m du sol au moins et de 1,20 m au plus, débords de toiture de 1 m, auvents et corniches de 0,5 m, marquises de 3,50 m, devantures de 0,20 m, saillies architecturales des terrains de plus de 2 000 m²";
const EV_UBJ = "pourcentage d'espaces verts augmenté de 5 % dans la trame verte et bleue, 60 % de ces espaces verts en pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles";

// Sous-zone UBj, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 225 à 243).
const UBJ = {
  sens: "extension des centres urbains, quartiers denses continus (sous-zone UBj)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts (sauf à Nice), ${INTERDITS_UB} ; ${BANDES_ET_VALLONS} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus, sans limite à Nice ; ${ADMIS_UB} (interdiction totale à La Trinité) ; ${ADMIS_FIN} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; diversité commerciale : dispositions générales (art. 1.3.1, 1.3.3 et 1.3.7)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": `${HAUTEUR_UBJ} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À l'alignement ou à 5 m de la limite des emprises publiques des voies ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} ; ${EXCEPTIONS_VOIES_UBJ} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Sur une limite séparative au moins ; en cas de retrait, 3 m au moins ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${ASPECT_UBJ} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": `${EV_UBJ.charAt(0).toUpperCase()}${EV_UBJ.slice(1)} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 9 m à l'égout et 3 niveaux (R+2), ou la hauteur du polygone ou du plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement ou à 5 m de la limite des emprises publiques des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront sur une limite séparative au moins, ou en retrait de 3 m au moins, sauf spécificité locale (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06075": {
      nom: "Levens",
      dispositions: {
        "Destinations interdites": "camping-cars, villages de vacances, dépôts et déversements de matériaux de toute nature (art. 1.1.3)",
        "Destinations admises sous conditions": "commerces de détail sans limite de surface de plancher (art. 1.2.4)",
        "Implantation par rapport aux limites séparatives": "en limite admise pour des bâtiments accolés de hauteur sensiblement identique (art. 2.1.3.2)",
      },
      obligations: [],
    },
    "06120": {
      nom: "Saint-Étienne-de-Tinée",
      dispositions: {
        "Destinations interdites": "changement de destination des hôtels, autres hébergements touristiques, artisanat et commerce de détail ; sur les parcelles où une construction est identifiée en violet, tout ce que l'article 1.2 n'admet pas (art. 1.1.3)",
        "Destinations admises sous conditions": "commerces de détail de 800 m² de surface de plancher au plus ; sur les parcelles où une construction est identifiée en violet, seulement hôtels et commerces et activités de service en rez-de-chaussée, hors commerce de gros (art. 1.2.4)",
        "Implantation par rapport aux limites séparatives": "sur les limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "balcons sans débord sur l'emprise des voies (art. 2.2.3)",
      },
      obligations: [
        "Les constructions s'implanteront sur les limites séparatives (art. 2.1.3.2)",
        "Les commerces de détail ne dépasseront pas 800 m² de surface de plancher (art. 1.2.4)",
      ],
    },
    "06046": {
      nom: "Colomars",
      dispositions: {
        "Destinations admises sous conditions": "commerces de détail en rez-de-chaussée sans limite de surface de plancher ; installations classées compatibles avec le caractère de la zone et répondant aux besoins des usagers et habitants, sous réserve de l'article R.111-2 du Code de l'urbanisme (art. 1.2.4)",
        "Emprise au sol": "80 % au plus (art. 2.1.1)",
        "Hauteur": "hauteur frontale de 12 m au plus, 15 m pour les équipements d'intérêt collectif et services publics (art. 2.1.2)",
        "Implantation par rapport aux voies": "en cas de retrait, 3 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "en cas de retrait, la moitié de la hauteur à l'égout au moins (art. 2.1.3.2)",
        "Aspect extérieur": "toitures-terrasses interdites, sauf constructions et installations des services publics ou d'intérêt collectif (art. 2.2.4)",
        "Stationnement": "logements : 1 place par tranche entamée de 50 m² de surface de plancher, 1 place par logement au moins, 2 places au moins par logement d'habitation dans le périmètre SR1 du plan de zonage ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)",
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 80 % (art. 2.1.1)",
        "La hauteur frontale des constructions ne dépassera pas 12 m, 15 m pour les équipements d'intérêt collectif (art. 2.1.2)",
        "Le projet comptera 1 place de stationnement par tranche entamée de 50 m² de surface de plancher de logement, et 1 place par logement au moins (art. 2.5)",
      ],
    },
    "06088": {
      nom: "Nice",
      dispositions: {
        "Destinations interdites": "entrepôts admis (art. 1.1.3)",
        "Destinations admises sous conditions": "commerces de détail sans limite de surface de plancher (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": `${NICE_T1_T2.replace(" (art. 1.3.2)", "")} (art. 1.3.2) ; dans le périmètre à trame de points violets du plan de zonage, rez-de-chaussée sur voie destinés, sur 60 % au moins de la largeur de façade, au commerce, à l'artisanat, à l'entrepôt ou aux équipements d'intérêt collectif, pour les façades sur voie de plus de 20 m (art. 1.3.4)`,
        "Hauteur": "12,5 m au faîtage ; superstructures admises : dispositifs d'énergie renouvelable ou de récupération d'eau et toitures jardins jusqu'à 3,50 m, édicules techniques et d'accès jusqu'à 2,50 m, pour les hôtels garde-corps, acrotères et brise-vent de moins de 1,70 m, édicules et pergolas de moins de 2,50 m ; dépassement de 2 m au plus pour la cohérence avec les bâtiments voisins sur voie ; fermeture de loggias et vérandas admises sous l'égout d'un bâtiment dépassant la hauteur ; pour les hôtels, extension des volumes et terrasses existants en toiture sans dépasser l'altitude maximale de la construction existante, hors édicules ; travaux conservatoires, de sécurité, d'ascenseur ou de mise en valeur admis sur la partie d'un bâtiment existant qui dépasse la hauteur ; monuments, clochers, infrastructures, stades, antennes, ouvrages techniques et éléments du plan lumière du port Lympia hors règle de hauteur ; dômes et frontons jusqu'à 5 m au-dessus, sur 15 % de l'emprise au plus (art. 2.1.2)",
        "Implantation par rapport aux voies": `dans les reculs induits, surélévation dans la hauteur maximale, ${RECULS_INDUITS_LIMITES.replace("dans les reculs induits, ", "")} ; ${BALCONS_SURPLOMB} ; stationnement public, passages souterrains et locaux balnéaires admis en tréfonds (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `à 3 m des limites séparatives, sauf accolement à un mur pignon existant, dans l'épaisseur des bâtiments voisins ; ${RECULS_INDUITS_LIMITES} (art. 2.1.3.2)`,
        "Aspect extérieur": "terrasses tropéziennes interdites (art. 2.2.4)",
        "Espaces verts et abords": `15 % au moins du terrain en espaces verts paysagers, dont la moitié en pleine terre ; marges de recul sur voie à dominante d'espace vert en pleine terre, hors viaducs ; reculs induits et espaces libres aménagés en espaces paysagers ; stationnement à l'air libre planté d'un arbre de haute tige pour 3 places ; arbres remarquables conservés, transplantés ou remplacés par deux arbres dont un de même essence ; ${NICE_ARBRES} (art. 2.4)`,
        "Stationnement": NICE_VELOS,
      },
      obligations: [
        O_NICE_T1_T2,
        "La hauteur des constructions ne dépassera pas 12,5 m au faîtage (art. 2.1.2)",
        "Les constructions s'implanteront à 3 m des limites séparatives, sauf accolement à un mur pignon existant (art. 2.1.3.2)",
        "15 % au moins du terrain sera aménagé en espaces verts paysagers, dont la moitié en pleine terre (art. 2.4)",
        O_NICE_ARBRES,
        O_NICE_VELOS,
      ],
    },
    "06059": {
      nom: "Èze",
      dispositions: {
        "Mixité sociale et fonctionnelle": "dans les linéaires commerciaux du plan de zonage, changement de destination interdit sauf vers le commerce de proximité, l'accueil touristique (hébergement et restauration) et les équipements d'intérêt collectif et services publics (art. 1.3.7)",
        "Hauteur": "hauteur frontale de 10,5 m (art. 2.1.2)",
        "Aspect extérieur": "balcons de 1,2 m de saillie au plus sur 2/3 de la longueur de façade au plus, balcons filants interdits (art. 2.2.3)",
      },
      obligations: ["La hauteur frontale des constructions ne dépassera pas 10,5 m (art. 2.1.2)"],
    },
    "06149": {
      nom: "La Trinité",
      dispositions: {
        "Destinations admises sous conditions": "dépôts et déversements de matériaux totalement interdits (art. 1.2.4)",
        "Emprise au sol": "50 % au plus (art. 2.1.1)",
        "Implantation par rapport aux voies": `${LA_TRINITE_MARGES_VOIES} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${LA_TRINITE_LIMITES} (art. 2.1.3.2)`,
        "Aspect extérieur": "balcons filants interdits (art. 2.2.3) ; terrasses tropéziennes interdites (art. 2.2.4)",
        "Espaces verts et abords": "25 % au moins du terrain en espaces verts paysagers (art. 2.4)",
        "Stationnement": `${LA_TRINITE_VL} ; ${LA_TRINITE_2R} (art. 2.5)`,
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
        O_LA_TRINITE_LIMITES,
        "25 % au moins du terrain sera aménagé en espaces verts paysagers (art. 2.4)",
        O_STAT_LA_TRINITE,
      ],
    },
    "06011": {
      nom: "Beaulieu-sur-Mer",
      dispositions: {
        "Hauteur": "hauteur frontale supérieure de un niveau et 3 m au plus à la hauteur à l'égout (art. 2.1.2)",
        "Implantation par rapport aux voies": "implantation des garages non réglementée le long des voies publiques et des routes métropolitaines (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "5 m au moins des limites séparatives ; garages admis sur les limites (art. 2.1.3.2)",
        "Aspect extérieur": "annexes accolées à la construction principale, sauf impossibilité technique (art. 2.2.2) ; pergolas et piscines en toiture interdites (art. 2.2.4)",
        "Espaces verts et abords": "50 % au moins du terrain en espaces de pleine terre (art. 2.4)",
        "Stationnement": BEAULIEU_STAT,
      },
      obligations: [
        "Les constructions s'implanteront à 5 m au moins des limites séparatives, hors garages (art. 2.1.3.2)",
        "50 % au moins du terrain sera aménagé en espaces de pleine terre (art. 2.4)",
      ],
    },
    "06153": {
      nom: "Valdeblore",
      dispositions: {
        "Hauteur": "hauteur frontale de 9 m au plus (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": "4 m au moins des limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "garages et abris-voiture de préférence incorporés ou accolés aux constructions principales (art. 2.2.2) ; balcons de 1 m de profondeur au plus (art. 2.2.3) ; clôtures de 1,5 m au plus, mur-bahut de 30 cm au plus, ou clôture en bois à 2 lisses horizontales espacées de 30 à 50 cm (art. 2.2.9)",
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 9 m (art. 2.1.2)",
        "Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)",
      ],
    },
    "06159": {
      nom: "Villefranche-sur-Mer",
      dispositions: {
        "Hauteur": "hauteur frontale de 9 m au plus (art. 2.1.2)",
        "Implantation par rapport aux voies": "au-delà du recul inscrit au plan de zonage le long des avenues de Verdun et du Général de Gaulle (art. 2.1.3.1)",
        "Aspect extérieur": "bâtiments de type barre évités quand l'insertion dans la composition d'ensemble de la rade l'exige (art. 2.2.1) ; capteurs solaires sur toitures-terrasses seulement (art. 2.2.7)",
        "Stationnement": STAT_VILLEFRANCHE,
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 9 m (art. 2.1.2)",
        "Les constructions s'implanteront au-delà du recul inscrit au plan de zonage le long des avenues de Verdun et du Général de Gaulle (art. 2.1.3.1)",
        O_STAT_VILLEFRANCHE,
      ],
    },
    "06114": {
      nom: "Saint-André-de-la-Roche",
      dispositions: {
        "Implantation par rapport aux limites séparatives": "sur les limites séparatives ou à 4 m au moins, mesurés horizontalement ; équipement collectif ou son extension admis en limite ou à moins de 4 m (art. 2.1.3.2)",
        "Aspect extérieur": "annexes accolées à la construction principale, sauf impossibilité technique (art. 2.2.2) ; création de surface par fermeture de balcons, loggias, terrasses ou vérandas interdite, sauf architecture d'ensemble (art. 2.2.3) ; terrasses tropéziennes interdites (art. 2.2.4)",
        "Stationnement": STAT_60_SAINT_ANDRE,
      },
      obligations: [
        "Les constructions s'implanteront sur les limites séparatives ou à 4 m au moins (art. 2.1.3.2)",
        O_STAT_60,
      ],
    },
    "06109": {
      nom: "La Roquette-sur-Var",
      dispositions: {
        "Aspect extérieur": "balcons filants interdits (art. 2.2.3) ; terrasses tropéziennes interdites (art. 2.2.4)",
        "Stationnement": STAT_60,
      },
      obligations: [O_STAT_60],
    },
    "06102": {
      nom: "Rimplas",
      dispositions: { "Aspect extérieur": "clôtures de 1,5 m au plus (art. 2.2.9)" },
      obligations: ["Les clôtures ne dépasseront pas 1,5 m de hauteur (art. 2.2.9)"],
    },
    "06122": {
      nom: "Saint-Jeannet",
      dispositions: {
        "Aspect extérieur": "murs-bahuts de 0,70 m au plus (art. 2.2.9) ; plages minérales des piscines pouvant être réduites au strict minimum (art. 2.2.10)",
        "Stationnement": `${STAT_60_TEXTE} ; opérations de plusieurs lots ou logements : 1 place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)`,
      },
      obligations: [O_STAT_60, "Une opération de plusieurs lots ou logements comptera 1 place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)"],
    },
    ...stat60(["06065", "06060", "06066", "06025", "06117", "06147", "06006", "06021", "06034"]),
    "06033": { nom: "Carros", dispositions: { "Stationnement": STAT_CARROS }, obligations: [O_STAT_CARROS] },
    "06064": { nom: "Gattières", dispositions: { "Stationnement": STAT_GATTIERES }, obligations: [O_STAT_GATTIERES] },
    "06123": { nom: "Saint-Laurent-du-Var", dispositions: { "Stationnement": STAT_SLV }, obligations: [O_STAT_SLV] },
    "06157": { nom: "Vence", dispositions: { "Stationnement": STAT_VENCE_60 }, obligations: [O_STAT_VENCE_60] },
  },
};

// Secteurs UBj1 et UBj2 : marge de recul graphique, soutènements, espaces verts et stationnement propres.
const VOIES_UBJ_SECTEURS = `À la marge de recul graphique du plan de zonage ou en retrait de celle-ci, aménagements légers (accès, aires de stationnement, aires de rassemblement des ordures ménagères) admis dans la marge ; règle des piscines à 3 m sans effet dans le secteur ; ${COURS_D_EAU} ; ${EXCEPTIONS_VOIES_UBJ} (art. 2.1.3.1)`;
const ENTRE_CONSTRUCTIONS_UBJ = "deux constructions non contiguës, hors piscines et annexes, distantes au moins de la moitié de la hauteur frontale à l'égout de la plus grande, sauf équipements d'intérêt collectif et services publics";
const ASPECT_UBJ_SECTEURS = `${ASPECT_UBJ} ; murs de soutènement de 3,50 m au plus sans remblais, 1,50 m avec remblais (art. 2.2 et cahier de prescriptions architecturales)`;
const STAT_UBJ_SECTEURS = "Normes propres au secteur, les constructions non prévues suivant celles auxquelles elles sont le plus assimilables : logements, 1 place pour 60 m² de surface de plancher entamée, 1 place au plus par logement financé par l'État ; bureaux et commerces, 1 place pour 40 m² entamée ; hôtels et restaurants, 1 place pour 2 chambres et 1 place pour 20 m² de salle de restaurant ; équipements d'intérêt collectif, selon les besoins du projet ; vélos : aire couverte et sécurisée d'une place pour 150 m² de surface de plancher entamée dans les immeubles collectifs de logements, de bureaux et services, et de commerce (art. 2.5)";
const O_STAT_UBJ_SECTEURS = "Le projet comptera 1 place de stationnement pour 60 m² de surface de plancher de logement entamée et 1 place pour 40 m² de bureaux ou de commerces (art. 2.5)";
const O_VELOS_UBJ_SECTEURS = "Les immeubles collectifs de logements, de bureaux ou de commerce comporteront une aire couverte et sécurisée pour les vélos d'une place pour 150 m² de surface de plancher entamée (art. 2.5)";

// Secteur UBj1, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 225 à 243).
const UBJ1 = {
  ...UBJ,
  sens: "extension des centres urbains, quartiers denses continus (secteur UBj1)",
  dispositions: {
    ...UBJ.dispositions,
    "Emprise au sol": "45 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": VOIES_UBJ_SECTEURS,
    "Implantation par rapport aux limites séparatives": `À la moitié de la hauteur frontale à l'égout au moins, et 4 m au moins ; ${ENTRE_CONSTRUCTIONS_UBJ} ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2 et 2.1.3.3)`,
    "Aspect extérieur": ASPECT_UBJ_SECTEURS,
    "Espaces verts et abords": `35 % au moins du terrain en espaces verts de pleine terre ; ${EV_UBJ} (art. 2.4)`,
    "Stationnement": STAT_UBJ_SECTEURS,
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 45 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout et 3 niveaux (R+2), ou la hauteur du polygone ou du plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à la marge de recul graphique du plan de zonage ou en retrait de celle-ci (art. 2.1.3.1)",
    "Les constructions se tiendront des limites séparatives à la moitié de leur hauteur frontale à l'égout, et à 4 m au moins (art. 2.1.3.2)",
    "35 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
    O_STAT_UBJ_SECTEURS,
    O_VELOS_UBJ_SECTEURS,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: sansStationnement(UBJ.communes),
};

// Secteur UBj2, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 225 à 243).
const UBJ2 = {
  ...UBJ,
  sens: "extension des centres urbains, quartiers denses continus (secteur UBj2)",
  dispositions: {
    ...UBJ.dispositions,
    "Emprise au sol": "60 % au plus (art. 2.1.1)",
    "Hauteur": `${HAUTEUR_UBJ} ; hauteur frontale à l'égout de 12 m (art. 2.1.2)`,
    "Implantation par rapport aux voies": VOIES_UBJ_SECTEURS,
    "Implantation par rapport aux limites séparatives": `À 3 m au moins des limites séparatives ; ${ENTRE_CONSTRUCTIONS_UBJ} ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2 et 2.1.3.3)`,
    "Aspect extérieur": ASPECT_UBJ_SECTEURS,
    "Espaces verts et abords": `15 % au moins du terrain en espaces verts de pleine terre ; ${EV_UBJ} (art. 2.4)`,
    "Stationnement": STAT_UBJ_SECTEURS,
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 60 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout et 3 niveaux (R+2), et la hauteur frontale à l'égout 12 m (art. 2.1.2)",
    "Les constructions s'implanteront à la marge de recul graphique du plan de zonage ou en retrait de celle-ci (art. 2.1.3.1)",
    "Les constructions s'implanteront à 3 m au moins des limites séparatives (art. 2.1.3.2)",
    "15 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
    O_STAT_UBJ_SECTEURS,
    O_VELOS_UBJ_SECTEURS,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: sansStationnement(UBJ.communes),
};

// Sous-zone UBk, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 244 à 255).
const UBK = {
  sens: "extension des centres urbains, quartiers denses continus (sous-zone UBk)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, ${INTERDITS_UB} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_UB} ; ${ADMIS_FIN} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "60 % au plus (art. 2.1.1)",
    "Hauteur": "9 m à l'égout (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m de la limite des emprises publiques des voies ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 3 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin ; annexes admises en limite si leur hauteur à l'égout ne dépasse pas 2,50 m, sur un développé de façade de 7 m linéaires au plus (art. 2.1.3.2)",
    "Aspect extérieur": `${ASPECT_UB} ; ${HAUT_PAYS} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Pourcentage d'espaces verts augmenté de 5 % dans la trame verte et bleue, 60 % de ces espaces verts en pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 60 %, sauf spécificité locale (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf spécificité locale (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m de la limite des emprises publiques des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 3 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06075": {
      nom: "Levens",
      dispositions: {
        "Destinations interdites": "parcs résidentiels de loisirs, villages de vacances, camping-cars, décharges, dépôts et déversements de matériaux de toute nature (art. 1.1.3)",
        "Hauteur": "annexes : 3 m (art. 2.1.2)",
        "Implantation par rapport aux voies": "implantation dans l'alignement des deux immeubles voisins admise pour assurer une continuité de volume avec eux (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "5 m au moins des limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "murs de soutènement de 3,5 m au plus sans remblais, 1,5 m avec remblais (art. 2.2.8)",
        "Espaces verts et abords": "20 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
        "Stationnement": `${LEVENS_STAT} ; commerces de plus de 1 000 m² : une aire poids lourd de 16,5 m sur 3,5 m par 1 000 m² de surface de plancher (art. 2.5)`,
      },
      obligations: [
        "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
        "20 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
        O_STAT_LEVENS,
        "Un commerce de plus de 1 000 m² comptera une aire poids lourd de 16,5 m sur 3,5 m par 1 000 m² de surface de plancher (art. 2.5)",
      ],
    },
    "06120": {
      nom: "Saint-Étienne-de-Tinée",
      dispositions: {
        "Destinations interdites": "changement de destination des hôtels, autres hébergements touristiques, artisanat et commerce de détail ; sur les parcelles où une construction est identifiée en violet, tout ce que l'article 1.2 n'admet pas (art. 1.1.3)",
        "Destinations admises sous conditions": "commerces de détail de 500 m² de surface de plancher au plus ; sur les parcelles où une construction est identifiée en violet, seulement hôtels et commerces et activités de service en rez-de-chaussée, hors commerce de gros (art. 1.2.4)",
        "Emprise au sol": "hôtels, autres hébergements touristiques et équipements d'intérêt collectif et services publics : 70 % au plus (art. 2.1.1)",
        "Hauteur": "hauteur à l'égout non réglementée ; hauteur frontale au faîtage de 15 m au plus, 18 m sur 20 % au plus de l'emprise au sol de la construction pour sa composition architecturale (art. 2.1.2)",
        "Aspect extérieur": "annexes incorporées aux constructions principales (art. 2.2.2) ; balcons sans débord sur l'emprise des voies (art. 2.2.3)",
      },
      obligations: [
        "La hauteur frontale au faîtage ne dépassera pas 15 m, ou 18 m sur 20 % au plus de l'emprise au sol (art. 2.1.2)",
        "Les annexes seront incorporées aux constructions principales (art. 2.2.2)",
      ],
    },
    "06153": {
      nom: "Valdeblore",
      dispositions: {
        "Destinations interdites": "changement de destination des hôtels et autres hébergements touristiques (art. 1.1.3)",
        "Emprise au sol": "30 % au plus (art. 2.1.1)",
        "Hauteur": "hauteur frontale de 12 m au plus (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": "4 m au moins des limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "garages et abris-voiture de préférence incorporés ou accolés aux constructions principales (art. 2.2.2) ; balcons de 1 m de profondeur au plus (art. 2.2.3)",
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 30 % (art. 2.1.1)",
        "La hauteur frontale des constructions ne dépassera pas 12 m (art. 2.1.2)",
        "Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)",
      ],
    },
    "06060": {
      nom: "Falicon",
      dispositions: {
        "Emprise au sol": "50 % au plus (art. 2.1.1)",
        "Implantation par rapport aux voies": "implantation admise en limite de la marge de recul graphique (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "implantation admise sur les limites séparatives (art. 2.1.3.2) ; bâtiments d'une même unité foncière distants de 6 m au moins, hors parties enterrées (art. 2.1.3.3)",
        "Aspect extérieur": "façades de 20 m de long au plus, débords et saillies exclus (art. 2.2.3)",
        "Espaces verts et abords": "50 % au moins du terrain en espaces verts, dont 20 % en espaces verts de pleine terre (art. 2.4)",
        "Stationnement": STAT_60,
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
        "Les bâtiments d'une même unité foncière se tiendront à 6 m au moins les uns des autres (art. 2.1.3.3)",
        "50 % au moins du terrain sera aménagé en espaces verts, dont 20 % en pleine terre (art. 2.4)",
        O_STAT_60,
      ],
    },
    "06144": {
      nom: "La Tour",
      dispositions: {
        "Emprise au sol": "70 % au plus (art. 2.1.1)",
        "Implantation par rapport aux limites séparatives": "implantation admise sur les limites séparatives (art. 2.1.3.2)",
      },
      obligations: ["L'emprise au sol des constructions ne dépassera pas 70 % (art. 2.1.1)"],
    },
    "06157": {
      nom: "Vence",
      dispositions: { "Espaces verts et abords": "25 % au moins du terrain en espaces verts (art. 2.4)", "Stationnement": STAT_VENCE_60 },
      obligations: ["25 % au moins du terrain sera aménagé en espaces verts (art. 2.4)", O_STAT_VENCE_60],
    },
    ...stat60(["06065", "06066", "06109", "06025", "06114", "06117", "06147", "06006", "06021", "06034", "06122"]),
    "06033": { nom: "Carros", dispositions: { "Stationnement": STAT_CARROS }, obligations: [O_STAT_CARROS] },
    "06046": { nom: "Colomars", dispositions: { "Stationnement": STAT_COLOMARS }, obligations: [O_STAT_COLOMARS] },
    "06064": { nom: "Gattières", dispositions: { "Stationnement": STAT_GATTIERES }, obligations: [O_STAT_GATTIERES] },
    "06123": { nom: "Saint-Laurent-du-Var", dispositions: { "Stationnement": STAT_SLV }, obligations: [O_STAT_SLV] },
  },
};

// Sous-zone UBl, zone d'aménagement concerté de l'Aighetta (tome 1, pages PDF 256 à 264) : base des secteurs
// UBl1 à UBl8, seuls codes du plan de zonage.
const UBL = {
  sens: "extension des centres urbains, quartiers denses continus, zone d'aménagement concerté de l'Aighetta (sous-zone UBl)",
  dispositions: {
    "Destinations interdites": `Industrie, exploitations agricoles et forestières, entrepôts, habitations légères de loisirs, résidences mobiles de loisirs, campings et caravanings, dépôts de véhicules, dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Destinations non interdites par l'article 1.1 dans la limite d'une surface de plancher globale fixée par secteur : 2 959 m² en UBl1, 3 734 m² en UBl2, 1 820 m² en UBl3, 2 600 m² en UBl4, 2 700 m² en UBl5, 4 600 m² en UBl6, 3 980 m² en UBl7, 3 010 m² en UBl8 ; installations classées compatibles avec le caractère de la zone et répondant aux besoins des usagers et habitants ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux induits par une opération autorisée ; dépôts liés au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "15 % au plus (art. 2.1.1)",
    "Hauteur": "9 m à l'égout et 10,5 m de hauteur frontale, sur 60 % de l'emprise au sol autorisée dans les secteurs UBl1, UBl2, UBl3, UBl7 et UBl8, sur 30 % dans les secteurs UBl4, UBl5 et UBl6 (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de l'alignement du boulevard Maréchal Leclerc (RM46) ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "En limite ou à 4 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `Aucun changement significatif de façade ni de toiture ; balcons de 1,20 m de saillie au plus sur 2/3 de la longueur de façade au plus, balcons filants interdits ; ${ASPECT_UB} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Oliviers existants protégés, obligatoirement transplantés si leur abattage est indispensable ; jardins privés plantés d'un arbre de haute tige de 2 m au moins pour 100 m² de jardin, regroupés en bouquets ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Habitat : 1 place pour 60 m² de surface de plancher, 1 place au plus par logement locatif financé par un prêt aidé de l'État, aucune pour l'amélioration de ces logements ; hôtel et autre hébergement touristique : 1 place par chambre ; bureaux : 1 place pour 35 m² ; commerces et artisanat : 1 place pour 60 m² ; équipements d'intérêt collectif et services publics : selon les caractéristiques de l'opération (art. 2.5)",
    "Performance énergétique": "Non réglementée (art. 2.3)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 15 % (art. 2.1.1)",
    "Les constructions s'implanteront à 5 m au moins de l'alignement du boulevard Maréchal Leclerc (RM46) (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite séparative ou à 4 m au moins (art. 2.1.3.2)",
    "Les oliviers existants seront conservés, ou transplantés si leur abattage est indispensable (art. 2.4)",
    "Les jardins privés seront plantés d'un arbre de haute tige de 2 m au moins pour 100 m² de jardin (art. 2.4)",
    "Le projet comptera 1 place de stationnement pour 60 m² de surface de plancher d'habitat, 1 place pour 35 m² de bureaux et 1 place pour 60 m² de commerces et d'artisanat (art. 2.5)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {},
};

// Secteur de la ZAC de l'Aighetta : surface de plancher globale et part de l'emprise au sol à la hauteur maximale.
const secteurUBL = (code, surface, part) => ({
  ...UBL,
  sens: `extension des centres urbains, quartiers denses continus, zone d'aménagement concerté de l'Aighetta (secteur ${code})`,
  dispositions: {
    ...UBL.dispositions,
    "Destinations admises sous conditions": UBL.dispositions["Destinations admises sous conditions"]
      .replace(/Destinations non interdites[^;]*;/, `Destinations non interdites par l'article 1.1 dans la limite d'une surface de plancher globale de ${surface} m² dans le secteur ;`),
    "Hauteur": `9 m à l'égout et 10,5 m de hauteur frontale, sur ${part} % de l'emprise au sol autorisée (art. 2.1.2)`,
  },
  obligations: [
    `La surface de plancher globale du secteur ne dépassera pas ${surface} m² (art. 1.2.4)`,
    `La hauteur des constructions ne dépassera pas 9 m à l'égout et 10,5 m de hauteur frontale, sur ${part} % de l'emprise au sol autorisée (art. 2.1.2)`,
    ...UBL.obligations,
  ],
});

// Secteurs UBl1 à UBl8, zone d'aménagement concerté de l'Aighetta (tome 1, pages PDF 256 à 264).
const UBL1 = secteurUBL("UBl1", "2 959", 60);
const UBL2 = secteurUBL("UBl2", "3 734", 60);
const UBL3 = secteurUBL("UBl3", "1 820", 60);
const UBL4 = secteurUBL("UBl4", "2 600", 30);
const UBL5 = secteurUBL("UBl5", "2 700", 30);
const UBL6 = secteurUBL("UBl6", "4 600", 30);
const UBL7 = secteurUBL("UBl7", "3 980", 60);
const UBL8 = secteurUBL("UBl8", "3 010", 60);

export const ZONES = {
  UBf: UBF, UBg: UBG, UBh: UBH, UBi: UBI, UBj: UBJ, UBj1: UBJ1, UBj2: UBJ2, UBk: UBK,
  UBl1: UBL1, UBl2: UBL2, UBl3: UBL3, UBl4: UBL4, UBl5: UBL5, UBl6: UBL6, UBl7: UBL7, UBl8: UBL8,
};
