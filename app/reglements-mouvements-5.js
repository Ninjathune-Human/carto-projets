// Fiches des PPR mouvements de terrain de Saint-Dalmas-le-Selvage, Saint-Étienne-de-Tinée, Saint-Jeannet,
// Saint-Martin-du-Var et Saint-Sauveur-sur-Tinée, rédigées à partir des règlements en vigueur ; modèle et
// usage : app/reglements.js. Résumés du titre II (projets nouveaux et biens existants) ; les mesures du
// titre III à la charge des collectivités restent au règlement.
//
// Les règlements de Saint-Dalmas, Saint-Étienne, Saint-Jeannet et Saint-Martin définissent la zone bleue par
// indices de phénomènes (Eb, G, R, E, A, S…) dont les prescriptions « sont cumulatives » : chaque code du
// service y reçoit les règles de chacune de ses lettres. Celui de Saint-Sauveur nomme ses zones bleues par
// groupes (une famille par groupe, comme à Nice).

// Sujets des tableaux des PPR mouvements de terrain.
const SUJETS_MVT = ["Nouveaux projets interdits", "Projets admis", "Étude géotechnique", "Stabilité et parades",
  "Rejets d'eaux", "Implantation", "Accès, réseaux et terrassements", "Végétation", "Stockages"];
const SUJETS_SEISME = [...SUJETS_MVT, "Séisme"];

const unique = (l) => [...new Set(l)];
const liste = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} et ${l.at(-1)}` : l[0]);

const BLANCHE = () => ({ famille: null, sens: "zone non exposée aux mouvements de terrain (zone blanche du PPR)", dispositions: {}, obligations: [] });
const ABSENTE = () => ({ famille: null, sens: "code du service PPR absent du règlement ; zone à vérifier sur le plan de zonage", dispositions: {}, obligations: [] });

/** Découpe un code du service en indices de phénomènes (`jetons`, du plus long au plus court). */
function indices(code, jetons) {
  const l = [];
  let reste = code;
  while (reste) {
    const j = jetons.find((t) => reste.startsWith(t));
    if (!j) throw new Error(`indice inconnu dans ${code}`);
    l.push(j);
    reste = reste.slice(j.length);
  }
  return l;
}

/**
 * Zone bleue à prescriptions cumulées : règles de chaque indice du code, dans l'ordre du code, sans doublon.
 * `blocs` : { indice: { nom, dispositions, obligations } } ; `avant` et `apres` : obligations communes.
 */
function zoneCumulee(blocs, jetons, code, { avant = [], apres = [] } = {}) {
  const bs = indices(code, jetons).map((j) => blocs[j]);
  const dispositions = {};
  for (const s of SUJETS_MVT) {
    const t = fusion(bs.map((b) => b.dispositions[s]).filter(Boolean));
    if (t.length) dispositions[s] = t.join(" ; ");
  }
  return {
    famille: "B",
    sens: `danger limité : ${liste(unique(bs.map((b) => b.nom)))} ; constructible sous prescriptions`,
    dispositions,
    obligations: fusion([...avant, ...bs.flatMap((b) => b.obligations), ...apres]),
  };
}

/** Textes sans doublon ; deux textes qui ne diffèrent que par l'article final n'en font qu'un, « (art. A et B) ». */
function fusion(textes) {
  const corps = new Map();
  for (const t of textes) {
    const m = t.match(/^(.*) \(art\. ([^()]*)\)$/);
    const [c, art] = m ? [m[1], m[2]] : [t, null];
    if (!corps.has(c)) corps.set(c, []);
    if (art && !corps.get(c).includes(art)) corps.get(c).push(art);
  }
  return [...corps].map(([c, arts]) => (arts.length ? `${c} (art. ${liste(arts)})` : c));
}

// Formules communes.
const STOCKAGE_ABRI = (art) => `Produits dangereux ou polluants stockés à l'abri des impacts, et seulement ceux nécessaires à l'utilisation et à l'exploitation des bâtiments autorisés (combustibles de chauffage) (art. ${art})`;
const OBL_STOCKAGE = (art) => `Les produits dangereux ou polluants ne seront stockés qu'à l'abri des impacts et pour les seuls besoins des bâtiments autorisés (art. ${art})`;
const ATTEINTE = (art) => `Projet prenant en compte le risque d'atteinte par les éboulements et adapté en conséquence (art. ${art})`;
const OBL_ATTEINTE = (art) => `Le projet prendra en compte le risque d'atteinte par les éboulements et sera adapté en conséquence (art. ${art})`;
const STABILITE = (art) => `Projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. ${art})`;
const OBL_STABILITE = (art) => `Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (art. ${art})`;
const CAMPING_ADMIS = (art) => `Camping et caravaning admis sous réserve de prescriptions d'information, d'alerte et d'évacuation (art. ${art})`;
const ACCES = (art) => `Accès, aménagements, réseaux (eau, gaz, câbles) et terrassements conçus pour minimiser leur sensibilité aux mouvements de terrain et ne pas les aggraver, sur la parcelle, chez les voisins et à l'aval (art. ${art})`;
const OBL_ACCES = (art) => `Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, sur la parcelle comme chez les voisins et à l'aval (art. ${art})`;
const DEBOISEMENT = (art) => `Déboisement limité à l'emprise des travaux ; surfaces dénudées végétalisées (art. ${art})`;
const OBL_DEBOISEMENT = (art) => `Le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (art. ${art})`;
const COUPES = (art, code = "de l'article L8") => `Travaux et coupes de bois conformes aux documents ${code} du code forestier (gestion durable des zones boisées), sans aggraver les risques (art. ${art})`;
const SURCHARGE = "dépôts et stockages de matériaux ou matériels apportant une surcharge dangereuse ; actions dont l'ampleur peut déstabiliser le sol (déboisement, excavation, remblais)";
const LOISIRS = "habitations légères de loisirs, parcs résidentiels de loisirs, parcs d'attraction";
const EXUTOIRE = "fossé ou vallon non érodable capable d'accepter un débit supplémentaire, ou terrain permettant une bonne infiltration, sans dégrader le milieu";
const EXUTOIRE_COURT = "terrain permettant une bonne infiltration ou fossé capable d'accepter un débit supplémentaire, sans dégrader le milieu";
const REJETS_HORS = (hors, art, exutoire = EXUTOIRE) => `Rejets d'eaux (usées, pluviales, de drainage, de vidange de piscine ou de bassin) dans les réseaux collectifs existants ou, à défaut, dans un exutoire ${hors} capable d'absorber le volume rejeté (${exutoire}) (art. ${art})`;
const OBL_REJETS = (hors, art) => `Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs existants ou, à défaut, dans un exutoire ${hors} capable d'absorber le volume rejeté (art. ${art})`;
const ETUDE_EXUTOIRE = (art) => `En l'absence de réseaux collectifs, étude hydrogéologique et géotechnique préalable définissant l'exutoire, pour que les rejets du projet n'aggravent pas l'aléa sur les parcelles exposées (art. ${art})`;
const OBL_ETUDE_EXUTOIRE = (art) => `En l'absence de réseaux collectifs, le projet sera précédé d'une étude hydrogéologique et géotechnique définissant l'exutoire des eaux (art. ${art})`;
const ERP_JRSU = "sauf si la destination nouvelle est un établissement recevant du public de type J, R, S ou U, quelle que soit sa catégorie";
const PARASISMIQUE_PS92 = (ref) => `Bâtiments, équipements et installations nouveaux soumis aux règles parasismiques PS 92 (norme NF P 06-013/A1) ; maisons individuelles (un étage au plus et un comble ou une terrasse) : règles PS-MI 89 révisées 92 admises à la place (${ref})`;
const OBL_PS92 = (ref) => `Les bâtiments, équipements et installations nouveaux respecteront les règles parasismiques PS 92, ou PS-MI 89 révisées 92 pour les maisons individuelles (${ref})`;

// Zones rouges des règlements « R / R* » des années 2000 : interdits et exceptions communs.
const TOUT_INTERDIT = "Tous ouvrages, constructions, occupations et utilisations du sol, travaux, aménagements ou installations hors exceptions, y compris les déblais et remblais de tout volume, les dépôts de matériaux ou matériels non ou difficilement déplaçables et le stockage de produits polluants, dangereux ou vulnérables";
const SANS_OCCUPATION = "sans occupation humaine permanente et sans aggraver les risques, annexes des habitations (garages, bassins, piscines), constructions et installations liées à l'exploitation agricole, forestière ou piscicole, carrières et leurs installations";
const SOUS_RESERVE = "Sous réserve de ne pas aggraver les risques, de ne pas en créer de nouveaux et de ne pas augmenter significativement le nombre de personnes exposées";

