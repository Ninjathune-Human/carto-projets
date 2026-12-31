// Fiches des PPR mouvements de terrain d'Aspremont, de Beaulieu-sur-Mer, de Cap-d'Ail, de Colomars et de Carros,
// rédigées à partir des règlements en vigueur ; modèle et usage : app/reglements.js et app/reglements-mouvements.js.
// Résumés du titre II (projets nouveaux et biens existants) et des obligations du titre III à la charge des
// propriétaires ; les mesures à la charge des collectivités restent au règlement.
//
// Les zones bleues de ces règlements cumulent les prescriptions de chaque phénomène (« les prescriptions sont
// cumulatives ») : la famille porte les dispositions communes aux zones bleues, chaque zone les prescriptions de
// ses phénomènes, nommés en tête quand il y en a plusieurs.

// Sujets des tableaux des PPR mouvements de terrain.
const SUJETS_MVT = ["Nouveaux projets interdits", "Projets admis", "Étude géotechnique", "Stabilité et parades",
  "Rejets d'eaux", "Implantation", "Accès, réseaux et terrassements", "Végétation", "Stockages"];
const SUJETS_MVT_SEISME = [...SUJETS_MVT, "Séisme"];

/** « A », « A et B », « A, B et C ». */
const enumeration = (liste) => (liste.length > 1 ? `${liste.slice(0, -1).join(", ")} et ${liste.at(-1)}` : liste[0] ?? "");

const NON_EXPOSEE = "zone non exposée aux mouvements de terrain (zone blanche du PPR)";
const zoneBlanche = (complement = "") => ({ famille: null, sens: `${NON_EXPOSEE}${complement}`, dispositions: {}, obligations: [] });
const ABSENTE = { famille: null, sens: "code du service PPR absent du règlement ; zone à vérifier sur le plan de zonage", dispositions: {}, obligations: [] };

/**
 * Zone bleue composée des blocs de prescriptions de ses phénomènes ({ nom, dispositions, obligations }) :
 * dispositions jointes par sujet (phénomène nommé en tête s'il y en a plusieurs), obligations mises bout à bout.
 */
function zoneComposee(famille, sens, blocs, obligationsCommunes = []) {
  const plusieurs = blocs.length > 1;
  const dispositions = {};
  for (const b of blocs) {
    for (const [sujet, texte] of Object.entries(b.dispositions)) {
      const t = plusieurs ? `${b.nom} : ${texte.charAt(0).toLowerCase()}${texte.slice(1)}` : texte;
      dispositions[sujet] = dispositions[sujet] ? `${dispositions[sujet]} ; ${t}` : cap(t);
    }
  }
  const obligations = [...new Set([...blocs.flatMap((b) => b.obligations), ...obligationsCommunes])];
  return { famille, sens, dispositions, obligations };
}
const sensBleu = (phenomenes, precision = "") => `danger limité${precision} : ${enumeration(phenomenes)} ; constructible sous prescriptions`;

// Textes communs à plusieurs règlements du même modèle départemental.
const LOISIRS = "habitations légères de loisirs, parcs résidentiels de loisirs, parcs d'attraction";
const DESTABILISATION = "actions déstabilisant le sol (déboisement, excavation, remblais)";
const SURCHARGE = "dépôts et stockages de matériaux ou matériels apportant une surcharge dangereuse";
const ACCES = "accès, aménagements, réseaux (eau, gaz, câbles) et terrassements conçus pour minimiser leur sensibilité aux mouvements de terrain sans les aggraver, sur la parcelle, chez les voisins et à l'aval";
const ETANCHEITE = "canalisations de fluides et de gaz et réservoirs d'hydrocarbures totalement étanches à la fin des travaux et résistant à des mouvements de terrain localisés";
const DEBOISEMENT = "déboisement limité à l'emprise des travaux, surfaces dénudées végétalisées";
const CAMPING = "camping et caravaning admis sous prescriptions d'information, d'alerte et d'évacuation";
const ABRI = "produits dangereux ou polluants stockés à l'abri des impacts, et seulement ceux nécessaires aux bâtiments autorisés (combustibles de chauffage)";
const RECUL = "recul d'au moins 3 m de la crête des berges des talwegs et du sommet des talus amont des routes, ou de 5 m de l'axe des ravines et vallons";
const RAVINES = (ref) => `Couloirs naturels des ravines et vallons préservés ; remblaiement limité d'une ravine ou d'un vallon admis seulement s'il est nécessaire à un service public, les eaux étant maintenues en surface avec un aménagement réduisant leur vitesse, ou passant dans une galerie de libre écoulement ; busage pour une voirie ou un accès limité à 10 m, buses cumulées inférieures à 10 % de la longueur de la ravine, dimensionné pour la crue centennale (${ref})`;
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// ---------------------------------------------------------------------------------------------------------------
// Aspremont, règlement approuvé le 14 décembre 2011 : titre I, art. I.4, 5° (toutes zones), titre II, chap. 1
// (zone rouge R, art. II.1 et II.2) et chap. 2 (zone bleue, art. II.3 et II.4 : II.x.1 chutes de blocs ou de pierres
// Eb/Ep, II.x.2 glissement ou ravinement avec ruissellement (tiretés bleus), II.x.3 glissement ou ravinement).

const AS_COMMUN = RAVINES("art. I.4, 5°");
const AS_REJETS_ROUGE = "Rejets d'eaux (usées, pluviales, de drainage, de vidange de piscine ou de bassin) dans les réseaux collectifs ; à défaut, dans un exutoire hors zone R et hors zones bleues G ou R à ruissellement (tiretés bleus), capable d'absorber le volume rejeté (fossé ou vallon non érodable, terrain à bonne infiltration) et défini par une étude hydrogéologique et géologique ; projet sur un bien existant équipé d'un assainissement : diagnostic préalable du dispositif, remplacement admis";

