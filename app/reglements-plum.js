// Règlement écrit du PLUm de la Métropole Nice Côte d'Azur : fiches des sous-zones, rédigées à partir du
// règlement en vigueur après la modification simplifiée n° 3 (11 juillet 2025) et la mise en compatibilité
// de la ligne 5 du tramway (arrêté préfectoral du 27 juillet 2026) : dispositions générales, tome 1 (zones
// UA à UD), tome 2 (zones UE, UF, UL et UM), tome 3 (zones UP, US, UT, UZ, 1AU et 2AU) et tome 4 (zones A et
// N). Modèle et usage : app/reglements.js. Sous-zones à fiche : les trente-cinq de Cagnes-sur-Mer et tous les
// codes du tome 1 (app/reglements-plum-t1-*.js, secteurs numérotés compris) ; textes partagés : app/reglements-plum-communs.js.
//
// Chaque sous-zone a son chapitre (articles 1.1 à 3.2), dont chaque article peut finir par des
// « spécificités locales » propres à une commune : une fiche porte donc les règles de la sous-zone et, par
// commune (code INSEE), ce que ses spécificités y ajoutent ou y changent. Une commune absente de `communes`
// n'a pas ses spécificités reprises : la note le dit. Une commune que le chapitre ne cite pas y figure, vide.

const SUJETS = ["Destinations interdites", "Destinations admises sous conditions", "Mixité sociale et fonctionnelle",
  "Emprise au sol", "Hauteur", "Implantation par rapport aux voies", "Implantation par rapport aux limites séparatives", "Aspect extérieur",
  "Espaces verts et abords", "Stationnement", "Performance énergétique", "Équipements d'intérêt collectif et services publics"];

// Dispositions générales du règlement, communes à toutes les zones.
const GENERALES = {
  "Stationnement": "Normes par destination, selon le secteur de desserte porté aux documents graphiques, sauf règle ou spécificité locale de l'article 2.5 de la zone. Logement, dans le corridor de transports en commun : 1 place pour 80 m² de surface de plancher et une par logement au moins, logement social : 1 place pour 2 logements ; en secteur d'intérêt métropolitain : 1 place pour 60 m², logement social : 1 place pour 2 logements ; en secteur intermédiaire : 1,2 place par logement, logement social : 1 place par logement ; hors corridor : 1 place pour 80 m² de surface de plancher plus 1 place par logement, logement social : 1 place par logement (dispositions générales, art. 15.1)",
  "Performance énergétique": "Consommation d'énergie primaire inférieure de 15 % au Cepmax de la réglementation thermique 2012 ; constructions de plus de 500 m² de surface de plancher : référentiel environnemental au choix, de niveau équivalent au bronze du référentiel BDM au moins ; dans l'opération d'intérêt national Éco-Vallée : référentiel Ecovallée qualité (dispositions générales, art. 24)",
  "Équipements d'intérêt collectif et services publics": "Là où le règlement les admet, ils peuvent être édifiés nonobstant les articles 2.1.1, 2.1.3 et 2.4 de la zone, sauf disposition contraire ; les locaux techniques et industriels des administrations publiques ne sont pas tenus par les hauteurs de zone (dispositions générales, art. 13)",
};

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, MIXITE_REGLES, MIXITE, COURS_D_EAU, TOITURES_TERRASSES, CLIMATISEURS, CLOTURES, DEMOLITION_SECTEURS, DEMOLITION_CAGNES, EQUIPEMENTS_HORS_2_2, SOUTENEMENTS_TRANSPORT, ARTICLE_2_2_CAGNES, BDM_CAGNES, T1_T2, VELOS_CAGNES, RETRAIT_CAGNES, O_OAP, O_COMPOSTAGE, O_PLUVIAL, O_AUTOROUTE, O_BDM, O_T1_T2, O_PLEINE_TERRE_40, A8_BRETELLES, INTERDITS_A_N, ASPECT_A_N, ARTICLE_2_2_OMBRIERES_CAGNES, O_A8_BRETELLES, O_COURS_D_EAU,
} from "./reglements-plum-communs.js";

