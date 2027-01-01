// Fiches des PPR avalanches de Saint-Étienne-de-Tinée, d'Isola et de Saint-Dalmas-le-Selvage (sous-couche 0 du
// service PPR), rédigées à partir des règlements publiés par la préfecture ; modèle et usage : app/reglements.js et
// app/reglements-inondation.js. Résumés des titres II et III (projets nouveaux et extensions) et des obligations du
// titre IV à la charge des propriétaires ou ayants droit ; les mesures à la charge des collectivités restent au
// règlement.
//
// Les trois règlements suivent le modèle RTM de la DDE : titre II (implantation, façades exposées, hauteur H,
// toitures, cheminées), titre III (zone rouge, bleue, jaune d'aléa maximal vraisemblable, verte assimilée à la
// rouge), titre IV (prévention, protection, sauvegarde). Dans le service, le nom « A » désigne la zone bleue et le
// nom « B » la zone jaune ; à Saint-Étienne-de-Tinée, « AMV » désigne aussi la zone jaune. HZ et NE ne sont pas
// définis par les règlements : codes absents.
//
// Saint-Étienne-de-Tinée (06DDTM20060052, identifiant de la DDTM) : règlement « relatifs aux phénomènes
// avalancheux » de juillet 2007, commune 06120, prescription du 11 janvier 2006 ; zones R, A (bleue), B (jaune, AMV)
// et V, comme dans le service. Chapitre 3 : art. III-5 et III-6 (le sommaire dit III.3 et III.4) ; l'art. III-6 renvoie
// à un « article III-2.3 » absent. Chapitre 4 (zone verte) : articles numérotés III.3.1 et III.3.2, comme la zone
// bleue ; cités « chap. 4, art. III.3.1 ».
// Saint-Dalmas-le-Selvage : scan en partie abîmé (police décalée) ; chiffres perdus dans l'extraction et lus dans le
// texte OCR (corpus/ppr/av/SD_AV_2002-ocr.md) : art. II.3 (avec aérosol : 30 kPa sur 4 m, 10 kPa sur les autres
// façades et toiture), art. III.2.1 (31 mai), art. III.2.2 (10 kPa) et art. IV.1 (2 ans). L'art. III.2.2 renvoie à un « article III-3 »
// pour les interdictions de la zone bleue (art. III.2.1). La zone jaune n'a pas de numéro d'article.

const SUJETS_AVA = ["Nouveaux projets interdits", "Projets admis", "Étude et renforcement des façades", "Ouvertures et accès", "Établissements recevant du public", "Camping et stationnement", "Forêt et protections"];

const BLANCHE = { famille: null, sens: "zone non exposée aux avalanches (zone blanche du PPR)", dispositions: {}, obligations: [] };
const ABSENTE = { famille: null, sens: "code du service PPR absent du règlement ; zone à vérifier sur le plan de zonage", dispositions: {}, obligations: [] };

/** Dispositions réunies sujet par sujet, séparées par des points-virgules, dans l'ordre des arguments. */
function fusion(...listes) {
  const d = {};
  for (const l of listes) for (const [s, t] of Object.entries(l)) d[s] = d[s] ? `${d[s]} ; ${t.charAt(0).toLowerCase()}${t.slice(1)}` : t;
  return d;
}

// Titre II, identique dans les trois règlements (art. II.1 à II.5).
const T2_FACADES = "Règles du titre II : implantation, forme et orientation des bâtiments sans aggraver les risques sur les propriétés voisines et selon le sens de propagation de l'avalanche (art. II.1) ; façades directement exposées (angle aigu avec l'axe d'écoulement) sans redans ni angles rentrants ; plusieurs directions de propagation : dispositions les plus contraignantes pour chacune (art. II.2) ; hauteur H à renforcer comptée depuis le terrain naturel, pris à la cote du terrain environnant dans les petits thalwegs et cuvettes (art. II.3) ; débords de toiture à éviter, sinon renforcés contre l'arrachement ou isolés par une ligne de rupture au droit de la façade ; cheminées du côté abrité ou protégées par une gaine renforcée (art. II.4 et II.5)";
const T2_OUVERTURES = "Entrées sur les façades les moins exposées ou, à défaut, résistant aux surpressions et dépressions définies ; issue de secours accessible en permanence, quelles que soient les conditions nivo-météorologiques ; principales pièces habitables sur les façades les moins exposées (art. II.2)";
const OBL_T2_FACADES = "Les façades directement exposées ne devront pas avoir de redans ni d'angles rentrants ; les débords de toiture nécessaires seront renforcés contre l'arrachement ou isolés par une ligne de rupture au droit de la façade ; les cheminées seront placées du côté abrité ou protégées par une gaine renforcée (art. II.2, II.4 et II.5)";
const OBL_T2_OUVERTURES = "Les entrées seront aménagées sur les façades les moins exposées ou devront résister aux surpressions et dépressions définies ; une issue de secours devra rester accessible en permanence ; les principales pièces habitables seront situées sur les façades les moins exposées (art. II.2)";

