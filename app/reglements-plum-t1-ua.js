// Règlement écrit du PLUm, tome 1, zone UA (vieilles villes et vieux villages) : fiches des sous-zones UAa,
// UAb, UAd, UAe et UAf, rédigées comme celles de app/reglements-plum.js (modèle : app/reglements.js). La
// sous-zone UAc a sa fiche dans app/reglements-plum.js.
//
// L'article 2.2 de ces sous-zones distingue des prescriptions par groupe de communes (communes du Littoral,
// du Moyen-Pays, du Haut-Pays) ; la liste des communes de chaque groupe est à l'article 40 des dispositions
// générales (corpus/plum/DG.txt). Ces prescriptions restent dans la règle de la sous-zone, sous le nom du
// groupe. UAd (Saint-Jean-Cap-Ferrat, Saint-Laurent-du-Var : bande littorale) reprend le seul texte du
// Littoral, UAf (Gilette, Vence : Moyen-Pays) le seul texte du Moyen-Pays, sans intitulé de groupe.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, MIXITE_REGLES, MIXITE, COURS_D_EAU,
  O_OAP, O_COMPOSTAGE, O_PLUVIAL,
} from "./reglements-plum-communs.js";

// Textes communs aux sous-zones de la zone UA de ce fichier.
const INTERDITS_UA = "exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas";
const ADMIS_UA = "artisanat compatible avec la vocation de la zone ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts de matériaux induits par des mouvements de sol liés à une opération autorisée dans la zone, ou liés au service de traitement des déchets ; extension des constructions et installations agricoles existantes";
const PISCINES_VOIES = "piscines à 3 m au moins de la limite des emprises publiques des voies, comptés depuis le bassin";
const PISCINES_LIMITES = "piscines à 3 m au moins des limites séparatives, comptés depuis le bassin";
const ASPECT_LITTORAL = "communes du Littoral : toitures à une ou plusieurs pentes de 25 à 35 %, toitures-terrasses, tropéziennes et fenêtres de toit (sauf accès à la toiture) interdites, tuiles canal ou de Marseille selon le bâti, tuiles romanes interdites ; façades d'un seul aplomb en enduit à la chaux badigeonné, aucun réseau ni dispositif technique visible en façade hors descentes d'eaux pluviales, vides inférieurs aux pleins ; menuiseries et volets en bois, blanc interdit ; garde-corps en bois, à l'espagnole ou en balustres interdits ; devantures sous le plancher du premier étage, à 20 cm au moins des embrasures, enseignes de 0,50 m de hauteur au plus, caissons lumineux et enseignes clignotantes interdits ; saillies interdites sauf toitures et balcons sur voie admis exceptionnellement, de 90 cm au plus à partir du premier étage, vérandas sur balcons et fermetures de loggias et terrasses interdites ; superstructures au-delà du plan de toiture interdites hors souches de cheminées, capteurs solaires interdits, climatiseurs et paraboles invisibles de l'espace public, climatiseurs interdits en saillie";
const ASPECT_MOYEN_PAYS = "communes du Moyen-Pays : toitures à une ou plusieurs pentes de 25 à 35 %, toitures-terrasses, tropéziennes, fenêtres de toit et chiens assis (sauf tabatières d'accès) interdits, ardoises admises pour le bâti correspondant, bardeaux bitumineux, tuiles romanes et ciment interdits ; façades d'un seul aplomb en enduit à la chaux badigeonné, façades non enduites d'origine conservables, aucun réseau ni dispositif technique visible en façade, vides inférieurs aux pleins ; menuiseries et volets en bois, blanc interdit ; garde-corps en bois admis à barreaudage droit simple, à l'espagnole ou en balustres interdits ; devantures sous le plancher du premier étage, à 20 cm au moins des embrasures ; enseignes de 0,40 m de hauteur au plus à lettres découpées, enseignes drapeau de 0,6 x 0,6 m et 6 cm d'épaisseur au plus, caissons lumineux et enseignes clignotantes interdits ; saillies interdites sauf toitures et balcons sur voie admis exceptionnellement, de 90 cm au plus à partir du premier étage, vérandas et fermetures de loggias et terrasses interdites ; superstructures au-delà du plan de toiture interdites hors souches de cheminées, capteurs solaires interdits, climatiseurs et paraboles invisibles de l'espace public, climatiseurs interdits en saillie";
const ASPECT_HAUT_PAYS = "communes du Haut-Pays : volumes simples sans saillie, respectant les typologies avoisinantes ; pans et pentes de toiture selon le caractère traditionnel du secteur, toitures en lauzes ou en bardeaux conservées ou restituées, toitures-terrasses et tropéziennes interdites, fenêtres de toit et lucarnes interdites sauf une tabatière par immeuble (lucarnes admises là où elles sont traditionnelles) ; façades en enduit à la chaux badigeonné ou à pierre-vue selon le bâti environnant, bardage bois admis seulement s'il est conforme au caractère dominant du secteur ; balcons sur voie en nombre limité, de 90 cm au plus à partir du premier étage, vérandas et fermetures de loggias et terrasses interdites ; menuiseries en bois huilé foncé ou peint, blanc interdit, fenêtres à deux battants à petits bois ; devantures de facture traditionnelle, vitrine en feuillure ou en retrait de 15 à 20 cm, climatisation intégrée au volume du bâtiment ; enseignes de 0,40 m de hauteur au plus ; superstructures comme dans les communes du Littoral et du Moyen-Pays";
const CLOTURES_UA = "en zone 4 de la trame verte et bleue, mur-bahut de clôture de 0,50 m au plus avec ouvertures pour la petite faune ; voir le cahier de prescriptions architecturales et le nuancier métropolitain";
const ASPECT_TROIS_GROUPES = `${ASPECT_LITTORAL} ; ${ASPECT_MOYEN_PAYS} ; ${ASPECT_HAUT_PAYS} ; ${CLOTURES_UA} (art. 2.2)`;
const STATIONNEMENT_NON_REGLEMENTE = "Non réglementé (art. 2.5)";
const O_ALIGNEMENT_HAUTEUR = "Les constructions s'aligneront sur la hauteur du bâtiment limitrophe le plus élevé, sauf spécificité locale (art. 2.1.2)";
const O_COUVERTURE_UA = "Les toitures auront une ou plusieurs pentes de 25 à 35 %, sans toiture-terrasse ni tropézienne, sauf spécificité locale (art. 2.2)";
const O_COUVERTURE_UA_GROUPES = "Les toitures n'auront ni terrasse ni tropézienne, sauf spécificité locale, et auront une ou plusieurs pentes de 25 à 35 % dans les communes du Littoral et du Moyen-Pays, des pans et pentes de caractère traditionnel dans celles du Haut-Pays (art. 2.2)";

