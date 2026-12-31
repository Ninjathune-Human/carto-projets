// Fiches des PPR mouvements de terrain de Castagniers (règlement de 2002, et sa modification qui n'a changé que le
// zonage), d'Èze, de Falicon et de Gattières, rédigées à partir des règlements en vigueur ; modèle et usage :
// app/reglements.js et app/reglements-mouvements.js. Zones rouges : une famille par zone rouge du règlement.
// Zones bleues : une famille par indice de phénomène ; une zone à plusieurs indices prend la famille du premier
// et, en dispositions propres, les règles des autres indices, que le règlement cumule. Les mesures à la charge
// des collectivités restent au règlement.

// Sujets des tableaux des PPR mouvements de terrain.
const SUJETS_MVT = ["Nouveaux projets interdits", "Projets admis", "Étude géotechnique", "Stabilité et parades",
  "Rejets d'eaux", "Implantation", "Accès, réseaux et terrassements", "Végétation", "Stockages"];

const enumeration = (liste) => (liste.length > 1 ? `${liste.slice(0, -1).join(", ")} et ${liste.at(-1)}` : liste[0] ?? "");
const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const minuscule = (t) => t.charAt(0).toLowerCase() + t.slice(1);

const SENS_BLANC = "zone non exposée aux mouvements de terrain (zone blanche du PPR)";
const BLANCHE = { famille: null, sens: SENS_BLANC, dispositions: {}, obligations: [] };
const ABSENT = { famille: null, sens: "code du service PPR absent du règlement ; zone à vérifier sur le plan de zonage", dispositions: {}, obligations: [] };

/**
 * Zone bleue d'un ou plusieurs indices `lettres` ([[clé de famille, nom du phénomène]], dans l'ordre du code) :
 * famille du premier indice ; règles des autres familles en dispositions propres (sauf les projets admis),
 * précédées du nom du phénomène ; obligations de toutes les familles réunies.
 */
function zoneBleue(groupes, lettres) {
  const cles = [...new Set(lettres.map(([c]) => c))];
  const [premiere, ...autres] = cles;
  const noms = (c) => lettres.filter(([k]) => k === c).map(([, n]) => n);
  const parSujet = {};
  for (const c of autres) {
    for (const [s, t] of Object.entries(groupes[c].dispositions)) {
      // Projets admis : ceux de la famille ; les interdictions des autres indices s'y ajoutent.
      if (s === "Projets admis" || t === groupes[premiere].dispositions[s]) continue;
      const liste = (parSujet[s] ??= []);
      const deja = liste.find((e) => e.texte === t);
      if (deja) deja.noms.push(...noms(c));
      else liste.push({ noms: noms(c), texte: t });
    }
  }
  const dispositions = Object.fromEntries(Object.entries(parSujet).map(([s, l]) =>
    [s, l.map((e) => `${majuscule(enumeration(e.noms))} : ${minuscule(e.texte)}`).join(" ; ")]));
  const tous = lettres.map(([, n]) => n);
  return {
    famille: premiere,
    sens: `danger limité : ${enumeration(tous)}${cles.length > 1 ? " ; prescriptions de chaque phénomène cumulées" : ""} ; constructible sous prescriptions`,
    dispositions,
    obligations: [...new Set(cles.flatMap((c) => groupes[c].obligations))],
  };
}

/** Familles d'une fiche : libellé et dispositions de chaque groupe. */
const familles = (groupes) => Object.fromEntries(Object.entries(groupes).map(([c, g]) => [c, { libelle: g.libelle, dispositions: g.dispositions }]));

// Formules communes aux règlements de la DDE des Alpes-Maritimes (2002 à 2008).
const REJETS = (zones, art) => `Eaux usées, pluviales, de drainage et de vidange de piscine évacuées dans les réseaux collectifs ; à défaut, dans un exutoire hors zone exposée ${zones}, capable d'absorber le volume rejeté (fossé ou vallon non érodable, terrain permettant une bonne infiltration) (art. ${art})`;
const OBL_REJETS = (zones, art) => `Les eaux usées, pluviales, de drainage et de vidange de piscine seront évacuées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone exposée ${zones}, capable d'absorber le volume rejeté (art. ${art})`;
const ACCES = (art) => `Accès, aménagements, réseaux (eau, gaz, câbles) et terrassements conçus pour limiter leur sensibilité aux mouvements de terrain et ne pas les aggraver, sur la parcelle, chez les voisins et à l'aval (art. ${art})`;
const OBL_ACCES = (art) => `Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, sur la parcelle, chez les voisins et à l'aval (art. ${art})`;
const CAMPING = "camping et caravaning admis avec des prescriptions d'information, d'alerte et d'évacuation";
const LOISIRS = "habitations légères de loisirs ; parcs résidentiels de loisirs ; parcs d'attraction";
const DESTABILISATION = "Actions dont l'ampleur peut déstabiliser le sol (déboisement, excavation, remblais) ; dépôts et stockages apportant une surcharge dangereuse";
const OBL_DESTABILISATION = (art) => `Aucune action déstabilisant le sol (déboisement, excavation, remblais) ni aucun dépôt apportant une surcharge dangereuse ne sera réalisé (art. ${art})`;
const STOCKAGE_ABRI = (art) => `Produits dangereux ou polluants stockés à l'abri des impacts, et seulement ceux nécessaires à l'utilisation et à l'exploitation des bâtiments autorisés (art. ${art})`;
const OBL_STOCKAGE_ABRI = (art) => `Les produits dangereux ou polluants seront stockés à l'abri des impacts, et seulement ceux nécessaires aux bâtiments autorisés (art. ${art})`;
const VEGETATION = (art) => `Déboisement limité à l'emprise des travaux ; surfaces dénudées végétalisées (art. ${art})`;
const OBL_VEGETATION = (art) => `Le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (art. ${art})`;
const ERP = (art) => `L'utilisation d'un établissement recevant du public existant sera subordonnée à un plan de secours et à des conditions de mise en sécurité des occupants (art. ${art})`;
const CONDITIONS_ROUGE = "sans aggraver les risques ni augmenter significativement le nombre de personnes exposées";

// ---------------------------------------------------------------------------------------------------------------
// Castagniers : règlement de juin 2002 approuvé le 24 juin 2002 ; titre II, chap. 1 (zone rouge, art. II.1 et
// II.2), chap. 2 (zone bleue, indices G, Eb, R, E et C, art. II.3 et II.4) ; titre III (biens existants).
const CT_ZONES_REJET = "au glissement, à l'effondrement ou au ravinement";
const CT_ADMIS = "Tous travaux, ouvrages, aménagements ou constructions hors interdictions de l'art. II.3";
const CT_ETUDES = "Études techniques particulières définissant la protection adaptée à la nature du risque et son dimensionnement (titre II, chap. 2)";
const CT_OBL_ETUDES = "Des études techniques particulières définiront la protection adaptée à la nature du risque et son dimensionnement (titre II, chap. 2)";
const CT_IMPLANTATION = (art) => `Recul de 3 m de la crête de berge et du sommet des talus amont des routes ; couloirs naturels des ravines et vallons préservés (art. ${art})`;
const CT_OBL_IMPLANTATION = (art) => `Les constructions respecteront un recul de 3 m de la crête de berge et du sommet des talus amont des routes, et les couloirs naturels des ravines et vallons seront préservés (art. ${art})`;
const CT_EXISTANTS = [
  "Les ouvrages de protection individuelle et collective contre les mouvements de terrain seront entretenus régulièrement (art. III.1)",
  ERP("III.1"),
];
const CT_INTERDITS_EBOULEMENT = `Camping et caravaning ; ${LOISIRS} (art. II.3.2)`;
const CT_OBL_EBOULEMENT = "Aucun camping ni caravaning, aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ni parc d'attraction ne sera admis (art. II.3.2)";

