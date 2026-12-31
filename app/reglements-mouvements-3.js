// Fiches des PPR mouvements de terrain de Gilette, d'Isola, de Lantosque, du Broc et de Levens, rédigées à partir
// des règlements en vigueur ; modèle et usage : app/reglements.js et app/reglements-mouvements.js. Résumés du
// titre II (projets nouveaux et biens existants) et des obligations du titre III à la charge des propriétaires ou
// exploitants ; les mesures à la charge des collectivités restent au règlement.
//
// Les zones bleues de ces règlements cumulent les prescriptions de chaque phénomène (« les prescriptions à mettre
// en oeuvre sont celles définies pour chacun des phénomènes et sont cumulatives ») : la famille porte les
// dispositions communes aux zones bleues, chaque zone les prescriptions des phénomènes de son code, nommés en tête
// quand il y en a plusieurs. Dans les codes composés, R est le ravinement ; seul, R est la zone rouge, et la
// variante « R (zone bleue) » le ravinement seul en zone bleue (Isola, Levens).

// Sujets des tableaux des PPR mouvements de terrain.
const SUJETS_MVT = ["Nouveaux projets interdits", "Projets admis", "Étude géotechnique", "Stabilité et parades",
  "Rejets d'eaux", "Implantation", "Accès, réseaux et terrassements", "Végétation", "Stockages"];
const SUJETS_MVT_SEISME = [...SUJETS_MVT, "Séisme"];

/** « A », « A et B », « A, B et C ». */
const enumeration = (liste) => (liste.length > 1 ? `${liste.slice(0, -1).join(", ")} et ${liste.at(-1)}` : liste[0] ?? "");
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const minuscule = (t) => t.charAt(0).toLowerCase() + t.slice(1);

const BLANCHE = { famille: null, sens: "zone non exposée aux mouvements de terrain (zone blanche du PPR)", dispositions: {}, obligations: [] };
const ABSENTE = { famille: null, sens: "code du service PPR absent du règlement ; zone à vérifier sur le plan de zonage", dispositions: {}, obligations: [] };

/**
 * Zone bleue d'un code composé de lettres de phénomènes. `phenomenes` : [[lettre, nom, groupe]] ; `groupes` :
 * { groupe: { nom, dispositions: { sujet: texte }, obligations: [texte] } }, dans l'ordre du règlement. Les
 * dispositions des groupes du code sont jointes par sujet (nom du groupe en tête s'il y en a plusieurs), les
 * obligations mises bout à bout, suivies des obligations communes. Code non reconnu : zone absente du règlement.
 */
function zoneBleue(code, { phenomenes, groupes, communes = [] }) {
  const lettres = [...phenomenes].sort((a, b) => b[0].length - a[0].length);
  const lus = [];
  for (let reste = code; reste;) {
    const p = lettres.find(([l]) => reste.startsWith(l));
    if (!p) return ABSENTE;
    lus.push(p);
    reste = reste.slice(p[0].length);
  }
  const cles = new Set(lus.map((p) => p[2]));
  const blocs = Object.entries(groupes).filter(([k]) => cles.has(k)).map(([, g]) => g);
  const plusieurs = blocs.length > 1;
  const dispositions = {};
  for (const b of blocs) {
    for (const [sujet, texte] of Object.entries(b.dispositions)) {
      const t = plusieurs ? `${b.nom} : ${minuscule(texte)}` : texte;
      dispositions[sujet] = dispositions[sujet] ? `${dispositions[sujet]} ; ${t}` : cap(t);
    }
  }
  const noms = [...new Set(lus.map((p) => p[1]))];
  return {
    famille: "B",
    sens: `danger limité : ${enumeration(noms)} ; constructible sous prescriptions`,
    dispositions,
    obligations: [...new Set([...blocs.flatMap((b) => b.obligations), ...communes])],
  };
}
const zonesBleues = (codes, def) => Object.fromEntries(codes.map((c) => [c, zoneBleue(c, def)]));

// Textes communs aux règlements de ce modèle départemental (DDE 06 et RTM, 2001-2006).
const INTERDITS_ROUGE = "tous ouvrages, constructions, occupations et utilisations du sol, travaux, aménagements ou installations hors exceptions, y compris les déblais et remblais de tout volume, les dépôts de matériaux ou matériels non ou difficilement déplaçables et le stockage de produits polluants, dangereux ou vulnérables";
const RESERVE_ROUGE = "Sans aggraver les risques, en créer de nouveaux ni augmenter significativement le nombre de personnes exposées";
const SANS_OCCUPATION = "sans occupation humaine permanente ni aggravation des risques, annexes des habitations (garages, bassins, piscines), constructions et installations directement liées à l'exploitation agricole, forestière ou piscicole, carrières et leurs installations";
const COUPES_L8 = "Travaux et coupes de bois conformes aux documents de gestion durable des zones boisées cités à l'article L8 du code forestier, sans aggraver les risques";
const LOISIRS = "habitations légères de loisirs, parcs résidentiels de loisirs, parcs d'attraction";
const SURCHARGE = "dépôts et stockages de matériaux ou matériels apportant une surcharge dangereuse, toute action pouvant déstabiliser le sol (déboisement, excavation, remblais)";
const EPANDAGE = "épandage d'eau à la surface du sol ou en profondeur, sauf irrigation contrôlée des cultures";
const STABILITE = "projet adapté à la nature du terrain pour respecter sa stabilité précaire";
const ATTEINTE = "projet prenant en compte le risque d'atteinte par les éboulements et adapté en conséquence";
const ABRI = "produits dangereux ou polluants stockés à l'abri des impacts, et seulement ceux nécessaires à l'utilisation et à l'exploitation des bâtiments autorisés (combustibles de chauffage)";
const EAUX = "eaux usées, pluviales, de drainage et de vidange de piscine";
const ABSORPTION = "capable d'absorber le volume rejeté (fossé ou vallon non érodable, terrain permettant une bonne infiltration), sans dégradation du milieu";
const ETUDE_EXUTOIRE = "sans réseau collectif, étude hydrogéologique et géotechnique préalable définissant l'exutoire, pour que les rejets n'aggravent pas l'aléa sur les parcelles exposées";
const RECUL_NON_CHIFFRE = "marge de recul, sans distance chiffrée, par rapport à la crête des berges des talwegs et au sommet des talus amont des routes, couloirs naturels des ravines et vallons préservés";
const ACCES = "accès, aménagements, réseaux (eau, gaz, câbles) et terrassements conçus pour minimiser leur sensibilité aux mouvements de terrain sans les aggraver, sur la parcelle, chez les voisins et à l'aval";
const DEBOISEMENT = "déboisement limité à l'emprise des travaux, surfaces dénudées végétalisées";
const CAMPING = "camping et caravaning admis sous prescriptions d'information, d'alerte et d'évacuation";
const ETUDES_BLEUES = "Études techniques particulières définissant le type de protection le mieux adapté au phénomène et son dimensionnement";
const ADMIS_BLEU = "Tous travaux, ouvrages, aménagements ou constructions hors interdictions du phénomène, sans aggraver les risques, en créer de nouveaux ni augmenter significativement le nombre de personnes exposées ; prescriptions de chaque phénomène cumulées quand le terrain en compte plusieurs";
// Même règle sans réserve générale, quand l'article des projets admis en zone bleue n'en pose pas.
const ADMIS_BLEU_SANS_RESERVE = "Tous travaux, ouvrages, aménagements ou constructions hors interdictions du phénomène ; prescriptions de chaque phénomène cumulées quand le terrain en compte plusieurs";
const SEISME_PS92 = (art) => `Bâtiments, équipements et installations nouveaux conformes aux règles parasismiques PS 92 (norme NF P 06-013/A1) ; maisons individuelles (un étage au plus et un comble ou une terrasse) : règles PS-MI 89 révisées 92 admises à la place (norme NF P 06-014/A1) (art. ${art})`;
const OBLIGATION_SEISME = (art) => `Les bâtiments, équipements et installations nouveaux respecteront les règles parasismiques PS 92, ou les règles PS-MI 89 révisées 92 pour une maison individuelle (art. ${art})`;

