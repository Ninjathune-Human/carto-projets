// Fiches des PPR inondation (et du porter-à-connaissance des digues du Var) de Nice et Cagnes-sur-Mer,
// rédigées à partir des documents en vigueur ; modèle et usage : app/reglements.js.
// Résumés des projets nouveaux ; les mesures sur les biens existants (titres III et IV) restent au règlement.
// Les fiches des communes de la Tinée, de la Vésubie, de Levens et de La Trinité sont dans
// reglements-inondation-1.js et -2.js.
import { FICHES as F1 } from "./reglements-inondation-1.js";
import { FICHES as F2 } from "./reglements-inondation-2.js";

// PPRi de la basse vallée du Var : règlement du 18 avril 2011 (titre II, chap. 1 : zones rouges ; chap. 2 :
// zones bleues) et révision partielle du 25 juin 2013 (titre II, chap. III : Grand Arénas, zone densément
// urbanisée). Références : « II.1.2 » = titre II, chapitre 1, section 2.
// Sujets des tableaux, communs aux documents inondation (d'après la note de référence de l'architecte).
const SUJETS = ["Nouveaux projets interdits", "Emprise au sol", "Cote d'implantation", "Parkings souterrains", "Remblais",
  "Voiries de desserte et accès", "Clôtures", "Mobilier urbain", "Zone refuge", "Établissements recevant du public", "Espaces verts"];

const BVV_ROUGE = "titre II, chap. 1";
const BVV_BLEU = "titre II, chap. 2";
const GA = "titre II, chap. III, section 1, révision partielle de 2013";

const PLEIN_AIR_REFUGE = (ref) => `Aires de plein air : aire de refuge au-dessus de la cote d'implantation, sans remblai ni déblai significatif (${ref})`;
const ESPACES_VERTS = (ref) => `Sans obstacle à l'écoulement ; arbres espacés d'au moins 5 m (${ref})`;
const CLOTURES = (ref) => `Sans mur-bahut, sans obstacle au libre écoulement des eaux (${ref})`;
const MOBILIER = (ref) => `Arrimé ou scellé (${ref})`;
const VOIRIES = (ref) => `Au-dessus de la cote d'implantation ; en dessous seulement par nécessité technique ou environnementale, avec des transparences hydrauliques suffisantes (${ref})`;

// Obligations communes aux zones bleues (section 1), reprises dans chaque zone bleue.
const OBLIGATIONS_BLEUES = [
  `Les remblais seront limités aux constructions et installations autorisées, à 4 m au moins des limites de l'unité foncière (${BVV_BLEU}, section 1, art. 1.1.1 B)`,
  `Les locaux d'activités comporteront une zone refuge située 2 m au-dessus du premier niveau aménagé (${BVV_BLEU}, section 1, art. 1.1.2)`,
  `Les voiries de desserte et les accès seront implantés au-dessus de la cote d'implantation (${BVV_BLEU}, section 1, art. 1.1.2)`,
  `Les réseaux seront mis hors d'eau ou étanchéifiés, les cuves arrimées et le mobilier urbain scellé (${BVV_BLEU}, section 1, art. 1.1.2)`,
  `Un établissement recevant plus de 20 personnes sera doté de mesures d'information, de mise en sécurité et d'évacuation, et d'un plan de secours (${BVV_BLEU}, section 1, art. 1.2)`,
];

// Zone bleue de la basse vallée du Var : interdictions, emprise, cote (avec et sans cote de référence), section.
function zoneBleue({ section, sens, interdits, emprise, cote, parkings, obligations = [] }) {
  const ref = (art) => `${BVV_BLEU}, section ${section}, art. ${art}`;
  return {
    famille: "B",
    sens,
    dispositions: {
      "Nouveaux projets interdits": `${interdits} (${ref("1.1.1 A")})`,
      "Emprise au sol": `${emprise} (${ref("1.1.1 B")})`,
      "Cote d'implantation": `${cote} (${ref("1.1.2")})`,
      "Parkings souterrains": `${parkings} (${ref(/autoris/.test(parkings) ? "1.1.2 et 1.2" : "1.1.1 A")})`,
    },
    obligations: [
      `Le premier niveau aménageable sera calé au moins à la cote d'implantation : ${cote.charAt(0).toLowerCase()}${cote.slice(1)} (${ref("1.1.2")})`,
      `L'emprise au sol respectera la règle de la zone : ${emprise.charAt(0).toLowerCase()}${emprise.slice(1)} (${ref("1.1.1 B")})`,
      ...obligations.map((o) => `${o} (${ref(o.startsWith("L'accès") ? "1.1.2 et 1.2" : "1.2")})`),
      ...OBLIGATIONS_BLEUES,
    ],
  };
}