const CT_GROUPES = {
  R: {
    libelle: "zone rouge",
    dispositions: {
      "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions de l'art. II.2 (art. II.1)",
      "Projets admis": `${majuscule(CONDITIONS_ROUGE)} : entretien et gestion courants des bâtiments existants, extensions limitées à 10 m² de surface hors oeuvre nette, changements de destination, réparations d'un bâtiment sinistré ; sans occupation humaine permanente ni aggravation des risques : annexes des habitations (garages, bassins, piscines), constructions et installations agricoles, forestières ou piscicoles, carrières et leurs installations ; infrastructures de services publics (hors aires de stationnement) à vulnérabilité restreinte, avec des dispositions adaptées au phénomène ; aménagements d'accès aux bâtiments existants ; travaux et ouvrages réduisant les risques (art. II.2)`,
    },
    obligations: [
      "Aucun travail, ouvrage, aménagement ni construction hors des exceptions de la zone rouge ne sera réalisé (art. II.1)",
      `Les extensions resteront limitées à 10 m² de surface hors oeuvre nette ; extensions, changements de destination et réparations seront admis ${CONDITIONS_ROUGE} (art. II.2)`,
      "Les annexes, constructions agricoles, forestières ou piscicoles et carrières n'auront pas d'occupation humaine permanente (art. II.2)",
      ...CT_EXISTANTS,
    ],
  },
  G: {
    libelle: "zones bleues de glissement, indice G",
    dispositions: {
      "Nouveaux projets interdits": `${DESTABILISATION} ; épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures (art. II.3.1)`,
      "Projets admis": `${CT_ADMIS} ; ${CAMPING} (art. II.4 et II.4.1)`,
      "Étude géotechnique": CT_ETUDES,
      "Stabilité et parades": "Projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.4.1)",
      "Rejets d'eaux": REJETS(CT_ZONES_REJET, "II.4.1"),
      "Implantation": CT_IMPLANTATION("II.4.1"),
      "Accès, réseaux et terrassements": ACCES("II.4.1"),
      "Végétation": VEGETATION("II.4.1"),
    },
    obligations: [
      OBL_DESTABILISATION("II.3.1"),
      "Aucun épandage d'eau, hors irrigation contrôlée des cultures, ne sera réalisé (art. II.3.1)",
      "Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.4.1)",
      CT_OBL_ETUDES,
      OBL_REJETS(CT_ZONES_REJET, "II.4.1"),
      CT_OBL_IMPLANTATION("II.4.1"),
      OBL_ACCES("II.4.1"),
      OBL_VEGETATION("II.4.1"),
      ...CT_EXISTANTS,
    ],
  },
  Eb: {
    libelle: "zones bleues d'éboulement, indice Eb",
    dispositions: {
      "Nouveaux projets interdits": CT_INTERDITS_EBOULEMENT,
      "Projets admis": `${CT_ADMIS} (art. II.4)`,
      "Étude géotechnique": CT_ETUDES,
      "Stabilité et parades": "Projet tenant compte du risque d'atteinte par les éboulements et adapté en conséquence (art. II.4.2)",
      "Stockages": STOCKAGE_ABRI("II.4.2"),
    },
    obligations: [
      CT_OBL_EBOULEMENT,
      "Le projet tiendra compte du risque d'atteinte par les éboulements et sera adapté en conséquence (art. II.4.2)",
      CT_OBL_ETUDES,
      OBL_STOCKAGE_ABRI("II.4.2"),
      ...CT_EXISTANTS,
    ],
  },
  E: {
    libelle: "zones bleues d'effondrement, indice E",
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures ; pompage dans les nappes (art. II.3.4)",
      "Projets admis": `${CT_ADMIS} (art. II.4)`,
      "Étude géotechnique": CT_ETUDES,
      "Stabilité et parades": "Projet tenant compte de la présence éventuelle de cavités et adapté en conséquence (art. II.4.3)",
      "Rejets d'eaux": REJETS(CT_ZONES_REJET, "II.4.3"),
    },
    obligations: [
      "Aucun épandage d'eau, hors irrigation contrôlée des cultures, ni aucun pompage dans les nappes ne sera réalisé (art. II.3.4)",
      "Le projet tiendra compte de la présence éventuelle de cavités et sera adapté en conséquence (art. II.4.3)",
      CT_OBL_ETUDES,
      OBL_REJETS(CT_ZONES_REJET, "II.4.3"),
      ...CT_EXISTANTS,
    ],
  },
  Ra: {
    libelle: "zones bleues de ravinement, indice R",
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau à la surface du sol, sauf irrigation contrôlée des cultures (art. II.3.3)",
      "Projets admis": `${CT_ADMIS} ; ${CAMPING} (art. II.4 et II.4.4)`,
      "Étude géotechnique": CT_ETUDES,
      "Rejets d'eaux": REJETS(CT_ZONES_REJET, "II.4.4"),
      "Implantation": CT_IMPLANTATION("II.4.4"),
      "Accès, réseaux et terrassements": ACCES("II.4.4"),
      "Végétation": "Déboisement limité à l'emprise des projets ; surfaces dénudées végétalisées (art. II.4.4)",
    },
    obligations: [
      "Aucun épandage d'eau à la surface du sol, hors irrigation contrôlée des cultures, ne sera réalisé (art. II.3.3)",
      CT_OBL_ETUDES,
      OBL_REJETS(CT_ZONES_REJET, "II.4.4"),
      CT_OBL_IMPLANTATION("II.4.4"),
      OBL_ACCES("II.4.4"),
      "Le déboisement sera limité à l'emprise des projets et les surfaces dénudées seront végétalisées (art. II.4.4)",
      ...CT_EXISTANTS,
    ],
  },
  C: {
    libelle: "zones bleues de coulée, indice C",
    dispositions: {
      "Nouveaux projets interdits": CT_INTERDITS_EBOULEMENT,
      "Projets admis": `${CT_ADMIS} (art. II.4)`,
      "Étude géotechnique": CT_ETUDES,
      "Stabilité et parades": "Projet capable de résister aux poussées des coulées (art. II.4.5)",
      "Implantation": "Couloirs naturels des ravines et vallons préservés (art. II.4.5)",
      "Végétation": "Surfaces dénudées végétalisées (art. II.4.5)",
    },
    obligations: [
      CT_OBL_EBOULEMENT,
      "Le projet pourra résister aux poussées des coulées (art. II.4.5)",
      CT_OBL_ETUDES,
      "Les surfaces dénudées seront végétalisées et les couloirs naturels des ravines et vallons préservés (art. II.4.5)",
      ...CT_EXISTANTS,
    ],
  },
};
const CT_LETTRES = { G: ["G", "glissement"], Eb: ["Eb", "éboulement"], E: ["E", "effondrement"], R: ["Ra", "ravinement"], C: ["C", "coulée"] };
const ct = (...l) => zoneBleue(CT_GROUPES, l.map((x) => CT_LETTRES[x]));