// Sous-zone UPh, zone de projets (tome 3, pages 109 à 119).
const UPH = {
  sens: "zone de projets (sous-zone UPh)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières, entrepôts, industries et garages collectifs (sauf, pour les trois, orientation d'aménagement La Pointe à Saint-André-de-la-Roche), campings, habitations légères de loisirs, parcs d'attraction, parcs résidentiels de loisirs, villages de vacances, terrains de sports motorisés, carrières, dépôts de matériaux et de ferraille que l'article 1.2 n'admet pas, stockage de véhicules hors d'usage, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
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
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, campings, habitations légères de loisirs, parcs d'attraction, terrains de sports motorisés, carrières, dépôts de matériaux et de ferraille que l'article 1.2 n'admet pas, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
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
        "Hauteur": "bâtiments en R+4 ; rez-de-chaussée sur voie majoré de 1 m (hauteur de rez-de-chaussée de 3,5 à 4 m), la hauteur maximale étant majorée d'autant ; le long des axes commerciaux désignés au plan de zonage, hauteur sous dalle des rez-de-chaussée de commerces ou d'activités majorée selon l'article 1.3.6, la hauteur à l'égout étant majorée de la différence avec la hauteur standard de 3,50 m ; attiques admis au-delà, de 3,50 m au plus sur 30 % de la surface de plancher du niveau inférieur, en retrait de 3 m sur rue et de 1,50 m sur cour (1,50 m sur rue pour un bâtiment de moins de 12 m d'épaisseur) ; 25 m à l'égout pour les services publics liés à l'activité ferroviaire ; singularités architecturales non habitables (monuments, clochers, dômes, sur-toitures) non soumises aux règles de hauteur ; hauteur différente admise ou imposée pour harmoniser une séquence urbaine (art. 2.1.2)",
        "Implantation par rapport aux voies": "retrait admis sur un terrain de 2 000 m² au moins, pour une composition d'ensemble de qualité ou un raccord aux pignons mitoyens ; saillies sur l'espace public de 1 m (espace public de moins de 6 m), 1,50 m (de 6 à 12 m), 2 m (plus de 12 m) ; 10 m au moins de la limite du domaine public autoroutier concédé, sauf constructions de stationnement, admises à l'alignement (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": `contre un mur pignon existant, implantation en limite à hauteur similaire ; saillies de 1 m admises ; ${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": `${ARTICLE_2_2_CAGNES} ; installations techniques existantes de plus de 1 m : dispositifs d'habillage de ces édicules admis au-delà de 1 m (art. 2.2.7)`,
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
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, dépôts de matériaux à l'air libre, de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanages, habitations légères de loisirs, caravanes isolées, parcs d'attraction, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; affouillements de plus de 3 m sur 20 m le long des voies repérées par une bande de couleur ; toute construction dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés au plan de zonage ; ${RISQUES_ET_BRUIT} (art. 1.1.1, 1.1.2 et 1.1.3)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts de matériaux induits par des mouvements de sol liés à une opération autorisée, ou liés au traitement des déchets ; extension des constructions agricoles existantes ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "12 m à l'égout (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement des voies et emprises publiques ; en cas de retrait, même retrait que les bâtiments voisins ; piscines à 3 m au moins de la limite des emprises publiques, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Sur une ou deux limites séparatives, ou en retrait, à 4 m au moins des limites et à une distance au moins égale à la différence d'altitude diminuée de 3 m (l ≥ da-3) ; piscines à 3 m au moins des limites, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": "Communes du littoral : toitures à une ou plusieurs pentes de 25 à 35 %, toitures-terrasses, tropéziennes et fenêtres de toit (sauf accès à la toiture) interdites ; aucun réseau ni dispositif technique visible en façade ; saillies interdites sauf toitures et balcons sur voie admis exceptionnellement, de 90 cm au plus à partir du premier étage, vérandas sur balcons et fermetures de loggias et terrasses interdites ; menuiseries et volets en bois, blanc interdit ; superstructures au-delà du plan de toiture interdites hors souches de cheminées, capteurs solaires interdits ; climatiseurs et paraboles invisibles de l'espace public, climatiseurs interdits en saillie ; enseignes de 0,50 m de hauteur au plus ; en zone 4 de la trame verte et bleue, mur-bahut de clôture de 0,50 m au plus avec ouvertures pour la petite faune ; communes du Moyen-Pays : toitures à une ou plusieurs pentes de 25 à 35 %, toitures-terrasses, tropéziennes, fenêtres de toit et chiens assis interdits (sauf tabatières d'accès à la toiture), tuiles romanes, ciment et bardeaux bitumineux interdits ; façades enduites à la chaux d'un seul aplomb, façades non enduites d'origine pouvant être conservées, aucun réseau ni dispositif technique visible en façade ; menuiseries et volets en bois, blanc interdit ; garde-corps en bois admis à barreaudage droit simple, garde-corps à l'espagnole et en balustres interdits ; saillies interdites sauf toitures et balcons sur voie admis exceptionnellement, de 90 cm au plus à partir du premier étage, vérandas et fermetures de loggias et terrasses interdites ; enseignes de 0,40 m de hauteur au plus, enseignes drapeaux de 0,60 m sur 0,60 m au plus ; superstructures au-delà du plan de toiture interdites hors souches de cheminées, capteurs solaires interdits, climatiseurs et paraboles invisibles de l'espace public, climatiseurs interdits en saillie ; même règle de clôture en zone 4 de la trame verte et bleue ; communes du Haut-Pays : volumes simples sans saillie, respectant les typologies avoisinantes ; pans et pentes de toiture conformes au caractère traditionnel du secteur, lauzes et bardeaux conservés ou restitués, toitures-terrasses, tropéziennes, fenêtres de toit et lucarnes interdites (sauf une tabatière d'accès par immeuble, et lucarnes là où elles relèvent de la typologie traditionnelle) ; façades neuves d'un seul aplomb, enduites à la chaux, pierre vue ou bardage bois admis selon la typologie du secteur, aucun réseau ni dispositif technique visible en façade ; saillies interdites sauf toitures et balcons sur voie, en nombre limité, de 90 cm au plus à partir du premier étage, vérandas et fermetures de loggias et terrasses interdites ; menuiseries et volets en bois, blanc interdit ; garde-corps à barreaudage vertical, à l'espagnole et en balustres interdits ; devantures de facture traditionnelle, climatiseurs intégrés au volume du bâtiment ; enseignes de 0,40 m de hauteur au plus ; superstructures comme sur le Littoral et le Moyen-Pays ; voir le cahier de prescriptions architecturales (art. 2.2)",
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
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts (sauf à Nice), industries, dépôts de véhicules, garages collectifs, campings, habitations légères de loisirs, parcs d'attraction, terrains de sports motorisés, carrières, dépôts de matériaux et de ferraille que l'article 1.2 n'admet pas, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; affouillements de plus de 3 m sur 20 m en bordure des voies repérées par une bande de couleur ; le long des vallons repérés au plan de zonage, toute construction dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus (sans limite à Nice) ; artisanat compatible avec la vocation de la zone ; constructions nécessaires aux exploitations agricoles sans bâtiment générant de périmètre de réciprocité, et extension des constructions agricoles existantes ; installations classées sans nuisance pour le voisinage et intégrées au milieu urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux induits par des mouvements de sol autorisés ou liés au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "30 % au plus (art. 2.1.1)",
    "Hauteur": "12 m à l'égout au plus ; non applicable lorsque le plan de zonage précise une hauteur (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin ; annexes admises en limite si leur hauteur à l'égout n'excède pas 2,50 m, dans la limite de 5 m linéaires de façade (sauf à Nice) (art. 2.1.3.2)",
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
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts (sauf à Nice), industries, dépôts de véhicules, garages collectifs, campings et caravanages, habitations légères de loisirs, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, dépôts de ferraille, d'épaves et de matériaux de démolition, dépôts et déversements de matériaux à l'air libre que l'article 1.2 n'admet pas, affouillements et exhaussements non liés à une opération autorisée, affouillements de plus de 3 m en bordure des voies repérées sur 20 m, installations classées que l'article 1.2 n'admet pas ; toute construction dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés au zonage ; ${RISQUES_ET_BRUIT} (art. 1.1.1 à 1.1.3)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus (sans limite à Nice) ; artisanat compatible avec la vocation de la zone ; constructions agricoles nécessaires sans création de périmètre de réciprocité, extension des constructions agricoles existantes ; installations classées sans nuisance pour le voisinage ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux liés à une opération autorisée ou au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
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
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts (sauf à Nice), industries, dépôts de véhicules, garages collectifs, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; affouillements de plus de 3 m sur 20 m en bordure des voies repérées au plan ; zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés, toutes constructions et installations interdites ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus (sans limite à Nice) ; artisanat compatible avec la vocation de la zone ; constructions agricoles sans bâtiment générant un périmètre de réciprocité, et extension des installations agricoles existantes ; installations classées sans nuisances pour le voisinage ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts de matériaux induits par une opération autorisée ou liés au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; le long du linéaire figuré au plan de zonage, les rez-de-chaussée occupés à l'approbation du PLUm par des commerces, de l'artisanat, des bureaux ou des équipements d'intérêt collectif et services publics ne peuvent changer que pour ces destinations, et ceux occupés par de l'hôtel ou de l'hébergement touristique ne peuvent changer de destination (art. 1.3.1, 1.3.3 et 1.3.7)`,
    "Emprise au sol": "15 % au plus (art. 2.1.1)",
    "Hauteur": "9 m à l'égout ; règle sans effet si une hauteur est précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; piscines à 3 m au moins, comptés depuis le bassin (sauf à Saint-Laurent-du-Var) ; à 10 m au moins de l'emprise publique de l'autoroute A8 et de ses bretelles, et à 22 m au moins de l'axe de la pénétrante du Paillon ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin ; annexes admises en limite si 2,50 m au plus à l'égout et 7 m linéaires de façade au plus (sauf à Nice) (art. 2.1.3.2)",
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
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles et constructions et installations destinées à l'agriculture et à l'exploitation forestière, entrepôts, industries, garages collectifs, dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanages, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisirs, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas, stockage de véhicules hors d'usage et installations de dépollution, villages de vacances ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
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
    "Performance énergétique": "Exigences de performances énergétiques E1 C1 des dispositions générales, à la date de dépôt du permis de construire ; dans le périmètre de l'opération d'intérêt national (OIN), exigences E2 C2 (art. 2.3)",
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
// Sous-zone UEa, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages 21 à 35).
const UEA = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEa)",
  dispositions: {
    "Destinations interdites": `Tout ce que l'article 1.2 n'admet pas ; affouillements de plus de 3 m en bordure des voies repérées par une bande de couleur aux documents graphiques, sur 20 m à partir de la largeur actuelle ou future de la voie ; le long des vallons repérés au plan de zonage, toutes constructions et installations dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe du vallon, même couvert ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Habitation directement liée et nécessaire au gardiennage ; équipements d'intérêt collectif et services publics (administrations publiques, locaux techniques, équipements sportifs, autres équipements recevant du public, enseignement, santé et action sociale, salles d'art et de spectacles) ; installations classées sans nuisance pour le voisinage ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux liés à une opération autorisée ou au traitement des déchets ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "15 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement ou à 5 m au moins de la limite d'emprise publique des voies ; 22 m de l'axe des pénétrantes ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Sur une ou deux limites séparatives ; en cas de retrait, H/2 au moins avec 4 m au minimum, H étant la hauteur de la construction à l'égout ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-dessus de l'égout du toit ; climatiseurs invisibles des voies publiques ; ${CLOTURES} ; clôtures des équipements d'intérêt collectif jusqu'à 2,50 m (5 m pour les équipements scolaires et de petite enfance) (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "15 % au moins du terrain en espaces verts de pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % des espaces verts traités en pleine terre ; reculs sur voie aménagés en espaces paysagers, hors accès et constructions admis à l'article 2.1.3.1 ; arbres remarquables conservés, transplantés ou remplacés par deux arbres dont un de la même essence ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 15 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement ou à 5 m au moins de la limite d'emprise publique des voies, et à 22 m de l'axe des pénétrantes (art. 2.1.3.1)",
    "En cas de retrait par rapport aux limites séparatives, il sera de H/2 au moins avec 4 m au minimum, H étant la hauteur à l'égout (art. 2.1.3.2)",
    "15 % au moins du terrain sera aménagé en espaces verts de pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % des espaces verts seront traités en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Implantation par rapport aux limites séparatives": `${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": ARTICLE_2_2_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
        "Performance énergétique": BDM_CAGNES,
      },
      obligations: [
        O_BDM,
      ],
    },
  },
};

