// Règlement écrit du PLUm de la Métropole Nice Côte d'Azur : fiches des sous-zones, rédigées à partir du
// règlement en vigueur après la modification simplifiée n° 3 (11 juillet 2025) et la mise en compatibilité
// de la ligne 5 du tramway (arrêté préfectoral du 27 juillet 2026) : dispositions générales, tome 1 (zones
// UA à UD) et tome 3 (zones UP, US, UT, UZ, 1AU et 2AU). Modèle et usage : app/reglements.js.
// Sous-zones à fiche : celles de Cagnes-sur-Mer que ces deux tomes couvrent. Les tomes des zones UE, UF, UL,
// UM, A et N ne sont pas repris : leurs sous-zones n'ont pas de fiche.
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
const NAPPE_DU_VAR = "dans la zone de protection de la nappe alluviale du Var, affouillements et exhaussements sans incidence sur la nappe";
const MIXITE_REGLES = "Emplacements réservés pour logements : prescriptions de la liste du document n° 7 ; secteurs à pourcentage de logements sociaux : part de la surface de plancher de logements fixée au tableau du document n° 7 ; un emplacement réservé pour mixité sociale l'emporte sur le périmètre qui le contient";
const MIXITE = `${MIXITE_REGLES} (art. 1.3.1 et 1.3.3)`;
const COURS_D_EAU = "recul de 5 m de l'axe et de 3 m des berges des cours d'eau à ciel ouvert de la trame verte et bleue";
const TOITURES_TERRASSES = "Toitures-terrasses admises, traitées comme une cinquième façade";
const CLIMATISEURS = "climatiseurs invisibles de l'espace public, interdits en saillie sur la façade principale et sur rue";
const CLOTURES = "soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins ; clôtures de 2 m au plus, mur-bahut de 0,50 m au plus, portails de 2,50 m au plus, brise-vues interdits ; blanc pur interdit en grande surface";
const DEMOLITION_SECTEURS = "secteurs du plan de zonage où le permis peut être subordonné à la démolition de constructions existantes (zones non aedificandi le long des corridors écologiques)";
const DEMOLITION_CAGNES = `${DEMOLITION_SECTEURS} (art. 2.4)`;
const EQUIPEMENTS_HORS_2_2 = "l'article 2.2 ne s'applique pas aux équipements d'intérêt collectif et services publics";
const SOUTENEMENTS_TRANSPORT = "les soutènements d'un transport en site propre échappent à la règle de hauteur";
const ARTICLE_2_2_CAGNES = `${EQUIPEMENTS_HORS_2_2} ; ${SOUTENEMENTS_TRANSPORT} (art. 2.2)`;
const BDM_CAGNES = "constructions de plus de 500 m² de surface de plancher : référentiel BDM, niveau argent au moins (art. 2.3)";
const T1_T2 = "dans un périmètre de mixité sociale, opération de logements de 400 m² de surface de plancher ou plus : 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement";
const VELOS_CAGNES = "local à vélos réductible de moitié avec un rangement sur deux niveaux (hauteur libre de plus de 2,80 m, circulation de 2 m)";
const RETRAIT_CAGNES = "un retrait peut être imposé si le bâtiment voisin est en retrait de la limite latérale ou si le terrain jouxte une zone discontinue (UC ou UD)";

const O_OAP = "Le projet sera compatible avec les orientations d'aménagement et de programmation du PLUm (art. 1.2)";
const O_COMPOSTAGE = "Les espaces libres d'une construction d'habitation, ou produisant des ordures ménagères fermentescibles, comporteront un dispositif de compostage (art. 2.4)";
const O_PLUVIAL = "Les eaux pluviales seront gérées selon le règlement d'assainissement métropolitain et le zonage d'assainissement pluvial (art. 3.2.2)";
const O_AUTOROUTE = "Les constructions se tiendront à 10 m au moins de la limite du domaine public autoroutier concédé, hors constructions de stationnement (art. 2.1.3.1)";
const O_BDM = "Toute construction de plus de 500 m² de surface de plancher respectera le référentiel BDM au niveau argent au moins (art. 2.3)";
const O_T1_T2 = "Dans un périmètre de mixité sociale, une opération de logements de 400 m² de surface de plancher ou plus comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1 (art. 1.3.2)";
const O_PLEINE_TERRE_40 = "40 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)";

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

