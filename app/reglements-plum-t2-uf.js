// Règlement écrit du PLUm, tome 2 : fiches des secteurs de la zone UF (zones pavillonnaires) UFa1 à UFa4, UFb1,
// UFb3, UFb5, UFb6, UFb8, UFb9, UFc2 à UFc6 et UFd1 à UFd3, rédigées comme celles de app/reglements-plum.js
// (modèle et usage : app/reglements.js). UFb2, UFb4, UFb7 et UFc1 ont leur fiche dans app/reglements-plum.js.
// Au plan de zonage, la zone UF n'existe qu'en secteurs numérotés : chaque sous-zone (UFa, UFb, UFc, UFd) est une
// base non exportée, et chaque secteur, qui a son propre chapitre au tome 2 (UFd excepté, un seul chapitre pour
// ses trois secteurs), y ajoute ses règles et les spécificités locales de son chapitre.

import {
  RISQUES_ET_BRUIT, CONDITIONS_RISQUES_ET_BRUIT, NAPPE_DU_VAR, MIXITE, COURS_D_EAU, TOITURES_TERRASSES, CLIMATISEURS, CLOTURES, EQUIPEMENTS_HORS_2_2, O_OAP, O_COMPOSTAGE, O_PLUVIAL,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06011": "Beaulieu-sur-Mer", "06020": "La Bollène-Vésubie", "06021": "Bonson", "06025": "Le Broc",
  "06032": "Cap-d'Ail", "06033": "Carros", "06034": "Castagniers", "06046": "Colomars", "06059": "Èze", "06060": "Falicon",
  "06064": "Gattières", "06065": "La Gaude", "06066": "Gilette", "06072": "Ilonse", "06073": "Isola", "06075": "Levens",
  "06088": "Nice", "06102": "Rimplas", "06103": "Roquebillière", "06109": "La Roquette-sur-Var", "06111": "Roure",
  "06114": "Saint-André-de-la-Roche", "06117": "Saint-Blaise", "06120": "Saint-Étienne-de-Tinée", "06121": "Saint-Jean-Cap-Ferrat",
  "06122": "Saint-Jeannet", "06123": "Saint-Laurent-du-Var", "06127": "Saint-Martin-Vésubie", "06144": "La Tour",
  "06147": "Tourrette-Levens", "06149": "La Trinité", "06153": "Valdeblore", "06157": "Vence", "06159": "Villefranche-sur-Mer",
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

/** Ajout de spécificités locales : codes INSEE, dispositions par sujet, obligations. */
const loc = (codes, dispositions, obligations = []) => [codes, { dispositions, obligations }];

// Textes propres à la zone UF du tome 2.
const VOIES_VALLONS = "affouillements de plus de 3 m sur 20 m en bordure des voies repérées par une bande de couleur ; le long des vallons repérés au plan de zonage, toute construction ou installation dans la zone non aedificandi de 2,50 m de part et d'autre de l'axe, même couvert";
const interdits = ({ entrepots = "entrepôts, industries", campings = "campings et caravanings", voiesVallons = false, ajout = "" } = {}) =>
  `Commerces de gros, ${entrepots}, dépôts de véhicules, garages collectifs, dépôts et déversements de matériaux à l'air libre, dépôts de ferraille, d'épaves et de matériaux de démolition que l'article 1.2 n'admet pas, ${campings}, habitations légères de loisirs, caravanes isolées, parcs d'attraction, parcs résidentiels de loisir, terrains de sports motorisés, carrières, affouillements et exhaussements non liés à une opération autorisée, installations classées que l'article 1.2 n'admet pas${ajout}${voiesVallons ? ` ; ${VOIES_VALLONS}` : ""} ; ${RISQUES_ET_BRUIT} (art. 1.1)`;
const ADMIS_DEBUT = "Commerces de détail de 500 m² de surface de plancher au plus ; artisanat compatible avec la vocation de la zone ; constructions agricoles sans bâtiment générant de périmètre de réciprocité ; installations classées sans nuisances pour le voisinage et intégrées à l'environnement urbain ; destinations compatibles avec les orientations d'aménagement et de programmation du PLUm";
const admis = (depots = "dépôts et déversements de matériaux induits par une opération autorisée dans la zone") =>
  `${ADMIS_DEBUT} ; ${depots} ; dépôts de matériaux liés au service de traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`;
const ADMIS = admis();
const HAUTEUR_PLAN = "règle sans effet là où le plan de zonage précise une hauteur";
const piscinesVoies = (d, sauf = "") => `piscines à ${d} m au moins de la limite des emprises publiques, comptés depuis le bassin${sauf}`;
const PISCINES_LIMITES = "piscines à 3 m au moins des limites séparatives, comptés depuis le bassin";
const annexesLimite = (sauf = "") => `annexes admises en limite si leur hauteur à l'égout ne dépasse pas 2,50 m, sur 5 m linéaires de façade au plus${sauf}`;
const TECHNIQUES_1M = "installations techniques en toiture de 1 m au plus, hors antennes et édicules d'ascenseur";
const TECHNIQUES_1M_ARMOIRES = "installations techniques en toiture de 1 m au plus, hors antennes, armoires techniques associées et édicules d'ascenseur";
const VOLETS_HAUT_PAYS = "volets pleins à écharpe interdits, sauf pour les constructions vernaculaires des communes du Haut-Pays";
const aspect = ({ armoires = false, hautPays = false } = {}) =>
  `${TOITURES_TERRASSES} ; ${armoires ? TECHNIQUES_1M_ARMOIRES : TECHNIQUES_1M} ; ${CLIMATISEURS}${hautPays ? ` ; ${VOLETS_HAUT_PAYS}` : ""} ; ${CLOTURES} (art. 2.2 et cahier de prescriptions architecturales)`;
const TVB_5 = "pourcentage augmenté de 5 % dans la trame verte et bleue, où 60 % des espaces verts seront en pleine terre";
const COMPOSTAGE = "dispositif de compostage pour toute construction d'habitation ou produisant des ordures ménagères fermentescibles";
const espacesVerts = (regle) => `${regle} ; ${TVB_5} ; ${COMPOSTAGE} (art. 2.4)`;
const SANS_POURCENTAGE = "Le chapitre ne fixe pas de pourcentage général d'espaces verts, seulement sa majoration dans la trame verte et bleue";
const O_SANS_POURCENTAGE = "Dans la trame verte et bleue, 60 % des espaces verts seront traités en pleine terre (art. 2.4)";
const STATIONNEMENT_DG = "Normes des dispositions générales (art. 2.5)";

/** Obligations d'un secteur : celles de la sous-zone autour des obligations propres. */
const obligations = (...propres) => [O_OAP, ...propres, O_COMPOSTAGE, O_PLUVIAL];

// Spécificités locales récurrentes.
const r151 = (art) => `par exception à l'article R. 151-21 du code de l'urbanisme, règle appliquée aux lots issus de divisions (art. ${art})`;
const ACCOLEES = "annexes accolées à la construction principale, sauf impossibilité technique démontrée (art. 2.2.2)";
const O_ACCOLEES = "Les annexes seront accolées à la construction principale, sauf impossibilité technique démontrée (art. 2.2.2)";
const frontale = (h) => `en outre, hauteur frontale limitée à ${h} m (art. 2.1.2)`;
const oFrontale = (h) => `La hauteur frontale des constructions ne dépassera pas ${h} m (art. 2.1.2)`;
const nicehauteur = (h) => `constructions nouvelles de ${h} m à l'égout au plus ; surélévation de l'existant jusqu'à ${h} m à l'égout du toit projeté ; niveau habitable supplémentaire sur une construction existante admis jusqu'à ${h} m à l'égout du toit projeté, ou sans limite de hauteur s'il est compris dans le volume d'habitation existant (art. 2.1.2)`;
const NICE_PAILLON = "en plus des limites d'implantation graphiques, retrait des volumes destinés à l'habitat de 10 m en bordure de la pénétrante du Paillon et de l'autoroute A8, de 8 m en bordure de leurs bretelles d'accès et de 5 m en bordure de la voie Pierre Mathis et de ses accès, hors annexes";
const niceVoies = (soutenement = "2", paillon = false) =>
  `implantation au droit ou en retrait des limites d'implantation et des marges de recul graphiques${paillon ? ` ; ${NICE_PAILLON}` : ""} ; en l'absence de polygone d'implantation, admis dans les reculs induits : restauration de l'existant et surélévation d'un niveau au plus, débords de toiture de 1 m au plus, stationnement en sous-sol, garages couverts et plantés et stationnement en contre-haut des voies, stationnement en contrebas sans dépasser le niveau de la voie ni excaver de plus de 1 m, accès limités au strict minimum, murs de soutènement de moins de ${soutenement} m (sans limite pour reconstituer le terrain ou réaliser les accès), bassins pluviaux enterrés, aires de conteneurs à ordures végétalisées, locaux techniques des administrations, infrastructures de voirie, ouvrages de séparation, escaliers non fermés limités au minimum (art. 2.1.3.1)`;
const niceLimites = (soutenement = "2") =>
  `en l'absence de polygone d'implantation, admis dans les reculs induits : débords de toiture de 1 m au plus, travaux sans augmentation de volume, escaliers de secours et ascenseurs ajoutés à l'existant, locaux techniques des administrations, stationnement sous le terrain naturel, accès limités au minimum, murs de soutènement de moins de ${soutenement} m (sans limite pour reconstituer le terrain ou réaliser les accès), bassins pluviaux enterrés, travaux de mise en valeur des bâtiments protégés (art. L.151-19), aires de conteneurs à ordures, ouvrages de séparation, escaliers non fermés limités au minimum (art. 2.1.3.2)`;
const NICE_ARBRES = "espaces verts de pleine terre plantés d'un arbre de force 20/25 par tranche de 70 m², toute tranche entamée de 50 m² au moins comptant, sauf impossibilité dûment démontrée (art. 2.4)";
const O_NICE_ARBRES = "Les espaces verts de pleine terre seront plantés d'un arbre de force 20/25 par tranche de 70 m² (art. 2.4)";
const NICE_T1_T2 = "opération de plus de 4 logements : 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const O_NICE_T1_T2 = "Une opération de plus de 4 logements comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const EZE_RECULS = "admis dans les reculs induits : aires de stationnement à l'air libre ou en toiture et stationnement en contrebas des voies, sans dépasser le niveau de la voie ni excaver de plus de 1 m, accès et leurs dalles limités au strict minimum sans remettre en cause la dominante d'espaces verts, murs de soutènement, sans limite de hauteur pour reconstituer le terrain existant et, pour les accès ou stationnements créés, de 3 m au plus avec 1,5 m entre deux murs (art. 2.1.3.1)";
const EZE_BALCONS = "balcons de 1,20 m de saillie au plus, sur 2/3 de la longueur de la façade au plus, balcons filants interdits ; pour les architectures contemporaines ou modernes, règle des 2/3 non applicable et balcons filants autorisés (art. 2.2.3)";
const SLV_EXISTANT = "extension, reconstruction, surélévation ou changement de destination d'une construction existante implantée avec des retraits différents : implantation différente admise sans gêne pour la sécurité publique et avec une bonne intégration dans le paysage urbain";
const SLV_ENTRE_BATIMENTS = "bâtiments d'une même propriété à 10 m au moins les uns des autres, 5 m pour les équipements collectifs et les annexes ; recul non exigé pour une annexe de 30 m² d'emprise et 3 m à l'égout au plus, les constructions enterrées, les rampes de parking, accès, escaliers, murets et clôtures (art. 2.1.3.3)";
const O_SLV_ENTRE_BATIMENTS = "Les bâtiments d'une même propriété seront à 10 m au moins les uns des autres, 5 m pour les équipements collectifs et les annexes (art. 2.1.3.3)";
const SAR_ENTRE_BATIMENTS = "bâtiments d'une même unité foncière, hors annexes, à 10 m au moins les uns des autres (art. 2.1.3.3)";
const O_SAR_ENTRE_BATIMENTS = "Les bâtiments d'une même unité foncière, hors annexes, seront à 10 m au moins les uns des autres (art. 2.1.3.3)";
const SAR_ANNEXES_12 = "emprise au sol des annexes et abris de jardin non incorporés au volume principal limitée à 12 m² chacun et à 60 m² en tout sur l'unité foncière";
const SJ_COMMERCE = "commerce de détail admis jusqu'à 250 m², en rez-de-chaussée (art. 1.2.4)";
const SJ_TOITURES = "toitures-terrasses interdites, sauf exceptions du cahier de prescriptions architecturales (art. 2.2.4)";
const SJ_CLOTURES = "murs-bahuts de 0,70 m au plus ; plages minérales des piscines pouvant être réduites au strict minimum (art. 2.2.9 et 2.2.10)";
const VAL_HOTEL = "changement de destination des hôtels et autres hébergements touristiques (art. 1.1.3)";
const VAL_ASPECT = "abris de jardin intégrés au volume principal ou au garage s'il en est dissocié, ou, si le garage est attenant, intégrés au volume ou implantés en limites séparatives ; balcons de 1 m de profondeur au plus (art. 2.2.2 et 2.2.3)";
const SJCF_ASPECT = "balcons de 1,50 m de profondeur au plus ; menuiseries (volets, persiennes, fenêtres, portes, portillons) de préférence en bois (art. 2.2.3 et 2.2.5)";
const SEDT_CHANGEMENT = "changement de destination des hôtels, autres hébergements touristiques, de l'artisanat et du commerce de détail (art. 1.1.3)";
const LA_GAUDE_ANNEXE = "emprise au sol de chaque annexe limitée à 40 m² (art. 2.1.1)";
const LA_GAUDE_ANNEXE_HAUTEUR = "en outre, hauteur frontale des annexes limitée à 4 m (art. 2.1.2)";
const laGaudeVoies = (d) => `constructions à ${d} m (2 m pour les piscines) de la limite d'emprise publique des voies ou de la marge de recul graphique, la règle des piscines de la zone ne s'appliquant pas (art. 2.1.3.1)`;
const LA_GAUDE_GARAGES = "garages de 30 m² d'emprise au sol au plus, accolés aux habitations, admis jusqu'en limites séparatives sur 7 m linéaires de façade au plus (art. 2.1.3.2)";
const SOUTENEMENTS_FRONTALE = "hauteur apparente des murs de soutènement comprise dans la hauteur frontale s'ils sont à moins de 4 m du pied de la façade la plus basse, sauf murs de moins de 2 m ou bordant une voie extérieure au terrain";
const CARROS_COURS_D_EAU = "dans les cours d'eau de la trame verte et bleue, recul de 10 m de l'axe et de 5 m des berges";

// Spécificités locales de stationnement (art. 2.5), communes à la plupart des chapitres.
const G60 = ["06065", "06060", "06066", "06109", "06025", "06114", "06117", "06147", "06006", "06021", "06034", "06122"];
const ST_GROUPE_60 = "véhicules légers : logements, 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerce et activités de service, 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_GROUPE_60 = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
const ST_SAR_CHANGEMENT = "règle des logements applicable aussi aux changements de destination vers le logement (art. 2.5)";
const ST_SJ_VISITEURS = "opérations de plusieurs lots ou logements : 1 place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)";
const O_ST_SJ_VISITEURS = "Une opération de plusieurs lots ou logements comptera une place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)";
const ST_CARROS = "logements : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_CARROS = "Chaque logement disposera de 2 places de stationnement au moins (art. 2.5)";
const ST_COLOMARS = "logements : 1 place par logement plus 1 place par tranche entamée de 50 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)";
const O_ST_COLOMARS = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 50 m² de surface de plancher (art. 2.5)";
const ST_GATTIERES = "bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher ; logements : 1 place par tranche entamée de 60 m², 2 places de 60 à 120 m², 3 places de 120 à 180 m², au-delà de 180 m² 1 place par logement plus 1 place par tranche entamée de 60 m², 1 place par logement au moins en tout état de cause";
const O_ST_GATTIERES = "Le nombre de places de stationnement ne sera jamais inférieur à une place par logement (art. 2.5)";
const ST_GATTIERES_7 = "opérations de plusieurs lots ou logements : places visiteurs égales à 7 % des places réalisées";
const ST_SLV = "logements : 2 places au moins par logement, plus 1 place visiteur par tranche de 5 lots ou 5 logements, hors logements locatifs sociaux ; vélos : local de 2 m² par logement à l'intérieur du périmètre vélo, de 1 m² à l'extérieur (art. 2.5)";
const O_ST_SLV = "Chaque logement disposera de 2 places de stationnement au moins, plus une place visiteur par tranche de 5 lots ou 5 logements hors logements locatifs sociaux (art. 2.5)";
const stVence = (seuil) => `logements : 1 place par logement de moins de ${seuil} m² de surface de plancher, 2 places par logement de ${seuil} m² ou plus, 2 places au plus par logement ; bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires (art. 2.5)`;
const oStVence = (seuil) => `Chaque logement de ${seuil} m² de surface de plancher ou plus disposera de 2 places de stationnement, les autres d'une place (art. 2.5)`;
// UFb8 (p. 341) : « inférieur à 60 m² » et « supérieur à 60 m² », le logement de 60 m² exactement n'est pas visé.
const ST_VENCE_UFB8 = "logements : 1 place par logement de moins de 60 m², 2 places par logement de plus de 60 m², 2 places au plus par logement ; bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires (art. 2.5)";
const O_ST_VENCE_UFB8 = "Chaque logement de plus de 60 m² disposera de 2 places de stationnement, ceux de moins de 60 m² d'une place (art. 2.5)";
const ST_NICE_VELOS = "vélos : 1 place par habitation destinée à l'hébergement, 2 places par habitation destinée au logement (art. 2.5)";
const O_ST_NICE_VELOS = "Le projet comptera 2 places de stationnement vélo par logement et 1 par hébergement (art. 2.5)";

/**
 * Ajouts de stationnement des communes citées à l'article 2.5 : groupe des communes à 1 place par logement plus
 * 1 par tranche de 60 m², Carros, Colomars, Gattières (visiteurs à 7 % ou non), Saint-Laurent-du-Var, Vence (seuil
 * de surface), et selon le chapitre Saint-André-de-la-Roche (changements de destination), Saint-Jeannet
 * (visiteurs), Nice (vélos).
 */
const stationnement = ({ groupe = G60, vence = 60, gattieres7 = false, sar = false, sj = false, nice = false, colomars = [ST_COLOMARS, O_ST_COLOMARS] } = {}) => [
  loc(groupe, { "Stationnement": ST_GROUPE_60 }, [O_ST_GROUPE_60]),
  ...(sar ? [loc(["06114"], { "Stationnement": ST_SAR_CHANGEMENT })] : []),
  ...(sj ? [loc(["06122"], { "Stationnement": ST_SJ_VISITEURS }, [O_ST_SJ_VISITEURS])] : []),
  loc(["06033"], { "Stationnement": ST_CARROS }, [O_ST_CARROS]),
  loc(["06046"], { "Stationnement": colomars[0] }, [colomars[1]]),
  loc(["06064"], { "Stationnement": `${ST_GATTIERES}${gattieres7 ? ` ; ${ST_GATTIERES_7}` : ""} (art. 2.5)` }, [O_ST_GATTIERES]),
  loc(["06123"], { "Stationnement": ST_SLV }, [O_ST_SLV]),
  loc(["06157"], { "Stationnement": Array.isArray(vence) ? vence[0] : stVence(vence) }, [Array.isArray(vence) ? vence[1] : oStVence(vence)]),
  ...(nice ? [loc(["06088"], { "Stationnement": ST_NICE_VELOS }, [O_ST_NICE_VELOS])] : []),
];

// Sous-zone UFa, zone pavillonnaire dense (tome 2, pages PDF 184 à 232) : base des secteurs UFa1 à UFa4, non exportée.
const UFA = {
  sens: "zones pavillonnaires, zone pavillonnaire dense (sous-zone UFa)",
  dispositions: {
    "Destinations interdites": interdits(),
    "Destinations admises sous conditions": ADMIS,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Aspect extérieur": aspect(),
    "Stationnement": STATIONNEMENT_DG,
  },
  obligations: obligations(),
  communes: {},
};

// Secteur UFa1, zones pavillonnaires, zone pavillonnaire dense (tome 2, pages PDF 184 à 193).
const UFA1 = {
  ...UFA,
  sens: "zones pavillonnaires, zone pavillonnaire dense (secteur UFa1)",
  dispositions: {
    ...UFA.dispositions,
    "Destinations interdites": interdits({ entrepots: "entrepôts et industries (sauf à Roquebillière)" }),
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Hauteur": `9 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 6 m au moins de la limite d'emprise publique des voies ; ${piscinesVoies(2)} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 4 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite()} (art. 2.1.3.2)`,
    "Espaces verts et abords": espacesVerts("25 % au moins du terrain en espaces verts"),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 6 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 4 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "25 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
  ),
  communes: communes(
    loc(["06103"], {
      "Destinations interdites": "hôtels également interdits ; entrepôts et industries non interdits, la liste de la zone les exceptant à Roquebillière (art. 1.1.3)",
      "Aspect extérieur": ACCOLEES,
    }, [O_ACCOLEES]),
    loc(["06020"], {
      "Destinations admises sous conditions": "dans la zone non aedificandi du plan de zonage, toute construction interdite, sauf compatibilité démontrée avec l'aléa mouvement de terrain, sans aggraver les risques ni en créer de nouveaux (art. 1.2.4)",
    }, ["Dans la zone non aedificandi du plan de zonage, aucune construction ne sera édifiée sans démonstration de sa compatibilité avec l'aléa mouvement de terrain (art. 1.2.4)"]),
    loc(["06059"], { "Hauteur": frontale("10,5") }, [oFrontale("10,5")]),
    loc(["06064"], {
      "Hauteur": frontale("10,5"),
      "Aspect extérieur": "annexes incorporées aux constructions principales et réalisées dans les mêmes matériaux ; toitures-terrasses interdites (art. 2.2.2 et 2.2.4)",
    }, [oFrontale("10,5"), "Les annexes seront incorporées aux constructions principales et réalisées dans les mêmes matériaux (art. 2.2.2)"]),
    loc(["06111"], { "Implantation par rapport aux limites séparatives": "implantation en limites séparatives également admise (art. 2.1.3.2)" }),
    ...stationnement({ gattieres7: true }),
  ),
};

// Secteur UFa2, zones pavillonnaires, zone pavillonnaire dense (tome 2, pages PDF 194 à 207).
const UFA2 = {
  ...UFA,
  sens: "zones pavillonnaires, zone pavillonnaire dense (secteur UFa2)",
  dispositions: {
    ...UFA.dispositions,
    "Destinations interdites": interdits({ voiesVallons: true }),
    "Emprise au sol": "30 % au plus ; 50 % pour les équipements d'intérêt collectif et services publics (art. 2.1.1)",
    "Hauteur": `9 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; 10 m au moins de la limite de l'emprise publique de l'autoroute A8 ; 35 m au moins de celle de la RM6202 ; 9 m au moins de l'axe des RM14, 614 et 1114 (sauf à Saint-Jeannet) ; ${piscinesVoies(3)} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `Sur une ou deux limites séparatives, ou en retrait d'au moins H/2 avec 5 m au minimum (H = hauteur à l'égout) ; ${PISCINES_LIMITES} (art. 2.1.3.2)`,
    "Aspect extérieur": aspect({ armoires: true }),
    "Espaces verts et abords": espacesVerts("40 % au moins du terrain en espaces verts"),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 30 %, 50 % pour les équipements d'intérêt collectif et services publics, sauf spécificité locale (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies, 10 m de l'A8, 35 m de la RM6202 et 9 m de l'axe des RM14, 614 et 1114 (art. 2.1.3.1)",
    "Les constructions s'implanteront sur une ou deux limites séparatives, ou en retrait d'au moins H/2 avec 5 m au minimum, H étant la hauteur à l'égout (art. 2.1.3.2)",
    "40 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
  ),
  communes: communes(
    loc(["06059"], {
      "Destinations interdites": "tous usages, affectations, destinations et sous-destinations autres que l'habitat (art. 1.1.3)",
      "Implantation par rapport aux voies": EZE_RECULS,
      "Aspect extérieur": EZE_BALCONS,
    }, ["Seul l'habitat sera admis (art. 1.1.3)"]),
    loc(["06075"], {
      "Destinations interdites": "également interdits : camping-cars, villages de vacances, dépôts et déversements de matériaux de toute nature (art. 1.1.3)",
      "Emprise au sol": `35 % au plus ; ${r151("2.1.1")}`,
      "Hauteur": "en outre, hauteur frontale limitée à 11 m ; hauteur à l'égout des annexes fixée à 3 m (art. 2.1.2)",
      "Implantation par rapport aux limites séparatives": "constructions en retrait des limites séparatives, hors annexes admises en limite avec 2,50 m au plus à l'égout sur 7 m linéaires de façade au plus ; constructions existantes à 4 m au moins des limites modifiables en volume sans changer leur emprise au sol (art. 2.1.3.2)",
      "Aspect extérieur": "murs de soutènement de 3,50 m au plus sans remblais et de 1,50 m au plus avec remblais (art. 2.2.8)",
      "Espaces verts et abords": `35 % au moins du terrain en espaces verts de pleine terre ; ${r151("2.4")}`,
      "Stationnement": "logements : 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerces et activités de service de 100 à 1 000 m² et de plus de 1 000 m² de surface de plancher : 1 place pour 50 m² (art. 2.5)",
    }, [
      "L'emprise au sol des constructions ne dépassera pas 35 % (art. 2.1.1)",
      oFrontale("11"),
      "Les constructions s'implanteront en retrait des limites séparatives, hors annexes (art. 2.1.3.2)",
      "35 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
    ]),
    loc(["06120"], {
      "Destinations interdites": `${SEDT_CHANGEMENT.replace(" (art. 1.1.3)", "")} ; dans les parcelles dont une construction est identifiée en violet, tout ce que l'article 1.2 n'admet pas (art. 1.1.3)`,
      "Destinations admises sous conditions": "dans les parcelles dont une construction est identifiée en violet, seuls les hôtels et, en rez-de-chaussée, les commerces et activités de service hors commerce de gros (art. 1.2.4)",
      "Implantation par rapport aux limites séparatives": "à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    }, ["Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)"]),
    loc(["06122"], {
      "Destinations admises sous conditions": SJ_COMMERCE,
      "Implantation par rapport aux voies": "le recul de 9 m de l'axe des RM14, 614 et 1114 ne s'applique pas (art. 2.1.3.1)",
      "Implantation par rapport aux limites séparatives": "à 5 m au moins des limites séparatives (art. 2.1.3.2)",
      "Aspect extérieur": SJ_CLOTURES,
    }, ["Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)"]),
    loc(["06088"], {
      "Mixité sociale et fonctionnelle": NICE_T1_T2,
      "Hauteur": nicehauteur("9"),
      "Implantation par rapport aux voies": niceVoies("2"),
      "Implantation par rapport aux limites séparatives": niceLimites("2"),
      "Espaces verts et abords": NICE_ARBRES,
    }, [O_NICE_T1_T2, O_NICE_ARBRES]),
    loc(["06064", "06020"], { "Hauteur": "en outre, hauteur frontale limitée à 11 m et hauteur au faîtage à 12,50 m (art. 2.1.2)" }, ["La hauteur frontale des constructions ne dépassera pas 11 m, ni 12,50 m au faîtage (art. 2.1.2)"]),
    loc(["06114"], {
      "Hauteur": "en outre, hauteur frontale limitée à 12 m ; hauteur à l'égout des annexes fixée à 3 m (art. 2.1.2)",
      "Implantation par rapport aux voies": "à 4 m au moins de la limite d'emprise des voies privées et des sentiers piétonniers et cycles (art. 2.1.3.1)",
      "Implantation par rapport aux limites séparatives": SAR_ENTRE_BATIMENTS,
    }, [oFrontale("12"), O_SAR_ENTRE_BATIMENTS]),
    loc(["06157"], {
      "Hauteur": "équipements d'intérêt collectif et services publics : hauteur à l'égout et hauteur frontale de 18 m au plus (art. 2.1.2)",
      "Espaces verts et abords": "50 % au moins du terrain en espaces verts (art. 2.4)",
    }, ["50 % au moins du terrain sera aménagé en espaces verts (art. 2.4)"]),
    loc(["06006"], {
      "Implantation par rapport aux voies": "à 6 m au moins de la limite d'emprise des voies privées et à 4 m au moins de celle des sentiers piétonniers et cycles (art. 2.1.3.1)",
      "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2)`,
    }),
    loc(["06103"], { "Aspect extérieur": ACCOLEES }, [O_ACCOLEES]),
    loc(["06123"], { "Espaces verts et abords": "35 % au moins du terrain en espaces verts de pleine terre (art. 2.4)" }, ["35 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    ...stationnement({ sar: true, sj: true, nice: true }),
  ),
};