// Sous-zone UEc, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages 44 à 51).
const UEC = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEc)",
  dispositions: {
    "Destinations interdites": `Tous les usages, affectations des sols, activités, destinations et sous-destinations que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics (locaux et bureaux recevant du public, locaux techniques et industriels des administrations publiques, équipements sportifs, autres équipements recevant du public) ; installations classées sans nuisance pour le voisinage et intégrées à l'environnement urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux liés à une opération autorisée ; dépôts de matériaux liés au traitement des déchets ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": "12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; à 22 m au moins de l'axe des pénétrantes ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À une distance au moins égale à H/2, avec 4 m au moins, H étant la hauteur de la construction à l'égout ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-delà de l'égout du toit ; climatiseurs non visibles des voies publiques ; ${CLOTURES} ; clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, celles des équipements scolaires et de petite enfance jusqu'à 5 m (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "15 % au moins du terrain en espaces verts de pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts en pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies et à 22 m au moins de l'axe des pénétrantes (art. 2.1.3.1)",
    "Les constructions s'implanteront à une distance des limites séparatives au moins égale à H/2, avec 4 m au moins (art. 2.1.3.2)",
    "15 % au moins du terrain sera aménagé en espaces verts de pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2.1)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        O_BDM,
      ],
    },
  },
};

// Sous-zone UEd, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages 52 à 62).
const UED = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEd)",
  dispositions: {
    "Destinations interdites": `Tous les usages, affectations des sols, activités, destinations et sous-destinations que l'article 1.2 n'admet pas ; affouillements de plus de 3 m en bordure des voies repérées par une bande de couleur, sur 20 m à partir de la largeur actuelle ou future de la voie ; le long des vallons repérés au plan de zonage, toutes constructions et installations dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe du vallon, même couvert ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics (bureaux et locaux techniques des administrations publiques, équipements sportifs, autres équipements recevant du public) ; installations classées sans nuisances pour le voisinage et intégrées à l'environnement urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux à l'air libre induits par des mouvements de sol autorisés ; dépôts de matériaux liés au service de traitement des déchets ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "30 % au plus (art. 2.1.1)",
    "Hauteur": "12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-delà de l'égout du toit ; climatiseurs non visibles des voies publiques ; ${CLOTURES} ; clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, celles des équipements scolaires et de petite enfance jusqu'à 5 m (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "50 % au moins du terrain en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts en pleine terre ; marges de recul en bordure de voie à dominante d'espace vert en pleine terre, sauf en bordure des viaducs ; reculs sur limite séparative en espaces verts ; arbres remarquables conservés, transplantés ou remplacés par deux arbres dont un de même essence ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 30 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 12 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "50 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue, sauf spécificité locale ; 60 % de ces espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": `15 % au moins du terrain en espaces verts, que l'article 2.4 fixe à 50 % dans le reste de la zone ; ${DEMOLITION_CAGNES}`,
      },
      obligations: [
        "15 % au moins du terrain sera aménagé en espaces verts (art. 2.4)",
        O_BDM,
      ],
    },
  },
};

// Sous-zone UEn, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages 141 à 148).
const UEN = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEn)",
  dispositions: {
    "Destinations interdites": `Tous les usages, affectations des sols, activités, destinations et sous-destinations que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics (locaux et bureaux recevant du public ou locaux techniques et industriels des administrations publiques, équipements sportifs, autres équipements recevant du public) ; installations classées sans nuisances pour le voisinage ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux à l'air libre, affouillements et exhaussements liés à une opération autorisée ; dépôts de matériaux liés au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "15 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement ou à 5 m au moins de la limite d'emprise publique des voies ; 22 m au moins de l'axe des pénétrantes ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À une distance au moins égale à H/2 avec 4 m au minimum, H étant la hauteur à l'égout ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-delà de l'égout du toit, climatiseurs et paraboles interdits en façade ; ${CLOTURES} ; clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, de 5 m pour les équipements scolaires et de petite enfance (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "15 % au moins du terrain en espaces verts de pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts en pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 15 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement ou à 5 m au moins de la limite d'emprise publique des voies, et à 22 m au moins de l'axe des pénétrantes (art. 2.1.3.1)",
    "Les constructions s'implanteront à une distance des limites séparatives au moins égale à H/2, avec 4 m au minimum, H étant la hauteur à l'égout (art. 2.1.3.2)",
    "15 % au moins du terrain sera aménagé en espaces verts de pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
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

// Sous-zone UEp, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages 149 à 156).
const UEP = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEp)",
  dispositions: {
    "Destinations interdites": `Tous les usages, affectations des sols, activités, destinations et sous-destinations que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics (bureaux et locaux recevant du public ou techniques des administrations publiques, équipements sportifs, autres équipements recevant du public) ; installations classées sans nuisances pour le voisinage, intégrées au site ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux à l'air libre induits par des mouvements de sol et liés à une opération autorisée ; dépôts liés au traitement des déchets ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "15 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement des emprises publiques des voies ; implantation libre sur un terrain de plus de 2000 m² ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 4 m au moins des limites séparatives ; implantation libre sur un terrain de plus de 2000 m² ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-delà de l'égout ; climatiseurs non visibles des voies publiques ; ${CLOTURES} ; clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, de 5 m pour les équipements scolaires et de petite enfance (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 15 m à l'égout, sauf hauteur précisée au plan de zonage ou spécificité locale (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement des emprises publiques des voies, sauf exception prévue par l'article (art. 2.1.3.1)",
    "Les constructions s'implanteront à 4 m au moins des limites séparatives, sauf exception prévue par l'article (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Hauteur": "hauteur non réglementée pour les équipements d'intérêt collectif et de services publics en lien avec le tramway (art. 2.1.2)",
        "Aspect extérieur": ARTICLE_2_2_CAGNES,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        O_BDM,
      ],
    },
  },
};

// Sous-zone UEq, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages 157 à 165).
const UEQ = {
  sens: "zone d'équipements d'intérêt collectif et de services publics (sous-zone UEq)",
  dispositions: {
    "Destinations interdites": `Tous les usages, affectations des sols, activités, destinations et sous-destinations que l'article 1.2 n'admet pas ; affouillements de plus de 3 m en bordure des voies repérées par une bande de couleur, sur 20 m à partir de la largeur actuelle ou future de la voie ; le long des vallons repérés au plan de zonage, toutes constructions et installations dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe du vallon, même couvert ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics s'inscrivant dans la sous-destination aires d'accueil des gens du voyage ; habitation sous forme de terrains familiaux locatifs ; installations classées sans nuisance pour le voisinage et intégrées à l'environnement urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux à l'air libre liés à une opération autorisée ; dépôts de matériaux liés au traitement des déchets ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "10 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement ou à 5 m au moins de la limite d'emprise publique des voies ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; superstructures au-delà de l'égout du toit sans le dépasser de plus de 3 m ; climatiseurs disposés de façon à ne pas être visibles des voies publiques ; ${CLOTURES} ; clôtures des équipements d'intérêt collectif jusqu'à 2,50 m, des équipements scolaires et de petite enfance jusqu'à 5 m, filets pare-ballons des plateaux sportifs jusqu'à 5 m (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Surfaces libres plantées ; dans la trame verte et bleue, pourcentage d'espace vert augmenté de 5 % et 60 % de ces espaces verts en pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 10 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement ou à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "Dans la trame verte et bleue, le pourcentage d'espace vert sera augmenté de 5 % et 60 % de ces espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2.1)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        O_BDM,
      ],
    },
  },
};