const OBL_ROUGE = (art) => `Aucun ouvrage, construction, travail ou aménagement ne sera réalisé hors des exceptions de la zone rouge (art. ${art})`;
const OBL_EXTENSION = (m2, art) => `Les extensions de bâtiments existants seront limitées à ${m2} m² de surface hors œuvre nette (art. ${art})`;
const OBL_LOISIRS = (art) => `Aucun camping ou caravaning, aucune habitation légère de loisirs ni aucun parc résidentiel de loisirs ou parc d'attraction ne sera créé (art. ${art})`;
const OBL_ATTEINTE = (art) => `Le projet prendra en compte le risque d'atteinte par les éboulements et sera adapté en conséquence (art. ${art})`;
const OBL_ABRI = (art) => `Les produits dangereux ou polluants seront stockés à l'abri des impacts, pour les seuls besoins des bâtiments autorisés (art. ${art})`;
const OBL_STABILITE = (art) => `Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (art. ${art})`;
const OBL_SURCHARGE = (art) => `Aucun dépôt apportant une surcharge dangereuse ni aucune action pouvant déstabiliser le sol ne sera réalisé (art. ${art})`;
const OBL_DEBOISEMENT = (art) => `Le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (art. ${art})`;
const OBL_ACCES = (art) => `Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, sur la parcelle comme chez les voisins et à l'aval (art. ${art})`;

// ---------------------------------------------------------------------------------------------------------------
// Gilette, règlement du PPR prescrit le 30 août 2002 (date d'approbation non donnée par le texte), lu sur un texte
// obtenu par OCR : titre II, chap. 1 (zone rouge R, art. II.1.1 et II.1.2), chap. 2 (zone rouge R*, art. II.2.1 et
// II.2.2), chap. 3 (zone bleue : II.3.1.x interdictions, II.3.2.x prescriptions ; Eb, G d'aléa fort supérieur à 2,
// G* d'aléa faible inférieur ou égal à 2, ravinement R, affaissement et effondrement E), chap. 4 (risque sismique,
// art. II.4) ; titre III, art. III.1 et III.3. Interdictions de la zone G* : numéro d'article mal lu, cité II.3.1.

const GI_COMMUNES = [
  OBLIGATION_SEISME("II.4"),
  "Le maître d'ouvrage assurera l'entretien régulier des ouvrages de protection individuelle et collective contre les mouvements de terrain, y compris le boisement s'il joue un rôle de protection (art. III.1)",
  "L'utilisation d'un établissement recevant du public existant sera subordonnée à un plan de secours et à des conditions de mise en sécurité des occupants, des usagers et des abords immédiats, définies dans un délai de 1 an (art. III.1 et III.3)",
];
const GI_ADMIS_ROUGE = "entretien et gestion courants des bâtiments existants (aménagements internes, façades, toitures) ; extensions limitées à 15 m² de surface hors œuvre nette ; changements de destination, sauf vers un établissement recevant du public de type J, R, S ou U, quelle que soit sa catégorie ; réparation de bâtiments sinistrés ; aménagements d'accès ; terrains à vocation sportive ou de loisir sans hébergement ; travaux et ouvrages réduisant les risques ; sans occupation humaine permanente ni aggravation des risques : infrastructures de services publics et aires de stationnement ou leurs équipements, à vulnérabilité restreinte, avec des dispositions du maître d'ouvrage adaptées au phénomène, annexes des bâtiments d'habitation (garages, bassins, piscines), constructions et installations agricoles, forestières ou piscicoles sans hébergement, carrières et leurs installations";
const GI_COUPES = (art) => `Travaux et coupes de bois de gestion durable des zones boisées, conformes aux documents de gestion des forêts prévus à l'article L4 du code forestier, sans aggraver les risques (art. ${art})`;
const GI_OBL_ERP = (art) => `Un changement de destination ne créera pas d'établissement recevant du public de type J, R, S ou U (art. ${art})`;
const GI_EXUTOIRE = `dans les réseaux collectifs existants ou, à défaut, dans un exutoire hors zone rouge et hors zone bleue indicée G, ${ABSORPTION}`;
const GI_REJETS = (art) => `${cap(EAUX)} et de bassin évacuées ${GI_EXUTOIRE} (art. ${art})`;
const GI_OBL_REJETS = (art, etude) => `Les rejets d'eaux seront évacués dans les réseaux collectifs existants ou, à défaut, dans un exutoire hors zone rouge et hors zone bleue indicée G${etude ? ", défini par une étude hydrogéologique et géotechnique préalable" : ""} (art. ${art})`;
const GI_OBL_RECUL = (art) => `Les constructions respecteront une marge de recul par rapport à la crête des berges des talwegs et au sommet des talus amont des routes, et les couloirs naturels des ravines et vallons seront préservés (art. ${art})`;
// Prescriptions communes aux glissements (G, G*) et au ravinement (R), article de chaque groupe.
const giVersant = (art) => ({
  "Stabilité et parades": `${cap(STABILITE)} (art. ${art})`,
  "Implantation": `${cap(RECUL_NON_CHIFFRE)} (art. ${art})`,
  "Accès, réseaux et terrassements": `${cap(ACCES)} (art. ${art})`,
  "Végétation": `${cap(DEBOISEMENT)} (art. ${art})`,
  "Stockages": `${cap(CAMPING)} (art. ${art})`,
});
const giObligationsVersant = (interdit, art, rejets) => [OBL_SURCHARGE(interdit), OBL_STABILITE(art), rejets, OBL_DEBOISEMENT(art), GI_OBL_RECUL(art), OBL_ACCES(art)];
const GI_GROUPES = {
  Eb: {
    nom: "éboulement",
    dispositions: {
      "Nouveaux projets interdits": `${cap(LOISIRS)}, création et extension de terrains de camping et de caravaning (art. II.3.1.1)`,
      "Stabilité et parades": `${cap(ATTEINTE)} (art. II.3.2.1)`,
      "Stockages": `${cap(ABRI)} (art. II.3.2.1)`,
    },
    obligations: [
      "Aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ni aucun parc d'attraction ne sera créé, ni aucun terrain de camping ou de caravaning créé ou étendu (art. II.3.1.1)",
      OBL_ATTEINTE("II.3.2.1"), OBL_ABRI("II.3.2.1"),
    ],
  },
  G: {
    nom: "glissement G",
    dispositions: {
      "Nouveaux projets interdits": `${cap(EPANDAGE)}, ${SURCHARGE} (art. II.3.1.2)`,
      "Rejets d'eaux": GI_REJETS("II.3.2.2"),
      ...giVersant("II.3.2.2"),
    },
    obligations: giObligationsVersant("II.3.1.2", "II.3.2.2", GI_OBL_REJETS("II.3.2.2", false)),
  },
  "G*": {
    nom: "glissement G*",
    dispositions: {
      "Nouveaux projets interdits": `${cap(EPANDAGE)} et cas de l'article II.3.2.3, 2e alinéa, ${SURCHARGE} (art. II.3.1)`,
      "Étude géotechnique": `${cap(ETUDE_EXUTOIRE)} (art. II.3.2.3)`,
      "Rejets d'eaux": `${cap(EAUX)} évacuées dans les réseaux collectifs existants ou, à défaut, dans un exutoire capable d'absorber le volume rejeté (terrain permettant une bonne infiltration, fossé capable d'accepter un débit supplémentaire), sans dégradation du milieu (art. II.3.2.3)`,
      ...giVersant("II.3.2.3"),
    },
    obligations: giObligationsVersant("II.3.1", "II.3.2.3",
      "Les rejets d'eaux seront évacués dans les réseaux collectifs existants ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géotechnique préalable (art. II.3.2.3)"),
  },
  R: {
    nom: "ravinement",
    dispositions: {
      "Nouveaux projets interdits": `${cap(EPANDAGE)} et cas de l'article II.3.2.4, ${SURCHARGE} (art. II.3.1.3)`,
      "Étude géotechnique": `${cap(ETUDE_EXUTOIRE)} (art. II.3.2.4)`,
      "Rejets d'eaux": GI_REJETS("II.3.2.4"),
      ...giVersant("II.3.2.4"),
    },
    obligations: giObligationsVersant("II.3.1.3", "II.3.2.4", GI_OBL_REJETS("II.3.2.4", true)),
  },
  E: {
    nom: "affaissement et effondrement",
    dispositions: {
      "Nouveaux projets interdits": `${cap(EPANDAGE)} et cas de l'article II.3.2.5, pompage dans les nappes (art. II.3.1.4)`,
      "Étude géotechnique": `${cap(ETUDE_EXUTOIRE)} (art. II.3.2.5)`,
      "Stabilité et parades": "Projet capable de résister aux tassements différentiels, prenant en compte la présence éventuelle de cavités et adapté en conséquence (art. II.3.2.5)",
      "Rejets d'eaux": GI_REJETS("II.3.2.5"),
    },
    obligations: [
      "Aucun épandage d'eau, hors irrigation contrôlée des cultures et rejets admis, ni aucun pompage dans les nappes ne sera réalisé (art. II.3.1.4)",
      "Le projet pourra résister aux tassements différentiels, prendra en compte la présence éventuelle de cavités et sera adapté en conséquence (art. II.3.2.5)",
      GI_OBL_REJETS("II.3.2.5", true),
    ],
  },
};
const GI_PHENOMENES = [["Eb", "éboulement (chutes de blocs et/ou de pierres)", "Eb"],
  ["G*", "glissement de terrain d'aléa faible (inférieur ou égal à 2)", "G*"], ["G", "glissement de terrain d'aléa fort (supérieur à 2)", "G"],
  ["R", "ravinement", "R"], ["E", "affaissement ou effondrement de cavités souterraines", "E"]];