// Dispositions du Grand Arénas (révision partielle de 2013), ajoutées à celles des zones B5 et B6.
const GA_INTERDITS = "Grand Arénas : bâtiments de classe 1, projets menaçant la sécurité publique ou source de pollution en crue, reconstruction à l'identique après inondation, établissements accueillant des personnes vulnérables (maisons de retraite, établissements pour personnes à mobilité réduite, EHPAD, prisons, campings, écoles, collèges et lycées) ; crèches admises si accès et premiers niveaux hors d'eau";
const GA_COTE = "Grand Arénas : cote de référence de la carte 6/6 A ; habitations au-dessus de la cote d'implantation ; autres constructions admises en dessous sans occupation permanente, fermées et rendues étanches en vigilance rouge, après étude de vulnérabilité, plan d'alerte et de secours et avec zone refuge";
const GA_PARKINGS = "Grand Arénas : parkings admis sous la cote d'implantation si leurs accès sont au-dessus ou équipés de portes étanches ; aires de stationnement au-dessus de la cote";
const GA_REMBLAIS = "Grand Arénas : remblais faisant obstacle (îlots étanches) localisés et limités selon le plan de zonage 6/6 A";
const GA_VOIRIES = "Grand Arénas : infrastructures admises sous la cote d'implantation si équipements et réseaux sensibles étanches ou hors d'eau, avec alerte et signalétique d'inondabilité";
const OBLIGATIONS_GA = [
  `Les bâtiments d'habitation auront leur premier niveau aménageable au-dessus de la cote d'implantation (${GA}, art. 1.1.2)`,
  `Les îlots étanches et les remblais respecteront la localisation et l'emprise du plan de zonage 6/6 A (${GA}, art. 1.1.2)`,
  `Les niveaux placés sous la cote d'implantation n'accueilleront ni occupation humaine permanente ni équipement sensible à l'eau, et seront rendus étanches en vigilance rouge (${GA}, art. 1.1.2)`,
  `Une étude de vulnérabilité et un plan d'alerte et de secours seront réalisés avant la demande d'autorisation d'urbanisme (${GA}, art. 1.1.2)`,
  `Une zone refuge accessible et dimensionnée selon la capacité d'accueil sera prévue (${GA}, art. 1.1.2)`,
  `Les accès des parkings situés sous la cote d'implantation seront relevés ou équipés de portes étanches (${GA}, art. 1.1.2)`,
];

const B5 = {
  section: 6,
  sens: "aléa nul en crue de base, faible à moyen en crue exceptionnelle ; constructible sous prescriptions",
  interdits: "Bâtiments de classe 1 et leur reconstruction",
  emprise: "Constructions, installations et remblais limités à 50 % de la partie inondable de l'unité foncière (apprécié sur tout le secteur en cas de plan de masse au PLU) ; serres 80 %",
  cote: "Cote de référence ; sans cote de référence, terrain naturel + 0,50 m",
  parkings: "Parkings en sous-sol autorisés, accès des véhicules et des piétons au-dessus de la cote d'implantation ou porte étanche, avec dispositif d'alerte",
  obligations: ["L'accès du parking souterrain sera relevé au-dessus de la cote d'implantation ou équipé d'une porte étanche, avec un dispositif d'alerte"],
};
const B6 = {
  section: 7,
  sens: "aléa nul en crue de base, fort à très fort en crue exceptionnelle ; constructible sous prescriptions",
  interdits: "Bâtiments de classe 1 et leur reconstruction",
  emprise: "Constructions, installations et remblais limités à 50 % de la partie inondable de l'unité foncière ; serres 60 %",
  cote: "Cote de référence + 0,25 m ; sans cote de référence, terrain naturel + 1 m",
  parkings: "Parkings collectifs souterrains autorisés, accès relevé au-dessus de la cote d'implantation ou porte étanche, avec dispositif d'alerte",
  obligations: [
    "L'accès du parking souterrain sera relevé au-dessus de la cote d'implantation ou équipé d'une porte étanche, avec un dispositif d'alerte",
    "Un projet de loisirs sera doté d'un dispositif d'alerte",
  ],
};