// Secteur UFb2, zones pavillonnaires, zone pavillonnaire (tome 2, pages 242 à 252).
const UFB2 = {
  sens: "zones pavillonnaires, zone pavillonnaire (secteur UFb2)",
  dispositions: {
    "Destinations interdites": `Commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, dépôts de matériaux, de ferraille, d'épaves et de démolition que l'article 1.2 n'admet pas, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 500 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; constructions agricoles qui ne créent pas de périmètre de réciprocité ; installations classées sans nuisances pour le voisinage et intégrées au milieu urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux induits par une opération autorisée (interdiction totale à La Trinité) ; dépôts liés au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Les constructions peuvent s'implanter à 6 m au moins de la limite d'emprise publique des voies ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 4 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin ; annexes admises en limite si leur hauteur à l'égout ne dépasse pas 2,50 m, sur un développé de façade de 5 m linéaires au plus (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes et édicules d'ascenseur ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "25 % au moins du terrain en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts en pleine terre dans la trame verte et bleue ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 6 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)",
    "25 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts seront en pleine terre dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2.1)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        O_BDM,
      ],
    },
  },
};

// Secteur UFb4, zones pavillonnaires, zone pavillonnaire (tome 2, pages 269 à 284).
const UFB4 = {
  sens: "zones pavillonnaires, zone pavillonnaire (secteur UFb4)",
  dispositions: {
    "Destinations interdites": `Commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, campings, caravanes isolées, habitations légères de loisirs, parcs d'attraction et résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée ; dépôts de matériaux, de ferraille et d'épaves, installations classées, sauf ce que l'article 1.2 admet ; changement de destination interdit des commerces repérés au titre de l'article L.151-16 (rue Gaspard Clerissi, routes de Castagniers, de Nice et de Colomars) ; affouillements de plus de 3 m sur 20 m en bordure des voies repérées au plan ; zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés, toutes constructions et installations interdites ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 500 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; constructions agricoles ne créant pas de périmètre de réciprocité ; installations classées sans nuisance pour le voisinage ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux liés à une opération autorisée ou au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "20 % au plus (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies, 8 m au moins pour les routes métropolitaines (sauf Saint-Jeannet, Vence et Saint-Laurent-du-Var) ; piscines à 3 m au moins, comptés depuis le bassin (sauf La Gaude et Saint-Laurent-du-Var) ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin ; annexes à un bâtiment principal admises en limite si leur hauteur à l'égout n'excède pas 2,50 m, dans la limite d'un développé de façade de 5 m linéaires (sauf à Nice) (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes et édicules d'ascenseur ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "60 % au moins du terrain en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts en pleine terre dans la trame verte et bleue ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 20 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies et à 8 m au moins de celle des routes métropolitaines, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "60 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue ; 60 % de ces espaces verts seront en pleine terre dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations interdites": "commerces de détail, que l'article 1.2.4 admet dans le reste de la zone jusqu'à 500 m² de surface de plancher, et activités de service, sauf celles que l'article 1.2 autorise dans le périmètre SR01 du plan de zonage (art. 1.1)",
        "Destinations admises sous conditions": "restauration et hôtels admis dans le périmètre SR01 du plan de zonage (art. 1.2)",
        "Hauteur": "en outre, hauteur frontale limitée à 9 m, R+1, soit deux niveaux (art. 2.1.2)",
        "Implantation par rapport aux voies": "10 m au moins de la limite du domaine public autoroutier concédé de l'A8 ; locaux techniques et industriels des administrations publiques et assimilés, et liés à l'activité ferroviaire, admis sous l'emprise de l'autoroute (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "seules les annexes non habitables de 3,50 m au plus à l'égout et de moins de 12 m de linéaire peuvent être implantées en limite, sinon recul de 3 m au moins, le texte ne disant pas si ce recul vaut pour toute construction, au lieu des 5 m de la zone, ou pour les seules annexes ; garages admis sur les limites ; l'exception de la zone pour les annexes en limite (2,50 m à l'égout, 5 m de développé de façade) n'écarte que Nice (art. 2.1.3.2)",
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} ; ${SOUTENEMENTS_TRANSPORT} ; installations techniques existantes de plus de 1 m : dispositifs d'habillage admis au-delà de 1 m (art. 2.2)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": `50 % au moins du terrain en espaces verts de pleine terre ; ${DEMOLITION_CAGNES}`,
      },
      obligations: [
        "En plus de la hauteur à l'égout, la hauteur frontale des constructions ne dépassera pas 9 m, R+1, soit deux niveaux (art. 2.1.2)",
        "Les constructions se tiendront à 10 m au moins de la limite du domaine public autoroutier concédé de l'A8 (art. 2.1.3.1)",
        "Seules les annexes non habitables de 3,50 m au plus à l'égout et de moins de 12 m de linéaire pourront être implantées en limite séparative ; si ces conditions ne sont pas respectées, un recul de 3 m au moins sera obligatoire (art. 2.1.3.2)",
        "50 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
        O_BDM,
      ],
    },
  },
};

// Secteur UFb7, zones pavillonnaires, zone pavillonnaire (tome 2, pages 312 à 327).
const UFB7 = {
  sens: "zones pavillonnaires, zone pavillonnaire (secteur UFb7)",
  dispositions: {
    "Destinations interdites": `Commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, campings et caravanes isolées, habitations légères de loisirs, parcs d'attraction et résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée ; dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition, installations classées, sauf ce que l'article 1.2 admet ; affouillements de plus de 3 m sur 20 m en bordure des voies repérées au plan par une bande de couleur ; toute construction dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés au plan ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 500 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; constructions agricoles sans périmètre de réciprocité ; installations classées sans nuisances pour le voisinage et intégrées à l'environnement urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux induits par une opération autorisée, dépôts liés au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "15 % au plus (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; marge de recul paysagère de 30 m de l'axe de la pénétrante Cagnes-Vence (avenue des Alpes), entre le rond-point du Drakkar et celui des gendarmes d'Ouvéa, plantée en majorité ; piscines à 3 m au moins, comptés depuis le bassin (sauf à La Gaude et à Saint-Laurent-du-Var) ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins ; piscines à 3 m au moins, comptés depuis le bassin ; annexes à un bâtiment principal admises en limite si leur hauteur à l'égout est de 2,50 m au plus, sur un développé de façade de 7 m au plus (sauf à Nice) (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes, armoires associées et édicules d'ascenseur ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "50 % au moins du terrain en espaces verts, dont 35 % en pleine terre ; dans la trame verte et bleue, pourcentage d'espaces verts augmenté de 5 % et 60 % de ces espaces verts en pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 15 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "50 % au moins du terrain sera aménagé en espaces verts, dont 35 % en pleine terre ; dans la trame verte et bleue, ce pourcentage sera augmenté de 5 % et 60 % de ces espaces verts seront en pleine terre (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations interdites": "commerces de détail, que l'article 1.2.4 admet dans le reste de la zone jusqu'à 500 m² de surface de plancher, et activités de service (art. 1.1.3)",
        "Hauteur": "en outre, hauteur frontale limitée à 9 m, R+1, soit deux niveaux (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": "seules les annexes non habitables de 3,50 m au plus à l'égout et de moins de 12 m de linéaire peuvent être implantées en limite séparative ; si ces conditions ne sont pas respectées, un recul de 3 m au moins est obligatoire, le texte ne disant pas si ce recul vaut pour toute construction, au lieu des 5 m de la zone, ou pour les seules annexes ; l'exception de la zone admet en limite les annexes de 2,50 m au plus à l'égout sur un développé de façade de 7 m au plus (art. 2.1.3.2)",
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} ; pour des installations techniques existantes de plus de 1 m, des dispositifs d'habillage peuvent dépasser 1 m (art. 2.2.1 et 2.2.7)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": `60 % au moins de la superficie du terrain en espaces verts de pleine terre ; la règle de la zone fixe 50 % au moins d'espaces verts, dont 35 % de pleine terre ; ${DEMOLITION_CAGNES}`,
      },
      obligations: [
        "En plus de la hauteur à l'égout, la hauteur frontale des constructions ne dépassera pas 9 m, R+1, soit deux niveaux (art. 2.1.2)",
        "Seules les annexes non habitables de 3,50 m au plus à l'égout et de moins de 12 m de linéaire pourront être implantées en limite séparative ; si ces conditions ne sont pas respectées, un recul de 3 m au moins sera obligatoire (art. 2.1.3.2)",
        O_BDM,
        "60 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
      ],
    },
  },
};