// Sous-zone UAc, vieilles villes et vieux villages (tome 1, pages 49 à 65).
const UAC = {
  sens: "vieilles villes et vieux villages (sous-zone UAc)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, dépôts de matériaux à l'air libre, de ferraille, d'épaves et de matériaux de démolition, campings et caravanages, habitations légères de loisirs, caravanes isolées, parcs d'attraction, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; affouillements de plus de 3 m sur 20 m le long des voies repérées par une bande de couleur ; toute construction dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés au plan de zonage ; ${RISQUES_ET_BRUIT} (art. 1.1.1, 1.1.2 et 1.1.3)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts de matériaux induits par des mouvements de sol liés à une opération autorisée, ou liés au traitement des déchets ; extension des constructions agricoles existantes ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "12 m à l'égout (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement des voies et emprises publiques ; en cas de retrait, même retrait que les bâtiments voisins ; piscines à 3 m au moins de la limite des emprises publiques, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Sur une ou deux limites séparatives, ou en retrait, à 4 m au moins des limites et à une distance au moins égale à la différence d'altitude diminuée de 3 m (l ≥ da-3) ; piscines à 3 m au moins des limites, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": "Communes du littoral : toitures à une ou plusieurs pentes de 25 à 35 %, toitures-terrasses, tropéziennes et fenêtres de toit (sauf accès à la toiture) interdites ; aucun réseau ni dispositif technique visible en façade ; saillies interdites sauf toitures et balcons sur voie admis exceptionnellement, de 90 cm au plus à partir du premier étage, vérandas sur balcons et fermetures de loggias et terrasses interdites ; menuiseries et volets en bois, blanc interdit ; superstructures au-delà du plan de toiture interdites hors souches de cheminées, capteurs solaires interdits ; climatiseurs et paraboles invisibles de l'espace public, climatiseurs interdits en saillie ; enseignes de 0,50 m de hauteur au plus ; en zone 4 de la trame verte et bleue, mur-bahut de clôture de 0,50 m au plus avec ouvertures pour la petite faune ; voir le cahier de prescriptions architecturales (art. 2.2)",
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf spécificité locale (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement des voies et emprises publiques, ou avec le même retrait que les bâtiments voisins (art. 2.1.3.1)",
    "Les constructions s'implanteront sur une ou deux limites séparatives, ou en retrait de 4 m au moins, sauf spécificité locale (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations admises sous conditions": "démolitions, extensions et surélévations de bâtiments patrimoniaux admises sans atteinte à leur valeur, ou si la sécurité, la salubrité ou la mise en valeur du terrain l'exigent ; commerces de détail de 500 m² de surface de plancher au plus, que l'article 1.2.4 limite à 300 m² dans le reste de la zone (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": "extension du rez-de-chaussée d'un commerce de détail sur la cour intérieure de l'îlot admise avec toiture végétalisée ou verrière, nuisances techniques reportées en toiture supérieure (art. 1.3.5) ; hauteur libre sous dalle des rez-de-chaussée de 4 à 5,50 m le long des avenues commerçantes structurantes, de 3,50 m au moins le long des autres axes, réductible selon la configuration, sous réserve de cohérence avec les bâtiments mitoyens (art. 1.3.6) ; rez-de-chaussée de commerces de détail le long des avenues de Nice, de la Gare et Renoir (art. 1.3.7)",
        "Emprise au sol": "projet d'ensemble sur plusieurs unités foncières : modification possible des emprises existantes, examinée au regard du site et du voisinage ; terrain dont un permis de démolir a été accordé : nouvelles constructions seulement sur l'emprise des bâtiments démolis (art. 2.1.1)",
        "Hauteur": "alignement possible sur la hauteur des bâtiments limitrophes ; 7 m au plus si aucune construction n'est présente sur les parcelles voisines ; hauteur dépassable pour rattacher la construction à un pignon existant, en tenant compte de la séquence urbaine ; secteur cœur de ville (boulevard Maréchal Juin, avenue de l'Hôtel des Postes, avenue Renoir, avenue de la Gare, rue des Palmiers) : 10 m à l'égout au plus, bâtiments en R+2 (art. 2.1.2)",
        "Implantation par rapport aux voies": "alignement des voies, sauf si la protection d'un élément patrimonial impose un retrait, autre implantation admise selon le contexte ; unité foncière traversante sur deux voies : 8 m au moins entre deux bâtiments d'habitat ; rue Anatole France : recul jardiné végétalisé de 3 m au moins en pleine terre pouvant être imposé (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": `d'une limite latérale à l'autre, en continuité sur 12 m au plus de profondeur depuis l'alignement existant, saillies comprises, dépassable pour rattacher la construction à un pignon limitrophe (même profondeur que le pignon s'il dépasse 12 m) ; au-delà, annexes à l'habitation de rez-de-chaussée seulement, en limite ou à 3 m au moins ; ${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} ; vieilles villes et vieux villages : architecture contemporaine possible après étude particulière, hors rénovation et restauration ; Haut-de-Cagnes : surélévations interdites et création de balcon nouveau interdite (art. 2.2)`,
        "Espaces verts et abords": `à Cros-de-Cagnes, espaces libres plantés d'essences régionales sur 3 m de profondeur le long des rues des Plaqueminiers, des Eucalyptus, des Fusains, Thiers, des Écoles et des passages de la Grève, des Ateliers et des Pêcheurs, avec 10 % d'espaces verts de l'unité foncière, pleine terre non exigée ; à Haut-de-Cagnes, espaces libres plantés d'essences régionales, 10 % d'espaces verts de l'unité foncière, pleine terre non exigée ; ${DEMOLITION_CAGNES}`,
        "Stationnement": "habitation : 1 place pour 60 m² de surface de plancher au moins et 1 place par logement ; hôtel et autre hébergement touristique : 1 place pour 100 m² ; commerce et activité de service, artisanat et commerce de détail, bureau : 1 place pour 80 m² ; en cas de démolition et reconstruction, totale ou partielle, aucune place exigée (art. 2.5)",
        "Performance énergétique": BDM_CAGNES,
      },
      obligations: [
        "Dans le secteur cœur de ville, la hauteur des constructions ne dépassera pas 10 m à l'égout et les bâtiments seront en R+2 (art. 2.1.2)",
        "Si aucune construction n'est présente sur les parcelles voisines, la hauteur ne dépassera pas 7 m (art. 2.1.2)",
        "Les constructions s'implanteront d'une limite latérale à l'autre, en continuité sur 12 m au plus de profondeur depuis l'alignement existant (art. 2.1.3.2)",
        "Le long des avenues de Nice, de la Gare et Renoir, les rez-de-chaussée accueilleront des commerces de détail (art. 1.3.7)",
        "Les espaces libres représenteront 10 % au moins d'espaces verts de l'unité foncière à Cros-de-Cagnes et à Haut-de-Cagnes (art. 2.4)",
        O_BDM,
      ],
    },
  },
};