const GI_BLEUES = ["EG*R", "EGR", "Eb", "EbE", "EbG", "EbG*", "EbG*E", "EbG*R", "EbG*RE", "EbGR", "EbGRE", "EbR", "G", "G*",
  "G*E", "G*R", "G*RE", "GE", "GR"];

const GILETTE = {
  id: "GI_MT_2002",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Gilette",
  nomCourt: "PPR mouvements de terrain de Gilette",
  approbation: "date d'approbation à vérifier",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26305/219118/file/Reglement.pdf",
  reserve: "Résumé établi sur un texte du règlement obtenu par reconnaissance de caractères ; le règlement fait seul foi",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    R: { libelle: "zones rouges R et R*", dispositions: { "Séisme": SEISME_PS92("II.4") } },
    B: {
      libelle: "zones bleues Eb, G, G*, R et E",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements ou constructions hors interdictions du phénomène ; travaux et coupes de bois de gestion durable conformes aux documents cités à l'article L8 du code forestier, sans aggraver les risques ; prescriptions de chaque phénomène cumulées quand le terrain en compte plusieurs (titre II, chap. 3, et art. II.3.2)",
        "Étude géotechnique": `${ETUDES_BLEUES} (titre II, chap. 3)`,
        "Séisme": SEISME_PS92("II.4"),
      },
    },
  },
  zones: {
    "R": {
      famille: "R",
      sens: "danger fort : chutes de blocs et/ou de pierres seules ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${cap(INTERDITS_ROUGE)} (art. II.1.1)`,
        "Projets admis": `${RESERVE_ROUGE}, en préservant les couloirs naturels des ravines et vallons : ${GI_ADMIS_ROUGE} (art. II.1.2)`,
        "Végétation": GI_COUPES("II.1.2"),
      },
      obligations: [OBL_ROUGE("II.1.1"), OBL_EXTENSION(15, "II.1.2"), GI_OBL_ERP("II.1.2"), ...GI_COMMUNES],
    },
    "R*": {
      famille: "R",
      sens: "danger fort : au moins un aléa autre que les chutes de blocs (glissement de terrain, effondrement de cavités souterraines ou ravinement) ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `Évacuation des ${EAUX} ou de bassin par infiltration dans le sol, sauf irrigation contrôlée des cultures ; ${INTERDITS_ROUGE} (art. II.2.1)`,
        "Projets admis": `${RESERVE_ROUGE}, en préservant les couloirs naturels des ravines et vallons, et si les rejets d'eaux sont maîtrisés : ${GI_ADMIS_ROUGE} (art. II.2.2)`,
        "Étude géotechnique": `${cap(ETUDE_EXUTOIRE)} ; dispositif d'assainissement existant : diagnostic du système d'évacuation et d'épandage (art. II.2.2)`,
        "Rejets d'eaux": `Condition des projets admis : ${EAUX} ou de bassin évacuées dans les réseaux collectifs existants ou, à défaut, dans un exutoire ${ABSORPTION} (art. II.2.2)`,
        "Végétation": GI_COUPES("II.2.2"),
      },
      obligations: [
        "Aucun ouvrage, construction ou aménagement ne sera réalisé hors des exceptions de la zone rouge, et aucune eau ne sera évacuée par infiltration dans le sol (art. II.2.1)",
        "Les rejets d'eaux seront évacués dans les réseaux collectifs existants ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géotechnique préalable (art. II.2.2)",
        "Un dispositif d'assainissement existant fera l'objet d'un diagnostic de son système d'évacuation et d'épandage (art. II.2.2)",
        OBL_EXTENSION(15, "II.2.2"),
        GI_OBL_ERP("II.2.2"),
        ...GI_COMMUNES,
      ],
    },
    ...zonesBleues(GI_BLEUES, { phenomenes: GI_PHENOMENES, groupes: GI_GROUPES, communes: GI_COMMUNES }),
    "NE": BLANCHE,
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Isola, règlement approuvé le 12 janvier 2006 : titre II, chap. 1 (zone rouge R, art. II.1.1 et II.1.2), chap. 2
// (zone rouge R*, art. II.2.1 et II.2.2), chap. 3 (zone bleue : II.3.x.1 chutes de blocs Eb, II.3.x.2 glissement
// et ravinement G et R), chap. 4 (risque sismique, art. II.4) ; titre III, art. III.1 et III.3.