const AS_EBOULEMENTS = {
  nom: "chutes de blocs ou de pierres",
  dispositions: {
    "Nouveaux projets interdits": `${cap(LOISIRS)}, création ou extension de terrains de camping et de caravaning (art. II.3.1)`,
    "Étude géotechnique": "Étude géologique et géotechnique préalable précisant l'aléa chutes de blocs au droit du projet et les parades, voire les adaptations de la construction (renforcement structurel) (art. II.4.1)",
    "Stabilité et parades": "Projet précisant le risque d'atteinte par les éboulements et les parades mises en œuvre (art. II.4.1)",
    "Stockages": `${cap(ABRI)} (art. II.4.1)`,
  },
  obligations: [
    "Le projet précisera le risque d'atteinte par les éboulements et les parades retenues, sur la base d'une étude géologique et géotechnique préalable (art. II.4.1)",
    "Les produits dangereux ou polluants seront stockés à l'abri des impacts (art. II.4.1)",
  ],
};
const AS_GLISSEMENT = {
  nom: "glissement ou ravinement",
  dispositions: {
    "Nouveaux projets interdits": `${cap(SURCHARGE)}, ${DESTABILISATION} (art. II.3.3) ; secteurs à ruissellement (tiretés bleus du plan) : en outre, épandage d'eau en surface ou en profondeur lié à des bâtiments nouveaux (art. II.3.2)`,
    "Étude géotechnique": "Projets nouveaux et extensions de plus de 15 m² : étude géologique et géotechnique préalable précisant l'aléa (G, R) au droit du projet et les moyens de sa sécurité sans aggraver les risques chez les voisins ; implantation, fondations, terrassements et surcharges, voies, accès et réseaux et leur contrôle, eaux pluviales de l'unité foncière, chantier (art. II.4.2 et II.4.3)",
    "Stabilité et parades": "Projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.4.2 et II.4.3)",
    "Rejets d'eaux": "Rejets d'eaux (usées, pluviales, de drainage, de vidange de piscine) dans les réseaux collectifs ou, à défaut, dans un exutoire capable d'absorber le volume rejeté (terrain à bonne infiltration, fossé), défini par une étude hydrogéologique et géologique ; secteurs à ruissellement : exutoire des projets nouveaux hors zone R et hors zones G ou R à ruissellement, adaptation ou remplacement de l'assainissement autonome admis pour les extensions de plus de 15 m² (art. II.4.2 et II.4.3)",
    "Implantation": "Marge de recul par rapport à la crête des berges des talwegs et au sommet des talus amont des routes ; couloirs naturels des ravines et vallons préservés (art. II.4.2 et II.4.3)",
    "Accès, réseaux et terrassements": `${cap(ACCES)} ; ${ETANCHEITE} (art. II.4.2 et II.4.3)`,
    "Végétation": `${cap(DEBOISEMENT)} (art. II.4.2 et II.4.3)`,
    "Stockages": `${cap(CAMPING)} (art. II.4.2 et II.4.3)`,
  },
  obligations: [
    "Les projets nouveaux et les extensions de plus de 15 m² seront précédés d'une étude géologique et géotechnique ; l'architecte ou un expert agréé en attestera la prise en compte au permis de construire (art. II.4.2 et II.4.3 ; art. I.4, 3°)",
    "Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.4.2 et II.4.3)",
    "Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géologique (art. II.4.2 et II.4.3)",
    "Les canalisations et réservoirs seront étanches et résisteront à des mouvements localisés ; le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (art. II.4.2 et II.4.3)",
  ],
};
const AS_E = [AS_EBOULEMENTS];
const AS_G = [AS_GLISSEMENT];
const AS_EG = [AS_EBOULEMENTS, AS_GLISSEMENT];
const AS_OBLIGATION_RAVINES = "Les couloirs naturels des ravines et vallons seront préservés ; un busage sera limité à 10 m et dimensionné pour la crue centennale (art. I.4, 5°)";
const asBleue = (phenomenes, blocs) => zoneComposee("B", sensBleu(phenomenes, " (risque moyen)"), blocs, [AS_OBLIGATION_RAVINES]);

const ASPREMONT = {
  id: "AS_MT_2002",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain d'Aspremont",
  nomCourt: "PPR mouvements de terrain d'Aspremont",
  approbation: "approuvé le 14 décembre 2011",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/56597/434548/file/R%C3%A9glement.pdf",
  sujets: SUJETS_MVT,
  familles: {
    R: { libelle: "zone rouge R", dispositions: {} },
    B: {
      libelle: "zones bleues (indices Eb, Ep, G et R)",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements ou constructions hors interdictions, sous les prescriptions de chaque phénomène, cumulatives (art. II.4)",
        "Accès, réseaux et terrassements": AS_COMMUN,
        "Végétation": "Travaux et coupes de bois conformes aux documents de gestion durable des forêts (art. II.4)",
      },
    },
  },
  zones: {
    "R": {
      famille: "R",
      sens: "danger fort : glissement de terrain de grande ampleur, avec ou sans chutes de blocs ou de pierres ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Évacuation des eaux usées, pluviales, de drainage ou de vidange de piscines par infiltration dans le sol ; tous ouvrages, constructions, travaux et aménagements hors exceptions, dont les déblais et remblais de tout volume, les dépôts de matériaux ou matériels difficilement déplaçables et le stockage de produits polluants, dangereux ou vulnérables (art. II.1)",
        "Projets admis": "Sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : ouvrages réduisant les risques, terrains de sport ou de loisir sans hébergement, voiries et réseaux de services publics à vulnérabilité restreinte, équipements techniques de services publics sans occupation humaine permanente répondant à une nécessité technique ou environnementale impérative ; sans occupation humaine permanente : constructions agricoles, forestières ou piscicoles sans hébergement, carrières et leurs installations ; biens existants : aménagements d'accès, entretien courant (façades, toitures), extensions limitées à 15 m² de SHON, reconstruction après un sinistre non causé par un risque du plan, annexes des habitations sans occupation humaine permanente (garages, bassins, piscines) ; changements de destination, sauf vers un établissement recevant du public de type J, R, S ou U ou un bâtiment indispensable à la sécurité civile, à la défense, à l'ordre public ou à la gestion de crise (art. II.2)",
        "Étude géotechnique": "Pour tout projet, nouveau ou sur un bien existant : étude géologique et géotechnique préalable précisant les aléas au droit du projet et les moyens de sa sécurité sans aggraver les risques chez les voisins ; parades ou renforcement structurel en cas de chutes de blocs ; implantation, fondations, terrassements et surcharges, voies, accès et réseaux et leur contrôle, eaux pluviales, chantier (art. II.2)",
        "Rejets d'eaux": `${AS_REJETS_ROUGE} (art. II.2)`,
        "Implantation": `${cap(RECUL)} (art. II.2)`,
        "Accès, réseaux et terrassements": AS_COMMUN,
        "Végétation": "Travaux et coupes de bois de gestion durable, conformes aux documents de gestion des forêts (art. II.2, 3°)",
      },
      obligations: [
        "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé, et aucune eau ne sera infiltrée dans le sol (art. II.1)",
        "Tout projet sera précédé d'une étude géologique et géotechnique ; l'architecte ou un expert agréé en attestera la prise en compte au permis de construire (art. II.2 ; art. I.4, 3°)",
        "Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone R et hors zones bleues à ruissellement, défini par une étude hydrogéologique et géologique (art. II.2)",
        "Les constructions respecteront un recul d'au moins 3 m des crêtes de berges et des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. II.2)",
        "Les extensions de bâtiments existants seront limitées à 15 m² de SHON (art. II.2, 2°)",
      ],
    },
    "EbEp": asBleue(["chutes de blocs et de pierres"], AS_E),
    "Ep": asBleue(["chutes de pierres"], AS_E),
    "EbEpG": asBleue(["chutes de blocs ou de pierres", "glissement de terrain"], AS_EG),
    "EpEbG": asBleue(["chutes de pierres ou de blocs", "glissement de terrain"], AS_EG),
    "EpG": asBleue(["chutes de pierres", "glissement de terrain"], AS_EG),
    "EpEbGR": asBleue(["chutes de pierres ou de blocs", "glissement de terrain", "ravinement"], AS_EG),
    "EpEbRG": asBleue(["chutes de pierres ou de blocs", "ravinement", "glissement de terrain"], AS_EG),
    "G": asBleue(["glissement de terrain"], AS_G),
    "RG": asBleue(["ravinement", "glissement de terrain"], AS_G),
    "LG": ABSENTE,
    "???": ABSENTE,
    "NR": zoneBlanche(),
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Beaulieu-sur-Mer, règlement approuvé le 10 août 1998 : titre II, chap. 1 (zone rouge, art. 1 et 2), chap. 2,
// section 1 (zone bleue, art. 1.1 à 1.3 et 2.1 à 2.3) et section 2 (risque sismique S, tout le territoire, art. 2).
// Les articles sont numérotés dans chaque chapitre : la référence nomme le chapitre et la section.

