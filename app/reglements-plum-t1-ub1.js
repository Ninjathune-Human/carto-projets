// Fiches du PLUm, tome 1 : sous-zones UBa, UBb (secteurs UBb1 à UBb9), UBc et UBd (secteurs UBd1 et UBd2),
// rédigées à partir du règlement en vigueur après la modification simplifiée n° 3. Modèle : app/reglements.js
// et app/reglements-plum.js.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, MIXITE_REGLES, MIXITE, COURS_D_EAU,
  TOITURES_TERRASSES, CLIMATISEURS, CLOTURES, O_OAP, O_COMPOSTAGE, O_PLUVIAL,
} from "./reglements-plum-communs.js";

// Textes communs aux quatre chapitres.
const VALLONS_VOIES = "affouillements de plus de 3 m sur 20 m le long des voies repérées par une bande de couleur ; toute construction ou installation dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe des vallons repérés au plan de zonage, même couverts";
const DEPOTS_ADMIS = "dépôts et déversements de matériaux induits par des mouvements de sol liés à une opération autorisée ; dépôts de matériaux liés au service d'intérêt collectif de traitement des déchets";
const PISCINES_VOIES = "piscines à 3 m au moins de la limite des emprises publiques, comptés depuis le bassin";
const PISCINES_LIMITES = "piscines à 3 m au moins des limites séparatives, comptés depuis le bassin";
const ASPECT_COMMUN = `${TOITURES_TERRASSES} ; installations techniques en toiture de 1 m au plus, hors antennes et édicules d'ascenseur ; antennes et paraboles invisibles de l'espace public ; ${CLIMATISEURS} ; ${CLOTURES} ; en zone 4 de la trame verte et bleue, mur-bahut de clôture de 0,50 m au plus avec ouvertures pour la petite faune`;
const ASPECT_ANTENNES_PREF = ASPECT_COMMUN.replace("hors antennes et édicules d'ascenseur ; antennes et paraboles invisibles de l'espace public", "hors antennes, armoires techniques associées et édicules d'ascenseur ; antennes et paraboles de préférence invisibles de l'espace public");
const TVB_ESPACES_VERTS = "pourcentage d'espaces verts augmenté de 5 % dans la trame verte et bleue, 60 % de ces espaces verts en pleine terre";
const COMPOSTAGE = "dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles";
const R151_21 = "par exception à l'article R. 151-21 du code de l'urbanisme, règle appliquée aux lots issus de divisions";
const BALCONS = "balcons à 5 m du sol au moins, de 1,20 m de saillie sur une voie de moins de 12 m, de 10 % de la largeur de la voie de 12 à 20 m, de 2 m sur une voie de plus de 20 m";
const RETRAIT_PENETRANTES = "aux limites d'implantation graphiques s'ajoute, pour les volumes des bâtiments d'habitat, hors annexes, un retrait de 10 m le long de la pénétrante du Paillon et de l'autoroute A8, de 8 m le long de leurs bretelles d'accès, de 5 m le long de la voie Pierre Mathis et de ses accès";
const SURPLOMBS = `en surplomb des voies et emprises publiques : oriels et éléments d'architecture à 5 m du sol au moins de 1,20 m de saillie, débords de toiture de 1 m, auvents et corniches de 0,5 m, marquises de 3,50 m, auvents légers, devantures de 0,20 m, ${BALCONS}`;
const SURPLOMBS_SUITE = "restauration des constructions existantes sans augmentation de volume ni de surface de plancher, travaux sur les bâtiments protégés et locaux techniques des administrations admis en surplomb";
const EQUIPEMENTS_TREFONDS = "équipements d'intérêt collectif admis en surplomb, enjambement ou tréfonds des voies, emprises et reculs ; stationnement public, passages souterrains et locaux balnéaires admis en sous-sol et dans le tréfonds des voies";
const RECUL_ADMIS = "recul admis quelle que soit la surface du terrain pour s'accorder aux bâtiments contigus ou à un arbre, pour un angle de rues, pour les constructions des services publics ou d'intérêt collectif, pour un terrain à l'angle de deux voies publiques ou pour les accès, la bande continue étant alors comptée depuis le recul";
const ACCOLEMENT_PIGNON = "accolement admis à un mur pignon existant, sans limite de hauteur dans la bande continue mais dans l'épaisseur des bâtiments existants voisins, à 2 m au plus au-dessus du mur hors bande continue";
const DEPASSEMENTS_NICE = "au-dessus de l'égout : dispositifs d'énergie renouvelable ou de récupération d'eau et toitures jardins de 3,50 m au plus, édicules techniques et d'accès de 2,50 m au plus ; hôtels : garde-corps, acrotères, terrasses et brise-vent translucides de moins de 1,70 m, édicules et pergolas de moins de 2,50 m, extension en toiture sans dépasser l'altitude de la construction existante ; fermeture de loggias et vérandas sans dépasser l'égout ; dépassement de 2 m au plus pour la cohérence avec les bâtiments voisins sur voie ; monuments, équipements d'infrastructure, stades, antennes, ouvrages techniques des services publics et éléments du plan lumière du port Lympia non soumis ; dôme, fronton de 5 m au plus au-dessus sur 15 % de l'emprise au plus ; travaux conservatoires et de sécurité admis sur la partie dépassante des bâtiments existants";
const RECULS_LIMITES_NICE = "dans les reculs induits : dispositifs d'énergie renouvelable ou de récupération d'eau, travaux sur les bâtiments protégés, éléments architecturaux et débords de toiture, balcons, oriels et saillies de 1,20 m au plus, escaliers de secours et ascenseurs ajoutés, parkings et constructions en sous-sol, locaux techniques du tunnel du Paillon, accès, collecte pneumatique des déchets, isolation extérieure de 30 cm au plus";
const PLANTATIONS_NICE = "un arbre de force 20/25 par tranche de 70 m² d'espaces verts de pleine terre, toute tranche entamée de 50 m² comptée, planté de façon à garantir son développement";

// Stationnement : spécificités locales reprises d'un chapitre à l'autre.
const ST_DOUZE = "logements : 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerces et activités de service : 1 place par tranche de 40 m² de surface de plancher";
const O_ST_DOUZE = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
const ST_CARROS = "logements : 2 places au moins par logement ; bureaux, commerces et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_CARROS = "Chaque logement disposera de 2 places de stationnement au moins (art. 2.5)";
const ST_COLOMARS = "logements : 1 place par logement plus 1 place par tranche entamée de 50 m² de surface de plancher ; bureaux, commerces et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_COLOMARS = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 50 m² de surface de plancher (art. 2.5)";
const ST_GATTIERES = "bureaux, commerces et activités de service : 1 place par tranche de 40 m² de surface de plancher ; logements : 1 place par tranche entamée de 60 m² de surface de plancher, 2 places de 60 à 120 m², 3 places de 120 à 180 m², au-delà de 180 m² 1 place par logement plus 1 place par tranche entamée de 60 m², jamais moins de 1 place par logement";
const O_ST_GATTIERES = "Chaque logement disposera d'une place de stationnement au moins, et de 2 places de 60 à 120 m² de surface de plancher, 3 places de 120 à 180 m² (art. 2.5)";
const ST_SLV = "logements : 2 places au moins par logement ; opérations de plusieurs lots ou logements : 1 place visiteur par tranche de 5 lots ou 5 logements, hors logements locatifs sociaux ; vélos : local de 2 m² par logement dans le périmètre vélo, de 1 m² en dehors";
const O_ST_SLV = "Chaque logement disposera de 2 places de stationnement au moins, et une opération de plusieurs lots ou logements d'une place visiteur par tranche de 5, hors logements locatifs sociaux (art. 2.5)";
const ST_VENCE_UBA = "logements : 1 place par logement de moins de 60 m² de surface de plancher, 2 places à partir de 60 m², 2 places au plus par logement ; bureaux, commerces et activités de service : 1 place pour les 100 premiers m² de surface de plancher, puis 1 place par tranche de 50 m² (art. 2.5)";
const O_ST_VENCE = "Chaque logement disposera d'une place de stationnement, et de 2 places à partir de 60 m² de surface de plancher (art. 2.5)";
const VELOS_NICE = "vélos : 1 place par habitation destinée à l'hébergement, 2 places par habitation destinée au logement";
const O_VELOS_NICE = "Le projet comptera 1 place de vélo par habitation destinée à l'hébergement et 2 places par habitation destinée au logement (art. 2.5)";