// Secteur UFc1, zones pavillonnaires, zone pavillonnaire de faible densité (tome 2, pages 352 à 369).
const UFC1 = {
  sens: "zones pavillonnaires, zone pavillonnaire de faible densité (secteur UFc1)",
  dispositions: {
    "Destinations interdites": `Commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, campings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée ; dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition, installations classées, sauf ce que l'article 1.2 admet ; affouillements de plus de 3 m sur 20 m en bordure des voies repérées au plan ; le long des vallons repérés au plan, toutes constructions et installations dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 500 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; constructions nécessaires aux exploitations agricoles sans bâtiment générant de périmètre de réciprocité ; installations classées sans nuisances pour le voisinage et intégrées à l'environnement urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux induits par des mouvements de sol autorisés et liés à une opération autorisée ; dépôts liés au traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "10 % au plus ; non applicable lorsque le plan de zonage précise une emprise au sol (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; piscines à 3 m au moins, comptés depuis le bassin, sauf à Saint-Laurent-du-Var ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin ; annexes à un bâtiment principal admises en limite si leur hauteur à l'égout n'excède pas 2,50 m, dans la limite de 7 m linéaires de façade, sauf à Nice (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes, armoires techniques associées et édicules d'ascenseur ; ${CLIMATISEURS} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "60 % au moins du terrain en espaces verts ; dans la trame verte et bleue, pourcentage d'espaces verts augmenté de 5 % et 60 % des espaces verts en pleine terre ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles ; non applicable dans un périmètre d'espace vert mentionné au plan de zonage (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 10 %, sauf emprise précisée au plan de zonage ou spécificité locale (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "60 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue, où 60 % des espaces verts seront en pleine terre, sauf périmètre d'espace vert mentionné au plan de zonage (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations interdites": "commerce de détail, que l'article 1.2.4 admet jusqu'à 500 m² de surface de plancher dans le reste de la zone (art. 1.1.3)",
        "Emprise au sol": "dans le périmètre SR2 du plan de zonage, emprise au sol non réglementée pour les constructions et installations de restauration liées aux activités sportives existantes, y compris en extension, reconstruction et surélévation (art. 2.1.1)",
        "Hauteur": "en outre, hauteur frontale limitée à 9 m, R+1, soit deux niveaux (art. 2.1.2)",
        "Implantation par rapport aux voies": "dans le périmètre SR2 du plan de zonage, implantation non réglementée pour les constructions et installations de restauration liées aux activités sportives autorisées existantes, y compris en extension, reconstruction et surélévation (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "seules les annexes non habitables à un bâtiment principal, et non toutes les annexes comme dans le reste de la zone, peuvent être implantées en limite, avec 2,50 m au plus à l'égout et 7 m linéaires de façade au plus (art. 2.1.3.2)",
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} ; installations techniques existantes de plus de 1 m : dispositifs d'habillage admis au-delà de 1 m (art. 2.2.1 et 2.2.7)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": `70 % au moins du terrain en espaces verts de pleine terre ; ${DEMOLITION_SECTEURS} ; dans le périmètre SR2 du plan de zonage, ni l'article 2.4 ni ces spécificités ne s'appliquent aux constructions et installations de restauration liées aux activités sportives existantes, y compris en extension, reconstruction et surélévation (art. 2.4)`,
      },
      obligations: [
        "En plus de la hauteur à l'égout, la hauteur frontale des constructions ne dépassera pas 9 m, R+1, soit deux niveaux (art. 2.1.2)",
        "Seules les annexes non habitables à un bâtiment principal pourront s'implanter en limite séparative, avec 2,50 m au plus à l'égout et 7 m linéaires de façade au plus (art. 2.1.3.2)",
        O_BDM,
        "70 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
      ],
    },
  },
};

// Sous-zone ULd, équipements sportifs et de loisirs (tome 2, pages 460 à 465).
const ULD = {
  sens: "équipements sportifs et de loisirs (sous-zone ULd)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, habitat (l'article 1.2 admet l'extension des habitations existantes, leurs annexes et piscines), artisanat et commerce de détail, commerces de gros, bureaux, hôtels et autres hébergements touristiques, entrepôts, industries, dépôts de véhicules, garages collectifs, carrières, affouillements et exhaussements non liés à une opération autorisée ; dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition, installations classées, sauf ce que l'article 1.2 admet ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Extension mesurée des habitations existantes, 30 % au plus de la surface de plancher existante à l'approbation du PLUm ; annexes et piscines nécessaires aux habitations existantes de la zone ; constructions agricoles sans périmètre de réciprocité ; installations classées sans nuisance pour le voisinage, intégrées au milieu urbain ; destinations compatibles avec les OAP ; dépôts et déversements de matériaux à l'air libre induits par des mouvements de sol non interdits et liés à une opération autorisée dans la zone ; dépôts de matériaux liés au service collectif de traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "30 % au plus (art. 2.1.1)",
    "Hauteur": "9 m à l'égout, sauf hauteur précisée au plan de zonage ; hauteur non réglementée pour les équipements de superstructure (art. 2.1.2)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite de l'emprise publique des voies ; à 50 m au moins de la limite de l'emprise publique de l'autoroute A8 ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": "Dans la trame verte et bleue, conserver ou améliorer la qualité paysagère du site, tenir compte de la topographie pour minimiser les mouvements de terre ; en zone 4 de la trame verte et bleue, mur-bahut de clôture de 0,50 m au plus hors sol, avec ouvertures et aspérités, l'ensemble laissant circuler la petite faune (art. 2.2)",
    "Espaces verts et abords": "10 m² au moins de pleine terre pour toute plantation d'arbre de moyen et grand développement ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "L'emprise au sol des constructions ne dépassera pas 30 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage ou spécificité locale (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite de l'emprise publique des voies et à 50 m au moins de celle de l'autoroute A8, sauf exception prévue par l'article ou spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "Une surface de 10 m² au moins sera aménagée en pleine terre pour toute plantation d'arbre de moyen et grand développement (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Hauteur": "équipements d'intérêt collectif et services publics en lien avec la brigade mobile de gendarmerie : 12 m au plus à l'égout (art. 2.1.2)",
        "Implantation par rapport aux voies": "les constructions destinées au stationnement peuvent s'implanter à l'alignement de l'autoroute A8, par dérogation au recul de 50 m (art. 2.1.3.1)",
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2)`,
        "Performance énergétique": BDM_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        "Les équipements d'intérêt collectif et services publics en lien avec la brigade mobile de gendarmerie ne dépasseront pas 12 m à l'égout (art. 2.1.2)",
        "Les constructions autres que le stationnement se tiendront à 50 m au moins de la limite de l'emprise publique de l'autoroute A8 (art. 2.1.3.1)",
        O_BDM,
      ],
    },
  },
};