// ---------------------------------------------------------------------------------------------------------
// Saint-Dalmas-le-Selvage, règlement d'octobre 2002 approuvé le 9 décembre 2002 : titre II, chap. 1 (zone
// rouge R, art. II.1.1 et II.1.2), chap. 2 (zone rouge R*, art. II.2.1 et II.2.2), chap. 3 (zone bleue,
// indices Eb, GR et E, art. II.3.1 et II.3.2), chap. 4 (risque sismique, art. II.4).
const SD_ADMIS = "entretien et gestion courants des bâtiments antérieurs au plan (aménagements internes, façades, toitures) ; extensions limitées à 15 m² de surface hors œuvre nette ; changements de destination ; réparation de bâtiments sinistrés ; " + SANS_OCCUPATION + " ; aménagements d'accès aux bâtiments existants ; terrains de sport ou de loisir sans hébergement ; travaux et ouvrages réduisant les risques ; infrastructures de services publics de vulnérabilité restreinte, sauf aires de stationnement";
const SD_REJETS_ROUGE = REJETS_HORS("situé en zone non exposée aux glissements, à la reptation, aux affaissements, aux effondrements, au ravinement et aux coulées,", "II.2.2");
const SD_REJETS_BLEU = (art) => REJETS_HORS("situé en zone non exposée aux glissements, affaissements, effondrements et ravinements,", art);
const SD_SEISME = "art. II.4";
const SD_BLOCS = {
  Eb: {
    nom: "chutes de blocs et/ou de pierres",
    dispositions: {
      "Nouveaux projets interdits": `Habitations légères de loisirs, parcs résidentiels de loisirs, parcs d'attraction, camping et caravaning (art. II.3.1.1)`,
      "Stabilité et parades": ATTEINTE("II.3.2.1"),
      "Stockages": STOCKAGE_ABRI("II.3.2.1"),
    },
    obligations: [
      "Aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ou d'attraction, aucun camping ni caravaning ne sera créé (art. II.3.1.1)",
      OBL_ATTEINTE("II.3.2.1"),
      OBL_STOCKAGE("II.3.2.1"),
    ],
  },
  GR: {
    nom: "glissement de terrain ou ravinement",
    dispositions: {
      "Nouveaux projets interdits": `Épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures ; ${SURCHARGE} (art. II.3.1.2)`,
      "Projets admis": CAMPING_ADMIS("II.3.2.2"),
      "Stabilité et parades": STABILITE("II.3.2.2"),
      "Rejets d'eaux": SD_REJETS_BLEU("II.3.2.2"),
      "Implantation": "Marge de recul, sans distance chiffrée, par rapport à la crête des berges des talwegs et au sommet des talus amont des routes ; couloirs naturels des ravines et vallons préservés (art. II.3.2.2)",
      "Accès, réseaux et terrassements": ACCES("II.3.2.2"),
      "Végétation": DEBOISEMENT("II.3.2.2"),
    },
    obligations: [
      OBL_STABILITE("II.3.2.2"),
      OBL_REJETS("situé en zone non exposée aux glissements, affaissements, effondrements et ravinements", "II.3.2.2"),
      "Les constructions respecteront une marge de recul par rapport à la crête des berges des talwegs et au sommet des talus amont des routes ; les couloirs des ravines et vallons seront préservés (art. II.3.2.2)",
      OBL_DEBOISEMENT("II.3.2.2"),
      OBL_ACCES("II.3.2.2"),
    ],
  },
  E: {
    nom: "effondrement karstique (cavités souterraines)",
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures ; pompage dans les nappes (art. II.3.1.3)",
      "Stabilité et parades": "Projet tenant compte de la présence éventuelle de cavités, adapté en conséquence et résistant aux tassements différentiels (art. II.3.2.3)",
      "Rejets d'eaux": SD_REJETS_BLEU("II.3.2.3"),
    },
    obligations: [
      "Le projet tiendra compte de la présence éventuelle de cavités et résistera aux tassements différentiels (art. II.3.2.3)",
      OBL_REJETS("situé en zone non exposée aux glissements, affaissements, effondrements et ravinements", "II.3.2.3"),
      "Aucun pompage dans les nappes ni épandage d'eau, hors irrigation contrôlée des cultures, ne sera réalisé (art. II.3.1.3)",
    ],
  },
};
const SD_BLEUE = (code) => zoneCumulee(SD_BLOCS, ["Eb", "GR", "E"], code, {
  avant: ["Des études techniques particulières définiront le type de protection adapté à chaque phénomène et son dimensionnement (titre II, chap. 3)"],
  apres: [OBL_PS92(SD_SEISME)],
});

const MVT_SAINT_DALMAS = {
  id: "SD_MT_2001",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Saint-Dalmas-le-Selvage",
  nomCourt: "PPR mouvements de terrain de Saint-Dalmas-le-Selvage",
  approbation: "approuvé le 9 décembre 2002",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27526/226319/file/Reglement.pdf",
  sujets: SUJETS_SEISME,
  familles: {
    R: { libelle: "zones rouges R et R*", dispositions: { "Séisme": PARASISMIQUE_PS92(SD_SEISME) } },
    B: {
      libelle: "zone bleue (indices Eb, GR et E, prescriptions cumulées)",
      dispositions: {
        "Projets admis": `${SOUS_RESERVE} : tous travaux, ouvrages, aménagements ou constructions hors interdictions de chaque phénomène (art. II.3.2)`,
        "Étude géotechnique": "Études techniques particulières définissant le type de protection adapté au phénomène et son dimensionnement ; prescriptions cumulées si le terrain est exposé à plusieurs phénomènes (titre II, chap. 3)",
        "Végétation": COUPES("II.3.2.1 à II.3.2.3"),
        "Séisme": PARASISMIQUE_PS92(SD_SEISME),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : chutes de blocs et/ou de pierres seules, aléa de grande ampleur ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${TOUT_INTERDIT} (art. II.1.1)`,
        "Projets admis": `${SOUS_RESERVE} : ${SD_ADMIS} (art. II.1.2)`,
        "Végétation": COUPES("II.1.2"),
      },
      obligations: [
        "Aucun ouvrage, construction ou travaux hors des exceptions de la zone R ne sera réalisé, ni déblai, remblai, dépôt non déplaçable ou stockage de produits polluants ou dangereux (art. II.1.1)",
        "Les projets admis n'aggraveront pas les risques et n'augmenteront pas significativement le nombre de personnes exposées ; les extensions resteront limitées à 15 m² de surface hors œuvre nette (art. II.1.2)",
        OBL_PS92(SD_SEISME),
      ],
    },
    "R*": {
      famille: "R",
      sens: "danger fort : glissement de terrain, effondrement de cavités ou ravinement, avec ou sans chutes de blocs, aléa de grande ampleur ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${TOUT_INTERDIT} ; évacuation des eaux usées, pluviales, de drainage ou de vidange de piscines ou de bassins par infiltration dans le sol, sauf irrigation contrôlée des cultures (art. II.2.1)`,
        "Projets admis": `${SOUS_RESERVE}, et si les rejets d'eaux respectent la règle ci-dessous : ${SD_ADMIS} (art. II.2.2)`,
        "Rejets d'eaux": SD_REJETS_ROUGE,
        "Végétation": COUPES("II.2.2"),
      },
      obligations: [
        "Aucun ouvrage, construction ou travaux hors des exceptions de la zone R* ne sera réalisé, et aucune eau ne sera évacuée par infiltration dans le sol (art. II.2.1)",
        OBL_REJETS("situé en zone non exposée aux glissements, à la reptation, aux affaissements, aux effondrements, au ravinement et aux coulées", "II.2.2"),
        "Les projets admis n'aggraveront pas les risques et n'augmenteront pas significativement le nombre de personnes exposées ; les extensions resteront limitées à 15 m² de surface hors œuvre nette (art. II.2.2)",
        OBL_PS92(SD_SEISME),
      ],
    },
    ...Object.fromEntries(["E", "Eb", "EbGR", "GR", "GRE"].map((c) => [c, SD_BLEUE(c)])),
    NE: BLANCHE(),
  },
};

