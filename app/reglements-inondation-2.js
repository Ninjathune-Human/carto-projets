// Fiches des PPR inondation (crues torrentielles) de Saint-Étienne-de-Tinée, Saint-Sauveur-sur-Tinée,
// Saint-Martin-Vésubie et Valdeblore, rédigées à partir des règlements en vigueur ; modèle et usage :
// app/reglements.js et app/reglements-inondation.js.
// Résumés des projets nouveaux (titres II et III) et des obligations du titre IV à la charge des propriétaires ;
// les mesures à la charge des collectivités restent au règlement.

// Sujets des tableaux, communs aux documents inondation (copie de app/reglements-inondation.js).
const SUJETS = ["Nouveaux projets interdits", "Emprise au sol", "Cote d'implantation", "Parkings souterrains", "Remblais",
  "Voiries de desserte et accès", "Clôtures", "Mobilier urbain", "Zone refuge", "Établissements recevant du public", "Espaces verts"];

const NON_EXPOSEE = { famille: null, sens: "zone non exposée aux crues (zone blanche du PPR)", dispositions: {}, obligations: [] };
const ABSENTE = { famille: null, sens: "code du service PPR absent du règlement ; zone à vérifier sur le plan de zonage", dispositions: {}, obligations: [] };

// Textes communs à ces règlements du même modèle départemental.
const ERP_JRSU = "établissement recevant du public de type J, R, S ou U, quelle que soit la catégorie (accueil de personnes âgées ou handicapées, enseignement et colonies de vacances, bibliothèques, établissements sanitaires)";
const ERP_SENSIBLES = "hôpitaux, maisons de retraite, établissements d'accueil de personnes à mobilité réduite, colonies de vacances, crèches, jardins d'enfants et haltes-garderies, écoles maternelles et primaires, maisons d'arrêt";
const REMBLAIS_BLEU = (ref) => `Strictement limités aux constructions et installations autorisées, à 4 m au moins des limites de l'unité foncière ; comblements de terrains à usage exclusivement agricole en matériaux inertes, sans dépasser les terrains naturels limitrophes, en préservant des canaux d'écoulement d'au moins 15 % de l'unité foncière ; levé topographique en trois dimensions avant et après travaux, avec les cotes des terrains limitrophes (${ref})`;
const PLANTATIONS = (ref) => `Arbres plantés avec des intervalles d'au moins 5 m perpendiculairement au sens du courant (${ref})`;
const CLOTURES = (ref) => `Sans mur-bahut, assurant le libre écoulement des crues (${ref})`;
const MOBILIER = (ref) => `Arrimé ou scellé ; citernes et cuves arrimées et étanchéifiées (${ref})`;
const MOBILIER_EVENTS = (ref) => `Arrimé ou scellé ; citernes et cuves arrimées et étanchéifiées, débouchés d'évent au-dessus de la cote d'implantation (${ref})`;
const SERRES = (ref) => `Les serres seront orientées dans le sens du plus grand écoulement, arrimées et équipées d'extrémités amovibles (${ref})`;
const RESEAUX = (ref) => `Les réseaux techniques et leurs équipements seront mis hors d'eau ou étanchéifiés et protégés contre les affouillements ; les réseaux d'assainissement seront étanches et équipés de clapets anti-retour (${ref})`;
const PIECES = (ref) => `Les principales pièces habitables seront situées sur les façades les moins exposées (${ref})`;
const PISCINES = (ref) => `Les piscines et bassins seront équipés d'une signalétique permettant leur localisation en cas de crue (${ref})`;
const INFRA_TRANSPORT = (ref) => `Sans obstacle à l'écoulement des eaux ; infrastructures publiques de transport au-dessus de la cote de référence, en dessous par nécessité technique, économique ou environnementale, avec des transparences suffisantes ; leurs aires de stationnement au-dessus de la cote d'implantation ; élargissement des voies et accès existants admis sous la cote (${ref})`;
const RAVINES = (ref, centennale) => `Déblais et remblais de tout volume interdits ; remblaiement limité d'une ravine ou d'un vallon admis seulement s'il est nécessaire à un service public, les eaux étant maintenues en surface avec un aménagement réduisant leur vitesse, ou passant dans une galerie de libre écoulement accessible aux agents d'entretien ; busage pour une voirie ou un accès limité à 10 m, buses cumulées inférieures à 10 % de la longueur de la ravine ou du vallon${centennale ? ", dimensionné pour la crue centennale" : ""} (${ref})`;

// ---------------------------------------------------------------------------------------------------------------
// Saint-Étienne-de-Tinée, règlement de juillet 2007 : titre II (cote d'implantation, façades, dispositions
// constructives), titre III, chap. 1 (zone rouge R (M), art. III-1 et III-2), chap. 2 (zone rouge R, art. III-3
// et III-4) et chap. 3 (zone bleue B, art. III-5 à III-8), titre IV (art. IV-1). Références « art. III.4 ».
// Passage douteux : l'art. III-8 renvoie aux occupations « visées à l'article III-5 » (biens existants) là où
// les interdictions des projets nouveaux sont à l'art. III-7.

const SE_COTE = "terrain naturel + 1 m en zone inondable par la Tinée, + 0,50 m pour les autres cours d'eau et vallons ; dans les petits thalwegs et cuvettes, terrain naturel pris au niveau du terrain environnant";
const SE_CONSTRUCTIF = "Hors des zones inondables par la Tinée, une extension ou une installation nouvelle aura ses façades directement exposées résistant à 20 kPa sur 0,50 m au-dessus de la cote d'implantation, sans redans ni angles rentrants ; pour une activité polluante nécessaire aux services publics ou un établissement recevant plus de 10 personnes, les façades directement et indirectement exposées résisteront à 20 kPa sur 1,50 m ; les fondations résisteront aux efforts prévisibles et aux affouillements ; les entrées seront sur les façades les moins exposées ou résisteront à 20 kPa, et une issue de secours restera accessible en permanence (art. II.3)";
const SE_VALLONS = "lits mineurs des vallons et canaux non représentés au zonage, augmentés d'au moins 5 m depuis les crêtes de berges (7 m de l'axe sans berges marquées)";
const SE_EXISTANTS = [
  "Dans un délai de 5 ans, les propriétaires démoliront et évacueront tout bâtiment ou installation désaffecté, enlèveront tout objet non arrimé et tout matériau flottant ou sensible à l'eau, et arrimeront serres, citernes, cuves et mobilier urbain ; ce délai sera de 2 ans pour la protection des dépôts existants de produits dangereux ou polluants (art. IV.1)",
  "Dans le même délai, les parkings collectifs existants en sous-sol seront mis en sécurité (portes étanches, systèmes d'alerte) et toute construction existante sera dotée d'une zone de refuge au moins à la cote d'implantation, de capacité correspondant à l'occupation des locaux ; en cas d'impossibilité technique en zone urbaine constituée, les ouvertures sous la cote seront équipées de dispositifs étanches (art. IV.1)",
  "Les riverains assureront un entretien semestriel des lits des cours d'eau et vallons, notamment après chaque crue, et les réseaux de drainage seront préservés et rétablis après chaque crue (art. IV.1)",
];