// Sous-zone UAa, vieilles villes et vieux villages (tome 1, pages PDF 20 à 33).
const UAA = {
  sens: "vieilles villes et vieux villages (sous-zone UAa)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, industries, dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, carrières, installations classées que l'article 1.2 n'admet pas ; le long des vallons repérés au plan de zonage, toute construction ou installation dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe, même si le vallon est couvert ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `${ADMIS_UA.charAt(0).toUpperCase()}${ADMIS_UA.slice(1).replace("vocation de la zone", "vocation de la zone et répondant aux besoins des usagers et habitants, sous réserve de l'article R. 111-2 du code de l'urbanisme")} ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Alignement sur la hauteur du bâtiment limitrophe le plus élevé ; communes du Haut-Pays : hauteur des équipements d'intérêt collectif et services publics non réglementée, alignement possible sur le bâtiment limitrophe le plus élevé sans dépasser sa hauteur (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement des voies ou de la limite d'emprise publique des voies, ou dans le prolongement de l'alignement des bâtiments voisins ; ordonnancement différent admis pour une composition urbaine et architecturale mieux organisée avec les terrains limitrophes ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `En limite séparative ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_TROIS_GROUPES,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": STATIONNEMENT_NON_REGLEMENTE,
  },
  obligations: [
    O_OAP,
    O_ALIGNEMENT_HAUTEUR,
    "Les constructions s'implanteront à l'alignement des voies ou dans le prolongement de l'alignement des bâtiments voisins (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite séparative, sauf spécificité locale (art. 2.1.3.2)",
    O_COUVERTURE_UA_GROUPES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06006": {
      nom: "Aspremont",
      dispositions: {
        "Aspect extérieur": "l'article 2.2 ne s'applique pas aux équipements d'intérêt collectif et services publics (art. 2.2)",
      },
      obligations: [],
    },
    "06025": {
      nom: "Le Broc",
      dispositions: {
        "Hauteur": "en cas de démolition et reconstruction, la construction reste dans la même enveloppe (art. 2.1.2)",
        "Aspect extérieur": "loggias interdites (art. 2.2.2, Moyen-Pays)",
        "Stationnement": "autre hébergement touristique : 1 place par chambre ; logements : 2 places par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)",
      },
      obligations: [
        "En cas de démolition et reconstruction, la construction restera dans la même enveloppe (art. 2.1.2)",
        "Chaque logement disposera de 2 places de stationnement (art. 2.5)",
      ],
    },
    "06033": {
      nom: "Carros",
      dispositions: {
        "Emprise au sol": "par exception à l'article R. 151-21 du code de l'urbanisme, les règles de cet article s'appliquent aux lots issus de divisions (art. 2.1.1)",
        "Implantation par rapport aux voies": "par exception à l'article R. 151-21 du code de l'urbanisme, les règles de cet article s'appliquent aux lots issus de divisions (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "par exception à l'article R. 151-21 du code de l'urbanisme, les règles de cet article s'appliquent aux lots issus de divisions (art. 2.1.3.2)",
        "Aspect extérieur": "toitures-terrasses admises pour les extensions de bâtiments existants destinés aux équipements publics ou au commerce, si elles sont plantées ou dallées de pierres (art. 2.2.1, Moyen-Pays)",
        "Espaces verts et abords": "plantations maintenues ou remplacées ; un arbre en pleine terre pour 4 places de stationnement à l'air libre ; par exception à l'article R. 151-21 du code de l'urbanisme, les règles de cet article s'appliquent aux lots issus de divisions (art. 2.4)",
      },
      obligations: [
        "Les plantations existantes seront maintenues ou remplacées (art. 2.4)",
        "Les aires de stationnement à l'air libre compteront un arbre en pleine terre pour 4 places (art. 2.4)",
      ],
    },
    "06059": {
      nom: "Èze",
      dispositions: {
        "Destinations interdites": "changement de destination des logements en commerces ou en toute autre activité liée au commerce (art. 1.1.3)",
        "Aspect extérieur": "balcons tolérés, sauf sur les façades à l'alignement de la moyenne corniche (avenue de Verdun), de 1,2 m de saillie au plus et sur 2/3 de la longueur de la façade au plus ; balcons filants interdits (art. 2.2.7, Littoral)",
      },
      obligations: [
        "Les logements ne changeront pas de destination au profit du commerce ou d'une activité liée au commerce (art. 1.1.3)",
        "Les balcons ne dépasseront pas 1,2 m de saillie ni les 2/3 de la longueur de la façade, et aucun ne donnera sur l'avenue de Verdun (art. 2.2.7)",
      ],
    },
    "06060": {
      nom: "Falicon",
      dispositions: {
        "Destinations interdites": "constructions à usage d'hôtel (art. 1.1.3)",
        "Hauteur": "constructions nouvelles : 7 m à l'égout au plus (art. 2.1.2)",
        "Aspect extérieur": "loggias interdites (art. 2.2.2) ; volets pleins interdits (art. 2.2.3) ; balcons filants interdits (art. 2.2.8) ; clôtures intégrées au site sans atteinte aux constructions existantes, grillage souple ajouré et clôtures occultantes interdits (art. 2.2.11, Moyen-Pays)",
      },
      obligations: [
        "La hauteur des constructions nouvelles ne dépassera pas 7 m à l'égout (art. 2.1.2)",
        "Les clôtures ne seront ni en grillage souple ajouré ni occultantes (art. 2.2.11)",
      ],
    },
    "06074": {
      nom: "Lantosque",
      dispositions: {
        "Implantation par rapport aux limites séparatives": "les constructions peuvent s'implanter sur les limites séparatives (art. 2.1.3.2)",
      },
      obligations: [],
    },
    "06114": {
      nom: "Saint-André-de-la-Roche",
      dispositions: {
        "Destinations interdites": "constructions à usage d'hôtel (art. 1.1.3)",
        "Destinations admises sous conditions": "sans atteinte au site, au paysage ni aux monuments, équipements collectifs nécessaires à la restauration et à la mise en valeur des monuments historiques ; équipements collectifs sans hébergement liés à la vocation historique, patrimoniale et culturelle de la zone et à sa fréquentation touristique ; bureaux et services, commerces et artisanat (artisanat d'art) liés à cette vocation ; logements de fonction de 150 m² de surface de plancher au plus nécessaires à la direction, à la surveillance et au gardiennage de la zone (art. 1.2.4)",
        "Hauteur": "constructions nouvelles : 5 m à l'égout au plus ; monuments et éléments du patrimoine architectural : hauteur sensiblement égale à celle des bâtiments préexistants, à 1 m près (art. 2.1.2)",
        "Implantation par rapport aux voies": "4 m au moins de l'emprise publique des voies (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "les constructions peuvent s'implanter sur les limites séparatives (art. 2.1.3.2)",
        "Stationnement": "logements : 1 place par logement et 1 place par tranche entamée de 60 m² de surface de plancher (art. 2.5)",
      },
      obligations: [
        "La hauteur des constructions nouvelles ne dépassera pas 5 m à l'égout (art. 2.1.2)",
        "Les constructions se tiendront à 4 m au moins de l'emprise publique des voies (art. 2.1.3.1)",
        "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)",
      ],
    },
    "06127": {
      nom: "Saint-Martin-Vésubie",
      dispositions: {
        "Mixité sociale et fonctionnelle": "changement de destination des rez-de-chaussée de commerce et d'activité de service interdit, sauf en locaux et bureaux des administrations publiques accueillant du public (art. 1.3.7)",
      },
      obligations: [
        "Les rez-de-chaussée de commerce et d'activité de service ne changeront de destination qu'au profit de locaux d'administrations publiques accueillant du public (art. 1.3.7)",
      ],
    },
    "06157": {
      nom: "Vence",
      dispositions: {
        "Emprise au sol": "en cas de démolition et reconstruction, la construction reste dans la même enveloppe, surélévations interdites sauf ordonnancement architectural particulier (art. 2.1.1)",
        "Hauteur": "en cas de démolition et reconstruction, la construction reste dans la même enveloppe, surélévations interdites sauf ordonnancement architectural particulier (art. 2.1.2)",
        "Aspect extérieur": "toitures-terrasses admises pour les extensions, réhabilitations ou reconstructions après démolition des bâtiments existants d'équipements publics et de commerces, traitées en pierres, en terre cuite ou plantées (art. 2.2.1, Moyen-Pays)",
      },
      obligations: [
        "En cas de démolition et reconstruction, la construction restera dans la même enveloppe, sans surélévation hors ordonnancement architectural particulier (art. 2.1.2)",
      ],
    },
  },
};