const CT_NOM = "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Castagniers";
const CT_LIEN = "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/25625/214694/file/Reglement.pdf";
// Codes du service : « R » désigne la zone rouge (le règlement ne donne pas d'indice à la zone rouge) quand le
// service la sert en rouge (CT_MT_2015), et la zone bleue de ravinement, indice R, quand il la sert en bleu
// (CT_MT_2001, qui n'a aucune zone rouge dans le service) ; les codes composés qui commencent par R (RC, RCEb,
// RCEbG, RG) portent l'indice R de ravinement de la zone bleue.
const CT_ZONES = {
  R: {
    famille: "R",
    sens: "danger fort : mouvements de terrain de grande ampleur, sans parade possible sur les unités foncières ; inconstructible sauf exceptions",
    dispositions: {},
    obligations: CT_GROUPES.R.obligations,
  },
  "R (zone bleue)": ct("R"),
  G: ct("G"),
  Eb: ct("Eb"),
  E: ct("E"),
  EbG: ct("Eb", "G"),
  GE: ct("G", "E"),
  RC: ct("R", "C"),
  RCEb: ct("R", "C", "Eb"),
  RCEbG: ct("R", "C", "Eb", "G"),
  RG: ct("R", "G"),
  NR: BLANCHE,
};
const CASTAGNIERS = {
  id: "CT_MT_2001",
  nom: CT_NOM,
  nomCourt: "PPR mouvements de terrain de Castagniers",
  approbation: "approuvé le 24 juin 2002",
  lien: CT_LIEN,
  sujets: SUJETS_MVT,
  familles: familles(CT_GROUPES),
  zones: CT_ZONES,
};
// Modification du PPR de Castagniers qui n'a changé que le zonage : même règlement.
const CASTAGNIERS_MODIFIE = {
  ...CASTAGNIERS,
  id: "CT_MT_2015",
  approbation: "approuvé le 24 juin 2002 ; zonage modifié le 1er avril 2016 (modification n° 1)",
};

// ---------------------------------------------------------------------------------------------------------------
// Èze : règlement d'avril 2003 approuvé le 23 mai 2003, publié avec le PPR révisé ; titre II, chap. 1 (zone rouge,
// art. II.1 et II.2), chap. 2 (zone bleue, indices G, S, Eb, R, E et A, art. II.3 et II.4) ; titre III.
const EZ_ZONES_REJET = "au glissement, à l'affaissement, à l'effondrement ou au ravinement";
const EZ_ADMIS = "Tous travaux, ouvrages, aménagements ou constructions hors interdictions de l'art. II.3 ; travaux et coupes de bois conformes aux documents de gestion durable des forêts (art. L8 du code forestier), sans aggraver les risques";
const EZ_ETUDES = CT_ETUDES;
const EZ_OBL_ETUDES = CT_OBL_ETUDES;
const EZ_IMPLANTATION = (vallons, art) => `Marge de recul, sans distance fixée par le règlement, par rapport à la crête de berge et au sommet des talus amont des routes ; couloirs naturels ${vallons} préservés (art. ${art})`;
const EZ_OBL_IMPLANTATION = (vallons, art) => `Les constructions respecteront une marge de recul par rapport à la crête de berge et au sommet des talus amont des routes, et les couloirs naturels ${vallons} seront préservés (art. ${art})`;
const EZ_EXISTANTS = [
  "Les particuliers entretiendront régulièrement les ouvrages de protection individuelle contre les mouvements de terrain existant sur leur propriété (art. III.1)",
  ERP("III.1"),
];
const EZ_INTERDITS_EAU_CAVITES = "Épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures ; pompage dans les nappes (art. II.3.4)";
const EZ_OBL_EAU_CAVITES = "Aucun épandage d'eau, hors irrigation contrôlée des cultures, ni aucun pompage dans les nappes ne sera réalisé (art. II.3.4)";

const EZ_GROUPES = {
  R: {
    libelle: "zone rouge",
    dispositions: {
      "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions de l'art. II.2 (art. II.1)",
      "Projets admis": `${majuscule(CONDITIONS_ROUGE)} : entretien et gestion courants des bâtiments existants, extensions limitées à 15 m² de surface hors oeuvre nette, changements de destination, réparations d'un bâtiment sinistré ; sans occupation humaine permanente ni aggravation des risques : annexes des habitations (garages, bassins, piscines), constructions et installations agricoles, forestières ou piscicoles, carrières et leurs installations ; infrastructures de services publics (hors aires de stationnement) à vulnérabilité restreinte, avec des dispositions adaptées au phénomène ; aménagements d'accès ; travaux et ouvrages réduisant les risques ; travaux et coupes de bois de gestion durable des zones boisées (art. II.2)`,
    },
    obligations: [
      "Aucun travail, ouvrage, aménagement ni construction hors des exceptions de la zone rouge ne sera réalisé (art. II.1)",
      `Les extensions resteront limitées à 15 m² de surface hors oeuvre nette ; extensions, changements de destination et réparations seront admis ${CONDITIONS_ROUGE} (art. II.2)`,
      "Les annexes, constructions agricoles, forestières ou piscicoles et carrières n'auront pas d'occupation humaine permanente (art. II.2)",
      ...EZ_EXISTANTS,
    ],
  },
  GS: {
    libelle: "zones bleues de glissement ou de reptation, indices G et S",
    dispositions: {
      "Nouveaux projets interdits": `${DESTABILISATION} ; épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures (art. II.3.1)`,
      "Projets admis": `${EZ_ADMIS} ; ${CAMPING} (art. II.4 et II.4.1)`,
      "Étude géotechnique": EZ_ETUDES,
      "Stabilité et parades": "Projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.4.1)",
      "Rejets d'eaux": REJETS(EZ_ZONES_REJET, "II.4.1"),
      "Implantation": EZ_IMPLANTATION("des ravines et vallons", "II.4.1"),
      "Accès, réseaux et terrassements": ACCES("II.4.1"),
      "Végétation": VEGETATION("II.4.1"),
    },
    obligations: [
      OBL_DESTABILISATION("II.3.1"),
      "Aucun épandage d'eau, hors irrigation contrôlée des cultures, ne sera réalisé (art. II.3.1)",
      "Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.4.1)",
      EZ_OBL_ETUDES,
      OBL_REJETS(EZ_ZONES_REJET, "II.4.1"),
      EZ_OBL_IMPLANTATION("des ravines et vallons", "II.4.1"),
      OBL_ACCES("II.4.1"),
      OBL_VEGETATION("II.4.1"),
      ...EZ_EXISTANTS,
    ],
  },
  Eb: {
    libelle: "zones bleues de chute de blocs, indice Eb",
    dispositions: {
      "Nouveaux projets interdits": `${majuscule(LOISIRS)} ; création de camping et de caravaning (art. II.3.2)`,
      "Projets admis": `${EZ_ADMIS} (art. II.4)`,
      "Étude géotechnique": EZ_ETUDES,
      "Stabilité et parades": "Projet tenant compte du risque d'atteinte par les éboulements et adapté en conséquence (art. II.4.2)",
      "Stockages": STOCKAGE_ABRI("II.4.2"),
    },
    obligations: [
      "Aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ni parc d'attraction, aucun camping ni caravaning ne sera créé (art. II.3.2)",
      "Le projet tiendra compte du risque d'atteinte par les éboulements et sera adapté en conséquence (art. II.4.2)",
      EZ_OBL_ETUDES,
      OBL_STOCKAGE_ABRI("II.4.2"),
      ...EZ_EXISTANTS,
    ],
  },
  Ra: {
    libelle: "zones bleues de ravinement, indice R",
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau à la surface du sol, sauf irrigation contrôlée des cultures (art. II.3.3)",
      "Projets admis": `${EZ_ADMIS} ; ${CAMPING} (art. II.4 et II.4.3)`,
      "Étude géotechnique": EZ_ETUDES,
      "Rejets d'eaux": REJETS(EZ_ZONES_REJET, "II.4.3"),
      "Implantation": EZ_IMPLANTATION("des vallons", "II.4.3"),
      "Accès, réseaux et terrassements": ACCES("II.4.3"),
      "Végétation": "Déboisement limité à l'emprise des projets ; surfaces dénudées végétalisées (art. II.4.3)",
    },
    obligations: [
      "Aucun épandage d'eau à la surface du sol, hors irrigation contrôlée des cultures, ne sera réalisé (art. II.3.3)",
      EZ_OBL_ETUDES,
      OBL_REJETS(EZ_ZONES_REJET, "II.4.3"),
      EZ_OBL_IMPLANTATION("des vallons", "II.4.3"),
      OBL_ACCES("II.4.3"),
      "Le déboisement sera limité à l'emprise des projets et les surfaces dénudées seront végétalisées (art. II.4.3)",
      ...EZ_EXISTANTS,
    ],
  },
  E: {
    libelle: "zones bleues d'effondrement, indice E",
    dispositions: {
      "Nouveaux projets interdits": EZ_INTERDITS_EAU_CAVITES,
      "Projets admis": `${EZ_ADMIS} (art. II.4)`,
      "Étude géotechnique": EZ_ETUDES,
      "Stabilité et parades": "Projet tenant compte de la présence éventuelle de cavités et adapté en conséquence (art. II.4.4)",
      "Rejets d'eaux": REJETS(EZ_ZONES_REJET, "II.4.4"),
    },
    obligations: [
      EZ_OBL_EAU_CAVITES,
      "Le projet tiendra compte de la présence éventuelle de cavités et sera adapté en conséquence (art. II.4.4)",
      EZ_OBL_ETUDES,
      OBL_REJETS(EZ_ZONES_REJET, "II.4.4"),
      ...EZ_EXISTANTS,
    ],
  },
  A: {
    libelle: "zones bleues d'affaissement, indice A",
    dispositions: {
      "Nouveaux projets interdits": EZ_INTERDITS_EAU_CAVITES,
      "Projets admis": `${EZ_ADMIS} (art. II.4)`,
      "Étude géotechnique": EZ_ETUDES,
      "Stabilité et parades": "Projet capable de résister aux tassements différentiels (art. II.4.5)",
      "Rejets d'eaux": REJETS(EZ_ZONES_REJET, "II.4.5"),
    },
    obligations: [
      EZ_OBL_EAU_CAVITES,
      "Le projet pourra résister aux tassements différentiels (art. II.4.5)",
      EZ_OBL_ETUDES,
      OBL_REJETS(EZ_ZONES_REJET, "II.4.5"),
      ...EZ_EXISTANTS,
    ],
  },
};
const EZ_LETTRES = { G: ["GS", "glissement"], S: ["GS", "reptation"], Eb: ["Eb", "chute de blocs"], R: ["Ra", "ravinement"], E: ["E", "effondrement"], A: ["A", "affaissement"] };
const ez = (...l) => zoneBleue(EZ_GROUPES, l.map((x) => EZ_LETTRES[x]));

