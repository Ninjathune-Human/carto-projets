// Fiches des PPR mouvements de terrain de Tourrette-Levens (deux identifiants), Utelle, Valdeblore, Vence
// (règlement de 2005 et modification n° 1) et Villefranche-sur-Mer (révision n° 1), rédigées à partir des
// règlements en vigueur ; modèle : app/reglements-mouvements.js, forme d'une fiche : app/reglements.js.
// Résumés des projets nouveaux et des biens existants (titre II) ; les mesures à la charge des collectivités
// (titre III) restent au règlement.

// Sujets des tableaux des PPR mouvements de terrain.
const SUJETS_MVT = ["Nouveaux projets interdits", "Projets admis", "Étude géotechnique", "Stabilité et parades",
  "Rejets d'eaux", "Implantation", "Accès, réseaux et terrassements", "Végétation", "Stockages"];
const SUJETS_MVT_SEISME = [...SUJETS_MVT, "Séisme"];

/** « A », « A et B », « A, B et C ». */
const enumeration = (liste) => (liste.length > 1 ? `${liste.slice(0, -1).join(", ")} et ${liste.at(-1)}` : liste[0] ?? "");
const minuscule = (t) => t.charAt(0).toLowerCase() + t.slice(1);

const BLANCHE = () => ({ famille: null, sens: "zone non exposée aux mouvements de terrain (zone blanche du PPR)", dispositions: {}, obligations: [] });
const ABSENTE = () => ({ famille: null, sens: "code du service PPR absent du règlement ; zone à vérifier sur le plan de zonage", dispositions: {}, obligations: [] });

/** Indices d'un code de zone bleue (lecture du plus long au plus court), ou null si le code ne se lit pas. */
function decouper(code, indices) {
  const jetons = Object.keys(indices).sort((a, b) => b.length - a.length);
  const parties = [];
  let reste = code;
  while (reste) {
    const j = jetons.find((t) => reste.startsWith(t));
    if (!j) return null;
    parties.push(j);
    reste = reste.slice(j.length);
  }
  return parties.length ? parties : null;
}

/**
 * Zones bleues à indices cumulatifs : pour chaque code, les dispositions des groupes d'indices présents,
 * réunies par sujet (préfixées du groupe quand elles diffèrent), et leurs obligations.
 * indices : { jeton: { groupe, nom } } ; groupes : { g: { indices (noms du groupe), dispositions, obligations } }.
 */
function zonesBleues(codes, { famille, indices, groupes, sujets }) {
  return Object.fromEntries(codes.map((code) => {
    const parties = decouper(code, indices);
    const gs = [...new Set(parties.map((t) => indices[t].groupe))];
    const dispositions = {};
    for (const s of sujets) {
      const textes = new Map();
      for (const g of gs) {
        const t = groupes[g].dispositions[s];
        if (!t) continue;
        if (!textes.has(t)) textes.set(t, []);
        textes.get(t).push(...groupes[g].indices);
      }
      if (!textes.size) continue;
      dispositions[s] = textes.size === 1 ? [...textes.keys()][0]
        : [...textes].map(([t, ls]) => `Indice${ls.length > 1 ? "s" : ""} ${enumeration(ls)} : ${minuscule(t)}`).join(" ; ");
    }
    const noms = [...new Set(parties.map((t) => indices[t].nom))];
    return [code, {
      famille,
      sens: `danger limité : ${enumeration(noms)} ; constructible sous prescriptions`,
      dispositions,
      obligations: [...new Set(gs.flatMap((g) => groupes[g].obligations))],
    }];
  }));
}

// Textes communs à plusieurs règlements.
const VALLONS = (art) => `Couloirs naturels des ravines et vallons préservés ; remblaiement limité d'un vallon seulement s'il est nécessaire à un service public, eaux maintenues en surface du remblai ou galerie d'écoulement ; busage pour une voirie ou un accès limité à 10 m, buses cumulées inférieures à 10 % de la longueur du vallon, dimensionné pour la crue centennale (art. ${art})`;
const RECUL_3_5 = (art) => `Recul d'au moins 3 m de la crête des berges des talwegs et du sommet des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. ${art})`;
const STOCKAGE_EB = (art) => `Produits dangereux ou polluants stockés à l'abri des impacts, et seulement ceux nécessaires aux bâtiments autorisés (combustibles de chauffage) (art. ${art})`;
const ACCES_BLEUS = (art) => `Accès, aménagements, réseaux (eau, gaz, câbles) et terrassements conçus pour minimiser leur sensibilité aux mouvements de terrain et ne pas les aggraver, sur la parcelle, chez les voisins et à l'aval (art. ${art})`;
const ETANCHEITE = "canalisations de fluides et de gaz et réservoirs d'hydrocarbures totalement étanches en fin de travaux et résistant à des mouvements de terrain localisés";
const VEGETATION_BLEUE = (art) => `Déboisement limité à l'emprise des travaux, surfaces dénudées végétalisées (art. ${art})`;
const CAMPING = (art) => `Camping et caravaning admis sous réserve de prescriptions d'information, d'alerte et d'évacuation (art. ${art})`;
const EXUTOIRE = "apte à absorber le volume rejeté (fossé ou vallon non érodable, ou terrain permettant une bonne infiltration, sans dégradation du milieu)";
const LOISIRS_EB = "habitations légères et parcs résidentiels de loisirs, parcs d'attraction";
const SURCHARGE = "dépôts et stockages apportant une surcharge dangereuse ; actions déstabilisant le sol (déboisement, excavation, remblais)";
const EPANDAGE = "épandage d'eau à la surface du sol ou en profondeur, sauf irrigation contrôlée des cultures";
const ERP_JRSU = "établissements recevant du public de types J, R, S et U";
const PS92 = (art) => `Bâtiments, équipements et installations nouveaux soumis aux règles parasismiques PS 92 (norme NF P 06-013/A1) ; maisons individuelles : règles PS-MI 89 révisées 92 admises (norme NF P 06-014/A1) (art. ${art})`;
const OBLIGATION_PS92 = (art) => `Les bâtiments, équipements et installations nouveaux respecteront les règles parasismiques PS 92, ou PS-MI 89 révisées 92 pour les maisons individuelles (art. ${art})`;
const EC8 = "Commune en zone de sismicité 4 (moyenne) ; bâtiments, équipements et installations nouveaux soumis aux règles parasismiques Eurocode 8 (normes NF EN 1998-1, NF EN 1998-3 et NF EN 1998-5)";
const OBLIGATION_EC8 = "Les bâtiments, équipements et installations nouveaux respecteront les règles parasismiques Eurocode 8 (titre II, chap. 4)";

// ---------------------------------------------------------------------------------------------------------
// Tourrette-Levens, règlement approuvé le 1er octobre 2014 : titre I (art. I.4 à I.6), titre II, chap. 1
// (zone rouge R, art. II.1.1 et II.1.2), chap. 2 (zone rouge R*, art. II.2.1 et II.2.2), chap. 3 (zone bleue,
// indices Eb, G, R, S, E cumulatifs, art. II.3 et II.4), chap. 4 (séisme). Même règlement pour la
// modification n° 1 (TL_MT_2015), qui n'a changé que le zonage.

