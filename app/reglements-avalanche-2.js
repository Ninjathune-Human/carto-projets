// Fiches des PPR avalanches de Saint-Martin-Vésubie et de Valdeblore (sous-couche 0 du service PPR), rédigées
// d'après les règlements publiés par la préfecture ; modèle et usage : app/reglements.js et
// app/reglements-inondation.js. Résumés des titres II et III (projets nouveaux et extensions) et des obligations
// du titre IV à la charge des propriétaires ou ayants droit ; les mesures à la charge des collectivités et les
// recommandations des titres IV et V restent au règlement (recommandations seulement mentionnées comme telles).
//
// Les deux règlements suivent le modèle RTM : zone rouge « R », zone bleue « A », zone jaune « B » (aléa maximal
// vraisemblable ; « AMV » dans le service PPR à Valdeblore), zone verte « V » (zone de précaution assimilée à la
// zone rouge, mesures de gestion forestière). Le code « NE » du service n'est défini par aucun des deux règlements.

const SUJETS_AVA = ["Nouveaux projets interdits", "Projets admis", "Étude et renforcement des façades", "Ouvertures et accès", "Établissements recevant du public", "Camping et stationnement", "Forêt et protections"];

const FAMILLES = {
  R: { libelle: "zone rouge", dispositions: {} },
  B: { libelle: "zone bleue", dispositions: {} },
  J: { libelle: "zone jaune", dispositions: {} },
  V: { libelle: "zone verte", dispositions: {} },
};

const BLANCHE = { famille: null, sens: "zone non exposée aux avalanches (zone blanche du PPR)", dispositions: {}, obligations: [] };
const ABSENT = { famille: null, sens: "code du service PPR absent du règlement ; zone à vérifier sur le plan de zonage", dispositions: {}, obligations: [] };

// Titre II, commun aux deux règlements (projets nouveaux et extensions).
const IMPLANTATION = "implantation, forme et orientation des bâtiments sans aggravation des risques sur les propriétés voisines, en tenant compte du sens de propagation de l'avalanche (art. II.1)";
const FACADES_T2 = "façades directement exposées sans redans ni angles rentrants ; plusieurs directions de propagation : dispositions les plus contraignantes pour chacune (art. II.2) ; hauteur H mesurée depuis le terrain environnant dans les petits thalwegs et cuvettes ; pas d'aérosol : 30 kPa sur H = 4 m sur la façade exposée ; avec aérosol : en plus 10 kPa sur le reste de la façade exposée, les autres façades et la toiture (art. II.3) ; débords de toiture à éviter, sinon renforcés contre l'arrachement ou isolés par une ligne de rupture au droit de la façade (art. II.4) ; cheminées du côté abrité ou protégées par une gaine renforcée (art. II.5)";
const OUVERTURES_T2 = "Entrées sur les façades les moins exposées, à défaut résistant aux surpressions ou dépressions définies ; issue de secours accessible en permanence, quelles que soient les conditions nivo-météorologiques ; principales pièces habitables sur les façades les moins exposées (art. II.2)";
const OBLIGATIONS_T2 = [
  "L'implantation, la forme et l'orientation des bâtiments n'aggraveront pas les risques sur les propriétés voisines et tiendront compte du sens de propagation de l'avalanche (art. II.1)",
  "Les façades directement exposées n'auront ni redans ni angles rentrants (art. II.2)",
  "Les entrées seront aménagées sur les façades les moins exposées ou, à défaut, résisteront aux surpressions ou dépressions définies ; une issue de secours sera accessible en permanence (art. II.2)",
  "Les principales pièces habitables seront situées sur les façades les moins exposées (art. II.2)",
  "Les débords de toiture nécessaires seront renforcés contre l'arrachement ou isolés du reste de la toiture par une ligne de rupture au droit de la façade (art. II.4)",
  "Les cheminées seront positionnées du côté abrité ou protégées par une gaine renforcée (art. II.5)",
];