// Zone du Grand Arénas : zone B5 ou B6 complétée par la section 1 de la révision partielle de 2013.
function zoneGrandArenas(base, sens) {
  const z = zoneBleue(base);
  const ajout = (sujet, texte) => (z.dispositions[sujet] ? `${z.dispositions[sujet]} ; ${texte} (${GA}, art. 1.1)` : `${texte} (${GA}, art. 1.1)`);
  return {
    ...z,
    sens,
    dispositions: {
      ...z.dispositions,
      "Nouveaux projets interdits": ajout("Nouveaux projets interdits", GA_INTERDITS),
      "Cote d'implantation": ajout("Cote d'implantation", GA_COTE),
      "Parkings souterrains": ajout("Parkings souterrains", GA_PARKINGS),
      "Remblais": `${GA_REMBLAIS} (${GA}, art. 1.1.2)`,
      "Voiries de desserte et accès": `${GA_VOIRIES} (${GA}, art. 1.1.2)`,
    },
    // Au Grand Arénas, les infrastructures et voiries peuvent être admises sous la cote d'implantation.
    // Au Grand Arénas, la cote ne s'impose qu'aux habitations (les autres constructions peuvent être en dessous).
    obligations: [...OBLIGATIONS_GA, ...z.obligations.filter((o) => !o.startsWith("Les voiries de desserte") && !o.startsWith("Le premier niveau aménageable"))],
  };
}

// Zone rouge R1, R2 ou R3 : exceptions admises, cote d'implantation, prescriptions communes.
function zoneRouge({ section, sens, admis, cote, obligations = [] }) {
  const ref = (art) => `${BVV_ROUGE}, section ${section}, art. ${art}`;
  return {
    famille: "R",
    sens,
    dispositions: {
      "Nouveaux projets interdits": `Seuls sont admis : ${admis} ; reconstruction après inondation interdite (${ref("1.1.1")})`,
      "Cote d'implantation": `${cote} (${ref("1.1.2")})`,
      "Voiries de desserte et accès": VOIRIES(ref("1.1.2")),
      "Clôtures": CLOTURES(ref("1.1.2")),
      "Mobilier urbain": MOBILIER(ref("1.1.2")),
      "Zone refuge": PLEIN_AIR_REFUGE(ref("1.1.2")),
      "Espaces verts": ESPACES_VERTS(ref("1.1.2")),
    },
    obligations: [
      `Aucune construction nouvelle hors des exceptions limitatives de la zone ne sera réalisée (${ref("1.1.1")})`,
      `Un ouvrage admis sera calé au moins à la cote d'implantation : ${cote.charAt(0).toLowerCase()}${cote.slice(1)} (${ref("1.1.2")})`,
      `Une aire de plein air comportera une aire de refuge au-dessus de la cote d'implantation et un affichage du risque et des consignes (${ref("1.1.2 et 1.2")})`,
      ...obligations.map((o) => `${o} (${ref("1.1.2")})`),
    ],
  };
}

const ADMIS_ROUGE = "ouvrages réduisant le risque, clôtures sans mur-bahut, piscines, infrastructures, voiries et réseaux, ouvrages de services publics sans occupation permanente, mobilier urbain, aires de plein air avec leurs locaux techniques, serres sans remblai (emprise 60 %), reconstruction hors classes 1 et 2 après un sinistre autre que l'inondation";
const ADMIS_AGRICOLE = ", bâtiments agricoles sans occupation permanente (emprise 30 %)";