// Sous-zone UAb, vieilles villes et vieux villages (tome 1, pages PDF 34 à 50).
const UAB = {
  sens: "vieilles villes et vieux villages (sous-zone UAb)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UA.charAt(0).toUpperCase()}${INTERDITS_UA.slice(1)} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail en rez-de-chaussée de 100 m² de surface de plancher au plus ; ${ADMIS_UA} ; dépôts induits par des mouvements de sol totalement interdits à La Trinité ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; le long du linéaire figuré au plan de zonage, les rez-de-chaussée occupés à l'approbation du PLUm par des commerces, locaux artisanaux, activités de service avec accueil d'une clientèle ou équipements d'intérêt collectif et services publics ne peuvent changer de destination hors de ces destinations (art. 1.3.1, 1.3.3 et 1.3.7)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "Alignement sur la hauteur du bâtiment limitrophe le plus élevé ; annexes de 3 m au plus ; communes du Haut-Pays, hors Isola : hauteur des équipements d'intérêt collectif et services publics non réglementée, alignement possible sur le bâtiment limitrophe le plus élevé sans dépasser sa hauteur (art. 2.1.2)",
    "Implantation par rapport aux voies": `Avec le même retrait que les bâtiments voisins ; alignements différents admis pour un adossement ou une extension de la construction existante ; communes du Haut-Pays, hors Isola : ordonnancement différent admis pour une composition urbaine et architecturale mieux organisée avec les terrains limitrophes ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Sur une ou deux limites séparatives ; en retrait, à 3 m au moins des limites ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": ASPECT_TROIS_GROUPES,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": STATIONNEMENT_NON_REGLEMENTE,
  },
  obligations: [
    O_OAP,
    O_ALIGNEMENT_HAUTEUR,
    "La hauteur des annexes ne dépassera pas 3 m (art. 2.1.2)",
    "Les constructions s'implanteront avec le même retrait que les bâtiments voisins (art. 2.1.3.1)",
    "Les constructions s'implanteront sur une ou deux limites séparatives, ou en retrait de 3 m au moins (art. 2.1.3.2)",
    "Les commerces de détail ne dépasseront pas 100 m² de surface de plancher et seront en rez-de-chaussée (art. 1.2.4)",
    O_COUVERTURE_UA_GROUPES,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06011": {
      nom: "Beaulieu-sur-Mer",
      dispositions: {
        "Hauteur": "9 m au plus (art. 2.1.2)",
        "Implantation par rapport aux voies": "implantation des garages non réglementée le long des voies publiques et des routes métropolitaines (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "les garages peuvent s'implanter sur les limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "pergolas et piscines en toiture interdites (art. 2.2.1) ; constructions de style contemporain : ouvertures pouvant être plus larges que hautes si l'architecture s'y prête (art. 2.2.2, Littoral)",
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 9 m (art. 2.1.2)",
        "Les toitures ne porteront ni pergola ni piscine (art. 2.2.1)",
      ],
    },
    "06020": {
      nom: "La Bollène-Vésubie",
      dispositions: {
        "Destinations admises sous conditions": "dans la zone non aedificandi du plan de zonage, toute construction est interdite sauf compatibilité démontrée avec l'aléa mouvement de terrain, sans aggraver ni créer de risques (art. 1.2.4)",
      },
      obligations: [
        "Dans la zone non aedificandi du plan de zonage, toute construction démontrera sa compatibilité avec l'aléa mouvement de terrain (art. 1.2.4)",
      ],
    },
    "06021": {
      nom: "Bonson",
      dispositions: {
        "Aspect extérieur": "dispositifs d'énergies renouvelables admis en toiture selon le cahier de prescriptions architecturales (art. 2.2.10, Moyen-Pays)",
      },
      obligations: [],
    },
    "06034": {
      nom: "Castagniers",
      dispositions: {
        "Stationnement": "parcelles pouvant accueillir des constructions nouvelles avec stationnement : 1 place pour 60 m² de surface de plancher ; aucune place supplémentaire pour un changement de destination, une transformation ou une rénovation de bâtiment existant (art. 2.5)",
      },
      obligations: [
        "Les constructions nouvelles avec stationnement compteront 1 place pour 60 m² de surface de plancher (art. 2.5)",
      ],
    },
    "06046": {
      nom: "Colomars",
      dispositions: {
        "Destinations admises sous conditions": "installations classées sans nuisance pour le voisinage et intégrées à l'environnement urbain (art. 1.2.4)",
        "Hauteur": "tolérance de 1 m en plus ou en moins, hors exceptions (art. 2.1.2)",
        "Aspect extérieur": "toitures en ardoise interdites (art. 2.2.1, Littoral) ; volets de tout matériau admis, volets pleins non imposés (art. 2.2.3, Moyen-Pays)",
        "Stationnement": "habitation : 1 place par tranche entamée de 50 m² de surface de plancher, 1 place par logement au moins, et 2 places par logement au moins dans le périmètre SR1 du plan de zonage ; hôtel : 1 place par chambre ; bureau, commerce et activité de service, artisanat et commerce de détail : 1 place pour 50 m² ; équipements d'intérêt collectif : selon leur nature, leur fréquentation et les parkings proches (art. 2.5)",
      },
      obligations: [
        "Les logements compteront 1 place de stationnement par tranche entamée de 50 m² de surface de plancher, et 1 place par logement au moins (art. 2.5)",
        "Dans le périmètre SR1 du plan de zonage, chaque logement disposera de 2 places de stationnement au moins (art. 2.5)",
      ],
    },
    "06055": {
      nom: "Duranus",
      dispositions: {
        "Implantation par rapport aux voies": "annexes admises à l'alignement de la limite d'emprise publique des voies (art. 2.1.3.1)",
      },
      obligations: [],
    },
    "06064": {
      nom: "Gattières",
      dispositions: {
        "Hauteur": "tolérance de 0,5 m en plus ou en moins (art. 2.1.2)",
        "Stationnement": "opérations de plusieurs lots ou logements : places visiteurs égales à 7 % du nombre total de places réalisées (art. 2.5)",
      },
      obligations: [
        "Une opération de plusieurs lots à bâtir ou logements comptera des places visiteurs égales à 7 % des places réalisées (art. 2.5)",
      ],
    },
    "06065": {
      nom: "La Gaude",
      dispositions: {
        "Destinations admises sous conditions": "changement de destination des commerces de détail et activités de service avec accueil d'une clientèle admis seulement au profit d'équipements d'intérêt collectif et services publics (art. 1.2.4)",
        "Emprise au sol": "40 m² au plus par annexe (art. 2.1.1)",
        "Hauteur": "alignement sur la hauteur du bâtiment limitrophe le moins élevé (art. 2.1.2)",
        "Aspect extérieur": "façades en pierres apparentes admises (art. 2.2.2) ; volets à lames rases ou américaines admis à tous les niveaux (art. 2.2.3) ; balcons admis à partir du deuxième étage, restauration des balcons existants admise (art. 2.2.8, Moyen-Pays)",
      },
      obligations: [
        "Les constructions s'aligneront sur la hauteur du bâtiment limitrophe le moins élevé (art. 2.1.2)",
        "L'emprise au sol de chaque annexe ne dépassera pas 40 m² (art. 2.1.1)",
      ],
    },
    "06066": {
      nom: "Gilette",
      dispositions: {
        "Hauteur": "équipements d'intérêt collectif et services publics : 9 m au plus (art. 2.1.2)",
      },
      obligations: [
        "La hauteur des équipements d'intérêt collectif et services publics ne dépassera pas 9 m (art. 2.1.2)",
      ],
    },
    "06073": {
      nom: "Isola",
      dispositions: {
        "Destinations interdites": "le long de la rue de la Liberté, de la place Gaïssa et de la place Borelli, changement de destination des rez-de-chaussée de commerce de détail et d'activité de service avec accueil d'une clientèle, sauf au profit d'offices de tourisme (art. 1.1.3)",
        "Hauteur": "3 m au plus au-dessus du niveau du chemin de Saint-Antoine ; hauteur non réglementée hors constructions d'habitation (art. 2.1.2)",
        "Implantation par rapport aux voies": "5 m au moins de la voie publique au sud-ouest du secteur (route desservant le parking) ; alignement admis sur la limite d'emprise du chemin de Saint-Antoine (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "hors constructions d'habitation, implantation admise jusqu'en limite séparative (art. 2.1.3.2)",
        "Aspect extérieur": "mise aux normes des hôtels existants hors façades sur voies : volume et aspect non réglementés (art. 2.2.1) ; toitures-terrasses admises hors habitation, traitées en cinquième façade, sans réseau ni étanchéité apparents, sol en dallage ou végétalisé, structure sans saillie (art. 2.2.2) ; bardage bois admis pour les hôtels existants (art. 2.2.3) ; saillies non réglementées pour la mise aux normes des hôtels existants (art. 2.2.4) ; superstructures non réglementées pour la mise aux normes des constructions autres que d'habitation (art. 2.2.10, Haut-Pays)",
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 3 m au-dessus du niveau du chemin de Saint-Antoine (art. 2.1.2)",
        "Les constructions se tiendront à 5 m au moins de la voie publique au sud-ouest du secteur (art. 2.1.3.1)",
      ],
    },
    "06075": {
      nom: "Levens",
      dispositions: {
        "Destinations interdites": "dépôts de véhicules, garages collectifs de caravanes et camping-cars, terrains de sports motorisés, parcs résidentiels de loisirs, villages de vacances, dépôts et déversements de matériaux de toute nature (art. 1.1.3)",
        "Destinations admises sous conditions": "installations classées sans nuisance pour le voisinage et intégrées à l'environnement urbain (art. 1.2.4)",
        "Hauteur": "9 m au plus sans bâtiment limitrophe ; murs de soutènement de 3,50 m sans remblai et 1,50 m avec remblai, murs-bahuts de 70 cm, clôtures de 2 m au plus mur-bahut compris (art. 2.1.2)",
        "Implantation par rapport aux voies": "en cas de retrait, 5,5 m au moins de l'axe de la voie la plus proche (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "dans une bande de 12 m de profondeur depuis l'alignement ou le recul, ordre continu d'une limite latérale à l'autre, ou sur une limite et à 4 m au moins de l'autre ; au-delà, distance au moins égale à la moitié de la hauteur frontale à l'égout, 4 m au moins, y compris en fond de parcelle, sauf parcelle de moins de 12 m de profondeur (implantation en fond admise) (art. 2.1.3.2)",
        "Aspect extérieur": "toitures-terrasses admises pour les équipements recevant du public, tels que les équipements de superstructure (art. 2.2.1, Moyen-Pays)",
      },
      obligations: [
        "Sans bâtiment limitrophe, la hauteur des constructions ne dépassera pas 9 m (art. 2.1.2)",
        "Les clôtures ne dépasseront pas 2 m, mur-bahut de 70 cm compris (art. 2.1.2)",
        "Dans la bande de 12 m, les bâtiments seront en ordre continu ou sur une limite latérale et à 4 m au moins de l'autre (art. 2.1.3.2)",
      ],
    },
    "06102": {
      nom: "Rimplas",
      dispositions: {
        "Hauteur": "7 m au plus, hauteur frontale de 9 m au plus (art. 2.1.2)",
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 7 m, ni 9 m de hauteur frontale (art. 2.1.2)",
      ],
    },
    "06109": {
      nom: "La Roquette-sur-Var",
      dispositions: {
        "Hauteur": "équipements d'intérêt collectif et services publics : 14 m à l'égout au plus (art. 2.1.2)",
        "Aspect extérieur": "articles 2.2.1 à 2.2.11 non réglementés pour les équipements d'intérêt collectif et services publics, le cahier de prescriptions architecturales restant applicable (art. 2.2)",
        "Stationnement": "habitation : 1 place pour 80 m² de surface de plancher ; hôtel : 1 place par chambre ; bureau, commerce et activité de service, artisanat et commerce de détail, activités avec accueil d'une clientèle : 1 place pour 40 m² ; restauration : 3 places pour 10 m² ; établissements recevant du public : selon les besoins ; aucune place exigée pour les équipements d'intérêt collectif et services publics (art. 2.5)",
      },
      obligations: [
        "Les logements compteront 1 place de stationnement pour 80 m² de surface de plancher (art. 2.5)",
      ],
    },
    "06110": {
      nom: "Roubion",
      dispositions: {
        "Hauteur": "hauteur différente admise en cohérence avec celle des constructions limitrophes (art. 2.1.2)",
      },
      obligations: [],
    },
    "06114": {
      nom: "Saint-André-de-la-Roche",
      dispositions: {
        "Hauteur": "9 m au plus ; tolérance de 1 m en plus ou en moins, hors exceptions ; équipements d'intérêt collectif et services publics : 10 m (art. 2.1.2)",
        "Implantation par rapport aux voies": "4 m au moins de la limite d'emprise publique de la RM 119 (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "non réglementée (art. 2.1.3.2)",
        "Aspect extérieur": "toitures-terrasses admises pour les équipements d'intérêt collectif et services publics (art. 2.2.1, Moyen-Pays)",
        "Stationnement": "logements : 1 place par logement et 1 place par tranche entamée de 60 m² de surface de plancher (art. 2.5)",
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 9 m, 10 m pour les équipements d'intérêt collectif et services publics (art. 2.1.2)",
        "Les constructions se tiendront à 4 m au moins de la limite d'emprise publique de la RM 119 (art. 2.1.3.1)",
        "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)",
      ],
    },
    "06127": {
      nom: "Saint-Martin-Vésubie",
      dispositions: {
        "Mixité sociale et fonctionnelle": "changement de destination des rez-de-chaussée de commerce et d'activité de service interdit, sauf en locaux et bureaux des administrations publiques accueillant du public (art. 1.3.7)",
        "Aspect extérieur": "devantures à 30 cm au moins des tableaux des portes et fenêtres voisines (art. 2.2.8, Haut-Pays)",
      },
      obligations: [
        "Les rez-de-chaussée de commerce et d'activité de service ne changeront de destination qu'au profit de locaux d'administrations publiques accueillant du public (art. 1.3.7)",
        "Les devantures se tiendront à 30 cm au moins des tableaux des portes et fenêtres voisines (art. 2.2.8)",
      ],
    },
    "06149": {
      nom: "La Trinité",
      dispositions: {
        "Destinations admises sous conditions": "dépôts et déversements de matériaux induits par des mouvements de sol totalement interdits (art. 1.2.4)",
        "Stationnement": "habitation : 1 place par logement au moins ; changement de destination ou transformation : 1 aire au moins, sauf parcelle sans capacité d'accueil (art. 2.5)",
      },
      obligations: [
        "Chaque logement disposera d'une place de stationnement au moins (art. 2.5)",
      ],
    },
    "06153": {
      nom: "Valdeblore",
      dispositions: {
        "Destinations interdites": "changement de destination des hôtels et autres hébergements touristiques ; constructions d'habitation sur les parcelles où une construction est identifiée en violet (art. 1.1.3)",
        "Destinations admises sous conditions": "équipements d'intérêt collectif et services publics seulement s'ils relèvent des locaux techniques et industriels des administrations publiques (art. 1.2.4)",
        "Aspect extérieur": "balcons sur rue admis à partir du deuxième niveau ; saillie des balcons admise sur toutes les façades, y compris le long des limites séparatives (art. 2.2.4, Haut-Pays)",
      },
      obligations: [
        "Les hôtels et autres hébergements touristiques ne changeront pas de destination (art. 1.1.3)",
      ],
    },
  },
};

// Sous-zone UAd, vieilles villes et vieux villages (tome 1, pages PDF 68 à 76).
const UAD = {
  sens: "vieilles villes et vieux villages (sous-zone UAd)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UA.charAt(0).toUpperCase()}${INTERDITS_UA.slice(1)} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_UA} ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; le long du linéaire figuré au plan de zonage, les rez-de-chaussée occupés à l'approbation du PLUm par des commerces, locaux artisanaux, bureaux ou équipements d'intérêt collectif et services publics ne peuvent changer de destination hors de ces destinations, et ceux d'hôtel et autre hébergement touristique ne peuvent changer de destination (art. 1.3.1, 1.3.3 et 1.3.7)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "9 m à l'égout au plus, soit R+2 (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement des voies et emprises publiques ; ordonnancement différent admis pour une composition urbaine et architecturale mieux organisée avec les terrains limitrophes ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `En limite séparative ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": `${ASPECT_LITTORAL.replace("communes du Littoral : t", "T").replace(", vides inférieurs aux pleins", ", vides de préférence inférieurs aux pleins")} ; ${CLOTURES_UA} (art. 2.2)`,
    "Espaces verts et abords": "Plantations existantes conservées ou remplacées ; aires de stationnement plantées d'un arbre pour 4 places ; dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": STATIONNEMENT_NON_REGLEMENTE,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, soit R+2 (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement des voies et emprises publiques, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite séparative, sauf spécificité locale (art. 2.1.3.2)",
    "Les plantations existantes seront conservées ou remplacées (art. 2.4)",
    "Les aires de stationnement seront plantées d'un arbre pour 4 places (art. 2.4)",
    O_COUVERTURE_UA,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06121": {
      nom: "Saint-Jean-Cap-Ferrat",
      dispositions: {
        "Implantation par rapport aux voies": "non réglementée (art. 2.1.3.1)",
        "Aspect extérieur": "balcons de 1,50 m de profondeur au plus (art. 2.2.2)",
      },
      obligations: [
        "Les balcons ne dépasseront pas 1,50 m de profondeur (art. 2.2.2)",
      ],
    },
    "06123": {
      nom: "Saint-Laurent-du-Var",
      dispositions: {
        "Destinations interdites": "démolition des bâtiments dans le périmètre du plan de zonage protégé au titre de l'article L. 151-19 du code de l'urbanisme (art. 1.1.3)",
        "Mixité sociale et fonctionnelle": "article 33 des dispositions générales sur les secteurs à proportion de logements d'une taille minimale applicable (art. 1.3.2) ; le long du linéaire du plan de zonage, rez-de-chaussée sur rue sur 20 m de profondeur au moins depuis l'alignement ou le recul : artisanat et commerce de détail ou restauration ne peuvent changer de destination, activités de service avec accueil d'une clientèle seulement vers ces sous-destinations, locaux créés en artisanat et commerce de détail ou restauration, hors locaux d'administrations publiques et locaux d'accès, de desserte et de déchets (art. 1.3.7)",
        "Hauteur": "réhabilitation pour performance énergétique : dépassement de 30 cm admis pour la rénovation ou l'isolation de la toiture (art. 2.1.2)",
        "Implantation par rapport aux voies": "non réglementée ; piscines à 5 m au moins de la limite des emprises publiques des voies ; réhabilitation pour performance énergétique : débord de 0,30 m admis en façade (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "ordre continu d'une limite latérale à l'autre sur 16 m de profondeur au plus depuis l'alignement ; au-delà, en limite seulement contre une construction de hauteur équivalente sans baies sur la parcelle voisine, sinon à une distance au moins égale à la moitié de la différence d'altitude, 4 m au moins ; dans les marges de recul, seuls les dispositifs de réhabilitation énergétique, balcons, oriels, décors et dispositifs d'énergies renouvelables de 80 cm au plus, constructions de 60 cm au plus au-dessus du sol, clôtures, marquises, auvents de rez-de-chaussée et emmarchements ; extensions en retrait admises dans l'alignement du bâtiment principal ; débord de 0,30 m admis en façade pour une réhabilitation énergétique (art. 2.1.3.2)",
        "Aspect extérieur": "saillies interdites sauf toitures et balcons sur voie admis exceptionnellement, de 80 cm au plus à partir du troisième niveau (art. 2.2.7)",
      },
      obligations: [
        "Les bâtiments du périmètre protégé au titre de l'article L. 151-19 du code de l'urbanisme ne seront pas démolis (art. 1.1.3)",
        "Les constructions s'implanteront en ordre continu d'une limite latérale à l'autre sur 16 m de profondeur au plus depuis l'alignement (art. 2.1.3.2)",
        "Les piscines se tiendront à 5 m au moins de la limite des emprises publiques des voies (art. 2.1.3.1)",
        "Le long du linéaire commercial du plan de zonage, les locaux créés en rez-de-chaussée sur rue relèveront de l'artisanat et commerce de détail ou de la restauration (art. 1.3.7)",
      ],
    },
  },
};