const TL_INTERDITS_ROUGE = "Tous ouvrages, constructions, travaux et occupations du sol hors exceptions, dont les aires de stationnement, les terrains de sport, la création ou l'extension de bâtiments de classe 1 ou 2, les déblais et remblais, les dépôts difficilement déplaçables et le stockage de produits polluants, dangereux ou vulnérables";
const ADMIS_ROUGE = (art, loisirs) => `Sous réserve de ne pas aggraver les risques ni augmenter significativement le nombre de personnes exposées : travaux et ouvrages réduisant les risques${loisirs ? ", terrains de sport ou de loisirs sans hébergement" : ""} ; infrastructures de services publics (voiries et réseaux) à vulnérabilité restreinte ; équipements techniques de services publics sans occupation humaine permanente ; sans occupation humaine permanente, constructions agricoles, forestières ou piscicoles sans hébergement et carrières ; sur les biens existants : entretien courant, aménagements d'accès, extensions limitées à 15 m² de surface de plancher, reconstruction après un sinistre non causé par un risque du plan, annexes des habitations sans occupation permanente, changements de destination hors classes 1 et 2 et hors ${ERP_JRSU} ; coupes de bois de gestion durable (art. ${art})`;
const ETUDE_R = (art) => `Étude géologique et géotechnique préalable à tout projet, nouveau ou sur un bien existant : aléa de chutes de blocs au droit du projet, parades et adaptations de la construction (renforcement structurel) (art. ${art})`;
const ETUDE_RS = (art, pluviales) => `Étude géologique et géotechnique préalable à tout projet : aléas au droit du projet, contexte géologique et caractéristiques mécaniques du terrain, positionnement des constructions, fondations, terrassements et surcharges, voies, accès et réseaux${pluviales ? ", gestion des eaux pluviales" : ""}, chantier ; parades et renforcement de la construction en cas de chutes de blocs (art. ${art})`;
const OBLIGATION_ETUDE = (art, objet) => `Une étude géologique et géotechnique ${objet} ; l'architecte ou un expert agréé en attestera la prise en compte au permis de construire (art. ${art} ; art. I.4)`;
const OBLIGATION_RECUL = (art) => `Les constructions respecteront un recul d'au moins 3 m de la crête des berges des talwegs et du sommet des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. ${art})`;
const SANS_ETUDE = "étude non exigée pour l'entretien courant, les changements de destination de moins de 100 m² de surface de plancher et les réparations après un sinistre sans lien avec un mouvement de terrain";

const TL_REJETS = (art) => `Tous les rejets d'eaux (usées, pluviales, de drainage, de vidange de piscine ou de bassin) dans les réseaux collectifs ; à défaut, dans un exutoire hors zone rouge R* ${EXUTOIRE}, ou dans les vallons et cours d'eau classés R*, défini par une étude hydrogéologique et géologique préalable ; biens existants en assainissement non collectif : diagnostic, remplacement admis s'il n'est pas conforme (art. ${art})`;
const TL_OBLIGATION_REJETS = (art) => `Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géologique, hors zone rouge R* ou dans un vallon classé R* (art. ${art})`;

const TL_ROUGES = {
  R: {
    famille: "R",
    sens: "danger fort : chutes de blocs et de pierres seules ; inconstructible sauf exceptions",
    dispositions: {
      "Nouveaux projets interdits": `${TL_INTERDITS_ROUGE} (art. II.1.1)`,
      "Projets admis": ADMIS_ROUGE("II.1.2", false),
      "Étude géotechnique": ETUDE_R("II.1.2 d"),
      "Implantation": RECUL_3_5("II.1.2 d"),
    },
    obligations: [
      "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé, ni aire de stationnement, terrain de sport ou bâtiment de classe 1 ou 2 (art. II.1.1)",
      OBLIGATION_ETUDE("II.1.2 d", "précisera, avant tout projet, l'aléa de chutes de blocs et les parades ou renforcements de la construction"),
      OBLIGATION_RECUL("II.1.2 d"),
    ],
  },
  "R*": {
    famille: "R",
    sens: "danger fort : glissement, effondrement ou ravinement, avec ou sans chutes de blocs ; inconstructible sauf exceptions",
    dispositions: {
      "Nouveaux projets interdits": `${TL_INTERDITS_ROUGE} ; évacuation des eaux usées, pluviales, de drainage ou de piscine par infiltration dans le sol (art. II.2.1)`,
      "Projets admis": ADMIS_ROUGE("II.2.2", false),
      "Étude géotechnique": ETUDE_RS("II.2.2 d", false),
      "Rejets d'eaux": TL_REJETS("II.2.2 d"),
      "Implantation": RECUL_3_5("II.2.2 d"),
    },
    obligations: [
      "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé, ni aire de stationnement, terrain de sport ou bâtiment de classe 1 ou 2 ; aucune eau ne sera évacuée par infiltration dans le sol (art. II.2.1)",
      OBLIGATION_ETUDE("II.2.2 d", "précisera, avant tout projet, les aléas, les fondations, les terrassements, les réseaux et les conditions du chantier"),
      TL_OBLIGATION_REJETS("II.2.2 d"),
      OBLIGATION_RECUL("II.2.2 d"),
    ],
  },
};

const TL_INDICES = {
  Eb: { groupe: "Eb", nom: "éboulements de blocs ou de pierres" },
  G: { groupe: "GRS", nom: "glissement de terrain" },
  R: { groupe: "GRS", nom: "ravinement" },
  S: { groupe: "GRS", nom: "reptation" },
  E: { groupe: "E", nom: "effondrement" },
};
const TL_ETUDE_BLEUE = (alea, art, pluviales) => `Projets nouveaux et extensions de plus de 15 m² de surface de plancher : étude géologique et géotechnique préalable (aléa ${alea} au droit du projet, positionnement, fondations, terrassements et surcharges, voies, accès et réseaux, ${pluviales ? "gestion des eaux pluviales" : "chantier"}) ; ${SANS_ETUDE} (art. ${art})`;
const TL_GROUPES = {
  Eb: {
    indices: ["Eb"],
    dispositions: {
      "Nouveaux projets interdits": `${LOISIRS_EB.charAt(0).toUpperCase()}${LOISIRS_EB.slice(1)}, création et extension de terrains de camping et de caravaning, terrains de sport (art. II.3.1)`,
      "Étude géotechnique": "Étude géotechnique préalable : aléa de chutes de blocs au droit du projet, parades et adaptations de la construction (renforcement structurel) (art. II.4.1)",
      "Stabilité et parades": "Risque d'atteinte par les éboulements et parades mises en œuvre précisés par le projet (art. II.4.1)",
      "Stockages": STOCKAGE_EB("II.4.1"),
    },
    obligations: [
      "Une étude géotechnique préalable précisera l'aléa de chutes de blocs, et le projet les parades retenues ; l'architecte ou un expert agréé en attestera la prise en compte au permis de construire (art. II.4.1 ; art. I.4)",
      "Les produits dangereux ou polluants seront stockés à l'abri des impacts, seulement pour les besoins des bâtiments autorisés (art. II.4.1)",
    ],
  },
  GRS: {
    indices: ["G", "R", "S"],
    dispositions: {
      "Nouveaux projets interdits": `${SURCHARGE.charAt(0).toUpperCase()}${SURCHARGE.slice(1)} (art. II.3.2)`,
      "Projets admis": CAMPING("II.4.2 c"),
      "Étude géotechnique": TL_ETUDE_BLEUE("G, R ou S", "II.4.2 a", false),
      "Stabilité et parades": "Projets adaptés à la nature du terrain pour respecter sa stabilité précaire (art. II.4.2 a)",
      "Rejets d'eaux": TL_REJETS("II.4.2 b"),
      "Implantation": "Couloirs naturels des ravines et vallons préservés ; marge de recul, non chiffrée par l'article, de la crête des berges des talwegs et du sommet des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. II.4.2 c)",
      "Accès, réseaux et terrassements": `${ETANCHEITE.charAt(0).toUpperCase()}${ETANCHEITE.slice(1)} ; ${minuscule(ACCES_BLEUS("II.4.2 c"))}`,
      "Végétation": VEGETATION_BLEUE("II.4.2 c"),
    },
    obligations: [
      "Le projet sera adapté à la stabilité précaire du terrain (art. II.4.2 a)",
      OBLIGATION_ETUDE("II.4.2 a", "précédera les projets nouveaux et les extensions de plus de 15 m² de surface de plancher"),
      TL_OBLIGATION_REJETS("II.4.2 b"),
      "Les canalisations de fluides et de gaz seront étanches et résisteront à des mouvements localisés ; le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (art. II.4.2 c)",
    ],
  },
  E: {
    indices: ["E"],
    dispositions: {
      "Nouveaux projets interdits": "Terrains de sport, pompage dans les nappes (art. II.3.3)",
      "Étude géotechnique": TL_ETUDE_BLEUE("E", "II.4.4 a", true),
      "Stabilité et parades": "Projets tenant compte de la présence éventuelle de cavités et résistant aux tassements différentiels (art. II.4.4 a)",
      "Rejets d'eaux": TL_REJETS("II.4.4 b"),
    },
    obligations: [
      "Le projet tiendra compte de la présence éventuelle de cavités et résistera aux tassements différentiels (art. II.4.4 a)",
      OBLIGATION_ETUDE("II.4.4 a", "précédera les projets nouveaux et les extensions de plus de 15 m² de surface de plancher"),
      TL_OBLIGATION_REJETS("II.4.4 b"),
    ],
  },
};
const TL_SEISME = `${EC8} depuis le 1er mai 2011 (titre II, chap. 4)`;
const TL_FAMILLES = {
  R: { libelle: "zones rouges R et R*", dispositions: { "Accès, réseaux et terrassements": VALLONS("I.5"), "Séisme": TL_SEISME } },
  B: {
    libelle: "zone bleue",
    dispositions: {
      "Projets admis": "Tous travaux, ouvrages, aménagements ou constructions hors interdictions de l'article II.3, avec les prescriptions de chaque indice, cumulatives ; coupes de bois de gestion durable (art. II.4)",
      "Accès, réseaux et terrassements": VALLONS("I.5"),
      "Séisme": TL_SEISME,
    },
  },
};
const avecSeisme = (zones, obligation) => Object.fromEntries(Object.entries(zones).map(([c, z]) =>
  [c, z.famille === null ? z : { ...z, obligations: [...z.obligations, obligation] }]));