const SAINT_ETIENNE = {
  id: "SE_IN_2002",
  nom: "Plan de prévention des risques naturels prévisibles d'inondations de Saint-Étienne-de-Tinée",
  nomCourt: "PPR inondation de Saint-Étienne-de-Tinée",
  approbation: "approuvé le 31 juillet 2007",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27555/226486/file/Reglement.pdf",
  sujets: SUJETS,
  familles: { R: { libelle: "zones rouges", dispositions: {} }, B: { libelle: "zone bleue", dispositions: {} } },
  zones: {
    RM: {
      famille: "R",
      sens: `risque majeur (zone rouge R (M)) : lits mineurs des cours d'eau et leur zone de divagation potentielle, y compris les ${SE_VALLONS} ; inconstructible sauf aménagements légers`,
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, exhaussements de sol, aires de stationnement, aménagements ou constructions, et la reconstruction après destruction par une crue ; seuls sont admis les travaux et installations réduisant les conséquences du risque sans l'aggraver ailleurs, et les aménagements légers « périssables » (promenades piétons et cyclistes, aménagements légers de loisirs) (art. III.1 et III.2)",
        "Remblais": "Exhaussements de sol interdits (art. III.1)",
      },
      obligations: [
        "Aucune construction, aucun exhaussement de sol ni aucune aire de stationnement ne sera réalisé hors des travaux réduisant le risque et des aménagements légers périssables (art. III.1 et III.2)",
        "Une construction détruite par une crue ne sera pas reconstruite (art. III.1)",
        ...SE_EXISTANTS,
      ],
    },
    R: {
      famille: "R",
      sens: `risque fort (zone rouge R) : écoulement important, pouvant s'accompagner d'un transport de sédiments, voire d'un basculement partiel du lit actif ; inconstructible sauf exceptions ; les ${SE_VALLONS} relèvent de la zone R (M) (art. I-2 a)`,
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, exhaussements de sol, aires de stationnement, aménagements ou constructions, et la reconstruction après destruction par une crue ou un autre risque naturel (avalanches, mouvements de terrain) ; seuls sont admis, sans aggraver les risques : entretien des bâtiments, travaux réduisant le risque, réparations après une crue et reconstruction après un sinistre non naturel sans hausse notable des personnes exposées, changements de destination, surélévations, extensions agricoles, serres, annexes d'habitation sans occupation permanente ni création de SHON, carrières hors du lit mineur sans installations fixes, aires de plein air, infrastructures publiques de transport, ouvrages techniques de services publics, réseaux, accès aux bâtiments existants (art. III.3 et III.4)",
        "Emprise au sol": "Serres agricoles sans exhaussement, emprise limitée à 60 % de la partie inondable de l'unité foncière ; extensions de bâtiments agricoles limitées à 30 % de la superficie du bâtiment existant à l'approbation du PPR, sans modifier l'écoulement principal des crues (art. III.4)",
        "Cote d'implantation": `Reconstruction après un sinistre non naturel avec le premier niveau aménageable à la cote d'implantation : ${SE_COTE} ; changement de destination d'un local sous la cote avec surélévation du plancher jusqu'à cette cote (art. II.1 et III.4)`,
        "Remblais": "Exhaussements de sol interdits ; pour des équipements particuliers (type golf), admis s'ils sont compensés par des affouillements et hors de l'axe des écoulements préférentiels (art. III.3 et III.4)",
        "Voiries de desserte et accès": "Infrastructures publiques de transport au-dessus de la cote d'implantation, en dessous par nécessité technique, économique ou environnementale, avec des transparences suffisantes ; aménagements d'accès aux bâtiments existants sans obstacle à l'écoulement (art. III.4)",
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues ; murets de ceinture des habitations existantes d'une hauteur d'au plus la cote d'implantation + 20 cm, sur 30 % au plus de la partie inondable de l'unité foncière (art. III.4)",
        "Mobilier urbain": MOBILIER("art. III.4"),
        "Zone refuge": "Locaux sanitaires ou techniques des aires de plein air : aire de refuge au-dessus de la cote de référence (art. III.4)",
        "Établissements recevant du public": `Changement de destination interdit vers un ${ERP_JRSU} (art. III.4)`,
        "Espaces verts": "Aires de plein air, de sport, de loisirs ou d'espace vert sans exhaussement de sol, avec leurs seuls locaux sanitaires ou techniques (art. III.4)",
      },
      obligations: [
        "Aucune construction nouvelle hors des exceptions de la zone rouge ne sera réalisée (art. III.3)",
        `Le lit mineur d'un vallon ou d'un canal non représenté au zonage, augmenté d'une marge de recul d'au moins 5 m depuis ses crêtes de berges (7 m de l'axe du vallon sans berges marquées), sera traité en zone rouge R (M) : seuls y seront admis les travaux réduisant le risque et les aménagements légers périssables (art. I-2 a, III.1 et III.2)`,
        "Un bâtiment reconstruit après un sinistre non naturel aura son premier niveau aménageable à la cote d'implantation et respectera les dispositions constructives (art. III.4)",
        "Un local changeant de destination sous la cote d'implantation verra son plancher surélevé jusqu'à cette cote (art. III.4)",
        "Les ouvrages techniques de services publics n'auront pas d'occupation humaine permanente et leurs équipements sensibles seront mis hors d'eau (art. III.4)",
        PISCINES("art. III.4"),
        "Les serres seront orientées dans le sens du plus grand écoulement, arrimées et équipées d'extrémités amovibles (art. III.4)",
        SE_CONSTRUCTIF,
        RESEAUX("art. III.4"),
        ...SE_EXISTANTS,
      ],
    },
    B: {
      famille: "B",
      sens: "risque modéré à caractère torrentiel : débordements significatifs à marginaux, vitesses inférieures à 1 m/s ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": `Activités stockant ou produisant des matières polluantes ou dangereuses, sauf celles nécessaires aux services publics, étanches jusqu'à 1,50 m au-dessus de la cote de référence, emprise limitée à 30 % et dispositions constructives renforcées ; surfaces de vente de plus de 1 000 m² ; ${ERP_SENSIBLES} ; parcs résidentiels de loisirs, campings et caravanings, aires d'accueil et de passage des gens du voyage ; extensions des campings, aires d'accueil et établissements sensibles existants (art. III.5 et III.7)`,
        "Emprise au sol": "Constructions, installations et exhaussements de sol (accès et parkings notamment) faisant obstacle à l'écoulement limités à 30 % de la partie inondable de l'unité foncière ; serres sous la cote d'implantation 60 % ; en zone urbaine constituée, constructions admises sans limitation d'emprise (art. III.6 et III.8)",
        "Cote d'implantation": `Premier niveau aménageable et plates-formes (aires de stationnement) au moins à la cote d'implantation : ${SE_COTE} ; sauf aires de sport, de plein air, de loisirs et serres agricoles ; ouvrages techniques de services publics admis en dessous sans occupation permanente, équipements sensibles hors d'eau ; plages de piscines et bassins admises en dessous avec signalétique ; en zone urbaine constituée, constructions admises sous la cote avec ouvertures étanches et aires de refuge (art. II.1 et III.8)`,
        "Parkings souterrains": "En zone urbaine constituée, constructions et extensions à usage de stationnement avec dispositifs de sécurité pour les véhicules (portes étanches, seuil d'accès hors d'eau) et pour les personnes (système d'alarme) ; sous-sols existants aménageables sous la cote s'ils sont étanches et leurs façades renforcées à 20 kPa jusqu'à cette cote (art. III.6 et III.8)",
        "Remblais": REMBLAIS_BLEU("art. III.8"),
        "Voiries de desserte et accès": INFRA_TRANSPORT("art. III.6 et III.8"),
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues ; murets de ceinture des habitations existantes d'une hauteur d'au plus la cote de référence + 20 cm, sur 30 % au plus de la partie inondable de l'unité foncière (art. III.6 et III.8)",
        "Mobilier urbain": MOBILIER("art. III.8"),
        "Zone refuge": "En zone urbaine constituée, aires de refuge au moins à la cote d'implantation, de capacité correspondant à l'occupation des locaux (art. III.6 et III.8)",
        "Établissements recevant du public": `Implantation accompagnée de prescriptions préventives d'information, de mise en sécurité ou d'évacuation des personnes ; ${ERP_SENSIBLES} interdits ; au-delà de 10 personnes, façades renforcées sur 1,50 m hors des zones inondables par la Tinée (art. II.3, III.7 et III.8)`,
        "Espaces verts": `Aires de sport, de plein air et de loisirs admises sous la cote d'implantation ; ${PLANTATIONS("art. III.8").charAt(0).toLowerCase()}${PLANTATIONS("art. III.8").slice(1)}`,
      },
      obligations: [
        `Le premier niveau aménageable et les plates-formes seront calés au moins à la cote d'implantation : ${SE_COTE} (art. II.1 et III.8)`,
        "L'emprise des constructions, installations et exhaussements faisant obstacle à l'écoulement sera limitée à 30 % de la partie inondable de l'unité foncière, hors zone urbaine constituée (art. III.8)",
        "Un établissement recevant du public sera doté de prescriptions préventives d'information, de mise en sécurité ou d'évacuation des personnes (art. III.8)",
        "En zone urbaine constituée, une construction sous la cote d'implantation aura des ouvertures étanches et une aire de refuge au moins à cette cote ; un parking y sera équipé de portes étanches ou d'un seuil hors d'eau et d'un système d'alarme (art. III.8)",
        "Les remblais seront limités au projet et tenus à 4 m au moins des limites de l'unité foncière ; une demande de comblement sera accompagnée d'un levé topographique en trois dimensions avant et après travaux (art. III.8)",
        SE_CONSTRUCTIF,
        PIECES("art. II.2"),
        SERRES("art. III.8"),
        PISCINES("art. III.8"),
        RESEAUX("art. III.8"),
        ...SE_EXISTANTS,
      ],
    },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Saint-Sauveur-sur-Tinée, règlement approuvé le 31 mars 2014 : titre I, art. I.2 (vallons) et I.5 (bâtiments de
// classes 1 et 2), titre II, titre III, chap. 1 (zone rouge R, art. III.1 et III.2) et chap. 2 (zone bleue T,
// art. III.3 à III.6), titre IV (art. IV.1). Passage douteux : les art. III.3 et III.5 renvoient pour les
// classes 1 et 2 à un « article II.4 » absent du règlement ; ces classes sont définies à l'art. I.5.

const ST_COTE = "terrain naturel + 1 m en zone inondable par la Tinée, + 0,50 m pour les autres cours d'eau et vallons ; dans les petits thalwegs et cuvettes, terrain naturel pris au niveau du terrain environnant";
const ST_CONSTRUCTIF = "Une extension ou une installation nouvelle aura ses façades directement exposées résistant à 20 kPa sur 0,50 m au-dessus de la cote d'implantation, sans redans ni angles rentrants ; pour une activité polluante nécessaire aux services publics ou un établissement recevant plus de 10 personnes, les façades directement et indirectement exposées résisteront à 20 kPa sur 1 m ; les fondations résisteront aux efforts prévisibles et aux affouillements ; les entrées seront sur les façades les moins exposées ou résisteront à 20 kPa, et une issue de secours restera accessible en permanence (art. II.3)";
const ST_CLASSES = "bâtiments de classe 1 (secours, défense, communications, santé de courte durée, eau potable, énergie, météorologie) et de classe 2 (commerces de plus de 500 m², établissements recevant du public des 1re à 3e catégories, habitat collectif de plus de 100 logements, activités de plus de 150 employés, bâtiments de plus de 300 personnes, maisons de retraite, prisons, campings, crèches, écoles, collèges et lycées, installations classées soumises à autorisation)";
const ST_EXISTANTS = [
  "Dans un délai de 2 ans, un établissement recevant du public existant en zone rouge ou bleue mettra en œuvre des prescriptions préventives d'information, d'alerte, d'évacuation et de mise en sécurité des personnes (art. IV.1)",
  "Dans un délai de 5 ans, les propriétaires démoliront et évacueront tout bâtiment ou installation désaffecté en zone rouge, enlèveront tout objet non arrimé et tout matériau flottant ou sensible à l'eau, arrimeront serres, citernes, cuves et mobilier urbain, et doteront toute construction existante d'une zone de refuge au moins à la cote d'implantation, de capacité correspondant à l'occupation des locaux ; ce délai sera de 2 ans pour la protection des dépôts existants de produits dangereux ou polluants (art. IV.1)",
  "Les propriétaires riverains assureront l'entretien annuel et après chaque crue des cours d'eau (débroussaillage, enlèvement des arbres morts), un entretien semestriel des lits, la protection et l'entretien des forêts riveraines, la transparence hydraulique des clôtures existantes et le rétablissement des réseaux de drainage après chaque crue (art. IV.1)",
];

const SAINT_SAUVEUR = {
  id: "ST_IN_2003",
  nom: "Plan de prévention des risques naturels prévisibles d'inondations de Saint-Sauveur-sur-Tinée",
  nomCourt: "PPR inondation de Saint-Sauveur-sur-Tinée",
  approbation: "approuvé le 31 mars 2014",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27781/227772/file/Reglement.pdf",
  sujets: SUJETS,
  familles: { R: { libelle: "zone rouge", dispositions: {} }, B: { libelle: "zone bleue", dispositions: {} } },
  zones: {
    R: {
      famille: "R",
      sens: "risque fort (aléa fort à très fort) : hauteur d'eau, vitesse, attaque des berges, transport solide, divagation torrentielle, lit mineur des cours d'eau et zone de divagation, y compris les lits des vallons et canaux non délimités, augmentés de 3 m depuis les crêtes de berges (6 m de l'axe sans crête marquée) ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous ouvrages, constructions, occupations, travaux et installations hors des exceptions, dont les aires de stationnement, les déblais et remblais, les dépôts difficilement déplaçables, le stockage de produits polluants, dangereux, flottants ou vulnérables, la reconstruction après une crue, les sous-sols et la création ou l'extension de bâtiments de classes 1 et 2 ; seuls sont admis, sans aggraver les risques ni augmenter notablement les personnes exposées et en maintenant le libre écoulement : travaux réduisant les risques, entretien des bâtiments, surélévations, changements de destination sans occupation permanente, réparations, reconstruction après un sinistre non naturel, annexes d'habitation, constructions agricoles, forestières ou piscicoles, carrières, serres, extensions agricoles, accès, clôtures, terrains de plein air, infrastructures et ouvrages de services publics, réseaux (art. III.1 et III.2)",
        "Emprise au sol": "Constructions et installations agricoles, forestières ou piscicoles sans occupation permanente : emprise des constructions, installations et exhaussements (accès et parkings notamment) limitée à 30 % de la partie inondable de l'unité foncière ; serres sans exhaussement 60 % ; extensions de bâtiments agricoles limitées à 30 % de la superficie du bâtiment existant à l'approbation du PPR (art. III.2)",
        "Cote d'implantation": `Reconstruction après un sinistre non naturel avec le premier niveau aménageable à la cote d'implantation : ${ST_COTE} ; surélévation du plancher recommandée en cas de changement de destination (art. II.1 et III.2)`,
        "Parkings souterrains": "Construction de sous-sols et aires de stationnement interdites (art. III.1)",
        "Remblais": RAVINES("art. III.1 et III.2", true),
        "Voiries de desserte et accès": "Infrastructures de services publics, hors aires de stationnement, au-dessus de la cote d'implantation, à vulnérabilité restreinte ; en dessous par nécessité technique, économique ou environnementale si elles sont adaptées au phénomène (ouvrage de franchissement, pont), avec des transparences suffisantes ; aménagements d'accès aux bâtiments existants sans obstacle à l'écoulement (art. III.2)",
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues ; murets de ceinture des habitations existantes d'une hauteur d'au plus la cote d'implantation + 20 cm, sur 30 % au plus de la partie inondable de l'unité foncière (art. III.2)",
        "Mobilier urbain": MOBILIER("art. III.2"),
        "Zone refuge": "Locaux sanitaires ou techniques des terrains de plein air : aire de refuge au-dessus de la cote d'implantation, avec un plan d'alerte et d'évacuation (art. III.2)",
        "Établissements recevant du public": `Création ou extension interdite des ${ST_CLASSES} ; changement de destination interdit vers ces classes et vers un ${ERP_JRSU} (art. I.5, III.1 et III.2)`,
        "Espaces verts": `Terrains de plein air, de sport, de loisirs et espaces verts sans hébergement ni exhaussement de sol, bâtiments d'accueil interdits ; ${PLANTATIONS("art. III.2").charAt(0).toLowerCase()}${PLANTATIONS("art. III.2").slice(1)}`,
      },
      obligations: [
        "Aucune construction nouvelle hors des exceptions de la zone rouge ne sera réalisée (art. III.1)",
        "Dans le lit d'un vallon ou d'un canal non délimité au zonage, et jusqu'à 3 m de ses crêtes de berges (6 m de l'axe sans crête marquée), les règles de la zone rouge s'appliqueront ; en cas d'incertitude, le règlement prévaudra sur le plan de zonage (art. I.2)",
        "Un bâtiment reconstruit après un sinistre non naturel aura son premier niveau aménageable à la cote d'implantation et respectera les dispositions constructives (art. III.2)",
        "Un projet de carrière, avec ses bâtiments et installations, sera précédé d'une étude d'impact intégrant la gestion des risques naturels (art. III.2)",
        "Un busage sera dimensionné pour la crue centennale, avec un entonnement dans les règles de l'art (art. III.2)",
        "Les ouvrages techniques de services publics n'auront pas d'occupation humaine permanente et leurs équipements sensibles seront mis hors d'eau (art. III.2)",
        PISCINES("art. III.2"),
        SERRES("art. III.2"),
        ST_CONSTRUCTIF,
        RESEAUX("art. III.2"),
        ...ST_EXISTANTS,
      ],
    },
    T: {
      famille: "B",
      sens: "risque modéré (aléa faible à moyen) de crues torrentielles (zone bleue T) ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": "Activités stockant ou produisant des matières polluantes ou dangereuses, sauf celles nécessaires aux services publics, étanches jusqu'à 1,50 m au-dessus de la cote de référence, emprise limitée à 30 % et dispositions constructives renforcées ; sous-sols ; création de bâtiments de classes 1 et 2 ; extension des campings, caravanings, aires d'accueil des gens du voyage et bâtiments de classes 1 et 2 ; stockage de corps flottants sous la cote de référence sans dispositif empêchant leur transport ; classes 1 et 2 définies à l'art. I.5, les art. III.3 et III.5 renvoyant à un art. II.4 absent du règlement (art. I.5, III.3 et III.5)",
        "Emprise au sol": "Constructions, installations et exhaussements de sol (accès et parkings notamment) faisant obstacle à l'écoulement limités à 30 % de la partie inondable de l'unité foncière ; serres sous la cote d'implantation 60 % (art. III.4 et III.6)",
        "Cote d'implantation": `Premier niveau aménageable et plates-formes (aires de stationnement) au moins à la cote d'implantation : ${ST_COTE} ; sauf serres et aires de sport, de plein air et de loisirs sans hébergement ni exhaussement dotées d'une aire de refuge ; ouvrages techniques de services publics admis en dessous sans occupation permanente, équipements sensibles hors d'eau et façades résistant à 20 kPa ; plages de piscines et bassins admises en dessous avec signalétique (art. II.1 et III.6)`,
        "Parkings souterrains": "Construction de sous-sols interdite ; sous-sols existants aménageables sous la cote s'ils sont étanches et leurs façades renforcées à 20 kPa jusqu'à cette cote (art. III.4 et III.5)",
        "Remblais": REMBLAIS_BLEU("art. III.6"),
        "Voiries de desserte et accès": INFRA_TRANSPORT("art. III.4 et III.6"),
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues ; murets de ceinture des habitations existantes d'une hauteur d'au plus la cote de référence + 20 cm, sur 30 % au plus de la partie inondable de l'unité foncière (art. III.4 et III.6)",
        "Mobilier urbain": MOBILIER_EVENTS("art. III.6"),
        "Zone refuge": "Établissements recevant du public et aires de sport, de plein air et de loisirs : aire de refuge au-dessus de la cote d'implantation, avec un plan d'alerte et d'évacuation (art. III.4 et III.6)",
        "Établissements recevant du public": `Création ou extension interdite des ${ST_CLASSES} ; les autres respecteront la cote d'implantation et les dispositions constructives, avec un plan d'alerte et d'évacuation et une aire de refuge au-dessus de la cote (art. I.5, III.3, III.5 et III.6)`,
        "Espaces verts": `Terrains de plein air, de sport, de loisirs et espaces verts sans hébergement ni exhaussement admis sous la cote, bâtiments d'accueil interdits ; ${PLANTATIONS("art. III.4 et III.6").charAt(0).toLowerCase()}${PLANTATIONS("art. III.4 et III.6").slice(1)}`,
      },
      obligations: [
        `Le premier niveau aménageable et les plates-formes seront calés au moins à la cote d'implantation : ${ST_COTE} (art. II.1 et III.6)`,
        "L'emprise des constructions, installations et exhaussements faisant obstacle à l'écoulement sera limitée à 30 % de la partie inondable de l'unité foncière (art. III.6)",
        "Un établissement recevant du public respectera la cote d'implantation et les dispositions constructives, sera doté d'un plan d'alerte et d'évacuation et disposera d'une aire de refuge au-dessus de la cote d'implantation (art. III.6)",
        "Les remblais seront limités au projet et tenus à 4 m au moins des limites de l'unité foncière ; une demande de comblement sera accompagnée d'un levé topographique en trois dimensions avant et après travaux (art. III.6)",
        ST_CONSTRUCTIF,
        PIECES("art. II.2"),
        SERRES("art. III.6"),
        PISCINES("art. III.6"),
        "Les citernes et cuves seront arrimées et étanchéifiées, leurs débouchés d'évent au-dessus de la cote d'implantation (art. III.6)",
        RESEAUX("art. III.6"),
        ...ST_EXISTANTS,
      ],
    },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Saint-Martin-Vésubie, règlement relatif aux crues torrentielles (enquête publique du 27 octobre au
// 28 novembre 2008) : titre I, art. I.2 (vallons), titre II (cote d'implantation, façades), titre III, chap. 1
// (zone de danger, art. III.1.1 et III.1.2) et chap. 2 (zone de précaution, règlements I, T et T* :
// art. III.2.1.1 à III.2.1.3, III.2.2.1 à III.2.2.3), titre IV (art. IV.1). La date d'approbation ne figure ni sur
// la page de garde du règlement ni sur l'arrêté du corpus (incomplet, sans date). Le règlement I (Vésubie) n'a
// pas de code dans la couche du service ; le code « B » du service n'est pas employé par le règlement.

const SV_COTE_I = "terrain naturel + 1 m en zone inondable par la Vésubie ; dans les petits thalwegs et cuvettes, terrain naturel pris au niveau du terrain environnant";
const SV_COTE_T = "terrain naturel + 0,50 m pour les cours d'eau autres que la Vésubie ; dans les petits thalwegs et cuvettes, terrain naturel pris au niveau du terrain environnant";
const SV_EXISTANTS = [
  "Dans un délai de 2 ans, un établissement recevant du public mettra en œuvre des prescriptions préventives d'information, d'alerte, d'évacuation et de mise en sécurité des personnes (art. IV.1)",
  "Les propriétaires démoliront et évacueront tout bâtiment ou installation abandonné en zone rouge, enlèveront tout objet non arrimé et tout matériau flottant ou sensible à l'eau, arrimeront serres, citernes, cuves et mobilier urbain, doteront toute construction existante d'une zone de refuge au moins à la cote d'implantation, de capacité correspondant à l'occupation des locaux, et assureront l'entretien des cours d'eau (débroussaillage, enlèvement des arbres morts) (art. IV.1)",
];
const SV_SOUS_COTE = (ref) => `Admis sous la cote : infrastructures de services publics hors aires de stationnement, par nécessité technique, économique ou environnementale, à vulnérabilité restreinte et adaptées au phénomène (ouvrage de franchissement, pont) ; élargissement des voies et accès existants (${ref})`;
const SV_SPORT = (ref) => `Terrains à vocation sportive ou de loisirs : aire de refuge au-dessus de la cote d'implantation, avec un plan d'alerte et d'évacuation (${ref})`;
const SV_SPORT_VERTS = (ref) => `Aménagement et extensions de terrains à vocation sportive ou de loisirs sans hébergement ni exhaussement de sol, admis sous la cote (${ref})`;
const SV_FACADES = (ref) => `Sous la cote d'implantation, les façades directement exposées résisteront à 20 kPa, sans redans ni angles rentrants ; les fondations résisteront aux efforts prévisibles et aux affouillements ; les entrées seront sur les façades les moins exposées ou résisteront à 20 kPa, et une issue de secours restera accessible en permanence (${ref})`;
const SV_SERRES = (ref) => `Les serres seront orientées dans le sens de l'écoulement, arrimées et équipées d'extrémités amovibles (${ref})`;
const SV_ERP = (ref) => `Création ou extension interdite des ${ERP_SENSIBLES} (${ref})`;

const SAINT_MARTIN = {
  id: "SV_IN_2002",
  nom: "Plan de prévention des risques naturels prévisibles relatif aux crues torrentielles de Saint-Martin-Vésubie",
  nomCourt: "PPR inondation de Saint-Martin-Vésubie",
  approbation: "date d'approbation à vérifier",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27713/227398/file/Reglement.pdf",
  sujets: SUJETS,
  familles: { R: { libelle: "zone de danger (zone rouge)", dispositions: {} }, B: { libelle: "zones de précaution (zones bleues)", dispositions: {} } },
  zones: {
    R: {
      famille: "R",
      sens: "zone de danger (zone rouge), aléa élevé ou modéré : hauteur d'eau, vitesse, attaque des berges, transport solide, divagation torrentielle, y compris une marge de recul de 3 m depuis le sommet des crêtes de berges des vallons non délimités au zonage ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `Tous ouvrages, constructions, occupations, travaux et installations hors des exceptions, dont les déblais et remblais, les dépôts difficilement déplaçables, le stockage de produits polluants, dangereux, flottants ou vulnérables, et la reconstruction après une crue ; seuls sont admis, sans aggraver les risques ni augmenter notablement les personnes exposées : travaux réduisant les risques, entretien des bâtiments, surélévations sans modifier l'écoulement principal, changements de destination, réparation des bâtiments sinistrés avec réduction de la vulnérabilité, annexes d'habitation, constructions agricoles, forestières ou piscicoles et carrières sans occupation permanente, accès aux bâtiments existants, terrains de sport ou de loisirs, infrastructures de services publics hors aires de stationnement, réseaux (art. III.1.1 et III.1.2)`,
        "Cote d'implantation": `Infrastructures de services publics au-dessus de la cote d'implantation : terrain naturel + 1 m en zone inondable par la Vésubie, + 0,50 m pour les autres cours d'eau ; surélévation du plancher recommandée en cas de changement de destination (art. II.1 et III.1.2)`,
        "Remblais": RAVINES("art. III.1.1 et III.1.2", false),
        "Voiries de desserte et accès": "Infrastructures de services publics, hors aires de stationnement, au-dessus de la cote d'implantation ; en dessous par nécessité technique, économique ou environnementale, à vulnérabilité restreinte et adaptées au phénomène (ouvrage de franchissement, pont) ; aménagements d'accès aux bâtiments existants sans obstacle à l'écoulement (art. III.1.2)",
        "Zone refuge": SV_SPORT("art. III.1.2"),
        "Établissements recevant du public": `Changement de destination interdit vers un ${ERP_JRSU} (art. III.1.2)`,
        "Espaces verts": "Terrains à vocation sportive ou de loisirs sans hébergement ni exhaussement de sol (art. III.1.2)",
      },
      obligations: [
        "Aucune construction nouvelle hors des exceptions de la zone de danger ne sera réalisée, et une construction détruite par une crue ne sera pas reconstruite (art. III.1.1)",
        "Jusqu'à 3 m du sommet des crêtes de berges d'un vallon non délimité au zonage, les règles de la zone rouge s'appliqueront ; en cas d'incertitude, le règlement prévaudra sur le plan de zonage (art. I.2)",
        "Un projet de carrière, avec ses bâtiments et installations, sera précédé d'une étude d'impact intégrant la gestion des risques naturels (art. III.1.2)",
        RESEAUX("art. III.1.2"),
        ...SV_EXISTANTS,
      ],
    },
    // Règlement I (Vésubie) : sans code dans la couche du service, gardé pour le cas où le zonage l'emploie.
    I: {
      famille: "B",
      sens: "zone de précaution (zone bleue), aléa faible de crue des rivières torrentielles (Vésubie, règlement I) ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": "Création ou extension d'activités stockant ou produisant des matières polluantes ou dangereuses, sauf celles nécessaires aux services publics, étanches jusqu'à 1,5 m au-dessus de la cote d'implantation et d'emprise limitée à 30 % ; stockage de corps flottants sous la cote d'implantation sans dispositif empêchant leur transport ; sous-sols ; établissements sensibles, parcs résidentiels de loisirs, campings et caravanings (art. III.2.1.1)",
        "Emprise au sol": "Construction et exhaussements de sol (accès et parkings notamment) faisant obstacle à l'écoulement limités à 30 % de la partie inondable de l'unité foncière (art. III.2.2.1)",
        "Cote d'implantation": `Premier niveau aménageable et plates-formes (aires de stationnement) au moins à la cote d'implantation : ${SV_COTE_I} ; façade exposée au sens de l'écoulement aveugle et renforcée jusqu'à la cote de référence ; admis en dessous : sous-sols existants étanches, infrastructures de services publics, terrains de sport et de loisirs, serres, élargissement des voies, ouvrages techniques de services publics sans occupation permanente avec équipements sensibles hors d'eau (art. II.1 et III.2.2.1)`,
        "Parkings souterrains": "Construction de sous-sols interdite ; sous-sols et locaux existants aménageables sous la cote s'ils sont étanches jusqu'à cette cote (art. III.2.1.1 et III.2.2.1)",
        "Voiries de desserte et accès": SV_SOUS_COTE("art. III.2.2.1"),
        "Clôtures": "Sans mur-bahut (art. III.2.2.1)",
        "Mobilier urbain": MOBILIER_EVENTS("art. III.2.2.1"),
        "Zone refuge": SV_SPORT("art. III.2.2.1"),
        "Établissements recevant du public": SV_ERP("art. III.2.1.1"),
        "Espaces verts": SV_SPORT_VERTS("art. III.2.2.1"),
      },
      obligations: [
        `Le premier niveau aménageable et les plates-formes seront calés au moins à la cote d'implantation : ${SV_COTE_I} (art. II.1 et III.2.2.1)`,
        "La façade exposée au sens de l'écoulement sera aveugle et renforcée jusqu'à la cote de référence (art. III.2.2.1)",
        "L'emprise de la construction et des exhaussements faisant obstacle à l'écoulement sera limitée à 30 % de la partie inondable de l'unité foncière (art. III.2.2.1)",
        PIECES("art. II.2"),
        SV_SERRES("art. III.2.2.1"),
        RESEAUX("art. III.2.2.1"),
        ...SV_EXISTANTS,
      ],
    },
    T: {
      famille: "B",
      sens: "zone de précaution (zone bleue), aléa faible de crue des torrents (règlement T) ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": "Création ou extension d'activités stockant ou produisant des matières polluantes ou dangereuses, sauf celles nécessaires aux services publics, étanches jusqu'à 1,5 m au-dessus de la cote d'implantation, d'emprise limitée à 30 %, façades exposées résistant à 20 kPa sur 1 m au-dessus de la cote et fondations non affouillables ; stockage de corps flottants sous la cote de référence sans dispositif empêchant leur transport ; sous-sols ; établissements sensibles, parcs résidentiels de loisirs, campings et caravanings (art. III.2.1.2)",
        "Emprise au sol": "Construction et exhaussements de sol (accès et parkings notamment) faisant obstacle à l'écoulement limités à 30 % de la partie inondable de l'unité foncière (art. III.2.2.2)",
        "Cote d'implantation": `Premier niveau aménageable et plates-formes (aires de stationnement) au moins à la cote d'implantation : ${SV_COTE_T} ; façade exposée au sens de l'écoulement aveugle et renforcée jusqu'à 1 m au-dessus de la cote de référence ; admis en dessous : sous-sols existants étanches et renforcés, infrastructures de services publics, terrains de sport et de loisirs, serres, élargissement des voies, ouvrages techniques de services publics sans occupation permanente avec équipements sensibles hors d'eau et façades résistant à 20 kPa (art. II.1 et III.2.2.2)`,
        "Parkings souterrains": "Construction de sous-sols interdite ; sous-sols et locaux existants aménageables sous la cote s'ils sont étanches et leurs façades renforcées à 20 kPa jusqu'à cette cote (art. III.2.1.2 et III.2.2.2)",
        "Voiries de desserte et accès": SV_SOUS_COTE("art. III.2.2.2"),
        "Clôtures": "Sans mur-bahut (art. III.2.2.2)",
        "Mobilier urbain": MOBILIER_EVENTS("art. III.2.2.2"),
        "Zone refuge": SV_SPORT("art. III.2.2.2"),
        "Établissements recevant du public": SV_ERP("art. III.2.1.2"),
        "Espaces verts": SV_SPORT_VERTS("art. III.2.2.2"),
      },
      obligations: [
        `Le premier niveau aménageable et les plates-formes seront calés au moins à la cote d'implantation : ${SV_COTE_T} (art. II.1 et III.2.2.2)`,
        "La façade exposée au sens de l'écoulement sera aveugle et renforcée sur une hauteur dépassant d'un mètre la cote de référence (art. III.2.2.2)",
        SV_FACADES("art. III.2.2.2"),
        "L'emprise de la construction et des exhaussements faisant obstacle à l'écoulement sera limitée à 30 % de la partie inondable de l'unité foncière (art. III.2.2.2)",
        PIECES("art. II.2"),
        SV_SERRES("art. III.2.2.2"),
        RESEAUX("art. III.2.2.2"),
        ...SV_EXISTANTS,
      ],
    },
    "T*": {
      famille: "B",
      sens: "zone de précaution (zone bleue), aléa faible de crue des torrents (règlement T*) ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": "Création ou extension d'activités stockant ou produisant des matières polluantes ou dangereuses, sauf celles nécessaires aux services publics, étanches jusqu'à 1 m au-dessus de la cote d'implantation, d'emprise limitée à 30 %, façades exposées résistant à 20 kPa sur 1 m au-dessus de la cote et fondations non affouillables ; stockage de corps flottants sous la cote de référence sans dispositif empêchant leur transport ; sous-sols (art. III.2.1.3)",
        "Cote d'implantation": `Premier niveau aménageable et plates-formes (aires de stationnement) au moins à la cote d'implantation : ${SV_COTE_T} ; admis en dessous : sous-sols existants étanches et renforcés, infrastructures de services publics, terrains de sport et de loisirs, serres, élargissement des voies, ouvrages techniques de services publics sans occupation permanente avec équipements sensibles hors d'eau et façades résistant à 20 kPa (art. II.1 et III.2.2.3)`,
        "Parkings souterrains": "Construction de sous-sols interdite ; sous-sols et locaux existants aménageables sous la cote s'ils sont étanches et leurs façades renforcées à 20 kPa jusqu'à cette cote (art. III.2.1.3 et III.2.2.3)",
        "Voiries de desserte et accès": SV_SOUS_COTE("art. III.2.2.3"),
        "Clôtures": "Sans mur-bahut (art. III.2.2.3)",
        "Mobilier urbain": MOBILIER_EVENTS("art. III.2.2.3"),
        "Zone refuge": SV_SPORT("art. III.2.2.3"),
        "Espaces verts": SV_SPORT_VERTS("art. III.2.2.3"),
      },
      obligations: [
        `Le premier niveau aménageable et les plates-formes seront calés au moins à la cote d'implantation : ${SV_COTE_T} (art. II.1 et III.2.2.3)`,
        SV_FACADES("art. III.2.2.3"),
        PIECES("art. II.2"),
        SV_SERRES("art. III.2.2.3"),
        RESEAUX("art. III.2.2.3"),
        ...SV_EXISTANTS,
      ],
    },
    B: {
      ...ABSENTE,
      sens: "code du service PPR absent du règlement : le règlement divise la zone de précaution (zone bleue) en règlement I (crues de la Vésubie), T et T* (crues des torrents) ; le plan de zonage dira lequel s'applique (art. II.1, III.2.1 et III.2.2)",
    },
    NR: NON_EXPOSEE,
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Valdeblore, règlement relatif aux crues torrentielles (décembre 2007), approuvé le 12 mars 2008 selon sa page
// de garde ; arrêté d'approbation absent du corpus.
// Titre I, art. I.2 (vallons), titre II (cote d'implantation, façades, pluie de référence), titre III, chap. 1
// (zone rouge, art. III.1.1 et III.1.2), chap. 2 (zone bleue T, art. III.2.1 et III.2.2) et chap. 3 (zone
// hachurée bleue PA, art. III.3.1 et III.3.2), titre IV (art. IV.1).