// Secteur UFa3, zones pavillonnaires, zone pavillonnaire dense (tome 2, pages PDF 208 à 221).
const UFA3 = {
  ...UFA,
  sens: "zones pavillonnaires, zone pavillonnaire dense (secteur UFa3)",
  dispositions: {
    ...UFA.dispositions,
    "Destinations interdites": interdits({ voiesVallons: true }),
    "Emprise au sol": "20 % au plus ; 60 % pour les équipements d'intérêt collectif et services publics (art. 2.1.1)",
    "Hauteur": `9 m à l'égout au plus ; 12 m à l'égout pour les équipements d'intérêt collectif et services publics ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; ${piscinesVoies(2)} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 3 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite(", sauf à Nice")} (art. 2.1.3.2)`,
    "Aspect extérieur": aspect({ armoires: true, hautPays: true }),
    "Espaces verts et abords": espacesVerts("50 % au moins du terrain en espaces verts"),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 20 %, 60 % pour les équipements d'intérêt collectif et services publics (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, 12 m pour les équipements d'intérêt collectif et services publics, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 3 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "50 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
  ),
  communes: communes(
    loc(["06123"], {
      "Destinations admises sous conditions": "commerces de détail de 500 m² de surface de plancher au plus, surface pouvant être dépassée dans une opération d'aménagement d'ensemble couverte par une orientation d'aménagement et de programmation, à la mesure des besoins de l'opération (art. 1.2.3)",
      "Hauteur": "dans le périmètre de l'orientation d'aménagement et de programmation « Les Pugets Nord », hauteur à l'égout pouvant être portée à 12 m sur 60 % de l'emprise des constructions (art. 2.1.2)",
      "Implantation par rapport aux voies": `${piscinesVoies(5)} ; ${SLV_EXISTANT} (art. 2.1.3.1)`,
      "Implantation par rapport aux limites séparatives": `à 4 m au moins des limites séparatives ; ${SLV_EXISTANT} (art. 2.1.3.2) ; ${SLV_ENTRE_BATIMENTS}`,
      "Espaces verts et abords": "50 % au moins des espaces verts en pleine terre (art. 2.4)",
    }, ["Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)", O_SLV_ENTRE_BATIMENTS]),
    loc(["06088"], {
      "Mixité sociale et fonctionnelle": NICE_T1_T2,
      "Hauteur": nicehauteur("9"),
      "Implantation par rapport aux voies": niceVoies("2"),
      "Implantation par rapport aux limites séparatives": niceLimites("2"),
      "Espaces verts et abords": NICE_ARBRES,
    }, [O_NICE_T1_T2, O_NICE_ARBRES]),
    loc(["06046"], {
      "Hauteur": "en outre, hauteur frontale limitée à 12 m, 15 m pour les équipements d'intérêt collectif et services publics ; hauteur à l'égout des annexes de 2,70 m au plus (art. 2.1.2)",
      "Implantation par rapport aux voies": "à 3 m au moins de la limite d'emprise publique des voies ; annexes non réglementées dans les reculs induits (art. 2.1.3.1)",
      "Aspect extérieur": "toitures-terrasses interdites, sauf pour les équipements d'intérêt collectif et services publics (art. 2.2.4)",
    }, [oFrontale("12")]),
    loc(["06073"], { "Hauteur": frontale("12") }, [oFrontale("12")]),
    loc(["06121"], {
      "Hauteur": "en outre, hauteur frontale ne dépassant pas de plus de 3 m la hauteur maximale des constructions (art. 2.1.2)",
      "Aspect extérieur": SJCF_ASPECT,
    }),
    loc(["06117"], {
      "Implantation par rapport aux voies": "constructions dédiées au stationnement admises à l'alignement des voies et emprises publiques ou en retrait (art. 2.1.3.1)",
      "Implantation par rapport aux limites séparatives": "constructions dédiées au stationnement admises en limite ou en retrait de 2 m (art. 2.1.3.2)",
    }),
    loc(["06120"], { "Implantation par rapport aux voies": "constructions à l'alignement de la limite de l'emprise publique des voies ou avec le même retrait que les constructions voisines (art. 2.1.3.1)" }),
    loc(["06059"], { "Espaces verts et abords": "40 % au moins du terrain en espaces verts, dont 20 % en pleine terre (art. 2.4)" }, ["40 % au moins du terrain sera aménagé en espaces verts, dont 20 % en pleine terre (art. 2.4)"]),
    ...stationnement({
      nice: true,
      colomars: [
        "logements : 1 place par tranche entamée de 50 m² de surface de plancher, 1 place par logement au moins ; dans le périmètre SR1 du plan de zonage, 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)",
        "Chaque logement disposera d'une place de stationnement au moins, deux dans le périmètre SR1 du plan de zonage (art. 2.5)",
      ],
    }),
  ),
};

