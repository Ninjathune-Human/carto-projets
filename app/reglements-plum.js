// Règlement écrit du PLUm de la Métropole Nice Côte d'Azur : fiches des sous-zones, rédigées à partir du
// règlement en vigueur après la modification simplifiée n° 3 (11 juillet 2025) et la mise en compatibilité
// de la ligne 5 du tramway (arrêté préfectoral du 27 juillet 2026) : dispositions générales, tome 1 (zones
// UA à UD) et tome 3 (zones UP, US, UT, UZ, 1AU et 2AU). Modèle et usage : app/reglements.js.
//
// Chaque sous-zone a son chapitre (articles 1.1 à 3.2), dont chaque article peut finir par des
// « spécificités locales » propres à une commune : une fiche porte donc les règles de la sous-zone et, par
// commune (code INSEE), ce que ses spécificités y ajoutent ou y changent. Une commune absente de `communes`
// n'a pas ses spécificités reprises : la note le dit.

const SUJETS = ["Destinations interdites", "Destinations admises sous conditions", "Mixité sociale et fonctionnelle",
  "Emprise au sol", "Hauteur", "Implantation par rapport aux voies", "Implantation par rapport aux limites séparatives", "Aspect extérieur",
  "Espaces verts et abords", "Stationnement", "Performance énergétique", "Équipements d'intérêt collectif et services publics"];

// Dispositions générales du règlement, communes à toutes les zones.
const GENERALES = {
  "Stationnement": "Normes par destination, selon le secteur de desserte porté aux documents graphiques, sauf règle ou spécificité locale de l'article 2.5 de la zone. Logement, dans le corridor de transports en commun : 1 place pour 80 m² de surface de plancher et une par logement au moins, logement social : 1 place pour 2 logements ; en secteur d'intérêt métropolitain : 1 place pour 60 m², logement social : 1 place pour 2 logements ; en secteur intermédiaire : 1,2 place par logement, logement social : 1 place par logement ; hors corridor : 1 place pour 80 m² de surface de plancher plus 1 place par logement, logement social : 1 place par logement (dispositions générales, art. 15.1)",
  "Performance énergétique": "Consommation d'énergie primaire inférieure de 15 % au Cepmax de la réglementation thermique 2012 ; constructions de plus de 500 m² de surface de plancher : référentiel environnemental au choix, de niveau équivalent au bronze du référentiel BDM au moins ; dans l'opération d'intérêt national Éco-Vallée : référentiel Ecovallée qualité (dispositions générales, art. 24)",
  "Équipements d'intérêt collectif et services publics": "Là où le règlement les admet, ils peuvent être édifiés nonobstant les articles 2.1.1, 2.1.3 et 2.4 de la zone, sauf disposition contraire ; les locaux techniques et industriels des administrations publiques ne sont pas tenus par les hauteurs de zone (dispositions générales, art. 13)",
};

// Textes que plusieurs sous-zones partagent, écrits une fois : la note réunit les obligations identiques.
const RISQUES_ET_BRUIT = "dans les périmètres de risques naturels et du plan d'exposition au bruit, tout ce que l'article 1.2 n'admet pas";
const CONDITIONS_RISQUES_ET_BRUIT = "dans les périmètres de risques naturels, conditions des plans de prévention des risques ; sous le plan d'exposition au bruit, ses conditions d'isolation acoustique";
const MIXITE = "Emplacements réservés pour logements : prescriptions de la liste du document n° 7 ; secteurs à pourcentage de logements sociaux : part de la surface de plancher de logements fixée au tableau du document n° 7 ; un emplacement réservé pour mixité sociale l'emporte sur le périmètre qui le contient (art. 1.3.1 et 1.3.3)";
const COURS_D_EAU = "recul de 5 m de l'axe et de 3 m des berges des cours d'eau à ciel ouvert de la trame verte et bleue";
const CLOTURES = "soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins ; clôtures de 2 m au plus, mur-bahut de 0,50 m au plus, portails de 2,50 m au plus, brise-vues interdits ; blanc pur interdit en grande surface";
const DEMOLITION_CAGNES = "secteurs du plan de zonage où le permis peut être subordonné à la démolition de constructions existantes (zones non aedificandi le long des corridors écologiques) (art. 2.4)";
const ARTICLE_2_2_CAGNES = "l'article 2.2 ne s'applique pas aux équipements d'intérêt collectif et services publics ; les soutènements d'un transport en site propre échappent à la règle de hauteur (art. 2.2)";
const BDM_CAGNES = "constructions de plus de 500 m² de surface de plancher : référentiel BDM, niveau argent au moins (art. 2.3)";
const VELOS_CAGNES = "local à vélos réductible de moitié avec un rangement sur deux niveaux (hauteur libre de plus de 2,80 m, circulation de 2 m)";
const RETRAIT_CAGNES = "un retrait peut être imposé si le bâtiment voisin est en retrait de la limite latérale ou si le terrain jouxte une zone discontinue (UC ou UD)";