// Sous-zone UCf, quartiers urbains denses discontinus, grands ensembles (tome 1, pages 321 à 340).
const UCF = {
  sens: "quartiers urbains denses discontinus, grands ensembles (sous-zone UCf)",
  dispositions: {
    "Destinations interdites": `Commerces de gros, entrepôts (sauf à Nice), industries, dépôts de véhicules, garages collectifs, campings, habitations légères de loisirs, parcs d'attraction, terrains de sports motorisés, carrières, dépôts de matériaux et de ferraille non admis à l'article 1.2, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; affouillements de plus de 3 m en bordure des voies repérées au plan, sur 20 m ; construction interdite dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus (sans limite à Nice) ; artisanat compatible avec la vocation de la zone ; exploitations agricoles sans bâtiment générant de périmètre de réciprocité ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts de matériaux liés à une opération autorisée dans la zone ou au service de traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "40 % ; constructions au sein des polygones d'implantation gabaritaire avec hauteur du plan de zonage (art. 2.1.1)",
    "Hauteur": "15 m à l'égout ; sans effet là où le plan de zonage précise une hauteur (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; marge de recul paysagère de 30 m de l'axe de la pénétrante Cagnes-Vence (avenue des Alpes) entre le rond-point du Drakkar et celui des gendarmes d'Ouvéa, et de 5 m de l'alignement actuel ou futur, de part et d'autre de la route de France entre l'avenue des Alpes et l'avenue de la Colle, plantées en majorité ; piscines à 3 m au moins, comptés depuis le bassin (sauf à Saint-Laurent-du-Var) ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 4 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin ; annexes en limite si leur hauteur à l'égout est de 2,50 m au plus sur 5 m linéaires de façade (sauf à Nice) (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes, armoires techniques associées et édicules d'ascenseur ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "40 % au moins du terrain en espaces verts, hors emplacement réservé, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts en pleine terre ; marges de recul en bordure de voie à dominante d'espace vert en pleine terre, hors viaducs ; arbres remarquables conservés, transplantés ou remplacés par deux arbres dont un de même essence ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 40 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 15 m à l'égout, sauf spécificité locale ou hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 4 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "40 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations admises sous conditions": "dans une opération d'aménagement de plusieurs bâtiments sur la même unité foncière, chaque rez-de-chaussée peut recevoir des commerces dans la limite de 300 m² de surface de plancher (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": "dans un périmètre de mixité sociale, opération de logements de 400 m² de surface de plancher ou plus : 40 % au plus du nombre de logements en T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2) ; le long des axes structurants de la plaine du Malvan (avenue des Alpes, avenue de Grasse) et de la plaine littorale (avenue de Nice, avenue Kennedy, avenue Maréchal Juin, avenue de la Gare), rez-de-chaussée commerciaux intégrables sur 2 niveaux, devantures composées sur cette double hauteur, très vitrées (art. 1.3.7)",
        "Hauteur": "bâtiments en R+4 ; hauteur non réglementée pour les équipements d'intérêt collectif et services publics liés au tramway ; rez-de-chaussée sur voie majoré de 1 m (hauteur de rez-de-chaussée de 3,5 à 4 m), la hauteur maximale étant majorée d'autant, sans changer le nombre de niveaux ; attiques admis au-delà, de 3,50 m au plus sur 30 % de la surface de plancher du niveau inférieur, hauteur comptée depuis l'égout de ce niveau, en retrait de 3 m au moins sur rue et de 1,50 m au moins sur cour (1,50 m au moins sur rue pour un bâtiment de moins de 12 m d'épaisseur) ; locaux techniques ferroviaires admis sous l'emprise de l'autoroute ; éléments architecturaux non habitables exclus du calcul (art. 2.1.2)",
        "Implantation par rapport aux voies": "recul de 22 m au moins de l'axe de la pénétrante Cagnes-Vence ; alignement admis sur la future ligne 4 du tramway le long de l'avenue de Nice ; implantation non réglementée pour les équipements d'intérêt collectif et services publics liés au tramway ; saillies sur l'espace public de 1 m (espace public de moins de 6 m), 1,50 m (de 6 à 12 m), 2 m (plus de 12 m), sans déborder les voies modes actifs ; recul de 10 m au moins des berges de la Cagne ; 10 m au moins de la limite du domaine public autoroutier concédé de l'A8 ; locaux techniques ferroviaires admis sous l'emprise de l'autoroute ; implantation dans les polygones d'implantation du plan de zonage, parkings souterrains et rampes dans le polygone du stationnement, y compris sous les bâtiments (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "en tout point à la moitié de la hauteur de la construction, 5 m au moins, hors attiques et villas sur le toit ; seules les annexes non habitables, de 2,50 m au plus à l'égout sur 5 m linéaires de façade, peuvent être en limite ; implantation dans les polygones d'implantation du plan de zonage, parkings souterrains et rampes dans le polygone du stationnement, y compris sous les bâtiments ; dans les reculs, saillies de 1,20 m au plus (éléments architecturaux, débords de toiture, casquettes, modénature) et balcons ou oriels à 5 m au moins de la limite (art. 2.1.3.2)",
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} ; ${SOUTENEMENTS_TRANSPORT} ; installations techniques existantes de plus de 1 m : leurs dispositifs d'habillage peuvent dépasser 1 m (art. 2.2)`,
        "Espaces verts et abords": `totalité des espaces verts en pleine terre ; ${DEMOLITION_SECTEURS} ; dans les reculs de 5 m au moins par rapport à la voie, arbres admis à 1 m de la clôture, intégrés à la haie d'essences variées ; pourcentage d'espaces verts non applicable dans les polygones d'implantation du plan de zonage (art. 2.4)`,
        "Stationnement": `${VELOS_CAGNES} (art. 2.5)`,
        "Performance énergétique": BDM_CAGNES,
      },
      obligations: [
        "Les bâtiments seront en R+4, attiques en retrait admis au-delà (art. 2.1.2)",
        "Les constructions se tiendront à 22 m au moins de l'axe de la pénétrante Cagnes-Vence, et à 30 m au moins de cet axe entre le rond-point du Drakkar et celui des gendarmes d'Ouvéa (art. 2.1.3.1)",
        "Les constructions se tiendront à 10 m au moins de la limite du domaine public autoroutier concédé de l'A8 (art. 2.1.3.1)",
        "Les constructions s'implanteront à une distance des limites séparatives égale à la moitié de leur hauteur, sans être inférieure à 5 m (art. 2.1.3.2)",
        "La totalité des espaces verts sera aménagée en pleine terre (art. 2.4)",
        O_BDM,
        O_T1_T2,
      ],
    },
  },
};