// Zone bleue, commune aux deux règlements (seuls les numéros d'article changent).
const bleueEtude = (art) => `Pour toute construction, étude préalable des contraintes de l'avalanche de référence et de l'implantation ; adaptation au site par renforcement structurel ou par ouvrage protégeant la parcelle ; à défaut d'étude, façades et toitures directement exposées résistant à 30 kPa sur H = 4 m et à 5 kPa au-delà, dans le sens de l'écoulement ; autres façades et toitures : 3 kPa ; ouvrages élevés (H ≥ 8 m) : étude particulière de l'effet aérosol (art. ${art}) ; ${FACADES_T2}`;
const bleueObligations = (art) => [
  `Toute construction sera précédée d'une étude préalable définissant son adaptation au site, par renforcement structurel ou par un ouvrage protégeant la parcelle (art. ${art})`,
  `À défaut d'étude, les façades et toitures directement exposées résisteront à une pression dynamique de 30 kPa sur H = 4 m et de 5 kPa au-delà, dans le sens de l'écoulement ; les autres façades et toitures résisteront à 3 kPa (art. ${art})`,
  `Un ouvrage élevé (H ≥ 8 m) fera l'objet d'une étude particulière prenant en compte l'effet aérosol (art. ${art})`,
  `Le stockage de produits polluants se fera à l'abri d'enceintes protégées (art. ${art})`,
  ...OBLIGATIONS_T2,
];
const BLEUE_INTERDITS = "Habitations légères de loisirs ; dépôts de matériaux pouvant être transportés par une avalanche ; aires de camping et de caravaning et parkings nécessaires à leur fonctionnement du 1er novembre au 31 mai";
const BLEUE_CAMPING = "Aires de camping et de caravaning et parkings nécessaires à leur fonctionnement interdits du 1er novembre au 31 mai";

// Zone jaune, commune aux deux règlements.
const JAUNE_SENS = "aléa maximal vraisemblable (zone jaune) : zone de danger destinée à faciliter la prévention, la protection et la sauvegarde des personnes ; constructible sauf bâtiments et équipements publics de gestion de crise";
const JAUNE_INTERDITS = "Bâtiments ou équipements publics nécessaires à la gestion des secours en cas de crise (centre de secours, centre de gestion de crise, centre d'hébergement de crise, hôpital, héliport…)";

// Zone verte, commune aux deux règlements.
const VERTE_SENS = "zone de précaution (zone verte) : non directement exposée, assimilée à la zone rouge ; inconstructible en espace non urbanisé (règlement de la zone rouge et mesures de gestion forestière) ; constructible en zone urbanisée sous condition de mesures individuelles de prévention ou d'entretien des ouvrages de protection existants";
const verteForet = (interdits, admis) => `Défrichement interdit ; coupes à blanc de plus de 50 ares d'un seul tenant et de 50 m de longueur dans le sens de la pente interdites, sauf largeur inférieure à 15 m (art. ${interdits}) ; coupes au ras du sol en exploitation pied par pied ; peuplements résineux : autres mélanges que le mélèze favorisés, au moins 20 % de pieds feuillus ; trouées naturelles de plus de 50 ares : au moins 50 % des bois abandonnés sur place, trait de scie à plus d'un mètre du sol (art. ${admis})`;
const verteObligations = (interdits, admis) => [
  "En espace non urbanisé, le règlement de la zone rouge s'appliquera (titre III, chap. 2)",
  "En zone urbanisée, les constructions prendront en compte des mesures individuelles de prévention ou l'entretien des ouvrages de protection existants (titre III, chap. 2)",
  `Aucun défrichement ni coupe à blanc de plus de 50 ares d'un seul tenant et de 50 m de longueur dans le sens de la pente (sauf largeur inférieure à 15 m) ne sera réalisé (art. ${interdits})`,
  `Les coupes seront faites au ras du sol dans le cadre d'une exploitation pied par pied (art. ${admis})`,
  `Les peuplements résineux comporteront au moins 20 % de pieds feuillus (art. ${admis})`,
  `Dans les trouées naturelles de plus de 50 ares, au moins 50 % des bois seront abandonnés sur place et le trait de scie situé à plus d'un mètre du sol (art. ${admis})`,
];
const verteDispositions = (interdits, admis) => ({
  "Nouveaux projets interdits": "En espace non urbanisé, inconstructible : interdictions de la zone rouge (titre III, chap. 2)",
  "Projets admis": "En espace non urbanisé, seuls les projets admis en zone rouge ; en zone urbanisée, constructible sous condition de mesures individuelles de prévention ou d'entretien des ouvrages de protection existants (titre III, chap. 2)",
  "Forêt et protections": verteForet(interdits, admis),
});