// Codes du service : « R » est la zone rouge quand le service la sert en rouge, et la zone bleue de ravinement,
// indice R, quand il la sert en bleu (« R (zone bleue) ») ; RS porte les indices R (ravinement) et S (reptation) ;
// « EB » n'est pas un indice du règlement (Eb y est la chute de blocs).
const EZE = {
  id: "EZ_MT_2012",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain d'Èze",
  nomCourt: "PPR mouvements de terrain d'Èze",
  approbation: "approuvé le 23 mai 2003 ; révisé le 16 février 2015 (zonage révisé, règlement de 2003 maintenu)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26046/217438/file/Reglement.pdf",
  sujets: SUJETS_MVT,
  familles: familles(EZ_GROUPES),
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : mouvements de terrain de grande ampleur, sans parade possible sur les unités foncières ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: EZ_GROUPES.R.obligations,
    },
    "R (zone bleue)": ez("R"),
    G: ez("G"),
    Eb: ez("Eb"),
    E: ez("E"),
    A: ez("A"),
    GEb: ez("G", "Eb"),
    RS: ez("R", "S"),
    EB: ABSENT,
    NE: BLANCHE,
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Falicon : règlement approuvé le 6 février 2015 ; titre I (art. I.4 à I.6), titre II, chap. 1 (zone rouge R,
// art. II.1.1 et II.1.2), chap. 2 (zone rouge R*, art. II.2.1 et II.2.2), chap. 3 (zone bleue, indices Eb/Eb*,
// G/G*, R, A et S, art. II.3 et II.4), chap. 4 (risque sismique) ; titre III.
const FA_SEISME = "Bâtiments, équipements et installations nouveaux conformes aux règles parasismiques Eurocode 8 (normes NF EN 1998-1, NF EN 1998-3 et NF EN 1998-5) ; sismicité de niveau 4, moyenne, sur toute la commune (titre II, chap. 4)";
const FA_OBL_SEISME = "Les bâtiments, équipements et installations nouveaux respecteront les règles parasismiques Eurocode 8 (titre II, chap. 4)";
const FA_RECUL = "Recul d'au moins 3 m de la crête des berges des talwegs et du sommet des talus amont des routes, ou de 5 m de l'axe des ravines et vallons";
const FA_OBL_RECUL = (art) => `Les constructions respecteront un recul d'au moins 3 m de la crête des berges des talwegs et du sommet des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. ${art})`;
const FA_VALLONS = "Couloirs naturels des ravines et vallons préservés ; remblaiement d'une ravine ou d'un vallon seulement s'il est nécessaire à un service public, eaux maintenues en surface avec un aménagement contre l'affouillement ou galerie d'écoulement ; busage pour une voirie ou un accès limité à 10 m de large, buses cumulées inférieures à 10 % de la longueur du vallon, dimensionné pour la crue centennale (art. I.5)";
const FA_OBL_VALLONS = "Le projet préservera les couloirs naturels des ravines et vallons ; un busage pour voirie ou accès restera limité à 10 m de large et dimensionné pour la crue centennale (art. I.5)";
const FA_ATTESTATION = "Le permis de construire comportera l'attestation de l'architecte ou d'un expert agréé certifiant la réalisation de l'étude prescrite et sa prise en compte (art. I.4)";
const FA_ENTRETIEN = "Les propriétaires entretiendront les ouvrages de protection implantés sur leur propriété ; les riverains entretiendront les couloirs des ravines et vallons (curage, rive, embâcles) (art. III.2)";
const FA_ERP = "L'utilisation d'un établissement recevant du public existant en zone rouge sera subordonnée à un plan de secours et à des conditions de mise en sécurité des occupants, à établir dans les 2 ans suivant l'approbation (art. III.3)";
const FA_EXCEPTIONS_ETUDE = "étude non exigée pour l'entretien et la gestion courants (sans modification de structure), les changements de destination de moins de 100 m² de surface de plancher et la réparation d'un sinistre sans lien avec une chute de blocs, un ravinement ou un glissement";
const FA_CONTENU_ETUDE = "aléa au droit du projet, contexte géologique et caractéristiques mécaniques du terrain, moyens garantissant la sécurité du projet sans aggraver les risques des parcelles voisines ; positionnement des constructions, niveau et type de fondations, terrassements et surcharges, voies, accès et réseaux";
const FA_ANC = "diagnostic de l'assainissement non collectif pour tout projet sur un bien existant qui en est équipé, remplacement possible en cas de non-conformité";
const FA_CANALISATIONS = "Canalisations de fluides et de gaz et réservoirs d'hydrocarbure totalement étanches à la fin des travaux et résistant à des mouvements de terrain localisés";
const FA_ADMIS_ROUGE = (art) => `${majuscule(CONDITIONS_ROUGE)}, sans créer de risques nouveaux et en préservant les couloirs des ravines et vallons : travaux et ouvrages réduisant les risques ; infrastructures de services publics (voiries et réseaux divers) et leurs équipements, à vulnérabilité restreinte ; équipements techniques des services publics sans occupation humaine permanente, pour une nécessité technique ou environnementale impérative, avec des mesures de protection adaptées ; sans occupation humaine permanente : constructions agricoles, forestières ou piscicoles sans hébergement, carrières et leurs installations ; sur l'existant : entretien et gestion courants, aménagements d'accès, extensions limitées à 15 m² de surface de plancher, reconstruction après un sinistre non causé par un risque du plan, annexes des habitations sans occupation permanente (garages, bassins, piscines), changements de destination hors bâtiments de classe 1 ou 2 et hors établissements recevant du public de types J, R, S et U ; travaux et coupes de bois de gestion durable (art. ${art})`;
const FA_INTERDITS_ROUGE = (art) => `Hors exceptions de l'art. ${art} : tous ouvrages, constructions, occupations et utilisations du sol, travaux, aménagements et installations, y compris aires de stationnement, terrains de sport, création ou extension de bâtiments de classe 1 ou 2, déblais et remblais de tout volume, dépôts de matériaux difficilement déplaçables, stockage de produits polluants, dangereux ou vulnérables`;
const FA_OBL_ROUGE = (zone, art) => `Aucun projet hors des exceptions de la zone ${zone} ne sera réalisé, ni aucune création ou extension de bâtiment de classe 1 ou 2, aire de stationnement ou terrain de sport (art. ${art})`;
const FA_OBL_ROUGE_EXTENSIONS = (art) => `Les extensions resteront limitées à 15 m² de surface de plancher et les changements de destination exclueront les classes 1 et 2 et les établissements recevant du public de types J, R, S et U (art. ${art})`;
const FA_ADMIS_BLEU = "Tous travaux, ouvrages, aménagements ou constructions hors interdictions de l'art. II.3, avec les prescriptions de l'art. II.4 ; travaux et coupes de bois de gestion durable, sans aggraver les risques";

const FA_GROUPES = {
  R: {
    libelle: "zone rouge R, aléa de grande ampleur de chute de blocs ou de pierres seulement",
    dispositions: {
      "Nouveaux projets interdits": `${FA_INTERDITS_ROUGE("II.1.2")} (art. II.1.1)`,
      "Projets admis": FA_ADMIS_ROUGE("II.1.2"),
      "Étude géotechnique": "Pour tout projet, nouveau ou sur l'existant : étude géologique et géotechnique préalable précisant l'aléa de chutes de blocs au droit du projet et définissant les parades, voire le renforcement structurel de la construction (art. II.1.2 ; art. I.4)",
      "Implantation": `${FA_RECUL} (art. II.1.2)`,
      "Accès, réseaux et terrassements": FA_VALLONS,
      "Séisme": FA_SEISME,
    },
    obligations: [
      FA_OBL_ROUGE("R", "II.1.1"),
      FA_OBL_ROUGE_EXTENSIONS("II.1.2"),
      "Tout projet, nouveau ou sur un bien existant, sera précédé d'une étude géologique et géotechnique précisant l'aléa de chutes de blocs et définissant les parades (art. II.1.2)",
      FA_ATTESTATION,
      FA_OBL_RECUL("II.1.2"),
      FA_OBL_VALLONS,
      FA_ENTRETIEN,
      FA_ERP,
      FA_OBL_SEISME,
    ],
  },
  "R*": {
    libelle: "zone rouge R*, au moins un autre aléa de grande ampleur que la chute de blocs",
    dispositions: {
      "Nouveaux projets interdits": `Évacuation des eaux usées, pluviales, de drainage ou de vidange de piscines ou de bassins par infiltration dans le sol ; ${minuscule(FA_INTERDITS_ROUGE("II.2.2"))} (art. II.2.1)`,
      "Projets admis": FA_ADMIS_ROUGE("II.2.2"),
      "Étude géotechnique": `Pour tout projet, nouveau ou sur l'existant : étude géologique et géotechnique préalable : ${FA_CONTENU_ETUDE}, contraintes du chantier ; parades et renforcement structurel en cas de chutes de blocs (art. II.2.2 ; art. I.4)`,
      "Rejets d'eaux": `Eaux usées, pluviales, de drainage et de vidange de piscine ou de bassin évacuées dans les réseaux d'assainissement collectifs ; à défaut, dans les vallons naturels ou cours d'eau classés en zone bleue G* ou en zone rouge R*, capables de les recevoir sans aggraver ni déplacer le risque ; ${FA_ANC} (art. II.2.1 et II.2.2)`,
      "Implantation": `${FA_RECUL} (art. II.2.2)`,
      "Accès, réseaux et terrassements": FA_VALLONS,
      "Séisme": FA_SEISME,
    },
    obligations: [
      FA_OBL_ROUGE("R*", "II.2.1"),
      FA_OBL_ROUGE_EXTENSIONS("II.2.2"),
      "Aucune eau ne sera évacuée par infiltration dans le sol ; les rejets iront aux réseaux collectifs ou, à défaut, aux vallons ou cours d'eau classés G* ou R* capables de les recevoir (art. II.2.1 et II.2.2)",
      "Tout projet, nouveau ou sur un bien existant, sera précédé d'une étude géologique et géotechnique des aléas au droit du projet (art. II.2.2)",
      FA_ATTESTATION,
      FA_OBL_RECUL("II.2.2"),
      FA_OBL_VALLONS,
      FA_ENTRETIEN,
      FA_ERP,
      FA_OBL_SEISME,
    ],
  },
  Eb: {
    libelle: "zones bleues d'éboulement, indices Eb et Eb*",
    dispositions: {
      "Nouveaux projets interdits": `${majuscule(LOISIRS)} ; création et extension de terrains de camping et de caravaning ; terrains de sport (art. II.3.1)`,
      "Projets admis": `${FA_ADMIS_BLEU} (art. II.4 et II.4.1)`,
      "Étude géotechnique": "Étude géotechnique préalable précisant l'aléa de chutes de blocs au droit du projet et définissant les parades, voire le renforcement structurel de la construction (art. II.4.1 ; art. I.4)",
      "Stabilité et parades": "Projet précisant le risque d'atteinte par les éboulements et les parades mises en oeuvre (art. II.4.1)",
      "Accès, réseaux et terrassements": FA_VALLONS,
      "Stockages": STOCKAGE_ABRI("II.4.1"),
      "Séisme": FA_SEISME,
    },
    obligations: [
      "Aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ni parc d'attraction, aucun terrain de sport, aucune création ni extension de terrain de camping ou de caravaning ne sera admis (art. II.3.1)",
      "Le projet sera précédé d'une étude géotechnique précisant l'aléa de chutes de blocs et les parades mises en oeuvre (art. II.4.1)",
      FA_ATTESTATION,
      OBL_STOCKAGE_ABRI("II.4.1"),
      FA_OBL_VALLONS,
      FA_ENTRETIEN,
      FA_OBL_SEISME,
    ],
  },
  "G*": {
    libelle: "zones bleues de glissement de terrain d'aléa moyen ou fort, indice G*",
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur lié à des bâtiments nouveaux ; dépôts et stockages apportant une surcharge dangereuse ; actions dont l'ampleur peut déstabiliser le sol (déboisement, excavation, remblais) (art. II.3.2)",
      "Projets admis": `${FA_ADMIS_BLEU} ; ${CAMPING} (art. II.4 et II.4.2)`,
      "Étude géotechnique": `Projets nouveaux et extensions de plus de 15 m² de surface de plancher : étude géologique et géotechnique préalable : ${FA_CONTENU_ETUDE}, contraintes du chantier ; ${FA_EXCEPTIONS_ETUDE} (art. II.4.2 ; art. I.4)`,
      "Stabilité et parades": "Projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.4.2)",
      "Rejets d'eaux": `Projets nouveaux : eaux usées, pluviales, de drainage et de vidange de piscine et de bassin évacuées dans les réseaux collectifs ; à défaut, dans les vallons naturels ou cours d'eau classés G* ou en zone rouge R*, capables de les recevoir sans aggraver ni déplacer le risque ; ${FA_ANC} (art. II.4.2)`,
      "Implantation": `${FA_RECUL} ; couloirs naturels des ravines et vallons préservés (art. II.4.2)`,
      "Accès, réseaux et terrassements": `${FA_CANALISATIONS} ; ${minuscule(ACCES("II.4.2"))}`,
      "Végétation": VEGETATION("II.4.2"),
      "Séisme": FA_SEISME,
    },
    obligations: [
      "Aucun épandage d'eau lié à un bâtiment nouveau, aucun dépôt en surcharge dangereuse ni aucune action déstabilisant le sol ne sera réalisé (art. II.3.2)",
      "Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.4.2)",
      "Tout projet nouveau, et toute extension de plus de 15 m² de surface de plancher, sera précédé d'une étude géologique et géotechnique (art. II.4.2)",
      FA_ATTESTATION,
      "Les rejets d'eaux des projets nouveaux iront aux réseaux collectifs ou, à défaut, aux vallons ou cours d'eau classés G* ou R* capables de les recevoir (art. II.4.2)",
      "Les canalisations de fluides et de gaz et les réservoirs d'hydrocarbure seront totalement étanches et résisteront à des mouvements de terrain localisés (art. II.4.2)",
      FA_OBL_RECUL("II.4.2"),
      OBL_ACCES("II.4.2"),
      OBL_VEGETATION("II.4.2"),
      FA_OBL_VALLONS,
      FA_ENTRETIEN,
      FA_OBL_SEISME,
    ],
  },
  GR: {
    libelle: "zones bleues de glissement, de ravinement, d'affaissement ou de reptation, indices G, R, A et S",
    dispositions: {
      "Nouveaux projets interdits": "Dépôts et stockages apportant une surcharge dangereuse ; actions dont l'ampleur peut déstabiliser le sol (déboisement, excavation, remblais) (art. II.3.3)",
      "Projets admis": `${FA_ADMIS_BLEU} ; ${CAMPING} (art. II.4 et II.4.3)`,
      "Étude géotechnique": `Projets nouveaux et extensions de plus de 15 m² de surface de plancher : étude géologique et géotechnique préalable : ${FA_CONTENU_ETUDE} ; ${FA_EXCEPTIONS_ETUDE} (art. II.4.3 ; art. I.4)`,
      "Stabilité et parades": "Projet adapté à la nature du terrain pour respecter sa stabilité précaire, et capable de résister aux tassements différentiels en cas d'affaissement (art. II.4.3)",
      "Rejets d'eaux": `Eaux usées, pluviales, de drainage et de vidange de piscine ou de bassin évacuées dans les réseaux collectifs ; à défaut, étude hydrogéologique et géologique préalable définissant un exutoire qui n'aggrave pas l'aléa, rejets admis dans les vallons naturels ou cours d'eau classés G* ou en zone rouge R* capables de les recevoir sans aggraver ni déplacer le risque ; ${FA_ANC} (art. II.4.3)`,
      "Implantation": `${FA_RECUL} ; couloirs naturels des ravines et vallons préservés (art. II.4.3)`,
      "Accès, réseaux et terrassements": `${FA_CANALISATIONS} ; ${minuscule(ACCES("II.4.3"))}`,
      "Végétation": VEGETATION("II.4.3"),
      "Séisme": FA_SEISME,
    },
    obligations: [
      OBL_DESTABILISATION("II.3.3"),
      "Le projet sera adapté à la stabilité précaire du terrain et résistera aux tassements différentiels en cas d'affaissement (art. II.4.3)",
      "Tout projet nouveau, et toute extension de plus de 15 m² de surface de plancher, sera précédé d'une étude géologique et géotechnique (art. II.4.3)",
      FA_ATTESTATION,
      "Les rejets d'eaux iront aux réseaux collectifs ; à défaut, une étude hydrogéologique et géologique préalable définira l'exutoire (art. II.4.3)",
      "Les canalisations de fluides et de gaz et les réservoirs d'hydrocarbure seront totalement étanches et résisteront à des mouvements de terrain localisés (art. II.4.3)",
      FA_OBL_RECUL("II.4.3"),
      OBL_ACCES("II.4.3"),
      OBL_VEGETATION("II.4.3"),
      FA_OBL_VALLONS,
      FA_ENTRETIEN,
      FA_OBL_SEISME,
    ],
  },
};
const FA_LETTRES = {
  Eb: ["Eb", "éboulement de blocs ou de pierres"],
  "Eb*": ["Eb", "éboulement de blocs ou de pierres (aléa moyen ou fort)"],
  "G*": ["G*", "glissement de terrain (aléa moyen ou fort)"],
  G: ["GR", "glissement de terrain"],
  Ra: ["GR", "ravinement"],
  Rl: ["GR", "ravinement (indice Rl, à vérifier)"],
};
const fa = (...l) => zoneBleue(FA_GROUPES, l.map((x) => FA_LETTRES[x]));