// Sous-zone UDc, quartiers résidentiels, villes parcs (tome 1, pages 401 à 414).
const UDC = {
  sens: "quartiers résidentiels, villes parcs (sous-zone UDc)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, campings, habitations légères de loisirs, parcs d'attraction, terrains de sports motorisés, carrières, dépôts de matériaux et de ferraille, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; affouillements de plus de 3 m sur 20 m en bordure des voies repérées par une bande de couleur ; le long des vallons repérés au plan de zonage, toute construction dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; constructions nécessaires aux exploitations agricoles sans bâtiment générant de périmètre de réciprocité, et extension des constructions agricoles existantes ; installations classées sans nuisance pour le voisinage et intégrées au milieu urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux induits par des mouvements de sol autorisés ou liés au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "30 % au plus (art. 2.1.1)",
    "Hauteur": "12 m à l'égout au plus ; non applicable lorsque le plan de zonage précise une hauteur (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin ; annexes admises en limite si leur hauteur à l'égout n'excède pas 2,50 m, dans la limite de 5 m linéaires de façade (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes, armoires techniques associées et édicules d'ascenseur ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "50 % au moins du terrain en espaces verts, dont 35 % du terrain en pleine terre ; dans la trame verte et bleue, pourcentage d'espaces verts augmenté de 5 % et 60 % des espaces verts en pleine terre ; marges de recul sur voie à dominante d'espace vert en pleine terre ; reculs sur limite séparative traités en espace végétalisé ; arbres remarquables conservés, transplantés ou remplacés par deux arbres dont un de même essence ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 30 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "50 % au moins du terrain sera aménagé en espaces verts, dont 35 % du terrain en pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue, où 60 % des espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Mixité sociale et fonctionnelle": `${T1_T2} (art. 1.3.2)`,
        "Implantation par rapport aux voies": "le long de la pénétrante Cagnes-Vence (avenue des Alpes), entre le rond-point du Drakkar et le rond-point des gendarmes d'Ouvéa, marge de recul paysagère de 30 m par rapport à l'axe de la voie, composée majoritairement d'espaces plantés (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "6 m au moins au lieu de 5 m (art. 2.1.3.2)",
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2.1)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": `${DEMOLITION_SECTEURS} ; 40 % au moins du terrain en espaces verts de pleine terre (art. 2.4)`,
      },
      obligations: [
        O_T1_T2,
        "Les constructions s'implanteront à 30 m au moins de l'axe de la pénétrante Cagnes-Vence (avenue des Alpes), entre le rond-point du Drakkar et le rond-point des gendarmes d'Ouvéa (art. 2.1.3.1)",
        "Les constructions s'implanteront à 6 m au moins des limites séparatives (art. 2.1.3.2)",
        O_BDM,
        O_PLEINE_TERRE_40,
      ],
    },
  },
};

