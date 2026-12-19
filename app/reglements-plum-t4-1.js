// Règlement écrit du PLUm, tome 4 : fiches des sous-zones agricoles Ab et Ae, des secteurs Nap (sous-zone Na) et
// Ncp (sous-zone Nc) et des secteurs Nh1, Nh2 et Nh3 (secteurs de taille et de capacité d'accueil limitées en zone
// naturelle), rédigées comme celles de app/reglements-plum.js (modèle et usage : app/reglements.js). Aa, Ac, Na et
// Nc ont leur fiche dans app/reglements-plum.js ; NA et NC ci-dessous, non exportées, reprennent tout leur chapitre
// (toutes communes citées) pour servir de base à Nap et Ncp. Nh1, Nh2 et Nh3 ont chacun leur chapitre : la base NH
// (non exportée) ne porte que ce que les trois ont en commun.

import {
  CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, COURS_D_EAU, TOITURES_TERRASSES, A8_BRETELLES, INTERDITS_A_N, ASPECT_A_N,
  ARTICLE_2_2_OMBRIERES_CAGNES, DEMOLITION_CAGNES, O_PLUVIAL, O_A8_BRETELLES, O_COURS_D_EAU,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06011": "Beaulieu-sur-Mer", "06013": "Belvédère", "06025": "Le Broc", "06027": "Cagnes-sur-Mer",
  "06033": "Carros", "06034": "Castagniers", "06042": "Clans", "06046": "Colomars", "06059": "Èze", "06064": "Gattières",
  "06075": "Levens", "06088": "Nice", "06102": "Rimplas", "06109": "La Roquette-sur-Var", "06114": "Saint-André-de-la-Roche",
  "06117": "Saint-Blaise", "06120": "Saint-Étienne-de-Tinée", "06121": "Saint-Jean-Cap-Ferrat", "06122": "Saint-Jeannet",
  "06123": "Saint-Laurent-du-Var", "06126": "Saint-Martin-du-Var", "06127": "Saint-Martin-Vésubie", "06144": "La Tour",
  "06149": "La Trinité", "06151": "Utelle", "06153": "Valdeblore", "06157": "Vence",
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

/** Texte sans sa référence finale « (art. …) ». */
const sansReference = (t) => t.replace(/ \([^()]*\)$/, "");

// Destinations (art. 1.1 et 1.2).
const VALLONS = "le long des vallons repérés au plan de zonage, toute construction ou installation dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe du vallon, même couvert";
const COMPATIBLES = "compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages";
const EQUIPEMENTS = `équipements d'intérêt collectif et services publics ${COMPATIBLES}`;
const LTI = "équipements d'intérêt collectif et services publics relevant de la sous-destination locaux techniques et industriels des administrations publiques";
const AFFOUILLEMENTS = "affouillements et exhaussements liés à une opération autorisée";
const EXTENSIONS_HAUT_PAYS = `dans les communes du Haut-Pays, extensions mesurées des constructions existantes, ${COMPATIBLES}`;
const FIN_ADMIS = `${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`;

// Volumétrie et implantation (art. 2.1).
const PISCINES_VOIES = "piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin";
const PISCINES_LIMITES = "piscines à 3 m au moins, comptés depuis le bassin";
const VOIES_5 = "5 m au moins de la limite d'emprise publique des voies";
const SERRES_TVB = "Dans les zones 1, 2 et 3 de la trame verte et bleue, serres agricoles bordées d'une bande végétalisée de 2 m, dans le respect du corridor identifié (art. 2.4)";
const O_SERRES_TVB = "Dans les zones 1, 2 et 3 de la trame verte et bleue, les serres agricoles seront bordées d'une bande végétalisée de 2 m (art. 2.4)";

// Aspect extérieur (art. 2.2) : le texte partagé des zones A et N, avec la règle des toitures du Haut-Pays.
const ASPECT_SUITE = ASPECT_A_N.slice(TOITURES_TERRASSES.length + 3);
const TOITURES_MONTAGNE = "couvertures en harmonie avec le bâti existant (bardeaux de mélèze, bacs acier prélaqué, lauze existante à conserver de préférence), barres à neige sur les toitures dont la pente s'ouvre sur les voies publiques ou privées";
const ASPECT_HAUT_PAYS = `${TOITURES_TERRASSES} ; dans les communes du Haut-Pays, ${TOITURES_MONTAGNE} ; ${ASPECT_SUITE}`;
const PASTICHE = "pastiche d'une architecture anachronique ou étrangère à la région interdit";
// Zones N dont l'article 2.2.1 interdit le pastiche.
const ASPECT_PASTICHE = `${TOITURES_TERRASSES} ; ${PASTICHE} ; dans les communes du Haut-Pays, ${TOITURES_MONTAGNE} ; ${ASPECT_SUITE}`;

// Spécificités locales récurrentes.
const NICE_HAUTEUR_DEPASSEMENTS = "superstructures de 3,50 m au plus au-dessus de l'égout pour les dispositifs solaires, de production d'énergie renouvelable ou de récupération d'eau (conditions de l'article 2.2) et pour les armoires techniques des antennes de téléphonie mobile ; dépassement admis pour les cheminées, ouvrages de rive, paratonnerres, balises aéronautiques et antennes de télévision ; ouvrages techniques et installations liés aux infrastructures ou aux services publics et locaux techniques et industriels des administrations publiques non soumis à la règle de hauteur";
const NICE_RECULS_VOIES = "dans les reculs, accès, murs de soutènement de moins de 2 m, bassins d'arrosage, bassins d'eaux pluviales enterrés, aire de conteneurs d'ordures ménagères au niveau de la voie et végétalisée, isolation thermique extérieure empiétant de 20 cm au plus ; en surplomb des voies, travaux sur les bâtiments protégés au titre de l'article L.151-19 du Code de l'urbanisme et locaux techniques et industriels des administrations publiques";
const NICE_A8_HABITAT = "volumes habitables des habitations en retrait de 10 m au moins de l'autoroute A8, en plus des limites d'implantation graphiques";
const NICE_LIMITES_A = "serres à 3 m au moins des limites séparatives ; dans les reculs, accès, murs de soutènement de moins de 3,50 m, bassins d'arrosage, bassins d'eaux pluviales enterrés, équipements d'infrastructure, travaux sur les bâtiments protégés au titre de l'article L.151-19 du Code de l'urbanisme, aires de conteneurs (art. 2.1.3.2)";
const O_NICE_A8 = "Les volumes habitables des constructions d'habitation se tiendront à 10 m au moins de l'autoroute A8 (art. 2.1.3.1)";
const EAU_RACCORDEMENT = "tout bâtiment nécessitant une desserte en eau potable sera raccordé au réseau public d'eau potable (art. 3.2.1)";
const O_EAU_RACCORDEMENT = "Tout bâtiment nécessitant une desserte en eau potable sera raccordé au réseau public d'eau potable (art. 3.2.1)";
const EAU_NON_REGLEMENTEE = "desserte en eau potable non réglementée (art. 3.2.1)";
const EAU_VALDEBLORE = "raccordement obligatoire au réseau public d'eau potable ; à défaut, alimentation autonome (captage, puits, forage) admise pour les besoins agricoles ou l'alimentation humaine, dans le respect de la réglementation (art. 3.2.1)";
const HAUTEUR_7_9 = "7 m à l'égout et hauteur frontale de 9 m au plus (art. 2.1.2)";
const O_HAUTEUR_7_9 = "La hauteur des constructions ne dépassera pas 7 m à l'égout et 9 m de hauteur frontale (art. 2.1.2)";
// La desserte en eau potable (art. 3.2.1) ne relève d'aucun sujet : elle est rangée sous les équipements et services publics.
const EAU = "Équipements d'intérêt collectif et services publics";

// Sous-zone Ab, activités agricoles (tome 4, pages PDF 21 à 28).
const AB = {
  sens: "activités agricoles (sous-zone Ab)",
  dispositions: {
    "Destinations interdites": `Tout ce que l'article 1.2 n'admet pas ; ${VALLONS} ; installations liées à l'activité équestre et à l'élevage équin (box…) (art. 1.1)`,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics ${COMPATIBLES} ; ${LTI} ; serres nécessaires à l'activité agricole ; ${FIN_ADMIS}`,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout ; annexes de 3 m au plus ; règles sans effet en cas de hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `${VOIES_5.charAt(0).toUpperCase()}${VOIES_5.slice(1)} ; ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "5 m au moins des limites séparatives (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_HAUT_PAYS,
    "Espaces verts et abords": SERRES_TVB,
    "Stationnement": "Non réglementé (art. 2.5)",
    "Performance énergétique": "Renvoi aux dispositions générales (art. 2.3)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, et celle des annexes 3 m, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    O_SERRES_TVB,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06151"], {
      dispositions: { "Destinations admises sous conditions": `dans le secteur de la Villette, artisanat et commerce de détail, ${COMPATIBLES} (art. 1.2.4)` },
    }],
    [["06034"], {
      dispositions: {
        "Hauteur": "hauteur frontale limitée à 9 m pour l'habitation et à 12 m pour les constructions à usage d'entreposage (art. 2.1.2)",
        "Aspect extérieur": "couvertures d'aspect brillant (tôle d'acier, fer galvanisé) interdites (art. 2.2.6)",
      },
      obligations: ["La hauteur frontale ne dépassera pas 9 m pour l'habitation et 12 m pour les constructions à usage d'entreposage (art. 2.1.2)"],
    }],
    [["06088"], {
      dispositions: {
        "Hauteur": `hauteur mesurée du terrain naturel ou excavé jusqu'à l'égout ; bâtiments d'habitation limités à 7 m ; 9 m pour les moulins, autres constructions agricoles et leurs annexes et pour les constructions du service public de collecte des déchets ; ${NICE_HAUTEUR_DEPASSEMENTS} (art. 2.1.2)`,
        "Implantation par rapport aux voies": `sans marge de recul graphique, recul de 5 m au moins de la limite de l'emprise publique, de la voie existante ou future (emplacement réservé de voirie) ou de la limite d'implantation graphique (trait continu rouge du plan de zonage) ; recul ramené à 2 m en bordure des plates-formes de retournement ; ${NICE_A8_HABITAT} ; ${NICE_RECULS_VOIES} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": NICE_LIMITES_A,
        [EAU]: EAU_RACCORDEMENT,
      },
      obligations: [
        "La hauteur des bâtiments d'habitation ne dépassera pas 7 m à l'égout, mesurée depuis le terrain naturel ou excavé ; celle des moulins, autres constructions agricoles et leurs annexes et des constructions de collecte des déchets, 9 m (art. 2.1.2)",
        O_NICE_A8,
        O_EAU_RACCORDEMENT,
      ],
    }],
    [["06033"], {
      dispositions: { "Implantation par rapport aux voies": "dans les zones cours d'eau de la trame verte et bleue, recul de 10 m de l'axe et de 5 m des berges des cours d'eau à ciel ouvert (art. 2.1.3.1)" },
      obligations: ["Dans les zones cours d'eau de la trame verte et bleue, toute construction se tiendra à 10 m de l'axe et à 5 m des berges des cours d'eau à ciel ouvert (art. 2.1.3.1)"],
    }],
    [["06149"], {
      dispositions: {
        "Aspect extérieur": "murs de soutènement limités à 1,50 m de hauteur (art. 2.2.10)",
        [EAU]: EAU_RACCORDEMENT,
      },
      obligations: ["Les murs de soutènement ne dépasseront pas 1,50 m de hauteur (art. 2.2.10)", O_EAU_RACCORDEMENT],
    }],
    [["06059"], { dispositions: { [EAU]: EAU_NON_REGLEMENTEE } }],
    [["06126"], {
      dispositions: { [EAU]: "hors abris de jardin, constructions nouvelles raccordées au réseau public de distribution d'eau potable (art. 3.2.1)" },
      obligations: ["Hors abris de jardin, les constructions nouvelles seront raccordées au réseau public de distribution d'eau potable (art. 3.2.1)"],
    }],
  ),
};

// Sous-zone Ae, activités agricoles (tome 4, pages PDF 41 à 49).
const AE = {
  sens: "activités agricoles (sous-zone Ae)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Constructions et installations destinées à l'exploitation agricole et forestière ; logements nécessaires à l'activité agricole ; ${EQUIPEMENTS} ; ${LTI} ; ${AFFOUILLEMENTS} ; ${EXTENSIONS_HAUT_PAYS} ; ${FIN_ADMIS}`,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout pour l'habitation ; 9 m pour les autres destinations admises, sans précision du point de mesure ; annexes de 3 m au plus, sauf à Nice ; règles sans effet en cas de hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `${VOIES_5.charAt(0).toUpperCase()}${VOIES_5.slice(1)} ; ${A8_BRETELLES} ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `5 m au moins des limites séparatives ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_HAUT_PAYS,
    "Espaces verts et abords": SERRES_TVB,
    "Stationnement": "Non réglementé (art. 2.5)",
    "Performance énergétique": "Non réglementée (art. 2.3)",
  },
  obligations: [
    "La hauteur des constructions d'habitation ne dépassera pas 7 m à l'égout, et celle des autres destinations admises 9 m, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "La hauteur des annexes ne dépassera pas 3 m, sauf à Nice (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies, sauf spécificité locale (art. 2.1.3.1)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    O_SERRES_TVB,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06025"], {
      dispositions: {
        "Destinations admises sous conditions": "activités, destinations et sous-destinations conformes à l'étude de discontinuité réalisée en application de l'article L.122-7 du Code de l'urbanisme ; droit de construire résultant des emprises constructibles de principe de l'OAP Plan de l'Estéron et des hauteurs maximales de la zone (art. 1.2.4)",
        "Espaces verts et abords": "au lieu-dit Le Plan de l'Estéron, alignements d'arbres de haute tige distants de 5 m (zone R3 du plan de prévention des risques d'inondation), selon le schéma d'aménagement de l'étude de discontinuité (art. 2.4)",
      },
      obligations: [
        "Les constructions respecteront l'étude de discontinuité et les emprises constructibles de principe de l'OAP Plan de l'Estéron (art. 1.2.4)",
        "Au lieu-dit Le Plan de l'Estéron, des alignements d'arbres de haute tige distants de 5 m seront plantés selon le schéma d'aménagement de l'étude de discontinuité (art. 2.4)",
      ],
    }],
    [["06088"], {
      dispositions: {
        "Destinations admises sous conditions": "en outre, équipements d'intérêt collectif et services publics des sous-destinations locaux et bureaux accueillant du public des administrations publiques et équipements sportifs ; restauration et club-houses liés aux équipements sportifs autorisés, dans la limite de 300 m² d'emprise au sol (art. 1.2.4)",
        "Hauteur": `hauteur mesurée du terrain naturel ou excavé jusqu'à l'égout ; ${NICE_HAUTEUR_DEPASSEMENTS} ; la limite de 3 m des annexes ne s'applique pas (art. 2.1.2)`,
        "Implantation par rapport aux voies": `recul ramené à 2 m en bordure des plates-formes de retournement ; accolement admis à un mur pignon existant sans en dépasser la hauteur ; ${NICE_A8_HABITAT} ; ${NICE_RECULS_VOIES} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": NICE_LIMITES_A,
      },
      obligations: [
        "La restauration et les club-houses seront liés aux équipements sportifs autorisés et ne dépasseront pas 300 m² d'emprise au sol (art. 1.2.4)",
        O_NICE_A8,
      ],
    }],
    [["06075"], {
      dispositions: {
        "Emprise au sol": "15 % au plus (art. 2.1.1)",
        "Implantation par rapport aux voies": "10 m au moins de la limite d'emprise publique des voies existantes ou futures ; murs de soutènement de remblais en recul du double de leur hauteur au moins (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "10 m au moins des limites séparatives ; murs de soutènement de remblais en recul du double de leur hauteur au moins (art. 2.1.3.2)",
        "Aspect extérieur": "murs de soutènement de 3,50 m au plus sans remblais et de 1,50 m au plus avec remblais (art. 2.2.10)",
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 15 % (art. 2.1.1)",
        "Les constructions s'implanteront à 10 m au moins de la limite d'emprise publique des voies existantes ou futures (art. 2.1.3.1)",
        "Les constructions s'implanteront à 10 m au moins des limites séparatives (art. 2.1.3.2)",
        "Les murs de soutènement de remblais se tiendront en recul du double de leur hauteur au moins (art. 2.1.3.1 et 2.1.3.2)",
        "Les murs de soutènement ne dépasseront pas 3,50 m sans remblais et 1,50 m avec remblais (art. 2.2.10)",
      ],
    }],
    [["06042"], {
      dispositions: {
        "Implantation par rapport aux voies": "3 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "3 m au moins des limites séparatives (art. 2.1.3.2)",
      },
      obligations: ["Les constructions s'implanteront à 3 m au moins de la limite d'emprise publique des voies et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)"],
    }],
    [["06122"], {
      dispositions: {
        "Implantation par rapport aux limites séparatives": "constructions agricoles et annexes à un bâtiment principal, hors serres agricoles, admises au droit des limites séparatives si leur hauteur à l'égout ne dépasse pas 3 m, dans la limite d'un développé de façade de 10 m ; règle placée à l'article des voies (art. 2.1.3.1)",
      },
      obligations: ["Les constructions agricoles et annexes implantées en limite séparative, hors serres agricoles, ne dépasseront pas 3 m à l'égout ni 10 m de développé de façade (art. 2.1.3.1)"],
    }],
  ),
};

// Sous-zone Na, espaces naturels (tome 4, pages PDF 50 à 58) : base du secteur Nap, non exportée (Na a sa fiche
// dans app/reglements-plum.js).
const NA_ADMIS = [
  `Équipements d'intérêt collectif et services publics ${COMPATIBLES}`,
  LTI,
  "activités agricoles, pastorales et forestières sans construction ou installation",
  "aménagements et équipements d'intérêt public et de services collectifs liés à la gestion du fleuve Var et des autres cours d'eau, ou aux infrastructures de transports et déplacements du Plan de Déplacements Urbains",
  AFFOUILLEMENTS,
];
const NA = {
  sens: "espaces naturels (sous-zone Na)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `${NA_ADMIS.join(" ; ")} ; ${FIN_ADMIS}`,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_PASTICHE,
    "Stationnement": "Non réglementé (art. 2.5)",
    "Performance énergétique": "Non réglementée (art. 2.3)",
  },
  obligations: [
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PLUVIAL,
  ],
  communes: communes(
    [["06064"], {
      dispositions: {
        "Destinations admises sous conditions": "dans le secteur des Breguières, aménagements et équipements d'intérêt public et de services collectifs liés aux infrastructures permettant une opération d'aménagement d'ensemble (art. 1.2.4)",
        "Hauteur": HAUTEUR_7_9,
      },
      obligations: [O_HAUTEUR_7_9],
    }],
    [["06122"], {
      dispositions: {
        "Destinations admises sous conditions": "dans le secteur dit Coteaux du Var, aménagements et équipements d'intérêt public et de services collectifs liés aux infrastructures permettant une opération d'aménagement d'ensemble (art. 1.2.4)",
        "Hauteur": "3,5 m à l'égout et hauteur frontale de 5 m au plus (art. 2.1.2)",
      },
      obligations: ["La hauteur des constructions ne dépassera pas 3,5 m à l'égout et 5 m de hauteur frontale (art. 2.1.2)"],
    }],
    [["06011"], {
      dispositions: {
        "Hauteur": "la hauteur apparente d'un mur de soutènement, entre ce mur et le pied de la façade la plus basse, est comptée dans la hauteur frontale lorsqu'elle dépasse 2 m (art. 2.1.2)",
        "Aspect extérieur": "objets mobiliers autorisés implantés discrètement, posés ou ancrés superficiellement au sol et réversibles (art. 2.2.2) ; pergolas et piscines en toiture interdites (art. 2.2.6)",
        [EAU]: EAU_RACCORDEMENT,
      },
      obligations: ["Les objets mobiliers seront posés ou ancrés superficiellement au sol et réversibles (art. 2.2.2)", O_EAU_RACCORDEMENT],
    }],
    [["06109", "06114", "06157"], {
      dispositions: { "Hauteur": HAUTEUR_7_9 },
      obligations: [O_HAUTEUR_7_9],
    }],
    [["06109"], { dispositions: { [EAU]: EAU_NON_REGLEMENTEE } }],
    [["06088"], {
      dispositions: {
        "Hauteur": "7 m à l'égout, mesurés depuis le terrain naturel ou excavé (art. 2.1.2)",
        "Implantation par rapport aux voies": "implantation admise jusqu'à la limite de l'emprise publique, de la voie existante ou de la limite d'implantation graphique (emplacement réservé de voirie, trait continu rouge ou marge de recul en tireté vert du plan de zonage) ; dans les reculs, accès réduits au strict minimum et leurs dalles de couverture plantées, murs de soutènement de moins de 2 m (sans limite en cas de reconstitution du terrain existant), bassins d'eaux pluviales enterrés, aire de conteneurs d'ordures ménagères au niveau de la voie et végétalisée ; volumes habitables des habitations en retrait supplémentaire de 10 m de la pénétrante du Paillon et de l'autoroute A8 et de 8 m de leurs bretelles d'accès, hors annexes ; en surplomb des voies, travaux sur les bâtiments protégés au titre de l'article L.151-19 du Code de l'urbanisme et locaux techniques et industriels des administrations publiques (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "dans les reculs, accès réduits au strict minimum, murs de soutènement, bassins d'eaux pluviales enterrés, escaliers de secours sur un bâtiment existant, locaux techniques et industriels des administrations publiques, travaux sur les bâtiments protégés au titre de l'article L.151-19 du Code de l'urbanisme, aires de conteneurs au niveau de la voie et végétalisées, isolation thermique extérieure empiétant de 20 cm au plus (art. 2.1.3.2)",
        "Aspect extérieur": "antennes de téléphonie mobile et leurs armoires, édicules techniques, ensembles d'émission ou de réception radioélectrique, relais téléphoniques et paraboles non visibles des voies admis si leur impact visuel est limité, interdits sur les bâtiments protégés ou d'intérêt architectural ; aires de stationnement sur terrasse ou sur dalle couvertes de pergolas (art. 2.2.9) ; clôtures de 2,50 m au plus, hors équipements publics (art. 2.2.11)",
        [EAU]: EAU_RACCORDEMENT,
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 7 m à l'égout, mesurée depuis le terrain naturel ou excavé (art. 2.1.2)",
        "Les volumes habitables des habitations se tiendront à 10 m au moins de la pénétrante du Paillon et de l'autoroute A8 et à 8 m au moins de leurs bretelles d'accès (art. 2.1.3.1)",
        "Les aires de stationnement aménagées sur terrasse ou sur dalle seront couvertes de pergolas (art. 2.2.9)",
        O_EAU_RACCORDEMENT,
      ],
    }],
    [["06027"], {
      dispositions: {
        "Implantation par rapport aux voies": "recul de 10 m au moins des berges de la Cagne (art. 2.1.3.1)",
        "Aspect extérieur": ARTICLE_2_2_OMBRIERES_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: ["Les constructions se tiendront à 10 m au moins des berges de la Cagne (art. 2.1.3.1)"],
    }],
    [["06126"], {
      dispositions: {
        "Aspect extérieur": "constructions aussi peu visibles que possible et noyées dans la végétation ; remblais interdits (art. 2.2.2)",
        [EAU]: EAU_RACCORDEMENT,
      },
      obligations: ["Aucun remblai ne sera réalisé (art. 2.2.2)", O_EAU_RACCORDEMENT],
    }],
    [["06149"], {
      dispositions: {
        "Aspect extérieur": "cabanons en bois interdits (art. 2.2.4) ; bâtiments agricoles en bardage métallique interdits (art. 2.2.5)",
        [EAU]: EAU_RACCORDEMENT,
      },
      obligations: ["Aucun cabanon en bois ni bâtiment agricole en bardage métallique ne sera construit (art. 2.2.4 et 2.2.5)", O_EAU_RACCORDEMENT],
    }],
    [["06006"], {
      dispositions: { "Aspect extérieur": "fenêtres de toit admises si intégrées à la toiture ; terrasses tropéziennes interdites (art. 2.2.6)" },
      obligations: ["Les fenêtres de toit seront intégrées à la toiture et aucune terrasse tropézienne ne sera réalisée (art. 2.2.6)"],
    }],
    [["06120"], {
      dispositions: { "Aspect extérieur": "superstructures au-delà du plan de toiture interdites, sauf souches de cheminées ; superstructures et édicules limités à 0,50 m au-dessus de l'égout (art. 2.2.9)" },
      obligations: ["Les superstructures et édicules ne dépasseront pas 0,50 m au-dessus de l'égout du toit (art. 2.2.9)"],
    }],
    [["06025"], {
      dispositions: { "Aspect extérieur": "murs de soutènement limités à 1,20 m de hauteur (art. 2.2.10)" },
      obligations: ["Les murs de soutènement ne dépasseront pas 1,20 m de hauteur (art. 2.2.10)"],
    }],
    [["06075"], {
      dispositions: { "Aspect extérieur": "murs de soutènement de remblais en recul du double de leur hauteur au moins (art. 2.2.10) ; murs-bahuts proscrits (art. 2.2.11)" },
      obligations: ["Les clôtures ne comporteront pas de mur-bahut (art. 2.2.11)"],
    }],
    [["06046", "06114", "06121", "06117"], {
      dispositions: { [EAU]: EAU_RACCORDEMENT },
      obligations: [O_EAU_RACCORDEMENT],
    }],
    [["06153"], { dispositions: { [EAU]: EAU_VALDEBLORE } }],
  ),
};

// Secteur Nap de la sous-zone Na, espaces naturels (tome 4, pages PDF 50 à 58).
const NAP = {
  ...NA,
  sens: "espaces naturels, sous-zone Na (secteur Nap)",
  dispositions: {
    ...NA.dispositions,
    "Destinations admises sous conditions": `${NA_ADMIS.join(" ; ")} ; en Nap, aménagements et équipements de type ponts et franchissement du Var, s'ils sont d'intérêt public et de services collectifs ; ${FIN_ADMIS}`,
  },
  obligations: [
    "Les ponts et franchissements du Var seront d'intérêt public et de services collectifs (art. 1.2.4)",
    ...NA.obligations,
  ],
};

// Sous-zone Nc, espaces naturels (tome 4, pages PDF 71 à 78) : base du secteur Ncp, non exportée (Nc a sa fiche
// dans app/reglements-plum.js).
const NC_ADMIS = [
  "Constructions et installations nécessaires à l'exploitation agricole, notamment maraîchère, pastorale ou forestière",
  "extensions mesurées des habitations",
  "annexes aux habitations sans atteinte à la sauvegarde des espaces naturels et des paysages",
  `changement de destination en habitation des constructions repérées au plan de zonage par un triangle vert, ${COMPATIBLES}`,
  EQUIPEMENTS,
  LTI,
  AFFOUILLEMENTS,
];
const NC = {
  sens: "espaces naturels (sous-zone Nc)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `${NC_ADMIS.join(" ; ")} ; ${EXTENSIONS_HAUT_PAYS} ; ${FIN_ADMIS}`,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `${VOIES_5.charAt(0).toUpperCase()}${VOIES_5.slice(1)}, non réglementée dans les communes du Haut-Pays ; ${A8_BRETELLES} ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `5 m au moins des limites séparatives, non réglementée dans les communes du Haut-Pays ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_PASTICHE,
    "Stationnement": "Non réglementé (art. 2.5)",
    "Performance énergétique": "Non réglementée (art. 2.3)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage ou spécificité locale (art. 2.1.2)",
    "Hors communes du Haut-Pays, les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Hors communes du Haut-Pays, les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    O_PLUVIAL,
  ],
  communes: communes(
    [["06013"], {
      dispositions: { "Destinations admises sous conditions": "le long du chemin de Saint-Blaise, artisanat et commerce de détail en lien avec les productions locales, dans le volume des constructions existantes et sans nuisances pour le voisinage (art. 1.2.4)" },
      obligations: ["L'artisanat et le commerce de détail le long du chemin de Saint-Blaise s'inscriront dans le volume des constructions existantes (art. 1.2.4)"],
    }],
    [["06123"], {
      dispositions: { "Destinations admises sous conditions": "aménagements, constructions, installations et ouvrages liés ou nécessaires à l'exploitation et à la mise en sécurité de l'autoroute, et affouillements et exhaussements qui lui sont liés (art. 1.2.4)" },
    }],
    [["06122"], {
      dispositions: {
        "Hauteur": "5,5 m à l'égout et hauteur frontale de 7 m au plus (art. 2.1.2)",
        [EAU]: EAU_NON_REGLEMENTEE,
      },
      obligations: ["La hauteur des constructions ne dépassera pas 5,5 m à l'égout et 7 m de hauteur frontale (art. 2.1.2)"],
    }],
    [["06144"], {
      dispositions: {
        "Aspect extérieur": "règles propres aux abris de jardin et réserves à outils dans le cahier de prescriptions architecturales (art. 2.2.4)",
        [EAU]: EAU_NON_REGLEMENTEE,
      },
      obligations: ["Les abris de jardin et réserves à outils respecteront les règles du cahier de prescriptions architecturales (art. 2.2.4)"],
    }],
    [["06127"], {
      dispositions: { "Aspect extérieur": "clôtures autour des installations du parc Alpha non soumises aux règles de hauteur, pour des impératifs de sécurité (art. 2.2.11)" },
    }],
    [["06102"], { dispositions: { [EAU]: EAU_NON_REGLEMENTEE } }],
    [["06153"], { dispositions: { [EAU]: EAU_VALDEBLORE } }],
  ),
};

// Secteur Ncp de la sous-zone Nc, espaces naturels (tome 4, pages PDF 71 à 78).
const NCP = {
  ...NC,
  sens: "espaces naturels, sous-zone Nc (secteur Ncp)",
  dispositions: {
    ...NC.dispositions,
    "Destinations interdites": `${sansReference(INTERDITS_A_N)} ; en Ncp, piscines (art. 1.1)`,
    "Destinations admises sous conditions": `${NC_ADMIS.join(" ; ")} ; en Ncp, établissements d'hébergement recevant du public de type refuge ; ${EXTENSIONS_HAUT_PAYS} ; ${FIN_ADMIS}`,
  },
  obligations: [
    "Aucune piscine ne sera construite en Ncp (art. 1.1)",
    ...NC.obligations,
  ],
};

// Sous-zone Nh, secteurs de taille et de capacité d'accueil limitées en zone naturelle : base non exportée de
// Nh1, Nh2 et Nh3, qui ont chacun leur chapitre (tome 4, pages PDF 106 à 126), sans spécificité locale.
const NH_AGRICOLE = "constructions et installations nécessaires à l'exploitation agricole, notamment maraîchère, pastorale ou forestière";
const NH = {
  sens: "espaces naturels, secteurs de taille et de capacité d'accueil limitées (sous-zone Nh)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Mixité sociale et fonctionnelle": "Non réglementée (art. 1.3)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Non réglementée ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Stationnement": "Non réglementé (art. 2.5)",
    "Performance énergétique": "Non réglementée (art. 2.3)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    O_COURS_D_EAU,
    O_PLUVIAL,
  ],
  communes: {},
};

// Secteur Nh1, espaces naturels, secteur de taille et de capacité d'accueil limitées (tome 4, pages PDF 106 à 112).
const NH1 = {
  ...NH,
  sens: "espaces naturels, secteur de taille et de capacité d'accueil limitées de la sous-zone Nh (secteur Nh1)",
  dispositions: {
    ...NH.dispositions,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics ${COMPATIBLES}, relevant de la sous-destination locaux techniques et industriels des administrations publiques et assimilées ; ${NH_AGRICOLE} ; changement de destination en habitation des constructions repérées au plan de zonage par un triangle vert, ${COMPATIBLES} ; constructions d'habitation respectant les prescriptions et implantations reportées au plan de zonage ; ${AFFOUILLEMENTS} ; ${FIN_ADMIS}`,
    "Emprise au sol": "Constructions implantées dans les secteurs mentionnés au plan de zonage (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage ; hauteur non réglementée pour les locaux techniques et industriels des administrations publiques et assimilées (art. 2.1.2)",
    "Aspect extérieur": ASPECT_PASTICHE,
  },
  obligations: [
    "Les constructions s'implanteront dans les secteurs mentionnés au plan de zonage (art. 2.1.1)",
    "Les constructions d'habitation respecteront les prescriptions et implantations reportées au plan de zonage (art. 1.2.4)",
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage et hors locaux techniques et industriels des administrations publiques et assimilées (art. 2.1.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PLUVIAL,
  ],
};

// Secteur Nh2, espaces naturels, secteur de taille et de capacité d'accueil limitées (tome 4, pages PDF 113 à 119).
const NH2 = {
  ...NH,
  sens: "espaces naturels, secteur de taille et de capacité d'accueil limitées de la sous-zone Nh (secteur Nh2)",
  dispositions: {
    ...NH.dispositions,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics ${COMPATIBLES}, relevant des sous-destinations locaux techniques et industriels des administrations publiques et assimilées ou aires d'accueil des gens du voyage ; ${NH_AGRICOLE} ; ${AFFOUILLEMENTS} ; ${FIN_ADMIS}`,
    "Aspect extérieur": `${TOITURES_TERRASSES} ; toitures généralement à 2 pentes ; ${PASTICHE} ; ${ASPECT_SUITE.replace(" (art. 2.2", " ; exceptionnellement, selon la topographie (vue sur terrain voisin…), clôtures pleines admises en limite séparative, arborées, de 2 m au plus et fortement intégrées au paysage (art. 2.2")}`,
  },
  obligations: [
    ...NH.obligations.slice(0, 1),
    O_A8_BRETELLES,
    ...NH.obligations.slice(1),
    "Les clôtures pleines admises exceptionnellement en limite séparative seront arborées et ne dépasseront pas 2 m (art. 2.2.11)",
  ],
};

// Secteur Nh3, espaces naturels, secteur de taille et de capacité d'accueil limitées (tome 4, pages PDF 120 à 126).
const NH3 = {
  ...NH,
  sens: "espaces naturels, secteur de taille et de capacité d'accueil limitées de la sous-zone Nh (secteur Nh3)",
  dispositions: {
    ...NH.dispositions,
    "Destinations interdites": `Tout ce que l'article 1.2 n'admet pas ; ${VALLONS} (art. 1.1)`,
    "Destinations admises sous conditions": `Dans le polygone reporté au plan de zonage, augmentation de la surface de plancher des refuges dans la limite de 85 m² au total ; équipements d'intérêt collectif et services publics ${COMPATIBLES}, relevant de la sous-destination locaux techniques et industriels des administrations publiques et assimilées ; ${NH_AGRICOLE} ; ${AFFOUILLEMENTS} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Implantation par rapport aux voies": `Non réglementée ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": `${PASTICHE.charAt(0).toUpperCase()}${PASTICHE.slice(1)} ; ${TOITURES_MONTAGNE} ; ${ASPECT_SUITE}`,
  },
  obligations: [
    "Dans le polygone reporté au plan de zonage, la surface de plancher des refuges n'augmentera pas de plus de 85 m² au total (art. 1.2.3)",
    ...NH.obligations,
    "Les toitures dont la pente s'ouvre sur les voies publiques ou privées seront munies de barres à neige (art. 2.2.6)",
  ],
};

export const ZONES = { Ab: AB, Ae: AE, Nap: NAP, Ncp: NCP, Nh1: NH1, Nh2: NH2, Nh3: NH3 };
