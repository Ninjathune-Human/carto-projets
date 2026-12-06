// Fiches des PPR mouvements de terrain de Nice (hors Cimiez) et des cavités de Cimiez, rédigées à partir des
// règlements en vigueur ; modèle et usage : app/reglements.js. Résumés des projets nouveaux (titre II) ; les
// mesures sur les biens existants restent au règlement.

// Sujets des tableaux des PPR mouvements de terrain.
const SUJETS_MVT = ["Nouveaux projets interdits", "Projets admis", "Étude géotechnique", "Stabilité et parades",
  "Rejets d'eaux", "Implantation", "Accès, réseaux et terrassements", "Végétation", "Stockages"];

// PPR mouvements de terrain de Nice, règlement de janvier 2020 : titre II, chap. 1 (zones rouges, art. 2, 4, 6)
// et chap. 2 (zones bleues, art. 8, 10, 12, 14).
const ETUDE = (art) => `Étude géologique et géotechnique préalable à tout projet : aléa au droit du projet, fondations, terrassements, surcharges, voies et réseaux, eaux pluviales, chantier (art. ${art})`;
const REJETS = (art) => `Eaux usées, pluviales, de drainage et de piscine rejetées dans les réseaux collectifs ; à défaut, hors zones R* et RR*, dans un exutoire défini par une étude hydrogéologique ; pas d'infiltration (art. ${art})`;
const IMPLANTATION = (art) => `Recul d'au moins 3 m de la crête des berges des talwegs et du sommet des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. ${art})`;
const VEGETATION = (art) => `Déboisement limité à l'emprise des travaux, surfaces dénudées végétalisées ; coupes conformes à la gestion durable des forêts (art. ${art})`;
const STOCKAGES = (art) => `Produits dangereux ou polluants stockés à l'abri, et seulement ceux nécessaires aux bâtiments autorisés (art. ${art})`;
const RESEAUX_BLEUS = (art) => `Accès, aménagements, réseaux et terrassements conçus pour ne pas être fragilisés ni aggraver les mouvements de terrain, sur la parcelle comme chez les voisins ; canalisations et réservoirs résistant à des mouvements localisés (art. ${art})`;
const ADMIS_ROUGE = "ouvrages réduisant le risque, terrains de sport ou de loisirs sans hébergement, accès, voiries et réseaux (hors aires de stationnement), ouvrages techniques de services publics sans occupation permanente, busage des ravines limité à 10 m, bâtiments agricoles ou forestiers et carrières sans occupation permanente";

const OBLIGATIONS_COMMUNES = (art) => [
  `Une étude géologique et géotechnique sera réalisée avant le projet ; l'architecte ou un expert agréé en attestera la prise en compte au permis de construire (art. ${art}.2 ; art. I.4)`,
  `Les constructions respecteront un recul d'au moins 3 m des crêtes de berges et des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. ${art}.2)`,
  `Le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (art. ${art}.2)`,
];
const OBLIGATION_REJETS = (art) => `Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire défini par une étude hydrogéologique, hors zones R* et RR* (art. ${art}.2)`;
const OBLIGATION_PARADES = (art) => `Le projet précisera le risque d'atteinte par les éboulements et les parades retenues (art. ${art}.2)`;

// Zone rouge : article, sens, interdictions propres.
function zoneRouge(art, sens, interdits, rejets) {
  return {
    famille: "R",
    sens,
    dispositions: {
      "Nouveaux projets interdits": `${interdits} (art. ${art}.1 A)`,
      "Projets admis": `Seuls sont admis : ${ADMIS_ROUGE} (art. ${art}.1 B)`,
      "Étude géotechnique": ETUDE(`${art}.2`),
      ...(rejets ? { "Rejets d'eaux": REJETS(`${art}.2`) } : {}),
      "Implantation": IMPLANTATION(`${art}.2`),
      "Végétation": VEGETATION(`${art}.2 et ${art}.3`),
      "Stockages": STOCKAGES(`${art}.3`),
    },
    obligations: [
      `Aucune construction hors des exceptions de la zone rouge ne sera réalisée, et aucun bâtiment de classe 1 ou 2 (art. ${art}.1)`,
      ...OBLIGATIONS_COMMUNES(art),
      ...(rejets ? [OBLIGATION_REJETS(art)] : []),
    ],
  };
}

// Phénomènes nommés par les lettres du code d'une zone bleue (E, Eb, Ebp, G, Ra).
const PHENOMENES = [["Ebp", "éboulements dans les poudingues"], ["Eb", "éboulements (chutes de blocs ou de pierres)"],
  ["E", "effondrement"], ["G", "glissement de terrain"], ["Ra", "ravinement"]];
function sensBleu(code) {
  const noms = [];
  let reste = code;
  while (reste) {
    const p = PHENOMENES.find(([l]) => reste.startsWith(l));
    if (!p) break;
    noms.push(p[1]);
    reste = reste.slice(p[0].length);
  }
  const liste = noms.length > 1 ? `${noms.slice(0, -1).join(", ")} et ${noms.at(-1)}` : noms[0];
  return `${liste} ; aléa faible à moyen ; constructible sous prescriptions`;
}