// Sous-zone UDf, quartiers résidentiels, villes parcs (tome 1, pages 437 à 453).
const UDF = {
  sens: "quartiers résidentiels, villes parcs (sous-zone UDf)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, campings et caravanages, habitations légères de loisirs, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, dépôts de ferraille, d'épaves et de matériaux de démolition, dépôts et déversements de matériaux à l'air libre que l'article 1.2 n'admet pas, affouillements et exhaussements non liés à une opération autorisée, affouillements de plus de 3 m en bordure des voies repérées sur 20 m, installations classées que l'article 1.2 n'admet pas ; toute construction dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés au zonage ; ${RISQUES_ET_BRUIT} (art. 1.1.1 à 1.1.3)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; constructions agricoles nécessaires sans création de périmètre de réciprocité, extension des constructions agricoles existantes ; installations classées sans nuisance pour le voisinage ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux liés à une opération autorisée ou au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; le long du linéaire commercial figuré au plan de zonage, changement de destination interdit pour les rez-de-chaussée occupés à l'approbation du PLUm par des commerces, de l'artisanat, des bureaux ou des équipements d'intérêt collectif et services publics (hors de ces destinations) et pour ceux occupés par de l'hôtel ou autre hébergement touristique (art. 1.3.1, 1.3.3 et 1.3.7)`,
    "Emprise au sol": "30 % au plus (art. 2.1.1)",
    "Hauteur": "9 m à l'égout, soit R+2 ; hauteur précisée au plan de zonage prioritaire (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; 20 m au moins de l'axe de la voie de l'autoroute A8 la plus proche ; piscines à 2 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Sur une ou deux limites séparatives, ou en retrait d'au moins H/2 avec 4 m au minimum (H = hauteur à l'égout) ; en fond de parcelle, en limite si la construction n'excède pas 1,20 m de profondeur ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes, armoires techniques et édicules d'ascenseur ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Espaces libres aménagés en paysager ; marges de recul sur voie à dominante d'espace vert de pleine terre, hors viaducs ; reculs sur limite séparative végétalisés ; arbres remarquables conservés, transplantés ou remplacés par deux arbres dont un de même essence ; 10 m² de pleine terre au moins par arbre de moyen et grand développement ; dans la trame verte et bleue, pourcentage d'espace vert augmenté de 5 % et 60 % des espaces verts en pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 30 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, soit R+2, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies et à 20 m au moins de l'axe de la voie de l'autoroute A8 la plus proche (art. 2.1.3.1)",
    "Les constructions s'implanteront sur une ou deux limites séparatives, ou en retrait d'au moins H/2 avec 4 m au minimum, H étant la hauteur à l'égout, sauf spécificité locale (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations interdites": "commerces de détail également interdits, que l'article 1.2.4 admet dans le reste de la zone jusqu'à 300 m² de surface de plancher (art. 1.1.3)",
        "Mixité sociale et fonctionnelle": `${T1_T2} (art. 1.3.2) ; immeubles collectifs : hauteur libre sous dalle des rez-de-chaussée de 3,50 m au moins, la hauteur maximale étant majorée d'autant, sans changement du nombre de niveaux (art. 1.3.6)`,
        "Implantation par rapport aux voies": "recul égal aux 2/3 de la hauteur à l'égout, avec 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "recul de 5 m au moins ; seules les annexes non habitables de 3,50 m au plus à l'égout et de moins de 12 m de linéaire peuvent être en limite, sinon recul de 3 m au moins (art. 2.1.3.2)",
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} ; toitures-terrasses accessibles interdites au dernier niveau ; installations techniques existantes de plus de 1 m : dispositifs d'habillage de plus de 1 m admis ; ${SOUTENEMENTS_TRANSPORT} (art. 2.2)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": `40 % au moins du terrain en espaces verts de pleine terre ; ${DEMOLITION_CAGNES}`,
      },
      obligations: [
        O_T1_T2,
        "Les constructions se tiendront à un recul égal aux 2/3 de leur hauteur à l'égout, avec 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf annexes non habitables de 3,50 m au plus à l'égout et de moins de 12 m de linéaire (art. 2.1.3.2)",
        O_BDM,
        O_PLEINE_TERRE_40,
      ],
    },
  },
};