// Sous-zone UAe, vieilles villes et vieux villages (tome 1, pages PDF 77 à 88).
const UAE = {
  sens: "vieilles villes et vieux villages (sous-zone UAe)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UA.charAt(0).toUpperCase()}${INTERDITS_UA.slice(1)} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_UA} ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; le long du linéaire figuré au plan de zonage, les rez-de-chaussée occupés à l'approbation du PLUm par des commerces ou des équipements d'intérêt collectif et services publics ne peuvent changer de destination hors de ces destinations, et toute autre destination y est interdite en rez-de-chaussée (art. 1.3.1, 1.3.3 et 1.3.7)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "9 m à l'égout au plus (art. 2.1.2)",
    "Implantation par rapport aux voies": `Avec le même retrait que les bâtiments voisins ; ordonnancement différent admis pour une composition urbaine et architecturale mieux organisée avec les terrains limitrophes ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `En limite séparative ; ordonnancement différent admis pour une composition urbaine et architecturale mieux organisée avec les terrains limitrophes ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": `${ASPECT_LITTORAL} ; communes du Littoral : annexes non réglementées ; ${ASPECT_MOYEN_PAYS} ; ${CLOTURES_UA} (art. 2.2)`,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": STATIONNEMENT_NON_REGLEMENTE,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf spécificité locale (art. 2.1.2)",
    "Les constructions s'implanteront avec le même retrait que les bâtiments voisins (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite séparative, sauf spécificité locale (art. 2.1.3.2)",
    "Le long du linéaire figuré au plan de zonage, les rez-de-chaussée accueilleront des commerces ou des équipements d'intérêt collectif et services publics (art. 1.3.7)",
    O_COUVERTURE_UA,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06011": {
      nom: "Beaulieu-sur-Mer",
      dispositions: {
        "Implantation par rapport aux voies": "implantation des garages non réglementée le long des voies publiques et des routes métropolitaines (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "les garages peuvent s'implanter sur les limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "pergolas et piscines en toiture interdites (art. 2.2.1) ; constructions de style contemporain : ouvertures pouvant être plus larges que hautes si l'architecture s'y prête (art. 2.2.2) ; annexes accolées à la construction principale et dans les mêmes matériaux, sauf impossibilité technique démontrée (art. 2.2.11, Littoral)",
        "Espaces verts et abords": "20 % au moins du terrain en espaces verts de pleine terre ; dans la trame verte et bleue, pourcentage augmenté de 5 % et 60 % au moins de pleine terre, espaces végétalisés en continuité des espaces paysagers existants (art. 2.4)",
        "Stationnement": "habitation : 1 place pour 60 m² de surface de plancher et 1 place par logement au moins ; bureau et activités avec accueil d'une clientèle : 1 place pour 40 m² ; commerce, artisanat et commerce de détail, hôtel, restauration, établissements recevant du public : selon les besoins du projet ; établissement scolaire : 1 place par classe (art. 2.5)",
      },
      obligations: [
        "20 % au moins du terrain sera aménagé en espaces verts de pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
        "Les logements compteront 1 place de stationnement pour 60 m² de surface de plancher, et 1 place par logement au moins (art. 2.5)",
        "Les annexes seront accolées à la construction principale et réalisées dans les mêmes matériaux, sauf impossibilité technique démontrée (art. 2.2.11)",
      ],
    },
    "06046": {
      nom: "Colomars",
      dispositions: {
        "Stationnement": "1 place par logement et 1 place par tranche entamée de 50 m² ; dans le périmètre du plan de zonage du secteur de Fort Casal, 2 places par logement au moins (art. 2.5)",
      },
      obligations: [
        "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 50 m² (art. 2.5)",
      ],
    },
    "06114": {
      nom: "Saint-André-de-la-Roche",
      dispositions: {
        "Hauteur": "ordre discontinu : hauteur frontale de 9 m au plus ; ordre continu : hauteur sensiblement égale à celle des bâtiments avoisinants, à 1 m près (art. 2.1.2)",
        "Implantation par rapport aux voies": "4 m au moins de la limite d'emprise publique de la RM 119 (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "non réglementée (art. 2.1.3.2)",
        "Stationnement": "1 place par logement et 1 place par tranche entamée de 60 m² de surface de plancher (art. 2.5)",
      },
      obligations: [
        "Les constructions se tiendront à 4 m au moins de la limite d'emprise publique de la RM 119 (art. 2.1.3.1)",
        "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)",
      ],
    },
    "06117": {
      nom: "Saint-Blaise",
      dispositions: {
        "Mixité sociale et fonctionnelle": "changement de destination des commerces interdit (art. 1.3.7)",
        "Hauteur": "7 m à l'égout au plus (art. 2.1.2)",
        "Aspect extérieur": "balcons sur voie publique interdits (art. 2.2.8) ; clôtures de 2 m au plus, mur-bahut compris (art. 2.2.11, Moyen-Pays)",
        "Espaces verts et abords": "20 % au moins du terrain en espaces verts ; dans la trame verte et bleue, pourcentage augmenté de 5 % et 60 % au moins de pleine terre (art. 2.4)",
        "Stationnement": "habitation : 1 place par logement (art. 2.5)",
      },
      obligations: [
        "La hauteur des constructions ne dépassera pas 7 m à l'égout (art. 2.1.2)",
        "20 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
        "Les commerces ne changeront pas de destination (art. 1.3.7)",
      ],
    },
    "06122": {
      nom: "Saint-Jeannet",
      dispositions: {
        "Hauteur": "rue Saumalier : hauteur au faîtage limitée à celle de l'allège des fenêtres du premier étage des constructions en vis-à-vis de l'autre côté de la voie (art. 2.1.2)",
        "Aspect extérieur": "balcons de 10 m de longueur au plus (art. 2.2.8) ; murs-bahuts de 0,70 m au plus (art. 2.2.11, Moyen-Pays)",
        "Stationnement": "aucune place exigée jusqu'à deux logements libres ou lots à bâtir ; une place par logement ou lot à partir du troisième, hors logements locatifs sociaux (art. 2.5)",
      },
      obligations: [
        "À partir du troisième logement libre ou lot à bâtir, chaque nouveau logement ou lot disposera d'une place de stationnement (art. 2.5)",
      ],
    },
    "06159": {
      nom: "Villefranche-sur-Mer",
      dispositions: {
        "Hauteur": "hauteur frontale de 9 m au plus (art. 2.1.2)",
        "Aspect extérieur": "balcons en saillie sur voie publique admis aux conditions de l'article si la voie a 4 m de largeur au moins (art. 2.2.7, Littoral)",
      },
      obligations: [
        "La hauteur frontale des constructions ne dépassera pas 9 m (art. 2.1.2)",
      ],
    },
  },
};