const PRESSIONS_ROUGE = "façades, ouvertures et toitures directement exposées résistant sur toute leur hauteur à 30 kPa dans le sens d'écoulement moyen de l'avalanche ; autres façades, toitures et ouvertures : 10 kPa";
const ROUGE_INTERDITS = "Tous travaux, ouvrages ou aménagements autres que ceux admis à l'article III.2 ; reconstruction après destruction par une avalanche (art. III.1)";
const ERP_JRSU = "Changement de destination interdit vers un établissement recevant du public de type J (personnes âgées et handicapées), R (enseignement, colonies de vacances), S (bibliothèques, centres de documentation) ou U (sanitaire), quelle que soit la catégorie";

// Saint-Martin-Vésubie : règlement du PPR avalanches prescrit le 11 janvier 2006 (enquête du 27 octobre au
// 28 novembre 2008), approuvé par un arrêté commun avec le PPR de crues torrentielles ; ni l'arrêté du corpus ni la
// page de garde ne portent la date d'approbation. Le sommaire (chapitres 1 à 4, articles III.1 à III.6) ne
// concorde pas avec le corps du texte (chapitre 1 : zones rouge, bleue et jaune, articles III.1 à III-6 ; chapitre
// 2 : zones vertes, articles III.7 et III.8) : les références suivent le corps du texte. Passages douteux : l'art.
// III-4 renvoie aux occupations « visées à l'article III-2.1 » et l'art. III-6 à « l'article III-2.3 », absents
// du règlement (numérotation de celui de Valdeblore) ; les interdictions sont lues aux art. III-3 et III-5. En zone
// bleue, l'art. III-4 impose le titre II : les pressions de l'art. II.3 (30 kPa sur H = 4 m ; avec aérosol, 10 kPa
// au-delà et sur les autres façades et la toiture) et celles de l'art. III-4 à défaut d'étude (5 kPa au-delà de
// H = 4 m, 3 kPa sur les autres façades) sont reprises toutes deux, sans articulation donnée par le règlement.
// Le titre IV ne dit pas que ses mesures visent les seuls biens existants : elles sont écrites sans cette réserve.
const SV_PLAFOND = "sauf si le coût des études et travaux dépasse 10 % de la valeur vénale du bien exposé";
const SV_ENTRETIEN = `Les propriétaires et ayants droit entretiendront en permanence les ouvrages de protection existants ou mis en place, ${SV_PLAFOND} (art. IV.1)`;
const SV_POLLUANTS = `Les installations contenant des produits polluants seront mises en sécurité dans un délai de 2 ans à compter de l'approbation du plan, ${SV_PLAFOND} (art. IV.1)`;
const SV_ERP = `Un établissement recevant du public définira dans un délai de 1 an les conditions d'alerte et de mise en sécurité des personnes présentes dans les bâtiments ou circulant à leurs abords immédiats, et réalisera dans un délai de 5 ans des travaux de protection contre les avalanches, ${SV_PLAFOND} (art. IV.1)`;
const SV_INDIVIDUELLES = `Les bâtiments seront dotés de volets protecteurs devant les ouvertures exposées, ou ces ouvertures seront supprimées ; les arbres de plus de 8 m de hauteur seront élagués, ${SV_PLAFOND} (art. IV.1)`;
const SV_ERP_EXISTANTS = "Établissements recevant du public : conditions d'alerte et de mise en sécurité des personnes définies dans un délai de 1 an ; travaux de protection contre les avalanches dans un délai de 5 ans (art. IV.1)";
const SV_OUVERTURES_EXISTANTS = "bâtiments : volets protecteurs devant les ouvertures exposées ou suppression des ouvertures ; protection des accès recommandée (art. IV.1 et IV.2)";
const SV_FORET = "Ouvrages de protection existants ou mis en place entretenus en permanence ; bâtiments : élagage des arbres de plus de 8 m de hauteur (art. IV.1)";