const BM_B = "titre II, chap. 2, sect. 1";
const BM_SEISME = "Tous bâtiments, équipements et installations admis sous réserve des règles parasismiques PS 92, avec le coefficient d'amplitude R de l'annexe selon la carte des effets de site (pièce n° 5) ; maisons individuelles (un étage au plus et un comble ou une terrasse) : règles PS-MI 89 révisées 92 admises à la place (titre II, chap. 2, sect. 2, art. 2)";
const BM_OBLIGATION_SEISME = "Les bâtiments, équipements et installations respecteront les règles parasismiques PS 92 avec le coefficient d'amplitude de l'annexe, ou les règles PS-MI 89 révisées 92 pour les maisons individuelles (titre II, chap. 2, sect. 2, art. 2)";

const BM_GLISSEMENT = {
  nom: "glissement",
  dispositions: {
    "Nouveaux projets interdits": `${cap(DESTABILISATION)}, ${SURCHARGE}, épandage d'eau en surface ou en profondeur sauf irrigation des cultures (${BM_B}, art. 1.1)`,
    "Stabilité et parades": `Projet adapté à la nature du terrain pour respecter sa stabilité précaire (${BM_B}, art. 2.1)`,
    "Rejets d'eaux": `Eaux usées, pluviales et de drainage évacuées dans les réseaux collectifs ou dans un exutoire adapté (${BM_B}, art. 2.1)`,
    "Végétation": `Déboisement limité à l'emprise des travaux (${BM_B}, art. 2.1)`,
  },
  obligations: [
    `Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (${BM_B}, art. 2.1)`,
    `Les eaux usées, pluviales et de drainage seront évacuées dans les réseaux collectifs ou dans un exutoire adapté, et le déboisement sera limité à l'emprise des travaux (${BM_B}, art. 2.1)`,
  ],
};
const BM_EBOULEMENT = {
  nom: "éboulement",
  dispositions: {
    "Nouveaux projets interdits": `Terrains de camping et de caravaning, ${LOISIRS}, aires de jeux et de sports, aires de stationnement (${BM_B}, art. 1.2)`,
    "Stabilité et parades": `Projet précisant le risque d'atteinte par les éboulements et les parades mises en œuvre (${BM_B}, art. 2.2)`,
  },
  obligations: [
    `Le projet précisera le risque d'atteinte par les éboulements et les parades retenues ; aucun camping, aucune aire de jeux, de sports ni de stationnement ne sera créé (${BM_B}, art. 1.2 et 2.2)`,
  ],
};
const BM_RAVINEMENT = {
  nom: "ravinement",
  dispositions: {
    "Nouveaux projets interdits": `Épandage d'eau à la surface du sol sauf irrigation des cultures (${BM_B}, art. 1.3)`,
    "Rejets d'eaux": `Eaux usées, pluviales et de drainage évacuées dans les réseaux collectifs ou dans un exutoire non érodable (${BM_B}, art. 2.3)`,
    "Implantation": `Couloirs naturels des ravines et vallons préservés (${BM_B}, art. 2.3)`,
    "Végétation": `Surfaces dénudées végétalisées, déboisement limité à l'emprise des projets (${BM_B}, art. 2.3)`,
  },
  obligations: [
    `Les eaux usées, pluviales et de drainage seront évacuées dans les réseaux collectifs ou dans un exutoire non érodable (${BM_B}, art. 2.3)`,
    `Les surfaces dénudées seront végétalisées et les couloirs naturels des ravines et vallons seront préservés (${BM_B}, art. 2.3)`,
  ],
};
const bmBleue = (phenomenes, blocs) => zoneComposee("B", `${sensBleu(phenomenes)}, sous règles parasismiques`, blocs, [BM_OBLIGATION_SEISME]);