// ---------------------------------------------------------------------------------------------------------
// Saint-Étienne-de-Tinée, règlement modifié n° 1 (juillet 2007), approuvé le 31 juillet 2007 : titre II,
// chap. 1 (zone rouge R*, art. II.1 et II.2), chap. 2 (R1, art. II.3 et II.4), chap. 3 (R2, art. II.5 et
// II.6), chap. 4 (zone bleue, indices Eb, G, S, R, Rl, F, A et E, art. II.7 et II.8), chap. 5 (risque
// sismique, sans numéro d'article).
const SE_SEISME = "titre II, chap. 5";
const SE_RESERVE = `${SOUS_RESERVE} et de préserver les couloirs naturels des ravines et vallons`;
const SE_SANS_OCCUPATION = "sans occupation humaine permanente, annexes des habitations (garages, bassins, piscines), constructions et installations liées à l'exploitation agricole, forestière ou piscicole, carrières et leurs installations";
const SE_EQUIPEMENTS = "équipements et ouvrages techniques des services publics sans occupation humaine permanente, si leur implantation répond à une nécessité technique ou environnementale impérative, avec des protections adaptées garantissant leur pérennité";
const SE_COUPES = (art) => `Coupes de bois de gestion durable conformes aux documents de l'article L4 du code forestier ; coupe rase de régénération limitée à 1 ha d'un seul tenant, régénération obtenue dans les 5 ans (art. ${art})`;
const SE_REJETS = (art, hors = "") => `Rejets d'eaux (usées, pluviales, de drainage, de vidange de piscine) dans les réseaux collectifs existants ou, à défaut, dans un exutoire ${hors}capable d'absorber le volume rejeté (${EXUTOIRE_COURT}) (art. ${art})`;
const SE_OBL_REJETS = (art, hors = "") => `Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs existants ou, à défaut, dans un exutoire ${hors}capable d'absorber le volume rejeté (art. ${art})`;
const SE_RECUL = (art) => `Recul de 3 m de la crête de berge et du sommet des talus amont des routes ; couloirs naturels des ravines et vallons préservés (art. ${art})`;
const SE_OBL_RECUL = (art) => `Les constructions respecteront un recul de 3 m de la crête de berge et du sommet des talus amont des routes ; les couloirs des ravines et vallons seront préservés (art. ${art})`;
// Règles communes à deux indices (G et S ; R et Rl) : même texte, dédoublonné dans les codes composés.
const SE_GS = {
  dispositions: {
    "Nouveaux projets interdits": `${SURCHARGE.charAt(0).toUpperCase()}${SURCHARGE.slice(1)} ; épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures et conditions de l'article II.8.2 (art. II.7.2)`,
    "Projets admis": CAMPING_ADMIS("II.8.2"),
    "Étude géotechnique": ETUDE_EXUTOIRE("II.8.2"),
    "Stabilité et parades": STABILITE("II.8.2"),
    "Rejets d'eaux": SE_REJETS("II.8.2"),
    "Implantation": SE_RECUL("II.8.2"),
    "Accès, réseaux et terrassements": ACCES("II.8.2"),
    "Végétation": DEBOISEMENT("II.8.2"),
  },
  obligations: [OBL_STABILITE("II.8.2"), SE_OBL_REJETS("II.8.2"), OBL_ETUDE_EXUTOIRE("II.8.2"), SE_OBL_RECUL("II.8.2"), OBL_DEBOISEMENT("II.8.2"), OBL_ACCES("II.8.2")],
};
const SE_R = {
  dispositions: {
    "Nouveaux projets interdits": "Épandage d'eau à la surface du sol, sauf irrigation contrôlée des cultures et conditions des articles II.8.3 et II.8.4 (art. II.7.3)",
    "Projets admis": CAMPING_ADMIS("II.8.3"),
    "Étude géotechnique": ETUDE_EXUTOIRE("II.8.3"),
    "Rejets d'eaux": SE_REJETS("II.8.3"),
    "Implantation": SE_RECUL("II.8.3"),
    "Accès, réseaux et terrassements": ACCES("II.8.3"),
    "Végétation": DEBOISEMENT("II.8.3"),
  },
  obligations: [SE_OBL_REJETS("II.8.3"), OBL_ETUDE_EXUTOIRE("II.8.3"), SE_OBL_RECUL("II.8.3"), OBL_DEBOISEMENT("II.8.3"), OBL_ACCES("II.8.3")],
};
const SE_BLOCS = {
  Eb: {
    nom: "éboulements (en masse, de blocs ou de pierres)",
    dispositions: {
      "Nouveaux projets interdits": `Création de camping et de caravaning, ${LOISIRS} (art. II.7.1)`,
      "Stabilité et parades": ATTEINTE("II.8.1"),
      "Stockages": STOCKAGE_ABRI("II.8.1"),
    },
    obligations: [
      "Aucun camping, caravaning, habitation légère de loisirs, parc résidentiel de loisirs ou parc d'attraction ne sera créé (art. II.7.1)",
      OBL_ATTEINTE("II.8.1"),
      OBL_STOCKAGE("II.8.1"),
    ],
  },
  G: { nom: "glissement de terrain", ...SE_GS },
  S: { nom: "reptation", ...SE_GS },
  R: { nom: "ravinement", ...SE_R },
  Rl: { nom: "ravinement léger", ...SE_R },
  F: {
    nom: "fluage",
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau à la surface du sol, sauf irrigation contrôlée des cultures et conditions des articles II.8.3 et II.8.4 (art. II.7.3)",
      "Étude géotechnique": ETUDE_EXUTOIRE("II.8.4"),
      "Stabilité et parades": "Projet résistant aux déformations lentes du sol et du sous-sol (art. II.8.4)",
      "Rejets d'eaux": SE_REJETS("II.8.4"),
    },
    obligations: ["Le projet résistera aux déformations lentes du sol et du sous-sol (art. II.8.4)", SE_OBL_REJETS("II.8.4"), OBL_ETUDE_EXUTOIRE("II.8.4")],
  },
  A: {
    nom: "affaissement",
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures et conditions de l'article II.8.5 ; pompage dans les nappes (art. II.7.4)",
      "Étude géotechnique": ETUDE_EXUTOIRE("II.8.5"),
      "Stabilité et parades": "Projet résistant aux tassements différentiels (art. II.8.5)",
      "Rejets d'eaux": SE_REJETS("II.8.5"),
    },
    obligations: ["Le projet résistera aux tassements différentiels (art. II.8.5)", SE_OBL_REJETS("II.8.5"), OBL_ETUDE_EXUTOIRE("II.8.5"), "Aucun pompage dans les nappes ne sera réalisé (art. II.7.4)"],
  },
  E: {
    nom: "effondrement",
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures ; pompage dans les nappes (art. II.7.5)",
      "Étude géotechnique": "Étude géotechnique : détection des vides résiduels sur la parcelle ou au moins sur l'emprise du projet, mode de fondations adapté aux terrains, impact du projet sur la stabilité du terrain et des infrastructures et propriétés voisines ; en l'absence de réseaux collectifs, étude hydrogéologique et géotechnique de l'exutoire (art. II.8.6)",
      "Stabilité et parades": "Projet tenant compte de la présence éventuelle de cavités et adapté en conséquence (art. II.8.6)",
      "Rejets d'eaux": SE_REJETS("II.8.6", "situé hors de la zone d'effondrement, "),
    },
    obligations: [
      "Une étude géotechnique recherchera les vides résiduels sous l'emprise du projet, définira ses fondations et son impact sur la stabilité des terrains voisins (art. II.8.6)",
      "Le projet tiendra compte de la présence éventuelle de cavités (art. II.8.6)",
      SE_OBL_REJETS("II.8.6", "situé hors de la zone d'effondrement, "),
      "Aucun pompage dans les nappes ne sera réalisé (art. II.7.5)",
    ],
  },
};
const SE_BLEUE = (code) => zoneCumulee(SE_BLOCS, ["Eb", "Rl", "G", "S", "R", "F", "A", "E"], code, {
  avant: ["Des études techniques particulières définiront le type de protection adapté à chaque risque et son dimensionnement (titre II, chap. 4)"],
  apres: [OBL_PS92(SE_SEISME)],
});

const MVT_SAINT_ETIENNE = {
  id: "SE_MT_2002",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Saint-Étienne-de-Tinée",
  nomCourt: "PPR mouvements de terrain de Saint-Étienne-de-Tinée",
  approbation: "date d'approbation initiale à vérifier ; modifié le 31 juillet 2007 (modification n° 1)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27559/226502/file/ReglementModif1.pdf",
  sujets: SUJETS_SEISME,
  familles: {
    R: { libelle: "zones rouges R*, R1 et R2", dispositions: { "Séisme": PARASISMIQUE_PS92(SE_SEISME) } },
    B: {
      libelle: "zone bleue (indices Eb, G, S, R, Rl, F, A et E, prescriptions cumulées)",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements ou constructions hors interdictions de chaque risque (art. II.8)",
        "Étude géotechnique": "Études techniques particulières définissant le type de protection adapté au risque et son dimensionnement ; prescriptions cumulées si le terrain est exposé à plusieurs risques (titre II, chap. 4)",
        "Végétation": COUPES("II.8"),
        "Séisme": PARASISMIQUE_PS92(SE_SEISME),
      },
    },
  },
  zones: {
    "R*": {
      famille: "R",
      sens: "danger fort : aléa majeur d'éboulement en masse, de glissement de versant et de chutes de blocs (versant de la Clapière), sans parade possible ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, installations, aménagements ou constructions hors exceptions (art. II.1)",
        "Projets admis": "Seuls les travaux, aménagements et ouvrages destinés à réduire les risques ou leurs conséquences (art. II.2)",
      },
      obligations: [
        "Aucun travail, ouvrage ni construction ne sera réalisé, hors ceux qui réduisent les risques ou leurs conséquences (art. II.1 et II.2)",
        OBL_PS92(SE_SEISME),
      ],
    },
    R1: {
      famille: "R",
      sens: "danger fort : éboulements seuls, aléa de grande ampleur ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions (art. II.3)",
        "Projets admis": `${SE_RESERVE} : entretien, aménagement et gestion courants des bâtiments existants régulièrement édifiés ; extensions limitées à 15 m² de surface hors œuvre nette ; changements de destination, ${ERP_JRSU} ; aménagements d'accès aux bâtiments existants ; réparation d'un bâtiment sinistré ; infrastructures de services publics et leurs équipements, de vulnérabilité restreinte, avec des protections adaptées ; ${SE_EQUIPEMENTS} ; travaux et ouvrages réduisant les risques ; ${SE_SANS_OCCUPATION} (art. II.4)`,
        "Végétation": SE_COUPES("II.4"),
      },
      obligations: [
        "Aucun travail, ouvrage ni construction hors des exceptions de la zone R1 ne sera réalisé (art. II.3)",
        "Les projets admis n'aggraveront pas les risques, n'augmenteront pas significativement le nombre de personnes exposées et préserveront les couloirs des ravines et vallons ; les extensions resteront limitées à 15 m² de surface hors œuvre nette (art. II.4)",
        OBL_PS92(SE_SEISME),
      ],
    },
    R2: {
      famille: "R",
      sens: "danger fort : plusieurs types d'aléas de grande ampleur ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions ; épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée (art. II.5)",
        "Projets admis": `${SE_RESERVE} : entretien, aménagement et gestion courants des bâtiments existants ; aménagements d'accès aux bâtiments existants ; extensions limitées à 15 m² de surface hors œuvre nette ; réparation d'un bâtiment sinistré ; travaux et ouvrages réduisant les risques ; si les rejets d'eaux respectent la règle ci-dessous : changements de destination, ${ERP_JRSU}, infrastructures de services publics de vulnérabilité restreinte, ${SE_EQUIPEMENTS}, et ${SE_SANS_OCCUPATION} (art. II.6)`,
        "Rejets d'eaux": REJETS_HORS("situé hors zone rouge R2,", "II.6"),
        "Végétation": SE_COUPES("II.6"),
      },
      obligations: [
        "Aucun travail, ouvrage ni construction hors des exceptions de la zone R2 ne sera réalisé, ni épandage d'eau hors irrigation contrôlée (art. II.5)",
        "Les changements de destination, infrastructures, annexes et constructions agricoles admis rejetteront leurs eaux dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone R2 capable d'absorber le volume rejeté (art. II.6)",
        "Les projets admis n'aggraveront pas les risques, n'augmenteront pas significativement le nombre de personnes exposées et préserveront les couloirs des ravines et vallons (art. II.6)",
        OBL_PS92(SE_SEISME),
      ],
    },
    ...Object.fromEntries(["A", "AS", "E", "Eb", "EbR", "EbRS", "EbS", "G", "GEb", "GEbR", "GR", "GRFS", "GRS", "GS", "RS", "S"]
      .map((c) => [c, SE_BLEUE(c)])),
    NE: BLANCHE(),
  },
};