// Secteur UFa4, zones pavillonnaires, zone pavillonnaire dense (tome 2, pages PDF 222 à 232).
const UFA4 = {
  ...UFA,
  sens: "zones pavillonnaires, zone pavillonnaire dense (secteur UFa4)",
  dispositions: {
    ...UFA.dispositions,
    "Emprise au sol": "15 % au plus (art. 2.1.1)",
    "Hauteur": `9 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 4 m au moins de la limite d'emprise publique des voies ; ${piscinesVoies(3, ", sauf à La Gaude")} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 4 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite()} (art. 2.1.3.2)`,
    "Espaces verts et abords": espacesVerts("40 % au moins du terrain en espaces verts"),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 15 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 9 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 4 m au moins de la limite d'emprise publique des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)",
    "40 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
  ),
  communes: communes(
    loc(["06065"], {
      "Emprise au sol": LA_GAUDE_ANNEXE,
      "Hauteur": "en outre, hauteur frontale limitée à 12 m, 4 m pour les annexes (art. 2.1.2)",
      "Implantation par rapport aux voies": laGaudeVoies(5),
      "Implantation par rapport aux limites séparatives": LA_GAUDE_GARAGES,
    }, [oFrontale("12"), "L'emprise au sol de chaque annexe ne dépassera pas 40 m² (art. 2.1.1)"]),
    loc(["06034"], {
      "Hauteur": "en outre, hauteur frontale limitée à 12 m sans excéder trois niveaux, de même pour les équipements d'intérêt collectif et services publics (art. 2.1.2)",
      "Aspect extérieur": "toitures-terrasses interdites, sauf pour les équipements d'intérêt collectif et services publics (art. 2.2.4)",
      "Espaces verts et abords": "65 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    }, [oFrontale("12"), "65 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06060"], {
      "Hauteur": "en outre, « la hauteur frontale des constructions est fixée à 7 m à l'égout », selon le texte (art. 2.1.2)",
      "Aspect extérieur": "terrasses tropéziennes, toitures-terrasses et baies de toit interdites ; volets pleins interdits (art. 2.2.4 et 2.2.5)",
    }),
    loc(["06103"], { "Aspect extérieur": `${ACCOLEES.replace(" (art. 2.2.2)", "")} ; balcons filants interdits (art. 2.2.2 et 2.2.3)` }, [O_ACCOLEES]),
    ...stationnement({ groupe: [...G60, "06046"] }),
  ),
};

// Sous-zone UFb, zone pavillonnaire (tome 2, pages PDF 233 à 353) : base des secteurs UFb1 à UFb9, non exportée.
const UFB = {
  sens: "zones pavillonnaires, zone pavillonnaire (sous-zone UFb)",
  dispositions: {
    "Destinations interdites": interdits(),
    "Destinations admises sous conditions": ADMIS,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Hauteur": `7 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Aspect extérieur": aspect(),
    "Stationnement": STATIONNEMENT_DG,
  },
  obligations: obligations(),
  communes: {},
};
const O_HAUTEUR_7 = "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)";