// « R » du service : zone rouge R, ou zone bleue d'indice R (ravinement), d'où la variante « R (zone bleue) ».
const TL_BLEUES = zonesBleues(["Eb", "EbE", "EbES", "EbG", "EbGS", "EbR", "EbS", "G", "GS", "GSR", "R", "RG", "S"],
  { famille: "B", indices: TL_INDICES, groupes: TL_GROUPES, sujets: SUJETS_MVT });
const { R: TL_R_BLEUE, ...TL_AUTRES_BLEUES } = TL_BLEUES;
const TL_ZONES = avecSeisme({
  "": ABSENTE(),
  NR: BLANCHE(),
  ...TL_ROUGES,
  "R (zone bleue)": TL_R_BLEUE,
  ...TL_AUTRES_BLEUES,
  Ebs: ABSENTE(),
}, OBLIGATION_EC8);

const TOURRETTE = (id, approbation, codes) => ({
  id,
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Tourrette-Levens",
  nomCourt: "PPR mouvements de terrain de Tourrette-Levens",
  approbation,
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/28066/229698/file/Reglement.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: TL_FAMILLES,
  zones: Object.fromEntries(codes.map((c) => [c, TL_ZONES[c]])),
});
const TL_CODES = ["", "Eb", "EbE", "EbES", "EbG", "EbGS", "EbR", "EbS", "Ebs", "G", "GS", "GSR", "NR", "R", "R (zone bleue)", "R*", "RG", "S"];

// ---------------------------------------------------------------------------------------------------------
// Utelle, règlement (scan abîmé) : titre II, chap. 1 (zone rouge R, art. II.1.1 et II.1.2), chap. 2 (zone
// rouge R*, art. II.2.1 et II.2.2), chap. 3 (zone bleue, indices G, Eb, R, E cumulatifs, art. II.3 et II.4),
// chap. 4 (séisme, art. II.5).

const UT_INTERDITS_ROUGE = "Tous ouvrages, constructions, travaux et occupations du sol hors exceptions, dont les déblais et remblais, les dépôts difficilement déplaçables et le stockage de produits polluants, dangereux ou vulnérables";
const UT_AUTRES = "sans occupation humaine permanente : infrastructures de services publics et aires de stationnement à vulnérabilité restreinte, annexes des habitations (garages, bassins, piscines)";
const UT_AGRI = "constructions agricoles, forestières ou piscicoles sans hébergement, carrières";
const UT_ROUGES = {
  R: {
    famille: "R",
    sens: "danger fort : chutes de blocs et de pierres seules ; inconstructible sauf exceptions",
    dispositions: {
      "Nouveaux projets interdits": `${UT_INTERDITS_ROUGE} (art. II.1.1)`,
      "Projets admis": `Sous réserve de ne pas aggraver les risques ni augmenter significativement le nombre de personnes exposées : entretien courant des bâtiments existants ; extensions limitées à 15 m² de surface hors œuvre nette ; changements de destination hors ${ERP_JRSU} ; réparation des bâtiments sinistrés ; aménagements d'accès ; terrains de sport ou de loisirs sans hébergement ; travaux et ouvrages réduisant les risques ; ${UT_AUTRES}, ${UT_AGRI} ; coupes de bois de gestion durable (art. II.1.2)`,
      "Implantation": "Couloirs naturels des ravines et vallons préservés (art. II.1.2)",
    },
    obligations: [
      "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé (art. II.1.1)",
      "Les extensions resteront limitées à 15 m² de surface hors œuvre nette et les couloirs naturels des ravines et vallons seront préservés (art. II.1.2)",
    ],
  },
  "R*": {
    famille: "R",
    sens: "danger fort : glissement, effondrement de cavités ou ravinement, avec ou sans chutes de blocs ; inconstructible sauf exceptions",
    dispositions: {
      "Nouveaux projets interdits": `Évacuation des eaux usées, pluviales, de drainage ou de piscine par infiltration dans le sol, sauf irrigation contrôlée des cultures ; ${minuscule(UT_INTERDITS_ROUGE)} (art. II.2.1)`,
      "Projets admis": `Sous réserve de ne pas aggraver les risques ni augmenter significativement le nombre de personnes exposées : entretien courant des bâtiments existants, réparation des bâtiments sinistrés, travaux et ouvrages réduisant les risques ; si les eaux sont rejetées comme prévu ci-dessous : extensions limitées à 15 m² de surface hors œuvre nette, aménagements d'accès, terrains de sport ou de loisirs sans hébergement, changements de destination hors ${ERP_JRSU} ; ${UT_AUTRES} limitées à 15 m² de surface hors œuvre nette, ${UT_AGRI} ; coupes de bois de gestion durable (art. II.2.2)`,
      "Rejets d'eaux": `Tous les rejets d'eaux dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone rouge R* ${EXUTOIRE} (art. II.2.2)`,
      "Implantation": "Couloirs naturels des ravines et vallons préservés (art. II.2.2)",
    },
    obligations: [
      "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé ; aucune eau ne sera évacuée par infiltration dans le sol, sauf irrigation contrôlée (art. II.2.1)",
      "Les eaux usées, pluviales, de drainage et de piscine seront rejetées dans les réseaux collectifs ou dans un exutoire hors zone rouge R* (art. II.2.2)",
    ],
  },
};