const IS_COMMUNES = [
  OBLIGATION_SEISME("II.4"),
  "L'utilisation d'un établissement recevant du public existant sera subordonnée à la définition, dans un délai de 1 an, de conditions de mise en sécurité des occupants, des usagers et des abords immédiats (art. III.3)",
  "Le maître d'ouvrage assurera le suivi périodique et l'entretien régulier des ouvrages de protection contre les mouvements de terrain, y compris le boisement s'il joue un rôle de protection (art. III.1)",
];
const IS_ADMIS_COMMUN = "aménagements d'accès sans aggraver les risques ; terrains de sport ou de loisir sans hébergement et à vulnérabilité restreinte, gares de remontées mécaniques et aires d'attente hors zones rouges ; travaux et ouvrages réduisant les risques ; infrastructures de services publics hors aires de stationnement, à vulnérabilité restreinte";
const IS_GROUPES = {
  Eb: {
    nom: "chutes de blocs",
    dispositions: {
      "Nouveaux projets interdits": `${cap(LOISIRS)}, création de campings et de caravanings (art. II.3.1.1)`,
      "Stabilité et parades": `${cap(ATTEINTE)} (art. II.3.2.1)`,
      "Stockages": `${cap(ABRI)} (art. II.3.2.1)`,
    },
    obligations: [OBL_LOISIRS("II.3.1.1"), OBL_ATTEINTE("II.3.2.1"), OBL_ABRI("II.3.2.1")],
  },
  GR: {
    nom: "glissement et ravinement",
    dispositions: {
      "Nouveaux projets interdits": `${cap(EPANDAGE)} et cas de l'article II.3.2.2, ${SURCHARGE} (art. II.3.1.2)`,
      "Étude géotechnique": `${cap(ETUDE_EXUTOIRE)} (art. II.3.2.2)`,
      "Stabilité et parades": `${cap(STABILITE)} (art. II.3.2.2)`,
      "Rejets d'eaux": `${cap(EAUX)} évacuées dans les réseaux collectifs existants ou, à défaut, dans un exutoire capable d'absorber le volume rejeté (terrain permettant une bonne infiltration, fossé capable d'accepter un débit supplémentaire), sans dégradation du milieu (art. II.3.2.2)`,
      "Implantation": `${cap(RECUL_NON_CHIFFRE)} (art. II.3.2.2)`,
      "Accès, réseaux et terrassements": `${cap(ACCES)} (art. II.3.2.2)`,
      "Végétation": `${cap(DEBOISEMENT)} (art. II.3.2.2)`,
      "Stockages": `${cap(CAMPING)} (art. II.3.2.2)`,
    },
    obligations: [
      OBL_SURCHARGE("II.3.1.2"),
      OBL_STABILITE("II.3.2.2"),
      "Les rejets d'eaux seront évacués dans les réseaux collectifs existants ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géotechnique préalable (art. II.3.2.2)",
      OBL_DEBOISEMENT("II.3.2.2"),
      "Les constructions respecteront une marge de recul par rapport à la crête des berges des talwegs et au sommet des talus amont des routes, et les couloirs naturels des ravines et vallons seront préservés (art. II.3.2.2)",
      OBL_ACCES("II.3.2.2"),
    ],
  },
};
const IS_PHENOMENES = [["Eb", "chutes de blocs et/ou de pierres", "Eb"], ["G", "glissement de terrain", "GR"], ["R", "ravinement", "GR"]];
const IS_DEF = { phenomenes: IS_PHENOMENES, groupes: IS_GROUPES, communes: IS_COMMUNES };