/** Entrée de commune pour la seule règle de stationnement. */
const stationnement = (nom, texte, obligation) => ({ nom, dispositions: { "Stationnement": texte }, obligations: [obligation] });
const DOUZE_COMMUNES = [["06065", "La Gaude"], ["06060", "Falicon"], ["06066", "Gilette"], ["06109", "La Roquette-sur-Var"],
  ["06025", "Le Broc"], ["06117", "Saint-Blaise"], ["06147", "Tourrette-Levens"], ["06006", "Aspremont"],
  ["06021", "Bonson"], ["06034", "Castagniers"], ["06122", "Saint-Jeannet"]];
/** Les communes à la règle de 1 place par logement plus 1 par tranche de 60 m², hors Saint-André-de-la-Roche. */
const douzeCommunes = () => Object.fromEntries(DOUZE_COMMUNES.map(([code, nom]) => [code, stationnement(nom, `${ST_DOUZE} (art. 2.5)`, O_ST_DOUZE)]));

// Sous-zone UBa, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 97 à 106).
const UBA = {
  sens: "extension des centres urbains, quartiers denses continus (sous-zone UBa)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles, commerces de gros, entrepôts, industries, dépôts de véhicules, garages collectifs, dépôts de matériaux à l'air libre, de ferraille, d'épaves et de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${VALLONS_VOIES} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; ${DEPOTS_ADMIS} ; extension des constructions agricoles existantes ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "25 m à l'égout et 28,5 m au faîtage ; hôtels et autres hébergements touristiques : 32,5 m NGF à l'égout et 34,5 m NGF au faîtage (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement des voies ou de la limite de l'emprise publique ; ordonnancement différent admis pour une composition urbaine et architecturale mieux accordée aux terrains limitrophes ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `En limite ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": `${ASPECT_COMMUN} ; enduits des constructions en béton coloré (style Art déco) conservés et restaurés sans peinture ni badigeon (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": `Sur une unité foncière de plus de 2 000 m², 20 % au moins du terrain en espaces verts ; ${TVB_ESPACES_VERTS} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 25 m à l'égout et 28,5 m au faîtage, hors hôtels et hébergements touristiques (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement des voies ou de la limite de l'emprise publique, sauf ordonnancement différent admis (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite séparative (art. 2.1.3.2)",
    "Sur une unité foncière de plus de 2 000 m², 20 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06033": {
      nom: "Carros",
      dispositions: {
        "Emprise au sol": `${R151_21} (art. 2.1.1)`,
        "Implantation par rapport aux voies": `${R151_21} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${R151_21} (art. 2.1.3.2)`,
        "Aspect extérieur": "terrasses tropéziennes interdites (art. 2.2.4)",
        "Espaces verts et abords": `${R151_21} (art. 2.4)`,
        "Stationnement": ST_CARROS,
      },
      obligations: [
        "Les règles d'emprise, d'implantation et d'espaces verts s'appliqueront à chaque lot issu d'une division (art. 2.1.1, 2.1.3 et 2.4)",
        O_ST_CARROS,
      ],
    },
    ...douzeCommunes(),
    "06114": stationnement("Saint-André-de-la-Roche", `${ST_DOUZE} (art. 2.5)`, O_ST_DOUZE),
    "06046": stationnement("Colomars", ST_COLOMARS, O_ST_COLOMARS),
    "06064": stationnement("Gattières", `${ST_GATTIERES} (art. 2.5)`, O_ST_GATTIERES),
    "06123": stationnement("Saint-Laurent-du-Var", `${ST_SLV} (art. 2.5)`, O_ST_SLV),
    "06157": stationnement("Vence", ST_VENCE_UBA, O_ST_VENCE),
  },
};

// Sous-zone UBb et ses secteurs : textes partagés.
const H_UBB_BANDE = "21,5 m à l'égout, sur tout le terrain en l'absence de bande continue ; en l'absence de hauteur graphique, dans la bande continue : 1,6 fois la largeur actuelle ou future de la voie ou de l'emprise publique, 21,5 m à l'égout, 7 niveaux (R+6) et 25 m au faîtage, faîtage à 3,5 m au plus au-dessus de l'égout principal ; voies d'inégale largeur : hauteur relative de la voie la plus large reportable sur toutes les bandes continues, sous réserve d'insertion dans le gabarit voisin ; 25 m à l'égout, 8 niveaux (R+7) et 28,5 m au faîtage sur toute l'unité foncière en bordure de la Promenade des Anglais, du quai des États-Unis, de l'avenue Gustave V, des Rives du Paillon (avenue Félix Faure, boulevard Jean Jaurès, avenues Saint-Jean-Baptiste et Saint-Sébastien, boulevard Risso, avenue Galliéni, traverse Jean Allègre, boulevard Jean-Baptiste Vérany, avenue Maréchal Lyautey), de l'avenue de la Californie, de la place de l'Ariane, de l'avenue François Mitterrand, de la rue de la Gare du Sud, des boulevards Dubouchage, Carabacel, Gorbella et Victor Hugo, et dans les périmètres SR11, SR13, SR16 et SR19 ; hôtels des unités foncières donnant sur le jardin Albert Ier, avenues de Verdun et de Suède : 25 m à l'égout et 28,5 m au faîtage en bordure de voie, 31 m à l'égout et 34 m au faîtage en recul de 4 m au moins de la façade ; périmètre SR21 : 25 m à l'égout et 28,5 m au faîtage (R+7) si le dernier niveau est en attique";
const H_UBB_HORS = "hors bande continue, hauteur mesurée depuis le terrain naturel ou excavé : 6 m à l'égout sur une unité foncière de moins de 4 500 m², hauteur de la bande continue sans limite de 1,6 fois la voie sur une unité foncière de 4 500 m² ou plus et dans le périmètre SR13";
const H_UBB_EQUIPEMENTS = "hors bande continue, équipements d'intérêt collectif et services publics jusqu'à 21,5 m à l'égout, 7 niveaux (R+6) et 25 m au faîtage";
const H_UBB_EXC = "constructions repérées par une trame de points noirs : 7 m au faîtage au plus ; au-dessus de l'égout : dispositifs d'énergie renouvelable ou de récupération d'eau, toitures jardins et, dans un aménagement d'ensemble, édicules d'accès à une toiture-terrasse ouverte au public de 3,50 m au plus, édicules techniques de 2,5 m au plus, garde-corps, acrotères, terrasses végétalisées et brise-vent translucides de moins de 1,70 m, pergolas et édicules d'accès de moins de 2,50 m ; hôtels : extension en toiture sans dépasser l'altitude de la construction existante ; fermeture de loggias et vérandas sans dépasser l'égout ; dépassement de 2 m au plus pour la cohérence avec les bâtiments voisins sur voie ; dôme, fronton de 5 m au plus au-dessus sur 15 % de l'emprise au plus ; monuments, locaux techniques des administrations, stades, antennes et ouvrages techniques des services publics non soumis ; travaux conservatoires, de sécurité, ascenseurs et travaux de mise en valeur admis sur la partie dépassante des bâtiments existants ; périmètre SR19 : couvertures de toitures-terrasses accessibles de 3,50 m au plus";
const V_UBB_BASE = "À l'alignement des voies ou de la limite de l'emprise publique ; bande continue de 16 m comptée depuis la limite d'implantation, dépassable pour s'accoler aux pignons voisins, comptable depuis un mur pignon mitoyen, augmentée de 40 cm pour une isolation thermique extérieure ; périmètre SR19 : dans les polygones d'implantation du plan de zonage";
const V_GRAPHIQUE = `au droit des limites d'implantation graphiques (emplacement réservé de voirie, trait continu rouge, marge de recul graphique) ; retrait admis sur un terrain de 4 500 m² au moins pour une composition d'ensemble de qualité ou un raccord aux pignons mitoyens ; ${RECUL_ADMIS}`;
const V_RETRAIT_LIBRE = `au droit ou en retrait des limites de la voie, des emprises publiques ou des limites d'implantation graphiques (emplacement réservé de voirie, trait continu rouge, marge de recul graphique) ; ${RECUL_ADMIS}`;
const V_UBB_RECULS = `dans les reculs induits : surélévation dans le respect des hauteurs maximales et relatives, hors emplacements réservés, restauration et surélévation d'un niveau des constructions existantes, travaux sur les bâtiments protégés, oriels à 5 m du sol de 1,20 m de saillie, marquises de 3,50 m, débords de toiture de 1 m, corniches de 0,5 m, équipements d'infrastructure et locaux techniques, escaliers de secours et ascenseurs ajoutés, auvents légers, accès limités, soutènements de moins de 2 m sauf reconstitution du terrain existant, isolation extérieure de 30 cm, collecte pneumatique ou enterrée des déchets, ${BALCONS} ; marges de recul en tireté vert à dominante d'espace vert en pleine terre`;
const V_UBB_FIN = `${RETRAIT_PENETRANTES} ; ${SURPLOMBS} ; ${SURPLOMBS_SUITE}, ainsi que les équipements d'infrastructure ; saillies architecturales en surplomb sur un terrain de plus de 4 500 m² ; ${EQUIPEMENTS_TREFONDS} ; ordonnancement différent admis ; ${PISCINES_VOIES} ; ${COURS_D_EAU}`;
const V_HOTELS_PROMENADE = "hôtels en bordure de la Promenade des Anglais : recul de 3 m au moins des parties au-dessus de la hauteur maximale à l'égout";
const L_UBB_DEBUT = `En limite ; dans un lotissement, règle appréciée sur l'ensemble du lotissement ; périmètre SR19 : dans les polygones d'implantation ; ${ACCOLEMENT_PIGNON}`;
const L_UBB_6M = "parties de 6 m au plus à l'égout admises jusqu'aux limites sur toute l'unité foncière";
const L_UBB_SUITE = "dans la bande continue, tout bâtiment jusqu'aux limites ; hors bande continue : parties de plus de 6 m à l'égout à 6 m au moins des limites sur une unité foncière de 4 500 m² ou plus, constructions à plus de 4 m des limites sur une unité foncière de plus de 350 m², balcons de 1,20 m admis ; unité foncière de plus de 350 m², hors périmètre SR21 : 4 m des limites de fond de parcelle, retrait végétalisé dont les 3 premiers mètres en pleine terre ; périmètres SR16 et SR21 : non réglementée ; périmètre SR21 : accolement obligatoire à un mur pignon existant";
const L_UBB_RECULS = "dans les reculs induits : travaux sur les bâtiments protégés, modénature et oriels à 5 m du sol de 1,20 m, marquises de 3,50 m, débords de toiture de 1 m, corniches de 0,5 m, locaux techniques, escaliers de secours et ascenseurs ajoutés, auvents légers, accès limités, soutènements de moins de 2 m sauf reconstitution du terrain existant, isolation extérieure de 30 cm, collecte pneumatique ou enterrée des déchets, restauration et surélévation d'un niveau des constructions existantes";
const L_UBB_FIN = `${PISCINES_LIMITES} ; ordonnancement différent admis ; sur une unité foncière de 4 500 m² ou plus, bâtiments hors sol à 12 m au moins les uns des autres`;
const L_GRAPHIQUE = "constructions dans les limites d'implantation ou marges de recul graphiques, à défaut en limite";
const O_UBB_T1 = "Une opération de plus de 4 logements comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const O_UBB_RDC = "Le rez-de-chaussée aura une hauteur de 3,20 m au moins de sol fini à sol fini (art. 1.3.6)";
const O_UBB_HAUTEUR = "Dans la bande continue, la hauteur ne dépassera pas 1,6 fois la largeur de la voie, 21,5 m à l'égout, 7 niveaux et 25 m au faîtage, sauf majoration prévue par l'article (art. 2.1.2)";
const O_UBB_HORS = "Hors bande continue, sur une unité foncière de moins de 4 500 m², la hauteur ne dépassera pas 6 m à l'égout (art. 2.1.2)";
const O_UBB_ALIGNEMENT = "Les constructions s'implanteront à l'alignement des voies ou de la limite de l'emprise publique, dans une bande continue de 16 m (art. 2.1.3.1)";
const O_UBB_FOND = "Sur une unité foncière de plus de 350 m², hors périmètre SR21, les constructions se tiendront à 4 m des limites de fond de parcelle, les 3 premiers mètres en pleine terre (art. 2.1.3.2)";
const O_UBB_VERTS = "Sur une unité foncière de moins de 4 500 m², 60 % de la partie du terrain hors bande continue sera traitée en espaces verts (art. 2.4)";
const O_UBB_VERTS_4500 = "Sur une unité foncière de 4 500 m² ou plus, 20 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)";
const O_UBB_SOUS_SOL = "Sur une unité foncière de moins de 4 500 m², le stationnement hors bande continue sera réalisé en sous-sol (art. 2.5)";

// Sous-zone UBb, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 107 à 126).
const UBB = {
  sens: "extension des centres urbains, quartiers denses continus (sous-zone UBb)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles que l'article 1.2 n'admet pas, commerces de gros, industries, dépôts de véhicules, garages collectifs, dépôts de matériaux à l'air libre, de ferraille, d'épaves et de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${VALLONS_VOIES} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Artisanat compatible avec la vocation de la zone ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; ${DEPOTS_ADMIS} ; périmètre SR4 : 30 % au moins de la surface de plancher en artisanat, commerce de détail ou bureaux ; extension des constructions agricoles existantes ; exploitations agricoles nouvelles limitées aux serres et bâtiments d'exploitation, interdites dans le périmètre de l'AVAP ; modification et extension des installations classées de même nature ; installations classées liées aux équipements publics ou d'intérêt collectif, au stationnement ou aux activités artisanales ou commerciales ; périmètre SR19 : installations classées sans nuisances et intégrées à l'environnement urbain ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; opération de plus de 4 logements : 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement ; dans la trame de points mauves du plan de zonage, rez-de-chaussée sur voie destiné pour 60 % au moins de la largeur de façade au commerce, à l'artisanat, à l'entrepôt ou aux équipements d'intérêt collectif, pour les façades sur voie de plus de 20 m ; rez-de-chaussée de 3,20 m au moins de sol fini à sol fini (art. 1.3)`,
    "Emprise au sol": "Non réglementée sur une unité foncière de moins de 4 500 m² ; 55 % au plus à partir de 4 500 m² ; périmètre SR16 : non réglementée pour les constructions dont plus de la moitié du rez-de-chaussée est destinée aux équipements d'intérêt collectif et services publics ; périmètre SR19 : 60 % au plus ; serres agricoles non réglementées (art. 2.1.1)",
    "Hauteur": `${H_UBB_BANDE} ; ${H_UBB_HORS} ; ${H_UBB_EXC} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `${V_UBB_BASE} ; ${V_UBB_RECULS} ; ${V_UBB_FIN} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${L_UBB_DEBUT} ; ${L_UBB_6M} ; ${L_UBB_SUITE} ; ${L_UBB_RECULS} ; ${L_UBB_FIN} (art. 2.1.3.2 et 2.1.3.3)`,
    "Aspect extérieur": `${TOITURES_TERRASSES} ; terrasses tropéziennes interdites ; installations techniques en toiture de 1 m au plus, hors antennes, armoires techniques et édicules d'ascenseur ; ${CLIMATISEURS} ; soutènements de 3 m au plus, séparés par des restanques plantées de 1,5 m au moins ; clôtures à claire-voie de 1,80 m au plus, mur-bahut de 0,80 m au plus sauf sécurité démontrée, murs bétonnés lisses de 0,50 m au plus, portails de 2,50 m au plus, brise-vues interdits ; en zone 4 de la trame verte et bleue, mur-bahut de 0,50 m au plus avec ouvertures pour la petite faune ; vérandas de la bande de 7 m le long de la Promenade des Anglais entièrement démontables ; blanc pur interdit en grande surface (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": `Unité foncière de moins de 4 500 m² : 60 % de la partie du terrain hors bande continue en espaces verts ; 4 500 m² ou plus : 20 % au moins du terrain en pleine terre ; périmètre SR13 : 15 % en pleine terre à partir de 4 500 m², 5 % de la partie hors bande continue pour l'hébergement en dessous ; périmètre SR16, aménagement sur dalle d'une unité foncière de 4 500 m² ou plus : 20 % d'espaces verts si la dalle porte 1 m de terre, règles de la trame verte et bleue non applicables ; périmètre SR19, moins de 4 500 m² : 20 % en pleine terre ; périmètre SR21 : 45 % en pleine terre ; ${TVB_ESPACES_VERTS} ; ${PLANTATIONS_NICE} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales ; unité foncière de moins de 4 500 m² : hors bande continue, stationnement en sous-sol, interdit en surface ; aucune place exigée pour une extension ou surélévation destinée à l'habitation de moins de 750 m² dans le corridor de transports en commun, de moins de 500 m² dans le secteur intermédiaire (plan du stationnement, document n° 5), pour une surélévation de moins de 200 m² ni lorsque la surface de calcul n'excède pas 200 m² ; exigence réduite de 50 % sur une unité foncière de moins de 350 m² ; périmètres SR12 et SR13 : hébergement selon les besoins du projet ; périmètre SR20 : non réglementé ; périmètre SR21 : selon les besoins du projet (art. 2.5)",
  },
  obligations: [
    O_OAP,
    O_UBB_T1,
    O_UBB_RDC,
    O_UBB_HAUTEUR,
    O_UBB_HORS,
    O_UBB_ALIGNEMENT,
    O_UBB_FOND,
    O_UBB_VERTS,
    O_UBB_VERTS_4500,
    O_UBB_SOUS_SOL,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06088": {
      nom: "Nice",
      dispositions: {
        "Destinations interdites": "en bordure de la place Masséna, en rez-de-chaussée et en façade, constructions dont la part destinée au commerce, à l'hôtel ou aux équipements d'intérêt collectif est inférieure à 60 % de la longueur de la façade sur voie, pour les façades de plus de 15 m ; en rez-de-chaussée, commerces liés aux services bancaires ou d'assurance (art. 1.1.3)",
        "Stationnement": `${VELOS_NICE} (art. 2.5)`,
      },
      obligations: [
        "En bordure de la place Masséna, 60 % au moins de la longueur d'une façade sur voie de plus de 15 m sera destinée en rez-de-chaussée au commerce, à l'hôtel ou aux équipements d'intérêt collectif, hors banques et assurances (art. 1.1.3)",
        O_VELOS_NICE,
      ],
    },
  },
};