const UT_INDICES = {
  Eb: { groupe: "Eb", nom: "éboulements de blocs ou de pierres" },
  G: { groupe: "G", nom: "glissement de terrain" },
  R: { groupe: "R", nom: "ravinement" },
  E: { groupe: "E", nom: "affaissement et effondrement de cavités souterraines" },
};
const UT_REJETS = (lieu, art) => `Tous les rejets d'eaux (usées, pluviales, de drainage, de piscine) dans les réseaux collectifs ; à défaut, dans un exutoire ${lieu}${EXUTOIRE}, défini par une étude hydrogéologique et géotechnique préalable (art. ${art})`;
const UT_OBLIGATION_REJETS = (art) => `Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géotechnique (art. ${art})`;
const UT_RECUL = (art) => `Couloirs naturels des ravines et vallons préservés ; marge de recul, non chiffrée par l'article, de la crête des berges et du sommet des talus amont des routes (art. ${art})`;
const UT_GROUPES = {
  G: {
    indices: ["G"],
    dispositions: {
      "Nouveaux projets interdits": `${EPANDAGE.charAt(0).toUpperCase()}${EPANDAGE.slice(1)} ; ${SURCHARGE} (art. II.3.1)`,
      "Projets admis": CAMPING("II.4.1"),
      "Stabilité et parades": "Projets adaptés à la nature du terrain pour respecter sa stabilité précaire (art. II.4.1)",
      "Rejets d'eaux": "Tous les rejets d'eaux (usées, pluviales, de drainage, de piscine) dans les réseaux collectifs ; à défaut, dans un exutoire apte à absorber le volume rejeté (terrain permettant une bonne infiltration ou fossé capable d'accepter un débit supplémentaire, sans dégradation du milieu), défini par une étude hydrogéologique et géotechnique préalable (art. II.4.1)",
      "Implantation": UT_RECUL("II.4.1"),
      "Accès, réseaux et terrassements": ACCES_BLEUS("II.4.1"),
      "Végétation": VEGETATION_BLEUE("II.4.1"),
    },
    obligations: [
      "Le projet sera adapté à la stabilité précaire du terrain (art. II.4.1)",
      UT_OBLIGATION_REJETS("II.4.1"),
      "Le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (art. II.4.1)",
      "Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, chez soi comme chez les voisins (art. II.4.1)",
    ],
  },
  Eb: {
    indices: ["Eb"],
    dispositions: {
      "Nouveaux projets interdits": `${LOISIRS_EB.charAt(0).toUpperCase()}${LOISIRS_EB.slice(1)}, création de campings et caravanings (art. II.3.2)`,
      "Stabilité et parades": "Projets tenant compte du risque d'atteinte par les éboulements et adaptés en conséquence (art. II.4.2)",
      "Stockages": STOCKAGE_EB("II.4.2"),
    },
    obligations: [
      "Le projet tiendra compte du risque d'atteinte par les éboulements et sera adapté en conséquence (art. II.4.2)",
      "Les produits dangereux ou polluants seront stockés à l'abri des impacts, seulement pour les besoins des bâtiments autorisés (art. II.4.2)",
    ],
  },
  R: {
    indices: ["R"],
    dispositions: {
      "Nouveaux projets interdits": `${EPANDAGE.charAt(0).toUpperCase()}${EPANDAGE.slice(1)} ; ${SURCHARGE} (art. II.3.3)`,
      "Projets admis": CAMPING("II.4.3"),
      "Rejets d'eaux": UT_REJETS("situé hors des zones exposées au ravinement et ", "II.4.3"),
      "Implantation": UT_RECUL("II.4.3"),
      "Accès, réseaux et terrassements": ACCES_BLEUS("II.4.3"),
      "Végétation": "Déboisement limité à l'emprise des projets, surfaces dénudées végétalisées (art. II.4.3)",
    },
    obligations: [
      "Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors des zones de ravinement défini par une étude hydrogéologique et géotechnique (art. II.4.3)",
      "Le déboisement sera limité à l'emprise des projets et les surfaces dénudées seront végétalisées (art. II.4.3)",
    ],
  },
  E: {
    indices: ["E"],
    dispositions: {
      "Nouveaux projets interdits": `${EPANDAGE.charAt(0).toUpperCase()}${EPANDAGE.slice(1)} ; pompage dans les nappes (art. II.3.4)`,
      "Stabilité et parades": "Projets résistant aux tassements différentiels et tenant compte de la présence éventuelle de cavités (art. II.4.4)",
      "Rejets d'eaux": UT_REJETS("situé hors des zones exposées à l'affaissement ou à l'effondrement et ", "II.4.4"),
    },
    obligations: [
      "Le projet résistera aux tassements différentiels et tiendra compte de la présence éventuelle de cavités (art. II.4.4)",
      "Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors des zones d'affaissement ou d'effondrement défini par une étude hydrogéologique et géotechnique (art. II.4.4)",
    ],
  },
};

const UTELLE = {
  id: "UT_MT_2003",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain d'Utelle",
  nomCourt: "PPR mouvements de terrain d'Utelle",
  approbation: "approuvé après juillet 2005 (date exacte à vérifier)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/28139/230118/file/Reglement.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    R: { libelle: "zones rouges R et R*", dispositions: { "Séisme": PS92("II.5") } },
    B: {
      libelle: "zone bleue",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements ou constructions hors interdictions de l'article II.3, avec les prescriptions de chaque indice, cumulatives ; coupes de bois de gestion durable (art. II.4)",
        "Séisme": PS92("II.5"),
      },
    },
  },
  zones: avecSeisme({
    "": ABSENTE(),
    NE: BLANCHE(),
    ...UT_ROUGES,
    // « R » du service : zone rouge R, ou zone bleue d'indice R (ravinement).
    "R (zone bleue)": zonesBleues(["R"], { famille: "B", indices: UT_INDICES, groupes: UT_GROUPES, sujets: SUJETS_MVT }).R,
    ...zonesBleues(["E", "EEb", "EEbG", "EG", "Eb", "EbG", "EbGR", "EbR", "G", "GR"],
      { famille: "B", indices: UT_INDICES, groupes: UT_GROUPES, sujets: SUJETS_MVT }),
  }, OBLIGATION_PS92("II.5")),
};

// ---------------------------------------------------------------------------------------------------------
// Valdeblore, règlement approuvé le 12 mars 2008 : titre II, chap. 1 (zones rouges R et R*, art. II.1 et
// II.2 ; le paragraphe de la zone R* est numéroté II.2.1 comme celui de la zone R), chap. 2 (zone bleue,
// indices Eb, G*, G, R cumulatifs, art. II.3 et II.4 ; séisme, art. II.5).