const BEAULIEU = {
  id: "BM_MT_1985",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain et de séisme de Beaulieu-sur-Mer",
  nomCourt: "PPR mouvements de terrain de Beaulieu-sur-Mer",
  approbation: "approuvé le 10 août 1998",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/24901/210605/file/Reglement.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    R: { libelle: "zone rouge", dispositions: { "Séisme": BM_SEISME } },
    B: {
      libelle: "zones bleues SEb, SG, SR et SRG",
      dispositions: {
        "Projets admis": `Tous travaux, ouvrages, aménagements ou constructions hors interdictions, sous les prescriptions de chaque phénomène, cumulatives (${BM_B}, art. 2)`,
        "Séisme": BM_SEISME,
      },
    },
    S: { libelle: "zone S (risque sismique seul)", dispositions: { "Séisme": BM_SEISME } },
  },
  zones: {
    "R": {
      famille: "R",
      sens: "danger fort : mouvements de terrain de grande ampleur, sans parade possible à l'échelle des unités foncières ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions (titre II, chap. 1, art. 1)",
        "Projets admis": "Sans aggraver les risques ni augmenter le nombre de personnes exposées : entretien et gestion normaux des bâtiments existants, changements de destination, réparations d'un bâtiment sinistré ; sans occupation humaine permanente : annexes des habitations (garages, bassins, piscines), constructions agricoles ou forestières, carrières et leurs installations ; infrastructures de transport (hors aires de stationnement) et réseaux techniques ; travaux et ouvrages réduisant les conséquences des risques (titre II, chap. 1, art. 2)",
      },
      obligations: [
        "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé (titre II, chap. 1, art. 1)",
        BM_OBLIGATION_SEISME,
      ],
    },
    "S": {
      famille: "S",
      sens: "zone non exposée aux mouvements de terrain, soumise au risque sismique comme tout le territoire communal ; constructible sous règles parasismiques",
      dispositions: {},
      obligations: [BM_OBLIGATION_SEISME],
    },
    "SEb": bmBleue(["éboulement"], [BM_EBOULEMENT]),
    "SG": bmBleue(["glissement de terrain"], [BM_GLISSEMENT]),
    "SR": bmBleue(["ravinement"], [BM_RAVINEMENT]),
    "SRG": bmBleue(["ravinement", "glissement de terrain"], [BM_RAVINEMENT, BM_GLISSEMENT]),
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Cap-d'Ail, règlement approuvé le 28 juin 2002 : titre II, chap. 1 (zone rouge R, au moins un autre aléa que
// l'éboulement, art. II.1 et II.2), chap. 2 (zone rouge R*, éboulement seul, art. II.3 et II.4), chap. 3 (zone
// bleue, art. II.5 et II.6 : x.1 glissement G, x.2 éboulement Eb, x.3 affaissement A, x.4 ravinement R) ; titre III.

const CA_EXUTOIRE = "eaux usées, pluviales, de drainage et de vidange de piscine évacuées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone exposée au glissement, à l'affaissement, à l'effondrement ou au ravinement, capable d'absorber le volume rejeté (fossé ou vallon non érodable, terrain à bonne infiltration)";
const CA_COUPES = (art) => `Coupes de bois de gestion durable conformes aux documents de gestion des forêts ; coupe rase de régénération des futaies limitée à 1 ha d'un seul tenant, régénération obtenue dans les 5 ans (${art})`;
const CA_RECUL = "recul de 3 m de la crête de berge et du sommet des talus amont des routes ; couloirs naturels des vallons préservés";
const CA_ERP = "L'utilisation des établissements recevant du public existants sera subordonnée à la définition d'un plan de secours et des conditions de mise en sécurité des occupants (art. III.1)";
const CA_ADMIS_ROUGE = "Sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : entretien courant des bâtiments existants, extensions limitées à 10 m² de SHON, changements de destination, réparations d'un bâtiment sinistré ; sans occupation humaine permanente : annexes des habitations (garages, bassins, piscines), constructions agricoles, forestières ou piscicoles, carrières et leurs installations ; infrastructures de services publics à vulnérabilité restreinte, hors aires de stationnement ; aménagements d'accès aux bâtiments existants ; travaux et ouvrages réduisant les risques";

const CA_GLISSEMENT = {
  nom: "glissement",
  dispositions: {
    "Nouveaux projets interdits": `${cap(DESTABILISATION)}, ${SURCHARGE}, épandage d'eau en surface ou en profondeur sauf irrigation contrôlée des cultures (art. II.5.1)`,
    "Stabilité et parades": "Projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.6.1)",
    "Rejets d'eaux": `${cap(CA_EXUTOIRE)} (art. II.6.1)`,
    "Implantation": `${cap(CA_RECUL)} (art. II.6.1)`,
    "Accès, réseaux et terrassements": `${cap(ACCES)} (art. II.6.1)`,
    "Végétation": `${cap(DEBOISEMENT)} (art. II.6.1)`,
    "Stockages": `${cap(CAMPING)} (art. II.6.1)`,
  },
  obligations: [
    "Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.6.1)",
    `Les eaux usées, pluviales et de drainage seront évacuées dans les réseaux collectifs ou dans un exutoire hors zone exposée (art. II.6.1)`,
    "Les constructions respecteront un recul de 3 m de la crête de berge et du sommet des talus amont des routes ; le déboisement sera limité à l'emprise des travaux (art. II.6.1)",
  ],
};
const CA_EBOULEMENT = {
  nom: "éboulement",
  dispositions: {
    "Nouveaux projets interdits": `${cap(LOISIRS)}, camping et caravaning (art. II.5.2)`,
    "Stabilité et parades": "Projet tenant compte du risque d'atteinte par les éboulements et adapté en conséquence (art. II.6.2)",
    "Stockages": `${cap(ABRI)} (art. II.6.2)`,
  },
  obligations: [
    "Le projet tiendra compte du risque d'atteinte par les éboulements et sera adapté en conséquence (art. II.6.2)",
    "Les produits dangereux ou polluants seront stockés à l'abri des impacts (art. II.6.2)",
  ],
};
const CA_AFFAISSEMENT = {
  nom: "affaissement",
  dispositions: {
    "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur sauf irrigation contrôlée des cultures, pompage dans les nappes (art. II.5.3)",
    "Stabilité et parades": "Projet résistant aux tassements différentiels (art. II.6.3)",
    "Rejets d'eaux": `${cap(CA_EXUTOIRE)} (art. II.6.3)`,
  },
  obligations: [
    "Le projet résistera aux tassements différentiels (art. II.6.3)",
    "Les eaux usées, pluviales et de drainage seront évacuées dans les réseaux collectifs ou dans un exutoire hors zone exposée (art. II.6.3)",
  ],
};
const CA_RAVINEMENT = {
  nom: "ravinement",
  dispositions: {
    "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur sauf irrigation contrôlée des cultures (art. II.5.4)",
    "Rejets d'eaux": `${cap(CA_EXUTOIRE)} (art. II.6.4)`,
    "Implantation": `${cap(CA_RECUL)} (art. II.6.4)`,
    "Accès, réseaux et terrassements": `${cap(ACCES)} (art. II.6.4)`,
    "Végétation": "Surfaces dénudées végétalisées, déboisement limité à l'emprise des projets (art. II.6.4)",
    "Stockages": `${cap(CAMPING)} (art. II.6.4)`,
  },
  obligations: [
    "Les eaux usées, pluviales et de drainage seront évacuées dans les réseaux collectifs ou dans un exutoire hors zone exposée (art. II.6.4)",
    "Les constructions respecteront un recul de 3 m de la crête de berge et du sommet des talus amont des routes ; les surfaces dénudées seront végétalisées (art. II.6.4)",
  ],
};
const caBleue = (phenomenes, blocs) => zoneComposee("B", sensBleu(phenomenes), blocs, [CA_ERP]);