// Sous-zone UAf, vieilles villes et vieux villages (tome 1, pages PDF 89 à 96).
const UAF = {
  sens: "vieilles villes et vieux villages (sous-zone UAf)",
  dispositions: {
    "Destinations interdites": `${INTERDITS_UA.charAt(0).toUpperCase()}${INTERDITS_UA.slice(1)} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; ${ADMIS_UA} ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "7 m à l'égout au plus ; hauteur frontale de 8 m à l'égout et au faîtage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement de la limite d'emprise des voies, sauf motifs de composition architecturale et urbaine ; même recul que les bâtiments voisins admis ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `En limite séparative ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": `${ASPECT_MOYEN_PAYS.replace("communes du Moyen-Pays : t", "T")} ; ${CLOTURES_UA} (art. 2.2)`,
    "Espaces verts et abords": "Dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles (art. 2.4)",
    "Stationnement": STATIONNEMENT_NON_REGLEMENTE,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, ni 8 m de hauteur frontale (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement de la limite d'emprise des voies, ou avec le même recul que les bâtiments voisins (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite séparative, sauf spécificité locale (art. 2.1.3.2)",
    O_COUVERTURE_UA,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06066": {
      nom: "Gilette",
      dispositions: {
        "Implantation par rapport aux limites séparatives": "non réglementée (art. 2.1.3.2)",
        "Aspect extérieur": "balcons filants interdits (art. 2.2.8) ; capteurs solaires admis en toiture, encastrés (art. 2.2.10)",
      },
      obligations: [
        "Les capteurs solaires en toiture seront encastrés (art. 2.2.10)",
      ],
    },
    "06157": {
      nom: "Vence",
      dispositions: {
        "Hauteur": "hauteur directe de 6 m au plus (art. 2.1.2)",
      },
      obligations: [
        "La hauteur directe des constructions ne dépassera pas 6 m (art. 2.1.2)",
      ],
    },
  },
};

export const ZONES = { UAa: UAA, UAb: UAB, UAd: UAD, UAe: UAE, UAf: UAF };