const ISOLA = {
  id: "IS_MT_2001",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain d'Isola",
  nomCourt: "PPR mouvements de terrain d'Isola",
  approbation: "approuvé le 12 janvier 2006",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26465/220060/file/Reglement.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    R: { libelle: "zones rouges R et R*", dispositions: { "Séisme": SEISME_PS92("II.4") } },
    B: {
      libelle: "zones bleues Eb, G et R",
      dispositions: {
        "Projets admis": `${ADMIS_BLEU} (titre II, chap. 3, et art. II.3.2)`,
        "Étude géotechnique": `${ETUDES_BLEUES} (titre II, chap. 3)`,
        "Séisme": SEISME_PS92("II.4"),
      },
    },
  },
  zones: {
    "R": {
      famille: "R",
      sens: "danger fort : chutes de blocs et/ou de pierres seules ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${cap(INTERDITS_ROUGE)} (art. II.1.1)`,
        "Projets admis": `${RESERVE_ROUGE} : entretien et gestion courants des bâtiments existants (aménagements internes, façades, toitures) ; extensions limitées à 15 m² de surface hors œuvre nette ; changements de destination ; réparations de bâtiments sinistrés ; reconstruction d'un bâtiment d'activité sinistré par un aléa non naturel, pour une activité identique (locaux d'activité seuls dans un bâtiment mixte) ; ${SANS_OCCUPATION} ; ${IS_ADMIS_COMMUN} ; équipements et ouvrages techniques des services publics répondant à une nécessité technique, économique ou environnementale, à vulnérabilité restreinte et adaptés au phénomène (art. II.1.2)`,
        "Végétation": `${COUPES_L8} (art. II.1.2)`,
      },
      obligations: [
        OBL_ROUGE("II.1.1"),
        OBL_EXTENSION(15, "II.1.2"),
        "Les gares de départ ou d'arrivée des remontées mécaniques et leurs aires d'attente seront situées hors des zones rouges (art. II.1.2)",
        ...IS_COMMUNES,
      ],
    },
    "R*": {
      famille: "R",
      sens: "danger fort : au moins un aléa autre que les chutes de blocs (glissement de terrain, effondrement de cavités souterraines ou ravinement) ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${cap(EPANDAGE)} ; ${INTERDITS_ROUGE} (art. II.2.1)`,
        "Projets admis": `${RESERVE_ROUGE}, en préservant les couloirs naturels des ravines et des vallons, et si les rejets d'eaux sont maîtrisés : entretien et gestion courants des bâtiments existants (aménagements internes, façades, toitures) ; extensions limitées à 15 m² de surface hors œuvre nette ; changements de destination ; réparation de bâtiments sinistrés ; ${SANS_OCCUPATION} ; ${IS_ADMIS_COMMUN} (art. II.2.2)`,
        "Rejets d'eaux": `Condition des projets admis : ${EAUX} ou de bassin évacuées dans les réseaux collectifs existants ou, à défaut, dans un exutoire hors zone rouge ${ABSORPTION} (art. II.2.2)`,
        "Végétation": `${COUPES_L8} (art. II.2.2)`,
      },
      obligations: [
        "Aucun ouvrage, construction ou aménagement ne sera réalisé hors des exceptions de la zone rouge, et aucune eau ne sera épandue sauf irrigation contrôlée des cultures (art. II.2.1)",
        "Les rejets d'eaux seront évacués dans les réseaux collectifs existants ou, à défaut, dans un exutoire hors zone rouge capable d'absorber le volume rejeté (art. II.2.2)",
        OBL_EXTENSION(15, "II.2.2"),
        "Les gares de départ ou d'arrivée des remontées mécaniques et leurs aires d'attente seront situées hors des zones rouges (art. II.2.2)",
        ...IS_COMMUNES,
      ],
    },
    ...zonesBleues(["Eb", "EbG", "EbGR", "EbR", "G", "GR", "RG"], IS_DEF),
    // R du service en zone bleue : ravinement seul.
    "R (zone bleue)": zoneBleue("R", IS_DEF),
    "NE": BLANCHE,
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lantosque, règlement approuvé le 19 novembre 2001 (PER prescrit le 29 juillet 1985) : titre II, chap. 1 (zone
// rouge, art. II.1 et II.2), chap. 2 (zone bleue, art. II.3 et II.4 : glissement et reptation G et S, éboulement Eb,
// effondrement E, affaissement A, ravinement R ; risque sismique, art. II.6) ; titre III, art. III.1.

const LA_SEISME = "Tous bâtiments, équipements et installations conformes aux règles parasismiques PS 92, avec le coefficient d'amplitude R de l'annexe du règlement, fonction de la localisation du projet sur la carte des effets de site (pièce n° 3) ; maisons individuelles (un étage au plus et un comble ou une terrasse) : règles PS-MI 89 révisées 92 admises à la place (art. II.6)";
const LA_COMMUNES = [
  "Les bâtiments, équipements et installations respecteront les règles parasismiques PS 92 avec le coefficient d'amplitude de la carte des effets de site, ou les règles PS-MI 89 révisées 92 pour une maison individuelle (art. II.6)",
  "L'utilisation d'un établissement recevant du public existant sera subordonnée à la définition d'un plan de secours et des conditions de mise en sécurité des occupants (art. III.1)",
];
const LA_EXUTOIRE = `dans les réseaux collectifs existants ou, à défaut, dans un exutoire situé en zone non exposée aux risques de glissement, d'affaissement, d'effondrement ou de ravinement, ${ABSORPTION}`;
const LA_REJETS = (art) => `${cap(EAUX)} évacuées ${LA_EXUTOIRE} (art. ${art})`;
const LA_OBL_REJETS = (art) => `Les rejets d'eaux seront évacués dans les réseaux collectifs existants ou, à défaut, dans un exutoire situé en zone non exposée aux risques de glissement, d'affaissement, d'effondrement ou de ravinement (art. ${art})`;
const LA_RECUL = "recul de 3 m par rapport à la crête de berge des vallons et au sommet du talus amont des routes, couloirs naturels des vallons préservés";
const LA_OBL_RECUL = (art) => `Les constructions respecteront un recul de 3 m par rapport à la crête de berge des vallons et au sommet du talus amont des routes, et les couloirs naturels des vallons seront préservés (art. ${art})`;
const LA_GROUPES = {
  GS: {
    nom: "glissement et reptation",
    dispositions: {
      "Nouveaux projets interdits": `${cap(SURCHARGE)}, ${EPANDAGE} (art. II.3.1)`,
      "Stabilité et parades": `${cap(STABILITE)} (art. II.4.1)`,
      "Rejets d'eaux": LA_REJETS("II.4.1"),
      "Implantation": `${cap(LA_RECUL)} (art. II.4.1)`,
      "Accès, réseaux et terrassements": `${cap(ACCES)} (art. II.4.1)`,
      "Végétation": `${cap(DEBOISEMENT)} (art. II.4.1)`,
      "Stockages": `${cap(CAMPING)} (art. II.4.1)`,
    },
    obligations: [OBL_SURCHARGE("II.3.1"), OBL_STABILITE("II.4.1"), LA_OBL_REJETS("II.4.1"), OBL_DEBOISEMENT("II.4.1"), LA_OBL_RECUL("II.4.1"), OBL_ACCES("II.4.1")],
  },
  Eb: {
    nom: "éboulement",
    dispositions: {
      "Nouveaux projets interdits": `Terrains de camping et de caravaning, ${LOISIRS} (art. II.3.2)`,
      "Stabilité et parades": `${cap(ATTEINTE)} (art. II.4.2)`,
      "Stockages": `${cap(ABRI)} (art. II.4.2)`,
    },
    obligations: [OBL_LOISIRS("II.3.2"), OBL_ATTEINTE("II.4.2"), OBL_ABRI("II.4.2")],
  },
  E: {
    nom: "effondrement",
    dispositions: {
      "Nouveaux projets interdits": `${cap(EPANDAGE)}, pompage dans les nappes (art. II.3.3)`,
      "Stabilité et parades": "Projet prenant en compte la présence éventuelle de cavités et adapté en conséquence (art. II.4.3)",
      "Rejets d'eaux": LA_REJETS("II.4.3"),
    },
    obligations: [
      "Aucun épandage d'eau, sauf irrigation contrôlée des cultures, ni aucun pompage dans les nappes ne sera réalisé (art. II.3.3)",
      "Le projet prendra en compte la présence éventuelle de cavités et sera adapté en conséquence (art. II.4.3)",
      LA_OBL_REJETS("II.4.3"),
    ],
  },
  A: {
    nom: "affaissement",
    dispositions: {
      "Nouveaux projets interdits": `${cap(EPANDAGE)}, pompage dans les nappes (art. II.3.3)`,
      "Stabilité et parades": "Projet capable de résister aux tassements différentiels (art. II.4.4)",
      "Rejets d'eaux": LA_REJETS("II.4.4"),
    },
    obligations: [
      "Aucun épandage d'eau, sauf irrigation contrôlée des cultures, ni aucun pompage dans les nappes ne sera réalisé (art. II.3.3)",
      "Le projet pourra résister aux tassements différentiels (art. II.4.4)",
      LA_OBL_REJETS("II.4.4"),
    ],
  },
  R: {
    nom: "ravinement",
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau à la surface du sol, sauf irrigation contrôlée des cultures (art. II.3.4)",
      "Rejets d'eaux": LA_REJETS("II.4.5"),
      "Implantation": `${cap(LA_RECUL)} (art. II.4.5)`,
      "Accès, réseaux et terrassements": `${cap(ACCES)} (art. II.4.5)`,
      "Végétation": `${cap(DEBOISEMENT)} (art. II.4.5)`,
      "Stockages": `${cap(CAMPING)} (art. II.4.5)`,
    },
    obligations: [LA_OBL_REJETS("II.4.5"), OBL_DEBOISEMENT("II.4.5"), LA_OBL_RECUL("II.4.5"), OBL_ACCES("II.4.5")],
  },
};
const LA_PHENOMENES = [["G", "glissement de terrain", "GS"], ["S", "reptation", "GS"], ["Eb", "éboulement", "Eb"],
  ["E", "effondrement", "E"], ["A", "affaissement", "A"], ["R", "ravinement", "R"]];