const CAP_D_AIL = {
  id: "CA_MT_2001",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Cap-d'Ail",
  nomCourt: "PPR mouvements de terrain de Cap-d'Ail",
  approbation: "approuvé le 28 juin 2002",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/25510/214095/file/Reglement.pdf",
  sujets: SUJETS_MVT,
  familles: {
    R: {
      libelle: "zones rouges R et R*",
      dispositions: {
        "Projets admis": `${CA_ADMIS_ROUGE} (art. II.2 et II.4)`,
        "Végétation": CA_COUPES("art. II.2 et II.4"),
      },
    },
    B: {
      libelle: "zones bleues (indices G, Eb, A et R)",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements ou constructions hors interdictions, sous les prescriptions de chaque phénomène, cumulatives (art. II.6)",
        "Végétation": CA_COUPES("art. II.6"),
      },
    },
  },
  zones: {
    "R": {
      famille: "R",
      sens: "danger fort : mouvements de terrain de grande ampleur, dont au moins un autre aléa que l'éboulement ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur sauf irrigation contrôlée des cultures ; tous travaux, ouvrages, aménagements ou constructions hors exceptions (art. II.1)",
        "Rejets d'eaux": "Exceptions admises seulement si toutes les eaux (usées, pluviales, de drainage, de vidange de piscine et de bassin) vont aux réseaux collectifs ou, à défaut, à un exutoire hors zone exposée au glissement, à l'affaissement, à l'effondrement, au ravinement ou aux coulées, capable d'absorber le volume rejeté (art. II.2)",
      },
      obligations: [
        "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé (art. II.1)",
        "Les eaux usées, pluviales et de drainage seront évacuées dans les réseaux collectifs ou dans un exutoire hors zone exposée (art. II.2)",
        "Les extensions de bâtiments existants seront limitées à 10 m² de SHON (art. II.2)",
        CA_ERP,
      ],
    },
    "R*": {
      famille: "R",
      sens: "danger fort : éboulement de grande ampleur ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions (art. II.3)",
      },
      obligations: [
        "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé (art. II.3)",
        "Les extensions de bâtiments existants seront limitées à 10 m² de SHON (art. II.4)",
        CA_ERP,
      ],
    },
    "A": caBleue(["affaissement"], [CA_AFFAISSEMENT]),
    "Eb": caBleue(["éboulements (en masse et chutes de blocs)"], [CA_EBOULEMENT]),
    "G": caBleue(["glissement de terrain"], [CA_GLISSEMENT]),
    "GEb": caBleue(["glissement de terrain", "éboulements (en masse et chutes de blocs)"], [CA_GLISSEMENT, CA_EBOULEMENT]),
    "GR": caBleue(["glissement de terrain", "ravinement"], [CA_GLISSEMENT, CA_RAVINEMENT]),
    // « R » du service en zone bleue : indice R de ravinement (titre II, chap. 3).
    "R (zone bleue)": caBleue(["ravinement"], [CA_RAVINEMENT]),
    "NE": zoneBlanche(),
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Colomars, règlement de mars 2012 (approuvé le 19 mars 2012) : titre II, chap. 1 (toutes zones, sans article),
// chap. 2 (zones bleues : G*SRl, art. II.1 et II.2 ; Ep*EbSRl et Ep*Rl, art. II.3 et II.4 ; Ep*Eb, art. II.5 et
// II.6 ; SRl, art. II.7 et II.8), chap. 3 (risque sismique, tout le territoire, sans article) ; titre III, art. III.2.