const BVV = {
  id: "BVV_IN_2013",
  nom: "Plan de prévention des risques naturels prévisibles d'inondation de la basse vallée du Var",
  nomCourt: "PPRi de la basse vallée du Var",
  approbation: "approuvé le 18 avril 2011, révisé partiellement le 25 juin 2013 (secteur du Grand Arénas) et modifié le 15 janvier 2014, le 2 décembre 2020 et le 16 février 2024",
  lien: "https://www.alpes-maritimes.gouv.fr/Actions-de-l-Etat/Environnement-risques-naturels-et-technologiques/Les-risques-naturels-et-technologiques/Les-Plans-de-Prevention-des-Risques-PPR-et-Porter-a-Connaissance-PAC/PPR-et-PAC-approuves/NICE/PPR",
  lienLibelle: "Règlement et pièces du PPR",
  sujets: SUJETS,
  familles: {
    R: {
      libelle: "zones R0 à R3",
      dispositions: {
        "Nouveaux projets interdits": `Tous travaux, ouvrages, remblais, aires de stationnement, aménagements et constructions, hors des exceptions limitatives de chaque zone (${BVV_ROUGE}, art. 1.1.1 de chaque section)`,
      },
    },
    B: {
      libelle: "zones B1 à B6",
      dispositions: {
        "Nouveaux projets interdits": `Activités stockant ou produisant des matières polluantes ou dangereuses en cas de submersion, sauf services publics ; reconstruction des bâtiments de classe 1 (${BVV_BLEU}, section 1, art. 1.1.1 A)`,
        "Emprise au sol": `Fixée par zone ; dans la zone densément urbanisée délimitée au zonage, elle peut être adaptée au tissu urbain (titre II, chap. III, section 3, révision partielle de 2013)`,
        "Cote d'implantation": `Premier niveau aménageable et plates-formes (dont aires de stationnement) au moins à la cote d'implantation de la zone, sauf aires de sport et de loisirs et serres ; ouvrages techniques de services publics admis en dessous sans occupation permanente (${BVV_BLEU}, section 1, art. 1.1.2)`,
        "Remblais": `Limités aux constructions et installations autorisées, avec un recul d'au moins 4 m des limites de l'unité foncière (${BVV_BLEU}, section 1, art. 1.1.1 B)`,
        "Voiries de desserte et accès": VOIRIES(`${BVV_BLEU}, section 1, art. 1.1.2`),
        "Clôtures": CLOTURES(`${BVV_BLEU}, section 1, art. 1.1.2`),
        "Mobilier urbain": MOBILIER(`${BVV_BLEU}, section 1, art. 1.1.2`),
        "Zone refuge": `Locaux d'activités : zone refuge 2 m au-dessus du premier niveau aménagé ; aires de plein air : aire de refuge au-dessus de la cote d'implantation (${BVV_BLEU}, section 1, art. 1.1.2)`,
        "Établissements recevant du public": `Au-delà de 20 personnes : prescriptions d'information, de mise en sécurité et d'évacuation, et plan de secours (${BVV_BLEU}, section 1, art. 1.2)`,
        "Espaces verts": ESPACES_VERTS(`${BVV_BLEU}, section 1, art. 1.1.2`),
      },
    },
  },
  zones: {
    R0: {
      famille: "R",
      sens: "zone d'écoulement du Var (lit mineur endigué) et des vallons affluents ; inconstructible",
      dispositions: {
        "Nouveaux projets interdits": `Seuls sont admis les ouvrages réduisant le risque, les infrastructures publiques de transport et les réseaux d'eau, de gaz et d'électricité, sans aggravation du risque (${BVV_ROUGE}, section 1, art. 1.1.1)`,
      },
      obligations: [`Aucune construction ni aire de stationnement ne sera réalisée (${BVV_ROUGE}, section 1, art. 1.1.1)`],
    },
    R1: zoneRouge({
      section: 2, sens: "risque fort (hauteurs d'eau et vitesses élevées) ; inconstructible sauf exceptions",
      admis: ADMIS_ROUGE + ADMIS_AGRICOLE + ", abris de jardin légers, citernes et cuves",
      cote: "Cote de référence + 0,50 m ; sans cote de référence, terrain naturel + 1,50 m",
    }),
    R2: zoneRouge({
      section: 3, sens: "risque moyen en milieu non urbanisé, champ d'expansion des crues à préserver ; inconstructible sauf exceptions",
      admis: ADMIS_ROUGE + ADMIS_AGRICOLE + ", abris de jardin légers, citernes et cuves, bâtiments d'accueil des aires de plein air au-dessus de la cote, restauration ou reconstruction des bâtiments de classes 2 et 3 à surface constante avec réduction de la vulnérabilité et plan de secours",
      cote: "Cote de référence + 0,50 m ; sans cote de référence, terrain naturel + 1 m",
    }),
    R3: zoneRouge({
      section: 4, sens: "bande de sécurité le long des digues et des berges ; inconstructible sauf exceptions",
      admis: ADMIS_ROUGE + ", centrales solaires au sol après étude de danger, hors aval des digues et hors bande de 50 m à l'arrière des berges et digues",
      cote: "Cote de référence + 0,50 m ; sans cote de référence, terrain naturel + 1,50 m",
    }),
    B1: zoneBleue({
      section: 2, sens: "aléa faible en crue de base, faible à moyen en crue exceptionnelle ; constructible sous prescriptions",
      interdits: "Bâtiments de classe 1 et leur reconstruction ; sous-sols et parkings souterrains",
      emprise: "Constructions, installations et remblais limités à 30 % de la partie inondable de l'unité foncière ; serres 60 %",
      cote: "Cote de référence + 0,10 m ; sans cote de référence, terrain naturel + 0,50 m",
      parkings: "Sous-sols et parkings souterrains interdits",
    }),
    B2: zoneBleue({
      section: 3, sens: "aléa moyen en crue de base, faible à moyen en crue exceptionnelle ; constructible sous prescriptions",
      interdits: "Bâtiments de classes 1 et 2, reconstruction des bâtiments de classe 1 ; sous-sols et parkings souterrains",
      emprise: "Constructions, installations et remblais limités à 30 % de la partie inondable de l'unité foncière ; serres 60 %",
      cote: "Cote de référence + 0,25 m ; sans cote de référence, terrain naturel + 1 m",
      parkings: "Sous-sols et parkings souterrains interdits",
      obligations: ["Un projet de loisirs sera doté d'un dispositif d'alerte"],
    }),
    B3: zoneBleue({
      section: 4, sens: "aléa faible en crue de base, fort à très fort en crue exceptionnelle ; constructible sous prescriptions",
      interdits: "Bâtiments de classes 1 et 2, reconstruction des bâtiments de classe 1 ; sous-sols et parkings souterrains",
      emprise: "Constructions, installations et remblais limités à 30 % de la partie inondable de l'unité foncière ; serres 60 %",
      cote: "Cote de référence + 0,25 m ; sans cote de référence, terrain naturel + 1 m",
      parkings: "Sous-sols et parkings souterrains interdits",
      obligations: ["Un projet de loisirs sera doté d'un dispositif d'alerte"],
    }),
    B4: zoneBleue({
      section: 5, sens: "aléa moyen en crue de base, fort à très fort en crue exceptionnelle ; constructible sous prescriptions",
      interdits: "Bâtiments de classes 1 et 2 et leur reconstruction ; sous-sols et parkings souterrains",
      emprise: "Constructions, installations et remblais limités à 30 % de la partie inondable de l'unité foncière ; serres 60 %",
      cote: "Cote de référence + 0,25 m ; sans cote de référence, terrain naturel + 1 m",
      parkings: "Sous-sols et parkings souterrains interdits",
      obligations: ["Un projet de loisirs sera doté d'un dispositif d'alerte"],
    }),
    B5: zoneBleue(B5),
    B6: zoneBleue(B6),
    B5GA: zoneGrandArenas(B5, "zone B5 du secteur du Grand Arénas (aléa nul en crue de base, faible à moyen en crue exceptionnelle), soumise aussi à la révision partielle de 2013"),
    B6GA: zoneGrandArenas(B6, "zone B6 du secteur du Grand Arénas (aléa nul en crue de base, fort à très fort en crue exceptionnelle), soumise aussi à la révision partielle de 2013"),
    IGA: {
      famille: "B",
      sens: "îlot d'implantation du Grand Arénas : îlot étanche délimité au plan de zonage 6/6 A, conçu pour rester hors d'eau, où s'implantent les constructions",
      dispositions: {
        "Nouveaux projets interdits": `${GA_INTERDITS} (${GA}, art. 1.1.1 A)`,
        "Cote d'implantation": `${GA_COTE} (${GA}, art. 1.1.2)`,
        "Parkings souterrains": `${GA_PARKINGS} (${GA}, art. 1.1.2)`,
        "Remblais": `${GA_REMBLAIS} (${GA}, art. 1.1.2)`,
        "Voiries de desserte et accès": `${GA_VOIRIES} (${GA}, art. 1.1.2)`,
      },
      obligations: [...OBLIGATIONS_GA, ...OBLIGATIONS_BLEUES.filter((o) => !o.startsWith("Les voiries de desserte"))],
    },
    NR: { famille: null, sens: "secteur non réglementé par le PPRi", dispositions: {}, obligations: [] },
  },
};