const O_OAP = "Le projet sera compatible avec les orientations d'aménagement et de programmation du PLUm (art. 1.2)";
const O_COMPOSTAGE = "Les espaces libres d'une construction d'habitation, ou produisant des ordures ménagères fermentescibles, comporteront un dispositif de compostage (art. 2.4)";
const O_PLUVIAL = "Les eaux pluviales seront gérées selon le règlement d'assainissement métropolitain et le zonage d'assainissement pluvial (art. 3.2.2)";
const O_AUTOROUTE = "Les constructions se tiendront à 10 m au moins de la limite du domaine public autoroutier concédé, hors constructions de stationnement (art. 2.1.3.1)";
const O_BDM = "Toute construction de plus de 500 m² de surface de plancher respectera le référentiel BDM au niveau argent au moins (art. 2.3)";

// Sous-zone UPh, zone de projets (tome 3, pages 109 à 119).
const UPH = {
  sens: "zone de projets (sous-zone UPh)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières, entrepôts et industries (sauf orientation d'aménagement La Pointe à Saint-André-de-la-Roche), garages collectifs, campings, habitations légères de loisirs, parcs d'attraction, parcs résidentiels de loisirs, villages de vacances, terrains de sports motorisés, carrières, dépôts de matériaux, de ferraille et de véhicules hors d'usage, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; installations classées liées à la vie quotidienne, sans incommodité anormale pour le voisinage ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "15 m au plus, sauf hauteur portée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Implantation admise jusqu'en limite séparative (art. 2.1.3.2)",
    "Aspect extérieur": `Toitures-terrasses admises, traitées comme une cinquième façade ; installations en superstructure de 3 m au plus au-dessus de l'égout ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles ; pas de part d'espaces verts fixée (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 15 m, sauf hauteur portée au plan de zonage ou admise par une spécificité locale (art. 2.1.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations interdites": "les garages collectifs ne sont pas interdits (art. 1.1.3)",
        "Destinations admises sous conditions": "affouillements et exhaussements liés et nécessaires aux occupations autorisées, sans compromettre la stabilité des sols ni l'écoulement des eaux (art. 1.2.3)",
        "Mixité sociale et fonctionnelle": "le pourcentage porte sur le nombre de logements, affectés au logement locatif social (art. 1.3.3)",
        "Hauteur": "30 m admis sur 10 % au plus de l'emprise de la zone ; rez-de-chaussée sur voie majoré de 1 m (hauteur de rez-de-chaussée de 3,5 à 4 m), la hauteur maximale étant majorée d'autant ; un niveau de plus, de 3 m à l'égout, limité à 30 % de la surface de plancher du niveau inférieur ; éléments architecturaux non habitables exclus du calcul ; raccord à un pignon limitrophe existant admis sans dépasser sa hauteur (art. 2.1.2)",
        "Implantation par rapport aux voies": "10 m au moins de la limite du domaine public autoroutier concédé, sauf constructions de stationnement, admises à l'alignement ; saillies de 1 m à 3,5 m du sol de l'espace public, de 2 m à 5 m du sol (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": `${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": ARTICLE_2_2_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
        "Stationnement": `obligations appréciées à l'échelle de la ZAC, non de chaque autorisation d'urbanisme ; aires de livraison non réglementées ; ${VELOS_CAGNES} (art. 2.5)`,
        "Performance énergétique": BDM_CAGNES,
      },
      obligations: [
        "Dans un secteur de mixité sociale, le programme affectera au logement locatif social la part du nombre de logements fixée au document n° 7 (art. 1.3.3)",
        O_AUTOROUTE,
        O_BDM,
      ],
    },
  },
};