// Extensions admises en zone rouge (même règle dans les trois règlements).
const EXT_ROUGE = "Extensions : façades, ouvertures et toitures directement exposées résistant sur toute leur hauteur à 30 kPa en surpression ou dépression, dans le sens d'écoulement moyen de l'avalanche ; autres façades, toitures et ouvertures : 10 kPa sur toute leur hauteur";
const OBL_EXT_ROUGE = (ref) => `Les façades, ouvertures et toitures directement exposées d'une extension devront résister sur toute leur hauteur à des surpressions ou dépressions de 30 kPa dans le sens d'écoulement moyen de l'avalanche, et les autres à 10 kPa (${ref})`;

// Zone bleue de Saint-Étienne-de-Tinée et d'Isola (art. III-3 et III-4, rédaction identique).
const BLEUE_ET_IS = {
  "Nouveaux projets interdits": "Habitations légères de loisirs ; dépôts de matériaux pouvant être transportés par une avalanche ; aires de camping et de caravaning et parkings nécessaires à leur fonctionnement du 1er novembre au 31 mai (art. III.3)",
  "Projets admis": "Toutes occupations et utilisations du sol hors celles interdites à l'art. III.3, sans aggraver les risques sur les propriétés voisines ni en créer de nouveaux, dans le respect du titre II et des prescriptions de l'art. III.4 ; stockage de produits polluants à l'abri d'enceintes protégées (art. III.4)",
  "Étude et renforcement des façades": "Pour toute construction, étude préalable définissant l'adaptation du projet au site (contraintes de l'avalanche de référence, implantation des bâtiments), par renforcement structurel ou par un ouvrage protégeant la parcelle ; à défaut d'étude, façades et toitures directement exposées résistant, sur H = 4 m, en tout point comme dans leur globalité, à une pression dynamique de 30 kPa et, au-delà de H = 4 m, à 5 kPa, dans le sens de l'écoulement ; autres façades et toitures : au moins 3 kPa en surpression ou dépression perpendiculaire ; ouvrages élevés (H ≥ 8 m) : étude particulière de l'effet aérosol (art. III.4)",
  "Ouvertures et accès": T2_OUVERTURES,
  "Camping et stationnement": "Aires de camping et de caravaning et parkings nécessaires à leur fonctionnement interdits du 1er novembre au 31 mai (art. III.3)",
};
const OBL_BLEUE_ET_IS = [
  "Toute construction fera l'objet d'une étude préalable d'adaptation au site, réalisée par renforcement structurel ou par un ouvrage protégeant la parcelle (art. III.4)",
  "À défaut d'étude, les façades et toitures directement exposées devront résister à une pression dynamique de 30 kPa sur H = 4 m, en tout point comme dans leur globalité, et à 5 kPa au-delà, dans le sens de l'écoulement ; les autres façades et toitures devront résister à 3 kPa au moins (art. III.4)",
  "Un ouvrage élevé (H ≥ 8 m) fera l'objet d'une étude particulière prenant en compte l'effet aérosol (art. III.4)",
  "Le stockage de produits polluants se fera à l'abri d'enceintes protégées (art. III.4)",
];

// Gestion forestière des zones vertes (Saint-Étienne-de-Tinée, chap. 4 ; Saint-Dalmas-le-Selvage, III-3).
const FORET_INTERDITS = "interdits : défrichement ; coupes à blanc de plus de 50 ares d'un seul tenant et de 50 m de longueur comptée dans le sens de la pente, sauf largeur inférieure à 15 m ; coupes au ras du sol, le trait de scie à plus de 1 m du sol";
const FORET_PRESCRIPTIONS = "peuplements résineux : favoriser d'autres mélanges que le mélèze, au moins 20 % de pieds feuillus ; trouées naturelles de plus de 50 ares : abandon sur place d'au moins 50 % des bois";
const OBL_FORET = (refI, refP) => [
  `Aucun défrichement ne sera réalisé ; les coupes à blanc ne dépasseront pas 50 ares d'un seul tenant et 50 m de longueur dans le sens de la pente, sauf largeur inférieure à 15 m (${refI})`,
  `Le trait de scie des coupes devra se situer à plus d'un mètre du sol (${refI})`,
  `Les peuplements résineux comporteront au moins 20 % de pieds feuillus, d'autres mélanges que le mélèze étant favorisés (${refP})`,
  `Dans les trouées naturelles de plus de 50 ares, au moins 50 % des bois seront abandonnés sur place (${refP})`,
];