const CO_COMMUN = RAVINES("titre II, chap. 1");
const CO_SEISME = "Bâtiments, équipements et installations nouveaux soumis depuis le 1er mai 2011 aux règles parasismiques Eurocode 8 (NF EN 1998-1, 1998-3 et 1998-5), les règles PS 92 restant applicables jusqu'au 31 octobre 2012 ; maisons individuelles : règles CP-MI (NF P 06-014 amendée A1) admises (titre II, chap. 3)";
const CO_OBLIGATION_SEISME = "Les bâtiments, équipements et installations nouveaux respecteront les règles parasismiques Eurocode 8, ou les règles CP-MI pour les maisons individuelles (titre II, chap. 3)";
const CO_ADMIS = (art) => `Tous travaux, ouvrages, aménagements ou constructions hors interdictions, sous les prescriptions de l'article ; travaux et coupes de bois conformes aux documents de gestion durable des forêts (${art})`;
const CO_SANS_ETUDE = (cause) => `étude non exigée pour l'entretien courant des constructions existantes (aménagements internes, façades sans modification de structure, toitures), les changements de destination de moins de 100 m² de surface de plancher et les réparations d'un sinistre sans lien avec ${cause}`;
const CO_POINTS = "implantation, fondations, terrassements et surcharges, voies, accès et réseaux et leur contrôle, eaux pluviales de l'unité foncière, chantier";
const CO_REJETS = "rejets d'eaux (usées, pluviales, de drainage, de vidange de piscine ou de bassin) dans les réseaux collectifs ; à défaut, dans un exutoire hors zones G*, capable d'absorber le volume rejeté (fossé ou vallon non érodable, terrain à bonne infiltration) et défini par une étude hydrogéologique et géologique ; bien existant équipé d'un assainissement : diagnostic du dispositif, remplacement admis";
const CO_CUVES = "cuves, citernes et contenants existants de produits polluants, dangereux ou vulnérables (dont les citernes de gaz) protégés contre les chutes de pierres (abri, mise sous terre)";
const CO_OBLIGATIONS_DIVERSES = (art) => `Les canalisations et réservoirs seront étanches et résisteront à des mouvements localisés ; le déboisement sera limité à l'emprise des travaux et les surfaces dénudées seront végétalisées (${art})`;
const CO_OBLIGATION_RECUL = (art) => `Les constructions respecteront un recul d'au moins 3 m des crêtes de berges et des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (${art})`;
const CO_OBLIGATION_ETUDE = (art) => `Les projets nouveaux et les extensions de plus de 15 m² de surface de plancher seront précédés d'une étude géologique et géotechnique ; l'architecte ou un expert agréé en attestera la prise en compte au permis de construire (${art} ; art. I.4, 3°)`;
const CO_OBLIGATION_REJETS = (art) => `Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zones G* défini par une étude hydrogéologique et géologique (${art})`;
const CO_OBLIGATION_CUVES = "Les cuves et citernes existantes de produits polluants ou dangereux, dont les citernes de gaz, seront protégées contre les chutes de pierres (art. III.2)";