// Groupe de zones bleues tel que le règlement le définit (un article par groupe).
function groupeBleu({ art, libelle, interdits, cavites, eboulements, rejets, camping }) {
  const dispositions = {
    "Nouveaux projets interdits": `${interdits} (art. ${art}.1 A)`,
    "Projets admis": `Tous travaux, ouvrages et constructions hors interdictions ; remblaiement d'une ravine limité aux services publics, busage limité à 10 m (art. ${art}.1 B)`,
    "Étude géotechnique": `${ETUDE(`${art}.2`).replace(/ \(art\. .*\)$/, "")}${cavites ? ", recherche des vides sous l'emprise" : ""} ; impact du projet sur la stabilité des terrains voisins (art. ${art}.2)`,
    "Stabilité et parades": `Projet adapté à la stabilité précaire du terrain et résistant aux tassements différentiels${cavites ? ", tenant compte des cavités" : ""}${eboulements ? " ; parades contre les éboulements précisées" : ""} (art. ${art}.2)`,
    ...(rejets ? { "Rejets d'eaux": REJETS(`${art}.2`) } : {}),
    "Implantation": IMPLANTATION(`${art}.2`),
    "Accès, réseaux et terrassements": RESEAUX_BLEUS(`${art}.2`),
    "Végétation": VEGETATION(`${art}.2 et ${art}.3`),
    "Stockages": `${STOCKAGES(`${art}.3`).replace(/ \(art\. .*\)$/, "")}${camping ? " ; camping et caravaning admis avec information, alerte et évacuation" : ""} (art. ${art}.3)`,
  };
  const obligations = [
    ...OBLIGATIONS_COMMUNES(art),
    ...(eboulements ? [OBLIGATION_PARADES(art)] : []),
    ...(rejets ? [OBLIGATION_REJETS(art)] : []),
    `Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, chez soi comme chez les voisins (art. ${art}.2)`,
  ];
  return { famille: { libelle, dispositions }, obligations };
}

const LOISIRS = "habitations légères et parcs résidentiels de loisirs, parcs d'attraction, création de campings";
const SURCHARGE = "dépôts apportant une surcharge dangereuse, actions déstabilisant le sol (déboisement, excavations, remblais ou déblais excessifs)";
const GROUPES = {
  B8: groupeBleu({ art: 8, libelle: "zones EbERa, EbpERa et EbpEGRa", interdits: `Pompage dans les nappes, ${LOISIRS}, ${SURCHARGE}`, cavites: true, eboulements: true, rejets: true }),
  B10: groupeBleu({ art: 10, libelle: "zones G, Ra et GRa", interdits: `${SURCHARGE.charAt(0).toUpperCase()}${SURCHARGE.slice(1)}`, rejets: true, camping: true }),
  B12: groupeBleu({ art: 12, libelle: "zones EbG, EbpG, EbRa, EbpRa, EbGRa et EbpGRa", interdits: `${LOISIRS.charAt(0).toUpperCase()}${LOISIRS.slice(1)}, ${SURCHARGE}`, eboulements: true, rejets: true }),
  B14: groupeBleu({ art: 14, libelle: "zone Eb", interdits: `${LOISIRS.charAt(0).toUpperCase()}${LOISIRS.slice(1)}, actions déstabilisant le sol (déboisement, excavations, remblais ou déblais excessifs)`, eboulements: true }),
};
// Codes du service PPR (EbG, EbpG) et du règlement (GEb, GEbp) : même groupe.
const CODES_GROUPES = {
  B8: ["EbERa", "EbpERa", "EbpEGRa"], B10: ["G", "Ra", "GRa"], B12: ["EbG", "EbpG", "EbRa", "EbpRa", "EbGRa", "EbpGRa"], B14: ["Eb"],
};

const zonesBleues = Object.fromEntries(Object.entries(CODES_GROUPES).flatMap(([g, codes]) =>
  codes.map((c) => [c, { famille: g, sens: sensBleu(c), dispositions: {}, obligations: GROUPES[g].obligations }])));

const MVT_NICE = {
  id: "NI_MT_2020",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de la commune de Nice (hors colline de Cimiez)",
  nomCourt: "PPR mouvements de terrain de Nice",
  approbation: "approuvé le 16 mars 2020",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/33589/261172/file/3_R%C3%A8glement_compressed.pdf",
  sujets: SUJETS_MVT,
  familles: {
    R: { libelle: "zones rouges R, R* et RR*", dispositions: {} },
    ...Object.fromEntries(Object.entries(GROUPES).map(([g, v]) => [g, v.famille])),
  },
  zones: {
    "R": zoneRouge(2, "risque fort d'éboulements (chutes de blocs ou de pierres) ; inconstructible sauf exceptions",
      "Tous travaux, ouvrages et constructions hors exceptions, dont les bâtiments de classe 1 ou 2", false),
    "R*": zoneRouge(4, "risque fort de glissement, de ravinement ou d'effondrement ; inconstructible sauf exceptions",
      "Tous travaux, ouvrages et constructions hors exceptions, dont les bâtiments de classe 1 ou 2 ; dépôts en surcharge, infiltration des eaux dans le sol, canaux d'irrigation non étanches", true),
    "RR*": zoneRouge(6, "risque fort d'éboulements et d'au moins un autre mouvement de terrain ; inconstructible sauf exceptions",
      "Tous travaux, ouvrages et constructions hors exceptions, dont les bâtiments de classe 1 ou 2 ; dépôts en surcharge, infiltration des eaux dans le sol, canaux d'irrigation non étanches", true),
    ...zonesBleues,
    C: { famille: null, sens: "colline de Cimiez, hors du champ de ce PPR : elle relève du PPR des cavités souterraines de Cimiez", dispositions: {}, obligations: [] },
  },
};

/** Fiches des documents mouvements de terrain, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const REGLEMENTS_MOUVEMENTS = [MVT_NICE];