// Sous-zone UBe, extension des centres urbains, quartiers denses continus (tome 1, pages 159 à 171).
const UBE = {
  sens: "extension des centres urbains, quartiers denses continus (sous-zone UBe)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, campings, habitations légères de loisirs, parcs d'attraction, terrains de sports motorisés, carrières, dépôts de matériaux et de ferraille, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; extension des constructions agricoles existantes ; dans la zone de protection de la nappe alluviale du Var, affouillements et exhaussements sans incidence sur la nappe ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "15 m à l'égout ; faîtage et hauteur frontale non réglementés (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement des voies ou de la limite de l'emprise publique ; ordonnancement différent admis pour une composition d'ensemble ; piscines à 3 m au moins ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "En limite séparative ou à 5 m au moins ; piscines à 3 m au moins (art. 2.1.3.2)",
    "Aspect extérieur": `Toitures-terrasses admises, traitées comme une cinquième façade ; installations techniques en toiture de 1 m au plus, hors antennes et édicules d'ascenseur ; climatiseurs invisibles de l'espace public, interdits en saillie sur la façade principale et sur rue ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "10 % au moins du terrain en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts en pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 15 m à l'égout, sauf spécificité locale (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement des voies ou de la limite de l'emprise publique, sauf exception prévue par l'article (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite séparative ou à 5 m au moins (art. 2.1.3.2)",
    "10 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations admises sous conditions": "constructions et installations des services publics et d'intérêt collectif liées à l'activité ferroviaire admises sous l'emprise de l'autoroute (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": "dans un périmètre de mixité sociale, opération de logements de 400 m² ou plus : 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2) ; hauteur libre sous dalle des rez-de-chaussée de 4,00 à 5,50 m le long des avenues commerçantes structurantes, de 3,50 m au moins le long des autres axes (art. 1.3.6) ; rez-de-chaussée de commerce de détail le long de l'avenue de Grasse (art. 1.3.7)",
        "Hauteur": "bâtiments en R+4 ; rez-de-chaussée sur voie majoré de 1 m (hauteur de rez-de-chaussée de 3,5 à 4 m), la hauteur maximale étant majorée d'autant ; attiques admis au-delà, de 3,50 m au plus sur 30 % de la surface de plancher du niveau inférieur, en retrait de 3 m sur rue et de 1,50 m sur cour (1,50 m sur rue pour un bâtiment de moins de 12 m d'épaisseur) ; 25 m à l'égout pour les services publics liés à l'activité ferroviaire ; hauteur différente admise ou imposée pour harmoniser une séquence urbaine (art. 2.1.2)",
        "Implantation par rapport aux voies": "retrait admis sur un terrain de 2 000 m² au moins, pour une composition d'ensemble de qualité ou un raccord aux pignons mitoyens ; saillies sur l'espace public de 1 m (espace public de moins de 6 m), 1,50 m (de 6 à 12 m), 2 m (plus de 12 m) ; 10 m au moins de la limite du domaine public autoroutier concédé, sauf constructions de stationnement, admises à l'alignement (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": `contre un mur pignon existant, implantation en limite à hauteur similaire ; saillies de 1 m admises ; ${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": ARTICLE_2_2_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
        "Stationnement": `${VELOS_CAGNES} (art. 2.5)`,
        "Performance énergétique": BDM_CAGNES,
      },
      obligations: [
        "Les bâtiments seront en R+4, attiques en retrait admis au-delà (art. 2.1.2)",
        "Dans un périmètre de mixité sociale, une opération de logements de 400 m² de surface de plancher ou plus comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1 (art. 1.3.2)",
        O_AUTOROUTE,
        O_BDM,
      ],
    },
  },
};

/** Règlement du PLUm : document, sujets, dispositions générales et sous-zones qui ont une fiche. */
export const REGLEMENT_PLUM = {
  id: "PLUM",
  nom: "Règlement du plan local d'urbanisme métropolitain (PLUm) de la Métropole Nice Côte d'Azur",
  nomCourt: "PLUm",
  approbation: "approuvé le 25 octobre 2019, dans sa rédaction issue de la modification simplifiée n° 3 du 11 juillet 2025 et de la mise en compatibilité du 27 juillet 2026 (ligne 5 du tramway)",
  lien: "https://www.nicecotedazur.org/services/urbanisme/plum/plu-metropolitain-en-vigueur/",
  lienLibelle: "Règlement écrit",
  reserve: "Le règlement fait seul foi ; ses dispositions générales, les orientations d'aménagement et de programmation et les documents graphiques le complètent",
  sujets: SUJETS,
  generales: GENERALES,
  zones: { UPh: UPH, UBe: UBE },
};