// Sous-zone UMd, équipements portuaires et balnéaires (tome 2, pages 499 à 505).
const UMD = {
  sens: "équipements portuaires et balnéaires (sous-zone UMd)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, hôtels et autres hébergements touristiques, artisanat, commerce de détail, industrie, entrepôts et bureaux non admis par l'article 1.2, habitat non admis par l'article 1.2, dépôts de véhicules, garages collectifs, dépôts et déversements de matériaux à l'air libre et dépôts de ferraille, d'épaves et de matériaux de démolition, non admis par l'article 1.2, campings, caravanes isolées, habitations légères de loisirs, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Équipements collectifs, services publics, artisanat et bureaux liés aux activités portuaires, nautiques ou balnéaires ; habitat de gardien lié à ces activités, 80 m² de surface de plancher au plus ; commerces de détail de 500 m² de surface de plancher au plus, compatibles avec l'animation du port ; artisanat, bureaux, industrie, entrepôts compatibles avec la vocation de la zone ; infrastructures et aménagements portuaires ; installations classées liées à l'activité de la zone, sans nuisance, bien intégrées ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "6,5 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `5 m au moins de la limite d'emprise publique des voies ; 10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; installations en superstructure de 3 m au plus au-delà de l'égout du toit ; climatiseurs invisibles des voies publiques ; blanc pur interdit en grande surface ; dans la trame verte et bleue, conserver ou améliorer la qualité paysagère et minimiser les mouvements de terre (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 6,5 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies, et à 10 m au moins de la limite de l'emprise publique de l'autoroute A8 et de ses bretelles de raccordement (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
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

// Sous-zone Aa, activités agricoles (tome 4, pages 10 à 18).
const AA = {
  sens: "activités agricoles (sous-zone Aa)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages ; équipements d'intérêt collectif et services publics relevant de la sous-destination locaux techniques et industriels des administrations publiques ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2) ; communes du Haut-Pays : extensions mesurées des constructions existantes, compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)`,
    "Emprise au sol": "8 % au plus (art. 2.1.1)",
    "Hauteur": "7 m à l'égout ; annexes de 3 m au plus, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `5 m au moins de la limite d'emprise publique des voies ; ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "5 m au moins des limites séparatives (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_A_N,
    "Espaces verts et abords": "Dans les zones 1, 2 et 3 de la trame verte et bleue, serres agricoles bordées d'une bande végétalisée de 2 m, dans le respect du corridor identifié (art. 2.4)",
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "L'emprise au sol des constructions ne dépassera pas 8 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, et celle des annexes 3 m, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "Dans les zones 1, 2 et 3 de la trame verte et bleue, les serres agricoles seront bordées d'une bande végétalisée de 2 m (art. 2.4)",
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Aspect extérieur": `${DEMOLITION_SECTEURS} (art. 2.2.11)`,
      },
      obligations: [],
    },
  },
};

// Sous-zone Ac, activités agricoles (tome 4, pages 27 à 38).
const AC = {
  sens: "activités agricoles (sous-zone Ac)",
  dispositions: {
    "Destinations interdites": "Tout ce que l'article 1.2 n'admet pas ; le long des vallons repérés au plan de zonage, toute construction ou installation dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe du vallon, même couvert ; affouillements de plus de 3 m en bordure des voies repérées par une bande de couleur aux documents graphiques, sur 20 m à partir de la largeur actuelle ou future de la voie ; dans les zones 1 et 2 de la trame verte et bleue (enjeux écologiques très fort et fort), annexes aux habitations, sauf celles nécessaires à l'activité agricole (art. 1.1)",
    "Destinations admises sous conditions": "Constructions et installations agricoles et forestières nécessaires à l'activité, y compris installations classées ; logements nécessaires à l'activité agricole ; équipements d'intérêt collectif limités aux locaux techniques et industriels des administrations publiques et compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte aux espaces naturels et aux paysages ; affouillements et exhaussements liés à une opération autorisée ; extensions mesurées des habitations ; annexes aux habitations sans atteinte aux espaces naturels et aux paysages, hors zones 1 et 2 de la trame verte et bleue sauf habitations nécessaires à l'activité agricole ; nappe alluviale du Var : affouillements et exhaussements sans incidence sur la nappe ; risques naturels : conditions des plans de prévention ; plan d'exposition au bruit : conditions d'isolation acoustique (art. 1.2)",
    "Emprise au sol": "10 % ; emprise des serres liées aux exploitations agricoles non réglementée, sous réserve de ne pas remettre en cause l'état naturel des sols ; règle sans effet, hors serres, lorsqu'une emprise au sol est précisée au plan de zonage (art. 2.1.1)",
    "Hauteur": "7 m à l'égout ; annexes de 3 m au plus, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `5 m au moins de la limite d'emprise publique des voies ; ${A8_BRETELLES} ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} ; règle sans effet en cas de marge de recul graphique (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "5 m au moins des limites séparatives ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_A_N,
    "Espaces verts et abords": "Dans les zones 1, 2 et 3 de la trame verte et bleue, serres agricoles bordées d'une bande végétalisée de 2 m, dans le respect du corridor identifié (art. 2.4)",
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "L'emprise au sol des constructions, hors serres agricoles, ne dépassera pas 10 %, sauf emprise précisée au plan de zonage ou spécificité locale (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, et celle des annexes 3 m, sauf hauteur précisée au plan de zonage ou spécificité locale (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "Dans les zones 1, 2 et 3 de la trame verte et bleue, les serres agricoles seront bordées d'une bande végétalisée de 2 m (art. 2.4)",
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations admises sous conditions": "changement de destination des bâtiments existants à la date d'approbation du PLUm, repérés au plan de zonage par un triangle bleu, vers un équipement d'intérêt collectif et services publics de la sous-destination établissement d'enseignement, de santé et d'action sociale (art. 1.2.4)",
        "Emprise au sol": "emprise au sol maximale de 15 % (art. 2.1.1)",
        "Hauteur": "un dépassement ponctuel peut être autorisé pour les constructions agricoles dont la spécificité technique nécessite une hauteur différente ; en outre, les bâtiments seront en R+1 et la hauteur frontale est limitée à 9 m (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": "seules les extensions et les constructions annexes seront admises, ainsi que les constructions de 3,50 m de hauteur au plus dont le linéaire est inférieur à 12 m ; elles devront s'implanter en limite ou à 3 m au moins, le texte ne disant pas si cette restriction, placée à l'article des limites séparatives, vaut au-delà des abords des limites ; le long d'un cours d'eau, zone non aedificandi de 5 m depuis le haut des berges ; le long d'un canal, fossé ou vallon, zone non aedificandi de 5 m depuis l'axe (art. 2.1.3.2)",
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2)`,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        "L'emprise au sol des constructions, hors serres agricoles, ne dépassera pas 15 %, sauf emprise précisée au plan de zonage (art. 2.1.1)",
        "En plus de la hauteur à l'égout, les bâtiments seront en R+1 et leur hauteur frontale ne dépassera pas 9 m (art. 2.1.2)",
        "Les extensions, les constructions annexes et les constructions de 3,50 m de hauteur au plus dont le linéaire est inférieur à 12 m s'implanteront en limite séparative ou à 3 m au moins ; le texte les dit seules admises, sans préciser si cela vaut au-delà des abords des limites (art. 2.1.3.2)",
        "La zone non aedificandi sera de 5 m depuis le haut des berges d'un cours d'eau et de 5 m depuis l'axe d'un canal, fossé ou vallon (art. 2.1.3.2)",
      ],
    },
  },
};

// Sous-zone Na, espaces naturels (tome 4, pages 48 à 56).
const NA = {
  sens: "espaces naturels (sous-zone Na)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages, ou relevant des locaux techniques et industriels des administrations publiques ; activités agricoles, pastorales et forestières sans construction ou installation ; aménagements et équipements d'intérêt public liés à la gestion du fleuve Var et des cours d'eau, ou aux infrastructures de transports du Plan de Déplacements Urbains ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Non réglementée (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_A_N,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Implantation par rapport aux voies": "recul de 10 m au moins des berges de la Cagne (art. 2.1.3.1)",
        "Aspect extérieur": ARTICLE_2_2_OMBRIERES_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        "Les constructions se tiendront à 10 m au moins des berges de la Cagne (art. 2.1.3.1)",
      ],
    },
  },
};

// Sous-zone Nb, espaces naturels (tome 4, pages 57 à 68).
const NB = {
  sens: "espaces naturels (sous-zone Nb)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": "Extensions mesurées des habitations ; annexes aux habitations de 15 m² de surface de plancher au plus, sans atteinte aux paysages ; constructions et installations légères nécessaires à l'exploitation agricole, pastorale ou forestière ; changement de destination des constructions marquées au plan de zonage d'un triangle vert (en habitation, compatible avec l'activité agricole du terrain et sans atteinte aux paysages) ou d'un triangle orange (en refuge) ; équipements d'intérêt collectif (locaux techniques et industriels des administrations publiques seulement, changements de destination compris), aux mêmes conditions ; affouillements et exhaussements liés à une opération autorisée et, dans la zone de protection de la nappe alluviale du Var, sans incidence sur la nappe ; dans leurs périmètres, conditions des plans de prévention des risques et du plan d'exposition au bruit (art. 1.2) ; communes du Haut-Pays : extensions mesurées des constructions existantes, compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages, et constructions et installations nécessaires à l'activité agricole pastorale, de 30 m² de surface de plancher au plus (art. 1.2.4)",
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `5 m au moins de la limite de l'emprise publique des voies ; implantation non réglementée dans les communes du Haut-Pays ; ${A8_BRETELLES}, sauf à La Trinité ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "5 m au moins des limites séparatives ; implantation non réglementée dans les communes du Haut-Pays ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_A_N,
    "Espaces verts et abords": "Dans les espaces de la trame verte et bleue, 80 % des espaces verts en pleine terre, en continuité avec les éléments paysagers existants (art. 2.4)",
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite de l'emprise publique des voies (art. 2.1.3.1)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "Les annexes aux habitations ne dépasseront pas 15 m² de surface de plancher et ne porteront pas atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)",
    "Dans les espaces de la trame verte et bleue, 80 % des espaces verts seront en pleine terre (art. 2.4)",
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations admises sous conditions": "extensions mesurées des constructions destinées à l'habitation limitées à 30 % de la surface de plancher des constructions existantes à la date d'approbation du PLUm et à 75 m² supplémentaires, la surface de plancher finale, extension comprise, ne dépassant pas 250 m² ; l'article 1.2.4 n'admet les piscines que dans d'autres communes (art. 1.2.4)",
        "Aspect extérieur": ARTICLE_2_2_OMBRIERES_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        "Les extensions mesurées des constructions destinées à l'habitation ne dépasseront pas 30 % de la surface de plancher des constructions existantes à la date d'approbation du PLUm et 75 m² supplémentaires, la surface de plancher finale, extension comprise, ne dépassant pas 250 m² (art. 1.2.4)",
      ],
    },
  },
};