// Secteur UFb1, zones pavillonnaires, zone pavillonnaire (tome 2, pages PDF 233 à 243).
const UFB1 = {
  ...UFB,
  sens: "zones pavillonnaires, zone pavillonnaire (secteur UFb1)",
  dispositions: {
    ...UFB.dispositions,
    "Emprise au sol": "55 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": `À l'alignement ou à 5 m au moins de la limite d'emprise publique des voies ; ${piscinesVoies(3)} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 3 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite()} (art. 2.1.3.2)`,
    "Aspect extérieur": aspect({ hautPays: true }),
    "Espaces verts et abords": espacesVerts(SANS_POURCENTAGE),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 55 % (art. 2.1.1)",
    O_HAUTEUR_7,
    "Les constructions s'implanteront à l'alignement ou à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 3 m au moins des limites séparatives (art. 2.1.3.2)",
    O_SANS_POURCENTAGE,
  ),
  communes: communes(
    loc(["06114"], {
      "Destinations interdites": "commerces de détail également interdits (art. 1.1.3)",
      "Hauteur": frontale("9"),
      "Aspect extérieur": ACCOLEES,
      "Espaces verts et abords": "80 % au moins du terrain en espaces verts (art. 2.4)",
    }, [oFrontale("9"), O_ACCOLEES, "80 % au moins du terrain sera aménagé en espaces verts (art. 2.4)"]),
    loc(["06120"], {
      "Destinations interdites": SEDT_CHANGEMENT,
      "Hauteur": "en outre, hauteur au faîtage limitée à 9 m (art. 2.1.2)",
      "Aspect extérieur": "annexes incorporées aux constructions principales et réalisées dans les mêmes matériaux (art. 2.2.2)",
    }, ["La hauteur des constructions au faîtage ne dépassera pas 9 m (art. 2.1.2)"]),
    loc(["06153"], { "Destinations interdites": VAL_HOTEL }),
    loc(["06033"], {
      "Emprise au sol": r151("2.1.1"),
      "Hauteur": "murs de soutènement et murs d'encuvement de 1 m au plus (art. 2.1.2)",
      "Implantation par rapport aux voies": r151("2.1.3.1"),
      "Implantation par rapport aux limites séparatives": r151("2.1.3.2"),
      "Espaces verts et abords": r151("2.4"),
    }, ["Les murs de soutènement et d'encuvement ne dépasseront pas 1 m de hauteur (art. 2.1.2)"]),
    loc(["06059"], {
      "Hauteur": frontale("9"),
      "Implantation par rapport aux voies": EZE_RECULS,
      "Aspect extérieur": EZE_BALCONS,
      "Espaces verts et abords": "25 % au moins du terrain en espaces verts (art. 2.4)",
    }, [oFrontale("9"), "25 % au moins du terrain sera aménagé en espaces verts (art. 2.4)"]),
    ...stationnement({ sar: true }),
  ),
};