// ---------------------------------------------------------------------------------------------------------
// Saint-Jeannet, règlement de décembre 2002 approuvé le 18 février 2003 : titre II, chap. 1 (zone rouge R,
// au moins un aléa autre que l'éboulement, art. II.1 et II.2), chap. 2 (zone rouge R*, éboulement seul,
// art. II.3 et II.4), chap. 3 (zone bleue, indices Eb, G, S, R, Rl, E et A, art. II.5 et II.6). Pas de
// chapitre sismique.
const SJ_ADMIS = "entretien et gestion courants des bâtiments antérieurs au plan, extensions limitées à 15 m² de surface hors œuvre nette, changements de destination et réparation des bâtiments sinistrés, sans aggraver les risques ni augmenter significativement le nombre de personnes exposées ; " + SANS_OCCUPATION + " ; infrastructures de services publics de vulnérabilité restreinte, sauf aires de stationnement, avec des dispositions adaptées au phénomène ; aménagements d'accès sans aggraver les risques ; travaux et ouvrages réduisant les risques";
const SJ_HORS = "situé en zone non exposée aux glissements, affaissements, effondrements et ravinements,";
const SJ_OBL_HORS = "situé en zone non exposée aux glissements, affaissements, effondrements et ravinements";
const SJ_RECUL = (art) => `Recul de 3 m de la crête de berge et du sommet des talus amont des routes ; couloirs naturels des ravines et vallons préservés (art. ${art})`;
const SJ_OBL_RECUL = (art) => `Les constructions respecteront un recul de 3 m de la crête de berge et du sommet des talus amont des routes ; les couloirs des ravines et vallons seront préservés (art. ${art})`;
const SJ_GS = {
  dispositions: {
    "Nouveaux projets interdits": `${SURCHARGE.charAt(0).toUpperCase()}${SURCHARGE.slice(1)} ; épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures (art. II.5.2)`,
    "Projets admis": CAMPING_ADMIS("II.6.2"),
    "Stabilité et parades": STABILITE("II.6.2"),
    "Rejets d'eaux": REJETS_HORS(SJ_HORS, "II.6.2"),
    "Implantation": SJ_RECUL("II.6.2"),
    "Accès, réseaux et terrassements": ACCES("II.6.2"),
    "Végétation": DEBOISEMENT("II.6.2"),
  },
  obligations: [OBL_STABILITE("II.6.2"), OBL_REJETS(SJ_OBL_HORS, "II.6.2"), SJ_OBL_RECUL("II.6.2"), OBL_DEBOISEMENT("II.6.2"), OBL_ACCES("II.6.2")],
};
const SJ_R = {
  dispositions: {
    "Nouveaux projets interdits": "Épandage d'eau à la surface du sol, sauf irrigation contrôlée des cultures (art. II.5.3)",
    "Projets admis": CAMPING_ADMIS("II.6.3"),
    "Rejets d'eaux": REJETS_HORS(SJ_HORS, "II.6.3"),
    "Implantation": SJ_RECUL("II.6.3"),
    "Accès, réseaux et terrassements": ACCES("II.6.3"),
    "Végétation": DEBOISEMENT("II.6.3"),
  },
  obligations: [OBL_REJETS(SJ_OBL_HORS, "II.6.3"), SJ_OBL_RECUL("II.6.3"), OBL_DEBOISEMENT("II.6.3"), OBL_ACCES("II.6.3")],
};
const SJ_CAVITES_INTERDITS = "Épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures ; pompage dans les nappes (art. II.5.4)";
const SJ_BLOCS = {
  Eb: {
    nom: "éboulement en masse ou de blocs",
    dispositions: {
      "Nouveaux projets interdits": `Création de camping et de caravaning, ${LOISIRS} (art. II.5.1)`,
      "Stabilité et parades": ATTEINTE("II.6.1"),
      "Stockages": STOCKAGE_ABRI("II.6.1"),
    },
    obligations: [
      "Aucun camping, caravaning, habitation légère de loisirs, parc résidentiel de loisirs ou parc d'attraction ne sera créé (art. II.5.1)",
      OBL_ATTEINTE("II.6.1"),
      OBL_STOCKAGE("II.6.1"),
    ],
  },
  G: { nom: "glissement de terrain", ...SJ_GS },
  S: { nom: "reptation", ...SJ_GS },
  R: { nom: "ravinement", ...SJ_R },
  Rl: { nom: "ravinement léger", ...SJ_R },
  E: {
    nom: "effondrement",
    dispositions: {
      "Nouveaux projets interdits": SJ_CAVITES_INTERDITS,
      "Stabilité et parades": "Projet tenant compte de la présence de cavités et adapté en conséquence (art. II.6.4)",
      "Rejets d'eaux": REJETS_HORS(SJ_HORS, "II.6.4"),
    },
    obligations: ["Le projet tiendra compte de la présence de cavités et sera adapté en conséquence (art. II.6.4)", OBL_REJETS(SJ_OBL_HORS, "II.6.4"), "Aucun pompage dans les nappes ne sera réalisé (art. II.5.4)"],
  },
  A: {
    nom: "affaissement",
    dispositions: {
      "Nouveaux projets interdits": SJ_CAVITES_INTERDITS,
      "Stabilité et parades": "Projet résistant aux tassements différentiels (art. II.6.5)",
      "Rejets d'eaux": REJETS_HORS(SJ_HORS, "II.6.5"),
    },
    obligations: ["Le projet résistera aux tassements différentiels (art. II.6.5)", OBL_REJETS(SJ_OBL_HORS, "II.6.5"), "Aucun pompage dans les nappes ne sera réalisé (art. II.5.4)"],
  },
};
const SJ_BLEUE = (code) => zoneCumulee(SJ_BLOCS, ["Eb", "Rl", "G", "S", "R", "E", "A"], code, {
  avant: ["Des études techniques particulières définiront le type de protection adapté à chaque risque et son dimensionnement (titre II, chap. 3)"],
});

const MVT_SAINT_JEANNET = {
  id: "SJ_MT_2001",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Saint-Jeannet",
  nomCourt: "PPR mouvements de terrain de Saint-Jeannet",
  approbation: "approuvé le 18 février 2003",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27612/226794/file/Reglement.pdf",
  sujets: SUJETS_MVT,
  familles: {
    R: { libelle: "zones rouges R et R*", dispositions: {} },
    B: {
      libelle: "zone bleue (indices Eb, G, S, R, Rl, E et A, prescriptions cumulées)",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements ou constructions hors interdictions de chaque risque (art. II.6)",
        "Étude géotechnique": "Études techniques particulières définissant le type de protection adapté au risque et son dimensionnement ; prescriptions cumulées si le terrain est exposé à plusieurs risques (titre II, chap. 3)",
        "Végétation": COUPES("II.6"),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : au moins un aléa autre que l'éboulement, aléa de grande ampleur ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures ; tous travaux, ouvrages, aménagements ou constructions hors exceptions (art. II.1)",
        "Projets admis": `Si les rejets d'eaux respectent la règle ci-dessous : ${SJ_ADMIS} (art. II.2)`,
        "Rejets d'eaux": REJETS_HORS("situé en zone non exposée aux glissements, affaissements, effondrements, ravinements et coulées,", "II.2"),
        "Végétation": COUPES("II.2"),
      },
      obligations: [
        "Aucun travail, ouvrage ni construction hors des exceptions de la zone R ne sera réalisé, ni épandage d'eau hors irrigation contrôlée (art. II.1)",
        OBL_REJETS("situé en zone non exposée aux glissements, affaissements, effondrements, ravinements et coulées", "II.2"),
        "Les projets admis n'aggraveront pas les risques et n'augmenteront pas significativement le nombre de personnes exposées ; les extensions resteront limitées à 15 m² de surface hors œuvre nette (art. II.2)",
      ],
    },
    "R*": {
      famille: "R",
      sens: "danger fort : éboulement seul, aléa de grande ampleur ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions (art. II.3)",
        "Projets admis": `${SJ_ADMIS.charAt(0).toUpperCase()}${SJ_ADMIS.slice(1)} (art. II.4)`,
        "Végétation": COUPES("II.4"),
      },
      obligations: [
        "Aucun travail, ouvrage ni construction hors des exceptions de la zone R* ne sera réalisé (art. II.3)",
        "Les projets admis n'aggraveront pas les risques et n'augmenteront pas significativement le nombre de personnes exposées ; les extensions resteront limitées à 15 m² de surface hors œuvre nette (art. II.4)",
      ],
    },
    ...Object.fromEntries(["A", "E", "Eb", "EbSRl", "G", "GEb", "GEbSRl", "GR", "GRl", "GSRl", "Rl", "SRl"]
      .map((c) => [c, SJ_BLEUE(c)])),
    // Nom « R » servi aussi en zone bleue par le service : indice R (ravinement) de la zone bleue.
    "R (zone bleue)": SJ_BLEUE("R"),
    NE: BLANCHE(),
  },
};