const VA_INTERDITS_ROUGE = "Tous ouvrages, constructions, travaux et occupations du sol hors exceptions, dont les déblais et remblais, les dépôts difficilement déplaçables et le stockage de produits polluants, dangereux ou vulnérables";
const VA_COUPES = (art) => `Coupes de bois de gestion durable ; coupe rase de régénération des futaies limitée à 1 ha d'un seul tenant, régénération obtenue dans les 5 ans (art. ${art})`;
const VA_SANS_OCCUPATION = "sans occupation humaine permanente : annexes des habitations (garages, bassins, piscines), constructions agricoles, forestières ou piscicoles sans hébergement, carrières";
const VA_ROUGES = {
  R: {
    famille: "R",
    sens: "danger fort : chutes de blocs et de pierres seules ; inconstructible sauf exceptions",
    dispositions: {
      "Nouveaux projets interdits": `${VA_INTERDITS_ROUGE} (art. II.1.1)`,
      "Projets admis": `Sous réserve de ne pas aggraver les risques ni augmenter significativement le nombre de personnes exposées : entretien courant des bâtiments existants ; extensions limitées à 15 m² de surface hors œuvre nette ; changements de destination hors ${ERP_JRSU} ; réparation des bâtiments sinistrés ; accès aux bâtiments existants ; terrains de sport ou de loisirs sans hébergement, gares et aires d'attente des remontées mécaniques hors zones rouges ; travaux et ouvrages réduisant les risques ; infrastructures de services publics et aires de stationnement à vulnérabilité restreinte ; ${VA_SANS_OCCUPATION} (art. II.2.1)`,
      "Implantation": "Couloirs naturels des ravines et vallons préservés (art. II.2)",
      "Végétation": VA_COUPES("II.2.1"),
    },
    obligations: [
      "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé (art. II.1.1)",
      "Les extensions resteront limitées à 15 m² de surface hors œuvre nette et les couloirs naturels des ravines et vallons seront préservés (art. II.2 et II.2.1)",
    ],
  },
  "R*": {
    famille: "R",
    sens: "danger fort : glissement, effondrement de cavités ou ravinement, avec ou sans chutes de blocs ; inconstructible sauf exceptions",
    dispositions: {
      "Nouveaux projets interdits": `${VA_INTERDITS_ROUGE} ; évacuation des eaux usées, pluviales, de drainage ou de piscine par infiltration dans le sol (art. II.1.2)`,
      "Projets admis": `Sous réserve de ne pas aggraver les risques ni augmenter significativement le nombre de personnes exposées : entretien courant, réparation des bâtiments sinistrés, travaux réduisant les risques, extensions limitées à 15 m² de surface hors œuvre nette ; si les eaux sont rejetées comme prévu ci-dessous : changements de destination hors ${ERP_JRSU}, infrastructures de services publics et aires de stationnement, accès aux bâtiments existants, terrains de sport ou de loisirs sans hébergement ; ${VA_SANS_OCCUPATION} (art. II.2.1, zone R*)`,
      "Rejets d'eaux": `Tous les rejets d'eaux dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone rouge R* et hors zone bleue G* ${EXUTOIRE} (art. II.2.1, zone R*)`,
      "Implantation": "Couloirs naturels des ravines et vallons préservés (art. II.2)",
      "Végétation": VA_COUPES("II.2.1, zone R*"),
    },
    obligations: [
      "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé ; aucune eau ne sera évacuée par infiltration dans le sol (art. II.1.2)",
      "Les eaux usées, pluviales, de drainage et de piscine seront rejetées dans les réseaux collectifs ou dans un exutoire hors zone rouge R* et hors zone bleue G* (art. II.2.1, zone R*)",
    ],
  },
};

const VA_INDICES = {
  Eb: { groupe: "Eb", nom: "chutes de blocs ou de pierres" },
  "G*": { groupe: "G*", nom: "glissement de terrain (aléa de niveau 2)" },
  G: { groupe: "GR", nom: "glissement de terrain (aléa de niveau 1)" },
  R: { groupe: "GR", nom: "ravinement" },
};
const VA_RECUL = (art) => `Couloirs naturels des ravines et vallons préservés ; marge de recul, non chiffrée par l'article, de la crête des berges des talwegs et du sommet des talus amont des routes (art. ${art})`;
const VA_COMMUNS_G = (art) => ({
  "Projets admis": CAMPING(art),
  "Stabilité et parades": `Projets adaptés à la nature du terrain pour respecter sa stabilité précaire (art. ${art})`,
  "Implantation": VA_RECUL(art),
  "Accès, réseaux et terrassements": ACCES_BLEUS(art),
  "Végétation": VEGETATION_BLEUE(art),
});
const VA_OBLIGATIONS_G = (art) => [
  `Le projet sera adapté à la stabilité précaire du terrain (art. ${art})`,
  `Le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (art. ${art})`,
  `Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, chez soi comme chez les voisins (art. ${art})`,
];
const VA_GROUPES = {
  Eb: {
    indices: ["Eb"],
    dispositions: {
      "Nouveaux projets interdits": `${LOISIRS_EB.charAt(0).toUpperCase()}${LOISIRS_EB.slice(1)}, terrains de camping et de caravaning, camping et caravaning (art. II.3.1)`,
      "Stabilité et parades": "Projets tenant compte du risque d'atteinte par les éboulements et adaptés en conséquence (art. II.4.1)",
      "Stockages": STOCKAGE_EB("II.4.1"),
    },
    obligations: [
      "Le projet tiendra compte du risque d'atteinte par les éboulements et sera adapté en conséquence (art. II.4.1)",
      "Les produits dangereux ou polluants seront stockés à l'abri des impacts, seulement pour les besoins des bâtiments autorisés (art. II.4.1)",
    ],
  },
  "G*": {
    indices: ["G*"],
    dispositions: {
      "Nouveaux projets interdits": `${EPANDAGE.charAt(0).toUpperCase()}${EPANDAGE.slice(1)} ; ${SURCHARGE} (art. II.3.2)`,
      ...VA_COMMUNS_G("II.4.2"),
      "Rejets d'eaux": `Rejets d'eaux des projets nouveaux dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone rouge R* et hors zone bleue G* ${EXUTOIRE}, défini par une étude hydrogéologique ; extensions de bâtiments existants : adaptation ou remplacement de l'assainissement autonome insuffisant admis (art. II.4.2)`,
    },
    obligations: [
      ...VA_OBLIGATIONS_G("II.4.2"),
      "Les eaux des projets nouveaux seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zones R* et G* défini par une étude hydrogéologique (art. II.4.2)",
    ],
  },
  GR: {
    indices: ["G", "R"],
    dispositions: {
      "Nouveaux projets interdits": `${EPANDAGE.charAt(0).toUpperCase()}${EPANDAGE.slice(1)} et hors rejets prévus à l'article II.4.3 ; ${SURCHARGE} (art. II.3.3)`,
      ...VA_COMMUNS_G("II.4.3"),
      "Rejets d'eaux": "Études particulières définissant le mode de rejet des eaux usées, pluviales et de drainage, les ouvrages, leur dimensionnement et leurs conditions de réalisation, pour préserver la stabilité du sol (art. II.4.3)",
    },
    obligations: [
      ...VA_OBLIGATIONS_G("II.4.3"),
      "Des études particulières définiront le mode de rejet des eaux usées, pluviales et de drainage et les ouvrages correspondants (art. II.4.3)",
    ],
  },
};