// PPRi du Paillon (Nice), règlement d'août 1999 : titre II (cotes), titre III, chap. 1 (rouge) et chap. 2 (bleue).
const PAILLON = {
  id: "NI_IN_1986",
  nom: "Plan de prévention des risques naturels prévisibles d'inondation du Paillon",
  nomCourt: "PPRi du Paillon",
  approbation: "approuvé le 17 novembre 1999",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26824/222162/file/Reglement.pdf",
  sujets: SUJETS,
  familles: { R: { libelle: "zone rouge", dispositions: {} }, B: { libelle: "zone bleue", dispositions: {} } },
  zones: {
    R: {
      famille: "R",
      sens: "risque fort (hauteurs d'eau, vitesses, enclavement) ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, remblais, aires de stationnement, aménagements et constructions, et la reconstruction après une crue ; seuls sont admis l'entretien, les ouvrages réduisant le risque, les couvertures du Paillon laissant passer la crue de référence, les changements de destination et surélévations sans hausse notable des personnes exposées, la reconstruction après un sinistre autre que la crue (art. III.1 et III.2)",
        "Cote d'implantation": "Reconstruction admise avec le premier niveau aménageable à la cote de référence de la crue (art. III.2)",
        "Voiries de desserte et accès": "Infrastructures publiques de transport au-dessus de la cote de référence, en dessous par nécessité technique, économique ou environnementale, avec des transparences suffisantes (art. III.2)",
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues (art. III.2)",
        "Mobilier urbain": "Arrimé ou scellé (art. III.2)",
        "Zone refuge": "Locaux des aires de plein air, de sport ou de loisirs : aire de refuge au-dessus de la cote de référence (art. III.2)",
        "Espaces verts": "Aires de plein air et espaces verts sans exhaussement de sol (art. III.2)",
      },
      obligations: [
        "Aucune construction nouvelle hors des exceptions de la zone rouge ne sera réalisée (art. III.1)",
        "Une aire de plein air comportera ses seuls locaux techniques, avec une aire de refuge au-dessus de la cote de référence (art. III.2)",
      ],
    },
    B: {
      famille: "B",
      sens: "risque modéré ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": "Activités polluantes ou dangereuses (sauf services publics, étanches jusqu'à 1,50 m au-dessus de la cote de référence) ; établissements recevant du public de 1re à 4e catégorie, sauf plein air ; crèches, jardins d'enfants, haltes-garderies, écoles maternelles et primaires ; parcs résidentiels de loisirs, campings (art. III.5)",
        "Emprise au sol": "Constructions, installations et remblais limités à 30 % de la partie inondable de l'unité foncière, répartis par zone du PAZ en ZAC ; en zone urbaine dense à front continu, en l'absence d'autre implantation possible ou pour l'accessibilité des personnes à mobilité réduite, les règles peuvent être adaptées jusqu'à lever la limite d'emprise (art. III.6)",
        "Cote d'implantation": "Premier niveau aménageable et plates-formes (aires de stationnement) au moins à la cote de référence + 0,20 m, sauf aires de sport et de loisirs ; en zone urbaine dense, aux mêmes conditions, les règles peuvent être adaptées pour admettre une construction en dessous, avec ouvertures étanches et aires de refuge (art. II.2 et III.6)",
        "Parkings souterrains": "En zone urbaine dense, constructions à usage de stationnement sous la cote avec portes étanches ou seuil hors d'eau et système d'alarme (art. III.6)",
        "Remblais": "Limités aux constructions et installations autorisées, à 4 m au moins des limites de l'unité foncière ; comblements jusqu'au niveau des terrains voisins (art. III.6)",
        "Voiries de desserte et accès": "Au-dessus de la cote de référence, avec ouvrages de transparence hydraulique ; aires de stationnement des infrastructures au-dessus de la cote d'implantation (art. III.6)",
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues (art. III.6)",
        "Mobilier urbain": "Arrimé ou scellé ; citernes et cuves arrimées et étanches (art. III.6)",
        "Zone refuge": "En zone urbaine dense, aires de refuge à la cote d'implantation, dimensionnées selon l'occupation (art. III.6)",
        "Établissements recevant du public": "De 1re à 4e catégorie interdits sauf plein air, avec prescriptions d'information, d'alerte et d'évacuation (art. III.5)",
        "Espaces verts": "Arbres plantés avec des intervalles d'au moins 5 m perpendiculairement au courant (art. III.6)",
      },
      obligations: [
        "Le premier niveau aménageable sera calé au moins à la cote de référence + 0,20 m (art. II.2 et III.6)",
        "La demande d'autorisation comportera un plan coté en NGF montrant les cotes d'implantation sur les coupes et façades (art. II.3)",
        "L'emprise au sol des constructions, installations et remblais sera limitée à 30 % de la partie inondable de l'unité foncière (art. III.6)",
        "Les remblais seront limités au projet et tenus à 4 m au moins des limites de l'unité foncière (art. III.6)",
        "Les réseaux seront mis hors d'eau ou étanchéifiés, les cuves arrimées et le mobilier urbain scellé (art. III.6)",
      ],
    },
  },
};