// Sous-zone Nc, espaces naturels (tome 4, pages 69 à 76).
const NC = {
  sens: "espaces naturels (sous-zone Nc)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Constructions et installations nécessaires à l'exploitation agricole, pastorale ou forestière ; extensions mesurées des habitations ; annexes aux habitations sans atteinte aux paysages ; changement de destination en habitation des constructions au triangle vert du zonage et équipements d'intérêt collectif et services publics, s'ils sont compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte aux espaces naturels et aux paysages ; locaux techniques et industriels des administrations publiques ; affouillements et exhaussements liés à une opération autorisée ; ${CONDITIONS_RISQUES_ET_BRUIT} ; ${NAPPE_DU_VAR} (art. 1.2) ; communes du Haut-Pays : extensions mesurées des constructions existantes, compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `5 m au moins de la limite de l'emprise publique des voies ; implantation non réglementée dans les communes du Haut-Pays ; ${A8_BRETELLES} ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "5 m au moins des limites séparatives ; implantation non réglementée dans les communes du Haut-Pays ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_A_N,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite de l'emprise publique des voies (art. 2.1.3.1)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    O_PLUVIAL,
  ],
  // Le chapitre ne porte aucune spécificité de Cagnes-sur-Mer : la commune figure, vide, parmi celles reprises.
  communes: {
    "06027": { nom: "Cagnes-sur-Mer", dispositions: {}, obligations: [] },
  },
};

// Sous-zone Nd, espaces naturels (tome 4, pages 77 à 86).
const ND = {
  sens: "espaces naturels (sous-zone Nd)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Constructions et installations nécessaires à l'exploitation agricole, pastorale ou forestière ; équipements d'intérêt collectif et services publics compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages, pour les locaux techniques de déchetteries, ouvrages publics de réseaux (bassins, stations d'épuration respectant le site), locaux d'administrations ouverts au public (gares) et locaux techniques et industriels des administrations publiques ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2) ; communes du Haut-Pays : extensions mesurées des constructions existantes, compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage ; hauteur non réglementée pour les locaux techniques et industriels des administrations publiques (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; piscines à 3 m au moins, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_A_N,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage et hors locaux techniques et industriels des administrations publiques (art. 2.1.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Implantation par rapport aux voies": `${RETRAIT_CAGNES} (art. 2.1.3.1)`,
        "Aspect extérieur": ARTICLE_2_2_OMBRIERES_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [],
    },
  },
};

// Sous-zone Ne, espaces naturels (tome 4, pages 87 à 94).
const NE = {
  sens: "espaces naturels (sous-zone Ne)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Constructions et installations nécessaires à l'exploitation agricole, notamment maraîchère, pastorale ou forestière ; équipements d'intérêt collectif et services publics compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages, à condition qu'ils relèvent de la sous-destination autres équipements recevant du public et soient liés et nécessaires aux cimetières (extensions, locaux, annexes, aménagements) ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2) ; communes du Haut-Pays : extensions mesurées des constructions existantes, compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": "Soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins ; clôtures de 2 m au plus et mur-bahut de 0,50 m au plus, hors équipements collectifs, brise-vues interdits, ouvertures pour la petite faune ; blanc pur interdit en grande surface et pour les murs de clôture (art. 2.2 et cahier de prescriptions architecturales)",
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Implantation par rapport aux limites séparatives": `${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2)`,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [],
    },
  },
};

// Sous-zone Nf, espaces naturels (tome 4, pages 95 à 103).
const NF = {
  sens: "espaces naturels (sous-zone Nf)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics (équipements sportifs, locaux techniques et industriels des administrations publiques et assimilées, autres équipements recevant du public) compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages ; constructions et installations nécessaires à l'exploitation agricole, notamment maraîchère, pastorale ou forestière ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2) ; communes du Haut-Pays : extensions mesurées des constructions existantes, compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage ; hauteur non réglementée pour les locaux techniques et industriels des administrations publiques et assimilées (art. 2.1.2)",
    "Implantation par rapport aux voies": "Non réglementée (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Non réglementée ; piscines à 3 m au moins, comptés depuis le bassin (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_A_N,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage ou spécificité locale, et hors locaux techniques et industriels des administrations publiques et assimilées (art. 2.1.2)",
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations admises sous conditions": "constructions et installations destinées à l'hébergement touristique de type camping de plein air, compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)",
        "Hauteur": "3,5 m à l'égout (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": `${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2)`,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 3,5 m à l'égout, sauf hauteur précisée au plan de zonage, et hors locaux techniques et industriels des administrations publiques et assimilées (art. 2.1.2)",
      ],
    },
  },
};