// ---------------------------------------------------------------------------------------------------------
// Saint-Martin-du-Var, règlement initial approuvé le 1er octobre 2008 (la modification de 2014 n'a changé que
// le zonage) : titre II, chap. 1 (zone rouge R, art. II.1.1 et II.1.2), chap. 2 (zone rouge R*, art. II.2.1
// et II.2.2), chap. 3 (zone bleue, indices Eb, G, R, A et E, étoilés si l'aléa est fort, art. II.3 et II.4),
// chap. 4 (risque sismique, art. II.5). L'indice Ebr des codes du service (réception d'éboulements, comme
// l'aléa « GAEbr5 » de l'article III.1) reçoit les règles de l'indice Eb.
const SM_SEISME = "art. II.5";
const SM_RESERVE = `${SOUS_RESERVE} et de préserver les couloirs naturels des ravines et vallons`;
const SM_SANS_OCCUPATION = "sans occupation humaine permanente et sans aggraver les risques : infrastructures de services publics et aires de stationnement et leurs équipements, de vulnérabilité restreinte, avec des dispositions adaptées au phénomène ; annexes des habitations (garages, bassins, piscines) ; constructions et installations liées à l'exploitation agricole, forestière ou piscicole, sans hébergement ; carrières et leurs installations";
const SM_COUPES = (art) => COUPES(art, "de gestion des forêts de l'article L4");
const SM_HORS_ETOILES = "situé hors zone rouge et hors zones bleues G*, R*, E* et A*,";
const SM_ASSAINISSEMENT = (art) => `Extensions de bâtiments existants en zone à indice étoilé : adaptation ou remplacement de l'assainissement autonome existant insuffisant ou caduc admis (art. ${art})`;
const SM_CANALISATIONS = (art) => `Canalisations de fluides et de gaz et réservoirs d'hydrocarbures totalement étanches à la fin des travaux et résistant à des mouvements de terrain localisés (art. ${art})`;
const SM_OBL_CANALISATIONS = (art) => `Les canalisations de fluides et de gaz et les réservoirs d'hydrocarbures seront totalement étanches à la fin des travaux et résisteront à des mouvements de terrain localisés (art. ${art})`;
const SM_RECUL = (art) => `Marge de recul, sans distance chiffrée, par rapport à la crête des berges des talwegs et au sommet des talus amont des routes ; couloirs naturels des ravines et vallons préservés (art. ${art})`;
const SM_OBL_RECUL = (art) => `Les constructions respecteront une marge de recul par rapport à la crête des berges des talwegs et au sommet des talus amont des routes ; les couloirs des ravines et vallons seront préservés (art. ${art})`;
const SM_EB_INTERDITS = `${LOISIRS.charAt(0).toUpperCase()}${LOISIRS.slice(1)}, création et extension de terrains de camping et de caravaning (art. II.3.1)`;
const SM_OBL_EB_INTERDITS = "Aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ou d'attraction ne sera créé, ni aucun terrain de camping ou de caravaning créé ou étendu (art. II.3.1)";
const SM_EB = {
  dispositions: {
    "Nouveaux projets interdits": SM_EB_INTERDITS,
    "Stabilité et parades": ATTEINTE("II.4.2"),
    "Stockages": STOCKAGE_ABRI("II.4.2"),
  },
  obligations: [SM_OBL_EB_INTERDITS, OBL_ATTEINTE("II.4.2"), OBL_STOCKAGE("II.4.2")],
};
const SM_GR = {
  dispositions: {
    "Nouveaux projets interdits": `${SURCHARGE.charAt(0).toUpperCase()}${SURCHARGE.slice(1)} (art. II.3.3)`,
    "Projets admis": CAMPING_ADMIS("II.4.4"),
    "Étude géotechnique": ETUDE_EXUTOIRE("II.4.4"),
    "Stabilité et parades": STABILITE("II.4.4"),
    "Rejets d'eaux": `Rejets d'eaux (usées, pluviales, de drainage, de vidange de piscine) dans les réseaux collectifs existants ou, à défaut, dans un exutoire capable d'absorber le volume rejeté (${EXUTOIRE_COURT}) (art. II.4.4)`,
    "Implantation": SM_RECUL("II.4.4"),
    "Accès, réseaux et terrassements": ACCES("II.4.4"),
    "Végétation": DEBOISEMENT("II.4.4"),
  },
  obligations: [
    OBL_STABILITE("II.4.4"),
    "Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs existants ou, à défaut, dans un exutoire capable d'absorber le volume rejeté (art. II.4.4)",
    OBL_ETUDE_EXUTOIRE("II.4.4"),
    SM_OBL_RECUL("II.4.4"),
    OBL_DEBOISEMENT("II.4.4"),
    OBL_ACCES("II.4.4"),
  ],
};
const SM_GR_FORT = {
  dispositions: {
    "Nouveaux projets interdits": `Épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures ; ${SURCHARGE} (art. II.3.2)`,
    "Projets admis": `${SM_ASSAINISSEMENT("II.4.3").replace(/ \(art\. .*\)$/, "")} ; ${CAMPING_ADMIS("II.4.3").charAt(0).toLowerCase()}${CAMPING_ADMIS("II.4.3").slice(1)}`,
    "Stabilité et parades": STABILITE("II.4.3"),
    "Rejets d'eaux": `Projets nouveaux : ${REJETS_HORS(SM_HORS_ETOILES, "II.4.3").charAt(0).toLowerCase()}${REJETS_HORS(SM_HORS_ETOILES, "II.4.3").slice(1)}`,
    "Implantation": SM_RECUL("II.4.3"),
    "Accès, réseaux et terrassements": `${SM_CANALISATIONS("II.4.3").replace(/ \(art\. .*\)$/, "")} ; ${ACCES("II.4.3").charAt(0).toLowerCase()}${ACCES("II.4.3").slice(1)}`,
    "Végétation": DEBOISEMENT("II.4.3"),
  },
  obligations: [
    "Aucun épandage d'eau, hors irrigation contrôlée des cultures, aucun dépôt en surcharge ni aucune action déstabilisant le sol ne sera réalisé (art. II.3.2)",
    OBL_STABILITE("II.4.3"),
    OBL_REJETS("situé hors zone rouge et hors zones bleues G*, R*, E* et A*", "II.4.3"),
    SM_OBL_CANALISATIONS("II.4.3"),
    SM_OBL_RECUL("II.4.3"),
    OBL_DEBOISEMENT("II.4.3"),
    OBL_ACCES("II.4.3"),
  ],
};
const SM_AE = {
  dispositions: {
    "Nouveaux projets interdits": "Pompage dans les nappes (art. II.3.5)",
    "Étude géotechnique": ETUDE_EXUTOIRE("II.4.5"),
    "Stabilité et parades": "Projet résistant aux tassements différentiels, tenant compte de la présence éventuelle de cavités et adapté en conséquence (art. II.4.5)",
    "Rejets d'eaux": `Rejets d'eaux (usées, pluviales, de drainage, de vidange de piscine) dans les réseaux collectifs existants ou, à défaut, dans un exutoire capable d'absorber le volume rejeté (${EXUTOIRE_COURT}) (art. II.4.5)`,
  },
  obligations: [
    "Aucun pompage dans les nappes ne sera réalisé (art. II.3.5)",
    "Le projet résistera aux tassements différentiels et tiendra compte de la présence éventuelle de cavités (art. II.4.5)",
    "Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs existants ou, à défaut, dans un exutoire capable d'absorber le volume rejeté (art. II.4.5)",
    OBL_ETUDE_EXUTOIRE("II.4.5"),
  ],
};
const SM_AE_FORT = {
  dispositions: {
    "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures ; rejets d'eaux usées, pluviales et de drainage hors des réseaux collectifs et assainissement autonome rejetant au milieu naturel ; pompage dans les nappes (art. II.3.4)",
    "Projets admis": SM_ASSAINISSEMENT("II.4.6"),
    "Étude géotechnique": "Tout projet de construction, y compris l'extension et le changement de destination de plus de 100 m² de SHOB : étude géotechnique (détection des vides résiduels sur la parcelle ou au moins sur l'emprise, mode de fondations adapté, impact sur la stabilité du terrain et des propriétés voisines) ; non exigée pour l'entretien courant, les changements de destination de moins de 100 m² de SHOB et les réparations sans lien avec un affaissement ou un effondrement (art. II.4.6)",
    "Stabilité et parades": "Dispositions constructives garantissant la stabilité du projet vis-à-vis des mouvements de terrain (art. II.4.6)",
    "Rejets d'eaux": `Projets nouveaux : ${REJETS_HORS(SM_HORS_ETOILES, "II.4.6").charAt(0).toLowerCase()}${REJETS_HORS(SM_HORS_ETOILES, "II.4.6").slice(1)}`,
    "Accès, réseaux et terrassements": SM_CANALISATIONS("II.4.6"),
  },
  obligations: [
    "Aucun épandage d'eau, hors irrigation contrôlée des cultures, aucun assainissement autonome rejetant au milieu naturel ni pompage dans les nappes ne sera réalisé (art. II.3.4)",
    "Tout projet de construction, extension ou changement de destination de plus de 100 m² de SHOB sera précédé d'une étude géotechnique (vides résiduels, fondations, stabilité des terrains voisins) et comportera des dispositions constructives garantissant sa stabilité (art. II.4.6)",
    OBL_REJETS("situé hors zone rouge et hors zones bleues G*, R*, E* et A*", "II.4.6"),
    SM_OBL_CANALISATIONS("II.4.6"),
  ],
};
const SM_BLOCS = {
  "Eb*": {
    nom: "éboulements (aléa fort)",
    dispositions: {
      "Nouveaux projets interdits": SM_EB_INTERDITS,
      "Étude géotechnique": "Étude préalable précisant le risque d'atteinte par les éboulements et les parades à mettre en œuvre (art. II.4.1)",
      "Stabilité et parades": "Projet précisant le risque d'atteinte par les éboulements et les parades retenues pour s'en prémunir (art. II.4.1)",
      "Stockages": STOCKAGE_ABRI("II.4.1"),
    },
    obligations: [
      SM_OBL_EB_INTERDITS,
      "Une étude préalable précisera le risque d'atteinte par les éboulements et les parades mises en œuvre pour s'en prémunir (art. II.4.1)",
      OBL_STOCKAGE("II.4.1"),
    ],
  },
  Eb: { nom: "éboulements (aléa faible)", ...SM_EB },
  Ebr: { nom: "réception d'éboulements (indice Ebr, aléa faible)", ...SM_EB },
  "G*": { nom: "glissement de terrain (aléa fort)", ...SM_GR_FORT },
  G: { nom: "glissement de terrain (aléa faible)", ...SM_GR },
  "R*": { nom: "ravinement (aléa fort)", ...SM_GR_FORT },
  R: { nom: "ravinement (aléa faible)", ...SM_GR },
  "E*": { nom: "effondrement (aléa fort)", ...SM_AE_FORT },
  E: { nom: "effondrement (aléa faible)", ...SM_AE },
  "A*": { nom: "affaissement (aléa fort)", ...SM_AE_FORT },
  A: { nom: "affaissement (aléa faible)", ...SM_AE },
};
const SM_BLEUE = (code) => zoneCumulee(SM_BLOCS, ["Ebr", "Eb*", "Eb", "E*", "E", "G*", "G", "R*", "R", "A*", "A"], code, {
  avant: ["Des études techniques particulières définiront le type de protection adapté à chaque phénomène et son dimensionnement (titre II, chap. 3)"],
  apres: [OBL_PS92(SM_SEISME)],
});
const SM_ROUGE_ADMIS_1 = "entretien et gestion courants des bâtiments antérieurs au plan (aménagements internes, façades, toitures)";