const LANTOSQUE = {
  id: "LA_MT_1985",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain et de séisme de Lantosque",
  nomCourt: "PPR mouvements de terrain de Lantosque",
  approbation: "approuvé le 19 novembre 2001",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26486/220184/file/Reglement.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    R: { libelle: "zone rouge", dispositions: { "Séisme": LA_SEISME } },
    B: {
      libelle: "zones bleues G, S, Eb, E, A et R",
      dispositions: {
        "Projets admis": `${ADMIS_BLEU_SANS_RESERVE} (titre II, chap. 2, et art. II.4)`,
        "Étude géotechnique": `${ETUDES_BLEUES} (titre II, chap. 2)`,
        "Séisme": LA_SEISME,
      },
    },
  },
  zones: {
    "R": {
      famille: "R",
      sens: "danger fort : mouvements de terrain de grande ampleur, sans parade possible sur les unités foncières ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions (art. II.1)",
        "Projets admis": `Sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : entretien et gestion courants des bâtiments existants ; extensions limitées à 10 m² de surface hors œuvre nette et nécessaires à des mises aux normes d'habitabilité et de sécurité ; changements de destination ; réparations de bâtiments sinistrés ; ${SANS_OCCUPATION.replace("annexes des habitations", "annexes des habitations existantes")} ; infrastructures de services publics hors aires de stationnement, à vulnérabilité restreinte, avec des dispositions du maître d'ouvrage adaptées au phénomène ; aménagements d'accès aux bâtiments existants ; travaux et ouvrages réduisant les risques (art. II.2)`,
      },
      obligations: [
        OBL_ROUGE("II.1"),
        "Les extensions de bâtiments existants seront limitées à 10 m² de surface hors œuvre nette et nécessaires à des mises aux normes d'habitabilité et de sécurité (art. II.2)",
        ...LA_COMMUNES,
      ],
    },
    ...zonesBleues(["A", "AE", "AEG", "AG", "E", "EG", "ERG", "Eb", "G", "S", "SEb", "SG"], { phenomenes: LA_PHENOMENES, groupes: LA_GROUPES, communes: LA_COMMUNES }),
    "NE": BLANCHE,
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Le Broc, règlement approuvé le 10 février 2003 : titre II, chap. 1 (zone rouge, art. II.1 et II.2), chap. 2
// (zone bleue, risque moyen, art. II.3 et II.4 : glissement et reptation G et S, éboulement de blocs Eb, ravinement
// R ou ravinement léger RL, effondrement E) ; titre III, art. III.1. Pas de règles parasismiques.

const LB_EXUTOIRE_BLEU = `dans les réseaux collectifs existants ou, à défaut, dans un exutoire situé en zone non exposée aux risques de glissement, d'affaissement, d'effondrement ou de ravinement, ${ABSORPTION}`;
const LB_REJETS = (art) => `${cap(EAUX)} évacuées ${LB_EXUTOIRE_BLEU} (art. ${art})`;
const LB_OBL_REJETS = (art) => `Les rejets d'eaux seront évacués dans les réseaux collectifs existants ou, à défaut, dans un exutoire situé en zone non exposée aux risques de glissement, d'affaissement, d'effondrement ou de ravinement (art. ${art})`;
const LB_RECUL = "recul de 3 m par rapport à la crête de berge et au sommet des talus amont des routes, couloirs naturels des ravines et vallons préservés";
const LB_OBL_RECUL = (art) => `Les constructions respecteront un recul de 3 m par rapport à la crête de berge et au sommet des talus amont des routes, et les couloirs naturels des ravines et vallons seront préservés (art. ${art})`;
const LB_GROUPES = {
  GS: {
    nom: "glissement et reptation",
    dispositions: {
      "Nouveaux projets interdits": `${cap(SURCHARGE)}, ${EPANDAGE} (art. II.3.1)`,
      "Stabilité et parades": `${cap(STABILITE)} (art. II.4.1)`,
      "Rejets d'eaux": LB_REJETS("II.4.1"),
      "Implantation": `${cap(LB_RECUL)} (art. II.4.1)`,
      "Accès, réseaux et terrassements": `${cap(ACCES)} (art. II.4.1)`,
      "Végétation": `${cap(DEBOISEMENT)} (art. II.4.1)`,
      "Stockages": `${cap(CAMPING)} (art. II.4.1)`,
    },
    obligations: [OBL_SURCHARGE("II.3.1"), OBL_STABILITE("II.4.1"), LB_OBL_REJETS("II.4.1"), OBL_DEBOISEMENT("II.4.1"), LB_OBL_RECUL("II.4.1"), OBL_ACCES("II.4.1")],
  },
  Eb: {
    nom: "éboulement de blocs",
    dispositions: {
      "Nouveaux projets interdits": `Création de campings et de caravanings, ${LOISIRS} (art. II.3.2)`,
      "Stabilité et parades": "Projet précisant le risque d'atteinte par les éboulements et les parades mises en œuvre pour s'en prémunir (art. II.4.2)",
    },
    obligations: [OBL_LOISIRS("II.3.2"), "Le projet précisera le risque d'atteinte par les éboulements et les parades mises en œuvre pour s'en prémunir (art. II.4.2)"],
  },
  R: {
    nom: "ravinement",
    dispositions: {
      "Nouveaux projets interdits": "Épandage d'eau à la surface du sol, sauf irrigation contrôlée des cultures (art. II.3.3)",
      "Rejets d'eaux": LB_REJETS("II.4.3"),
      "Implantation": `${cap(LB_RECUL)} (art. II.4.3)`,
      "Accès, réseaux et terrassements": `${cap(ACCES)} (art. II.4.3)`,
      "Végétation": `${cap(DEBOISEMENT)} (art. II.4.3)`,
      "Stockages": `${cap(CAMPING)} (art. II.4.3)`,
    },
    obligations: [LB_OBL_REJETS("II.4.3"), OBL_DEBOISEMENT("II.4.3"), LB_OBL_RECUL("II.4.3"), OBL_ACCES("II.4.3")],
  },
  E: {
    nom: "effondrement",
    dispositions: {
      "Nouveaux projets interdits": `${cap(EPANDAGE)}, pompage dans les nappes (art. II.3.4)`,
      "Stabilité et parades": "Projet prenant en compte la présence de cavités et adapté en conséquence (art. II.4.4)",
      "Rejets d'eaux": LB_REJETS("II.4.4"),
    },
    obligations: [
      "Aucun épandage d'eau, sauf irrigation contrôlée des cultures, ni aucun pompage dans les nappes ne sera réalisé (art. II.3.4)",
      "Le projet prendra en compte la présence de cavités et sera adapté en conséquence (art. II.4.4)",
      LB_OBL_REJETS("II.4.4"),
    ],
  },
};
// Ravinement léger : RL au règlement, Rl dans certains codes du service.
const LB_PHENOMENES = [["G", "glissement de terrain", "GS"], ["S", "reptation", "GS"], ["Eb", "éboulement de blocs", "Eb"],
  ["RL", "ravinement léger", "R"], ["Rl", "ravinement léger", "R"], ["R", "ravinement", "R"], ["E", "effondrement", "E"]];