// Sous-zone Nlr, espaces naturels (tome 4, pages 139 à 146).
const NLR = {
  sens: "espaces naturels (sous-zone Nlr)",
  dispositions: {
    "Destinations interdites": "Tout ce que l'article 1.2 n'admet pas (art. 1.1)",
    "Destinations admises sous conditions": `Constructions et installations à condition de s'inscrire dans l'article R.121-5 du Code de l'urbanisme et d'en respecter les termes ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "3,5 m à l'égout, sauf hauteur précisée au plan de zonage ; hauteur des installations nécessaires au fonctionnement du site non réglementée (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins ; clôtures de 2,50 m au plus et mur-bahut de 0,50 m au plus, hors équipements collectifs, brise-vues interdits, ouvertures pour la petite faune ; blanc pur interdit en grande surface et pour les murs de clôture ; climatiseurs non visibles des voies publiques (art. 2.2 et cahier de prescriptions architecturales)`,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 3,5 m à l'égout, sauf hauteur précisée au plan de zonage et hors installations nécessaires au fonctionnement du site (art. 2.1.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Implantation par rapport aux voies": "recul de 50 m au moins de la limite de l'emprise publique de l'autoroute A8 (les bretelles de raccordement ne sont pas citées) ; les constructions destinées au stationnement pourront s'implanter à l'alignement, le texte ne disant pas si le recul de 10 m de l'exception de la zone leur reste applicable (art. 2.1.3.1)",
        "Aspect extérieur": ARTICLE_2_2_OMBRIERES_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        "Les constructions se tiendront à 50 m au moins de la limite de l'emprise publique de l'autoroute A8 ; celles destinées au stationnement pourront s'implanter à l'alignement, le texte ne disant pas si le recul de 10 m de la zone leur reste applicable (art. 2.1.3.1)",
      ],
    },
  },
};

// Sous-zone Nn, espaces naturels (tome 4, pages 155 à 162).
const NN = {
  sens: "espaces naturels (sous-zone Nn)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Équipements d'intérêt collectif et services publics compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages, limités aux sous-destinations équipements sportifs et locaux techniques et industriels des administrations publiques ; constructions et installations nécessaires à l'exploitation agricole, pastorale ou forestière ; activités culturelles, pédagogiques, sportives et de loisirs ou balnéaires, aux mêmes conditions de compatibilité et sauvegarde ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": ASPECT_A_N,
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Destinations admises sous conditions": "dans le périmètre de l'OAP Malvan, les autres équipements recevant du public sont autorisés (art. 1.2.4)",
        "Implantation par rapport aux voies": "recul de 10 m au moins des berges de la Cagne (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": `${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": ARTICLE_2_2_OMBRIERES_CAGNES,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [
        "Les constructions se tiendront à 10 m au moins des berges de la Cagne (art. 2.1.3.1)",
      ],
    },
  },
};

// Sous-zone Np, espaces naturels (tome 4, pages 163 à 167).
const NP = {
  sens: "espaces naturels (sous-zone Np)",
  dispositions: {
    "Destinations interdites": INTERDITS_A_N,
    "Destinations admises sous conditions": `Constructions et installations d'intérêt collectif et de services publics, sans atteinte à la sauvegarde des espaces naturels et des paysages et relevant des locaux techniques et industriels des administrations publiques et assimilées ; aménagement des plages, si démontable et non pérenne ; affouillements et exhaussements liés à une opération autorisée ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "3 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `Non réglementée ; ${A8_BRETELLES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "Non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": "Aspect compatible avec l'environnement bâti, insertion dans le paysage et respect de la topographie, pastiche interdit ; blanc pur interdit en grande surface et pour les murs de clôture, imitations de matériaux et enduits rustiques grossiers ou tyroliens interdits ; installations regroupées et peu visibles de l'espace public ; dans la trame verte et bleue, qualité paysagère conservée ou améliorée et mouvements de terre minimisés (art. 2.2)",
    "Stationnement": "Non réglementé (art. 2.5)",
  },
  obligations: [
    "La hauteur des constructions ne dépassera pas 3 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    O_A8_BRETELLES,
    O_COURS_D_EAU,
    O_PLUVIAL,
  ],
  communes: {
    "06027": {
      nom: "Cagnes-sur-Mer",
      dispositions: {
        "Implantation par rapport aux limites séparatives": `${RETRAIT_CAGNES} (art. 2.1.3.2)`,
        "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2)`,
        "Espaces verts et abords": DEMOLITION_CAGNES,
      },
      obligations: [],
    },
  },
};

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
  zones: {
    UAc: UAC, UBe: UBE, UCf: UCF, UDc: UDC, UDf: UDF, UDh: UDH,
    UEa: UEA, UEc: UEC, UEd: UED, UEn: UEN, UEp: UEP, UEq: UEQ,
    UFb2: UFB2, UFb4: UFB4, UFb7: UFB7, UFc1: UFC1, ULd: ULD, UMd: UMD,
    UPh: UPH, UPm1: UPM1, UZa6: UZA6, UZc: UZC, UZd1: UZD1, "2AU": Z2AU,
    Aa: AA, Ac: AC, Na: NA, Nb: NB, Nc: NC, Nd: ND, Ne: NE, Nf: NF, Nlr: NLR, Nn: NN, Np: NP,
  },
};

// Fiches par tome, chargées à la demande (le corpus complet pèse plusieurs centaines de Ko) : famille de codes
// du plan de zonage → module. Les fiches de base ci-dessus restent prioritaires.
const MODULES_ZONES = [
  [/^UA/, () => import("./reglements-plum-t1-ua.js")],
  [/^UB[a-d]/, () => import("./reglements-plum-t1-ub1.js")],
  [/^UB[f-l]/, () => import("./reglements-plum-t1-ub2.js")],
  [/^U[CD]/, () => import("./reglements-plum-t1-ucd.js")],
  [/^UE[a-j]$/, () => import("./reglements-plum-t2-ue1.js")],
  [/^UE[k-r]/, () => import("./reglements-plum-t2-ue2.js")],
  [/^UF/, () => import("./reglements-plum-t2-uf.js")],
  [/^U[LM]/, () => import("./reglements-plum-t2-ulm.js")],
  [/^UP[a-i]/, () => import("./reglements-plum-t3-up1.js")],
  [/^(UP[j-v]|US$)/, () => import("./reglements-plum-t3-up2.js")],
  [/^UT/, () => import("./reglements-plum-t3-ut.js")],
  [/^UZ/, () => import("./reglements-plum-t3-uz.js")],
  [/^1AU/, () => import("./reglements-plum-t3-au.js")],
  [/^(A[be]|Nap|Ncp|Nh)/, () => import("./reglements-plum-t4-1.js")],
  [/^N[jmst]/, () => import("./reglements-plum-t4-2.js")],
  // Spécificités des autres communes pour les fiches de base (Cagnes-sur-Mer) ci-dessus.
  [/^(UAc|UBe|UCf|UD[cfh]|UE[acdnpq]|UFb[247]|UFc1|ULd|UMd)$/, () => import("./reglements-plum-cmp-1.js")],
  [/^(UPh|UPm1|UZa6|UZc|UZd1|2AU|A[ac]|N[a-fnp]|Nlr)$/, () => import("./reglements-plum-cmp-2.js")],
];
const chargements = new Map();

/**
 * Charge les fiches des codes de zone qui ne sont pas encore au corpus (une fois par module) et les ajoute à
 * REGLEMENT_PLUM.zones. Ne lève pas : un module injoignable sera retenté au prochain appel, la zone restant
 * sans fiche d'ici là.
 */
export async function chargerZonesPlum(codes) {
  const utiles = MODULES_ZONES.filter(([famille]) => codes.some((c) => famille.test(c)));
  await Promise.all(utiles.map(([famille, charger]) => {
    if (!chargements.has(famille)) {
      chargements.set(famille, charger().then(({ ZONES = {}, COMMUNES = {} }) => {
        for (const [code, fiche] of Object.entries(ZONES)) if (!(code in REGLEMENT_PLUM.zones)) REGLEMENT_PLUM.zones[code] = fiche;
        // Compléments : entrées de communes ajoutées aux fiches de base, celles déjà présentes restant prioritaires.
        for (const [code, entrees] of Object.entries(COMMUNES)) {
          const fiche = REGLEMENT_PLUM.zones[code];
          if (fiche) fiche.communes = { ...entrees, ...fiche.communes };
        }
      }, () => { chargements.delete(famille); }));
    }
    return chargements.get(famille);
  }));
}