const MVT_SAINT_MARTIN = {
  id: "SM_MT_2014",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Saint-Martin-du-Var",
  nomCourt: "PPR mouvements de terrain de Saint-Martin-du-Var",
  approbation: "approuvé le 1er octobre 2008 et modifié en 2014 (zonage seul ; date de la modification à vérifier)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27677/227214/file/Reglement.pdf",
  sujets: SUJETS_SEISME,
  familles: {
    R: { libelle: "zones rouges R et R*", dispositions: { "Séisme": PARASISMIQUE_PS92(SM_SEISME) } },
    B: {
      libelle: "zone bleue (indices Eb, G, R, A et E, étoilés si l'aléa est fort ; prescriptions cumulées)",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements ou constructions hors interdictions de chaque phénomène (art. II.4)",
        "Étude géotechnique": "Études techniques particulières définissant le type de protection adapté au phénomène et son dimensionnement ; prescriptions cumulées si le terrain est exposé à plusieurs phénomènes (titre II, chap. 3)",
        "Végétation": COUPES("II.4"),
        "Séisme": PARASISMIQUE_PS92(SM_SEISME),
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : chutes de blocs et/ou de pierres seules, aléa de grande ampleur ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${TOUT_INTERDIT} (art. II.1.1)`,
        "Projets admis": `${SM_RESERVE} : ${SM_ROUGE_ADMIS_1} ; extensions limitées à 15 m² de surface hors œuvre nette ; changements de destination, ${ERP_JRSU} ; réparation de bâtiments sinistrés ; aménagements d'accès ; terrains de sport ou de loisir sans hébergement ; travaux et ouvrages réduisant les risques ; ${SM_SANS_OCCUPATION} (art. II.1.2)`,
        "Végétation": SM_COUPES("II.1.2"),
      },
      obligations: [
        "Aucun ouvrage, construction ou travaux hors des exceptions de la zone R ne sera réalisé, ni déblai, remblai, dépôt non déplaçable ou stockage de produits polluants ou dangereux (art. II.1.1)",
        "Les projets admis n'aggraveront pas les risques, n'augmenteront pas significativement le nombre de personnes exposées et préserveront les couloirs des ravines et vallons ; les extensions resteront limitées à 15 m² de surface hors œuvre nette (art. II.1.2)",
        OBL_PS92(SM_SEISME),
      ],
    },
    "R*": {
      famille: "R",
      sens: "danger fort : au moins un aléa autre que les chutes de blocs (glissement de terrain, effondrement de cavités, ravinement), aléa de grande ampleur ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `Évacuation des eaux usées, pluviales, de drainage ou de vidange de piscines ou de bassins par infiltration dans le sol, sauf irrigation contrôlée des cultures et conditions de l'article II.2.2 ; ${TOUT_INTERDIT.charAt(0).toLowerCase()}${TOUT_INTERDIT.slice(1)} (art. II.2.1)`,
        "Projets admis": `${SM_RESERVE} : ${SM_ROUGE_ADMIS_1} ; réparation de bâtiments sinistrés ; travaux et ouvrages réduisant les risques ; si les rejets d'eaux respectent la règle ci-dessous : extensions limitées à 15 m² de surface hors œuvre nette, aménagements d'accès, terrains de sport ou de loisir sans hébergement, changements de destination, ${ERP_JRSU} ; ${SM_SANS_OCCUPATION} (art. II.2.2)`,
        "Étude géotechnique": ETUDE_EXUTOIRE("II.2.2"),
        "Rejets d'eaux": `${REJETS_HORS("situé hors zone rouge R*,", "II.2.2").replace(/ \(art\. .*\)$/, "")} ; diagnostic du système d'évacuation et d'épandage des dispositifs d'assainissement existants (art. II.2.2)`,
        "Végétation": SM_COUPES("II.2.2"),
      },
      obligations: [
        "Aucun ouvrage, construction ou travaux hors des exceptions de la zone R* ne sera réalisé, et aucune eau ne sera évacuée par infiltration dans le sol hors des conditions de l'article II.2.2 (art. II.2.1)",
        OBL_REJETS("situé hors zone rouge R*", "II.2.2"),
        OBL_ETUDE_EXUTOIRE("II.2.2"),
        "Les dispositifs d'assainissement existants feront l'objet d'un diagnostic du système d'évacuation et d'épandage (art. II.2.2)",
        "Les projets admis n'aggraveront pas les risques, n'augmenteront pas significativement le nombre de personnes exposées et préserveront les couloirs des ravines et vallons (art. II.2.2)",
        OBL_PS92(SM_SEISME),
      ],
    },
    ...Object.fromEntries(["A", "E*G", "EA", "Eb", "Eb*", "Eb*G*", "Eb*GEA", "Eb*R", "EbEA", "EbGEA", "G", "G*E", "G*EbrE",
      "GE*A*", "GEA", "GEAEb", "GEb*E*A*", "GEbr", "R*Eb*G"].map((c) => [c, SM_BLEUE(c)])),
    // Nom « R » servi aussi en zone bleue par le service : indice R (ravinement, aléa faible) de la zone bleue.
    "R (zone bleue)": SM_BLEUE("R"),
    NR: BLANCHE(),
  },
};

// ---------------------------------------------------------------------------------------------------------
// Saint-Sauveur-sur-Tinée, règlement approuvé le 18 décembre 2013 : titre I (art. I.4 et I.5, attestation
// d'étude et bâtiments de classe 1 et 2), titre II, chap. 1 (zone rouge R, art. II.1 et II.2 ; R*, art. II.3
// et II.4), chap. 2 (zones bleues : EbG* et EbRG*, art. II.5 et II.6 ; RG*, art. II.7 et II.8 ; Eb et Eb*,
// art. II.9 et II.10 ; G et RG, art. II.11 et II.12 ; EbR, Eb*R et EbRG, art. II.13 et II.14), chap. 3
// (risque sismique, sans numéro d'article).
const ST_SEISME = "titre II, chap. 3";
const ST_PARASISMIQUE = `Bâtiments, équipements et installations nouveaux soumis depuis le 1er mai 2011 aux règles parasismiques Eurocode 8 (normes NF EN 1998-1, 1998-3 et 1998-5), règles PS 92 admises jusqu'au 1er janvier 2014 ; maisons individuelles : règles de la norme NF P 06-014 (CP-MI) admises ; sismicité de niveau 4, moyenne (${ST_SEISME})`;
const ST_OBL_SEISME = `Les bâtiments, équipements et installations nouveaux respecteront les règles parasismiques Eurocode 8, ou CP-MI pour les maisons individuelles concernées (${ST_SEISME})`;
const ST_RECUL = (art) => `Recul d'au moins 3 m de la crête des berges des talwegs et du sommet des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. ${art})`;
const ST_OBL_RECUL = (art) => `Les constructions respecteront un recul d'au moins 3 m des crêtes de berges et des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. ${art})`;
const ST_REMBLAI = "remblaiement limité d'une ravine ou d'un vallon nécessaire à un service public, les eaux étant maintenues en surface avec un aménagement contre l'affouillement ou évacuées par une galerie visitable";
const ST_BUSAGE = "busage des ravines et vallons pour une voirie ou un accès sur 10 m au plus, la longueur cumulée des buses restant inférieure à 10 % de celle de la ravine, dimensionné pour la crue centennale";
const ST_INFRA = "infrastructures de services publics (voirie et réseaux divers) et leurs équipements, de vulnérabilité restreinte, avec des dispositions adaptées au phénomène";
const ST_EQUIP = "équipements et ouvrages techniques des services publics, hors équipements recevant du public, sans occupation humaine permanente, si leur implantation répond à une nécessité technique ou environnementale impérative, avec des protections adaptées garantissant leur pérennité";
const ST_AGRI = "sans occupation humaine permanente, constructions et installations liées à l'exploitation agricole, forestière ou piscicole, sans hébergement, et carrières avec leurs installations";
const ST_DESTINATION = "changements de destination sans occupation humaine permanente, la destination nouvelle n'étant ni un bâtiment de classe 1 ou 2 ni un établissement recevant du public de type J, R, S ou U";
const ST_EXISTANTS = `entretien et gestion courants des bâtiments antérieurs au plan ; extension limitée à 15 m² de surface de plancher ; ${ST_DESTINATION} ; réparation des bâtiments sinistrés par un risque que le plan ne prend pas en compte ; aménagements d'accès ; annexes des habitations existantes sans occupation humaine permanente`;
const ST_RESERVE_ROUGE = "Sous réserve de ne pas aggraver les risques, notamment le nombre de personnes exposées, de ne pas en créer et de préserver les couloirs naturels des ravines et vallons";
const ST_INTERDIT_ROUGE = "Tous ouvrages et constructions hors exceptions, dont la création ou l'extension des bâtiments de classe 1 et 2 (art. I.5) ; toute occupation du sol, tous travaux, aménagements ou installations, y compris les déblais et remblais de tout volume, les dépôts non ou difficilement déplaçables et le stockage de produits polluants, dangereux ou vulnérables";
const ST_REJETS = (art) => `Rejets d'eaux (usées, pluviales, de drainage, de vidange de piscine ou de bassin) dans les réseaux d'assainissement collectifs existants ; à défaut, dans un exutoire situé hors zone rouge R* et hors zones bleues G*, capable d'absorber le volume rejeté (${EXUTOIRE}) ; diagnostic de l'assainissement non collectif des biens existants, remplacement admis s'il n'est pas conforme (art. ${art})`;
const ST_OBL_REJETS = (art) => `Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs existants ou, à défaut, dans un exutoire hors zone rouge R* et hors zones bleues G* défini par une étude hydrogéologique et géologique préalable (art. ${art})`;
const ST_OBL_DIAGNOSTIC = (art) => `Tout projet sur un bien existant équipé d'un assainissement non collectif sera précédé d'un diagnostic de ce dispositif (art. ${art})`;
const ST_ETUDE_EXUTOIRE = "en l'absence de réseaux collectifs, étude hydrogéologique et géologique préalable définissant l'exutoire";
const ST_ETUDE_SAUF = "non exigée pour l'entretien courant sans modification de structure, les changements de destination de moins de 100 m² de surface de plancher et les réparations sans lien avec";
const ST_CANALISATIONS = "canalisations de fluides et de gaz et réservoirs d'hydrocarbures totalement étanches à la fin des travaux et résistant à des mouvements de terrain localisés";
const ST_OBL_CANALISATIONS = (art) => `Les canalisations de fluides et de gaz et les réservoirs d'hydrocarbures seront totalement étanches à la fin des travaux et résisteront à des mouvements de terrain localisés (art. ${art})`;
const ST_ACCES = (art) => `${ST_CANALISATIONS.charAt(0).toUpperCase()}${ST_CANALISATIONS.slice(1)} ; accès, aménagements, réseaux (eau, gaz, câbles) et terrassements conçus pour minimiser leur sensibilité aux mouvements de terrain et ne pas les aggraver, sur la parcelle, chez les voisins et à l'aval (art. ${art})`;
const ST_EAUX_INTERDITES = "épandage d'eau en surface ou en profondeur lié à des bâtiments nouveaux ; rejets d'eaux usées, pluviales, de drainage ou de vidange de piscines hors des réseaux collectifs et assainissement autonome rejetant au milieu naturel ; canaux d'irrigation, sauf étanchéité absolue et lien direct avec une exploitation agricole";
const ST_ADMIS_BLEU = (sansRisque = false) => `Sous réserve de préserver les couloirs naturels des ravines et vallons : tous travaux, ouvrages, aménagements ou constructions hors interdictions, avec les prescriptions de l'article${sansRisque ? ", sans aggraver ni créer de risques" : ""} ; ${ST_REMBLAI} ; ${ST_BUSAGE}`;
const ST_COUPES = (art) => `Travaux et coupes de bois conformes aux documents des articles L4 et L8 du code forestier (gestion durable des zones boisées), sans aggraver ni créer de risques (art. ${art})`;
const ST_OBL_ETUDE = (quoi, art) => `${quoi} sera précédé d'une étude géologique et géotechnique ; l'architecte ou un expert agréé en attestera la réalisation et la prise en compte au permis de construire (art. ${art} ; art. I.4)`;