// Sous-zone UDh, quartiers résidentiels, villes parcs (tome 1, pages 470 à 486).
const UDH = {
  sens: "quartiers résidentiels, villes parcs (sous-zone UDh)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, dépôts de ferraille, d'épaves et de matériaux de démolition, campings et caravanings, habitations légères de loisirs, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; affouillements de plus de 3 m sur 20 m en bordure des voies repérées au plan ; zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés, toutes constructions et installations interdites ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; constructions agricoles sans bâtiment générant un périmètre de réciprocité, et extension des installations agricoles existantes ; installations classées sans nuisances pour le voisinage ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts de matériaux induits par une opération autorisée ou liés au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; le long du linéaire figuré au plan de zonage, les rez-de-chaussée occupés à l'approbation du PLUm par des commerces, de l'artisanat, des bureaux ou des équipements d'intérêt collectif et services publics ne peuvent changer que pour ces destinations, et ceux occupés par de l'hôtel ou de l'hébergement touristique ne peuvent changer de destination (art. 1.3.1, 1.3.3 et 1.3.7)`,
    "Emprise au sol": "15 % au plus (art. 2.1.1)",
    "Hauteur": "9 m à l'égout ; règle sans effet si une hauteur est précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; piscines à 3 m au moins, comptés depuis le bassin ; à 10 m au moins de l'emprise publique de l'autoroute A8 et de ses bretelles, et à 22 m au moins de l'axe de la pénétrante du Paillon ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin ; annexes admises en limite si 2,50 m au plus à l'égout et 7 m linéaires de façade au plus (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes et édicules d'ascenseur ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "50 % au moins du terrain en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts en pleine terre dans la trame verte et bleue ; marges de recul sur voie à dominante d'espace vert en pleine terre ; 10 m² de pleine terre au moins par arbre de moyen et grand développement ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 15 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf spécificité locale ou hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "50 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue, où 60 % des espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations interdites": "commerces de détail, que l'article 1.2.4 admet dans le reste de la zone (art. 1.1.3)",
        "Mixité sociale et fonctionnelle": "pour les immeubles collectifs, hauteur libre sous dalle des rez-de-chaussée de 3,50 m au moins (art. 1.3.6)",
        "Hauteur": "12 m à l'égout (art. 2.1.2)",
        "Implantation par rapport aux voies": "recul minimal égal aux 2/3 de la hauteur à l'égout, avec un minimum de 5 m de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "en limite ou à une distance L=H/2 avec 5 m au moins ; seules sont admises les extensions, les annexes et les constructions de 3,50 m au plus de hauteur et de moins de 12 m de linéaire, implantées en limite ou à 3 m au moins (art. 2.1.3.2)",
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} ; toitures-terrasses accessibles interdites au dernier niveau ; installations techniques existantes de plus de 1 m : dispositifs d'habillage admis au-delà de 1 m (art. 2.2.1, 2.2.4 et 2.2.7)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": `40 % au moins du terrain en espaces verts de pleine terre ; ${DEMOLITION_CAGNES}`,
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 12 m à l'égout (art. 2.1.2)",
        "Les constructions se tiendront à un recul égal aux 2/3 de leur hauteur à l'égout, avec 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
        "Les constructions s'implanteront en limite séparative ou à une distance L=H/2 avec 5 m au moins (art. 2.1.3.2)",
        O_PLEINE_TERRE_40,
        "Dans un immeuble collectif, la hauteur libre sous dalle des rez-de-chaussée sera de 3,50 m au moins (art. 1.3.6)",
        O_BDM,
      ],
    },
  },
};

// Sous-zone UPm1, zone de projets (tome 3, pages 149 à 164).
const UPM1 = {
  sens: "zone de projets (sous-zone UPm1)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles et constructions et installations destinées à l'agriculture et à l'exploitation forestière, entrepôts, industries, garages collectifs, dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition, campings et caravanages, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisirs, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas, stockage de véhicules hors d'usage et installations de dépollution, villages de vacances ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; installations classées liées à la vie quotidienne, sans incommodité anormale pour le voisinage ; affouillements et exhaussements indispensables aux constructions et installations autorisées ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Constructions à implanter dans les polygones d'implantation des documents graphiques (art. 2.1.1)",
    "Hauteur": "Hauteurs maximales reprises du plan de zonage, selon les règles graphiques du document n° 5 (art. 2.1.2)",
    "Implantation par rapport aux voies": `Dans les polygones d'implantation des documents graphiques ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Dans les polygones d'implantation des documents graphiques (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES}, sans réseau ni étanchéité apparents ; installations en superstructure de 3 m au plus au-dessus de l'égout du toit, climatiseurs invisibles des voies publiques ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Espaces verts du plan de zonage à paysager ; dans la trame verte et bleue, pourcentage d'espaces verts augmenté de 5 %, dont 60 % en pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "Les constructions s'implanteront dans les polygones d'implantation des documents graphiques (art. 2.1.1, 2.1.3.1 et 2.1.3.2)",
    "La hauteur des constructions ne dépassera pas les hauteurs précisées au plan de zonage (art. 2.1.2)",
    "Toute construction se tiendra à 5 m au moins de l'axe et à 3 m au moins des berges d'un cours d'eau à ciel ouvert de la trame verte et bleue (art. 2.1.3.1)",
    "Dans la trame verte et bleue, le pourcentage d'espaces verts sera augmenté de 5 % et 60 % de ces espaces verts seront traités en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Hauteur": "hauteur NGF maximale précisée au plan de zonage (art. 2.1.2)",
        "Aspect extérieur": `chiens-assis interdits ; accès aux toitures-terrasses interdit ; ${SOUTENEMENTS_TRANSPORT} (art. 2.2)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": `50 % au moins de la superficie du terrain en espaces verts de pleine terre ; ${DEMOLITION_CAGNES}`,
      },
      obligations: [
        "50 % au moins de la superficie du terrain sera aménagée en espaces verts de pleine terre (art. 2.4)",
        O_BDM,
        "La hauteur NGF maximale précisée au plan de zonage ne sera pas dépassée (art. 2.1.2)",
      ],
    },
  },
};