const SAINT_MARTIN = {
  id: "SV_AV_2006",
  nom: "Plan de prévention des risques naturels prévisibles relatifs aux phénomènes avalancheux de Saint-Martin-Vésubie",
  nomCourt: "PPR avalanches de Saint-Martin-Vésubie",
  approbation: "date d'approbation à vérifier",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27703/227358/file/Reglement.pdf",
  sujets: SUJETS_AVA,
  familles: FAMILLES,
  zones: {
    R: {
      famille: "R",
      sens: "risque fort : avalanches d'aléa modéré à élevé ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": ROUGE_INTERDITS,
        "Projets admis": "Sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : extensions limitées à 15 m² de surface hors œuvre nette, travaux d'entretien et de gestion courants des constructions et installations antérieures à la publication du plan, changements de destination, réparations d'un bâtiment sinistré ; annexes des bâtiments d'habitation sans occupation humaine permanente ; utilisations agricoles traditionnelles sans constructions ; constructions et installations liées à l'exploitation agricole, forestière ou piscicole, sans hébergement, si leur implantation répond à une nécessité technique ou environnementale, après études de vulnérabilité ; infrastructures de services publics, hors aires de stationnement, à vulnérabilité restreinte ; travaux et aménagements destinés à réduire les risques ; terrains de sport ou de loisirs sans hébergement, à vulnérabilité restreinte, gares de remontées mécaniques et aires d'attente hors zone rouge ; aménagements d'accès aux bâtiments existants (art. III.2)",
        "Étude et renforcement des façades": `Extensions et annexes : ${PRESSIONS_ROUGE} (art. III.2)`,
        "Ouvertures et accès": `Aménagements d'accès aux bâtiments existants admis sans aggravation des risques et de leurs effets (art. III.2) ; ${SV_OUVERTURES_EXISTANTS}`,
        "Établissements recevant du public": `${ERP_JRSU} (art. III.2) ; ${SV_ERP_EXISTANTS}`,
        "Camping et stationnement": "Aires de camping caravaning et parkings liés à leur fonctionnement admis du 1er juin au 31 octobre ; aires de stationnement exclues des infrastructures de services publics admises (art. III.2)",
        "Forêt et protections": `Travaux et aménagements destinés à réduire les risques admis (art. III.2) ; ${SV_FORET}`,
      },
      obligations: [
        `Les extensions (15 m² de surface hors œuvre nette au plus) et les annexes auront leurs façades, ouvertures et toitures directement exposées résistant sur toute leur hauteur à 30 kPa dans le sens d'écoulement moyen de l'avalanche, et les autres à 10 kPa (art. III.2)`,
        "Les constructions agricoles, forestières ou piscicoles admises seront précédées des études nécessaires pour limiter leur vulnérabilité (art. III.2)",
        "Les gares d'arrivée ou de départ des remontées mécaniques et les aires d'attente seront situées hors de la zone rouge (art. III.2)",
        SV_ENTRETIEN, SV_POLLUANTS, SV_ERP, SV_INDIVIDUELLES,
      ],
    },
    A: {
      famille: "B",
      sens: "risque modéré : avalanches d'aléa faible à modéré ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": `${BLEUE_INTERDITS} (art. III-3)`,
        "Projets admis": `Toutes utilisations et occupations du sol non interdites, sans aggraver les risques sur les propriétés voisines ni en créer de nouveaux, dans le respect du titre II ; stockage de produits polluants à l'abri d'enceintes protégées (art. III-4) ; ${IMPLANTATION}`,
        "Étude et renforcement des façades": bleueEtude("III-4"),
        "Ouvertures et accès": `${OUVERTURES_T2} ; ${SV_OUVERTURES_EXISTANTS}`,
        "Établissements recevant du public": SV_ERP_EXISTANTS,
        "Camping et stationnement": `${BLEUE_CAMPING} (art. III-3)`,
        "Forêt et protections": `Adaptation au site possible par un ouvrage protégeant la parcelle (art. III-4) ; ${SV_FORET}`,
      },
      obligations: [...bleueObligations("III-4"), SV_ENTRETIEN, SV_POLLUANTS, SV_ERP, SV_INDIVIDUELLES],
    },
    B: {
      famille: "J",
      sens: JAUNE_SENS,
      dispositions: {
        "Nouveaux projets interdits": `${JAUNE_INTERDITS} (art. III-5)`,
        "Projets admis": "Toutes utilisations et occupations du sol autres que les bâtiments et équipements de gestion de crise (art. III-6)",
        "Établissements recevant du public": `Tout nouvel établissement avec hébergement recevant du public prévoit une zone de confinement sécurisé (art. III-6) ; ${SV_ERP_EXISTANTS}`,
        "Forêt et protections": "Ouvrages de protection existants ou mis en place entretenus en permanence (art. IV.1)",
      },
      obligations: [
        "Tout nouvel établissement avec hébergement recevant du public prévoira une zone de confinement sécurisé (art. III-6)",
        SV_ENTRETIEN, SV_ERP,
      ],
    },
    V: {
      famille: "V",
      sens: VERTE_SENS,
      dispositions: verteDispositions("III.7", "III.8"),
      obligations: [...verteObligations("III.7", "III.8"), SV_ENTRETIEN],
    },
    NE: ABSENT,
    NR: BLANCHE,
  },
};