const ST_GROUPES = {
  B1: {
    libelle: "zones bleues EbG* et EbRG*",
    dispositions: {
      "Nouveaux projets interdits": `${ST_EAUX_INTERDITES.charAt(0).toUpperCase()}${ST_EAUX_INTERDITES.slice(1)} ; ${SURCHARGE} ; ${LOISIRS}, création et extension de terrains de camping et de caravaning (art. II.5)`,
      "Projets admis": `${ST_ADMIS_BLEU()} ; camping et caravaning sous réserve de prescriptions d'information, d'alerte et d'évacuation (art. II.6)`,
      "Étude géotechnique": `Projets nouveaux et extensions de plus de 15 m² de surface de plancher : étude géologique et géotechnique préalable (aléas au droit du projet, atteinte par les éboulements, positionnement, fondations, terrassements et surcharges, voies et réseaux, chantier, parades et renforcement structurel) ; ${ST_ETUDE_SAUF} les chutes de blocs, le ravinement ou le glissement ; ${ST_ETUDE_EXUTOIRE} (art. II.6)`,
      "Stabilité et parades": "Projet précisant le risque d'atteinte par les éboulements et les parades retenues pour s'en prémunir ; projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.6)",
      "Rejets d'eaux": ST_REJETS("II.6"),
      "Implantation": ST_RECUL("II.6"),
      "Accès, réseaux et terrassements": ST_ACCES("II.6"),
      "Végétation": `${DEBOISEMENT("II.6").replace(/ \(art\. .*\)$/, "")} ; ${ST_COUPES("II.6").charAt(0).toLowerCase()}${ST_COUPES("II.6").slice(1)}`,
      "Stockages": STOCKAGE_ABRI("II.6"),
    },
    obligations: [
      "Aucun épandage d'eau lié à un bâtiment nouveau, aucun rejet hors réseaux collectifs ni assainissement autonome rejetant au milieu naturel, aucun dépôt en surcharge ni action déstabilisant le sol ne sera réalisé (art. II.5)",
      ST_OBL_ETUDE("Tout projet nouveau ou toute extension de plus de 15 m² de surface de plancher", "II.6"),
      "Le projet précisera le risque d'atteinte par les éboulements et les parades retenues, et sera adapté à la stabilité précaire du terrain (art. II.6)",
      ST_OBL_REJETS("II.6"),
      ST_OBL_DIAGNOSTIC("II.6"),
      ST_OBL_CANALISATIONS("II.6"),
      ST_OBL_RECUL("II.6"),
      OBL_DEBOISEMENT("II.6"),
      OBL_STOCKAGE("II.6"),
    ],
  },
  B2: {
    libelle: "zone bleue RG*",
    dispositions: {
      "Nouveaux projets interdits": `${ST_EAUX_INTERDITES.charAt(0).toUpperCase()}${ST_EAUX_INTERDITES.slice(1)} ; ${SURCHARGE} (art. II.7)`,
      "Projets admis": `${ST_ADMIS_BLEU()} ; camping et caravaning sous réserve de prescriptions d'information, d'alerte et d'évacuation (art. II.8)`,
      "Étude géotechnique": `Projets nouveaux et extensions de plus de 15 m² de surface de plancher : étude géologique et géotechnique préalable (aléas G* et R au droit du projet, positionnement, fondations, terrassements, surcharges et tassements différentiels, voies et réseaux, chantier) ; ${ST_ETUDE_SAUF} un glissement ou du ravinement ; ${ST_ETUDE_EXUTOIRE} (art. II.8)`,
      "Stabilité et parades": STABILITE("II.8"),
      "Rejets d'eaux": ST_REJETS("II.8"),
      "Implantation": ST_RECUL("II.8"),
      "Accès, réseaux et terrassements": ST_ACCES("II.8"),
      "Végétation": `${DEBOISEMENT("II.8").replace(/ \(art\. .*\)$/, "")} ; ${ST_COUPES("II.8").charAt(0).toLowerCase()}${ST_COUPES("II.8").slice(1)}`,
    },
    obligations: [
      "Aucun épandage d'eau lié à un bâtiment nouveau, aucun rejet hors réseaux collectifs ni assainissement autonome rejetant au milieu naturel, aucun dépôt en surcharge ni action déstabilisant le sol ne sera réalisé (art. II.7)",
      ST_OBL_ETUDE("Tout projet nouveau ou toute extension de plus de 15 m² de surface de plancher", "II.8"),
      OBL_STABILITE("II.8"),
      ST_OBL_REJETS("II.8"),
      ST_OBL_DIAGNOSTIC("II.8"),
      ST_OBL_CANALISATIONS("II.8"),
      ST_OBL_RECUL("II.8"),
      OBL_DEBOISEMENT("II.8"),
    ],
  },
  B3: {
    libelle: "zones bleues Eb et Eb*",
    dispositions: {
      "Nouveaux projets interdits": `${LOISIRS.charAt(0).toUpperCase()}${LOISIRS.slice(1)}, création et extension de terrains de camping et de caravaning (art. II.9)`,
      "Projets admis": `${ST_ADMIS_BLEU()} (art. II.10)`,
      "Étude géotechnique": `Étude géotechnique préalable précisant l'aléa de chutes de blocs au droit du projet, les parades et les adaptations de la construction (renforcement structurel) ; ${ST_ETUDE_SAUF} une chute de blocs ou de pierres (art. II.10)`,
      "Stabilité et parades": "Projet précisant le risque d'atteinte par les éboulements et les parades retenues pour s'en prémunir (art. II.10)",
      "Implantation": ST_RECUL("II.10"),
      "Végétation": ST_COUPES("II.10"),
      "Stockages": STOCKAGE_ABRI("II.10"),
    },
    obligations: [
      "Aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ou d'attraction ne sera créé, ni aucun terrain de camping ou de caravaning créé ou étendu (art. II.9)",
      "Le projet sera précédé d'une étude géotechnique précisant l'aléa de chutes de blocs et les parades ; l'architecte ou un expert agréé en attestera la réalisation et la prise en compte au permis de construire (art. II.10 ; art. I.4)",
      "Le projet précisera le risque d'atteinte par les éboulements et les parades retenues pour s'en prémunir (art. II.10)",
      ST_OBL_RECUL("II.10"),
      OBL_STOCKAGE("II.10"),
    ],
  },
  B4: {
    libelle: "zones bleues G et RG",
    dispositions: {
      "Nouveaux projets interdits": `${SURCHARGE.charAt(0).toUpperCase()}${SURCHARGE.slice(1)} (art. II.11)`,
      "Projets admis": `${ST_ADMIS_BLEU(true)} ; camping et caravaning sous réserve de prescriptions d'information, d'alerte et d'évacuation (art. II.12)`,
      "Étude géotechnique": `Projets nouveaux et extensions de plus de 15 m² de surface de plancher : étude géologique et géotechnique préalable (aléas G et/ou R au droit du projet, positionnement, fondations, terrassements et surcharges, voies et réseaux, chantier) ; ${ST_ETUDE_SAUF} un glissement, une reptation ou du ravinement léger ; ${ST_ETUDE_EXUTOIRE} (art. II.12)`,
      "Stabilité et parades": STABILITE("II.12"),
      "Rejets d'eaux": ST_REJETS("II.12"),
      "Implantation": ST_RECUL("II.12"),
      "Accès, réseaux et terrassements": ST_ACCES("II.12"),
      "Végétation": `${DEBOISEMENT("II.12").replace(/ \(art\. .*\)$/, "")} ; travaux et coupes de bois conformes aux documents des articles L4 et L8 du code forestier (art. II.12)`,
    },
    obligations: [
      "Aucun dépôt en surcharge ni aucune action déstabilisant le sol ne sera réalisé (art. II.11)",
      ST_OBL_ETUDE("Tout projet nouveau ou toute extension de plus de 15 m² de surface de plancher", "II.12"),
      OBL_STABILITE("II.12"),
      ST_OBL_REJETS("II.12"),
      ST_OBL_DIAGNOSTIC("II.12"),
      ST_OBL_CANALISATIONS("II.12"),
      ST_OBL_RECUL("II.12"),
      OBL_DEBOISEMENT("II.12"),
    ],
  },
  B5: {
    libelle: "zones bleues EbR, Eb*R et EbRG",
    dispositions: {
      "Nouveaux projets interdits": `${LOISIRS.charAt(0).toUpperCase()}${LOISIRS.slice(1)}, création et extension de terrains de camping et de caravaning ; ${SURCHARGE} (art. II.13)`,
      "Projets admis": `${ST_ADMIS_BLEU()} ; camping et caravaning sous réserve de prescriptions d'information, d'alerte et d'évacuation (art. II.14)`,
      "Étude géotechnique": `Étude géotechnique préalable précisant l'aléa de chutes de blocs et de ravinement ou de glissement (EbR et/ou G), les parades et les adaptations de la construction ; pour les projets nouveaux et les extensions de plus de 15 m² de surface de plancher, étude géologique et géotechnique préalable (positionnement, fondations, terrassements et surcharges, voies et réseaux, chantier) ; ${ST_ETUDE_SAUF} les phénomènes en cause ; ${ST_ETUDE_EXUTOIRE} (art. II.14)`,
      "Stabilité et parades": "Projet précisant le risque d'atteinte par les éboulements et les parades retenues pour s'en prémunir ; projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.14)",
      "Rejets d'eaux": ST_REJETS("II.14"),
      "Implantation": ST_RECUL("II.14"),
      "Accès, réseaux et terrassements": ST_ACCES("II.14"),
      "Végétation": `${DEBOISEMENT("II.14").replace(/ \(art\. .*\)$/, "")} ; ${ST_COUPES("II.14").charAt(0).toLowerCase()}${ST_COUPES("II.14").slice(1)}`,
      "Stockages": STOCKAGE_ABRI("II.14"),
    },
    obligations: [
      "Aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ou d'attraction ne sera créé, ni aucun terrain de camping ou de caravaning créé ou étendu ; aucun dépôt en surcharge ni action déstabilisant le sol ne sera réalisé (art. II.13)",
      ST_OBL_ETUDE("Le projet", "II.14"),
      "Le projet précisera le risque d'atteinte par les éboulements et les parades retenues, et sera adapté à la stabilité précaire du terrain (art. II.14)",
      ST_OBL_REJETS("II.14"),
      ST_OBL_DIAGNOSTIC("II.14"),
      ST_OBL_CANALISATIONS("II.14"),
      ST_OBL_RECUL("II.14"),
      OBL_DEBOISEMENT("II.14"),
      OBL_STOCKAGE("II.14"),
    ],
  },
};
const ST_SENS = {
  "EbG*": "danger limité : éboulements et glissement de terrain d'aléa moyen ou fort (zone bleu foncé) ; constructible sous prescriptions",
  "EbRG*": "danger limité : éboulements, ravinement et glissement de terrain d'aléa moyen ou fort (zone bleu foncé) ; constructible sous prescriptions",
  "RG*": "danger limité : ravinement et glissement de terrain d'aléa moyen ou fort (zone bleu foncé) ; constructible sous prescriptions",
  Eb: "danger limité : éboulements de blocs ou de pierres, aléa faible (zone bleu clair) ; constructible sous prescriptions",
  "Eb*": "danger limité : éboulements de blocs ou de pierres, aléa moyen ou fort ; constructible sous prescriptions",
  G: "danger limité : glissement de terrain, aléa faible (zone bleu clair) ; constructible sous prescriptions",
  RG: "danger limité : ravinement et glissement de terrain, aléa faible (zone bleu clair) ; constructible sous prescriptions",
  EbR: "danger limité : éboulements et ravinement, aléa faible (zone bleu clair) ; constructible sous prescriptions",
  "Eb*R": "danger limité : éboulements d'aléa moyen ou fort et ravinement ; constructible sous prescriptions",
  EbRG: "danger limité : éboulements, ravinement et glissement de terrain, aléa faible (zone bleu clair) ; constructible sous prescriptions",
};
const ST_CODES = { B1: ["EbG*", "EbRG*"], B2: ["RG*"], B3: ["Eb", "Eb*"], B4: ["G", "RG"], B5: ["EbR", "Eb*R", "EbRG"] };
const stBleue = (g) => ({ famille: g, dispositions: {}, obligations: [...ST_GROUPES[g].obligations, ST_OBL_SEISME] });