// Secteur UZa6, zones d'activités économiques, zone d'activités mixte (tome 3, pages 396 à 405).
const UZA6 = {
  sens: "zones d'activités économiques, zone d'activités mixte (secteur UZa6)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, habitat que l'article 1.2 n'admet pas, hôtels et autres hébergements touristiques, dépôts de véhicules, dépôts et déversements de matériaux à l'air libre et dépôts de ferraille, d'épaves et de matériaux de démolition, que l'article 1.2 n'admet pas, campings et caravanages, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Habitation liée et nécessaire au gardiennage du site, de 120 m² de surface de plancher au plus ; installations classées sans nuisance pour le voisinage et intégrées à l'environnement urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux induits par des mouvements de sol autorisés et liés à une opération autorisée ; dépôts de matériaux liés au service d'intérêt collectif de traitement des déchets ; ${NAPPE_DU_VAR}, matériaux déversés contrôlés par un organisme spécialisé ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "30 % au plus (art. 2.1.1)",
    "Hauteur": "12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; à 10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "En limite séparative ou à 5 m au moins ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-dessus de l'égout, regroupées et peu visibles de l'espace public ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Performance énergétique": "Exigences de performances énergétiques E1 C1 des dispositions générales, à la date de dépôt du permis de construire (art. 2.3)",
    "Espaces verts et abords": "40 % au moins du terrain en espaces verts de pleine terre, pourcentage d'espaces verts augmenté de 5 % dans la trame verte et bleue, où 60 % de ces espaces verts doivent être traités en pleine terre ; 10 m² au moins de pleine terre par arbre de moyen et grand développement ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 30 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies, et à 10 m au moins de celle de l'autoroute A8 et de ses bretelles (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite séparative ou à 5 m au moins (art. 2.1.3.2)",
    "40 % au moins du terrain sera aménagé en espaces verts de pleine terre ; dans la trame verte et bleue, le pourcentage d'espaces verts sera augmenté de 5 % et 60 % de ces espaces verts seront traités en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations interdites": "commerces et activités de service (art. 1.1.3)",
        "Emprise au sol": "implantation à l'intérieur des polygones d'implantation précisés au plan de zonage (art. 2.1.1)",
        "Implantation par rapport aux limites séparatives": `${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} ; surfaces de stockage et de manutention localisées de préférence à l'arrière de la construction, à l'opposé de la voie de desserte, sauf impossibilité technique ou liée à la configuration du terrain (art. 2.2)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        "Les constructions s'implanteront à l'intérieur des polygones d'implantation précisés au plan de zonage (art. 2.1.1)",
        O_BDM,
      ],
    },
  },
};

// Sous-zone UZc, zones d'activités économiques, zone d'activités tertiaires (tome 3, pages 502 à 511).
const UZC = {
  sens: "zones d'activités économiques, zone d'activités tertiaires (sous-zone UZc)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, industrie, artisanat autre qu'alimentaire, habitat que l'article 1.2 n'admet pas, dépôts de véhicules, campings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisirs, terrains de sports motorisés, carrières, dépôts de matériaux et de ferraille non admis par l'article 1.2, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Habitat de gardiennage du site, lié et nécessaire, de 80 m² de surface de plancher au plus ; installations classées sans nuisance pour le voisinage et intégrées à l'environnement urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux induits par des mouvements de sol liés à une opération autorisée ; dépôts de matériaux liés au traitement des déchets d'intérêt collectif ; ${NAPPE_DU_VAR}, matériaux contrôlés par un organisme spécialisé ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "12 m à l'égout ; règle sans effet lorsque le plan de zonage précise une hauteur (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée, sauf : 10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement ; piscines à 3 m au moins de la limite des emprises publiques, comptés depuis le bassin ; ${COURS_D_EAU} ; retrait ou alignement du plan de zonage prioritaire (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "En limite séparative ou à 5 m au moins ; piscines à 3 m au moins, comptés depuis le bassin ; retrait du plan de zonage prioritaire (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-dessus de l'égout, regroupées ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf spécificité locale ou hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions se tiendront à 10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite séparative ou à 5 m au moins, sauf spécificité locale (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations interdites": "commerces et activités de service (art. 1.1.3)",
        "Destinations admises sous conditions": "habitat intégré dans une mixité fonctionnelle de chaque bâtiment, permettant au moins de l'artisanat en rez-de-chaussée (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": `${T1_T2} (art. 1.3.2)`,
        "Emprise au sol": "35 % au plus (art. 2.1.1)",
        "Hauteur": "bâtiments en R+3, hauteur à l'égout de 13 m ; rez-de-chaussée de 4 m au moins sous dalle, sauf immeubles à usage de bureaux (art. 2.1.2)",
        "Implantation par rapport aux voies": "5 m au moins de l'alignement des voies (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": `à une distance au moins égale à la moitié de la hauteur du bâtiment, sans être inférieure à 5 m ; ${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} ; équipements techniques, notamment climatisations, interdits en façade ; superstructures techniques des toitures-terrasses regroupées en un seul volume bâti par tranche fonctionnelle de bâtiment ; mur-bahut de 0,50 m au plus sous un grillage (art. 2.2)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": `35 % au moins du terrain en espaces verts de pleine terre ; ${DEMOLITION_CAGNES}`,
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 35 % (art. 2.1.1)",
        "Les bâtiments seront en R+3, avec une hauteur à l'égout de 13 m, et le rez-de-chaussée aura 4 m au moins sous dalle, sauf immeubles à usage de bureaux (art. 2.1.2)",
        "Les constructions s'implanteront à 5 m au moins de l'alignement des voies (art. 2.1.3.1)",
        "Les constructions se tiendront des limites séparatives à une distance au moins égale à la moitié de leur hauteur, sans être inférieure à 5 m (art. 2.1.3.2)",
        "35 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
        O_BDM,
      ],
    },
  },
};