// Secteur UFb3, zones pavillonnaires, zone pavillonnaire (tome 2, pages PDF 255 à 270).
const UFB3 = {
  ...UFB,
  sens: "zones pavillonnaires, zone pavillonnaire (secteur UFb3)",
  dispositions: {
    ...UFB.dispositions,
    "Destinations interdites": interdits({
      campings: "campings et caravanings que l'article 1.2 n'admet pas",
      voiesVallons: true,
      ajout: " ; changement de destination des commerces repérés au titre de l'article L.151-16 du code de l'urbanisme, rue Gaspard Clerissi et le long des routes de Castagniers, de Nice et de Colomars",
    }),
    "Emprise au sol": "30 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": `Avec le même alignement ou retrait que les bâtiments contigus, ou à 3 m au moins de la limite d'emprise publique des voies ; ${piscinesVoies(3)} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 3 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite(", sauf à Nice")} ; à Saint-Martin-Vésubie, annexes admises en limite sans s'accoler au mur d'une construction voisine déjà implantée sur la limite (art. 2.1.3.2)`,
    "Aspect extérieur": aspect({ armoires: true, hautPays: true }),
    "Espaces verts et abords": espacesVerts("45 % au moins du terrain en espaces verts de pleine terre"),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 30 %, sauf spécificité locale (art. 2.1.1)",
    O_HAUTEUR_7,
    "Les constructions s'implanteront avec le même alignement ou retrait que les bâtiments contigus, ou à 3 m au moins de la limite d'emprise publique des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 3 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "45 % au moins du terrain sera aménagé en espaces verts de pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
  ),
  communes: communes(
    loc(["06120"], {
      "Destinations interdites": SEDT_CHANGEMENT,
      "Hauteur": "en outre, hauteur au faîtage fixée à 12 m et hauteur frontale limitée à 15 m, jusqu'à 17 m sur les terrains de plus de 15 % de pente pour des raisons de composition architecturale (art. 2.1.2)",
    }, [oFrontale("15")]),
    loc(["06153"], {
      "Destinations interdites": "changement de destination des hôtels et autres hébergements touristiques, sauf ce que l'article 1.2 admet ; habitation dans les parcelles dont une construction est identifiée en violet (art. 1.1.3)",
      "Destinations admises sous conditions": "changement de destination des hôtels et autres hébergements touristiques vers des équipements d'intérêt collectif et services publics (art. 1.2.4)",
      "Hauteur": frontale("9"),
      "Implantation par rapport aux limites séparatives": "à 4 m au moins des limites séparatives (art. 2.1.3.2)",
      "Aspect extérieur": VAL_ASPECT,
    }, [oFrontale("9")]),
    loc(["06157"], {
      "Destinations interdites": "commerce de détail également interdit (art. 1.1.3)",
      "Hauteur": "9 m à l'égout au plus, plus un niveau en attique de 3 m au plus en retrait de 3 m au moins du nu de la façade ; équipements d'intérêt collectif et services publics : hauteur à l'égout et hauteur frontale de 18 m au plus (art. 2.1.2)",
      "Implantation par rapport aux voies": laGaudeVoies(5),
      "Implantation par rapport aux limites séparatives": "à 5 m au moins des limites séparatives (art. 2.1.3.2)",
      "Espaces verts et abords": "50 % au moins du terrain en espaces verts (art. 2.4)",
    }, ["La hauteur des constructions ne dépassera pas 9 m à l'égout, plus un attique de 3 m en retrait de 3 m (art. 2.1.2)"]),
    loc(["06020"], {
      "Destinations admises sous conditions": "aires de camping-caravaning et habitations légères de loisirs dans le périmètre SR1 du plan de zonage (art. 1.2.4)",
      "Hauteur": frontale("8,5"),
    }, [oFrontale("8,5")]),
    loc(["06144"], {
      "Destinations admises sous conditions": "affouillements et exhaussements indispensables aux constructions et installations autorisées s'ils restent inférieurs à 2 m, et ceux indispensables à leur desserte (art. 1.2.4)",
      "Emprise au sol": "40 % au plus (art. 2.1.1)",
      "Hauteur": "9 m à l'égout au plus (art. 2.1.2)",
      "Implantation par rapport aux limites séparatives": "à 3 m au moins ou en limite séparative (art. 2.1.3.2)",
      "Espaces verts et abords": "30 % au moins du terrain en espaces verts (art. 2.4)",
    }, ["L'emprise au sol des constructions ne dépassera pas 40 % (art. 2.1.1)"]),
    loc(["06122"], {
      "Destinations admises sous conditions": SJ_COMMERCE,
      "Mixité sociale et fonctionnelle": "le long de l'axe commercial à protéger des orientations d'aménagement et de programmation « Entrée de Village » et « Rue du Vallon », commerces et services imposés en rez-de-chaussée des constructions nouvelles (art. 1.3.7)",
      "Hauteur": "en outre, hauteur à l'égout portée à 9 m sur 30 % de l'emprise de la construction ; hauteur frontale limitée à 16 m (art. 2.1.2)",
      "Implantation par rapport aux voies": "à 5 m de la limite d'emprise publique des voies (art. 2.1.3.1)",
      "Implantation par rapport aux limites séparatives": "à 5 m au moins des limites séparatives (art. 2.1.3.2)",
      "Aspect extérieur": `${SJ_TOITURES} ; ${SJ_CLOTURES}`,
      "Espaces verts et abords": "50 % au plus de la superficie du terrain imperméabilisée (art. 2.4)",
    }, ["Les constructions s'implanteront à 5 m de la limite d'emprise publique des voies et à 5 m au moins des limites séparatives (art. 2.1.3.1 et 2.1.3.2)", "50 % au plus du terrain sera imperméabilisé (art. 2.4)"]),
    loc(["06006"], {
      "Mixité sociale et fonctionnelle": "changement de destination des commerces interdit dans les constructions identifiées au plan de zonage (art. 1.3.7)",
      "Emprise au sol": "50 % au plus (art. 2.1.1)",
      "Hauteur": "équipements d'intérêt collectif et services publics : hauteur à l'égout de 12 m au plus (art. 2.1.2)",
      "Implantation par rapport aux voies": "admis dans les reculs induits : aires et constructions de stationnement en contrebas des voies, sans dépasser le niveau de la voie, sans excavation ni mouvement de sol (art. 2.1.3.1)",
      "Implantation par rapport aux limites séparatives": "bâtiments d'une même unité foncière à 6 m au moins les uns des autres, hors parties enterrées (art. 2.1.3.3)",
      "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} ; façades de 20 m de longueur au plus, débords et saillies exclus (art. 2.2 et 2.2.3)`,
      "Espaces verts et abords": "20 % au moins du terrain en espaces verts (art. 2.4)",
    }, ["L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)", "Les façades ne dépasseront pas 20 m de longueur (art. 2.2.3)"]),
    loc(["06059"], {
      "Mixité sociale et fonctionnelle": "volume constructible majoré de 5 % pour un projet de logements sociaux (art. 1.3.9)",
      "Emprise au sol": "25 % au plus dans les secteurs identifiés aux plans de zonage (art. 2.1.1)",
      "Hauteur": frontale("8,5"),
      "Implantation par rapport aux voies": EZE_RECULS,
      "Aspect extérieur": EZE_BALCONS,
      "Espaces verts et abords": "dans les secteurs identifiés aux plans de zonage, 55 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    }, [oFrontale("8,5")]),
    loc(["06021"], {
      "Emprise au sol": "20 % au plus (art. 2.1.1)",
      "Aspect extérieur": "toitures-terrasses interdites (art. 2.2.4)",
      "Espaces verts et abords": "50 % au moins du terrain en espaces verts (art. 2.4)",
    }, ["L'emprise au sol des constructions ne dépassera pas 20 % (art. 2.1.1)"]),
    loc(["06073"], { "Emprise au sol": "20 % au plus (art. 2.1.1)", "Hauteur": frontale("9") }, ["L'emprise au sol des constructions ne dépassera pas 20 % (art. 2.1.1)", oFrontale("9")]),
    loc(["06103"], { "Emprise au sol": "20 % au plus (art. 2.1.1)", "Aspect extérieur": ACCOLEES }, ["L'emprise au sol des constructions ne dépassera pas 20 % (art. 2.1.1)", O_ACCOLEES]),
    loc(["06033"], {
      "Emprise au sol": r151("2.1.1"),
      "Implantation par rapport aux voies": r151("2.1.3.1"),
      "Implantation par rapport aux limites séparatives": r151("2.1.3.2"),
      "Espaces verts et abords": r151("2.4"),
    }),
    loc(["06065"], {
      "Emprise au sol": LA_GAUDE_ANNEXE,
      "Hauteur": LA_GAUDE_ANNEXE_HAUTEUR,
      "Implantation par rapport aux voies": laGaudeVoies(5),
      "Implantation par rapport aux limites séparatives": LA_GAUDE_GARAGES,
    }, ["L'emprise au sol de chaque annexe ne dépassera pas 40 m² (art. 2.1.1)"]),
    loc(["06025"], {
      "Emprise au sol": r151("2.1.1"),
      "Implantation par rapport aux voies": r151("2.1.3.1"),
      "Implantation par rapport aux limites séparatives": r151("2.1.3.2"),
      "Espaces verts et abords": `50 % au moins du terrain en espaces verts ; ${r151("2.4")}`,
      "Stationnement": "logements : 2 places par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)",
    }, ["Chaque logement disposera de 2 places de stationnement (art. 2.5)"]),
    loc(["06011"], {
      "Hauteur": `le long du boulevard Édouard VII, aucun point des constructions (superstructures exclues) au-dessus du niveau de la voie mesuré perpendiculairement ; hauteur frontale de 7 m au plus ; ${SOUTENEMENTS_FRONTALE} (art. 2.1.2)`,
      "Implantation par rapport aux voies": "garages non réglementés le long des voies publiques et des routes métropolitaines (art. 2.1.3.1)",
      "Implantation par rapport aux limites séparatives": "garages admis sur les limites séparatives (art. 2.1.3.2)",
      "Aspect extérieur": "pergolas et piscines en toiture interdites (art. 2.2.4)",
      "Stationnement": "1 place à partir de 80 m² de surface de plancher créée pour les extensions dans le volume existant des constructions (art. 2.5)",
    }, [oFrontale("7")]),
    loc(["06102"], {
      "Hauteur": "en outre, hauteur frontale limitée à 9,50 m à l'égout et à 11 m au faîtage (art. 2.1.2)",
      "Aspect extérieur": "annexes incorporées aux constructions principales ; clôtures de 1,50 m au plus (art. 2.2.2 et 2.2.9)",
    }, ["Les annexes seront incorporées aux constructions principales (art. 2.2.2)"]),
    loc(["06121"], {
      "Emprise au sol": "25 % au plus (art. 2.1.1)",
      "Hauteur": "en outre, hauteur frontale ne dépassant pas de plus de 3 m la hauteur maximale des constructions (art. 2.1.2)",
    }, ["L'emprise au sol des constructions ne dépassera pas 25 % (art. 2.1.1)"]),
    loc(["06159"], {
      "Emprise au sol": "emprise des pergolas et treilles fixes exclue du calcul de l'emprise au sol (art. 2.2.1)",
      "Hauteur": `hauteur frontale de 7 m au plus ; ${SOUTENEMENTS_FRONTALE} (art. 2.1.2)`,
      "Aspect extérieur": "en toiture, équipements et superstructures sans nécessité technique ou de sécurité propre au bâtiment interdits ; brise-soleil participant à la composition admis jusqu'à 1 m au-dessus de l'étanchéité (art. 2.2.4)",
      "Espaces verts et abords": "50 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
      "Stationnement": "1 place pour 80 m² de surface de plancher, 1 place par logement au moins ; démolition et reconstruction, totale ou partielle : normes du présent article ou, à défaut, de l'article 15.1 des dispositions générales (art. 2.5)",
    }, [oFrontale("7"), "Le projet comptera une place de stationnement pour 80 m² de surface de plancher, et une place par logement au moins (art. 2.5)"]),
    loc(["06072"], { "Espaces verts et abords": "espaces verts non réglementés (art. 2.4)" }),
    loc(["06117"], {
      "Espaces verts et abords": "30 % au moins du terrain en espaces verts (art. 2.4)",
      "Stationnement": "logements : 1 place par tranche entamée de 80 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)",
    }),
    loc(["06127"], { "Aspect extérieur": ACCOLEES }, [O_ACCOLEES]),
    loc(["06109"], { "Aspect extérieur": ACCOLEES }, [O_ACCOLEES]),
    loc(["06088"], {
      "Mixité sociale et fonctionnelle": NICE_T1_T2,
      "Hauteur": nicehauteur("7"),
      "Implantation par rapport aux voies": niceVoies("2"),
      "Implantation par rapport aux limites séparatives": niceLimites("2"),
      "Espaces verts et abords": NICE_ARBRES,
    }, [O_NICE_T1_T2, O_NICE_ARBRES]),
    loc(["06064"], {
      "Hauteur": "équipements d'intérêt collectif et services publics : 9 m à l'égout, 10,5 m de hauteur frontale et 12 m au faîtage au plus ; autres constructions : hauteur frontale limitée à 8,5 m et 10 m au faîtage (art. 2.1.2)",
    }, [oFrontale("8,5")]),
    ...stationnement({ groupe: G60.filter((c) => c !== "06025" && c !== "06117"), vence: 40, gattieres7: true, sj: true, nice: true }),
  ),
};

// Secteur UFb5, zones pavillonnaires, zone pavillonnaire (tome 2, pages PDF 287 à 299).
const UFB5 = {
  ...UFB,
  sens: "zones pavillonnaires, zone pavillonnaire (secteur UFb5)",
  dispositions: {
    ...UFB.dispositions,
    "Destinations interdites": interdits({ voiesVallons: true }),
    "Emprise au sol": "20 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": `À 3 m au moins de la limite d'emprise publique des voies ; 8 m au moins de celle des routes métropolitaines (sauf à Saint-Jeannet) ; ${piscinesVoies(3, ", sauf à La Gaude")} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 3 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite(", sauf à Nice")} (art. 2.1.3.2)`,
    "Aspect extérieur": aspect({ armoires: true }),
    "Espaces verts et abords": espacesVerts("65 % au moins du terrain en espaces verts"),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 20 % (art. 2.1.1)",
    O_HAUTEUR_7,
    "Les constructions s'implanteront à 3 m au moins de la limite d'emprise publique des voies et à 8 m au moins de celle des routes métropolitaines, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 3 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    "65 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
  ),
  communes: communes(
    loc(["06122"], {
      "Destinations admises sous conditions": SJ_COMMERCE,
      "Implantation par rapport aux voies": "à 5 m au moins de la limite d'emprise publique des voies ; recul de 8 m des routes métropolitaines non applicable (art. 2.1.3.1)",
      "Implantation par rapport aux limites séparatives": "à 5 m au moins des limites séparatives (art. 2.1.3.2)",
      "Aspect extérieur": SJ_CLOTURES,
      "Espaces verts et abords": "50 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    }, ["Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)", "50 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06088"], {
      "Mixité sociale et fonctionnelle": NICE_T1_T2,
      "Hauteur": nicehauteur("7"),
      "Implantation par rapport aux voies": niceVoies("2"),
      "Implantation par rapport aux limites séparatives": niceLimites("2"),
      "Espaces verts et abords": `25 % au moins du terrain en espaces verts (art. 2.4) ; ${NICE_ARBRES}`,
    }, [O_NICE_T1_T2, "25 % au moins du terrain sera aménagé en espaces verts (art. 2.4)", O_NICE_ARBRES]),
    loc(["06033"], {
      "Emprise au sol": r151("2.1.1"),
      "Hauteur": "équipements collectifs : 10 m à l'égout et 12 m de hauteur frontale admis (art. 2.1.2)",
      "Implantation par rapport aux voies": `${CARROS_COURS_D_EAU} ; ${r151("2.1.3.1")}`,
      "Implantation par rapport aux limites séparatives": r151("2.1.3.2"),
      "Espaces verts et abords": `65 % au moins du terrain en espaces verts de pleine terre ; ${r151("2.4")}`,
    }, ["Toute construction se tiendra à 10 m de l'axe et à 5 m des berges des cours d'eau à ciel ouvert de la trame verte et bleue (art. 2.1.3.1)", "65 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06065"], {
      "Emprise au sol": LA_GAUDE_ANNEXE,
      "Hauteur": LA_GAUDE_ANNEXE_HAUTEUR,
      "Implantation par rapport aux voies": laGaudeVoies(4),
      "Implantation par rapport aux limites séparatives": LA_GAUDE_GARAGES,
      "Espaces verts et abords": "40 % au moins du terrain en espaces verts (art. 2.4)",
    }, ["L'emprise au sol de chaque annexe ne dépassera pas 40 m² (art. 2.1.1)", "40 % au moins du terrain sera aménagé en espaces verts (art. 2.4)"]),
    loc(["06117"], {
      "Implantation par rapport aux voies": "à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
      "Implantation par rapport aux limites séparatives": "à 4 m au moins des limites séparatives (art. 2.1.3.2)",
    }, ["Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies et à 4 m au moins des limites séparatives (art. 2.1.3.1 et 2.1.3.2)"]),
    loc(["06059"], { "Implantation par rapport aux limites séparatives": "à 4 m au moins des limites séparatives (art. 2.1.3.2)" }, ["Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)"]),
    loc(["06064"], { "Espaces verts et abords": "50 % au moins du terrain en espaces verts de pleine terre (art. 2.4)" }, ["50 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    ...stationnement({ gattieres7: true, sj: true, nice: true }),
  ),
};

// Secteur UFb6, zones pavillonnaires, zone pavillonnaire (tome 2, pages PDF 300 à 313).
const UFB6 = {
  ...UFB,
  sens: "zones pavillonnaires, zone pavillonnaire (secteur UFb6)",
  dispositions: {
    ...UFB.dispositions,
    "Emprise au sol": "15 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; ${piscinesVoies(3)} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite(", sauf à Nice")} (art. 2.1.3.2)`,
    "Aspect extérieur": aspect({ armoires: true, hautPays: true }),
    "Espaces verts et abords": espacesVerts(SANS_POURCENTAGE),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 15 % (art. 2.1.1)",
    O_HAUTEUR_7,
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies, sauf spécificité locale (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    O_SANS_POURCENTAGE,
  ),
  communes: communes(
    loc(["06153"], {
      "Destinations interdites": VAL_HOTEL,
      "Hauteur": frontale("8,5"),
      "Implantation par rapport aux limites séparatives": "à 4 m au moins des limites séparatives (art. 2.1.3.2)",
      "Aspect extérieur": VAL_ASPECT,
    }, [oFrontale("8,5")]),
    loc(["06122"], {
      "Destinations admises sous conditions": SJ_COMMERCE,
      "Hauteur": frontale("9"),
      "Aspect extérieur": `${SJ_TOITURES} ; ${SJ_CLOTURES}`,
      "Espaces verts et abords": "50 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    }, [oFrontale("9"), "50 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06088"], {
      "Mixité sociale et fonctionnelle": NICE_T1_T2,
      "Hauteur": nicehauteur("7"),
      "Implantation par rapport aux voies": niceVoies("2", true),
      "Implantation par rapport aux limites séparatives": niceLimites("2"),
      "Espaces verts et abords": `50 % au moins du terrain en espaces verts, dont 35 % en pleine terre (art. 2.4) ; ${NICE_ARBRES}`,
    }, [O_NICE_T1_T2, "50 % au moins du terrain sera aménagé en espaces verts, dont 35 % en pleine terre (art. 2.4)", O_NICE_ARBRES]),
    loc(["06114"], {
      "Emprise au sol": r151("2.1.1"),
      "Hauteur": "en outre, hauteur à l'égout des annexes fixée à 3 m (art. 2.1.2)",
      "Implantation par rapport aux voies": "à 9 m de l'axe de la RD 19 et à 10 m de l'axe du boulevard du 8 mai 1945 ; à 4 m au moins de la limite des voies privées ; " + r151("2.1.3.1"),
      "Implantation par rapport aux limites séparatives": `à 4 m au moins des limites séparatives (art. 2.1.3.2) ; ${r151("2.1.3.2 et 2.1.3.3")}`,
      "Espaces verts et abords": `50 % au moins du terrain en espaces verts paysagers ; ${r151("2.4")}`,
    }, ["Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)", "50 % au moins du terrain sera aménagé en espaces verts paysagers (art. 2.4)"]),
    loc(["06033"], {
      "Implantation par rapport aux voies": "à 5 m au moins de la limite d'emprise publique des voies ; développé de façade de 15 m linéaires au plus pour les constructions de plus de 4 logements (art. 2.1.3.1)",
      "Implantation par rapport aux limites séparatives": "à 5 m au moins des limites séparatives, même limite de 15 m de façade pour plus de 4 logements (art. 2.1.3.2) ; bâtiments d'une même propriété à 10 m au moins les uns des autres (art. 2.1.3.3)",
      "Espaces verts et abords": "65 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    }, ["Le développé de façade des constructions de plus de 4 logements ne dépassera pas 15 m linéaires (art. 2.1.3.1)", "Les bâtiments d'une même propriété seront à 10 m au moins les uns des autres (art. 2.1.3.3)", "65 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06121"], { "Espaces verts et abords": "50 % au moins du terrain en espaces verts paysagers (art. 2.4)" }, ["50 % au moins du terrain sera aménagé en espaces verts paysagers (art. 2.4)"]),
    loc(["06123"], { "Espaces verts et abords": "60 % au moins du terrain en espaces verts de pleine terre (art. 2.4)" }, ["60 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    ...stationnement({ groupe: G60.filter((c) => c !== "06065"), sar: true, sj: true, nice: true }),
  ),
};

// Secteur UFb8, zones pavillonnaires, zone pavillonnaire (tome 2, pages PDF 330 à 343).
const UFB8 = {
  ...UFB,
  sens: "zones pavillonnaires, zone pavillonnaire (secteur UFb8)",
  dispositions: {
    ...UFB.dispositions,
    "Destinations interdites": interdits({ entrepots: "entrepôts que l'article 1.2 n'admet pas, industries", voiesVallons: true }),
    "Emprise au sol": "15 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; ${piscinesVoies(3, ", sauf à La Gaude, Saint-André-de-la-Roche et Saint-Laurent-du-Var")} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite(", sauf à Nice et à Saint-André-de-la-Roche")} (art. 2.1.3.2)`,
    "Aspect extérieur": aspect({ armoires: true }),
    "Espaces verts et abords": espacesVerts("70 % au moins du terrain en espaces verts, dont 35 % en pleine terre"),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 15 %, sauf spécificité locale (art. 2.1.1)",
    O_HAUTEUR_7,
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "70 % au moins du terrain sera aménagé en espaces verts, dont 35 % en pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
  ),
  communes: communes(
    loc(["06153"], { "Destinations interdites": VAL_HOTEL }),
    loc(["06157"], {
      "Destinations interdites": "commerce de détail également interdit (art. 1.1.3)",
      "Emprise au sol": "emprise au sol de chaque annexe limitée à 30 m², deux annexes au plus (art. 2.1.1)",
      "Hauteur": "en outre, hauteur frontale limitée à 8,5 m, R+1 au plus ; équipements publics : 12 m à l'égout au plus (art. 2.1.2)",
    }, [oFrontale("8,5"), "Les constructions ne dépasseront pas R+1 (art. 2.1.2)"]),
    loc(["06088"], {
      "Destinations admises sous conditions": "entrepôts liés au service public des ministères de la Défense ou de l'Intérieur (art. 1.2.4)",
      "Mixité sociale et fonctionnelle": NICE_T1_T2,
      "Hauteur": nicehauteur("7"),
      "Implantation par rapport aux voies": niceVoies("2"),
      "Implantation par rapport aux limites séparatives": niceLimites("2"),
      "Espaces verts et abords": NICE_ARBRES,
    }, [O_NICE_T1_T2, O_NICE_ARBRES]),
    loc(["06065"], {
      "Mixité sociale et fonctionnelle": "dans le secteur du plan de zonage défini au titre de l'article L.151-28 2° du code de l'urbanisme, opération d'au moins 40 % de logements locatifs sociaux : majoration de volume constructible de 40 % au plus du coefficient d'emprise au sol (art. 1.3.9)",
      "Emprise au sol": "12 % au plus ; emprise au sol de chaque annexe limitée à 40 m² (art. 2.1.1)",
      "Hauteur": "hauteur absolue de 4 m au plus, 7 m admis sur la moitié de l'emprise totale de la construction ; en outre, hauteur frontale fixée à 9 m, 4 m pour les annexes (art. 2.1.2)",
      "Implantation par rapport aux voies": `${laGaudeVoies(5)} ; ${r151("2.1.3.1")}`,
      "Implantation par rapport aux limites séparatives": `${LA_GAUDE_GARAGES} ; ${r151("2.1.3.2")}`,
      "Espaces verts et abords": "65 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
      "Stationnement": "opérations de plusieurs lots ou logements : 1 place visiteur par lot ou logement ; constructions nouvelles : 1 place couverte par logement, hors places visiteurs (art. 2.5)",
    }, [
      "L'emprise au sol des constructions ne dépassera pas 12 % (art. 2.1.1)",
      "La hauteur absolue des constructions ne dépassera pas 4 m, 7 m sur la moitié de leur emprise au plus (art. 2.1.2)",
      "65 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)",
      "Une construction nouvelle comptera une place de stationnement couverte par logement (art. 2.5)",
    ]),
    loc(["06033"], {
      "Emprise au sol": `12 % au plus ; ${r151("2.1.1")}`,
      "Hauteur": frontale("10"),
      "Implantation par rapport aux voies": `${CARROS_COURS_D_EAU} ; ${r151("2.1.3.1")}`,
      "Implantation par rapport aux limites séparatives": r151("2.1.3.2 et 2.1.3.3"),
      "Espaces verts et abords": `70 % au moins du terrain en espaces verts de pleine terre ; ${r151("2.4")}`,
    }, ["L'emprise au sol des constructions ne dépassera pas 12 % (art. 2.1.1)", oFrontale("10"), "70 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06114"], {
      "Emprise au sol": `10 % au plus ; ${SAR_ANNEXES_12} ; ${r151("2.1.1")}`,
      "Implantation par rapport aux voies": `${laGaudeVoies(5)} ; ${r151("2.1.3.1")}`,
      "Implantation par rapport aux limites séparatives": `annexes à 2 m au moins des limites séparatives, l'exception des annexes en limite ne s'appliquant pas ; ${r151("2.1.3.2 et 2.1.3.3")} ; ${SAR_ENTRE_BATIMENTS}`,
      "Espaces verts et abords": `75 % au moins du terrain en espaces verts de pleine terre ; ${r151("2.4")}`,
    }, ["L'emprise au sol des constructions ne dépassera pas 10 % (art. 2.1.1)", "Les annexes s'implanteront à 2 m au moins des limites séparatives (art. 2.1.3.2)", O_SAR_ENTRE_BATIMENTS, "75 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06123"], {
      "Emprise au sol": "12 % au plus (art. 2.1.1)",
      "Implantation par rapport aux voies": `${piscinesVoies(5)} ; ${SLV_EXISTANT} (art. 2.1.3.1)`,
      "Implantation par rapport aux limites séparatives": `${SLV_EXISTANT} (art. 2.1.3.2) ; ${SLV_ENTRE_BATIMENTS}`,
      "Espaces verts et abords": "60 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    }, ["L'emprise au sol des constructions ne dépassera pas 12 % (art. 2.1.1)", O_SLV_ENTRE_BATIMENTS, "60 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06064"], {
      "Hauteur": "en outre, hauteur frontale limitée à 8,5 m et hauteur au faîtage à 10 m (art. 2.1.2)",
      "Aspect extérieur": "toitures-terrasses interdites (art. 2.2.4)",
      "Espaces verts et abords": "60 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    }, [oFrontale("8,5"), "60 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06103", "06127"], { "Aspect extérieur": ACCOLEES }, [O_ACCOLEES]),
    ...stationnement({ gattieres7: true, sar: true, nice: true, vence: [ST_VENCE_UFB8, O_ST_VENCE_UFB8] }),
  ),
};

// Secteur UFb9, zones pavillonnaires, zone pavillonnaire (tome 2, pages PDF 344 à 353).
const UFB9 = {
  ...UFB,
  sens: "zones pavillonnaires, zone pavillonnaire (secteur UFb9)",
  dispositions: {
    ...UFB.dispositions,
    "Destinations interdites": interdits({ ajout: " ; commerce de détail, que l'article 1.2.4 admet pourtant jusqu'à 500 m² de surface de plancher" }),
    "Emprise au sol": "15 % au plus (art. 2.1.1)",
    "Hauteur": `7 m à l'égout et 8 m au faîtage au plus ; en outre, hauteur frontale limitée à 8,5 m ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies, au droit ou en retrait des limites d'implantation et des marges de recul graphiques ; marge de recul paysagère : 30 m du bord ouest de la voie, hors locaux à ordures ménagères et de tri sélectif admis à l'alignement ; ${piscinesVoies(2)} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite(", sauf à Nice")} (art. 2.1.3.2)`,
    "Espaces verts et abords": espacesVerts("60 % au moins du terrain en espaces verts, dont 35 % en pleine terre"),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 15 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, 8 m au faîtage et 8,5 m de hauteur frontale, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies, et à 30 m du bord ouest de la voie dans une marge de recul paysagère (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "60 % au moins du terrain sera aménagé en espaces verts, dont 35 % en pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
  ),
  communes: communes(
    loc(["06157"], {
      "Emprise au sol": "emprise au sol de chaque annexe limitée à 30 m², deux annexes au plus (art. 2.1.1)",
      "Hauteur": "hauteur au faîtage non réglementée ; en outre, R+1 au plus (art. 2.1.2)",
    }, ["Les constructions ne dépasseront pas R+1 (art. 2.1.2)", "L'emprise au sol de chaque annexe ne dépassera pas 30 m², deux annexes au plus (art. 2.1.1)"]),
    ...stationnement(),
  ),
};

// Sous-zone UFc, zone pavillonnaire de faible densité (tome 2, pages PDF 354 à 430) : base des secteurs UFc1 à
// UFc6, non exportée.
const UFC = {
  sens: "zones pavillonnaires, zone pavillonnaire de faible densité (sous-zone UFc)",
  dispositions: {
    "Destinations interdites": interdits(),
    "Destinations admises sous conditions": ADMIS,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Hauteur": `7 m à l'égout au plus ; ${HAUTEUR_PLAN} (art. 2.1.2)`,
    "Aspect extérieur": aspect(),
    "Stationnement": STATIONNEMENT_DG,
  },
  obligations: obligations(),
  communes: {},
};

// Secteur UFc2, zones pavillonnaires, zone pavillonnaire de faible densité (tome 2, pages PDF 372 à 382).
const UFC2 = {
  ...UFC,
  sens: "zones pavillonnaires, zone pavillonnaire de faible densité (secteur UFc2)",
  dispositions: {
    ...UFC.dispositions,
    "Destinations admises sous conditions": admis("dépôts et déversements de matériaux induits par une opération autorisée dans la zone (interdiction totale à La Trinité)"),
    "Emprise au sol": "10 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; ${piscinesVoies(2, ", 3 m à Saint-Jeannet")} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite()} (art. 2.1.3.2)`,
    "Espaces verts et abords": espacesVerts("25 % au moins du terrain en espaces verts"),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 10 % (art. 2.1.1)",
    O_HAUTEUR_7,
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "25 % au moins du terrain sera aménagé en espaces verts, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
  ),
  communes: communes(
    loc(["06149"], {
      "Destinations interdites": "dépôts et déversements de matériaux à l'air libre interdits sans exception (art. 1.2.4)",
      "Hauteur": frontale("9"),
      "Aspect extérieur": `${ACCOLEES.replace(" (art. 2.2.2)", "")} ; murs de soutènement de 1,50 m au plus (art. 2.2.2 et 2.2.8)`,
      "Stationnement": "véhicules légers : logements, 1 place par tranche de 40 m² de surface de plancher, 1 place par logement au moins, plus 1 place visiteur par tranche de 5 lots ou 5 logements ; bureaux et commerce de détail, artisanat et autres activités, 1 place par tranche de 40 m² ; hôtels et autres hébergements touristiques, 1 place pour 2 chambres ; deux-roues motorisés et vélos : logements, 1 place par tranche de 150 m² au-delà de 200 m² de surface de plancher ; bureaux et commerce de détail, 1 place par tranche de 50 m² au-delà de 100 m² ; artisanat et autres activités, 1 place par tranche de 100 m² ; hôtels, 1 place pour 4 chambres (art. 2.5)",
    }, [oFrontale("9"), O_ACCOLEES, "Chaque logement disposera d'une place de stationnement par tranche de 40 m² de surface de plancher, une au moins (art. 2.5)"]),
    loc(["06122"], {
      "Destinations admises sous conditions": SJ_COMMERCE,
      "Implantation par rapport aux voies": "piscines à 3 m au moins de la limite des emprises publiques (art. 2.1.3.1)",
      "Aspect extérieur": SJ_CLOTURES,
      "Espaces verts et abords": "50 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    }, ["50 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    ...stationnement({ sj: true }),
  ),
};

// Secteur UFc3, zones pavillonnaires, zone pavillonnaire de faible densité (tome 2, pages PDF 383 à 393).
const UFC3 = {
  ...UFC,
  sens: "zones pavillonnaires, zone pavillonnaire de faible densité (secteur UFc3)",
  dispositions: {
    ...UFC.dispositions,
    "Emprise au sol": "10 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies, au droit ou en retrait des limites d'implantation et des marges de recul graphiques ; 10 m au moins de la limite d'emprise publique de la RD2565 ; ${piscinesVoies(3)} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite(", sauf à Nice")} (art. 2.1.3.2)`,
    "Aspect extérieur": aspect({ armoires: true, hautPays: true }),
    "Espaces verts et abords": espacesVerts(SANS_POURCENTAGE),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 10 % (art. 2.1.1)",
    O_HAUTEUR_7,
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies et à 10 m au moins de celle de la RD2565 (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, sauf spécificité locale (art. 2.1.3.2)",
    O_SANS_POURCENTAGE,
  ),
  communes: communes(
    loc(["06153"], {
      "Destinations interdites": VAL_HOTEL,
      "Hauteur": "en outre, hauteur frontale fixée à 9 m (art. 2.1.2)",
      "Implantation par rapport aux limites séparatives": "à 4 m au moins des limites séparatives (art. 2.1.3.2)",
      "Aspect extérieur": VAL_ASPECT,
    }, [oFrontale("9")]),
    loc(["06032"], {
      "Hauteur": "en outre, hauteur frontale fixée à 9 m (art. 2.1.2)",
      "Aspect extérieur": "dans la bande de 20 m du plan de zonage comptée depuis la limite de la voie ou de l'emprise publique, sur la moyenne et la basse corniche, règle d'ordonnancement urbain : linéaire de façade de 12 m au plus (art. 2.2.1)",
      "Espaces verts et abords": "75 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    }, [oFrontale("9"), "Dans la bande d'ordonnancement de 20 m du plan de zonage, le linéaire de façade ne dépassera pas 12 m (art. 2.2.1)", "75 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06088"], { "Hauteur": nicehauteur("7") }),
    ...stationnement(),
  ),
};

// Secteur UFc4, zones pavillonnaires, zone pavillonnaire de faible densité (tome 2, pages PDF 394 à 408).
const UFC4 = {
  ...UFC,
  sens: "zones pavillonnaires, zone pavillonnaire de faible densité (secteur UFc4)",
  dispositions: {
    ...UFC.dispositions,
    "Destinations interdites": interdits({ voiesVallons: true }),
    "Destinations admises sous conditions": `Sauf à Saint-Jean-Cap-Ferrat : ${admis().charAt(0).toLowerCase()}${admis().slice(1)}`,
    "Emprise au sol": "8 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; 10 m au moins de la limite d'emprise publique de la RD2565 ; ${piscinesVoies(3, ", sauf à Saint-Laurent-du-Var")} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite(", sauf à Nice")} (art. 2.1.3.2)`,
    "Aspect extérieur": aspect({ armoires: true }),
    "Espaces verts et abords": espacesVerts("65 % au moins du terrain en espaces verts de pleine terre"),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 8 %, sauf spécificité locale (art. 2.1.1)",
    O_HAUTEUR_7,
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies et à 10 m au moins de celle de la RD2565 (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "65 % au moins du terrain sera aménagé en espaces verts de pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
  ),
  communes: communes(
    loc(["06114"], {
      "Destinations interdites": "commerce de détail également interdit (art. 1.1.3)",
      "Emprise au sol": `${SAR_ANNEXES_12} ; ${r151("2.1.1")}`,
      "Implantation par rapport aux voies": r151("2.1.3.1"),
      "Implantation par rapport aux limites séparatives": `annexes à 2 m au moins des limites séparatives ; ${r151("2.1.3.2 et 2.1.3.3")} ; ${SAR_ENTRE_BATIMENTS}`,
      "Espaces verts et abords": `75 % au moins du terrain en espaces verts de pleine terre ; ${r151("2.4")}`,
    }, ["Les annexes s'implanteront à 2 m au moins des limites séparatives (art. 2.1.3.2)", O_SAR_ENTRE_BATIMENTS, "75 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06122"], {
      "Destinations admises sous conditions": SJ_COMMERCE,
      "Hauteur": "hauteur à l'égout limitée à 5,50 m et hauteur frontale à 7 m (art. 2.1.2)",
      "Aspect extérieur": `balcons de 10 m de longueur au plus (art. 2.2.3) ; ${SJ_TOITURES} ; ${SJ_CLOTURES}`,
    }, ["La hauteur des constructions ne dépassera pas 5,50 m à l'égout et 7 m de hauteur frontale (art. 2.1.2)"]),
    loc(["06121"], {
      "Destinations admises sous conditions": "seules les constructions destinées à l'habitation ou aux équipements d'intérêt collectif et services publics, la liste de la zone ne s'appliquant pas (art. 1.2.4)",
      "Emprise au sol": "10 % au plus (art. 2.1.1)",
      "Hauteur": frontale("9"),
      "Aspect extérieur": SJCF_ASPECT,
    }, ["Seules les constructions destinées à l'habitation ou aux équipements d'intérêt collectif et services publics seront admises (art. 1.2.4)", "L'emprise au sol des constructions ne dépassera pas 10 % (art. 2.1.1)", oFrontale("9")]),
    loc(["06123"], {
      "Mixité sociale et fonctionnelle": "entre l'avenue Cyrnos, la route des Vespins (RM6007), la route du bord de mer (RM6098) et la limite ouest de la commune : 40 % au moins de la surface de plancher de chaque construction ou unité foncière en artisanat et commerce de détail, activités de service avec accueil d'une clientèle, restauration, autres activités des secteurs secondaire ou tertiaire ou établissements d'enseignement, de santé et d'action sociale ; rez-de-chaussée dédiés à l'artisanat et commerce de détail, aux activités de service avec accueil d'une clientèle ou à la restauration ; le long du linéaire du plan de zonage (secteur des Vespins), changement de destination des commerces et de la restauration interdit, établissements d'enseignement, de santé et d'action sociale interdits en rez-de-chaussée, activités de service ne pouvant changer que vers le commerce de détail ou la restauration (art. 1.3.4, 1.3.6 et 1.3.7)",
      "Implantation par rapport aux voies": `${piscinesVoies(5)} ; ${SLV_EXISTANT} (art. 2.1.3.1)`,
      "Implantation par rapport aux limites séparatives": `${SLV_EXISTANT} (art. 2.1.3.2) ; ${SLV_ENTRE_BATIMENTS}`,
      "Aspect extérieur": "fermeture de balcons, loggias ou vérandas et modification de l'aspect extérieur interdites, hors architecture d'ensemble ; murs-bahuts de 0,60 m au plus, clôtures pleines admises si elles répondent au caractère des constructions ou à la nature de l'occupation (art. 2.2.3 et 2.2.9)",
      "Espaces verts et abords": "80 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    }, ["Dans le secteur des Vespins, 40 % au moins de la surface de plancher de chaque construction ou unité foncière sera affectée aux activités listées à l'article 1.3.4, et les rez-de-chaussée aux commerces, services et restauration (art. 1.3.4 et 1.3.6)", O_SLV_ENTRE_BATIMENTS, "80 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
    loc(["06088"], {
      "Mixité sociale et fonctionnelle": NICE_T1_T2,
      "Hauteur": nicehauteur("7"),
      "Implantation par rapport aux voies": niceVoies("1,5"),
      "Implantation par rapport aux limites séparatives": niceLimites("1,5"),
      "Espaces verts et abords": `75 % au moins du terrain en espaces verts de pleine terre (art. 2.4) ; ${NICE_ARBRES}`,
    }, [O_NICE_T1_T2, "75 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)", O_NICE_ARBRES]),
    loc(["06059"], { "Implantation par rapport aux voies": EZE_RECULS, "Aspect extérieur": EZE_BALCONS }),
    loc(["06021"], { "Aspect extérieur": "toitures-terrasses interdites (art. 2.2.4)" }),
    ...stationnement({ sar: true, sj: true, nice: true }),
  ),
};

// Secteur UFc5, zones pavillonnaires, zone pavillonnaire de faible densité (tome 2, pages PDF 409 à 420).
const UFC5 = {
  ...UFC,
  sens: "zones pavillonnaires, zone pavillonnaire de faible densité (secteur UFc5)",
  dispositions: {
    ...UFC.dispositions,
    "Destinations interdites": interdits({ voiesVallons: true }),
    "Emprise au sol": "6 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": `À 5 m au moins de la limite d'emprise publique des voies ; 10 m au moins de la limite d'emprise publique de la RD2565 ; ${piscinesVoies(2)} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `À 5 m au moins des limites séparatives ; ${PISCINES_LIMITES} ; ${annexesLimite(", sauf à Nice")} (art. 2.1.3.2)`,
    "Aspect extérieur": aspect({ armoires: true }),
    "Espaces verts et abords": espacesVerts("70 % au moins du terrain en espaces verts, dont 35 % en pleine terre"),
  },
  obligations: obligations(
    "L'emprise au sol des constructions ne dépassera pas 6 %, sauf spécificité locale (art. 2.1.1)",
    O_HAUTEUR_7,
    "Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies et à 10 m au moins de celle de la RD2565 (art. 2.1.3.1)",
    "Les constructions s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "70 % au moins du terrain sera aménagé en espaces verts, dont 35 % en pleine terre, pourcentage augmenté de 5 % dans la trame verte et bleue (art. 2.4)",
  ),
  communes: communes(
    loc(["06109"], {
      "Emprise au sol": "8 % au plus (art. 2.1.1)",
      "Aspect extérieur": `${ACCOLEES.replace(" (art. 2.2.2)", "")} ; balcons filants interdits ; terrasses tropéziennes interdites (art. 2.2.2 à 2.2.4)`,
    }, ["L'emprise au sol des constructions ne dépassera pas 8 % (art. 2.1.1)", O_ACCOLEES]),
    loc(["06114"], { "Aspect extérieur": "balcons filants interdits (art. 2.2.3)" }),
    loc(["06088"], {
      "Mixité sociale et fonctionnelle": NICE_T1_T2,
      "Hauteur": nicehauteur("7"),
      "Implantation par rapport aux voies": niceVoies("2", true),
      "Implantation par rapport aux limites séparatives": niceLimites("2"),
      "Espaces verts et abords": NICE_ARBRES,
    }, [O_NICE_T1_T2, O_NICE_ARBRES]),
    ...stationnement({ nice: true }),
  ),
};

// Secteur UFc6, zones pavillonnaires, zone pavillonnaire de faible densité (tome 2, pages PDF 421 à 430) : chapitre
// propre à Saint-Jean-Cap-Ferrat, seule commune qu'il cite.
const UFC6 = {
  ...UFC,
  sens: "zones pavillonnaires, zone pavillonnaire de faible densité (secteur UFc6)",
  dispositions: {
    ...UFC.dispositions,
    "Destinations interdites": `Industrie, artisanat, commerce de gros et entrepôts ; exploitation forestière ; dépôts de toute nature (ferraille, véhicules accidentés ou usagés) ; ouverture et exploitation de carrières, de gravières et toute exploitation du sous-sol ; habitations légères de loisirs, résidences mobiles de loisirs et campings (art. R.111-37, R.111-41 et R.111-32 du code de l'urbanisme) ; parcs d'attraction ; affouillements et exhaussements non liés à une opération autorisée ; installations classées que l'article 1.2 n'admet pas ; ${RISQUES_ET_BRUIT} (art. 1.1)`,
    "Destinations admises sous conditions": `Hors constructions et installations nécessaires aux services publics, seulement : aménagement des constructions existantes dans leur emprise au sol à l'entrée en vigueur du PLUm (dérogation possible pour un projet au caractère architectural, patrimonial ou environnemental particulier), modification de leur aspect extérieur, extension ou surélévation dans cette emprise avec 100 m² de surface de plancher supplémentaire au plus, extension mesurée de 10 % au plus de la surface de plancher du bâtiment principal et de 100 m² au plus, reconstruction dans l'emprise existante ; constructions en sous-sol dans l'emprise actuelle, ou au-delà si 60 % de pleine terre sont atteints ; annexes aux habitations existantes à l'approbation du PLUm sans atteinte à la qualité paysagère, sans surface de plancher hors habitat, de 100 m² d'emprise cumulée au plus depuis l'approbation ; piscines et bassins d'agrément annexes aux habitations ; affouillements et exhaussements nécessaires à une construction autorisée ; dépôts et déversements de matériaux induits par une opération autorisée ; dépôts liés au service de traitement des déchets ; ${NAPPE_DU_VAR} ; ${CONDITIONS_RISQUES_ET_BRUIT} (art. 1.2)`,
    "Emprise au sol": "Non réglementée, les extensions et annexes restant bornées par l'article 1.2 (art. 2.1.1)",
    "Hauteur": `7 m à l'égout au plus ; ${HAUTEUR_PLAN} ; hauteurs différentes admises pour les constructions et installations nécessaires aux services publics ou d'intérêt collectif ; clôtures de 2 m au plus, murs-bahuts de 0,80 m au plus (art. 2.1.2)`,
    "Implantation par rapport aux voies": `À 10 m au moins de l'axe des voies ; 12 m au moins de l'axe du boulevard Général de Gaulle ; ${piscinesVoies(5)} ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "À 5 m au moins des limites séparatives ; piscines à 5 m au moins, comptés depuis le bassin ; annexes admises en limite sur 6 m de linéaire au plus, avec 2,50 m à l'égout et 3 m au faîtage au plus ; constructions de stationnement non contiguës, ouvrages des services publics et locaux techniques des administrations admis en limite jusqu'à 3 m de hauteur totale, soutènements non compris ; constructions en sous-sol et façades sur voie des garages enterrés admises jusqu'en limite si leur couverture reste à 0,80 m au moins sous le sol existant (art. 2.1.3.2)",
    "Aspect extérieur": `${TOITURES_TERRASSES} ; ${TECHNIQUES_1M} ; ${CLIMATISEURS} ; ${CLOTURES} ; ${ACCOLEES.replace(" (art. 2.2.2)", "")} (art. 2.2 et cahier de prescriptions architecturales)`,
    "Espaces verts et abords": espacesVerts("Espaces libres en espaces verts de pleine terre, avec un arbre de haute tige au moins par 100 m² ; 60 % du terrain en espaces verts de pleine terre ; reculs non clos sur l'espace public traités dans sa continuité ; arbre de haute tige abattu remplacé par une essence équivalente ; plantations et clôtures végétales d'essences régionales et diversifiées"),
  },
  obligations: obligations(
    "Hors services publics, seuls l'aménagement, l'extension limitée, la surélévation et la reconstruction des constructions existantes, les sous-sols, les annexes et les piscines admis à l'article 1.2 seront autorisés (art. 1.2)",
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
    "Les constructions s'implanteront à 10 m au moins de l'axe des voies et à 12 m au moins de l'axe du boulevard Général de Gaulle (art. 2.1.3.1)",
    "Les constructions et les piscines s'implanteront à 5 m au moins des limites séparatives (art. 2.1.3.2)",
    "60 % au moins du terrain sera aménagé en espaces verts de pleine terre, avec un arbre de haute tige au moins par 100 m² (art. 2.4)",
    O_ACCOLEES,
  ),
  communes: communes(
    loc(["06121"], { "Aspect extérieur": SJCF_ASPECT }),
  ),
};

// Sous-zone UFd, zone d'aménagement concerté « Saoga » à Saint-Blaise (selon les dispositions générales, page 5 ;
// tome 2, pages PDF 431 à 443) : un seul chapitre pour les secteurs UFd1, UFd2 et UFd3, sans spécificité locale.
// Base non exportée.
const UFD_ASPECT = "Constructions suivant la topographie, terrassements réduits au strict minimum, orientation parallèle aux courbes de niveau si possible ; enduits frotassés fins aux teintes du nuancier ; toitures simples à 2 pentes en tuiles canal ou romanes de terre cuite vieillie, mono-pentes admises pour le stationnement, toitures-terrasses admises avec un traitement qualitatif ; ballons en toiture, stores bannes et sorties de cheminée en tuyau métallique interdits ; menuiseries en métal, bois ou PVC aux teintes du nuancier, volets roulants réservés aux séjours et cuisines ; antennes et paraboles réduites, implantées hors constructions ; murs de restanques et talus de 1,20 m au plus, végétalisés ; clôtures de 1,80 m au plus, sans dispositif opacifiant, mur-bahut de 0,50 m au plus avec ouvertures pour la petite faune dans la zone 4 de la trame verte et bleue";
const UFD = {
  sens: "zones pavillonnaires, zone d'aménagement concerté « Saoga » (sous-zone UFd)",
  dispositions: {
    "Destinations interdites": interdits({ voiesVallons: true }),
    "Destinations admises sous conditions": ADMIS,
    "Mixité sociale et fonctionnelle": MIXITE,
    "Emprise au sol": "Non réglementée (art. 2.1.1)",
    "Stationnement": STATIONNEMENT_DG,
  },
  obligations: obligations(),
  communes: {},
};
const UFD_HAUTEUR = "hauteur calculée selon le cahier de prescriptions de la ZAC ; équipements d'intérêt collectif et services publics : 12 m à l'égout au plus";
const UFD_EV = "dans la trame verte et bleue, pourcentage augmenté de 5 % et 60 % des espaces verts en pleine terre ; " + COMPOSTAGE;

// Secteur UFd1, zones pavillonnaires, ZAC « Saoga » (tome 2, pages PDF 431 à 443).
const UFD1 = {
  ...UFD,
  sens: "zones pavillonnaires, zone d'aménagement concerté « Saoga » (secteur UFd1)",
  dispositions: {
    ...UFD.dispositions,
    "Hauteur": `Corps principal de l'habitation de 7 m au plus ; garages et annexes de 2,50 m au plus, sauf impossibilité technique liée au relief ; ${UFD_HAUTEUR} (art. 2.1.2)`,
    "Implantation par rapport aux voies": "Habitations à 3 m au moins de la limite d'emprise publique de la voie de desserte, sauf exceptions, et à 2 m de l'espace commun intérieur, dans les polygones d'implantation ; garages à l'alignement de la voie de desserte, sauf lots 19b et 20b (retrait de 2 m), débords de leur toiture admis au-dessus de la voie sur une longueur de tuile ; piscines à 3 m au moins de la voie de desserte, comptés depuis le bassin ; prescriptions détaillées au cahier de prescriptions de la ZAC (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "Habitations en retrait de 2 m, sauf mitoyenneté autorisée ou imposée et exceptions, dans les polygones d'implantation ; piscines à 3 m au moins ; habitation et garage mitoyens ou séparés de 2 m au moins ; terrasses, pergolas et treilles admises hors polygones dans le respect des prospects ; escaliers admis à moins de 2 m des limites s'ils en sont séparés par une haie (art. 2.1.3.2 et 2.1.3.3)",
    "Aspect extérieur": `${UFD_ASPECT} ; garages enduits, portes battantes débattant sur la voie interdites, mécanismes d'empilage ou d'enroulement intégrés au volume ; garde-corps de préférence en fer forgé ou métal ajourés ; abris voitures en bois traité ou en métal ; clôtures : sur la voie principale, mur-bahut de 0,60 m surmonté d'un grillage vert foncé de 1,20 m doublé d'une haie mixte, ailleurs grillage simple torsion vert foncé doublé d'une haie mixte, portillons de 1,50 m à 1,75 m en métal ou bois traité, sans panneau plein toute hauteur (art. 2.2)`,
    "Espaces verts et abords": `35 % de la parcelle en espaces verts de pleine terre, hors emprises des constructions, terrasses, piscines et voiries, avec un arbre de haute tige par 50 m² planté à 2 m au moins des limites séparatives ; ${UFD_EV} (art. 2.4)`,
    "Stationnement": "Une place par lot dans les espaces de stationnement mutualisés de l'aménageur, plus une place sur la parcelle sous la forme du garage du schéma du cahier de prescriptions de la ZAC (art. 2.5)",
  },
  obligations: obligations(
    "La hauteur du corps principal de l'habitation ne dépassera pas 7 m, celle des garages et annexes 2,50 m (art. 2.1.2)",
    "Les habitations s'implanteront à 3 m au moins de la voie de desserte et à 2 m de l'espace commun intérieur, dans les polygones d'implantation (art. 2.1.3.1)",
    "Les habitations s'implanteront en retrait de 2 m des limites séparatives, sauf mitoyenneté autorisée ou imposée (art. 2.1.3.2)",
    "35 % de la parcelle sera en espaces verts de pleine terre, avec un arbre de haute tige par 50 m² (art. 2.4)",
    "Chaque lot comptera un garage sur la parcelle en plus de sa place mutualisée (art. 2.5)",
  ),
};

// Secteur UFd2, zones pavillonnaires, ZAC « Saoga » (tome 2, pages PDF 431 à 443).
const UFD2 = {
  ...UFD,
  sens: "zones pavillonnaires, zone d'aménagement concerté « Saoga » (secteur UFd2)",
  dispositions: {
    ...UFD.dispositions,
    "Hauteur": `3,50 m au plus pour les constructions en limite de propriété, 7 m au plus au-delà de 3 m des limites séparatives ; ${UFD_HAUTEUR} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `Constructions principales et annexes à 5 m au moins de la limite d'emprise publique de la voie principale et de la voie de desserte ; lots 1, 2 et 3 : prospects du schéma du cahier de prescriptions de la ZAC ; piscines à 3 m au moins, comptés depuis le bassin ; constructions dédiées au stationnement admises dans la bande de 5 m pour les lots 13 à 19 et certains des lots 27 à 48 ; ${COURS_D_EAU} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "En limite ou en retrait de 2 m ; piscines à 3 m au moins ; lots 13, 14 et 15 : prospects du schéma du cahier de prescriptions de la ZAC ; en limite, habitation et annexes de stationnement attenantes, sauf adaptation au relief ; regroupement des constructions conseillé, annexe accolée à l'habitation sauf contrainte de relief (art. 2.1.3.2 et 2.1.3.3)",
    "Aspect extérieur": `${UFD_ASPECT} ; garde-corps de préférence en fer forgé ou métal ajourés ; abris voitures en bois traité ou en métal ; clôtures : sur la voie principale, mur-bahut de 0,60 m surmonté d'un grillage vert foncé de 1,20 m doublé d'une haie mixte (sauf lots 37 et 38), ailleurs grillage simple torsion vert foncé doublé d'une haie mixte (art. 2.2)`,
    "Espaces verts et abords": `35 % de la parcelle en espaces verts de pleine terre, hors emprises des constructions, terrasses, piscines et voiries, avec un arbre de haute tige par 50 m² planté à 2 m au moins des limites séparatives ; ${UFD_EV} (art. 2.4)`,
    "Stationnement": "2 places au moins par lot à l'intérieur de la parcelle : garage, abri-voiture ou aire non couverte (art. 2.5)",
  },
  obligations: obligations(
    "La hauteur des constructions ne dépassera pas 3,50 m en limite de propriété et 7 m au-delà de 3 m des limites séparatives (art. 2.1.2)",
    "Les constructions s'implanteront à 5 m au moins de la voie principale et de la voie de desserte (art. 2.1.3.1)",
    "Les constructions s'implanteront en limite ou en retrait de 2 m des limites séparatives (art. 2.1.3.2)",
    "35 % de la parcelle sera en espaces verts de pleine terre, avec un arbre de haute tige par 50 m² (art. 2.4)",
    "Chaque lot comptera 2 places de stationnement au moins sur la parcelle (art. 2.5)",
  ),
};

// Secteur UFd3, zones pavillonnaires, ZAC « Saoga » (tome 2, pages PDF 431 à 443).
const UFD3 = {
  ...UFD,
  sens: "zones pavillonnaires, zone d'aménagement concerté « Saoga » (secteur UFd3)",
  dispositions: {
    ...UFD.dispositions,
    "Hauteur": `9 m au plus ; ${UFD_HAUTEUR} (art. 2.1.2)`,
    "Implantation par rapport aux voies": "Macrolot A : à 2,5 m au moins de l'alignement, reculs paysagés intégrant accès et stationnement ; macrolot B : à 2 m au moins de l'alignement, reculs paysagés, en retrait du cheminement piéton sud avec une bande paysagée ; macrolot C : en retrait ou en limite (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "En retrait ou en limite ; bandes de recul paysagées, pouvant accueillir du stationnement dans le macrolot A ; implantation des constructions entre elles non réglementée (art. 2.1.3.2 et 2.1.3.3)",
    "Aspect extérieur": `${UFD_ASPECT} ; balcons et saillies modifiant la silhouette des maisons de village proscrits, seuls auvents en ferronnerie ou métal végétalisés admis sans dépasser sur la voie de desserte ; garde-corps ajourés au dessin unique par macrolot ; clôtures sur les voies de desserte en grillage simple torsion, garde-corps ajouré d'1 m admis pour le macrolot B (art. 2.2)`,
    "Espaces verts et abords": `10 % de la parcelle en espaces verts de pleine terre, hors emprises des constructions, terrasses, piscines et voiries, avec un arbre de haute tige par 50 m² planté à 2 m au moins des limites séparatives ; ${UFD_EV} (art. 2.4)`,
    "Stationnement": "2 places au moins par logement ; macrolot A : de part et d'autre de la voie de desserte, aires non couvertes ou bâties (boxes, garages intégrés) en majorité ; macrolots B et C : le long de la voie de desserte côté nord, aires non couvertes et bâties à parts égales, en alternance (art. 2.5)",
  },
  obligations: obligations(
    "La hauteur des constructions ne dépassera pas 9 m, 12 m à l'égout pour les équipements d'intérêt collectif et services publics (art. 2.1.2)",
    "Les constructions s'implanteront à 2,5 m au moins de l'alignement dans le macrolot A et à 2 m au moins dans le macrolot B (art. 2.1.3.1)",
    "Les bandes de recul des limites séparatives seront paysagées (art. 2.1.3.2)",
    "10 % de la parcelle sera en espaces verts de pleine terre, avec un arbre de haute tige par 50 m² (art. 2.4)",
    "Chaque logement disposera de 2 places de stationnement au moins (art. 2.5)",
  ),
};

export const ZONES = {
  UFa1: UFA1, UFa2: UFA2, UFa3: UFA3, UFa4: UFA4,
  UFb1: UFB1, UFb3: UFB3, UFb5: UFB5, UFb6: UFB6, UFb8: UFB8, UFb9: UFB9,
  UFc2: UFC2, UFc3: UFC3, UFc4: UFC4, UFc5: UFC5, UFc6: UFC6,
  UFd1: UFD1, UFd2: UFD2, UFd3: UFD3,
};