const FALICON = {
  id: "FA_MT_2008",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Falicon",
  nomCourt: "PPR mouvements de terrain de Falicon",
  approbation: "approuvé le 6 février 2015",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26181/218374/file/Reglement.pdf",
  sujets: [...SUJETS_MVT, "Séisme"],
  familles: familles(FA_GROUPES),
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : aléa de grande ampleur de chute de blocs ou de pierres seulement ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: FA_GROUPES.R.obligations,
    },
    "R*": {
      famille: "R*",
      sens: "danger fort : au moins un aléa de grande ampleur autre que la chute de blocs (glissement, ravinement, effondrement) ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: FA_GROUPES["R*"].obligations,
    },
    Eb: fa("Eb"),
    "Eb*": fa("Eb*"),
    "EbG*Rl": fa("Eb", "G*", "Rl"),
    G: fa("G"),
    "G*Ra": fa("G*", "Ra"),
    "G*Rl": fa("G*", "Rl"),
    GRl: fa("G", "Rl"),
    Ra: fa("Ra"),
    NR: BLANCHE,
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Gattières : règlement de la modification n° 1 (février 2008) approuvée le 17 mars 2008 ; titre II, chap. 1
// (zone rouge R, art. II.1 et II.2), chap. 2 (zone rouge R*, art. II.3 et II.4), chap. 3 (zone bleue, indices G,
// Eb, A et R, art. II.5 et II.6 ; risque sismique, art. II.7 et II.8) ; titre III.
const GA_ZONES_REJET = "au glissement, à l'affaissement, à l'effondrement ou au ravinement";
const GA_SEISME = "Tous bâtiments, équipements et installations conformes aux règles parasismiques PS 92, avec le coefficient d'amplitude R de l'annexe selon la carte des effets de site (pièce n° 3) ; règles PS-MI 89 révisées 92 possibles pour les maisons individuelles (un étage au plus et un comble ou une terrasse) (art. II.8)";
const GA_OBL_SEISME = "Les bâtiments, équipements et installations respecteront les règles parasismiques PS 92, avec le coefficient d'amplitude de la carte des effets de site, ou PS-MI 89 révisées 92 pour les maisons individuelles (art. II.8)";
const GA_ETUDES = "Études techniques particulières, définies par le maître d'ouvrage et son maître d'oeuvre, pour choisir la protection adaptée à la nature du risque et son dimensionnement (titre II, chap. 3)";
const GA_OBL_ETUDES = "Des études techniques particulières, définies par le maître d'ouvrage et son maître d'oeuvre, fixeront la protection adaptée au risque et son dimensionnement (titre II, chap. 3)";
const GA_ANC = "sans réseau collectif à proximité, réhabilitation ou mise aux normes d'un assainissement autonome caduc ou insuffisant (notamment en cas d'extension) précédée d'une étude géologique et hydrogéologique de l'épandage";
const GA_OBL_ANC = (art) => `Sans réseau collectif à proximité, la réhabilitation d'un assainissement autonome sera précédée d'une étude géologique et hydrogéologique de l'épandage (art. ${art})`;
const GA_ADMIS_BLEU = "Tous travaux, ouvrages, aménagements ou constructions hors interdictions de l'art. II.5 ; travaux et coupes de bois conformes aux documents de gestion durable des forêts (art. L8 du code forestier), sans aggraver les risques";
const GA_EPANDAGE = "épandage d'eau lié à des bâtiments nouveaux, sauf irrigation contrôlée des cultures, parcs et jardins";
const GA_EXISTANTS = [
  "Les ouvrages de protection individuelle et collective contre les mouvements de terrain seront entretenus régulièrement (art. III.1)",
  ERP("III.1"),
];
const GA_RESERVES_ROUGE = "Sans aggraver les risques ni en créer de nouveaux, sans augmenter significativement le nombre de personnes exposées et en préservant les couloirs naturels des ravines et vallons";
const GA_ASSAINISSEMENT_ROUGE = "sans réseau collectif à proximité, réhabilitation d'un assainissement autonome caduc ou insuffisant après une étude géologique et hydrogéologique de l'épandage";
const GA_SANS_OCCUPATION = "sans occupation humaine permanente : annexes des habitations (garages, bassins, piscines), constructions et installations agricoles, forestières ou piscicoles, carrières et leurs installations";
const GA_DESTINATION = "changements de destination des bâtiments existants régulièrement édifiés, hors établissements recevant du public de types J, R, S et U";