const COLOMARS = {
  id: "CO_MT_2008",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Colomars",
  nomCourt: "PPR mouvements de terrain de Colomars",
  approbation: "approuvé le 19 mars 2012",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/25844/216099/file/Reglement.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    G: {
      libelle: "zone bleue G*SRl",
      dispositions: {
        "Nouveaux projets interdits": `Épandage d'eau en surface ou en profondeur lié à des bâtiments nouveaux ; canaux d'irrigation, sauf ceux d'étanchéité absolue liés à une exploitation agricole ; ${SURCHARGE} ; ${DESTABILISATION} (art. II.1)`,
        "Projets admis": CO_ADMIS("art. II.2"),
        "Étude géotechnique": `Projets nouveaux et extensions de plus de 15 m² de surface de plancher : étude géologique et géotechnique préalable précisant les aléas G*, S et Rl au droit du projet ; ${CO_POINTS} ; ${CO_SANS_ETUDE("un glissement de terrain")} (art. II.2, 1°)`,
        "Stabilité et parades": "Projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.2, 1°)",
        "Rejets d'eaux": "Rejets d'eaux (usées, pluviales, de drainage, de vidange de piscine ou de bassin) dans les réseaux collectifs ; à défaut, dans un secteur à plan de masse du PLU, fossés aériens collectifs souples et étanches définis par une étude de la commune (étude géotechnique G12, pluie centennale), étanchéité contrôlée tous les 5 ans au plus ; sinon, exutoire hors zones G* capable d'absorber le volume rejeté, défini par une étude hydrogéologique et géologique ; bien existant équipé d'un assainissement : diagnostic du dispositif, remplacement admis (art. II.2, 2°)",
        "Implantation": `${cap(RECUL)} ; couloirs naturels des ravines et vallons préservés (art. II.2, 3°)`,
        "Accès, réseaux et terrassements": `${cap(ACCES)} ; ${ETANCHEITE} (art. II.2, 3°) ; ${CO_COMMUN.charAt(0).toLowerCase()}${CO_COMMUN.slice(1)}`,
        "Végétation": `${cap(DEBOISEMENT)} (art. II.2, 3°)`,
        "Stockages": `${cap(CAMPING)} (art. II.2, 3°)`,
        "Séisme": CO_SEISME,
      },
    },
    EP: {
      libelle: "zones bleues Ep*EbSRl et Ep*Rl",
      dispositions: {
        "Nouveaux projets interdits": `${cap(LOISIRS)}, création ou extension de terrains de camping et de caravaning ; ${SURCHARGE} ; ${DESTABILISATION} (art. II.3)`,
        "Projets admis": CO_ADMIS("art. II.4"),
        "Étude géotechnique": `Projets nouveaux et extensions de plus de 15 m² de surface de plancher : étude géologique et géotechnique préalable précisant les aléas Ep*, Eb, S et Rl au droit du projet ; risque d'atteinte par les éboulements, ${CO_POINTS}, parades ou renforcement structurel de la construction ; ${CO_SANS_ETUDE("une chute de blocs ou de pierres")} (art. II.4, 1°)`,
        "Stabilité et parades": "Projet précisant le risque d'atteinte par les éboulements et les parades mises en œuvre, et adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.4, 1°)",
        "Rejets d'eaux": `${cap(CO_REJETS)} (art. II.4, 2°)`,
        "Implantation": `${cap(RECUL)} (art. II.4, 1° et 3°)`,
        "Accès, réseaux et terrassements": `${cap(ACCES)} ; ${ETANCHEITE} (art. II.4, 3°) ; ${CO_COMMUN.charAt(0).toLowerCase()}${CO_COMMUN.slice(1)}`,
        "Végétation": `${cap(DEBOISEMENT)} (art. II.4, 3°)`,
        "Stockages": `${cap(ABRI)} (art. II.4, 1°) ; ${CO_CUVES} (art. III.2)`,
        "Séisme": CO_SEISME,
      },
    },
    EE: {
      libelle: "zone bleue Ep*Eb",
      dispositions: {
        "Nouveaux projets interdits": `${cap(LOISIRS)}, création ou extension de terrains de camping et de caravaning (art. II.5)`,
        "Projets admis": CO_ADMIS("art. II.6"),
        "Étude géotechnique": `Étude géotechnique préalable précisant l'aléa éboulement de pierres et de blocs au droit du projet et les parades, voire les adaptations de la construction (renforcement structurel) ; ${CO_SANS_ETUDE("une chute de blocs ou de pierres")} (art. II.6)`,
        "Stabilité et parades": "Projet précisant le risque d'atteinte par les éboulements et les parades mises en œuvre (art. II.6)",
        "Implantation": `${cap(RECUL)} (art. II.6)`,
        "Accès, réseaux et terrassements": CO_COMMUN,
        "Stockages": `${cap(ABRI)} (art. II.6) ; ${CO_CUVES} (art. III.2)`,
        "Séisme": CO_SEISME,
      },
    },
    S: {
      libelle: "zone bleue SRl",
      dispositions: {
        "Nouveaux projets interdits": `${cap(SURCHARGE)} ; ${DESTABILISATION} (art. II.7)`,
        "Projets admis": CO_ADMIS("art. II.8"),
        "Étude géotechnique": `Projets nouveaux et extensions de plus de 15 m² de surface de plancher : étude géologique et géotechnique préalable précisant les aléas de reptation (S) et de ravinement léger (Rl) au droit du projet ; ${CO_POINTS} ; ${CO_SANS_ETUDE("un glissement de terrain")} (art. II.8, 1°)`,
        "Stabilité et parades": "Projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.8, 1°)",
        "Rejets d'eaux": `${cap(CO_REJETS)} (art. II.8, 2°)`,
        "Implantation": `${cap(RECUL)} (art. II.8, 3°)`,
        "Accès, réseaux et terrassements": `${cap(ACCES)} ; ${ETANCHEITE} (art. II.8, 3°) ; ${CO_COMMUN.charAt(0).toLowerCase()}${CO_COMMUN.slice(1)}`,
        "Végétation": `${cap(DEBOISEMENT)} (art. II.8, 3°)`,
        "Stockages": `${cap(CAMPING)} (art. II.8, 3°)`,
        "Séisme": CO_SEISME,
      },
    },
  },
  zones: {
    "G*SRl": {
      famille: "G",
      sens: "danger limité (zone bleue*, risque modéré) : glissement de terrain d'aléa fort (niveau 4 ou 5), reptation et ravinement léger ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        "Aucun épandage d'eau lié à un bâtiment nouveau, aucun dépôt en surcharge ni aucune action déstabilisant le sol ne sera réalisé (art. II.1)",
        CO_OBLIGATION_ETUDE("art. II.2, 1°"),
        "Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.2, 1°)",
        "Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs, dans un système de fossés aériens conforme à l'étude communale ou dans un exutoire hors zones G* défini par une étude hydrogéologique et géologique (art. II.2, 2°)",
        CO_OBLIGATION_RECUL("art. II.2, 3°"),
        CO_OBLIGATIONS_DIVERSES("art. II.2, 3°"),
        CO_OBLIGATION_SEISME,
      ],
    },
    "Ep*EbSRl": {
      famille: "EP",
      sens: "danger limité (zone bleue*, risque modéré) : éboulements de pierres d'aléa fort (niveau 4 ou 5), chutes de blocs, reptation et ravinement léger ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        CO_OBLIGATION_ETUDE("art. II.4, 1°"),
        "Le projet précisera le risque d'atteinte par les éboulements et les parades retenues, et sera adapté à la nature du terrain (art. II.4, 1°)",
        CO_OBLIGATION_REJETS("art. II.4, 2°"),
        CO_OBLIGATION_RECUL("art. II.4, 1° et 3°"),
        CO_OBLIGATIONS_DIVERSES("art. II.4, 3°"),
        CO_OBLIGATION_CUVES,
        CO_OBLIGATION_SEISME,
      ],
    },
    "Ep*Rl": {
      famille: "EP",
      sens: "danger limité (zone bleue*, risque modéré) : éboulements de pierres d'aléa fort (niveau 4 ou 5) et ravinement léger ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        CO_OBLIGATION_ETUDE("art. II.4, 1°"),
        "Le projet précisera le risque d'atteinte par les éboulements et les parades retenues, et sera adapté à la nature du terrain (art. II.4, 1°)",
        CO_OBLIGATION_REJETS("art. II.4, 2°"),
        CO_OBLIGATION_RECUL("art. II.4, 1° et 3°"),
        CO_OBLIGATIONS_DIVERSES("art. II.4, 3°"),
        CO_OBLIGATION_CUVES,
        CO_OBLIGATION_SEISME,
      ],
    },
    "Ep*Eb": {
      famille: "EE",
      sens: "danger limité (zone bleue*, risque modéré) : éboulements de pierres d'aléa fort (niveau 4 ou 5) et chutes de blocs ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        "Le projet précisera le risque d'atteinte par les éboulements et les parades retenues, sur la base d'une étude géotechnique préalable (art. II.6)",
        "Les produits dangereux ou polluants seront stockés à l'abri des impacts (art. II.6)",
        CO_OBLIGATION_RECUL("art. II.6"),
        CO_OBLIGATION_CUVES,
        CO_OBLIGATION_SEISME,
      ],
    },
    "SRl": {
      famille: "S",
      sens: "danger limité : reptation et ravinement léger d'aléa faible à moyen (niveau 1 à 3) ; constructible sous prescriptions",
      dispositions: {},
      obligations: [
        CO_OBLIGATION_ETUDE("art. II.8, 1°"),
        "Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.8, 1°)",
        CO_OBLIGATION_REJETS("art. II.8, 2°"),
        CO_OBLIGATION_RECUL("art. II.8, 3°"),
        CO_OBLIGATIONS_DIVERSES("art. II.8, 3°"),
        CO_OBLIGATION_SEISME,
      ],
    },
    "NE": zoneBlanche(" ; le règlement soumet tout le territoire communal aux règles parasismiques (titre II, chap. 3)"),
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Carros, règlement approuvé le 21 juin 2001 : titre II, chap. 1 (zone rouge, art. II.1 et II.2), chap. 2 (zone
// bleue, art. II.3 et II.4 : x.1 glissement G, x.2 éboulement en masse et chute de blocs Eb, x.3 effondrement E,
// x.4 ravinement R ; risque sismique, tout le territoire, art. II.5 et II.6).

const CR_SEISME = "Tous bâtiments, équipements et installations admis sous réserve des règles parasismiques PS 92, avec le coefficient d'amplitude R de l'annexe selon la carte des effets de site (pièce n° 3) ; maisons individuelles (un étage au plus et un comble ou une terrasse) : règles PS-MI 89 révisées 92 admises à la place (art. II.6)";
const CR_OBLIGATION_SEISME = "Les bâtiments, équipements et installations respecteront les règles parasismiques PS 92 avec le coefficient d'amplitude de l'annexe, ou les règles PS-MI 89 révisées 92 pour les maisons individuelles (art. II.6)";

const CR_GLISSEMENT = {
  nom: "glissement",
  dispositions: {
    "Nouveaux projets interdits": `${cap(DESTABILISATION)}, ${SURCHARGE}, épandage d'eau en surface ou en profondeur sauf irrigation contrôlée des cultures (art. II.3.1)`,
    "Stabilité et parades": "Projet adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.4.1)",
    "Rejets d'eaux": "Eaux usées, pluviales et de drainage évacuées dans les réseaux collectifs ou dans un exutoire adapté (art. II.4.1)",
    "Végétation": "Déboisement limité à l'emprise des travaux (art. II.4.1)",
  },
  obligations: [
    "Le projet sera adapté à la nature du terrain pour respecter sa stabilité précaire (art. II.4.1)",
    "Les eaux usées, pluviales et de drainage seront évacuées dans les réseaux collectifs ou dans un exutoire adapté, et le déboisement sera limité à l'emprise des travaux (art. II.4.1)",
  ],
};
const CR_EBOULEMENT = {
  nom: "éboulement",
  dispositions: {
    "Nouveaux projets interdits": `Terrains de camping et de caravaning, ${LOISIRS} (art. II.3.2)`,
    "Stabilité et parades": "Projet tenant compte du risque d'atteinte par les éboulements et adapté en conséquence (art. II.4.2)",
  },
  obligations: [
    "Le projet tiendra compte du risque d'atteinte par les éboulements et sera adapté en conséquence (art. II.4.2)",
  ],
};
const CR_EFFONDREMENT = {
  nom: "effondrement",
  dispositions: {
    "Nouveaux projets interdits": "Épandage d'eau en surface ou en profondeur sauf irrigation contrôlée des cultures, pompage dans les nappes (art. II.3.3)",
    "Stabilité et parades": "Projet tenant compte de la présence éventuelle de cavités et adapté en conséquence (art. II.4.3)",
    "Rejets d'eaux": "Eaux usées, pluviales et de drainage évacuées dans les réseaux collectifs ou dans un exutoire adapté (art. II.4.3)",
  },
  obligations: [
    "Le projet tiendra compte de la présence éventuelle de cavités et sera adapté en conséquence (art. II.4.3)",
    "Les eaux usées, pluviales et de drainage seront évacuées dans les réseaux collectifs ou dans un exutoire adapté (art. II.4.3)",
  ],
};
const CR_RAVINEMENT = {
  nom: "ravinement",
  dispositions: {
    "Nouveaux projets interdits": "Épandage d'eau à la surface du sol sauf irrigation contrôlée des cultures (art. II.3.4)",
    "Rejets d'eaux": "Eaux usées, pluviales et de drainage évacuées dans les réseaux collectifs ou dans un exutoire non érodable (art. II.4.4)",
    "Implantation": "Couloirs naturels des ravines et vallons préservés (art. II.4.4)",
    "Végétation": "Surfaces dénudées végétalisées, déboisement limité à l'emprise des projets (art. II.4.4)",
  },
  obligations: [
    "Les eaux usées, pluviales et de drainage seront évacuées dans les réseaux collectifs ou dans un exutoire non érodable (art. II.4.4)",
    "Les surfaces dénudées seront végétalisées et les couloirs naturels des ravines et vallons seront préservés (art. II.4.4)",
  ],
};
const crBleue = (phenomenes, blocs) => zoneComposee("B", sensBleu(phenomenes), blocs, [CR_OBLIGATION_SEISME]);

const CARROS = {
  id: "CR_MT_1999",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain et de séisme de Carros",
  nomCourt: "PPR mouvements de terrain de Carros",
  approbation: "approuvé le 21 juin 2001",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/25569/214430/file/Reglement.pdf",
  sujets: SUJETS_MVT_SEISME,
  familles: {
    R: { libelle: "zone rouge", dispositions: { "Séisme": CR_SEISME } },
    B: {
      libelle: "zones bleues (indices G, Eb, E et R)",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements ou constructions hors interdictions, sous les prescriptions de chaque phénomène, cumulatives (art. II.4)",
        "Séisme": CR_SEISME,
      },
    },
  },
  zones: {
    "R": {
      famille: "R",
      sens: "danger fort : mouvements de terrain de grande ampleur, sans parade possible à l'échelle des unités foncières ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions (art. II.1)",
        "Projets admis": "Sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : entretien courant des bâtiments existants, extensions limitées à 10 m² de SHON et nécessaires à des mises aux normes d'habitabilité et de sécurité, changements de destination, réparations d'un bâtiment sinistré ; sans occupation humaine permanente : annexes des habitations existantes (garages, bassins, piscines), constructions agricoles ou forestières, carrières et leurs installations ; infrastructures publiques de transport (hors aires de stationnement) et réseaux techniques ; aménagements d'accès aux bâtiments existants ; travaux et ouvrages réduisant les risques (art. II.2)",
      },
      obligations: [
        "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé (art. II.1)",
        "Les extensions de bâtiments existants seront limitées à 10 m² de SHON et réservées aux mises aux normes d'habitabilité et de sécurité (art. II.2)",
        CR_OBLIGATION_SEISME,
      ],
    },
    "E": crBleue(["effondrement"], [CR_EFFONDREMENT]),
    "Eb": crBleue(["éboulements (en masse et chutes de blocs)"], [CR_EBOULEMENT]),
    "EbR": crBleue(["éboulements (en masse et chutes de blocs)", "ravinement"], [CR_EBOULEMENT, CR_RAVINEMENT]),
    "G": crBleue(["glissement de terrain"], [CR_GLISSEMENT]),
    "RG": crBleue(["ravinement", "glissement de terrain"], [CR_RAVINEMENT, CR_GLISSEMENT]),
    // « R » du service en zone bleue : indice R de ravinement (titre II, chap. 2).
    "R (zone bleue)": crBleue(["ravinement"], [CR_RAVINEMENT]),
    "NE": zoneBlanche(" ; le règlement soumet tout le territoire communal aux règles parasismiques (art. II.6)"),
  },
};

/** Fiches des documents mouvements de terrain, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [ASPREMONT, BEAULIEU, CAP_D_AIL, COLOMARS, CARROS];