const VALDEBLORE = {
  id: "VA_MT_2003",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Valdeblore",
  nomCourt: "PPR mouvements de terrain de Valdeblore",
  approbation: "approuvé le 12 mars 2008",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/28206/230466/file/Reglement.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    R: { libelle: "zones rouges R et R*", dispositions: { "Séisme": PS92("II.5") } },
    B: {
      libelle: "zone bleue",
      dispositions: {
        "Projets admis": "Sous réserve de ne pas aggraver les risques ni augmenter significativement le nombre de personnes exposées, tous travaux, ouvrages, aménagements ou constructions hors interdictions de l'article II.3, avec les prescriptions de chaque indice, cumulatives (art. II.4)",
        "Séisme": PS92("II.5"),
      },
    },
  },
  zones: avecSeisme({
    ...VA_ROUGES,
    // « R » du service : sous-zone rouge R, ou sous-zone bleue R (ravinement).
    "R (zone bleue)": zonesBleues(["R"], { famille: "B", indices: VA_INDICES, groupes: VA_GROUPES, sujets: SUJETS_MVT }).R,
    ...zonesBleues(["Eb", "EbG", "EbGR", "G", "G*", "G*Eb", "G*R", "G*REb", "GEb", "GR", "REb", "REbG", "RG"],
      { famille: "B", indices: VA_INDICES, groupes: VA_GROUPES, sujets: SUJETS_MVT }),
  }, OBLIGATION_PS92("II.5")),
};

// ---------------------------------------------------------------------------------------------------------
// Vence, règlement approuvé le 10 novembre 2005 : titre II, chap. 1 (zone rouge R, art. II.1 et II.2), chap. 2
// (zone bleue, indices G, S, Eb, RI, E, A cumulatifs, art. II.3 et II.4), chap. 3 (séisme, art. II.5).

const VE_REJETS = (art) => `Tous les rejets d'eaux (usées, pluviales, de drainage, de piscine et de bassin) dans les réseaux collectifs ; à défaut, dans un exutoire ${EXUTOIRE}, défini par une étude géologique et hydrogéologique préalable (art. ${art})`;
const VE_OBLIGATION_REJETS = (art) => `Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire défini par une étude géologique et hydrogéologique (art. ${art})`;
const VE_ROUGE = {
  famille: "R",
  sens: "danger fort : mouvements de terrain de grande ampleur (zone rouge R du règlement, code R* du service PPR) ; inconstructible sauf exceptions",
  dispositions: {
    "Nouveaux projets interdits": `Tous travaux, ouvrages, aménagements ou constructions hors exceptions, notamment l'${EPANDAGE} (art. II.1)`,
    "Projets admis": `Sous réserve de ne pas aggraver les risques ni augmenter significativement le nombre de personnes exposées : entretien et aménagement courants des bâtiments existants, extensions limitées à 15 m² de surface hors œuvre nette, réparations après sinistre, travaux réduisant les risques ; si les eaux sont rejetées comme prévu ci-dessous : accès aux bâtiments existants, changements de destination hors ${ERP_JRSU}, infrastructures de services publics à vulnérabilité restreinte, reconstruction après un sinistre dû à un autre aléa que les mouvements de terrain ou l'inondation, sans augmentation de surface hors œuvre nette ; sans occupation humaine permanente : annexes des habitations, constructions agricoles, forestières ou piscicoles, carrières (art. II.2)`,
    "Rejets d'eaux": VE_REJETS("II.2"),
    "Implantation": "Couloirs naturels des ravines et vallons préservés (art. II.2)",
    "Végétation": VA_COUPES("II.2"),
  },
  obligations: [
    "Aucun travail, ouvrage, aménagement ni construction hors des exceptions de la zone rouge ne sera réalisé, ni épandage d'eau hors irrigation contrôlée (art. II.1)",
    VE_OBLIGATION_REJETS("II.2"),
    "Les extensions resteront limitées à 15 m² de surface hors œuvre nette et les couloirs naturels des ravines et vallons seront préservés (art. II.2)",
  ],
};

const VE_INDICES = {
  G: { groupe: "GS", nom: "glissement de terrain" },
  S: { groupe: "GS", nom: "reptation" },
  Eb: { groupe: "Eb", nom: "chutes de blocs (éboulement)" },
  RI: { groupe: "RI", nom: "ravinement léger" },
  E: { groupe: "EA", nom: "effondrement" },
  A: { groupe: "EA", nom: "affaissement" },
};
// Prescriptions communes aux indices G, S et RI (art. II.4.1).
const VE_PRESCRIPTIONS_GSRI = {
  "Projets admis": CAMPING("II.4.1"),
  "Stabilité et parades": "Projets adaptés à la nature du terrain pour respecter sa stabilité précaire (art. II.4.1)",
  "Rejets d'eaux": VE_REJETS("II.4.1"),
  "Implantation": "Couloirs naturels des ravines et vallons préservés ; marge de recul, non chiffrée par l'article, de la crête de berge et du sommet des talus amont des routes (art. II.4.1)",
  "Accès, réseaux et terrassements": ACCES_BLEUS("II.4.1"),
  "Végétation": VEGETATION_BLEUE("II.4.1"),
};
const VE_OBLIGATIONS_GSRI = [
  "Le projet sera adapté à la stabilité précaire du terrain (art. II.4.1)",
  VE_OBLIGATION_REJETS("II.4.1"),
  "Le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (art. II.4.1)",
  "Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, chez soi comme chez les voisins (art. II.4.1)",
];
const VE_GROUPES = {
  GS: {
    indices: ["G", "S"],
    dispositions: {
      "Nouveaux projets interdits": `Actions déstabilisant le sol (déboisement, excavation, remblais) ; dépôts et stockages apportant une surcharge dangereuse ; ${EPANDAGE}, et hors conditions de l'article II.4.1 (art. II.3.1)`,
      ...VE_PRESCRIPTIONS_GSRI,
    },
    obligations: VE_OBLIGATIONS_GSRI,
  },
  RI: {
    indices: ["RI"],
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau à la surface du sol, sauf irrigation contrôlée des cultures et conditions de l'article II.4.1 (art. II.3.3)",
      ...VE_PRESCRIPTIONS_GSRI,
    },
    obligations: VE_OBLIGATIONS_GSRI,
  },
  Eb: {
    indices: ["Eb"],
    dispositions: {
      "Nouveaux projets interdits": `${LOISIRS_EB.charAt(0).toUpperCase()}${LOISIRS_EB.slice(1)}, création de campings et caravanings (art. II.3.2)`,
      "Stabilité et parades": "Projets tenant compte du risque d'atteinte par les éboulements et adaptés en conséquence (art. II.4.2)",
      "Stockages": STOCKAGE_EB("II.4.2"),
    },
    obligations: [
      "Le projet tiendra compte du risque d'atteinte par les éboulements et sera adapté en conséquence (art. II.4.2)",
      "Les produits dangereux ou polluants seront stockés à l'abri des impacts, seulement pour les besoins des bâtiments autorisés (art. II.4.2)",
    ],
  },
  EA: {
    indices: ["E", "A"],
    dispositions: {
      "Nouveaux projets interdits": `${EPANDAGE.charAt(0).toUpperCase()}${EPANDAGE.slice(1)}, et hors conditions de l'article II.4.3 ; pompage dans les nappes (art. II.3.4)`,
      "Stabilité et parades": "Projets tenant compte de la présence éventuelle de cavités et résistant aux tassements différentiels (art. II.4.3)",
      "Rejets d'eaux": VE_REJETS("II.4.3"),
    },
    obligations: [
      "Le projet tiendra compte de la présence éventuelle de cavités et résistera aux tassements différentiels (art. II.4.3)",
      VE_OBLIGATION_REJETS("II.4.3"),
    ],
  },
};