// Porter-à-connaissance des débordements du Var au droit des digues de CAP 3000 et du Grand Arénas
// (février 2023, modifié le 26 novembre 2024) : cahier des recommandations, rendu opposable par l'article
// R. 111-2 du code de l'urbanisme. Références : « II.1.1.1 » = chapitre II, 1 (projets nouveaux), 1.1.1.
const PAC = "cahier, II.1";
const PAC_DIGUES_VAR = {
  id: "NI_IN_2023",
  nom: "Porter-à-connaissance de l'État relatif aux débordements du Var au droit des systèmes d'endiguement de CAP 3000 et du Grand Arénas",
  nomCourt: "porter-à-connaissance des digues du Var",
  approbation: "établi en février 2023 et modifié le 26 novembre 2024 ; ses recommandations sont opposables au titre de l'article R. 111-2 du code de l'urbanisme",
  lien: "https://www2.nice.fr/urbanisme/plu-metropolitain/maj7/pieces-annexes/0%20-%20Metropole/2-AutresAnnexes_PLUm/X-PPR/PAC%20d%C3%A9bordement%20VAR%20CAP%203000%20et%20GRAND%20ARENAS/Modif_1/2024_11_26_PAC_var_modif1.pdf",
  lienLibelle: "Cahier de recommandations",
  reserve: "Seul le document de l'État fait foi.",
  sujets: SUJETS,
  familles: { PAC: { libelle: "zone inondable du porter-à-connaissance", dispositions: {} } },
  zones: {
    B: {
      famille: "PAC",
      sens: "zone inondable par débordement du Var pour la crue de référence de 3 800 m³/s, en arrière des digues ; inconstructible sauf exceptions ; ses recommandations s'appliquent en complément du PPRi par l'article R. 111-2 du code de l'urbanisme, et hors de cette zone seul le PPRi s'applique",
      dispositions: {
        "Nouveaux projets interdits": `Tous travaux, ouvrages, remblais, aires de stationnement, aménagements et constructions, et la reconstruction après une crue ; seuls sont admis les ouvrages réduisant le risque, clôtures, piscines, infrastructures et voiries, ouvrages techniques nécessaires aux services publics, réseaux, mobilier urbain, aires de plein air, serres (emprise 60 %), centrales solaires au sol sous conditions, reconstruction hors classes 1 et 2 après un sinistre autre que l'inondation, modifications non substantielles de projets déjà autorisés (${PAC}.1.1 A et B)`,
        "Cote d'implantation": `Cote de référence du PPRi + 0,50 m ; sans cote de référence, terrain naturel + 1,50 m (${PAC}.1.2)`,
        "Voiries de desserte et accès": VOIRIES(`${PAC}.1.2`),
        "Clôtures": CLOTURES(`${PAC}.1.2`),
        "Mobilier urbain": MOBILIER(`${PAC}.1.2`),
        "Zone refuge": PLEIN_AIR_REFUGE(`${PAC}.1.2`),
        "Espaces verts": ESPACES_VERTS(`${PAC}.1.2`),
      },
      obligations: [
        `Aucune construction nouvelle hors des exceptions du porter-à-connaissance ne sera réalisée (${PAC}.1.1 A)`,
        `Un ouvrage admis sera calé au moins à la cote d'implantation : cote de référence + 0,50 m, ou terrain naturel + 1,50 m (${PAC}.1.2)`,
        `Une aire de plein air comportera une aire de refuge au-dessus de la cote d'implantation et un affichage du risque et des consignes (${PAC}.1.2 et ${PAC}.2)`,
      ],
    },
  },
};