const VA_COTE = "terrain naturel + 0,50 m pour tous les cours d'eau de Valdeblore ; dans les petits thalwegs et cuvettes, terrain naturel pris au niveau du terrain environnant";
const VA_EXISTANTS = [
  "Dans un délai de 2 ans, un établissement recevant du public en zone rouge ou bleue mettra en œuvre des prescriptions préventives d'information, d'alerte, d'évacuation et de mise en sécurité des personnes (art. IV.1)",
  "Les propriétaires démoliront et évacueront tout bâtiment ou installation abandonné en zone rouge, enlèveront tout objet non arrimé et tout matériau flottant ou sensible à l'eau, arrimeront serres, citernes, cuves et mobilier urbain, et doteront toute construction existante d'une zone de refuge au moins à la cote d'implantation, de capacité correspondant à l'occupation des locaux (art. IV.1)",
  "Les propriétaires riverains assureront l'entretien annuel et après chaque crue des cours d'eau (débroussaillage, enlèvement des arbres morts), l'entretien des forêts riveraines, la transparence hydraulique des clôtures existantes et le rétablissement des réseaux de drainage après chaque crue (art. IV.1)",
];

const VALDEBLORE = {
  id: "VA_IN_2003",
  nom: "Plan de prévention des risques naturels prévisibles de crues torrentielles de Valdeblore",
  nomCourt: "PPR inondation de Valdeblore",
  approbation: "approuvé le 12 mars 2008",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/28197/230430/file/Reglement.pdf",
  sujets: SUJETS,
  familles: {
    R: { libelle: "zone rouge", dispositions: {} },
    B: { libelle: "zone bleue", dispositions: {} },
    PA: { libelle: "zone hachurée bleue (PA)", dispositions: {} },
  },
  zones: {
    R: {
      famille: "R",
      sens: "zone de danger (zone rouge), aléa élevé ou modéré : hauteur d'eau, vitesse, attaque des berges, transport solide, divagation torrentielle, y compris les lits des vallons et canaux cartographiés en trait discontinu, augmentés de 3 m depuis les crêtes de berges (6 m de l'axe sans crête marquée) ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `Tous ouvrages, constructions, occupations, travaux et installations hors des exceptions, dont les déblais et remblais, les dépôts difficilement déplaçables, le stockage de produits polluants, dangereux, flottants ou vulnérables, la reconstruction après une crue et les sous-sols ; seuls sont admis, sans aggraver les risques ni augmenter notablement les personnes exposées : travaux réduisant les risques, entretien des bâtiments, surélévations sans modifier l'écoulement principal, changements de destination, réparation des façades sinistrées par une crue (10 % au plus) avec réduction de la vulnérabilité, réparation après un sinistre non naturel, annexes d'habitation, constructions agricoles, forestières ou piscicoles et carrières sans occupation permanente, accès aux bâtiments existants, clôtures, terrains de sport ou de loisirs, infrastructures de services publics, réseaux, citernes, mobilier urbain, plantations (art. III.1.1 et III.1.2)`,
        "Cote d'implantation": `Infrastructures de services publics au-dessus de la cote d'implantation : ${VA_COTE} (art. II.1 et III.1.2)`,
        "Parkings souterrains": "Construction de sous-sols interdite (art. III.1.1)",
        "Remblais": "Déblais et remblais de tout volume interdits (art. III.1.1)",
        "Voiries de desserte et accès": "Infrastructures de services publics au-dessus de la cote d'implantation, à vulnérabilité restreinte ; en dessous par nécessité technique, économique ou environnementale si elles sont adaptées au phénomène (ouvrage de franchissement, pont) ; aménagements d'accès aux bâtiments existants sans obstacle à l'écoulement (art. III.1.2)",
        "Clôtures": CLOTURES("art. III.1.2"),
        "Mobilier urbain": MOBILIER("art. III.1.2"),
        "Zone refuge": "Locaux sanitaires ou techniques des terrains de sport ou de loisirs : aire de refuge au-dessus de la cote d'implantation, avec un plan d'alerte et d'évacuation (art. III.1.2)",
        "Établissements recevant du public": `Changement de destination interdit vers un ${ERP_JRSU} (art. III.1.2)`,
        "Espaces verts": `Terrains à vocation sportive ou de loisirs sans hébergement ni exhaussement de sol, avec leurs seuls locaux sanitaires ou techniques ; ${PLANTATIONS("art. III.1.2").charAt(0).toLowerCase()}${PLANTATIONS("art. III.1.2").slice(1)}`,
      },
      obligations: [
        "Aucune construction nouvelle hors des exceptions de la zone rouge ne sera réalisée, et une construction détruite par une crue ne sera pas reconstruite (art. III.1.1)",
        "Dans le lit d'un vallon ou d'un canal cartographié en trait discontinu, et jusqu'à 3 m de ses crêtes de berges (6 m de l'axe sans crête marquée), les règles de la zone rouge s'appliqueront ; en cas d'incertitude, le règlement prévaudra sur le plan de zonage (art. I.2)",
        "Un projet de carrière, avec ses bâtiments et installations, sera précédé d'une étude d'impact intégrant la gestion des risques naturels (art. III.1.2)",
        PISCINES("art. III.1.2"),
        RESEAUX("art. III.1.2"),
        ...VA_EXISTANTS,
      ],
    },
    T: {
      famille: "B",
      sens: "zone bleue, aléa faible ou modéré de crue des torrents ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": `Création ou extension d'activités stockant ou produisant des matières polluantes ou dangereuses, sauf celles nécessaires aux services publics, étanches jusqu'à 1,5 m au-dessus de la cote d'implantation, d'emprise limitée à 30 %, façades exposées résistant à 20 kPa sur 1 m au-dessus de la cote et fondations non affouillables ; stockage de corps flottants sous la cote de référence sans dispositif empêchant leur transport ; sous-sols ; établissements sensibles, parcs résidentiels de loisirs, campings et caravanings (art. III.2.1)`,
        "Emprise au sol": "Construction et exhaussements de sol (accès et parkings notamment) faisant obstacle à l'écoulement limités à 30 % de la partie inondable de l'unité foncière (art. III.2.2)",
        "Cote d'implantation": `Premier niveau aménageable et plates-formes (aires de stationnement) au moins à la cote d'implantation : ${VA_COTE} ; façade exposée au sens de l'écoulement aveugle jusqu'à 1 m au-dessus de la cote de référence et renforcée sur sa totalité ; admis en dessous : sous-sols existants étanches et renforcés, infrastructures de services publics et leurs aires de stationnement, terrains de sport et de loisirs, serres, élargissement des voies, ouvrages techniques de services publics sans occupation permanente avec équipements sensibles hors d'eau et façades résistant à 20 kPa (art. II.1 et III.2.2)`,
        "Parkings souterrains": "Construction de sous-sols interdite ; sous-sols et locaux existants aménageables sous la cote s'ils sont étanches et leurs façades renforcées à 20 kPa jusqu'à cette cote (art. III.2.1 et III.2.2)",
        "Voiries de desserte et accès": "Admis sous la cote : infrastructures de services publics, leurs aires de stationnement et équipements d'exploitation, par nécessité technique, économique ou environnementale, à vulnérabilité restreinte ; élargissement des voies et accès existants (art. III.2.2)",
        "Clôtures": "Sans mur-bahut (art. III.2.2)",
        "Mobilier urbain": MOBILIER_EVENTS("art. III.2.2"),
        "Zone refuge": SV_SPORT("art. III.2.2"),
        "Établissements recevant du public": SV_ERP("art. III.2.1"),
        "Espaces verts": SV_SPORT_VERTS("art. III.2.2"),
      },
      obligations: [
        `Le premier niveau aménageable et les plates-formes seront calés au moins à la cote d'implantation : ${VA_COTE} (art. II.1 et III.2.2)`,
        "L'emprise de la construction et des exhaussements faisant obstacle à l'écoulement sera limitée à 30 % de la partie inondable de l'unité foncière (art. III.2.2)",
        "La façade exposée au sens de l'écoulement sera aveugle jusqu'à 1 m au-dessus de la cote de référence et renforcée sur sa totalité (art. III.2.2)",
        "Jusqu'à 0,5 m au-dessus de la cote de référence, les façades directement exposées résisteront à 20 kPa, sans redans ni angles rentrants ; les fondations résisteront aux efforts prévisibles et aux affouillements ; les entrées seront sur les façades les moins exposées ou résisteront à 20 kPa, et une issue de secours restera accessible en permanence (art. III.2.2)",
        PIECES("art. II.2"),
        SV_SERRES("art. III.2.2"),
        RESEAUX("art. III.2.2"),
        ...VA_EXISTANTS,
      ],
    },
    PA: {
      famille: "PA",
      sens: "zone de précaution de production ou d'aggravation de l'aléa inondation (zone hachurée bleue) ; constructible sous prescriptions de maîtrise du ruissellement",
      dispositions: {
        "Nouveaux projets interdits": "Stockage de produits polluants et flottants à l'extérieur des bâtiments (art. III.3.1)",
        "Voiries de desserte et accès": "Voiries nouvelles, privées ou publiques, accompagnées de moyens de réduction de l'impact de l'imperméabilisation et compatibles avec le phénomène de mouvement de terrain (art. III.3.2)",
      },
      obligations: [
        "Toute construction, tout équipement et tout ouvrage nouveau, parkings et voiries compris, sera doté de moyens de collecte, d'infiltration ou de rétention des eaux pluviales limitant le ruissellement (art. III.3.2)",
        "Les ouvrages de rétention seront dimensionnés pour contenir les volumes de la pluie journalière décennale de référence, P10 = 140 mm, sur le bassin versant considéré (art. II.3 et III.3.2)",
      ],
    },
  },
};

/** Fiches des PPR inondation, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [SAINT_ETIENNE, SAINT_SAUVEUR, SAINT_MARTIN, VALDEBLORE];