// L'art. II.5 de Vence vise « tous bâtiments, équipements et installations », sans le mot « nouveaux ».
const VE_PS92 = "Tous bâtiments, équipements et installations soumis aux règles parasismiques PS 92 (norme NF P 06-013/A1) ; maisons individuelles : règles PS-MI 89 révisées 92 admises (norme NF P 06-014/A1) (art. II.5)";
const VE_OBLIGATION_PS92 = "Les bâtiments, équipements et installations respecteront les règles parasismiques PS 92, ou PS-MI 89 révisées 92 pour les maisons individuelles (art. II.5)";
const VENCE = {
  id: "VE_MT_1996",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Vence",
  nomCourt: "PPR mouvements de terrain de Vence",
  approbation: "approuvé le 10 novembre 2005",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/28375/231313/file/Reglement.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    R: { libelle: "zone rouge R", dispositions: { "Séisme": VE_PS92 } },
    B: {
      libelle: "zone bleue",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements ou constructions hors interdictions de l'article II.3, avec les prescriptions de chaque indice, cumulatives ; coupes de bois de gestion durable (art. II.4)",
        "Séisme": VE_PS92,
      },
    },
  },
  zones: avecSeisme({
    NE: BLANCHE(),
    "R*": VE_ROUGE,
    ...zonesBleues(["A", "AE", "AEb", "AG", "E", "EA", "Eb", "EbG", "EbGA", "EbGE", "EbRIS", "G", "GA", "GE", "GEEb", "GEb", "RI", "RIS", "S", "SG"],
      { famille: "B", indices: VE_INDICES, groupes: VE_GROUPES, sujets: SUJETS_MVT }),
    RG: ABSENTE(),
  }, VE_OBLIGATION_PS92),
};

// Vence, modification n° 1 approuvée le 30 juin 2016 : zone rouge de risque majeur RM* (complément de
// l'art. I.2, art. II-5 et II-6) et chap. 3 (séisme). Le texte extrait ne donne qu'une partie de l'art. II-6.
const VENCE_MODIF = {
  id: "VE_MT_2015",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Vence",
  nomCourt: "PPR mouvements de terrain de Vence",
  approbation: "approuvé le 10 novembre 2005 et modifié le 30 juin 2016 (modification n° 1)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/28384/231349/file/ReglementModif1.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    RM: {
      libelle: "zone rouge de risque majeur RM*",
      dispositions: {
        "Séisme": "Commune en zone de sismicité 4 (moyenne) ; maisons individuelles : règles de la norme NF P 06-014 amendée A1 (CP-MI) utilisables (chap. 3)",
      },
    },
  },
  zones: {
    "RM*": {
      famille: "RM",
      sens: "danger majeur de mouvement de terrain : menace grave pour la vie humaine, sans moyen curatif ni évacuation possible assez rapide ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements, installations ou constructions de quelque nature qu'ils soient, hors exceptions de l'article II-6 (art. II-5)",
        "Projets admis": "Démolition des immeubles et installations existants, seulement du 1er mai au 30 septembre sauf nécessité de sécurité publique ; autres exceptions de l'article II-6 à lire au règlement modifié (art. II-6)",
        "Stabilité et parades": "Contrôle périodique, au moins annuel, des travaux, aménagements et ouvrages autorisés, justifié par les maîtres d'ouvrage et les gestionnaires (art. II-6)",
      },
      obligations: [
        "Aucun travail, ouvrage, aménagement, installation ni construction ne sera réalisé hors des exceptions de l'article II-6 (art. II-5)",
        "Les démolitions seront réalisées entre le 1er mai et le 30 septembre, sauf nécessité de sécurité publique (art. II-6)",
        "Les maîtres d'ouvrage et les gestionnaires justifieront d'un contrôle périodique, au moins annuel, des travaux, aménagements et ouvrages autorisés (art. II-6)",
      ],
    },
  },
};

// ---------------------------------------------------------------------------------------------------------
// Villefranche-sur-Mer, révision n° 1 approuvée le 13 juin 2012 (PPR approuvé le 10 août 1998) : titre I
// (art. I.4 à I.6), titre II, chap. 1 (zone rouge R, art. II.1.1 et II.1.2), chap. 2 (zone rouge R*, art.
// II.2.1 et II.2.2), chap. 3 (zone bleue, indices Eb, G, R, A, étoilés si l'aléa est fort, art. II.3 et
// II.4), chap. 4 (séisme).

const VM_INTERDITS_ROUGE = "Tous ouvrages, constructions, travaux et occupations du sol hors exceptions, dont la création ou l'extension de bâtiments de classe 1 ou 2, les déblais et remblais, les dépôts difficilement déplaçables et le stockage de produits polluants, dangereux ou vulnérables";
const VM_REJETS_RS = (art, diagnostic) => `Tous les rejets d'eaux (usées, pluviales, de drainage, de vidange de piscine ou de bassin) dans les réseaux collectifs ; à défaut, dans un exutoire hors zone rouge R* et hors zones bleues G* et R* ${EXUTOIRE}, défini par une étude hydrogéologique et géologique préalable ; biens existants équipés d'un assainissement : diagnostic du système d'évacuation et d'épandage${diagnostic}, remplacement admis (art. ${art})`;
const VM_OBLIGATION_REJETS_RS = (art) => `Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone rouge R* et hors zones bleues G* et R*, défini par une étude hydrogéologique et géologique (art. ${art})`;
const VM_ROUGES = {
  R: {
    famille: "R",
    sens: "danger fort : chutes de blocs et de pierres seules (zone rouge R du règlement ; l'indice bleu R de ravinement porte la même lettre) ; inconstructible sauf exceptions",
    dispositions: {
      "Nouveaux projets interdits": `${VM_INTERDITS_ROUGE} (art. II.1.1)`,
      "Projets admis": ADMIS_ROUGE("II.1.2", true),
      "Étude géotechnique": ETUDE_R("II.1.2 d"),
      "Implantation": RECUL_3_5("II.1.2 d"),
    },
    obligations: [
      "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé, ni bâtiment de classe 1 ou 2 (art. II.1.1)",
      OBLIGATION_ETUDE("II.1.2 d", "précisera, avant tout projet, l'aléa de chutes de blocs et les parades ou renforcements de la construction"),
      OBLIGATION_RECUL("II.1.2 d"),
    ],
  },
  "R*": {
    famille: "R",
    sens: "danger fort : glissement, affaissement ou ravinement, avec ou sans chutes de blocs ; inconstructible sauf exceptions",
    dispositions: {
      "Nouveaux projets interdits": `Évacuation des eaux usées, pluviales, de drainage ou de piscine par infiltration dans le sol ; ${minuscule(VM_INTERDITS_ROUGE)} (art. II.2.1)`,
      "Projets admis": ADMIS_ROUGE("II.2.2", true),
      "Étude géotechnique": ETUDE_RS("II.2.2 d", true),
      "Rejets d'eaux": VM_REJETS_RS("II.2.2 d", " préalable au projet"),
      "Implantation": RECUL_3_5("II.2.2 d"),
    },
    obligations: [
      "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé, ni bâtiment de classe 1 ou 2 ; aucune eau ne sera évacuée par infiltration dans le sol (art. II.2.1)",
      OBLIGATION_ETUDE("II.2.2 d", "précisera, avant tout projet, les aléas, les fondations, les terrassements, les réseaux, les eaux pluviales et les conditions du chantier"),
      VM_OBLIGATION_REJETS_RS("II.2.2 d"),
      OBLIGATION_RECUL("II.2.2 d"),
    ],
  },
};