const MVT_SAINT_SAUVEUR = {
  id: "ST_MT_2008",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Saint-Sauveur-sur-Tinée",
  nomCourt: "PPR mouvements de terrain de Saint-Sauveur-sur-Tinée",
  approbation: "approuvé le 18 décembre 2013",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27791/227812/file/Reglement.pdf",
  sujets: SUJETS_SEISME,
  familles: {
    R: { libelle: "zones rouges R et R*", dispositions: { "Séisme": ST_PARASISMIQUE } },
    ...Object.fromEntries(Object.entries(ST_GROUPES).map(([g, v]) => [g, { libelle: v.libelle, dispositions: { ...v.dispositions, "Séisme": ST_PARASISMIQUE } }])),
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : chutes de blocs et/ou de pierres seules, aléa de grande ampleur ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${ST_INTERDIT_ROUGE} (art. II.1)`,
        "Projets admis": `${ST_RESERVE_ROUGE} ; projets nouveaux : travaux et ouvrages réduisant les risques ; ${ST_INFRA}, sauf aires de stationnement ; ${ST_EQUIP} ; ${ST_REMBLAI} ; ${ST_AGRI} ; ${ST_BUSAGE} ; biens existants : ${ST_EXISTANTS} (art. II.2)`,
        "Étude géotechnique": "Étude géotechnique préalable à tout projet, nouveau ou sur un bien existant : aléa de blocs au droit du projet, parades, adaptations de la construction (position sur l'unité foncière, renforcement structurel) (art. II.2)",
        "Implantation": ST_RECUL("II.2"),
        "Végétation": ST_COUPES("II.2"),
      },
      obligations: [
        "Aucun ouvrage ni construction hors des exceptions de la zone R ne sera réalisé, ni bâtiment de classe 1 ou 2 créé ou étendu, ni déblai, remblai, dépôt non déplaçable ou stockage de produits polluants ou dangereux (art. II.1)",
        "Tout projet, nouveau ou sur un bien existant, sera précédé d'une étude géotechnique précisant l'aléa de blocs et les parades ; l'architecte ou un expert agréé en attestera la réalisation et la prise en compte au permis de construire (art. II.2 ; art. I.4)",
        ST_OBL_RECUL("II.2"),
        "Les extensions resteront limitées à 15 m² de surface de plancher (art. II.2)",
        ST_OBL_SEISME,
      ],
    },
    "R*": {
      famille: "R",
      sens: "danger fort : glissement de terrain ou ravinement, et/ou chutes de blocs, aléa de grande ampleur ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${ST_INTERDIT_ROUGE} ; évacuation des eaux usées, pluviales, de drainage ou de vidange de piscines ou de bassins par infiltration dans le sol ; canaux d'irrigation, sauf étanchéité absolue et lien direct avec une exploitation agricole (art. II.3)`,
        "Projets admis": `${ST_RESERVE_ROUGE} ; projets nouveaux : travaux et ouvrages réduisant les risques ; terrains de sport ou de loisir sans hébergement, hors aléa de chutes de blocs ; ${ST_INFRA}, sauf aires de stationnement en aléa de chutes de blocs ; ${ST_EQUIP} ; ${ST_REMBLAI} ; ${ST_AGRI} ; ${ST_BUSAGE} ; biens existants : ${ST_EXISTANTS} (art. II.4)`,
        "Étude géotechnique": `Étude géologique et géotechnique préalable à tout projet : aléa de chutes de blocs et autres aléas au droit du projet, parades et renforcement structurel, positionnement, fondations, terrassements et surcharges, voies, accès et réseaux, chantier ; ${ST_ETUDE_EXUTOIRE} (art. II.4)`,
        "Rejets d'eaux": ST_REJETS("II.4"),
        "Implantation": ST_RECUL("II.4"),
        "Végétation": "Travaux et coupes de bois conformes aux documents des articles L4 et L8 du code forestier (gestion durable des zones boisées) (art. II.4)",
      },
      obligations: [
        "Aucun ouvrage ni construction hors des exceptions de la zone R* ne sera réalisé, ni bâtiment de classe 1 ou 2 créé ou étendu ; aucune eau ne sera évacuée par infiltration dans le sol (art. II.3)",
        ST_OBL_ETUDE("Tout projet, nouveau ou sur un bien existant,", "II.4"),
        ST_OBL_REJETS("II.4"),
        ST_OBL_DIAGNOSTIC("II.4"),
        ST_OBL_RECUL("II.4"),
        "Les extensions resteront limitées à 15 m² de surface de plancher (art. II.4)",
        ST_OBL_SEISME,
      ],
    },
    ...Object.fromEntries(Object.entries(ST_CODES).flatMap(([g, codes]) => codes.map((c) => [c, { ...stBleue(g), sens: ST_SENS[c] }]))),
    "Eb*RG": ABSENTE(),
    NR: BLANCHE(),
  },
};

/** Fiches des documents mouvements de terrain, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [MVT_SAINT_DALMAS, MVT_SAINT_ETIENNE, MVT_SAINT_JEANNET, MVT_SAINT_MARTIN, MVT_SAINT_SAUVEUR];