// Valdeblore : règlement du PPR avalanches (hameaux de Saint-Dalmas, la Colmiane et les Mollières), prescrit le
// 21 août 2003, enquête du 24 avril au 1er juin 2007, règlement daté de décembre 2007 ; pas d'arrêté dans le corpus.
// Date lue sur le tampon de la page de garde, abîmé par la numérisation (« 1 2 MAKS 2008 », lu 12 mars 2008).
// Le titre IV ne limite pas les obligations des propriétaires à certaines zones : faute de précision, elles sont
// reprises dans chaque zone réglementée (R, A, AMV, V), pas en NE ni en NR. En zone bleue, comme à
// Saint-Martin-Vésubie, les pressions de l'art. II.3 et celles de l'art. III-2.2 sont reprises toutes deux.
const VA_ENTRETIEN = "Les propriétaires et ayants droit entretiendront en permanence les ouvrages de protection existants ou mis en place (art. IV.1)";
const VA_POLLUANTS = "Les installations contenant des produits polluants seront mises en sécurité dans un délai de 2 ans (art. IV.1)";
const VA_ERP = "Un établissement recevant du public définira dans un délai de 1 an les conditions d'alerte et de mise en sécurité des personnes présentes dans les bâtiments ou circulant à leurs abords immédiats (art. IV.1)";
const VA_INDIVIDUELLES = "Les bâtiments seront dotés de volets protecteurs devant les ouvertures exposées, ou ces ouvertures seront supprimées ; leurs accès seront protégés ; un espace de confinement sera aménagé ; les arbres de plus de 8 m de hauteur seront élagués (art. IV.1)";
const VA_IV = [VA_ENTRETIEN, VA_POLLUANTS, VA_ERP, VA_INDIVIDUELLES];
const VA_ERP_EXISTANTS = "Conditions d'alerte et de mise en sécurité des personnes dans les bâtiments et à leurs abords immédiats définies dans un délai de 1 an (art. IV.1)";
const VA_OUVERTURES_EXISTANTS = "bâtiments : volets protecteurs devant les ouvertures exposées ou suppression des ouvertures, protection des accès, aménagement d'un espace de confinement (art. IV.1)";
const VA_FORET = "Ouvrages de protection existants ou mis en place entretenus en permanence ; élagage des arbres de plus de 8 m de hauteur (art. IV.1)";
const VA_CLOTURES = "clôtures sans éléments massifs et lourds susceptibles de constituer des projectiles (art. II.6)";