const LB_ROUGE = {
  famille: "R",
  sens: "danger fort : mouvements de terrain de grande ampleur, sans parade possible sur les unités foncières ; inconstructible sauf exceptions",
  dispositions: {
    "Nouveaux projets interdits": `${cap(EPANDAGE)} ; tous travaux, ouvrages, aménagements ou constructions hors exceptions (art. II.1)`,
    "Projets admis": `Sans aggraver les risques ni augmenter significativement le nombre de personnes exposées, et si les rejets d'eaux sont maîtrisés : entretien et gestion courants des bâtiments existants ; extensions limitées à 15 m² de surface hors œuvre nette ; changements de destination ; ${SANS_OCCUPATION} ; infrastructures de services publics hors aires de stationnement, à vulnérabilité restreinte, avec des dispositions du maître d'ouvrage adaptées au phénomène ; aménagements d'accès ; terrains à vocation de loisir sans hébergement, seulement là où l'aléa de grande ampleur est dû au seul glissement ; travaux et ouvrages réduisant les risques ; réparations de bâtiments sinistrés (art. II.2)`,
    "Rejets d'eaux": `Condition des projets admis : ${EAUX} et de bassin évacuées dans les réseaux collectifs existants ou, à défaut, dans un exutoire situé en zone non exposée aux risques de glissement, d'affaissement, d'effondrement, de ravinement ou de coulée, ${ABSORPTION} (art. II.2)`,
    "Végétation": `${COUPES_L8} (art. II.2)`,
  },
  obligations: [
    "Aucun ouvrage, construction ou aménagement ne sera réalisé hors des exceptions de la zone rouge, et aucune eau ne sera épandue sauf irrigation contrôlée des cultures (art. II.1)",
    "Les rejets d'eaux seront évacués dans les réseaux collectifs existants ou, à défaut, dans un exutoire situé en zone non exposée aux risques de glissement, d'affaissement, d'effondrement, de ravinement ou de coulée (art. II.2)",
    OBL_EXTENSION(15, "II.2"),
    "L'utilisation d'un établissement recevant du public existant sera subordonnée à la définition d'un plan de secours et des conditions de mise en sécurité des occupants (art. III.1)",
  ],
};