// ---------------------------------------------------------------------------------------------------------------
// Saint-Étienne-de-Tinée : arrêté du 31 juillet 2007 (« Nice, le 31 JUIL. 2007 »), approuvant ensemble les PPR
// mouvements de terrain, inondations et avalanches ; page de garde « APPROBATION DU PPR : 3 1 JUIL. 2007 ».

const ET_ROUGE = {
  "Nouveaux projets interdits": "Tous travaux, ouvrages ou aménagements, notamment la reconstruction après destruction par une avalanche, hors ceux admis à l'art. III.2 (art. III.1)",
  "Projets admis": "Extensions limitées à 15 m² de surface hors œuvre nette, travaux d'entretien et de gestion courants des constructions et installations antérieures au plan, changements de destination, réparations d'un bâtiment partiellement sinistré, sans aggraver les risques ni augmenter significativement le nombre de personnes exposées ; annexes des habitations sans occupation humaine permanente ni aggravation des risques ; travaux et aménagements réduisant les risques ; utilisations agricoles traditionnelles sans construction (parc, prairie de fauche, culture, gestion forestière) ; infrastructures de services publics et équipements nécessaires à leur exploitation, hors aires de stationnement, à vulnérabilité restreinte et avec des dispositions du maître d'ouvrage adaptées au phénomène ; terrains de sport ou de loisirs sans hébergement, à vulnérabilité restreinte, les gares de départ ou d'arrivée des remontées mécaniques et les aires d'attente étant hors des zones rouges ; aménagements d'accès aux bâtiments existants sans aggraver les risques (art. III.2)",
  "Étude et renforcement des façades": `${EXT_ROUGE} (art. III.2) ; ${T2_FACADES.charAt(0).toLowerCase()}${T2_FACADES.slice(1)}`,
  "Ouvertures et accès": `${T2_OUVERTURES} ; aménagements d'accès aux bâtiments existants admis sans aggraver les risques (art. III.2)`,
  "Établissements recevant du public": "Changement de destination interdit vers un établissement recevant du public de type J (personnes âgées et handicapées), R (enseignement, colonies de vacances), S (bibliothèques, centres de documentation) ou U (sanitaire), quelle que soit la catégorie (art. III.2)",
  "Camping et stationnement": "Aires de camping et de caravaning et parkings liés à leur fonctionnement admis du 1er juin au 31 octobre ; aires de stationnement exclues des infrastructures de services publics admises (art. III.2)",
};
const ET_BLEUE = fusion(BLEUE_ET_IS, { "Étude et renforcement des façades": T2_FACADES });
// Titre IV : ouvrages de protection (tous propriétaires), zones rouges et bleues, ERP des zones rouge, bleue et jaune.
const ET_IV_RB = {
  "Étude et renforcement des façades": "Bâtiments existants : renforcement de la totalité des façades exposées recommandé (art. IV.2)",
  "Ouvertures et accès": "Bâtiments existants : volets protecteurs devant les ouvertures exposées ou suppression de ces ouvertures (art. IV.1) ; protection des accès recommandée (art. IV.2)",
  "Établissements recevant du public": "Établissements existants : conditions d'alerte et de mise en sécurité des personnes dans les bâtiments et à leurs abords immédiats définies dans un délai de 1 an (art. IV.1) ; espace de confinement recommandé pour les bâtiments (art. IV.2)",
  "Forêt et protections": "Entretien permanent des ouvrages de protection existants ou mis en place ; élagage des arbres de plus de 8 m de hauteur ; installations contenant des produits polluants mises en sécurité dans un délai de 2 ans ; obligations levées si le coût des études et travaux dépasse 10 % de la valeur vénale du bien exposé (art. IV.1) ; recommandés : travaux de protection des secteurs habités, regroupement de bâtiments se protégeant mutuellement et protégeant les zones de circulation et de stationnement (art. IV.2)",
};
const ET_JAUNE = {
  "Nouveaux projets interdits": "Équipements publics nécessaires à la gestion des périodes à haut risque d'avalanche (centre de secours, centre de gestion de crise, hôpitaux, héliport) (art. III.5)",
  "Projets admis": "Toutes occupations et utilisations du sol hors celles interdites ; le texte renvoie à un article III-2.3 absent du règlement, l'interdiction de la zone étant à l'art. III-5 (art. III.6)",
  "Établissements recevant du public": "Tout nouvel établissement recevant du public prévoit une zone de confinement sécurisée (art. III.6) ; établissements existants : conditions d'alerte et de mise en sécurité des personnes définies dans un délai de 1 an (art. IV.1)",
  "Forêt et protections": "Entretien permanent des ouvrages de protection existants ou mis en place (art. IV.1)",
};
const ET_OBL_IV_RB = [
  "Les ouvrages de protection existants ou mis en place seront entretenus en permanence (art. IV.1)",
  "Les installations contenant des produits polluants seront mises en sécurité dans un délai de 2 ans à compter de l'approbation du plan (art. IV.1)",
  "Un établissement recevant du public définira dans un délai de 1 an les conditions d'alerte et de mise en sécurité des personnes présentes dans les bâtiments ou circulant à leurs abords immédiats (art. IV.1)",
  "Les bâtiments seront équipés de volets protecteurs devant les ouvertures exposées, ou ces ouvertures seront supprimées, et les arbres de plus de 8 m de hauteur seront élagués, sauf si le coût des études et travaux dépasse 10 % de la valeur vénale du bien exposé (art. IV.1)",
];
const ET_OBL_ROUGE = [
  "Aucun travail, ouvrage ou aménagement ne sera réalisé hors des exceptions de l'art. III.2, ni aucune reconstruction après destruction par une avalanche (art. III.1)",
  OBL_EXT_ROUGE("art. III.2"),
  OBL_T2_OUVERTURES,
  OBL_T2_FACADES,
];