const GA_GROUPES = {
  R: {
    libelle: "zone rouge R, au moins un autre aléa que l'éboulement",
    dispositions: {
      "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions de l'art. II.2 (art. II.1)",
      "Projets admis": `${GA_RESERVES_ROUGE} : entretien, aménagement et gestion courants des bâtiments existants régulièrement édifiés et aménagements d'accès à ces bâtiments ; extensions limitées à 15 m² de surface hors oeuvre nette ; réparations d'un bâtiment sinistré ; travaux et ouvrages réduisant les risques ; irrigation contrôlée des cultures, parcs et jardins ; ${GA_ASSAINISSEMENT_ROUGE} ; si les eaux sont évacuées dans les réseaux ou dans un exutoire hors zone rouge : ${GA_DESTINATION}, infrastructures de services publics à vulnérabilité restreinte, aménagements d'accès sans aire de stationnement, et ${GA_SANS_OCCUPATION} ; travaux et coupes de bois de gestion durable (art. II.2)`,
      "Étude géotechnique": "Réhabilitation d'un assainissement autonome : étude géologique et hydrogéologique définissant un épandage qui n'aggrave pas l'aléa (art. II.2)",
      "Rejets d'eaux": "Changements de destination, infrastructures, accès, annexes, constructions agricoles et carrières : eaux usées, pluviales, de drainage et de vidange de piscine et de bassin évacuées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone rouge capable d'absorber le volume rejeté (fossé ou vallon non érodable, terrain permettant une bonne infiltration) (art. II.2)",
      "Implantation": "Couloirs naturels des ravines et vallons préservés (art. II.2)",
      "Séisme": GA_SEISME,
    },
    obligations: [
      "Aucun travail, ouvrage, aménagement ni construction hors des exceptions de la zone rouge R ne sera réalisé (art. II.1)",
      "Les extensions resteront limitées à 15 m² de surface hors oeuvre nette et les changements de destination exclueront les établissements recevant du public de types J, R, S et U (art. II.2)",
      "Les changements de destination, infrastructures, accès, annexes et constructions agricoles ne seront admis que si les eaux sont évacuées dans les réseaux collectifs ou dans un exutoire hors zone rouge (art. II.2)",
      GA_OBL_ANC("II.2"),
      ...GA_EXISTANTS,
      GA_OBL_SEISME,
    ],
  },
  "R*": {
    libelle: "zone rouge R*, éboulement seulement",
    dispositions: {
      "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions de l'art. II.4 (art. II.3)",
      "Projets admis": `${GA_RESERVES_ROUGE} : travaux et ouvrages réduisant les risques ; entretien et gestion courants des bâtiments existants régulièrement édifiés ; extensions limitées à 15 m² de surface hors oeuvre nette ; ${GA_ASSAINISSEMENT_ROUGE} ; ${GA_DESTINATION} ; ${GA_SANS_OCCUPATION} ; infrastructures de services publics (hors aires de stationnement) à vulnérabilité restreinte, avec des dispositions adaptées au phénomène ; aménagements d'accès sans aire de stationnement ; réparations d'un bâtiment sinistré ; travaux et coupes de bois de gestion durable (art. II.4)`,
      "Étude géotechnique": "Réhabilitation d'un assainissement autonome : étude géologique et hydrogéologique définissant un épandage qui n'aggrave pas l'aléa (art. II.4)",
      "Implantation": "Couloirs naturels des ravines et vallons préservés (art. II.4)",
      "Séisme": GA_SEISME,
    },
    obligations: [
      "Aucun travail, ouvrage, aménagement ni construction hors des exceptions de la zone rouge R* ne sera réalisé (art. II.3)",
      "Les extensions resteront limitées à 15 m² de surface hors oeuvre nette et les changements de destination exclueront les établissements recevant du public de types J, R, S et U (art. II.4)",
      "Les annexes, constructions agricoles, forestières ou piscicoles et carrières n'auront pas d'occupation humaine permanente (art. II.4)",
      GA_OBL_ANC("II.4"),
      ...GA_EXISTANTS,
      GA_OBL_SEISME,
    ],
  },
  G: {
    libelle: "zones bleues de glissement, indice G",
    dispositions: {
      "Nouveaux projets interdits": `${DESTABILISATION} ; ${GA_EPANDAGE} (art. II.5.1)`,
      "Projets admis": `${GA_ADMIS_BLEU} ; ${CAMPING} (art. II.6 et II.6.1)`,
      "Étude géotechnique": `${GA_ETUDES.replace(/ \(titre II, chap\. 3\)$/, "")} ; ${GA_ANC} (titre II, chap. 3 ; art. II.6.1)`,
      "Stabilité et parades": "Projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.6.1)",
      "Rejets d'eaux": REJETS(GA_ZONES_REJET, "II.6.1"),
      "Implantation": "Marge de recul, sans distance fixée par le règlement, par rapport à la crête de berge et au sommet des talus amont des routes (art. II.6.1)",
      "Accès, réseaux et terrassements": ACCES("II.6.1"),
      "Végétation": VEGETATION("II.6.1"),
      "Séisme": GA_SEISME,
    },
    obligations: [
      OBL_DESTABILISATION("II.5.1"),
      "Aucun épandage d'eau lié à un bâtiment nouveau, hors irrigation contrôlée des cultures, parcs et jardins, ne sera réalisé (art. II.5.1)",
      "Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.6.1)",
      GA_OBL_ETUDES,
      OBL_REJETS(GA_ZONES_REJET, "II.6.1"),
      GA_OBL_ANC("II.6.1"),
      "Les constructions respecteront une marge de recul par rapport à la crête de berge et au sommet des talus amont des routes (art. II.6.1)",
      OBL_ACCES("II.6.1"),
      OBL_VEGETATION("II.6.1"),
      ...GA_EXISTANTS,
      GA_OBL_SEISME,
    ],
  },
  Eb: {
    libelle: "zones bleues de chute de blocs, indice Eb",
    dispositions: {
      "Nouveaux projets interdits": `Création de camping et de caravaning ; ${LOISIRS} (art. II.5.2)`,
      "Projets admis": `${GA_ADMIS_BLEU} (art. II.6)`,
      "Étude géotechnique": GA_ETUDES,
      "Stabilité et parades": "Projet tenant compte du risque d'atteinte par les éboulements et adapté en conséquence (art. II.6.2)",
      "Stockages": STOCKAGE_ABRI("II.6.2"),
      "Séisme": GA_SEISME,
    },
    obligations: [
      "Aucun camping ni caravaning, aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ni parc d'attraction ne sera créé (art. II.5.2)",
      "Le projet tiendra compte du risque d'atteinte par les éboulements et sera adapté en conséquence (art. II.6.2)",
      GA_OBL_ETUDES,
      OBL_STOCKAGE_ABRI("II.6.2"),
      ...GA_EXISTANTS,
      GA_OBL_SEISME,
    ],
  },
  A: {
    libelle: "zones bleues d'affaissement, indice A",
    dispositions: {
      "Nouveaux projets interdits": `${majuscule(GA_EPANDAGE)} ; pompage dans les nappes (art. II.5.3)`,
      "Projets admis": `${GA_ADMIS_BLEU} (art. II.6)`,
      "Étude géotechnique": `${GA_ETUDES.replace(/ \(titre II, chap\. 3\)$/, "")} ; ${GA_ANC} (titre II, chap. 3 ; art. II.6.3)`,
      "Stabilité et parades": "Projet capable de résister aux tassements différentiels (art. II.6.3)",
      "Rejets d'eaux": REJETS(GA_ZONES_REJET, "II.6.3"),
      "Séisme": GA_SEISME,
    },
    obligations: [
      "Aucun épandage d'eau lié à un bâtiment nouveau, hors irrigation contrôlée des cultures, parcs et jardins, ni aucun pompage dans les nappes ne sera réalisé (art. II.5.3)",
      "Le projet pourra résister aux tassements différentiels (art. II.6.3)",
      GA_OBL_ETUDES,
      OBL_REJETS(GA_ZONES_REJET, "II.6.3"),
      GA_OBL_ANC("II.6.3"),
      ...GA_EXISTANTS,
      GA_OBL_SEISME,
    ],
  },
  Ra: {
    libelle: "zones bleues de ravinement, indice R",
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau à la surface du sol lié à des bâtiments nouveaux, sauf irrigation contrôlée des cultures, parcs et jardins (art. II.5.4)",
      "Projets admis": `${GA_ADMIS_BLEU} ; ${CAMPING} (art. II.6 et II.6.4)`,
      "Étude géotechnique": `${GA_ETUDES.replace(/ \(titre II, chap\. 3\)$/, "")} ; ${GA_ANC} (titre II, chap. 3 ; art. II.6.4)`,
      "Rejets d'eaux": REJETS(GA_ZONES_REJET, "II.6.4"),
      "Implantation": "Recul de 3 m de la crête de berge et du sommet des talus amont des routes ; couloirs naturels des ravines et vallons préservés (art. II.6.4)",
      "Accès, réseaux et terrassements": ACCES("II.6.4"),
      "Végétation": "Déboisement limité à l'emprise des projets ; surfaces dénudées végétalisées (art. II.6.4)",
      "Séisme": GA_SEISME,
    },
    obligations: [
      "Aucun épandage d'eau à la surface du sol lié à un bâtiment nouveau, hors irrigation contrôlée des cultures, parcs et jardins, ne sera réalisé (art. II.5.4)",
      GA_OBL_ETUDES,
      OBL_REJETS(GA_ZONES_REJET, "II.6.4"),
      GA_OBL_ANC("II.6.4"),
      "Les constructions respecteront un recul de 3 m de la crête de berge et du sommet des talus amont des routes, et les couloirs naturels des ravines et vallons seront préservés (art. II.6.4)",
      OBL_ACCES("II.6.4"),
      "Le déboisement sera limité à l'emprise des projets et les surfaces dénudées seront végétalisées (art. II.6.4)",
      ...GA_EXISTANTS,
      GA_OBL_SEISME,
    ],
  },
};
const GA_LETTRES = { G: ["G", "glissement"], Eb: ["Eb", "chute de blocs"], A: ["A", "affaissement"], R: ["Ra", "ravinement"] };
const ga = (...l) => zoneBleue(GA_GROUPES, l.map((x) => GA_LETTRES[x]));