const VM_INDICES = {
  Eb: { groupe: "Eb", nom: "éboulements de blocs ou de pierres" },
  "Eb*": { groupe: "Eb", nom: "éboulements de blocs ou de pierres (aléa fort)" },
  "G*": { groupe: "GRs", nom: "glissement de terrain (aléa fort)" },
  "R*": { groupe: "GRs", nom: "ravinement (aléa fort)" },
  G: { groupe: "GR", nom: "glissement de terrain" },
  R: { groupe: "GR", nom: "ravinement" },
  A: { groupe: "A", nom: "affaissement" },
};
const VM_ETUDE_BLEUE = (alea, art) => `Projets nouveaux et extensions de plus de 15 m² de surface de plancher : étude géologique et géotechnique préalable (aléa ${alea} au droit du projet, positionnement, fondations, terrassements et surcharges, voies, accès et réseaux, gestion des eaux pluviales, chantier) (art. ${art})`;
const VM_PRESCRIPTIONS_G = (alea, art, recul, rejets) => ({
  "Projets admis": CAMPING(`${art} c`),
  "Étude géotechnique": VM_ETUDE_BLEUE(alea, `${art} a`),
  "Stabilité et parades": `Projets adaptés à la nature du terrain pour respecter sa stabilité précaire (art. ${art} a)`,
  "Rejets d'eaux": rejets,
  "Implantation": `Couloirs naturels des ravines et vallons préservés ; ${minuscule(recul)}`,
  "Accès, réseaux et terrassements": `${ETANCHEITE.charAt(0).toUpperCase()}${ETANCHEITE.slice(1)} ; ${minuscule(ACCES_BLEUS(`${art} c`))}`,
  "Végétation": VEGETATION_BLEUE(`${art} c`),
});
const VM_OBLIGATIONS_G = (art, rejets) => [
  `Le projet sera adapté à la stabilité précaire du terrain (art. ${art} a)`,
  OBLIGATION_ETUDE(`${art} a`, "précédera les projets nouveaux et les extensions de plus de 15 m² de surface de plancher"),
  rejets,
  `Les canalisations de fluides et de gaz seront étanches et résisteront à des mouvements localisés ; le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (art. ${art} c)`,
];
const VM_GROUPES = {
  Eb: {
    indices: ["Eb", "Eb*"],
    dispositions: {
      "Nouveaux projets interdits": `${LOISIRS_EB.charAt(0).toUpperCase()}${LOISIRS_EB.slice(1)}, création et extension de terrains de camping et de caravaning (art. II.3.1)`,
      "Étude géotechnique": "Étude géotechnique préalable : aléa de chutes de blocs au droit du projet, parades et adaptations de la construction (renforcement structurel) (art. II.4.1)",
      "Stabilité et parades": "Risque d'atteinte par les éboulements et parades mises en œuvre précisés par le projet (art. II.4.1)",
      "Stockages": STOCKAGE_EB("II.4.1"),
    },
    obligations: [
      "Une étude géotechnique préalable précisera l'aléa de chutes de blocs, et le projet les parades retenues ; l'architecte ou un expert agréé en attestera la prise en compte au permis de construire (art. II.4.1 ; art. I.4)",
      "Les produits dangereux ou polluants seront stockés à l'abri des impacts, seulement pour les besoins des bâtiments autorisés (art. II.4.1)",
    ],
  },
  GRs: {
    indices: ["G*", "R*"],
    dispositions: {
      "Nouveaux projets interdits": `Épandage d'eau à la surface du sol ou en profondeur lié à des bâtiments nouveaux ; ${SURCHARGE} (art. II.3.2)`,
      ...VM_PRESCRIPTIONS_G("G* ou R*", "II.4.2", RECUL_3_5("II.4.2 c"), VM_REJETS_RS("II.4.2 b", "")),
    },
    obligations: VM_OBLIGATIONS_G("II.4.2", VM_OBLIGATION_REJETS_RS("II.4.2 b")),
  },
  GR: {
    indices: ["G", "R"],
    dispositions: {
      "Nouveaux projets interdits": `${SURCHARGE.charAt(0).toUpperCase()}${SURCHARGE.slice(1)} (art. II.3.3)`,
      ...VM_PRESCRIPTIONS_G("G ou R", "II.4.3",
        "Marge de recul, non chiffrée par l'article, de la crête des berges des talwegs et du sommet des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. II.4.3 c)",
        `Tous les rejets d'eaux dans les réseaux collectifs ; à défaut, dans un exutoire ${EXUTOIRE}, défini par une étude hydrogéologique et géologique préalable ; biens existants équipés d'un assainissement : diagnostic du système d'évacuation et d'épandage, remplacement admis (art. II.4.3 b)`),
    },
    obligations: VM_OBLIGATIONS_G("II.4.3", "Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géologique (art. II.4.3 b)"),
  },
  A: {
    indices: ["A"],
    dispositions: {
      "Stabilité et parades": "Projets résistant aux tassements différentiels (art. II.4.4)",
      "Rejets d'eaux": VM_REJETS_RS("II.4.4", ""),
    },
    obligations: [
      "Le projet résistera aux tassements différentiels (art. II.4.4)",
      VM_OBLIGATION_REJETS_RS("II.4.4"),
    ],
  },
};
const VM_SEISME = `${EC8} depuis le 1er mai 2011 ; règles PS 92 encore applicables jusqu'au 31 octobre 2012 (titre II, chap. 4)`;

const VILLEFRANCHE = {
  id: "VM_MT_1985",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain et de séisme de Villefranche-sur-Mer",
  nomCourt: "PPR mouvements de terrain de Villefranche-sur-Mer",
  approbation: "approuvé le 10 août 1998 et révisé le 13 juin 2012",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/28416/231557/file/ReglementRev1.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    R: { libelle: "zones rouges R et R*", dispositions: { "Accès, réseaux et terrassements": VALLONS("I.5"), "Séisme": VM_SEISME } },
    B: {
      libelle: "zone bleue",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements ou constructions hors interdictions de l'article II.3, avec les prescriptions de chaque indice, cumulatives ; coupes de bois de gestion durable (art. II.4)",
        "Accès, réseaux et terrassements": VALLONS("I.5"),
        "Séisme": VM_SEISME,
      },
    },
  },
  zones: avecSeisme({
    NE: BLANCHE(),
    ...VM_ROUGES,
    // « R* » du service : zone rouge R*, ou zone bleue d'indice R* (ravinement d'aléa fort).
    "R* (zone bleue)": zonesBleues(["R*"], { famille: "B", indices: VM_INDICES, groupes: VM_GROUPES, sujets: SUJETS_MVT })["R*"],
    ...zonesBleues(["Eb", "Eb*", "EbG", "G", "G*", "G*Eb", "G*R*", "GA", "GEb", "GR"],
      { famille: "B", indices: VM_INDICES, groupes: VM_GROUPES, sujets: SUJETS_MVT }),
    "G*Rµ": ABSENTE(),
    // Codes servis en zone rouge alors que le règlement n'a que les zones rouges R et R*.
    ...Object.fromEntries(["R*Eb", "RG", "RR*"].map((c) => [c, { ...ABSENTE(),
      sens: "zone rouge du service PPR sans zone de ce nom au règlement (zones rouges R et R*) ; zone à vérifier sur le plan de zonage" }])),
  }, OBLIGATION_EC8),
};

/** Fiches des documents mouvements de terrain, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [
  TOURRETTE("TL_MT_2003", "approuvé le 1er octobre 2014", TL_CODES),
  TOURRETTE("TL_MT_2015", "approuvé le 1er octobre 2014 et modifié le 8 avril 2016 (modification n° 1)", ["", "EbS", "R*"]),
  UTELLE,
  VALDEBLORE,
  VENCE,
  VENCE_MODIF,
  VILLEFRANCHE,
];