// Secteur UZd1, zones d'activités économiques, zone d'activités tertiaires (tome 3, pages 512 à 522).
const UZD1 = {
  sens: "zones d'activités économiques, zone d'activités tertiaires (secteur UZd1)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, industrie, artisanat autre qu'alimentaire, habitat que l'article 1.2 n'admet pas, installations classées non admises par l'article 1.2, dépôts de véhicules, dépôts et déversements de matériaux à l'air libre non admis par l'article 1.2, dépôts de ferraille, d'épaves et de matériaux de démolition non admis par l'article 1.2, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Habitation liée et nécessaire au gardiennage du site, de 80 m² de surface de plancher au plus ; installations classées sans nuisance pour le voisinage et intégrées à l'environnement urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux à l'air libre induits par des mouvements de sol non interdits et liés à une opération de construction ou d'aménagement autorisée ; dépôts de matériaux liés au service d'intérêt collectif de traitement des déchets ; ${NAPPE_DU_VAR}, matériaux déversés contrôlés par un organisme spécialisé ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Hauteur maximale à l'égout précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement ou en retrait de la limite d'emprise publique des voies, sauf retrait ou alignement mentionné au plan de zonage ; 10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée ; piscines à 3 m au moins des limites, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-dessus de l'égout ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "Une construction d'habitation liée au gardiennage du site ne dépassera pas 80 m² de surface de plancher (art. 1.2.4)",
    "La hauteur des constructions à l'égout ne dépassera pas celle précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement (art. 2.1.3.1)",
    `Les constructions respecteront un ${COURS_D_EAU} (art. 2.1.3.1)`,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Implantation par rapport aux limites séparatives": `${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        O_BDM,
      ],
    },
  },
};

// Sous-zone 2AU, zones à urbaniser strictes (tome 3, pages 606 à 610).
const Z2AU = {
  sens: "zones à urbaniser strictes (sous-zone 2AU)",
  dispositions: {
    "Destinations interdites": `Dans toute la zone, tout ce que l'article 1.2 n'admet pas ; affouillements de plus de 3 m en bordure des voies repérées au plan de zonage par une bande de couleur, sur 20 m à partir de la largeur actuelle ou future de la voie ; le long des vallons repérés au plan de zonage, toutes constructions et installations dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe du vallon, même couvert ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics s'ils relèvent de la sous-destination locaux techniques et industriels des administrations publiques ; aménagements et équipements d'intérêt public liés à la gestion du Var et des autres cours d'eau, ou aux infrastructures de transports du plan de déplacements urbains (notamment l'échangeur de La Baronne) ; affouillements et exhaussements liés à une opération autorisée ; extensions mesurées des habitations ; annexes aux habitations sans atteinte aux espaces naturels et aux paysages ; ${NAPPE_DU_VAR}, matériaux contrôlés par un organisme spécialisé ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": "Non réglementée, sauf distance de 10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "Aucune construction ni installation ne sera admise dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés au plan de zonage (art. 1.1.3)",
    "Les constructions s'implanteront à 10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement (art. 2.1.3.1)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Implantation par rapport aux voies": "constructions en dehors des emprises prévues pour les voies et des marges de recul indiquées au plan de zonage, ou à défaut à 5 m au moins des voies et emprises publiques (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": `5 m au moins des limites séparatives, implantation différente admise pour la restauration ou l'aménagement d'habitations existantes ; ${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        "Les constructions s'implanteront à 5 m au moins des voies et emprises publiques, à défaut d'emprise ou de marge de recul indiquée au plan de zonage (art. 2.1.3.1)",
        "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf restauration ou aménagement d'habitations existantes (art. 2.1.3.2)",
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
  zones: { UAc: UAC, UBe: UBE, UCf: UCF, UDc: UDC, UDf: UDF, UDh: UDH, UPh: UPH, UPm1: UPM1, UZa6: UZA6, UZc: UZC, UZd1: UZD1, "2AU": Z2AU },
};