const SAINT_ETIENNE = {
  id: "06DDTM20060052",
  nom: "Plan de prévention des risques naturels prévisibles relatifs aux phénomènes avalancheux de Saint-Étienne-de-Tinée",
  nomCourt: "PPR avalanches de Saint-Étienne-de-Tinée",
  approbation: "approuvé le 31 juillet 2007",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27547/226454/file/Reglement.pdf",
  sujets: SUJETS_AVA,
  familles: {
    R: { libelle: "zone rouge", dispositions: {} },
    B: { libelle: "zone bleue", dispositions: {} },
    J: { libelle: "zone jaune", dispositions: {} },
    V: { libelle: "zone verte", dispositions: {} },
  },
  zones: {
    R: {
      famille: "R",
      sens: "risque fort : avalanches d'aléa modéré à élevé (art. I.2), sans mesure de protection individuelle efficace et économiquement acceptable ; inconstructible sauf exceptions",
      dispositions: fusion(ET_ROUGE, ET_IV_RB),
      obligations: [...ET_OBL_ROUGE, ...ET_OBL_IV_RB],
    },
    A: {
      famille: "B",
      sens: "risque modéré : avalanches d'aléa faible à modéré (zone bleue « A », art. I.2), à risques admissibles moyennant des mesures de protection appropriées ; constructible sous prescriptions",
      dispositions: fusion(ET_BLEUE, ET_IV_RB),
      obligations: [...OBL_BLEUE_ET_IS, OBL_T2_OUVERTURES, OBL_T2_FACADES, ...ET_OBL_IV_RB],
    },
    B: {
      famille: "J",
      sens: "zone jaune « B » d'aléa maximal vraisemblable (art. I.2), destinée à faciliter la prévention, la protection et la sauvegarde des personnes ; constructible, sauf équipements publics de gestion des périodes à haut risque",
      dispositions: ET_JAUNE,
      obligations: [
        "Aucun équipement public nécessaire à la gestion des périodes à haut risque d'avalanche (centre de secours, centre de gestion de crise, hôpitaux, héliport) ne sera implanté dans la zone (art. III.5)",
        "Tout nouvel établissement recevant du public devra prévoir une zone de confinement sécurisée (art. III.6)",
        ET_OBL_IV_RB[2],
        ET_OBL_IV_RB[0],
      ],
    },
    AMV: {
      famille: "J",
      sens: "zone jaune d'aléa maximal vraisemblable (nom du service « AMV » ; zone « B » du règlement, art. I.2), destinée à faciliter la prévention, la protection et la sauvegarde des personnes ; constructible, sauf équipements publics de gestion des périodes à haut risque",
      dispositions: ET_JAUNE,
      obligations: [
        "Aucun équipement public nécessaire à la gestion des périodes à haut risque d'avalanche (centre de secours, centre de gestion de crise, hôpitaux, héliport) ne sera implanté dans la zone (art. III.5)",
        "Tout nouvel établissement recevant du public devra prévoir une zone de confinement sécurisée (art. III.6)",
        ET_OBL_IV_RB[2],
        ET_OBL_IV_RB[0],
      ],
    },
    V: {
      famille: "V",
      sens: "zone verte de précaution, non directement exposée (art. I.2) ; pour les espaces naturels, assimilée à la zone rouge, dont le règlement s'applique avec des mesures de gestion forestière (chap. 4) ; inconstructible sauf exceptions",
      dispositions: fusion(ET_ROUGE, {
        "Forêt et protections": `Règlement de la zone rouge applicable ; ${FORET_INTERDITS} (chap. 4, art. III.3.1) ; admis avec prescriptions : ${FORET_PRESCRIPTIONS} (chap. 4, art. III.3.2)`,
      }),
      obligations: [
        ...ET_OBL_ROUGE,
        ...OBL_FORET("chap. 4, art. III.3.1", "chap. 4, art. III.3.2").slice(0, 2),
        "Au titre des autorisations avec prescriptions, d'autres mélanges que le mélèze seront favorisés dans les peuplements résineux, avec au moins 20 % de pieds feuillus (chap. 4, art. III.3.2)",
        "Au titre des autorisations avec prescriptions, au moins 50 % des bois seront abandonnés sur place dans les trouées naturelles de plus de 50 ares (chap. 4, art. III.3.2)",
      ],
    },
    HZ: ABSENTE,
    NR: BLANCHE,
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Isola : volet avalanches du PPR multirisque (mouvements de terrain, crues torrentielles, avalanches : trois
// règlements). L'arrêté du corpus n'a pas sa date de signature : date lue sur la page de garde (« 1 2 JAN. 2006 »),
// comme pour le PPR inondation (IS_IN_2001). Titre IV sans zone précisée pour les propriétaires : repris dans les
// zones rouge, bleue et jaune.

const IS_ROUGE = {
  "Nouveaux projets interdits": "Tous travaux, ouvrages ou aménagements hors ceux admis à l'art. III.2 ; création d'une voie d'accès sous maîtrise d'ouvrage privée à une zone d'urbanisation nouvelle (art. III.1)",
  "Projets admis": "Extensions limitées à 15 m² de surface hors œuvre nette, travaux d'entretien et de gestion courants des constructions et installations existantes, changements de destination, réparations d'un bâtiment sinistré, sans aggraver les risques ni augmenter significativement le nombre de personnes exposées ; reconstruction d'un bâtiment d'activité sinistré par un aléa non naturel, pour une activité identique, sans aggraver les risques, en créer de nouveaux ni augmenter significativement le nombre de personnes exposées, seuls les locaux d'activité d'un bâtiment à usages multiples pouvant être reconstruits ; annexes des habitations sans occupation humaine permanente ni aggravation des risques ; constructions et installations directement liées à l'exploitation agricole, forestière ou piscicole ; infrastructures de services publics, hors aires de stationnement, à vulnérabilité restreinte et avec des dispositions du maître d'ouvrage adaptées au phénomène ; équipements, locaux et ouvrages techniques des services publics répondant à une nécessité technique, économique ou environnementale, à vulnérabilité restreinte et adaptés au phénomène ; travaux et aménagements réduisant les risques ; terrains de sport ou de loisirs sans hébergement, à vulnérabilité restreinte, les gares de départ ou d'arrivée des remontées mécaniques et les aires d'attente étant hors des zones rouges (art. III.2)",
  "Étude et renforcement des façades": `${EXT_ROUGE} (art. III.2) ; ${T2_FACADES.charAt(0).toLowerCase()}${T2_FACADES.slice(1)}`,
  "Ouvertures et accès": `${T2_OUVERTURES} ; voie d'accès privée à une zone d'urbanisation nouvelle admise seulement si la parcelle est desservie par une voie publique existante et si une étude définit les ouvrages ou procédures contre les risques de l'accès, en place au plus tard à l'achèvement des travaux du bâtiment (art. III.1) ; aménagements d'accès aux bâtiments existants admis sans aggraver les risques (art. III.2)`,
  "Camping et stationnement": "Aires de camping et de caravaning et parkings liés à leur fonctionnement admis du 1er juin au 31 octobre ; aires de stationnement exclues des infrastructures de services publics admises (art. III.2)",
};
const IS_BLEUE = fusion(BLEUE_ET_IS, { "Étude et renforcement des façades": T2_FACADES });
// Le titre IV ne précise aucune zone pour les propriétaires : mention « zone non précisée » dans chaque texte.
const IS_IV = {
  "Étude et renforcement des façades": "Bâtiments existants (titre IV, zone non précisée par le règlement) : mise en sécurité (volets protecteurs, renforcement des façades exposées, sécurisation des accès ou création d'accès sur les secteurs non exposés, espace de confinement) (art. IV.1)",
  "Établissements recevant du public": "Établissements existants (titre IV, zone non précisée par le règlement) : conditions d'alerte et de mise en sécurité des personnes dans les bâtiments et à leurs abords immédiats définies dans un délai de 1 an (art. IV.1)",
  "Forêt et protections": "Titre IV, zone non précisée par le règlement : entretien permanent des ouvrages de protection existants ou mis en place ; installations contenant des produits polluants mises en sécurité dans un délai de 2 ans (art. IV.1) ; recommandés : travaux de protection des secteurs habités selon le programme pluriannuel, regroupement de bâtiments se protégeant mutuellement et protégeant les zones de circulation et de stationnement (art. IV.2)",
};
const IS_OBL_IV = [
  "Sans zone précisée par le règlement, les ouvrages de protection existants ou mis en place seront entretenus en permanence (art. IV.1)",
  "Sans zone précisée par le règlement, les bâtiments existants seront mis en sécurité : pose de volets protecteurs, renforcement des façades exposées, sécurisation des accès ou création d'accès sur les secteurs non exposés, aménagement d'un espace de confinement (art. IV.1)",
  "Sans zone précisée par le règlement, les installations contenant des produits polluants seront mises en sécurité dans un délai de 2 ans (art. IV.1)",
  "Sans zone précisée par le règlement, un établissement recevant du public définira dans un délai de 1 an les conditions d'alerte et de mise en sécurité des personnes présentes dans les bâtiments ou circulant à leurs abords immédiats (art. IV.1)",
];

const ISOLA = {
  id: "IS_AV_2001",
  nom: "Plan de prévention des risques naturels prévisibles relatifs aux phénomènes avalancheux d'Isola",
  nomCourt: "PPR avalanches d'Isola",
  approbation: "approuvé le 12 janvier 2006",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26445/219980/file/Reglement.pdf",
  sujets: SUJETS_AVA,
  familles: {
    R: { libelle: "zone rouge", dispositions: {} },
    B: { libelle: "zone bleue", dispositions: {} },
    J: { libelle: "zone jaune", dispositions: {} },
  },
  zones: {
    R: {
      famille: "R",
      sens: "risque fort : avalanches d'aléa élevé à modéré (art. I.2), sans mesure de protection individuelle efficace et économiquement acceptable ; inconstructible sauf exceptions",
      dispositions: fusion(IS_ROUGE, IS_IV),
      obligations: [
        "Aucun travail, ouvrage ou aménagement ne sera réalisé hors des exceptions de l'art. III.2 (art. III.1)",
        "Une voie d'accès privée à une zone d'urbanisation nouvelle ne sera créée que si la parcelle est desservie par une voie publique existante et après une étude des risques de l'accès ; les ouvrages ou mesures définis seront en place au plus tard à l'achèvement des travaux du bâtiment (art. III.1)",
        OBL_EXT_ROUGE("art. III.2"),
        OBL_T2_OUVERTURES,
        OBL_T2_FACADES,
        ...IS_OBL_IV,
      ],
    },
    A: {
      famille: "B",
      sens: "risque modéré : avalanches d'aléa faible accompagnées d'un aérosol (zone bleue, art. I.2), à risques admissibles moyennant des mesures de protection appropriées ; constructible sous prescriptions",
      dispositions: fusion(IS_BLEUE, IS_IV),
      obligations: [...OBL_BLEUE_ET_IS, OBL_T2_OUVERTURES, OBL_T2_FACADES, ...IS_OBL_IV],
    },
    B: {
      famille: "J",
      sens: "zone jaune « B » d'aléa maximal vraisemblable (art. I.2), destinée à faciliter la prévention, la protection et la sauvegarde des personnes ; constructible, sauf bâtiments et équipements publics de gestion des secours en cas de crise",
      dispositions: fusion({
        "Nouveaux projets interdits": "Bâtiments ou équipements publics nécessaires à la gestion des secours en cas de crise (centre de secours, centre de gestion de crise, centre d'hébergement de crise, hôpital, héliport) (art. III.5)",
        "Projets admis": "Toutes occupations et utilisations du sol hors celles interdites à l'art. III.5 (art. III.6)",
        "Établissements recevant du public": "Tout nouvel établissement recevant du public prévoit une zone de confinement sécurisé (art. III.6)",
      }, IS_IV),
      obligations: [
        "Aucun bâtiment ni équipement public nécessaire à la gestion des secours en cas de crise (centre de secours, centre de gestion de crise, centre d'hébergement de crise, hôpital, héliport) ne sera implanté dans la zone (art. III.5)",
        "Tout nouvel établissement recevant du public devra prévoir une zone de confinement sécurisé (art. III.6)",
        ...IS_OBL_IV,
      ],
    },
    NE: ABSENTE,
    NR: BLANCHE,
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Saint-Dalmas-le-Selvage : sous-dossier avalanches du PPR avalanches, crues torrentielles et inondations. L'arrêté
// du corpus n'a pas sa date de signature : date lue sur la page de garde (« 16 JAN. 2006 »), comme pour le PPR
// inondation. Titre IV : obligations des propriétaires « dans les zones exposées (rouges et bleues) ».

const SD_ROUGE = {
  "Nouveaux projets interdits": "Tous travaux, ouvrages ou aménagements hors ceux admis à l'art. III.1.2 ; reconstruction après destruction par une avalanche (art. III.1.1)",
  "Projets admis": "Sans aggraver les risques ou leurs effets ni en provoquer de nouveaux : extensions limitées à 15 m² de surface hors œuvre nette sans augmenter significativement le nombre de personnes exposées ; travaux d'entretien et de gestion courants des constructions et installations antérieures au plan ; annexes des habitations sans occupation humaine permanente ; changements de destination sans augmenter significativement le nombre de personnes exposées ; utilisations agricoles traditionnelles sans construction (parc, prairie de fauche, culture, gestion forestière) ; infrastructures de services publics, aires de stationnement et équipements nécessaires à leur exploitation, à vulnérabilité restreinte et avec des dispositions du maître d'ouvrage adaptées au phénomène ; travaux et aménagements réduisant les risques ; terrains de sport ou de loisirs sans hébergement, à vulnérabilité restreinte, les gares de départ ou d'arrivée des remontées mécaniques et les aires d'attente étant hors des zones rouges ; réparations d'un bâtiment sinistré sans augmenter significativement le nombre de personnes exposées ; aménagements d'accès aux bâtiments (art. III.1.2)",
  "Étude et renforcement des façades": `${EXT_ROUGE} (art. III.1.2) ; ${T2_FACADES.charAt(0).toLowerCase()}${T2_FACADES.slice(1)} ; sans aérosol : pression de 30 kPa sur 4 m (H) ; avec aérosol : pression de 30 kPa sur 4 m (H), 10 kPa sur les autres façades et toiture (art. II.3)`,
  "Ouvertures et accès": `${T2_OUVERTURES} ; aménagements d'accès aux bâtiments admis sans aggraver les risques (art. III.1.2)`,
  "Établissements recevant du public": "Changement de destination interdit vers un établissement recevant du public de type J (personnes âgées et handicapées), R (enseignement, colonies de vacances), S (bibliothèques, centres de documentation) ou U (sanitaire), quelle que soit la catégorie (art. III.1.2)",
  "Camping et stationnement": "Aires de camping et de caravaning et parkings liés à leur fonctionnement admis du 1er juin au 31 octobre ; aires de stationnement admises avec les infrastructures de services publics, à vulnérabilité restreinte (art. III.1.2)",
};
const SD_BLEUE = {
  "Nouveaux projets interdits": "Habitations légères de loisirs ; dépôts de matériaux pouvant être transportés par une avalanche ; aires de camping et de caravaning et parkings nécessaires à leur fonctionnement du 1er novembre au 31 mai (art. III.2.1)",
  "Projets admis": "Toutes occupations et utilisations du sol hors celles interdites (le texte renvoie à un article III-3, les interdictions de la zone bleue étant à l'art. III.2.1), sans aggraver les risques sur les propriétés voisines ni en créer de nouveaux, dans le respect du titre II et des prescriptions de l'art. III.2.2 ; stockage de produits polluants à l'abri d'enceintes protégées (art. III.2.2)",
  "Étude et renforcement des façades": `Façades, ouvertures et toitures directement exposées résistant sur toute leur hauteur à 30 kPa en surpression ou dépression, dans le sens d'écoulement moyen de l'avalanche ; autres façades, toitures et ouvertures : 10 kPa sur toute leur hauteur (art. III.2.2) ; ${T2_FACADES.charAt(0).toLowerCase()}${T2_FACADES.slice(1)} ; sans aérosol : pression de 30 kPa sur 4 m (H) ; avec aérosol : pression de 30 kPa sur 4 m (H), 10 kPa sur les autres façades et toiture (art. II.3)`,
  "Ouvertures et accès": T2_OUVERTURES,
  "Camping et stationnement": "Aires de camping et de caravaning et parkings nécessaires à leur fonctionnement interdits du 1er novembre au 31 mai (art. III.2.1)",
};
const SD_IV_RB = {
  "Étude et renforcement des façades": "Bâtiments existants : renforcement de la totalité des façades exposées conseillé (art. IV.2)",
  "Ouvertures et accès": "Bâtiments existants : volets protecteurs devant les ouvertures exposées ou suppression de ces ouvertures dans un délai de 5 ans (art. IV.1) ; conseillée : protection des accès des bâtiments les plus exposés, pour un itinéraire d'évacuation sécurisé (art. IV.2)",
  "Établissements recevant du public": "Établissements existants : conditions d'alerte et de mise en sécurité des personnes dans les bâtiments et à leurs abords immédiats définies dans un délai de 1 an (art. IV.1) ; conseillé : espace de confinement pour les occupants en période d'alerte (art. IV.2)",
  "Forêt et protections": "Élagage des arbres trop hauts dans un délai de 5 ans ; mise en sécurité des installations contenant des produits polluants dans un délai de 2 ans ; travaux imposés aux biens existants limités à 10 % de leur valeur vénale ou estimée à la date d'approbation (art. IV.1) ; conseillés : travaux de protection des secteurs habités, regroupement de bâtiments se protégeant mutuellement et protégeant les zones de circulation et de stationnement (art. IV.2)",
};
const SD_OBL_IV_RB = [
  "Un établissement recevant du public définira dans un délai de 1 an les conditions d'alerte et de mise en sécurité des personnes présentes dans les bâtiments ou circulant à leurs abords immédiats (art. IV.1)",
  "Les installations contenant des produits polluants seront mises en sécurité dans un délai de 2 ans (art. IV.1)",
  "Dans un délai de 5 ans, les bâtiments seront équipés de volets protecteurs devant les ouvertures exposées, ou ces ouvertures seront supprimées, et les arbres trop hauts seront élagués, le coût de ces travaux étant limité à 10 % de la valeur vénale ou estimée du bien à la date d'approbation du PPR (art. IV.1)",
];
const SD_OBL_ROUGE = [
  "Aucun travail, ouvrage ou aménagement ne sera réalisé hors des exceptions de l'art. III.1.2, ni aucune reconstruction après destruction par une avalanche (art. III.1.1)",
  OBL_EXT_ROUGE("art. III.1.2"),
  OBL_T2_OUVERTURES,
  OBL_T2_FACADES,
];
const SD_JAUNE = "titre III, III-2, zone jaune";

const SAINT_DALMAS = {
  id: "SD_AV_2002",
  nom: "Plan de prévention des risques naturels prévisibles relatif aux phénomènes avalancheux de Saint-Dalmas-le-Selvage",
  nomCourt: "PPR avalanches de Saint-Dalmas-le-Selvage",
  approbation: "approuvé le 16 janvier 2006",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27512/226263/file/Reglement.pdf",
  sujets: SUJETS_AVA,
  familles: {
    R: { libelle: "zone rouge", dispositions: {} },
    B: { libelle: "zone bleue", dispositions: {} },
    J: { libelle: "zone jaune", dispositions: {} },
    V: { libelle: "zone verte", dispositions: {} },
  },
  zones: {
    R: {
      famille: "R",
      sens: "risque fort : zone de danger, avalanches d'aléa élevé à modéré (art. I.2), sans mesure de protection individuelle efficace et économiquement acceptable ; inconstructible sauf exceptions",
      dispositions: fusion(SD_ROUGE, SD_IV_RB),
      obligations: [...SD_OBL_ROUGE, ...SD_OBL_IV_RB],
    },
    A: {
      famille: "B",
      sens: "risque modéré : zone de précaution, avalanches d'aléa faible accompagnées d'un aérosol (zone bleue, art. I.2), à risques admissibles moyennant des mesures de protection appropriées ; constructible sous prescriptions",
      dispositions: fusion(SD_BLEUE, SD_IV_RB),
      obligations: [
        "Les façades, ouvertures et toitures directement exposées devront résister sur toute leur hauteur à des surpressions ou dépressions de 30 kPa dans le sens d'écoulement moyen de l'avalanche ; les autres façades, toitures et ouvertures devront résister sur toute leur hauteur à des surpressions ou dépressions de 10 kPa (art. III.2.2)",
        "Le stockage de produits polluants se fera à l'abri d'enceintes protégées (art. III.2.2)",
        OBL_T2_OUVERTURES,
        OBL_T2_FACADES,
        ...SD_OBL_IV_RB,
      ],
    },
    B: {
      famille: "J",
      sens: `zone jaune « B » de précaution, d'aléa maximal vraisemblable (art. I.2), destinée à faciliter la prévention, la protection et la sauvegarde des personnes ; constructible, sauf équipements publics de gestion des périodes à haut risque (${SD_JAUNE})`,
      dispositions: {
        "Nouveaux projets interdits": `Équipements publics nécessaires à la gestion des périodes à haut risque d'avalanche (centre de secours, centre de gestion de crise, hôpitaux, héliport) (${SD_JAUNE})`,
      },
      obligations: [
        `Aucun équipement public nécessaire à la gestion des périodes à haut risque d'avalanche (centre de secours, centre de gestion de crise, hôpitaux, héliport) ne sera implanté dans la zone (${SD_JAUNE})`,
      ],
    },
    V: {
      famille: "V",
      sens: "zone verte de précaution (art. I.2) ; dans les espaces non urbanisés, assimilée à la zone rouge, dont les interdictions et autorisations sous prescriptions s'appliquent avec des mesures de gestion forestière (III-3) ; inconstructible sauf exceptions",
      dispositions: fusion(SD_ROUGE, {
        "Forêt et protections": `Interdictions et autorisations sous prescriptions de la zone rouge applicables ; ${FORET_INTERDITS} (art. III.3.1) ; obligatoires : ${FORET_PRESCRIPTIONS} (art. III.3.2)`,
      }),
      obligations: [...SD_OBL_ROUGE, ...OBL_FORET("art. III.3.1", "art. III.3.2")],
    },
    NE: ABSENTE,
    NR: BLANCHE,
  },
};

export const FICHES = [SAINT_ETIENNE, ISOLA, SAINT_DALMAS];