// Codes du service : R et R* sont les deux zones rouges du règlement ; « R » servi en bleu est la zone bleue de
// ravinement, indice R (« R (zone bleue) ») ; REb et RG portent l'indice R (ravinement) de la zone bleue.
const GATTIERES = {
  id: "GA_MT_2006",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Gattières",
  nomCourt: "PPR mouvements de terrain de Gattières",
  approbation: "modification n° 1 approuvée le 17 mars 2008 (date d'approbation initiale à vérifier)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26257/218838/file/ReglementModif1.pdf",
  sujets: [...SUJETS_MVT, "Séisme"],
  familles: familles(GA_GROUPES),
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : aléa de grande ampleur, avec au moins un autre phénomène que l'éboulement ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: GA_GROUPES.R.obligations,
    },
    "R*": {
      famille: "R*",
      sens: "danger fort : aléa de grande ampleur d'éboulement seulement ; inconstructible sauf exceptions",
      dispositions: {},
      obligations: GA_GROUPES["R*"].obligations,
    },
    "R (zone bleue)": ga("R"),
    A: ga("A"),
    Eb: ga("Eb"),
    EbG: ga("Eb", "G"),
    REb: ga("R", "Eb"),
    RG: ga("R", "G"),
    NE: BLANCHE,
  },
};

/** Fiches des documents mouvements de terrain, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [CASTAGNIERS, CASTAGNIERS_MODIFIE, EZE, FALICON, GATTIERES];