const VALDEBLORE = {
  id: "VA_AV_2003",
  nom: "Plan de prévention des risques naturels prévisibles relatif aux phénomènes avalancheux de Valdeblore",
  nomCourt: "PPR avalanches de Valdeblore",
  approbation: "approuvé le 12 mars 2008",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/28188/230394/file/Reglement.pdf",
  sujets: SUJETS_AVA,
  familles: FAMILLES,
  zones: {
    R: {
      famille: "R",
      sens: "risque fort : avalanches d'aléa élevé (A3) ou modéré (A2) en zone non urbanisée ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": ROUGE_INTERDITS,
        "Projets admis": "Sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : extensions limitées à 15 m² de surface hors œuvre nette, travaux d'entretien et de gestion courants des constructions et installations antérieures à l'approbation du plan, changements de destination, réparations d'un bâtiment sinistré ; annexes des bâtiments d'habitation sans occupation humaine permanente ; utilisations agricoles traditionnelles sans constructions ; constructions et installations liées à l'exploitation agricole, forestière ou piscicole, sans hébergement ; infrastructures de services publics et équipements nécessaires à leur exploitation, à vulnérabilité restreinte ; travaux et aménagements destinés à réduire les risques ; terrains de sport ou de loisirs sans hébergement, à vulnérabilité restreinte, gares de remontées mécaniques et aires d'attente hors zone rouge ; accès aux bâtiments existants (art. III.2)",
        "Étude et renforcement des façades": `Extensions : ${PRESSIONS_ROUGE} (art. III.2)`,
        "Ouvertures et accès": `Accès aux bâtiments existants admis sans aggravation des risques et de leurs effets (art. III.2) ; ${VA_OUVERTURES_EXISTANTS}`,
        "Établissements recevant du public": `${ERP_JRSU} (art. III.2) ; ${VA_ERP_EXISTANTS}`,
        "Camping et stationnement": "Aires de camping caravaning et parkings liés à leur fonctionnement admis du 1er juin au 31 octobre (art. III.2)",
        "Forêt et protections": `Travaux et aménagements destinés à réduire les risques admis (art. III.2) ; ${VA_FORET}`,
      },
      obligations: [
        "Les extensions (15 m² de surface hors œuvre nette au plus) auront leurs façades, ouvertures et toitures directement exposées résistant sur toute leur hauteur à 30 kPa dans le sens d'écoulement moyen de l'avalanche, et les autres à 10 kPa (art. III.2)",
        "Les gares d'arrivée ou de départ des remontées mécaniques et les aires d'attente seront situées hors de la zone rouge (art. III.2)",
        ...VA_IV,
      ],
    },
    A: {
      famille: "B",
      sens: "risque modéré : avalanches d'aléa modéré (A2) en zone déjà urbanisée ou faible (A1) ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": `${BLEUE_INTERDITS} (art. III-2.1)`,
        "Projets admis": `Toutes utilisations et occupations du sol non interdites, sans aggraver les risques sur les propriétés voisines ni en créer de nouveaux, dans le respect du titre II ; stockage de produits polluants à l'abri d'enceintes protégées (art. III-2.2) ; ${IMPLANTATION} ; ${VA_CLOTURES}`,
        "Étude et renforcement des façades": `${bleueEtude("III-2.2")} ; direction de propagation : ligne de plus grande pente augmentée de +/- 20 % (art. II.2)`,
        "Ouvertures et accès": `${OUVERTURES_T2} ; ${VA_OUVERTURES_EXISTANTS}`,
        "Établissements recevant du public": VA_ERP_EXISTANTS,
        "Camping et stationnement": `${BLEUE_CAMPING} (art. III-2.1)`,
        "Forêt et protections": `Adaptation au site possible par un ouvrage protégeant la parcelle (art. III-2.2) ; ${VA_FORET}`,
      },
      obligations: [
        ...bleueObligations("III-2.2"),
        "Les clôtures ne seront pas réalisées avec des éléments massifs et lourds susceptibles de constituer des projectiles dangereux (art. II.6)",
        ...VA_IV,
      ],
    },
    AMV: {
      famille: "J",
      sens: JAUNE_SENS,
      dispositions: {
        "Nouveaux projets interdits": `${JAUNE_INTERDITS} (art. III-2.3)`,
        "Projets admis": "Toutes utilisations et occupations du sol autres que les bâtiments et équipements de gestion de crise (art. III-2.4)",
        "Ouvertures et accès": `B${VA_OUVERTURES_EXISTANTS.slice(1)}`,
        "Établissements recevant du public": `Tout nouvel établissement avec hébergement recevant du public prévoit une zone de confinement sécurisé (art. III-2.4) ; ${VA_ERP_EXISTANTS}`,
        "Forêt et protections": VA_FORET,
      },
      obligations: [
        "Tout nouvel établissement avec hébergement recevant du public prévoira une zone de confinement sécurisé (art. III-2.4)",
        ...VA_IV,
      ],
    },
    V: {
      famille: "V",
      sens: VERTE_SENS,
      dispositions: verteDispositions("III.1.3", "III.1.4"),
      obligations: [...verteObligations("III.1.3", "III.1.4"), ...VA_IV],
    },
    NE: ABSENT,
    NR: BLANCHE,
  },
};

export const FICHES = [SAINT_MARTIN, VALDEBLORE];