// PPRi de Cagnes-sur-Mer (Malvan, Cagne, vallon des Vaux, Loup), règlement modifié de novembre 2002.
const CAGNES = {
  id: "CM_IN_2001",
  nom: "Plan de prévention des risques naturels prévisibles d'inondation de Cagnes-sur-Mer",
  nomCourt: "PPRi de Cagnes-sur-Mer",
  approbation: "approuvé le 31 octobre 2001 et modifié le 27 novembre 2002",
  lien: "https://www2.nice.fr/urbanisme/plu-metropolitain/maj7/pieces-annexes/Cagnes-sur-Mer/2-AutresAnnexes_PLUm/X-PPR/INONDATION/M1_2002/ReglementModif1.pdf",
  sujets: SUJETS,
  familles: { R: { libelle: "zone rouge", dispositions: {} }, B: { libelle: "zone bleue", dispositions: {} } },
  zones: {
    R: {
      famille: "R",
      sens: "risque fort (hauteurs d'eau, vitesses, enclavement), y compris les lits des vallons et canaux non dessinés avec 3 m de recul depuis les berges ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, remblais, aires de stationnement, aménagements et constructions, et la reconstruction après une crue ; seuls sont admis l'entretien, les ouvrages réduisant le risque, les changements de destination et surélévations sans hausse notable des personnes exposées, les extensions agricoles limitées à 30 %, les serres (emprise 60 %), carrières sans installations fixes (art. III.1 et III.2)",
        "Cote d'implantation": "Cote de référence de la crue ; à défaut de cote NGF, terrain naturel + 1 m ; reconstruction admise avec le premier niveau à cette cote (art. II.1 et III.2)",
        "Voiries de desserte et accès": "Au-dessus de la cote de référence, en dessous par nécessité technique, économique ou environnementale, avec des transparences suffisantes (art. III.2)",
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues ; murets de ceinture des habitations existantes limités (art. III.2)",
        "Mobilier urbain": "Arrimé ou scellé ; citernes et cuves arrimées et étanches (art. III.2)",
        "Zone refuge": "Locaux des aires de plein air, de sport ou de loisirs : aire de refuge au-dessus de la cote de référence (art. III.2)",
        "Espaces verts": "Aires de plein air sans exhaussement (sauf golf, compensé) ; arbres espacés d'au moins 5 m perpendiculairement au courant (art. III.2)",
      },
      obligations: [
        "Aucune construction nouvelle hors des exceptions de la zone rouge ne sera réalisée (art. III.1)",
        "Une aire de plein air comportera ses seuls locaux techniques, avec une aire de refuge au-dessus de la cote de référence (art. III.2)",
      ],
    },
    B: {
      famille: "B",
      sens: "risque modéré lié aux crues torrentielles (hauteurs et vitesses faibles) ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": "Activités polluantes ou dangereuses (sauf services publics, étanches jusqu'à 1,50 m au-dessus de la cote de référence) ; surfaces de vente de plus de 1 000 m² ; hôpitaux, maisons de retraite, établissements pour personnes à mobilité réduite, crèches, jardins d'enfants, haltes-garderies, écoles maternelles et primaires, colonies de vacances, maisons d'arrêt ; parcs résidentiels de loisirs, campings (art. III.5)",
        "Emprise au sol": "Constructions, installations et remblais limités à 30 % de la partie inondable de l'unité foncière, répartis par zone du PAZ en ZAC ; serres 60 % ; en zone urbaine déjà constituée, les règles peuvent être adaptées au tissu urbain jusqu'à lever la limite d'emprise (art. III.6)",
        "Cote d'implantation": "Premier niveau aménageable et plates-formes (aires de stationnement) au moins à la cote de référence + 0,20 m, sauf aires de sport et de loisirs et serres ; en zone urbaine déjà constituée, les règles peuvent être adaptées pour admettre une construction en dessous, avec ouvertures étanches et aires de refuge (art. II.2 et III.6)",
        "Parkings souterrains": "En zone urbaine déjà constituée, constructions à usage de stationnement sous la cote avec portes étanches ou seuil hors d'eau et système d'alarme (art. III.6)",
        "Remblais": "Limités aux constructions et installations autorisées, à 4 m au moins des limites de l'unité foncière ; comblements jusqu'au niveau des terrains voisins (art. III.6)",
        "Voiries de desserte et accès": "Sans obstacle à l'écoulement ; infrastructures au-dessus de la cote de référence et leurs aires de stationnement au-dessus de la cote d'implantation (art. III.6)",
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues (art. III.6)",
        "Mobilier urbain": "Arrimé ou scellé ; citernes et cuves arrimées et étanches (art. III.6)",
        "Zone refuge": "En zone urbaine déjà constituée, aires de refuge à la cote d'implantation, dimensionnées selon l'occupation (art. III.6)",
        "Établissements recevant du public": "Admis hors des établissements interdits, avec des prescriptions d'information, de mise en sécurité et d'évacuation (art. III.6)",
        "Espaces verts": "Arbres plantés avec des intervalles d'au moins 5 m perpendiculairement au courant (art. III.6)",
      },
      obligations: [
        "Le premier niveau aménageable sera calé au moins à la cote de référence + 0,20 m (art. II.2 et III.6)",
        "La demande d'autorisation comportera un plan coté en NGF montrant les cotes d'implantation sur les coupes et façades (art. II.3)",
        "L'emprise au sol des constructions, installations et remblais sera limitée à 30 % de la partie inondable de l'unité foncière (art. III.6)",
        "Un établissement recevant du public sera doté de mesures d'information, de mise en sécurité et d'évacuation (art. III.6)",
        "Les réseaux seront mis hors d'eau ou étanchéifiés, les cuves arrimées et le mobilier urbain scellé (art. III.6)",
      ],
    },
  },
};

/** Fiches des documents inondation, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const REGLEMENTS_INONDATION = [BVV, PAILLON, PAC_DIGUES_VAR, CAGNES, ...F1, ...F2];