// Secteur UBb1, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 107 à 126).
const UBB1 = {
  ...UBB,
  sens: "extension des centres urbains, quartiers denses continus (secteur UBb1)",
  dispositions: {
    ...UBB.dispositions,
    "Mixité sociale et fonctionnelle": `${UBB.dispositions["Mixité sociale et fonctionnelle"].replace(/ \(art\. 1\.3\)$/, "")} ; immeuble repéré au plan de zonage comme « immeuble dont la surélévation est admise sous condition » : 25 m à l'égout, 8 niveaux (R+7) et 28 m au faîtage pour un programme comportant des logements locatifs sociaux (art. 1.3)`,
    "Hauteur": `${H_UBB_BANDE} ; îlot de l'hôpital Saint-Roch (rues Hôtel des Postes, Delille, Dévoluy et Beri) : 32 m au faîtage pour les bureaux et les constructions des services publics ou d'intérêt collectif ; équipements d'intérêt collectif jusqu'à 21,50 m à l'égout, 7 niveaux (R+6) et 25 m au faîtage ; périmètres SR11 et SR16 : 50 m à l'égout sur 30 % au plus de l'emprise des bâtiments de l'unité foncière ; périmètre SR16, hôtels : dépassement de 3,50 m au plus lié à l'activité hôtelière, hors hébergement ; ${H_UBB_HORS} ; ${H_UBB_EQUIPEMENTS} ; ${H_UBB_EXC} (art. 1.3.9 et 2.1.2)`,
    "Implantation par rapport aux voies": `${V_UBB_BASE} ; ${V_GRAPHIQUE} ; périmètre SR9 : pas de bande continue ; ${V_HOTELS_PROMENADE} ; ${V_UBB_RECULS} ; ${V_UBB_FIN} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${L_UBB_DEBUT} ; ${L_UBB_6M} ; ${L_UBB_SUITE} ; ${L_GRAPHIQUE} ; ${L_UBB_RECULS} ; ${L_UBB_FIN} (art. 2.1.3.2 et 2.1.3.3)`,
  },
  obligations: [
    O_OAP,
    O_UBB_T1,
    O_UBB_HAUTEUR,
    O_UBB_HORS,
    "Les bâtiments s'implanteront au droit des limites d'implantation graphiques, sauf retrait admis par l'article (art. 2.1.3.1)",
    "Les constructions s'inscriront dans les limites d'implantation ou marges de recul graphiques, à défaut en limite séparative (art. 2.1.3.2)",
    O_UBB_FOND,
    O_UBB_VERTS,
    O_UBB_SOUS_SOL,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
};

// Secteur UBb2, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 107 à 126).
const UBB2 = {
  ...UBB,
  sens: "extension des centres urbains, quartiers denses continus (secteur UBb2)",
  dispositions: {
    ...UBB.dispositions,
    "Destinations admises sous conditions": UBB.dispositions["Destinations admises sous conditions"].replace(" ; périmètre SR4", " ; dans le recul induit sur la Promenade des Anglais, constructions en sous-sol liées à l'activité hôtelière ; périmètre SR4"),
    "Hauteur": `${H_UBB_BANDE} ; en bordure de la Promenade des Anglais : bâtiments dont 80 % de la surface de plancher est hôtelière jusqu'à 32,50 m NGF à l'aplomb de la façade, 34,50 m NGF à l'égout de l'étage en retrait et 36,50 m NGF toutes superstructures comprises, autres bâtiments 25 m à l'égout, 8 niveaux (R+7) et 28,5 m au faîtage, constructions des marges de recul limitées à un rez-de-chaussée de 5 m au plus sans dépasser le plancher bas du premier étage des bâtiments existants, hors éléments ponctuels comme les entrées monumentales ; ${H_UBB_HORS} ; ${H_UBB_EQUIPEMENTS} ; ${H_UBB_EXC} ; édicules techniques portés à 3,8 m pour l'accès des personnes à mobilité réduite à une terrasse ouverte au public (art. 2.1.2)`,
    "Implantation par rapport aux voies": `${V_UBB_BASE} ; ${V_GRAPHIQUE} ; hôtels : implantation et bande continue non réglementées ; bâtiments dont 80 % de la surface de plancher est hôtelière : retrait de 2 m au moins du dernier étage sur la Promenade des Anglais ; ${V_HOTELS_PROMENADE} ; ${V_UBB_RECULS} ; marges de recul de la Promenade des Anglais : locaux en sous-sol et vérandas admis au-delà d'une bande de 4 m le long de la voie, bande traitée en pleine terre et plantée majoritairement de palmiers ; ${V_UBB_FIN} (art. 2.1.3.1)`,
  },
  obligations: [
    O_OAP,
    O_UBB_T1,
    "En bordure de la Promenade des Anglais, un bâtiment hôtelier ne dépassera pas 32,50 m NGF à l'aplomb de la façade, 34,50 m NGF à l'égout de l'étage en retrait et 36,50 m NGF toutes superstructures comprises (art. 2.1.2)",
    "Le dernier étage d'un bâtiment hôtelier sera en retrait de 2 m au moins sur la Promenade des Anglais (art. 2.1.3.1)",
    "La bande de 4 m des marges de recul de la Promenade des Anglais sera traitée en pleine terre et plantée majoritairement de palmiers (art. 2.1.3.1)",
    O_UBB_HORS,
    O_UBB_FOND,
    O_UBB_VERTS,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
};

// Secteur UBb3, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 107 à 126).
const UBB3 = {
  ...UBB,
  sens: "extension des centres urbains, quartiers denses continus (secteur UBb3)",
  dispositions: {
    ...UBB.dispositions,
    "Hauteur": `${H_UBB_BANDE} ; ${H_UBB_HORS} ; ${H_UBB_EQUIPEMENTS} ; ${H_UBB_EXC.replace("dôme, fronton de 5 m au plus au-dessus sur 15 % de l'emprise au plus ; ", "")} ; dépassement des éléments ponctuels de façade (dôme, fronton) non admis (art. 2.1.2)`,
    "Implantation par rapport aux voies": `${V_UBB_BASE} ; ${V_GRAPHIQUE} ; hôtels : implantation et bande continue non réglementées ; recul de 4 m au moins de toute partie au-dessus de la hauteur maximale à l'égout, à l'aplomb de la façade sur voie ; ${V_UBB_RECULS} ; accès de parking souterrain admis sous la voie publique depuis une trémie existante ; ${V_UBB_FIN} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${L_UBB_DEBUT} ; ${L_UBB_6M} ; ${L_UBB_SUITE} ; parties au-dessus de l'égout en recul de 6 m au moins des limites ; au-delà de 20 m de la voie, hôtels de plus de 6 m à l'égout à 6 m au moins des limites ; ${L_UBB_RECULS} ; ${L_UBB_FIN} (art. 2.1.3.2 et 2.1.3.3)`,
  },
  obligations: [
    O_OAP,
    O_UBB_T1,
    O_UBB_HAUTEUR,
    "Toute partie de construction au-dessus de la hauteur maximale à l'égout sera en recul de 4 m au moins de la façade sur voie (art. 2.1.3.1)",
    "Les parties de bâtiment au-dessus de l'égout se tiendront à 6 m au moins des limites séparatives (art. 2.1.3.2)",
    O_UBB_FOND,
    O_UBB_VERTS,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
};

// Secteur UBb4, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 107 à 126).
const UBB4 = {
  ...UBB,
  sens: "extension des centres urbains, quartiers denses continus (secteur UBb4)",
  dispositions: {
    ...UBB.dispositions,
    "Implantation par rapport aux voies": `${V_UBB_BASE} ; ${V_GRAPHIQUE} ; ${V_HOTELS_PROMENADE} ; ${V_UBB_RECULS} ; ${V_UBB_FIN} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${L_UBB_DEBUT} ; ${L_UBB_6M} ; ${L_UBB_SUITE} ; ${L_GRAPHIQUE} ; ${L_UBB_RECULS} ; ${L_UBB_FIN} (art. 2.1.3.2 et 2.1.3.3)`,
  },
  obligations: [
    O_OAP,
    O_UBB_T1,
    O_UBB_HAUTEUR,
    O_UBB_HORS,
    "Les bâtiments s'implanteront au droit des limites d'implantation graphiques, sauf retrait admis par l'article (art. 2.1.3.1)",
    "Les constructions s'inscriront dans les limites d'implantation ou marges de recul graphiques, à défaut en limite séparative (art. 2.1.3.2)",
    O_UBB_FOND,
    O_UBB_VERTS,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
};

// Secteurs UBb5 à UBb8 : implantation libre sur voie, au droit ou en retrait.
const V_UBB5_8 = `${V_UBB_BASE} ; ${V_RETRAIT_LIBRE} ; ${V_UBB_RECULS} ; ${V_UBB_FIN} (art. 2.1.3.1)`;
const O_UBB5_8 = [
  O_OAP,
  O_UBB_T1,
  O_UBB_RDC,
  O_UBB_HAUTEUR,
  O_UBB_HORS,
  "Les bâtiments s'implanteront au droit ou en retrait des limites de la voie ou des limites d'implantation graphiques (art. 2.1.3.1)",
  O_UBB_FOND,
  O_UBB_VERTS,
  O_UBB_SOUS_SOL,
  O_COMPOSTAGE,
  O_PLUVIAL,
];
/** Secteur UBb5 à UBb8 : la sous-zone UBb, implantation sur voie libre. */
const secteurUbb5a8 = (code) => ({
  ...UBB,
  sens: `extension des centres urbains, quartiers denses continus (secteur ${code})`,
  dispositions: { ...UBB.dispositions, "Implantation par rapport aux voies": V_UBB5_8 },
  obligations: O_UBB5_8,
});

// Secteur UBb5, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 107 à 126).
const UBB5 = secteurUbb5a8("UBb5");

// Secteur UBb6, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 107 à 126).
const UBB6 = {
  ...secteurUbb5a8("UBb6"),
  dispositions: {
    ...secteurUbb5a8("UBb6").dispositions,
    "Stationnement": UBB.dispositions["Stationnement"].replace(/ \(art\. 2\.5\)$/, " ; entrepôts : 1 place par tranche de 500 m² de surface de plancher (art. 2.5)"),
  },
  obligations: [...O_UBB5_8, "Les entrepôts disposeront d'une place de stationnement par tranche de 500 m² de surface de plancher (art. 2.5)"],
};

// Secteur UBb7, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 107 à 126).
const UBB7 = secteurUbb5a8("UBb7");

// Secteur UBb8, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 107 à 126).
const UBB8 = secteurUbb5a8("UBb8");

// Secteur UBb9, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 107 à 126).
const UBB9 = {
  ...UBB,
  sens: "extension des centres urbains, quartiers denses continus (secteur UBb9)",
  dispositions: {
    ...UBB.dispositions,
    "Mixité sociale et fonctionnelle": UBB.dispositions["Mixité sociale et fonctionnelle"].replace("façades sur voie de plus de 20 m", "façades sur voie de plus de 15 m"),
    "Hauteur": `${H_UBB_BANDE} ; hors bande continue, hauteur précisée au plan de zonage, mesurée à l'égout ; ${H_UBB_EXC} ; travaux sur la partie dépassante des bâtiments existants admis aussi pour cheminées, acrotères, garde-corps et adaptations architecturales mineures (art. 2.1.2)`,
    "Implantation par rapport aux voies": `${V_UBB_BASE} ; dans les reculs induits : infrastructures techniques de voirie, locaux techniques des administrations, accès et dalles de couverture limités au strict minimum, modénature, balcons et oriels à 5 m du sol de 1,20 m de saillie, débords de toiture de 1 m, corniches de 0,5 m, escaliers de secours, isolation extérieure de 30 cm, collecte enterrée des déchets ; ${RETRAIT_PENETRANTES} ; équipements publics admis en surplomb, enjambement ou tréfonds des voies, emprises et reculs, et sous les viaducs ; en surplomb des voies et emprises publiques : balcons et oriels à 5 m du sol au moins de 1,20 m de saillie, débords de toiture de 1 m, corniches de 0,5 m, marquises de 3,50 m, travaux sur les bâtiments protégés, locaux techniques des administrations ; stationnement public, passages souterrains et locaux balnéaires admis en sous-sol et dans le tréfonds des voies ; ordonnancement différent admis ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${L_UBB_DEBUT} ; parties de 6 m au plus au faîtage et parties en sous-sol admises jusqu'aux limites sur toute l'unité foncière ; ${L_UBB_SUITE} ; dans les reculs induits : dispositifs d'énergie renouvelable ou de récupération d'eau, modénature et oriels à 5 m du sol de 1,20 m, parkings en sous-sol, accès limités, soutènements, aires de conteneurs d'ordures ménagères au niveau de la voie et végétalisées, isolation extérieure de 30 cm ; ${L_UBB_FIN} (art. 2.1.3.2 et 2.1.3.3)`,
  },
  obligations: [
    O_OAP,
    O_UBB_T1,
    O_UBB_RDC,
    "Dans la trame de points mauves, 60 % au moins de la largeur d'une façade sur voie de plus de 15 m sera destinée en rez-de-chaussée au commerce, à l'artisanat, à l'entrepôt ou aux équipements d'intérêt collectif (art. 1.3.4)",
    O_UBB_HAUTEUR,
    "Hors bande continue, la hauteur ne dépassera pas celle précisée au plan de zonage, mesurée à l'égout (art. 2.1.2)",
    O_UBB_ALIGNEMENT,
    O_UBB_FOND,
    O_UBB_VERTS,
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
};

// Sous-zone UBc, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 127 à 141).
const UBC = {
  sens: "extension des centres urbains, quartiers denses continus (sous-zone UBc)",
  dispositions: {
    "Destinations interdites": UBA.dispositions["Destinations interdites"],
    "Destinations admises sous conditions": UBA.dispositions["Destinations admises sous conditions"],
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "21,5 m à l'égout, sur tout le terrain en l'absence de bande continue (art. 2.1.2)",
    "Implantation par rapport aux voies": `À l'alignement ou à 4 m des voies ou de la limite de l'emprise publique ; ${PISCINES_VOIES} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `En limite ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": `${ASPECT_ANTENNES_PREF} ; enduits des constructions en béton coloré (style Art déco) conservés et restaurés sans peinture ni badigeon (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": `${COMPOSTAGE.charAt(0).toUpperCase()}${COMPOSTAGE.slice(1)} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 21,5 m à l'égout, sauf spécificité locale (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement ou à 4 m des voies ou de la limite de l'emprise publique, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite séparative, sauf spécificité locale (art. 2.1.3.2)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06088": {
      nom: "Nice",
      dispositions: {
        "Destinations admises sous conditions": "commerces de détail sans limite de surface de plancher (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": "opération de plus de 4 logements : 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)",
        "Hauteur": `dans la bande continue, 1,6 fois la largeur actuelle ou future de la voie, 20 m à l'égout et 23,5 m au faîtage, et pas plus haut que le bâtiment mitoyen le moins élevé entre deux constructions mitoyennes ; aucune construction hors bande continue, sauf mention de l'article 2.1.3.2 ; ${DEPASSEMENTS_NICE} (art. 2.1.2)`,
        "Implantation par rapport aux voies": `bande continue de 12 m comptée depuis la limite d'implantation, dépassable pour s'accoler aux pignons voisins, augmentée de 40 cm pour une isolation thermique extérieure ; au droit des limites d'implantation graphiques (emplacement réservé de voirie, trait continu rouge, marge de recul graphique), à défaut au droit des limites de la voie ; retrait admis sur un terrain de 2 000 m² au moins pour une composition d'ensemble ou un raccord aux pignons mitoyens ; ${RECUL_ADMIS} ; dans les reculs induits, ${BALCONS} ; marges de recul en tireté vert à dominante d'espace vert en pleine terre ; ${SURPLOMBS} ; saillies architecturales en surplomb sur un terrain de plus de 2 000 m² ; ${SURPLOMBS_SUITE} ; ${EQUIPEMENTS_TREFONDS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${ACCOLEMENT_PIGNON} ; dans la bande continue, tout bâtiment jusqu'aux limites ; hors bande continue, aucune construction neuve au-dessus du sol, sauf bâtiments accolés à un pignon existant, ascenseurs en façade intégrés, conduits d'extraction encoffrés, débords de toit et balcons de 1,20 m au plus ; unité foncière de plus de 2 000 m² : parties de plus de 6 m à l'égout à 6 m au moins des limites ; ${RECULS_LIMITES_NICE}, locaux techniques des administrations (art. 2.1.3.2)`,
        "Aspect extérieur": "même matériau de façade sur toute la construction (art. 2.2.3) ; capteurs solaires sur les seules toitures-terrasses, terrasses tropéziennes interdites (art. 2.2.4) ; balcons visibles de l'espace public interdits sur les immeubles du XVIIe au début du XXe siècle, sauf restitution ou rééquilibrage de la façade (art. 2.2.5)",
        "Espaces verts et abords": `marges de recul sur voie à dominante d'espace vert en pleine terre, sauf en bordure des viaducs ; espaces libres paysagers ; 1 arbre de haute tige pour 3 places de stationnement à l'air libre ; reculs induits sur voie aménagés en espaces paysagers, hors accès et constructions admises ; arbres remarquables conservés, transplantés ou remplacés par deux arbres dont un de même essence ; ${PLANTATIONS_NICE} (art. 2.4)`,
        "Stationnement": `${VELOS_NICE} (art. 2.5)`,
      },
      obligations: [
        "Une opération de plus de 4 logements comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)",
        "Dans la bande continue de 12 m, la hauteur ne dépassera pas 1,6 fois la largeur de la voie, 20 m à l'égout et 23,5 m au faîtage (art. 2.1.2)",
        "Aucune construction neuve ne s'élèvera au-dessus du sol hors de la bande continue, sauf exceptions de l'article (art. 2.1.3.2)",
        "Les stationnements à l'air libre seront plantés d'un arbre de haute tige pour 3 places (art. 2.4)",
        O_VELOS_NICE,
      ],
    },
    "06033": {
      nom: "Carros",
      dispositions: {
        "Emprise au sol": `${R151_21} (art. 2.1.1)`,
        "Implantation par rapport aux voies": `${R151_21} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${R151_21} (art. 2.1.3.2)`,
        "Espaces verts et abords": `${R151_21} (art. 2.4)`,
        "Stationnement": ST_CARROS,
      },
      obligations: [
        "Les règles d'emprise, d'implantation et d'espaces verts s'appliqueront à chaque lot issu d'une division (art. 2.1.1, 2.1.3 et 2.4)",
        O_ST_CARROS,
      ],
    },
    "06064": {
      nom: "Gattières",
      dispositions: {
        "Emprise au sol": "60 % au plus ; 50 % au plus pour les constructions des services publics ou d'intérêt collectif (art. 2.1.1)",
        "Hauteur": "20 m à l'égout (6 niveaux) et 23 m au faîtage (art. 2.1.2)",
        "Implantation par rapport aux voies": "non réglementée (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "non réglementée (art. 2.1.3.2)",
        "Aspect extérieur": "murs de soutènement de 4,50 m au plus pour la mise en sécurité, la réfection ou le réaménagement des parcs publics de stationnement (art. 2.2.9)",
        "Espaces verts et abords": "10 % au moins du terrain en espaces verts (art. 2.4)",
        "Stationnement": `${ST_GATTIERES} ; opérations de plusieurs lots ou logements : places visiteurs égales à 7 % des places réalisées (art. 2.5)`,
      },
      obligations: [
        "L'emprise au sol des constructions ne dépassera pas 60 %, 50 % pour les constructions des services publics ou d'intérêt collectif (art. 2.1.1)",
        "La hauteur des constructions ne dépassera pas 20 m à l'égout et 23 m au faîtage (art. 2.1.2)",
        "10 % au moins du terrain sera aménagé en espaces verts (art. 2.4)",
        O_ST_GATTIERES,
      ],
    },
    "06114": {
      nom: "Saint-André-de-la-Roche",
      dispositions: {
        "Implantation par rapport aux voies": "non réglementée (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "non réglementée (art. 2.1.3.2)",
        "Stationnement": `${ST_DOUZE}, règle appliquée aussi aux changements de destination vers le logement (art. 2.5)`,
      },
      obligations: [
        "Chaque logement, créé ou issu d'un changement de destination, disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)",
      ],
    },
    ...douzeCommunes(),
    "06046": stationnement("Colomars", ST_COLOMARS, O_ST_COLOMARS),
    "06123": stationnement("Saint-Laurent-du-Var", `${ST_SLV} (art. 2.5)`, O_ST_SLV),
    "06157": stationnement("Vence", ST_VENCE_UBA, O_ST_VENCE),
  },
};

// Sous-zone UBd et ses secteurs : textes partagés.
const L_UBD = `En limite ; retraits précisés aux orientations d'aménagement et de programmation prévalant ; ${PISCINES_LIMITES} (art. 2.1.3.2)`;
const V_UBD = `À l'alignement des voies ou de la limite de l'emprise publique, ou au droit de la limite d'implantation graphique ; règles d'implantation des orientations d'aménagement et de programmation prévalant ; ordonnancement différent admis ; ${PISCINES_VOIES}, sauf à Saint-Laurent-du-Var ; ${COURS_D_EAU}`;
const VOIES_INEGALES = "voies d'inégale largeur : hauteur relative de la voie la plus large reportable sur toutes les bandes continues, sous réserve d'insertion dans le gabarit voisin";

// Sous-zone UBd, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 142 à 160).
const UBD = {
  sens: "extension des centres urbains, quartiers denses continus (sous-zone UBd)",
  dispositions: {
    "Destinations interdites": `Exploitations agricoles et forestières nouvelles et entrepôts, sauf à Nice ; commerces de gros, dépôts de véhicules, garages collectifs, dépôts de matériaux à l'air libre, de ferraille, d'épaves et de démolition que l'article 1.2 n'admet pas, campings et caravanings, habitations légères de loisirs, caravanes isolées, parcs d'attraction, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas ; ${VALLONS_VOIES} ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Commerces de détail de 300 m² de surface de plancher au plus, sans limite à Nice ; artisanat compatible avec la vocation de la zone ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm ; dépôts et déversements de matériaux induits par des mouvements de sol liés à une opération autorisée ; dépôts de matériaux liés aux locaux techniques des administrations de traitement des déchets ; extension des constructions agricoles existantes ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Mixité sociale et fonctionnelle": `${MIXITE_REGLES} ; diversité commerciale : dispositions générales (art. 1.3)`,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Hauteur": "18 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Implantation par rapport aux voies": `${V_UBD} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": L_UBD,
    "Aspect extérieur": `${ASPECT_ANTENNES_PREF} ; enduits des constructions en béton coloré (style Art déco) conservés et restaurés sans peinture ni badigeon (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": `20 % au moins du terrain en espaces verts ; ${TVB_ESPACES_VERTS} ; ${COMPOSTAGE} (art. 2.4)`,
    "Stationnement": "Normes des dispositions générales (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 18 m à l'égout, sauf hauteur précisée au plan de zonage ou spécificité locale (art. 2.1.2)",
    "Les constructions s'implanteront à l'alignement des voies ou de la limite de l'emprise publique, ou au droit de la limite d'implantation graphique (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite séparative, sauf spécificité locale (art. 2.1.3.2)",
    "20 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue, sauf spécificité locale (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
  communes: {
    "06088": {
      nom: "Nice",
      dispositions: {
        "Destinations admises sous conditions": "exploitations agricoles et forestières nouvelles et entrepôts non interdits (art. 1.1.3) ; commerces de détail sans limite de surface ; modification et extension des installations classées de même nature ; création d'installations classées liées aux équipements d'intérêt collectif, au stationnement ou à l'artisanat et au commerce de détail (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": "opération de plus de 4 logements : 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2) ; dans le périmètre des quartiers Est (tireté marron), rez-de-chaussée sur voie destiné pour 60 % au moins de la largeur de façade au commerce, à l'artisanat, à l'entrepôt ou aux équipements d'intérêt collectif, pour les façades de plus de 20 m ; périmètre SR10 : 60 % au plus de la surface de plancher en habitation (art. 1.3.4)",
        "Hauteur": `${DEPASSEMENTS_NICE} (art. 2.1.2)`,
        "Implantation par rapport aux voies": `bande continue de 16 m comptée depuis la limite d'implantation, augmentée de 40 cm pour une isolation thermique extérieure ; ${V_UBB_RECULS} ; ${RETRAIT_PENETRANTES} ; ${SURPLOMBS} ; ${SURPLOMBS_SUITE} ; saillies architecturales en surplomb sur un terrain de plus de 2 000 m² ; ${EQUIPEMENTS_TREFONDS} (art. 2.1.3.1)`,
        "Implantation par rapport aux limites séparatives": `${ACCOLEMENT_PIGNON} ; parties de 6 m au plus à l'égout jusqu'aux limites sur toute l'unité foncière ; unité foncière de moins de 2 000 m² : parties de plus de 6 m à l'égout dans la bande continue ; dans la bande continue, tout bâtiment jusqu'aux limites ; hors bande continue, unité foncière de plus de 2 000 m² : parties de plus de 6 m à l'égout à 6 m au moins des limites, balcons de 1,20 m admis ; ${RECULS_LIMITES_NICE}, infrastructures publiques (art. 2.1.3.2)`,
        "Espaces verts et abords": `${PLANTATIONS_NICE} (art. 2.4)`,
        "Stationnement": `${VELOS_NICE} (art. 2.5)`,
      },
      obligations: [
        "Une opération de plus de 4 logements comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)",
        "Sur une unité foncière de moins de 2 000 m², toute partie de bâtiment de plus de 6 m à l'égout s'implantera dans la bande continue de 16 m (art. 2.1.3.2)",
        "Les espaces verts de pleine terre compteront un arbre de force 20/25 par tranche de 70 m² (art. 2.4)",
        O_VELOS_NICE,
      ],
    },
    "06075": {
      nom: "Levens",
      dispositions: {
        "Destinations interdites": "parcs résidentiels de loisirs, villages de vacances, dépôts et déversements de matériaux de toute nature (art. 1.1.3)",
        "Destinations admises sous conditions": "commerces de détail sans limite de surface de plancher (art. 1.2.4)",
        "Hauteur": "annexes de 3 m au plus ; murs de soutènement de 3,50 m sans remblai, de 1,50 m avec remblai ; hauteur frontale de 20 m au plus (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": "dans une bande de 12 m depuis la limite d'implantation, ordre continu d'une limite latérale à l'autre ; au-delà, en limite ou à une distance au moins égale à la moitié de la hauteur frontale à l'égout, sans être inférieure à 5 m (art. 2.1.3.2)",
        "Aspect extérieur": "article 2.2 non applicable sur le territoire de la commune (art. 2.2)",
        "Espaces verts et abords": "10 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
        "Stationnement": "logements : 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerces et activités de service de 100 à 1 000 m² : 1 place pour 80 m², au-delà de 1 000 m² : 1 place pour 50 m² ; commerces de plus de 1 000 m² : une aire poids lourd de 16,5 m sur 3,5 m par 1 000 m² de surface de plancher (art. 2.5)",
      },
      obligations: [
        "Dans une bande de 12 m depuis la limite d'implantation, les bâtiments s'édifieront en ordre continu d'une limite latérale à l'autre (art. 2.1.3.2)",
        "10 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
        "Un commerce de plus de 1 000 m² disposera d'une aire poids lourd de 16,5 m sur 3,5 m par 1 000 m² de surface de plancher (art. 2.5)",
      ],
    },
    "06123": {
      nom: "Saint-Laurent-du-Var",
      dispositions: {
        "Destinations admises sous conditions": "commerces de détail de 500 m² de surface de plancher au plus, davantage dans une opération d'ensemble couverte par une orientation d'aménagement et de programmation, selon ses besoins (art. 1.2.4)",
        "Mixité sociale et fonctionnelle": "article 33 des dispositions générales applicable : dans un périmètre de mixité sociale, opération de logements de 1 000 m² de surface de plancher ou plus, 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2) ; le long du linéaire du plan de zonage, rez-de-chaussée sur rue sur 20 m de profondeur au moins : changement de destination des commerces de détail, de l'artisanat et de la restauration interdit, activités de service avec accueil de clientèle reconvertibles seulement en commerce, artisanat ou restauration, locaux créés en commerce, artisanat ou restauration, hors locaux des administrations, d'accès et de déchets (art. 1.3.7)",
        "Implantation par rapport aux voies": "dans l'orientation d'aménagement et de programmation du square Benès, à l'alignement ; ailleurs, retrait admis seulement en continuité d'une construction voisine en retrait, ou pour une composition urbaine ou des espaces verts à préserver, recul de 2 à 5 m ; piscines à 5 m au moins de la limite des emprises publiques (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "en ordre continu sur 16 m de profondeur au plus depuis l'alignement ; au-delà, en limite contre des constructions de hauteur équivalente sans baies sur le voisin, sinon à une distance au moins égale à la moitié de la différence d'altitude, sans être inférieure à 4 m ; dans les marges de recul, seulement isolation, balcons, oriels, décors et dispositifs d'énergie renouvelable de 80 cm au plus, constructions de 60 cm au plus au-dessus du sol, clôtures, marquises, auvents de rez-de-chaussée et emmarchements ; extensions en retrait admises si elles suivent l'alignement du bâtiment principal (art. 2.1.3.2)",
        "Aspect extérieur": "modification de l'aspect extérieur et fermeture de balcons, loggias ou vérandas interdites, sauf architecture d'ensemble (art. 2.2.3) ; murs-bahuts de 0,60 m au plus, clôtures pleines admises si le caractère des constructions ou l'occupation l'exige (art. 2.2.9)",
        "Performance énergétique": "bâtiments collectifs de plus de 9 m : niveau BBC amélioré, soit RT 2012 moins 20 % (art. 2.3)",
        "Espaces verts et abords": "proportion d'espaces verts non réglementée, sauf mention des orientations d'aménagement et de programmation (art. 2.4)",
        "Stationnement": `commerces et activités de service de moins de 300 m² : aucune place exigée ; ${ST_SLV} (art. 2.5)`,
      },
      obligations: [
        "Dans un périmètre de mixité sociale, une opération de logements de 1 000 m² de surface de plancher ou plus comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1 (art. 1.3.2)",
        "Dans l'orientation d'aménagement et de programmation du square Benès, les constructions s'implanteront à l'alignement (art. 2.1.3.1)",
        "Les constructions s'implanteront en ordre continu d'une limite latérale à l'autre sur 16 m de profondeur au plus depuis l'alignement (art. 2.1.3.2)",
        "Un bâtiment collectif de plus de 9 m atteindra le niveau BBC amélioré, soit RT 2012 moins 20 % (art. 2.3)",
        O_ST_SLV,
      ],
    },
    "06157": {
      nom: "Vence",
      dispositions: {
        "Destinations admises sous conditions": "commerces de détail de 300 m² de surface de plancher au plus par cellule commerciale (art. 1.2.4)",
        "Emprise au sol": "annexes de 30 m² d'emprise au plus chacune, trois annexes au plus (art. 2.1.1)",
        "Hauteur": "à 18 m à l'égout, un niveau en attique de 3 m au plus admis, en retrait de 3 m au moins du nu des façades sur rue ; équipements d'intérêt collectif et services publics : 18 m au plus à l'égout et en hauteur frontale (art. 2.1.2)",
        "Implantation par rapport aux limites séparatives": "non réglementée (art. 2.1.3.2)",
        "Espaces verts et abords": "10 % au moins du terrain en espaces verts (art. 2.4)",
        "Stationnement": "logements : 1 place par logement de moins de 60 m² de surface de plancher, 2 places à partir de 60 m² ; commerces : 1 place pour 80 m² ; restaurants : 1 place pour 40 m² ; deux-roues motorisés : 1 place pour 6 logements ; vélos : 0,75 m² par logement de moins de 60 m², 1,50 m² à partir de 60 m², rangements superposés ou râteliers muraux admis (art. 2.5)",
      },
      obligations: [
        "L'attique admis au-dessus de 18 m à l'égout sera en retrait de 3 m au moins des façades sur rue (art. 2.1.2)",
        "10 % au moins du terrain sera aménagé en espaces verts (art. 2.4)",
        O_ST_VENCE,
      ],
    },
    "06011": {
      nom: "Beaulieu-sur-Mer",
      dispositions: {
        "Implantation par rapport aux voies": "implantation des garages non réglementée le long des voies publiques et des routes métropolitaines (art. 2.1.3.1)",
        "Implantation par rapport aux limites séparatives": "garages admis sur les limites séparatives (art. 2.1.3.2)",
        "Aspect extérieur": "annexes accolées à la construction principale et dans ses matériaux, sauf impossibilité technique démontrée (art. 2.2.2) ; pergolas et piscines en toiture interdites (art. 2.2.4)",
        "Stationnement": "extensions dans le volume existant : 1 place à partir de 80 m² de surface de plancher créée (art. 2.5)",
      },
      obligations: [
        "Les annexes seront accolées à la construction principale et réalisées dans ses matériaux, sauf impossibilité technique démontrée (art. 2.2.2)",
        "Une extension dans le volume existant créant 80 m² de surface de plancher ou plus disposera d'une place de stationnement (art. 2.5)",
      ],
    },
    ...douzeCommunes(),
    "06114": stationnement("Saint-André-de-la-Roche", `${ST_DOUZE} (art. 2.5)`, O_ST_DOUZE),
    "06033": stationnement("Carros", ST_CARROS, O_ST_CARROS),
    "06046": stationnement("Colomars", ST_COLOMARS, O_ST_COLOMARS),
    "06064": stationnement("Gattières", `${ST_GATTIERES} (art. 2.5)`, O_ST_GATTIERES),
  },
};

// Secteur UBd1, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 142 à 160).
const UBD1 = {
  ...UBD,
  sens: "extension des centres urbains, quartiers denses continus (secteur UBd1)",
  dispositions: {
    ...UBD.dispositions,
    "Hauteur": `Dans la bande continue : 1,6 fois la largeur actuelle ou future de la voie ou de l'emprise publique, 18,5 m à l'égout, 6 niveaux (R+5) et 22 m au faîtage, faîtage à 3,50 m au plus au-dessus de l'égout principal ; bâtiments à rez-de-chaussée de plus de 5 m sous plafond : dépassement de 1 m au plus sur 30 % de l'unité foncière ; ${VOIES_INEGALES} ; hors bande continue, hauteur mesurée depuis le terrain naturel ou excavé : hauteur de la bande continue sans limite de 1,6 fois la voie sur une unité foncière de plus de 2 000 m², 6 m à l'égout sur une unité foncière de moins de 2 000 m², 10 m à l'égout pour les constructions d'enseignement et de sport des services publics ou d'intérêt collectif ; règles non applicables en cas de hauteur précisée au plan de zonage (art. 2.1.2)`,
    "Implantation par rapport aux voies": `${V_UBD} ; à défaut de limite graphique, au droit des limites de la voie ; retrait admis sur un terrain de 2 000 m² au moins pour une composition d'ensemble ou un raccord aux pignons mitoyens ; ${RECUL_ADMIS} ; entre la voie et la limite d'implantation, accès, parkings enterrés, équipements techniques et aménagements paysagers de 2,50 m au plus au-dessus du terrain naturel (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `En limite ; constructions d'enseignement et de sport des services publics ou d'intérêt collectif : accolement à un mur pignon existant sans limite de hauteur sur toute l'unité foncière, parties de 10 m au plus à l'égout jusqu'aux limites ; unité foncière de moins de 2 000 m² : parties de plus de 10 m à l'égout des constructions d'intérêt collectif et services publics dans la bande continue ; retraits précisés aux orientations d'aménagement et de programmation prévalant ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Stationnement": "Normes des dispositions générales ; logements : 1 place pour 30 m² de surface de plancher (art. 2.5)",
  },
  obligations: [
    O_OAP,
    "Dans la bande continue, la hauteur ne dépassera pas 1,6 fois la largeur de la voie, 18,5 m à l'égout, 6 niveaux et 22 m au faîtage (art. 2.1.2)",
    "Hors bande continue, sur une unité foncière de moins de 2 000 m², la hauteur ne dépassera pas 6 m à l'égout, 10 m pour les équipements d'enseignement et de sport (art. 2.1.2)",
    "Les bâtiments s'implanteront au droit des limites d'implantation graphiques, à défaut au droit des limites de la voie, sauf retrait admis par l'article (art. 2.1.3.1)",
    "Les logements disposeront d'une place de stationnement pour 30 m² de surface de plancher (art. 2.5)",
    "20 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
};

// Secteur UBd2, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 142 à 160).
const UBD2 = {
  ...UBD,
  sens: "extension des centres urbains, quartiers denses continus (secteur UBd2)",
  dispositions: {
    ...UBD.dispositions,
    "Hauteur": `18 m à l'égout, sauf hauteur précisée au plan de zonage ; ${VOIES_INEGALES} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `${V_UBD} ; bâtiments au droit ou en retrait des limites de la voie, des emprises publiques ou des limites d'implantation graphiques (emplacement réservé de voirie, trait continu rouge, marge de recul graphique) (art. 2.1.3.1)`,
    "Espaces verts et abords": `20 % au moins du terrain en espaces verts, dont la moitié en pleine terre ; ${TVB_ESPACES_VERTS} ; marges de recul sur voie à dominante d'espace vert en pleine terre, sauf en bordure des viaducs ; espaces libres paysagers ; 1 arbre de haute tige pour 3 places de stationnement à l'air libre ; reculs induits sur voie aménagés en espaces paysagers, hors accès et constructions admises ; arbres remarquables conservés, transplantés ou remplacés par deux arbres dont un de même essence ; ${COMPOSTAGE} (art. 2.4)`,
  },
  obligations: [
    O_OAP,
    "La hauteur des constructions ne dépassera pas 18 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les bâtiments s'implanteront au droit ou en retrait des limites de la voie ou des limites d'implantation graphiques (art. 2.1.3.1)",
    "20 % au moins du terrain sera aménagé en espaces verts, dont la moitié en pleine terre (art. 2.4)",
    "Les stationnements à l'air libre seront plantés d'un arbre de haute tige pour 3 places (art. 2.4)",
    O_COMPOSTAGE,
    O_PLUVIAL,
  ],
};

export const ZONES = {
  UBa: UBA, UBb: UBB, UBb1: UBB1, UBb2: UBB2, UBb3: UBB3, UBb4: UBB4, UBb5: UBB5, UBb6: UBB6, UBb7: UBB7,
  UBb8: UBB8, UBb9: UBB9, UBc: UBC, UBd: UBD, UBd1: UBD1, UBd2: UBD2,
};