const LE_BROC = {
  id: "LB_MT_1999",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain du Broc",
  nomCourt: "PPR mouvements de terrain du Broc",
  approbation: "approuvé le 10 février 2003",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/41994/312197/file/R%C3%A8glement%20Le%20Broc.pdf",
  sujets: SUJETS_MVT,
  familles: {
    R: { libelle: "zone rouge", dispositions: {} },
    B: {
      libelle: "zones bleues G, S, Eb, R, RL et E",
      dispositions: {
        "Projets admis": `${ADMIS_BLEU_SANS_RESERVE} (titre II, chap. 2, et art. II.4)`,
        "Étude géotechnique": `${ETUDES_BLEUES} (titre II, chap. 2)`,
      },
    },
  },
  zones: {
    // Le règlement ne définit qu'une zone rouge, sans indice : R et R* du service y sont rattachés.
    "R": LB_ROUGE,
    "R*": LB_ROUGE,
    ...zonesBleues(["E", "Eb", "EbG", "EbGE", "G", "GE", "REb", "RLE", "RlS", "RlSG", "RlSGE", "RlSGEEb"], { phenomenes: LB_PHENOMENES, groupes: LB_GROUPES }),
    "NE": BLANCHE,
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Levens, règlement approuvé le 3 mai 2006 : titre II, chap. 1 (zones rouges R et R*, art. II.1.1, II.1.2, II.2.1
// et II.2.2), chap. 2 (zone bleue, art. II.3 et II.4 : Eb, G* d'aléa supérieur ou égal à 2, G d'aléa égal à 1,
// ravinement R, effondrement karstique E ; risque sismique, art. II.5) ; titre III, art. III.1 et III.3.

const LE_COMMUNES = [
  OBLIGATION_SEISME("II.5"),
  "L'utilisation d'un établissement recevant du public existant sera subordonnée à un plan de secours et à des conditions de mise en sécurité des occupants, des usagers et des abords immédiats, définies dans un délai de 1 an (art. III.1 et III.3)",
];
const LE_EXUTOIRE = `dans les réseaux collectifs existants ou, à défaut, dans un exutoire hors zone rouge et hors zone bleue G*, ${ABSORPTION}`;
const LE_REJETS = (art) => `${cap(EAUX)} et de bassin évacuées ${LE_EXUTOIRE} (art. ${art})`;
const LE_OBL_REJETS = (art, etude) => `Les rejets d'eaux seront évacués dans les réseaux collectifs existants ou, à défaut, dans un exutoire hors zone rouge et hors zone bleue G*${etude ? ", défini par une étude hydrogéologique et géotechnique préalable" : ""} (art. ${art})`;
const LE_OBL_RECUL = (art) => `Les constructions respecteront une marge de recul par rapport à la crête des berges des talwegs et au sommet des talus amont des routes, et les couloirs naturels des ravines et vallons seront préservés (art. ${art})`;
const LE_EPANDAGE = (art) => `${cap(EPANDAGE)} et cas de l'article ${art}, 2e alinéa`;
// Prescriptions communes aux glissements (G*, G) et au ravinement (R), article de chaque groupe.
const leVersant = (art) => ({
  "Stabilité et parades": `${cap(STABILITE)} (art. ${art})`,
  "Implantation": `${cap(RECUL_NON_CHIFFRE)} (art. ${art})`,
  "Accès, réseaux et terrassements": `${cap(ACCES)} (art. ${art})`,
  "Végétation": `${cap(DEBOISEMENT)} (art. ${art})`,
  "Stockages": `${cap(CAMPING)} (art. ${art})`,
});
const LE_GROUPES = {
  Eb: {
    nom: "chutes de blocs",
    dispositions: {
      "Nouveaux projets interdits": `Terrains de camping et de caravaning, ${LOISIRS}, camping et caravaning (art. II.3.1)`,
      "Stabilité et parades": `${cap(ATTEINTE)} (art. II.4.1)`,
      "Stockages": `${cap(ABRI)} (art. II.4.1)`,
    },
    obligations: [OBL_LOISIRS("II.3.1"), OBL_ATTEINTE("II.4.1"), OBL_ABRI("II.4.1")],
  },
  "G*": {
    nom: "glissement G*",
    dispositions: {
      "Nouveaux projets interdits": `${cap(EPANDAGE)}, ${SURCHARGE} (art. II.3.2)`,
      "Rejets d'eaux": LE_REJETS("II.4.2"),
      ...leVersant("II.4.2"),
    },
    obligations: [OBL_SURCHARGE("II.3.2"), OBL_STABILITE("II.4.2"), LE_OBL_REJETS("II.4.2", false), OBL_DEBOISEMENT("II.4.2"), LE_OBL_RECUL("II.4.2"), OBL_ACCES("II.4.2")],
  },
  G: {
    nom: "glissement G",
    dispositions: {
      "Nouveaux projets interdits": `${LE_EPANDAGE("II.4.3")}, ${SURCHARGE} (art. II.3.3)`,
      "Étude géotechnique": `${cap(ETUDE_EXUTOIRE)} (art. II.4.3)`,
      "Rejets d'eaux": `${cap(EAUX)} évacuées dans les réseaux collectifs existants ou, à défaut, dans un exutoire capable d'absorber le volume rejeté (terrain permettant une bonne infiltration, fossé capable d'accepter un débit supplémentaire), sans dégradation du milieu (art. II.4.3)`,
      ...leVersant("II.4.3"),
    },
    obligations: [
      OBL_SURCHARGE("II.3.3"), OBL_STABILITE("II.4.3"),
      "Les rejets d'eaux seront évacués dans les réseaux collectifs existants ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géotechnique préalable (art. II.4.3)",
      OBL_DEBOISEMENT("II.4.3"), LE_OBL_RECUL("II.4.3"), OBL_ACCES("II.4.3"),
    ],
  },
  R: {
    nom: "ravinement",
    dispositions: {
      "Nouveaux projets interdits": `${LE_EPANDAGE("II.4.4")}, ${SURCHARGE} (art. II.3.4)`,
      "Étude géotechnique": `${cap(ETUDE_EXUTOIRE)} (art. II.4.4)`,
      "Rejets d'eaux": LE_REJETS("II.4.4"),
      ...leVersant("II.4.4"),
    },
    obligations: [OBL_SURCHARGE("II.3.4"), OBL_STABILITE("II.4.4"), LE_OBL_REJETS("II.4.4", true), OBL_DEBOISEMENT("II.4.4"), LE_OBL_RECUL("II.4.4"), OBL_ACCES("II.4.4")],
  },
  E: {
    nom: "effondrement",
    dispositions: {
      "Nouveaux projets interdits": `${LE_EPANDAGE("II.4.5")}, pompage dans les nappes (art. II.3.5)`,
      "Étude géotechnique": `${cap(ETUDE_EXUTOIRE)} (art. II.4.5)`,
      "Stabilité et parades": "Projet prenant en compte la présence éventuelle de cavités, adapté en conséquence et capable de résister aux tassements différentiels (art. II.4.5)",
      "Rejets d'eaux": LE_REJETS("II.4.5"),
    },
    obligations: [
      "Aucun épandage d'eau, hors irrigation contrôlée des cultures et rejets admis, ni aucun pompage dans les nappes ne sera réalisé (art. II.3.5)",
      "Le projet prendra en compte la présence éventuelle de cavités et pourra résister aux tassements différentiels (art. II.4.5)",
      LE_OBL_REJETS("II.4.5", true),
    ],
  },
};
const LE_PHENOMENES = [["Eb", "chutes de blocs et/ou de pierres", "Eb"], ["G*", "glissement de terrain d'aléa supérieur ou égal à 2", "G*"],
  ["G", "glissement de terrain d'aléa égal à 1", "G"], ["R", "ravinement", "R"], ["E", "effondrement ou affaissement de cavités souterraines", "E"]];
const LE_DEF = { phenomenes: LE_PHENOMENES, groupes: LE_GROUPES, communes: LE_COMMUNES };
const LE_ADMIS_ROUGE = "entretien et gestion courants des bâtiments existants (aménagements internes, façades, toitures) ; extensions limitées à 15 m² de surface hors œuvre nette ; changements de destination ; réparation de bâtiments sinistrés ; aménagements d'accès ; terrains de sport ou de loisir sans hébergement ; travaux et ouvrages réduisant les risques ; sans occupation humaine permanente ni aggravation des risques : infrastructures de services publics et aires de stationnement ou leurs équipements, à vulnérabilité restreinte, avec des dispositions du maître d'ouvrage adaptées au phénomène";
const LE_SANS_OCCUPATION = "annexes des habitations (garages, bassins, piscines), constructions et installations agricoles, forestières ou piscicoles sans hébergement, carrières et leurs installations";
const LE_COUPES = (art) => `Coupes de bois de gestion durable des zones boisées, conformes aux documents de gestion des forêts du code forestier, sans aggraver les risques ; coupe rase de régénération des futaies limitée à 1 ha d'un seul tenant, régénération obtenue dans les 5 ans, artificiellement ou par semis (art. ${art})`;
const LE_OBL_COUPES = (art) => `Une coupe rase de régénération des futaies ne dépassera pas 1 ha d'un seul tenant et la régénération sera obtenue dans les 5 ans (art. ${art})`;

const LEVENS = {
  id: "LE_MT_2001",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Levens",
  nomCourt: "PPR mouvements de terrain de Levens",
  approbation: "approuvé le 3 mai 2006",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26524/220403/file/Reglement.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    R: { libelle: "zones rouges R et R*", dispositions: { "Séisme": SEISME_PS92("II.5") } },
    B: {
      libelle: "zones bleues Eb, G*, G, R et E",
      dispositions: {
        "Projets admis": `${ADMIS_BLEU_SANS_RESERVE} (titre II, chap. 2, et art. II.4)`,
        "Étude géotechnique": `${ETUDES_BLEUES} (titre II, chap. 2)`,
        "Séisme": SEISME_PS92("II.5"),
      },
    },
  },
  zones: {
    "R": {
      famille: "R",
      sens: "danger fort : chutes de blocs et/ou de pierres seules ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${cap(INTERDITS_ROUGE)} (art. II.1.1)`,
        "Projets admis": `${RESERVE_ROUGE}, en préservant les couloirs naturels des ravines et vallons : ${LE_ADMIS_ROUGE}, ${LE_SANS_OCCUPATION} (art. II.2.1)`,
        "Végétation": LE_COUPES("II.2.1"),
      },
      obligations: [OBL_ROUGE("II.1.1"), OBL_EXTENSION(15, "II.2.1"), LE_OBL_COUPES("II.2.1"), ...LE_COMMUNES],
    },
    "R*": {
      famille: "R",
      sens: "danger fort : glissement de terrain, effondrement de cavités souterraines ou ravinement, avec chutes de pierres ou de blocs ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${cap(INTERDITS_ROUGE)} ; évacuation des ${EAUX} ou de bassin par infiltration dans le sol (art. II.1.2)`,
        "Projets admis": `${RESERVE_ROUGE}, en préservant les couloirs naturels des ravines et vallons, et si les rejets d'eaux sont maîtrisés : ${LE_ADMIS_ROUGE}, ouvrages et constructions de traitement des déchets pour l'extension ou la modernisation d'installations autorisées à la date d'approbation du plan, à vulnérabilité réduite, ${LE_SANS_OCCUPATION} (art. II.2.2)`,
        "Étude géotechnique": "Travaux et aménagements de traitement des déchets, dont le stockage de matériaux inertes : étude préalable des conditions de faisabilité et de stabilité du projet au regard des règles de construction, de la nature du terrain et de sa topographie (art. II.2.2)",
        "Rejets d'eaux": `Condition des projets admis : ${EAUX} ou de bassin évacuées ${LE_EXUTOIRE} (art. II.2.2)`,
        "Végétation": LE_COUPES("II.2.2"),
      },
      obligations: [
        "Aucun ouvrage, construction ou aménagement ne sera réalisé hors des exceptions de la zone rouge, et aucune eau ne sera évacuée par infiltration dans le sol (art. II.1.2)",
        LE_OBL_REJETS("II.2.2", false),
        OBL_EXTENSION(15, "II.2.2"),
        "Les travaux et aménagements de traitement des déchets seront précédés d'une étude de faisabilité et de stabilité (art. II.2.2)",
        LE_OBL_COUPES("II.2.2"),
        ...LE_COMMUNES,
      ],
    },
    ...zonesBleues(["E", "EG", "EG*", "Eb", "EbE", "EbG", "EbG*", "EbG*E", "EbG*R", "EbGR", "EbR", "G", "G*", "G*E", "G*R", "GE", "GR", "RE"], LE_DEF),
    // EBG : graphie du service pour EbG (B majuscule), rattachée aux prescriptions Eb et G.
    "EBG": zoneBleue("EbG", LE_DEF),
    // R du service en zone bleue : ravinement seul.
    "R (zone bleue)": zoneBleue("R", LE_DEF),
    "": ABSENTE,
    "NE": BLANCHE,
  },
};

/** Fiches des PPR mouvements de terrain de ce lot, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [GILETTE, ISOLA, LANTOSQUE, LE_BROC, LEVENS];
