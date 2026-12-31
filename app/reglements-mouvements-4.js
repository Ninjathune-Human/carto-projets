// Fiches des PPR mouvements de terrain de La Roquette-sur-Var, de La Trinité, de Saint-André-de-la-Roche et de
// Saint-Blaise, rédigées à partir des règlements en vigueur ; modèle et usage : app/reglements.js et
// app/reglements-mouvements.js. Résumés du titre II (projets nouveaux et biens existants) et des mesures du
// titre III ou IV à la charge des propriétaires ; les mesures à la charge des collectivités restent au règlement.
//
// La Roquette-sur-Var, La Trinité et Saint-André-de-la-Roche écrivent les prescriptions des zones bleues par
// phénomène (lettres du code), cumulatives quand un terrain en compte plusieurs : chaque zone du service y
// reçoit la somme des prescriptions de ses lettres. Saint-Blaise écrit un article par groupe de zones bleues :
// une famille par groupe, comme le modèle de Nice.

// Sujets des tableaux des PPR mouvements de terrain (copie de app/reglements-mouvements.js).
const SUJETS_MVT = ["Nouveaux projets interdits", "Projets admis", "Étude géotechnique", "Stabilité et parades",
  "Rejets d'eaux", "Implantation", "Accès, réseaux et terrassements", "Végétation", "Stockages"];
// Les quatre règlements fixent des règles parasismiques.
const SUJETS = [...SUJETS_MVT, "Séisme"];

/** « A », « A et B », « A, B et C ». */
const enumeration = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} et ${l.at(-1)}` : l[0] ?? "");

const NON_EXPOSEE = { famille: null, sens: "zone non exposée aux mouvements de terrain (zone blanche du PPR)", dispositions: {}, obligations: [] };
const ABSENTE = { famille: null, sens: "code du service PPR absent du règlement ; zone à vérifier sur le plan de zonage", dispositions: {}, obligations: [] };

// Textes communs (formules du modèle de Nice quand le règlement dit la même chose).
const LOISIRS = "Habitations légères de loisirs, parcs résidentiels de loisirs, parcs d'attraction, création et extension de terrains de camping et de caravaning";
const SURCHARGE = "Dépôts et stockages de matériaux ou matériels apportant une surcharge dangereuse, actions déstabilisant le sol (déboisement, excavation, remblais)";
const EPANDAGE_NEUF = "Épandage d'eau en surface ou en profondeur lié à des bâtiments nouveaux";
const STOCKAGE_ABRI = "Produits dangereux ou polluants stockés à l'abri des impacts, et seulement ceux nécessaires à l'utilisation et à l'exploitation des bâtiments autorisés (combustibles de chauffage par exemple)";
const CONTENU_ETUDE = "contexte géologique et caractéristiques mécaniques du terrain, moyens garantissant la sécurité du projet sans aggraver les risques sur les parcelles voisines, positionnement des constructions, niveau et type de fondations, terrassements et surcharges, voies, accès et réseaux, eaux pluviales, contraintes du chantier";
const ATTEINTE = "Projet précisant le risque d'atteinte par les éboulements et les parades mises en œuvre pour s'en prémunir";
const PRECAIRE = "Projet adapté à la nature du terrain pour respecter sa stabilité précaire";
const TASSEMENTS = "Projet résistant aux tassements différentiels";
const CAVITES = "Projet tenant compte de la présence éventuelle de cavités et adapté en conséquence";
const RECUL_3_5 = "Recul d'au moins 3 m de la crête des berges des talwegs et du sommet des talus amont des routes, ou de 5 m de l'axe des ravines et vallons";
const RECUL_LIBRE = "Marge de recul, non chiffrée, par rapport à la crête des berges des talwegs et au sommet des talus amont des routes";
const COULOIRS = "Couloirs naturels des ravines et vallons préservés";
const ACCES = "Accès, aménagements, réseaux et terrassements conçus pour ne pas être sensibles aux mouvements de terrain ni les aggraver, sur la parcelle, chez les voisins et à l'aval";
const CANALISATIONS = "Canalisations de fluides et de gaz et réservoirs d'hydrocarbures totalement étanches en fin de travaux et résistant à des mouvements de terrain localisés";
const DEBOISEMENT = "Déboisement limité à l'emprise des travaux, surfaces dénudées végétalisées";
const FORET = "Travaux et coupes de bois de gestion durable, conformes aux documents de gestion des forêts du code forestier, admis s'ils n'aggravent pas les risques";
const CAMPING_ADMIS = "Camping et caravaning admis sous prescriptions d'information, d'alerte et d'évacuation";
const EXUTOIRE_ABSORBANT = "Eaux usées, pluviales, de drainage et de vidange de piscine rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire capable d'absorber le volume rejeté (terrain à bonne infiltration ou fossé, sans dégrader le milieu)";
const ETUDE_HYDRO = "Sans réseau collectif : étude hydrogéologique et géologique préalable définissant l'exutoire, pour que les rejets n'aggravent pas l'aléa sur les parcelles exposées";
const ASSAINISSEMENT_EXTENSION = "Pour l'extension d'un bâtiment existant en zone d'indice étoilé, adaptation ou remplacement de l'assainissement autonome insuffisant ou caduc admis";
const ERP_JRSU = "établissements recevant du public de types J, R, S et U (personnes âgées ou handicapées, enseignement et colonies de vacances, bibliothèques, établissements sanitaires)";

/**
 * Zone bleue à prescriptions cumulées : `blocs` [{ d: { sujet: [[texte, référence]] }, o: [[texte, référence]] }],
 * un bloc par lettre du code. Un même texte venu de plusieurs lettres n'est écrit qu'une fois, avec ses références
 * réunies ; l'autorisation du camping liée au glissement tombe quand le code compte un éboulement, qui l'interdit.
 */
function cumul(famille, sens, blocs, communes = [], eboulement = false) {
  const garder = ([t]) => !(eboulement && t === CAMPING_ADMIS);
  const refs = (l) => (l.every((r) => r.startsWith("art. ")) ? `art. ${enumeration(l.map((r) => r.slice(5)))}` : l.join(", "));
  const reunir = (paires) => {
    const m = new Map();
    for (const [t, r] of paires.filter(garder)) m.set(t, [...new Set([...(m.get(t) ?? []), r])]);
    return [...m].map(([t, l]) => `${t} (${refs(l)})`);
  };
  const sujets = [...new Set(blocs.flatMap((b) => Object.keys(b.d)))];
  const dispositions = Object.fromEntries(sujets.map((s) => [s, reunir(blocs.flatMap((b) => b.d[s] ?? [])).join(" ; ")]).filter(([, t]) => t));
  return { famille, sens, dispositions, obligations: [...reunir(blocs.flatMap((b) => b.o)), ...communes] };
}

/** Lettres d'un code de zone bleue, dans l'ordre de `lettres` (les plus longues d'abord). */
function lettresDuCode(code, lettres) {
  const l = [];
  let reste = code.replace(/\s+/g, "");
  while (reste) {
    const p = lettres.find((x) => reste.startsWith(x));
    if (!p) return null;
    l.push(p);
    reste = reste.slice(p.length);
  }
  return l;
}

/** Sens d'une zone bleue : phénomènes de ses lettres (`noms` : lettre → nom) et niveau d'aléa. */
function sensBleu(lettres, noms, fort, faible) {
  const parties = lettres.map((l) => {
    const n = noms[l.replace("*", "")];
    if (!faible && !l.includes("*")) return n;
    return `${n} ${l.includes("*") ? fort : faible}`;
  });
  return `danger limité : ${enumeration(parties)} ; constructible sous prescriptions`;
}

// ---------------------------------------------------------------------------------------------------------------
// La Roquette-sur-Var : règlement approuvé le 6 avril 2009 ; modification n° 1 (zonage du secteur du Mas de
// l'Adrech, approuvée le 5 janvier 2015) : « le règlement ... est inchangé et reste applicable » (notice, 4.3).
// Titre II, chap. 1 (zone rouge R ; le texte numérote ses articles II.1 et II.2, le sommaire II.1.1 et II.1.2),
// chap. 2 (zone rouge R*, art. II.2.1 et II.2.2), chap. 3 (zones bleues, art. II.3 et II.4, par phénomène),
// chap. 4 (séisme, art. II.5 au sommaire) ; titre III (art. III.2 et III.3, propriétaires et ERP existants).

const LR_SEISME = "Bâtiments, équipements et installations nouveaux conformes aux règles parasismiques PS 92 (norme NF P 06-013/A1) ; règles PS-MI 89 révisées 92 admises pour les maisons individuelles d'un étage au plus (titre II, chap. 4)";
const LR_PROPRIETAIRES = "Les propriétaires entretiendront les ouvrages de protection implantés sur leur propriété ; les riverains entretiendront les couloirs des ravines et vallons (curage, entretien de la rive, enlèvement des embâcles) (art. III.2)";
const LR_ERP = "L'utilisation d'un établissement recevant du public existant en zone rouge sera subordonnée à la définition, dans un délai d'un an, des conditions de mise en sécurité de ses occupants, de ses usagers et de ses abords (art. III.3)";
const LR_INTERDITS_ROUGE = "Tous ouvrages, constructions, occupations et utilisations du sol, travaux, aménagements et installations hors exceptions, y compris déblais et remblais de tout volume, dépôts de matériaux ou matériels non ou difficilement déplaçables et stockage de produits polluants, dangereux ou vulnérables";
const LR_ADMIS_ROUGE = `Sous réserve de ne pas aggraver les risques, de ne pas en créer et de ne pas augmenter significativement le nombre de personnes exposées : entretien et gestion courante des bâtiments existants, extensions limitées à 15 m² de SHON, changements de destination hors ${ERP_JRSU}, réparation d'un bâtiment sinistré, aménagements d'accès, terrains de sport ou de loisirs sans hébergement, travaux et ouvrages réduisant les risques ; sans occupation humaine permanente : infrastructures de services publics et aires de stationnement à vulnérabilité restreinte, annexes des habitations (garages, bassins, piscines), constructions agricoles, forestières ou piscicoles sans hébergement, carrières et leurs installations`;
const LR_REJETS_FORTS = "Projets nouveaux : eaux usées, pluviales, de drainage et de vidange de piscine ou de bassin rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone rouge et hors zones bleues G*, R*, E* et A*, capable d'absorber le volume rejeté (fossé ou vallon non érodable, terrain à bonne infiltration)";

const LR_BLOCS = {
  "Eb*": {
    d: {
      "Nouveaux projets interdits": [[LOISIRS, "art. II.3.1"]],
      "Étude géotechnique": [["Étude préalable du risque d'atteinte par les éboulements et des parades", "art. II.4.1"]],
      "Stabilité et parades": [[ATTEINTE, "art. II.4.1"]],
      "Stockages": [[STOCKAGE_ABRI, "art. II.4.1"]],
    },
    o: [["Le projet précisera, après une étude préalable, le risque d'atteinte par les éboulements et les parades retenues", "art. II.4.1"],
      ["Aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ou d'attraction ni aucun terrain de camping ne sera créé ou étendu", "art. II.3.1"]],
  },
  Eb: {
    d: {
      "Nouveaux projets interdits": [[LOISIRS, "art. II.3.1"]],
      "Stabilité et parades": [["Projet tenant compte du risque d'atteinte par les éboulements et adapté en conséquence", "art. II.4.2"]],
      "Stockages": [[STOCKAGE_ABRI, "art. II.4.2"]],
    },
    o: [["Le projet tiendra compte du risque d'atteinte par les éboulements et sera adapté en conséquence", "art. II.4.2"],
      ["Aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ou d'attraction ni aucun terrain de camping ne sera créé ou étendu", "art. II.3.1"]],
  },
  // Glissement G* ou ravinement R* d'aléa fort.
  "G*": {
    d: {
      "Nouveaux projets interdits": [[`${EPANDAGE_NEUF}, ${SURCHARGE.charAt(0).toLowerCase()}${SURCHARGE.slice(1)}`, "art. II.3.2"]],
      "Étude géotechnique": [[`Pour tout bâtiment nouveau ou toute extension : étude géologique et géotechnique préalable précisant l'aléa (G*, R*) au droit du projet : ${CONTENU_ETUDE}`, "art. II.4.3"]],
      "Stabilité et parades": [[PRECAIRE, "art. II.4.3"]],
      "Rejets d'eaux": [[LR_REJETS_FORTS, "art. II.4.3"], [ASSAINISSEMENT_EXTENSION, "art. II.4.3"]],
      "Implantation": [[RECUL_LIBRE, "art. II.4.3"], [COULOIRS, "art. II.4.3"]],
      "Accès, réseaux et terrassements": [[ACCES, "art. II.4.3"], [CANALISATIONS, "art. II.4.3"]],
      "Végétation": [[DEBOISEMENT, "art. II.4.3"]],
      "Stockages": [[CAMPING_ADMIS, "art. II.4.3"]],
    },
    o: [["Tout bâtiment nouveau et toute extension seront précédés d'une étude géologique et géotechnique", "art. II.4.3"],
      ["Les eaux des projets nouveaux seront rejetées dans les réseaux collectifs ou dans un exutoire hors zone rouge et hors zones G*, R*, E* et A*", "art. II.4.3"],
      ["Les canalisations et réservoirs seront étanches et résisteront à des mouvements localisés", "art. II.4.3"],
      ["Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, chez soi comme chez les voisins", "art. II.4.3"]],
  },
  // Glissement G, ravinement R ou reptation S d'aléa faible.
  G: {
    d: {
      "Nouveaux projets interdits": [[SURCHARGE, "art. II.3.3"]],
      "Étude géotechnique": [[`Pour tout bâtiment nouveau ou toute extension de plus de 15 m² de SHON : étude géologique et géotechnique préalable précisant l'aléa (G, R ou S) au droit du projet : ${CONTENU_ETUDE}`, "art. II.4.4"]],
      "Stabilité et parades": [[PRECAIRE, "art. II.4.4"]],
      "Rejets d'eaux": [[EXUTOIRE_ABSORBANT, "art. II.4.4"], [ETUDE_HYDRO, "art. II.4.4"]],
      "Implantation": [[RECUL_LIBRE, "art. II.4.4"], [COULOIRS, "art. II.4.4"]],
      "Accès, réseaux et terrassements": [[ACCES, "art. II.4.4"]],
      "Végétation": [[DEBOISEMENT, "art. II.4.4"]],
      "Stockages": [[CAMPING_ADMIS, "art. II.4.4"]],
    },
    o: [["Tout bâtiment nouveau et toute extension de plus de 15 m² de SHON seront précédés d'une étude géologique et géotechnique", "art. II.4.4"],
      ["Les eaux seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géologique", "art. II.4.4"],
      ["Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, chez soi comme chez les voisins", "art. II.4.4"]],
  },
  // Affaissement A* ou effondrement E* d'aléa fort.
  "E*": {
    d: {
      "Nouveaux projets interdits": [[`${EPANDAGE_NEUF}, ${SURCHARGE.charAt(0).toLowerCase()}${SURCHARGE.slice(1)}`, "art. II.3.2"], ["Pompage dans les nappes", "art. II.3.2"]],
      "Étude géotechnique": [["Toute construction, extension ou tout changement de destination de plus de 100 m² de SHOB : étude géotechnique préalable détectant les vides résiduels sur la parcelle ou l'emprise, fixant le mode de fondations et l'impact du projet sur la stabilité des terrains et propriétés voisines ; étude non exigée pour l'entretien courant, les changements de destination de moins de 100 m² de SHOB et la réparation d'un sinistre sans lien avec un affaissement ou un effondrement", "art. II.4.5"]],
      "Stabilité et parades": [["Dispositions constructives garantissant la stabilité du projet vis-à-vis des mouvements de terrain", "art. II.4.5"]],
      "Rejets d'eaux": [[LR_REJETS_FORTS, "art. II.4.5"], [ASSAINISSEMENT_EXTENSION, "art. II.4.5"]],
      "Accès, réseaux et terrassements": [[CANALISATIONS, "art. II.4.5"]],
    },
    o: [["Toute construction, extension ou tout changement de destination de plus de 100 m² de SHOB sera précédé d'une étude géotechnique de recherche des vides et garantira sa stabilité", "art. II.4.5"],
      ["Les eaux des projets nouveaux seront rejetées dans les réseaux collectifs ou dans un exutoire hors zone rouge et hors zones G*, R*, E* et A*", "art. II.4.5"],
      ["Les canalisations et réservoirs seront étanches et résisteront à des mouvements localisés", "art. II.4.5"],
      ["Aucun pompage dans les nappes ne sera réalisé", "art. II.3.2"]],
  },
  // Affaissement A ou effondrement E d'aléa faible.
  E: {
    d: {
      "Nouveaux projets interdits": [[SURCHARGE, "art. II.3.3"], ["Pompage dans les nappes", "art. II.3.3"]],
      "Stabilité et parades": [[TASSEMENTS, "art. II.4.6"], [CAVITES, "art. II.4.6"]],
      "Rejets d'eaux": [[EXUTOIRE_ABSORBANT, "art. II.4.6"], ["Sans réseau collectif : étude hydrogéologique et géotechnique préalable définissant l'exutoire et démontrant que les rejets n'aggravent pas l'aléa sur les parcelles exposées", "art. II.4.6"]],
    },
    o: [["Le projet résistera aux tassements différentiels et tiendra compte de la présence éventuelle de cavités", "art. II.4.6"],
      ["Les eaux seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géotechnique", "art. II.4.6"],
      ["Aucun pompage dans les nappes ne sera réalisé", "art. II.3.3"]],
  },
};
// Lettres du code → bloc de prescriptions (Rl, ravinement léger, n'a pas de prescription propre au chapitre 3).
const LR_BLOC_DE = { "Eb*": "Eb*", Eb: "Eb", "G*": "G*", "R*": "G*", G: "G", R: "G", S: "G", "E*": "E*", "A*": "E*", E: "E", A: "E", Rl: null };
const LR_NOMS = { Eb: "éboulements (blocs ou pierres)", G: "glissement de terrain", R: "ravinement", Rl: "ravinement léger", S: "reptation", E: "effondrement", A: "affaissement" };

function zoneLR(code) {
  const lettres = lettresDuCode(code, ["Eb*", "Eb", "Rl", "R*", "R", "G*", "G", "E*", "E", "A*", "A", "S*", "S"]);
  const blocs = [...new Set(lettres.map((l) => LR_BLOC_DE[l]).filter(Boolean))].map((b) => LR_BLOCS[b]);
  const sens = sensBleu(lettres, LR_NOMS, "d'aléa fort", "d'aléa faible").replace("ravinement léger d'aléa faible", "ravinement léger (indice sans prescription propre au règlement)");
  return cumul("B", sens, blocs, [LR_PROPRIETAIRES], lettres.some((l) => l.startsWith("Eb")));
}

const MVT_LA_ROQUETTE = {
  id: "LR_MT_2014",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de La Roquette-sur-Var",
  nomCourt: "PPR mouvements de terrain de La Roquette-sur-Var",
  approbation: "approuvé le 6 avril 2009 et modifié le 5 janvier 2015 (modification n° 1 du zonage, secteur du Mas de l'Adrech, règlement inchangé)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27346/225161/file/Reglement.pdf",
  sujets: SUJETS,
  familles: {
    R: { libelle: "zone rouge R", dispositions: { "Séisme": LR_SEISME } },
    RE: { libelle: "zone rouge R*", dispositions: { "Séisme": LR_SEISME } },
    B: {
      libelle: "zones bleues",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements et constructions hors interdictions, sous les prescriptions de chaque phénomène, cumulées si le terrain en compte plusieurs (art. II.4)",
        "Étude géotechnique": "Études techniques particulières définissant la protection adaptée à chaque phénomène et son dimensionnement (titre II, chap. 3)",
        "Séisme": LR_SEISME,
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : chutes de blocs ou de pierres seules ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${LR_INTERDITS_ROUGE} (art. II.1.1)`,
        "Projets admis": `${LR_ADMIS_ROUGE} (art. II.1.2)`,
        "Implantation": `${COULOIRS} (art. II.1.2)`,
        "Végétation": `${FORET} (art. II.1.2)`,
        "Stockages": "Stockage de produits polluants, dangereux ou vulnérables interdit (art. II.1.1)",
      },
      obligations: [
        "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé, ni aucun déblai, remblai ou stockage de produits polluants ou dangereux (art. II.1.1)",
        "Une extension sera limitée à 15 m² de SHON et un changement de destination ne créera pas d'établissement recevant du public de type J, R, S ou U (art. II.1.2)",
        LR_ERP, LR_PROPRIETAIRES,
      ],
    },
    "R*": {
      famille: "RE",
      sens: "danger fort : glissement, ravinement, reptation, affaissement ou effondrement, avec ou sans chutes de blocs ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${LR_INTERDITS_ROUGE} ; évacuation des eaux usées, pluviales, de drainage ou de vidange par infiltration dans le sol (art. II.2.1)`,
        "Projets admis": `${LR_ADMIS_ROUGE} ; réhabilitation ou remplacement des assainissements autonomes existants (art. II.2.2)`,
        "Rejets d'eaux": "Rejets des projets admis dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone rouge R* et hors zones bleues G*, R*, A* et E*, capable d'absorber le volume rejeté ; sans réseau collectif, étude hydrogéologique et géologique préalable définissant l'exutoire ; diagnostic préalable des assainissements existants (art. II.2.2)",
        "Implantation": `${COULOIRS} (art. II.2.2)`,
        "Végétation": `${FORET} (art. II.2.2)`,
        "Stockages": "Stockage de produits polluants, dangereux ou vulnérables interdit (art. II.2.1)",
      },
      obligations: [
        "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé, et aucune eau ne sera évacuée par infiltration dans le sol (art. II.2.1)",
        "Les eaux seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone R* et hors zones G*, R*, A* et E*, défini par une étude hydrogéologique et géologique (art. II.2.2)",
        "Une extension sera limitée à 15 m² de SHON et un changement de destination ne créera pas d'établissement recevant du public de type J, R, S ou U (art. II.2.2)",
        LR_ERP, LR_PROPRIETAIRES,
      ],
    },
    ...Object.fromEntries(["E", "E*A*G*", "EG*", "Eb", "Eb*", "Eb*EG*", "Eb*G*", "Eb*G*E", "Eb*G*E*A*", "EbE", "G", "G*",
      "G*E", "GE", "R*Eb*G*", "Rl", "RlS", "RlSE"].map((c) => [c, zoneLR(c)])),
    // « R » est aussi une zone bleue du service (ravinement d'aléa faible ; couleur BC de zones-couleurs-l4.json).
    "R (zone bleue)": zoneLR("R"),
    // Indice Ep non défini par le règlement (« EpRI » : Rl probablement mal écrit). GAEbr5 et GAEbr5E4 : voir
    // plus bas.
    ...Object.fromEntries(["Ep*Eb", "Ep*Eb*", "EpEb", "EpRI"].map((c) => [c, ABSENTE])),
    // Le règlement n'a pas de zone blanche : les zones NE ne visent que les mouvements de terrain (art. I.2).
    NE: { ...NON_EXPOSEE, sens: "zone non exposée aux mouvements de terrain ; pas de zone blanche : toute la commune reste soumise aux règles parasismiques (art. I.2 ; titre II, chap. 4)" },
  },
};
// GAEbr5 et GAEbr5E4, zones rouges du service, portent des codes d'aléa : GA grande ampleur, Ebr5 réception
// d'éboulements de niveau 5 (art. III.1), E4 effondrement de niveau 4 (notation de la notice de la modification
// n° 1, 4.1.1). Zone rouge d'éboulement seul : R (titre II, chap. 1) ; avec un autre aléa : R* (chap. 2).
Object.assign(MVT_LA_ROQUETTE.zones, {
  GAEbr5: { ...MVT_LA_ROQUETTE.zones.R, sens: "danger fort : aléa d'éboulements de grande ampleur, réception de niveau 5 (code d'aléa GAEbr5, art. III.1), régi par la zone rouge R ; inconstructible sauf exceptions" },
  GAEbr5E4: { ...MVT_LA_ROQUETTE.zones["R*"], sens: "danger fort : aléa d'éboulements de grande ampleur (réception de niveau 5) et effondrement de niveau 4 (code d'aléa GAEbr5E4), régi par la zone rouge R* ; inconstructible sauf exceptions" },
});

// ---------------------------------------------------------------------------------------------------------------
// La Trinité : plan d'exposition aux risques prescrit le 31 décembre 1985, valant PPR, approuvé le 17 novembre
// 1999. Titre II, chap. 1 (zone rouge, art. II.1 et II.2), chap. 2 (zone bleue : mouvements de terrain par
// risque, art. II.3 et II.4 ; séisme, art. II.5 et II.6). Le titre III ne contient que des recommandations.

const LT_SEISME = "Tous bâtiments, équipements et installations soumis aux règles parasismiques PS 92, avec le coefficient d'amplitude de l'annexe du règlement selon la carte des effets de site (pièce n° 3) ; règles PS-MI 89 révisées 92 admises pour les maisons individuelles d'un étage au plus (art. II.6)";
const LT_REJETS = "Eaux usées, pluviales et de drainage rejetées dans les réseaux collectifs ou dans un exutoire adapté";
const LT_EPANDAGE = "Épandage d'eau en surface ou en profondeur, sauf irrigation contrôlée des cultures";
const LT_BLOCS = {
  G: {
    d: {
      "Nouveaux projets interdits": [["Actions déstabilisant le sol (déboisement, excavation, remblais), dépôts et stockages apportant une surcharge dangereuse", "art. II.3.1"], [LT_EPANDAGE, "art. II.3.1"]],
      "Stabilité et parades": [[PRECAIRE, "art. II.4.1"]],
      "Rejets d'eaux": [[LT_REJETS, "art. II.4.1"]],
      "Végétation": [["Déboisement limité à l'emprise des travaux", "art. II.4.1"]],
    },
    o: [["Le projet sera adapté à la stabilité précaire du terrain", "art. II.4.1"],
      ["Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou dans un exutoire adapté", "art. II.4.1"],
      ["Le déboisement sera limité à l'emprise des travaux", "art. II.4.1"]],
  },
  Eb: {
    d: {
      "Nouveaux projets interdits": [["Terrains de camping et de caravaning, habitations légères de loisirs, parcs résidentiels de loisirs, parcs d'attraction", "art. II.3.2"]],
      "Stabilité et parades": [[ATTEINTE, "art. II.4.2"]],
    },
    o: [["Le projet précisera le risque d'atteinte par les éboulements et les parades retenues", "art. II.4.2"]],
  },
  E: {
    d: {
      "Nouveaux projets interdits": [[LT_EPANDAGE, "art. II.3.3"], ["Pompage dans les nappes", "art. II.3.3"]],
      "Stabilité et parades": [["Projet précisant la présence de cavités et, si elles existent, les parades mettant le projet à l'abri des effondrements", "art. II.4.3"]],
      "Rejets d'eaux": [[LT_REJETS, "art. II.4.3"]],
    },
    o: [["Le projet précisera la présence de cavités et, le cas échéant, les parades contre les effondrements", "art. II.4.3"],
      ["Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou dans un exutoire adapté", "art. II.4.3"]],
  },
  A: {
    d: {
      "Nouveaux projets interdits": [[LT_EPANDAGE, "art. II.3.3"], ["Pompage dans les nappes", "art. II.3.3"]],
      "Stabilité et parades": [[TASSEMENTS, "art. II.4.4"]],
      "Rejets d'eaux": [[LT_REJETS, "art. II.4.4"]],
    },
    o: [["Le projet résistera aux tassements différentiels", "art. II.4.4"],
      ["Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou dans un exutoire adapté", "art. II.4.4"]],
  },
  R: {
    d: {
      "Nouveaux projets interdits": [["Épandage d'eau en surface, sauf irrigation contrôlée des cultures", "art. II.3.4"]],
      "Rejets d'eaux": [["Eaux usées, pluviales et de drainage rejetées dans les réseaux collectifs ou dans un exutoire non érodable", "art. II.4.5"]],
      "Implantation": [[COULOIRS, "art. II.4.5"]],
      "Végétation": [["Déboisement limité à l'emprise des projets, surfaces dénudées végétalisées", "art. II.4.5"]],
    },
    o: [["Les eaux usées, pluviales et de drainage seront rejetées dans les réseaux collectifs ou dans un exutoire non érodable", "art. II.4.5"],
      ["Les couloirs des ravines et vallons seront préservés, le déboisement limité et les surfaces dénudées végétalisées", "art. II.4.5"]],
  },
};
const LT_NOMS = { G: "glissement de terrain", Eb: "éboulements", E: "effondrement", A: "affaissement", R: "ravinement" };

function zoneLT(code) {
  const lettres = lettresDuCode(code, ["Eb", "E", "G", "A", "R"]);
  return cumul("B", sensBleu(lettres, LT_NOMS), lettres.map((l) => LT_BLOCS[l]), [], lettres.includes("Eb"));
}

const MVT_LA_TRINITE = {
  id: "LT_MT_1985",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain et de séisme de La Trinité",
  nomCourt: "PPR mouvements de terrain de La Trinité",
  approbation: "approuvé le 17 novembre 1999 (plan d'exposition aux risques prescrit le 31 décembre 1985, valant PPR)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/28107/229910/file/Reglement.pdf",
  sujets: SUJETS,
  familles: {
    R: { libelle: "zone rouge", dispositions: { "Séisme": LT_SEISME } },
    B: {
      libelle: "zones bleues",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements et constructions hors interdictions, sous les prescriptions de chaque risque, cumulées si le terrain en compte plusieurs (art. II.4)",
        "Étude géotechnique": "Études techniques particulières définissant la protection adaptée à la nature du risque et son dimensionnement (titre II, chap. 2)",
        "Séisme": LT_SEISME,
      },
    },
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : mouvements de terrain de grande ampleur, sans parade possible à l'échelle des unités foncières ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, aménagements ou constructions hors exceptions (art. II.1)",
        "Projets admis": "Sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : entretien et gestion normale des bâtiments existants, changements de destination, réparation d'un bâtiment sinistré ; sans occupation humaine permanente : annexes des habitations (garages, bassins, piscines), constructions agricoles ou forestières, carrières et leurs installations ; infrastructures publiques de transport (hors aires de stationnement) et réseaux techniques ; travaux et ouvrages réduisant les risques (art. II.2)",
      },
      obligations: [
        "Aucun travail, ouvrage ni aucune construction hors des exceptions de la zone rouge ne sera réalisé (art. II.1)",
        "Les travaux admis n'aggraveront pas les risques et n'augmenteront pas significativement le nombre de personnes exposées (art. II.2)",
      ],
    },
    ...Object.fromEntries(["E", "EA", "Eb", "EbG", "EbR", "G", "GR", "GREb"].map((c) => [c, zoneLT(c)])),
    // « R » : zone rouge, ou zone bleue de ravinement (les deux couleurs existent dans le service).
    "R (zone bleue)": zoneLT("R"),
    // Le règlement n'a pas de zone blanche, tout le territoire étant soumis au risque sismique (art. I.2).
    NE: { ...NON_EXPOSEE, sens: "zone non exposée aux mouvements de terrain ; pas de zone blanche : toute la commune reste soumise aux règles parasismiques (art. I.2 et II.6)" },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Saint-André-de-la-Roche : règlement approuvé le 22 juillet 2011. Titre I, art. I.4 (séisme, attestation
// d'étude, prescriptions communes à toutes les zones) ; titre II, chap. 1 (zone rouge R1, art. II.1.1 et II.1.2),
// chap. 2 (zone rouge R2, art. II.2.1 et II.2.2), chap. 3 (zone bleue, art. II.3 et II.4, par risque ; le texte
// écrit « III.3.2 » pour II.3.2 et numérote II.4.3 deux paragraphes : G, S, R et RL, puis affaissement A) ;
// titre III (art. III.2 et III.3) et IV (art. IV-1).

const SA_SEISME = "Sismicité de niveau 4 (moyen) ; bâtiments, équipements et installations nouveaux conformes aux règles parasismiques Eurocode 8 (normes NF EN 1998-1, 1998-3 et 1998-5) depuis le 1er mai 2011 ; règles PS 92 applicables jusqu'au 31 octobre 2012 ; règles CP-MI (NF P 06-014 amendée A1) admises pour les maisons individuelles (art. I.4, 2°)";
const SA_COMMUNES = "Couloirs naturels des ravines et vallons préservés ; remblaiement limité d'une ravine ou d'un vallon admis s'il est nécessaire à un service public, avec eaux maintenues en surface et aménagement réduisant leur vitesse, ou galerie de libre écoulement ; busage pour une voirie ou un accès limité à 10 m, buses cumulées inférieures à 10 % de la longueur de la ravine, dimensionné pour la crue centennale (art. I.4, 5°)";
const SA_ATTESTATION = "Le dossier de permis de construire comprendra l'attestation de l'architecte ou d'un expert agréé certifiant la réalisation de l'étude prescrite et sa prise en compte (art. I.4, 3°)";
const SA_ANOMALIE = "Toute anomalie de terrain ou fissure évolutive pouvant révéler une cavité souterraine sera signalée sans délai au maire (art. III.3)";
const SA_RIVERAINS = "Les riverains entretiendront les couloirs des ravines et vallons (curage, entretien de la rive, enlèvement des embâcles) ; les propriétaires suivront et entretiendront leurs ouvrages de protection (art. IV-1)";
const SA_ERP = "L'utilisation d'un établissement recevant du public existant en zone rouge sera subordonnée à la définition, dans un délai d'un an, des conditions de mise en sécurité de ses occupants, de ses usagers et de ses abords (art. III.2)";
const SA_INTERDITS_ROUGE = "Tous ouvrages, constructions, occupations et utilisations du sol, travaux, aménagements et installations hors exceptions, y compris déblais et remblais de tout volume, dépôts de matériaux ou matériels non ou difficilement déplaçables et stockage de produits polluants, dangereux ou vulnérables";
const SA_ADMIS_ROUGE = `Sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : projets nouveaux limités aux travaux et ouvrages réduisant les risques, terrains de sport ou de loisirs sans hébergement, infrastructures de services publics (voiries et réseaux divers) à vulnérabilité restreinte, équipements techniques des services publics répondant à une nécessité impérative et sans occupation humaine permanente, constructions agricoles, forestières ou piscicoles sans hébergement et carrières sans occupation humaine permanente ; sur les biens existants : aménagements d'accès, entretien courant, extensions limitées à 15 m² de SHON, reconstruction après un sinistre non causé par un risque du plan, annexes sans occupation humaine permanente (garages, bassins, piscines), changements de destination hors ${ERP_JRSU} et hors bâtiments indispensables à la sécurité civile, à la défense, à l'ordre public ou à la gestion de crise`;

const SA_BLOCS = {
  Eb: {
    d: {
      "Nouveaux projets interdits": [[LOISIRS, "art. II.3.1"]],
      "Étude géotechnique": [["Étude géologique et géotechnique préalable précisant l'aléa de chutes de blocs au droit du projet et les parades, voire les renforcements structurels", "art. II.4.1"]],
      "Stabilité et parades": [[ATTEINTE, "art. II.4.1"]],
      "Stockages": [[STOCKAGE_ABRI, "art. II.4.1"]],
    },
    o: [["Le projet précisera, après une étude géologique et géotechnique, le risque d'atteinte par les éboulements et les parades retenues", "art. II.4.1"],
      ["Aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ou d'attraction ni aucun terrain de camping ne sera créé ou étendu", "art. II.3.1"]],
  },
  // Glissement G*, ravinement R* ou reptation S* d'aléa fort.
  "G*": {
    d: {
      "Nouveaux projets interdits": [[`${EPANDAGE_NEUF}, ${SURCHARGE.charAt(0).toLowerCase()}${SURCHARGE.slice(1)}`, "art. II.3.2"]],
      "Étude géotechnique": [[`Pour tout projet nouveau ou toute extension de plus de 15 m² : étude géologique et géotechnique préalable précisant l'aléa (G*, R*, S*) au droit du projet : ${CONTENU_ETUDE}`, "art. II.4.2"]],
      "Stabilité et parades": [[PRECAIRE, "art. II.4.2"]],
      "Rejets d'eaux": [["Projets nouveaux : eaux usées, pluviales, de drainage et de vidange de piscine ou de bassin rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone rouge R2 et hors zones bleues G*, R* et S*, capable d'absorber le volume rejeté (fossé ou vallon non érodable, terrain à bonne infiltration)", "art. II.4.2"],
        [ETUDE_HYDRO, "art. II.4.2"], ["Pour l'extension de plus de 15 m² d'un bâtiment existant en zone d'indice étoilé, adaptation ou remplacement de l'assainissement autonome insuffisant ou caduc admis", "art. II.4.2"]],
      "Implantation": [[RECUL_LIBRE, "art. II.4.2"], [COULOIRS, "art. II.4.2"]],
      "Accès, réseaux et terrassements": [[ACCES, "art. II.4.2"], [CANALISATIONS, "art. II.4.2"]],
      "Végétation": [[DEBOISEMENT, "art. II.4.2"]],
      "Stockages": [[CAMPING_ADMIS, "art. II.4.2"]],
    },
    o: [["Tout projet nouveau et toute extension de plus de 15 m² seront précédés d'une étude géologique et géotechnique", "art. II.4.2"],
      ["Les eaux des projets nouveaux seront rejetées dans les réseaux collectifs ou dans un exutoire hors zone R2 et hors zones G*, R* et S*, défini par une étude hydrogéologique et géologique", "art. II.4.2"],
      ["Les canalisations et réservoirs seront étanches et résisteront à des mouvements localisés", "art. II.4.2"],
      ["Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, chez soi comme chez les voisins", "art. II.4.2"]],
  },
  // Glissement G, reptation S, ravinement R ou ravinement léger RL d'aléa faible à moyen.
  G: {
    d: {
      "Nouveaux projets interdits": [[SURCHARGE, "art. II.3.3"]],
      "Étude géotechnique": [[`Pour tout projet nouveau ou toute extension de plus de 15 m² : étude géologique et géotechnique préalable précisant l'aléa (G, R, RL, S) au droit du projet : ${CONTENU_ETUDE}`, "art. II.4.3"]],
      "Stabilité et parades": [[PRECAIRE, "art. II.4.3"]],
      "Rejets d'eaux": [[EXUTOIRE_ABSORBANT, "art. II.4.3"], [ETUDE_HYDRO, "art. II.4.3"]],
      "Implantation": [[RECUL_LIBRE, "art. II.4.3"], [COULOIRS, "art. II.4.3"]],
      "Accès, réseaux et terrassements": [[ACCES, "art. II.4.3"], [CANALISATIONS, "art. II.4.3"]],
      "Végétation": [[DEBOISEMENT, "art. II.4.3"]],
      "Stockages": [[CAMPING_ADMIS, "art. II.4.3"]],
    },
    o: [["Tout projet nouveau et toute extension de plus de 15 m² seront précédés d'une étude géologique et géotechnique", "art. II.4.3"],
      ["Les eaux seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géologique", "art. II.4.3"],
      ["Les canalisations et réservoirs seront étanches et résisteront à des mouvements localisés", "art. II.4.3"],
      ["Les accès, réseaux et terrassements seront conçus pour ne pas aggraver les mouvements de terrain, chez soi comme chez les voisins", "art. II.4.3"]],
  },
  // Affaissement A (second paragraphe numéroté II.4.3).
  A: {
    d: {
      "Nouveaux projets interdits": [[SURCHARGE, "art. II.3.3"], ["Pompage dans les nappes", "art. II.3.3"]],
      "Stabilité et parades": [[TASSEMENTS, "art. II.4.3, affaissement"]],
      "Rejets d'eaux": [[EXUTOIRE_ABSORBANT, "art. II.4.3, affaissement"], [ETUDE_HYDRO, "art. II.4.3, affaissement"]],
    },
    o: [["Le projet résistera aux tassements différentiels", "art. II.4.3, affaissement"],
      ["Les eaux seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire défini par une étude hydrogéologique et géologique", "art. II.4.3, affaissement"],
      ["Aucun pompage dans les nappes ne sera réalisé", "art. II.3.3"]],
  },
};
// Eb(P) : nommé avec Eb* et Eb aux art. II.3.1 et II.4.1, mêmes règles.
const SA_BLOC_DE = { "Eb(P)": "Eb", "Eb*": "Eb", Eb: "Eb", "G*": "G*", "R*": "G*", "S*": "G*", G: "G", R: "G", RL: "G", S: "G", A: "A" };
const SA_NOMS = { "Eb(P)": "éboulements (indice Eb(P))", Eb: "éboulements (blocs ou pierres)", G: "glissement de terrain", R: "ravinement", RL: "ravinement léger", S: "reptation", A: "affaissement" };

function zoneSA(code) {
  const lettres = lettresDuCode(code, ["Eb(P)", "Eb*", "Eb", "G*", "G", "R*", "RL", "R", "S*", "S", "A"]);
  const blocs = [...new Set(lettres.map((l) => SA_BLOC_DE[l]))].map((b) => SA_BLOCS[b]);
  return cumul("B", sensBleu(lettres, SA_NOMS, "d'aléa fort", "d'aléa faible à moyen"), blocs,
    [SA_ATTESTATION, SA_ANOMALIE, SA_RIVERAINS], lettres.some((l) => l.startsWith("Eb")));
}

const SA_ETUDE_R2 = `Pour tout projet, nouveau ou sur un bien existant : étude géologique et géotechnique préalable précisant les aléas au droit du projet : ${CONTENU_ETUDE} ; en cas de chutes de blocs, parades et renforcements structurels`;

const MVT_SAINT_ANDRE = {
  id: "SA_MT_2001",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Saint-André-de-la-Roche",
  nomCourt: "PPR mouvements de terrain de Saint-André-de-la-Roche",
  approbation: "approuvé le 22 juillet 2011",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27419/225661/file/reglement.pdf",
  sujets: SUJETS,
  familles: {
    R1: { libelle: "zone rouge R1", dispositions: { "Accès, réseaux et terrassements": SA_COMMUNES, "Séisme": SA_SEISME } },
    R2: { libelle: "zone rouge R2", dispositions: { "Accès, réseaux et terrassements": SA_COMMUNES, "Séisme": SA_SEISME } },
    B: {
      libelle: "zones bleues",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages, aménagements et constructions hors interdictions, sous les prescriptions de chaque risque, cumulées si le terrain en compte plusieurs ; travaux et coupes de bois de gestion durable admis s'ils n'aggravent pas les risques (art. II.4)",
        "Étude géotechnique": "Études techniques particulières définissant la protection adaptée à la nature du risque et son dimensionnement (titre II, chap. 3)",
        "Accès, réseaux et terrassements": SA_COMMUNES,
        "Séisme": SA_SEISME,
      },
    },
  },
  zones: {
    R1: {
      famille: "R1",
      sens: "danger fort : chutes de blocs ou de pierres de grande ampleur seules ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${SA_INTERDITS_ROUGE} (art. II.1.1)`,
        "Projets admis": `${SA_ADMIS_ROUGE} (art. II.1.2)`,
        "Étude géotechnique": "Pour tout projet, nouveau ou sur un bien existant : étude géologique et géotechnique préalable précisant l'aléa de chutes de blocs au droit du projet et les parades, voire les renforcements structurels (art. II.1.2)",
        "Implantation": `${RECUL_3_5} (art. II.1.2)`,
        "Végétation": `${FORET} (art. II.1.2)`,
        "Stockages": "Stockage de produits polluants, dangereux ou vulnérables interdit (art. II.1.1)",
      },
      obligations: [
        "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé, ni aucun déblai, remblai ou stockage de produits polluants ou dangereux (art. II.1.1)",
        "Tout projet sera précédé d'une étude géologique et géotechnique précisant l'aléa de chutes de blocs et les parades (art. II.1.2)",
        "Les constructions respecteront un recul d'au moins 3 m des crêtes de berges et des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. II.1.2)",
        "Une extension sera limitée à 15 m² de SHON et un changement de destination ne créera ni établissement recevant du public de type J, R, S ou U, ni bâtiment nécessaire à la gestion de crise (art. II.1.2)",
        SA_ATTESTATION, SA_ERP, SA_ANOMALIE, SA_RIVERAINS,
      ],
    },
    R2: {
      famille: "R2",
      sens: "danger fort : glissement, ravinement ou effondrement de grande ampleur, avec ou sans chutes de blocs ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${SA_INTERDITS_ROUGE} ; évacuation des eaux usées, pluviales, de drainage ou de vidange par infiltration dans le sol (art. II.2.1)`,
        "Projets admis": `${SA_ADMIS_ROUGE} (art. II.2.2)`,
        "Étude géotechnique": `${SA_ETUDE_R2} (art. II.2.2)`,
        "Rejets d'eaux": "Eaux usées, pluviales, de drainage et de vidange rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone rouge R2 et hors zones bleues G* et R*, capable d'absorber le volume rejeté ; sans réseau collectif, étude hydrogéologique et géologique définissant l'exutoire ; assainissement existant diagnostiqué avant tout projet, remplacement admis (art. II.2.2)",
        "Implantation": `${RECUL_3_5} (art. II.2.2)`,
        "Végétation": `${FORET} (art. II.2.2)`,
        "Stockages": "Stockage de produits polluants, dangereux ou vulnérables interdit (art. II.2.1)",
      },
      obligations: [
        "Aucune construction ni aucun aménagement hors des exceptions de la zone rouge ne sera réalisé, et aucune eau ne sera évacuée par infiltration dans le sol (art. II.2.1)",
        "Tout projet sera précédé d'une étude géologique et géotechnique des aléas au droit du projet (art. II.2.2)",
        "Les eaux seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone R2 et hors zones G* et R*, défini par une étude hydrogéologique et géologique (art. II.2.2)",
        "Les constructions respecteront un recul d'au moins 3 m des crêtes de berges et des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. II.2.2)",
        "Une extension sera limitée à 15 m² de SHON et un changement de destination ne créera ni établissement recevant du public de type J, R, S ou U, ni bâtiment nécessaire à la gestion de crise (art. II.2.2)",
        SA_ATTESTATION, SA_ERP, SA_ANOMALIE, SA_RIVERAINS,
      ],
    },
    ...Object.fromEntries(["A", "Eb", "Eb(P)", "Eb*", "G", "G*", "G*Eb*", "G*R", "G*R*", "G*R*Eb(P)", "G*S* RL", "GS R", "GS RL",
      "S RL"].map((c) => [c, zoneSA(c)])),
    // « Rb(P) » : lettres absentes du règlement.
    "G*Rb(P)": ABSENTE,
    NR: NON_EXPOSEE,
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Saint-Blaise : règlement de février 2013 approuvé le 27 février 2013 (la page de garde extraite porte « 2019 »,
// année exclue par la mise en ligne des pièces le 5 octobre 2018, corpus/ppr/inventaire.json). Titre I,
// art. I.4 (séisme, attestation) et I.5 (bâtiments de classes 1 et 2) ; titre II, chap. 1 (toutes zones),
// chap. 2 (zones rouges R, art. II.1 et II.2, et R*, art. II.3 et II.4), chap. 3 (un groupe de zones bleues par
// paire d'articles, II.5 à II.24), chap. 4 (séisme) ; titre III (art. III.2 ; art. III.3 coupé dans la source).

const SB_SEISME = "Sismicité de niveau 4 (moyen) ; bâtiments, équipements et installations nouveaux conformes aux règles parasismiques Eurocode 8 (normes NF EN 1998-1, 1998-3 et 1998-5) depuis le 1er mai 2011 ; règles PS 92 applicables aux demandes d'autorisation d'urbanisme déposées avant le 1er janvier 2014 ; règles CP-MI (NF P 06-014 amendée A1) admises pour les maisons individuelles (titre II, chap. 4)";
const SB_CHAP1 = "Remblaiement limité d'une ravine ou d'un vallon admis s'il est nécessaire à un service public, avec eaux maintenues en surface et aménagement réduisant leur vitesse, ou galerie de libre écoulement ; busage pour une voirie ou un accès limité à 10 m, buses cumulées inférieures à 10 % de la longueur de la ravine, dimensionné pour la crue centennale (titre II, chap. 1)";
const SB_COULOIRS = `${COULOIRS} (titre II, chap. 1)`;
const SB_ATTESTATION = "Le dossier de permis de construire comprendra l'attestation de l'architecte ou d'un expert agréé certifiant la réalisation de l'étude prescrite et sa prise en compte (art. I.4, 3°)";
const SB_PROPRIETAIRES = "Dans un délai de 5 ans, les propriétaires entretiendront leurs ouvrages de protection et protégeront contre les chutes de pierres (abri, mise sous terre) les cuves et citernes de produits polluants ou dangereux, dont les citernes de gaz ; les riverains entretiendront les couloirs des ravines et vallons (titre III, art. III.2)";
const SB_ERP = "Les établissements recevant du public existants en zone rouge sont soumis à une mesure de sauvegarde que le texte source coupe : la lire dans le règlement (art. III.3)";
const SB_CLASSES = "bâtiments de classe 1 (indispensables à la sécurité publique et à la gestion de crise) ou 2 (commerces de plus de 500 m² de surface de vente, établissements sensibles, installations classées soumises à autorisation)";
const SB_INTERDITS_ROUGE = `Tous ouvrages et constructions hors exceptions, dont la création ou l'extension de ${SB_CLASSES} ; toutes occupations et utilisations du sol, travaux, aménagements et installations, y compris déblais et remblais de tout volume, dépôts de matériaux ou matériels non ou difficilement déplaçables et stockage de produits polluants, dangereux ou vulnérables`;
const SB_ADMIS_ROUGE = (sinistre) => `Sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : projets nouveaux limités aux travaux et ouvrages réduisant les risques, infrastructures de services publics (voiries et réseaux divers, hors parcs de stationnement) à vulnérabilité restreinte, équipements techniques des services publics répondant à une nécessité impérative et sans occupation humaine permanente, constructions agricoles, forestières ou piscicoles sans hébergement et carrières sans occupation humaine permanente ; sur les biens existants : aménagements d'accès, entretien courant, une extension limitée à 15 m² de surface de plancher, changements de destination hors ${ERP_JRSU} et hors bâtiments de classe 1 ou 2, ${sinistre} d'un bâtiment sinistré par une cause étrangère aux risques du plan, annexes sans occupation humaine permanente (garages, bassins, piscines, local technique)`;
const SB_CONTENU = "contexte géologique et caractéristiques mécaniques du terrain, moyens garantissant la sécurité du projet sans aggraver les risques sur les parcelles voisines, positionnement des constructions, niveau et type de fondations, terrassements et surcharges, voies, accès et réseaux, contraintes du chantier";
const SB_EXCEPTIONS = (cause) => `étude non exigée pour l'entretien courant sans modification de structure, les changements de destination de moins de 100 m² de surface de plancher et la réparation d'un sinistre sans lien avec ${cause}`;
const SB_ETUDE_EB = "chutes de blocs (Eb) : aléa au droit du projet, parades et renforcements structurels";
const SB_ETUDE_G = (g) => `glissement (${g}) : ${SB_CONTENU}`;
const SB_ETUDE_E = "effondrement (E) : détection des vides sur la parcelle ou l'emprise et mode de fondations";
const SB_REJETS = (art) => `Eaux usées, pluviales, de drainage et de vidange rejetées dans les réseaux collectifs ; à défaut, exutoire hors zone rouge R* et hors zones bleues G*, capable d'absorber le volume rejeté, défini par une étude hydrogéologique et géologique préalable ; assainissement non collectif existant diagnostiqué, remplacement admis en cas de non-conformité (art. ${art})`;
const SB_IMPLANTATION = (art) => `${RECUL_3_5} (art. ${art}) ; ${SB_COULOIRS}`;
const SB_ACCES = (art) => `${CANALISATIONS} ; ${ACCES} (art. ${art}) ; ${SB_CHAP1}`;
const SB_VEGETATION = (p) => `${DEBOISEMENT} (art. ${p}, 3°) ; ${FORET} (art. ${p})`;
const SB_EPANDAGE_CANAUX = `${EPANDAGE_NEUF} ; canaux d'irrigation, sauf étanchéité absolue et lien direct avec une exploitation agricole`;
const SB_LOISIRS = LOISIRS.charAt(0).toLowerCase() + LOISIRS.slice(1);
const SB_SURCHARGE = SURCHARGE.charAt(0).toLowerCase() + SURCHARGE.slice(1);
const SB_PRECAIRE_ETUDE = (aleas, art, cause) => `Pour tout projet nouveau ou toute extension de plus de 15 m² de surface de plancher : étude géologique et géotechnique préalable précisant les aléas (${aleas}) au droit du projet : ${SB_CONTENU} ; ${SB_EXCEPTIONS(cause)} (art. ${art})`;
const CONSTRUCTIF = "Projet tenant compte de la présence éventuelle de cavités ; toute construction, extension ou tout changement de destination de plus de 100 m² de surface de plancher garantissant sa stabilité par des dispositions constructives";

// Obligations des zones bleues de Saint-Blaise.
const O_ETUDE_15 = (art) => `Tout projet nouveau et toute extension de plus de 15 m² de surface de plancher seront précédés d'une étude géologique et géotechnique (art. ${art})`;
const O_ETUDE_100 = (art) => `Toute construction, extension ou tout changement de destination de plus de 100 m² de surface de plancher garantira sa stabilité par des dispositions constructives fixées par une étude géologique et géotechnique préalable (art. ${art})`;
const O_ATTEINTE = (art) => `Le projet précisera le risque d'atteinte par les éboulements et les parades retenues (art. ${art})`;
const O_REJETS = (art) => `Les eaux seront rejetées dans les réseaux collectifs ou, à défaut, dans un exutoire hors zone R* et hors zones G*, défini par une étude hydrogéologique et géologique (art. ${art})`;
const O_RECUL = (art) => `Les constructions respecteront un recul d'au moins 3 m des crêtes de berges et des talus amont des routes, ou de 5 m de l'axe des ravines et vallons (art. ${art})`;
const O_CANALISATIONS = (art) => `Les canalisations et réservoirs seront étanches et résisteront à des mouvements localisés ; les accès, réseaux et terrassements ne devront pas aggraver les mouvements de terrain (art. ${art})`;
const O_LOISIRS = (art) => `Aucune habitation légère de loisirs, aucun parc résidentiel de loisirs ou d'attraction ni aucun terrain de camping ne sera créé ou étendu (art. ${art})`;
const O_STOCKAGE = (art) => `Les produits dangereux ou polluants ne seront stockés qu'à l'abri des impacts, et seulement ceux nécessaires aux bâtiments autorisés (art. ${art})`;

/** Famille de zones bleues de Saint-Blaise : `a` article des interdictions, `a + 1` celui des prescriptions. */
function familleSB({ a, libelle, interdits, etude, stabilite, rejets = true, implantation, acces = true, vegetation = true, stockages, obligations }) {
  const p = `II.${a + 1}`;
  return {
    famille: {
      libelle,
      dispositions: {
        "Nouveaux projets interdits": `${interdits} (art. II.${a})`,
        "Projets admis": `Tous travaux, ouvrages, aménagements et constructions hors interdictions, sous les prescriptions de la zone (art. ${p})`,
        "Étude géotechnique": etude,
        "Stabilité et parades": `${stabilite} (art. ${p}${rejets ? ", 1°" : ""})`,
        ...(rejets ? { "Rejets d'eaux": SB_REJETS(`${p}, 2°`) } : {}),
        "Implantation": implantation ?? SB_IMPLANTATION(`${p}, 3°`),
        "Accès, réseaux et terrassements": acces ? SB_ACCES(`${p}, 3°`) : SB_CHAP1,
        "Végétation": vegetation ? SB_VEGETATION(p) : `${FORET} (art. ${p})`,
        ...(stockages ? { "Stockages": `${stockages[0]} (art. ${p}${stockages[1]})` } : {}),
        "Séisme": SB_SEISME,
      },
    },
    obligations: [...obligations, SB_ATTESTATION, SB_PROPRIETAIRES],
  };
}

const SB_FAMILLES = {
  B5: familleSB({
    a: 5, libelle: "zones G*SRl, G*Rl et G*R",
    interdits: `${SB_EPANDAGE_CANAUX} ; ${SB_SURCHARGE}`,
    etude: SB_PRECAIRE_ETUDE("G*, S et Rl", "II.6, 1°", "un glissement de terrain, un ravinement léger ou une reptation"),
    stabilite: PRECAIRE, stockages: [CAMPING_ADMIS, ", 3°"],
    obligations: [O_ETUDE_15("II.6, 1°"), `Le projet sera adapté à la stabilité précaire du terrain (art. II.6, 1°)`, O_REJETS("II.6, 2°"), O_RECUL("II.6, 3°"), O_CANALISATIONS("II.6, 3°"),
      "Aucun épandage d'eau lié à un bâtiment nouveau, aucun canal d'irrigation non étanche, aucun dépôt en surcharge ni aucune action déstabilisant le sol ne sera réalisé (art. II.5)"],
  }),
  B7: familleSB({
    a: 7, libelle: "zone G*EEb",
    interdits: `${SB_EPANDAGE_CANAUX} ; ${SB_SURCHARGE} ; ${SB_LOISIRS}`,
    etude: `Étude géologique et géotechnique préalable : ${SB_ETUDE_EB} ; ${SB_ETUDE_G("G*")} ; ${SB_ETUDE_E} ; ${SB_EXCEPTIONS("une chute de blocs ou de pierres")} (art. II.8, 1°)`,
    stabilite: `${ATTEINTE} ; ${CONSTRUCTIF.charAt(0).toLowerCase()}${CONSTRUCTIF.slice(1)}`,
    implantation: `${RECUL_3_5} (art. II.8, 3°) ; ${SB_COULOIRS}`,
    obligations: [O_ATTEINTE("II.8, 1°"), O_ETUDE_100("II.8, 1°"), O_REJETS("II.8, 2°"), O_RECUL("II.8, 3°"), O_CANALISATIONS("II.8, 3°"), O_LOISIRS("II.7")],
  }),
  B9: familleSB({
    a: 9, libelle: "zone G*Eb",
    interdits: `${SB_EPANDAGE_CANAUX} ; ${SB_SURCHARGE} ; ${SB_LOISIRS}`,
    etude: `Étude géologique et géotechnique préalable : ${SB_ETUDE_EB} ; ${SB_ETUDE_G("G*")} ; ${SB_EXCEPTIONS("une chute de blocs ou de pierres")} (art. II.10, 1°)`,
    stabilite: ATTEINTE,
    obligations: [O_ATTEINTE("II.10, 1°"), "Le projet sera précédé d'une étude géologique et géotechnique des aléas de chutes de blocs et de glissement (art. II.10, 1°)", O_REJETS("II.10, 2°"), O_RECUL("II.10, 3°"), O_CANALISATIONS("II.10, 3°"), O_LOISIRS("II.9")],
  }),
  B11: familleSB({
    a: 11, libelle: "zone G*E",
    interdits: `${EPANDAGE_NEUF} ; ${SB_SURCHARGE}`,
    etude: `Étude géologique et géotechnique préalable : ${SB_ETUDE_G("G*")} ; effondrement (E) : détection des vides résiduels sur la parcelle ou l'emprise et mode de fondations ; ${SB_EXCEPTIONS("une chute de blocs ou de pierres")} (art. II.12, 1°)`,
    stabilite: CONSTRUCTIF, stockages: [CAMPING_ADMIS, ", 3°"],
    obligations: [O_ETUDE_100("II.12, 1°"), O_REJETS("II.12, 2°"), O_RECUL("II.12, 3°"), O_CANALISATIONS("II.12, 3°"),
      "Aucun épandage d'eau lié à un bâtiment nouveau, aucun dépôt en surcharge ni aucune action déstabilisant le sol ne sera réalisé (art. II.11)"],
  }),
  B13: familleSB({
    a: 13, libelle: "zones Eb* et Eb",
    interdits: LOISIRS,
    etude: `Étude géologique et géotechnique préalable précisant l'aléa de chutes de blocs au droit du projet et les parades, voire les renforcements structurels ; ${SB_EXCEPTIONS("une chute de blocs ou de pierres")} (art. II.14)`,
    stabilite: ATTEINTE, rejets: false, acces: false, vegetation: false,
    implantation: `${RECUL_3_5} (art. II.14) ; ${SB_COULOIRS}`,
    stockages: [STOCKAGE_ABRI, ""],
    obligations: [O_ATTEINTE("II.14"), "Le projet sera précédé d'une étude géologique et géotechnique de l'aléa de chutes de blocs (art. II.14)", O_STOCKAGE("II.14"), O_RECUL("II.14"), O_LOISIRS("II.13")],
  }),
  B15: familleSB({
    a: 15, libelle: "zone Ep*Rl",
    interdits: `${LOISIRS} ; ${SB_SURCHARGE}`,
    etude: `${SB_PRECAIRE_ETUDE("Ep*, Eb, S et Rl", "II.16, 1°", "une chute de blocs ou de pierres").replace(/ ; étude non exigée/, " ; risque d'atteinte par les éboulements, parades et renforcements structurels ; étude non exigée")}`,
    stabilite: `${ATTEINTE} ; projet adapté à la nature du terrain pour respecter sa stabilité précaire`,
    implantation: `${RECUL_3_5} (art. II.16, 1° et 3°) ; ${SB_COULOIRS}`,
    stockages: [STOCKAGE_ABRI, ", 1°"],
    obligations: [O_ATTEINTE("II.16, 1°"), O_ETUDE_15("II.16, 1°"), O_STOCKAGE("II.16, 1°"), O_REJETS("II.16, 2°"), O_RECUL("II.16, 1° et 3°"), O_CANALISATIONS("II.16, 3°"), O_LOISIRS("II.15")],
  }),
  B17: familleSB({
    a: 17, libelle: "zones GE et E*G",
    interdits: SURCHARGE,
    etude: `Étude géologique et géotechnique préalable : ${SB_ETUDE_G("G")} ; ${SB_ETUDE_E} ; ${SB_EXCEPTIONS("une chute de blocs ou de pierres")} (art. II.18, 1°)`,
    stabilite: CONSTRUCTIF, stockages: [CAMPING_ADMIS, ", 3°"],
    obligations: [O_ETUDE_100("II.18, 1°"), O_REJETS("II.18, 2°"), O_RECUL("II.18, 3°"), O_CANALISATIONS("II.18, 3°")],
  }),
  B19: familleSB({
    a: 19, libelle: "zone SRl",
    interdits: SURCHARGE,
    etude: SB_PRECAIRE_ETUDE("S et Rl", "II.20, 1°", "un glissement de terrain"),
    stabilite: PRECAIRE, stockages: [CAMPING_ADMIS, ", 3°"],
    obligations: [O_ETUDE_15("II.20, 1°"), "Le projet sera adapté à la stabilité précaire du terrain (art. II.20, 1°)", O_REJETS("II.20, 2°"), O_RECUL("II.20, 3°"), O_CANALISATIONS("II.20, 3°")],
  }),
  B21: familleSB({
    a: 21, libelle: "zone E",
    interdits: SURCHARGE,
    etude: `Étude géotechnique préalable : détection des vides sur la parcelle ou l'emprise, mode de fondations, impact du projet sur la stabilité des terrains, infrastructures et propriétés voisines ; ${SB_EXCEPTIONS("un glissement de terrain")} (art. II.22, 1°)`,
    stabilite: CONSTRUCTIF, stockages: [CAMPING_ADMIS, ", 3°"],
    obligations: [O_ETUDE_100("II.22, 1°"), O_REJETS("II.22, 2°"), O_RECUL("II.22, 3°"), O_CANALISATIONS("II.22, 3°")],
  }),
  B23: familleSB({
    a: 23, libelle: "zone GEEb",
    interdits: `${SURCHARGE} ; ${SB_LOISIRS}`,
    etude: `Étude géologique et géotechnique préalable : ${SB_ETUDE_EB} ; ${SB_ETUDE_G("G")} ; ${SB_ETUDE_E} ; ${SB_EXCEPTIONS("une chute de blocs ou de pierres")} (art. II.24, 1°)`,
    stabilite: `${ATTEINTE} ; ${CONSTRUCTIF.charAt(0).toLowerCase()}${CONSTRUCTIF.slice(1)}`,
    implantation: `${RECUL_3_5} (art. II.24, 3°) ; ${SB_COULOIRS}`,
    obligations: [O_ATTEINTE("II.24, 1°"), O_ETUDE_100("II.24, 1°"), O_REJETS("II.24, 2°"), O_RECUL("II.24, 3°"), O_CANALISATIONS("II.24, 3°"), O_LOISIRS("II.23")],
  }),
};

// Codes du service PPR → groupe du règlement (« G*E Eb » et « GE Eb » : zones G*EEb et GEEb).
const SB_ZONES = {
  "G*SRl": ["B5", "danger limité : glissement de terrain d'aléa élevé (niveau 4 ou 5), reptation et ravinement léger ; constructible sous prescriptions"],
  "G*Rl": ["B5", "danger limité : glissement de terrain d'aléa élevé (niveau 4 ou 5) et ravinement léger ; constructible sous prescriptions"],
  "G*E Eb": ["B7", "danger limité : glissement de terrain d'aléa élevé (niveau 4 ou 5), effondrement et éboulements de blocs ; constructible sous prescriptions"],
  "G*Eb": ["B9", "danger limité : glissement de terrain d'aléa élevé (niveau 4 ou 5) et éboulements de blocs ; constructible sous prescriptions"],
  "G*E": ["B11", "danger limité : glissement de terrain d'aléa élevé (niveau 4 ou 5) et effondrement ; constructible sous prescriptions"],
  "Eb*": ["B13", "danger limité : éboulements de blocs d'aléa élevé (niveau 4 ou 5) ; constructible sous prescriptions"],
  Eb: ["B13", "danger limité : éboulements de blocs d'aléa faible à modéré ; constructible sous prescriptions"],
  "Ep*Rl": ["B15", "danger limité : éboulements de pierres d'aléa élevé (niveau 4 ou 5) et ravinement léger ; constructible sous prescriptions"],
  GE: ["B17", "danger limité : glissement de terrain et effondrement d'aléa faible à modéré ; constructible sous prescriptions"],
  "E*G": ["B17", "danger limité : effondrement d'aléa élevé (niveau 4 ou 5) et glissement de terrain ; constructible sous prescriptions"],
  SRl: ["B19", "danger limité : reptation et ravinement léger d'aléa faible à modéré (niveau 1 à 3) ; constructible sous prescriptions"],
  E: ["B21", "danger limité : effondrement d'aléa faible à modéré (niveau 1 à 3) ; constructible sous prescriptions"],
  "GE Eb": ["B23", "danger limité : glissement de terrain, effondrement et éboulements de blocs d'aléa faible à modéré (niveau 1 à 3) ; constructible sous prescriptions"],
};

const SB_ETUDE_ROUGE = "Pour tout projet, nouveau ou sur un bien existant : étude géologique et géotechnique préalable précisant l'aléa de chutes de blocs au droit du projet et les parades, voire les renforcements structurels";

const MVT_SAINT_BLAISE = {
  id: "SB_MT_2008",
  nom: "Plan de prévention des risques naturels prévisibles de mouvements de terrain de Saint-Blaise",
  nomCourt: "PPR mouvements de terrain de Saint-Blaise",
  approbation: "approuvé le 27 février, année à vérifier (page de garde lue « 27 FEV. 2019 », année impossible : pièces publiées par la préfecture dès le 5 octobre 2018 ; règlement daté de février 2013)",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27477/226013/file/Reglement.pdf",
  sujets: SUJETS,
  familles: {
    R: { libelle: "zone rouge R", dispositions: { "Accès, réseaux et terrassements": SB_CHAP1, "Séisme": SB_SEISME } },
    RE: { libelle: "zone rouge R*", dispositions: { "Accès, réseaux et terrassements": SB_CHAP1, "Séisme": SB_SEISME } },
    ...Object.fromEntries(Object.entries(SB_FAMILLES).map(([f, v]) => [f, v.famille])),
  },
  zones: {
    R: {
      famille: "R",
      sens: "danger fort : chutes de blocs ou de pierres d'aléa élevé seules ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${SB_INTERDITS_ROUGE} (art. II.1 et I.5)`,
        "Projets admis": `${SB_ADMIS_ROUGE("réparation")} (art. II.2)`,
        "Étude géotechnique": `${SB_ETUDE_ROUGE} (art. II.2)`,
        "Implantation": `${RECUL_3_5} (art. II.2) ; ${SB_COULOIRS}`,
        "Végétation": `${FORET} (art. II.2)`,
        "Stockages": "Stockage de produits polluants, dangereux ou vulnérables interdit (art. II.1)",
      },
      obligations: [
        "Aucune construction hors des exceptions de la zone rouge ne sera réalisée, et aucun bâtiment de classe 1 ou 2 ne sera créé ou étendu (art. II.1)",
        "Tout projet sera précédé d'une étude géologique et géotechnique précisant l'aléa de chutes de blocs et les parades (art. II.2)",
        O_RECUL("II.2"),
        "Une extension sera limitée à 15 m² de surface de plancher et un changement de destination ne créera ni établissement recevant du public de type J, R, S ou U, ni bâtiment de classe 1 ou 2 (art. II.2)",
        SB_ATTESTATION, SB_ERP, SB_PROPRIETAIRES,
      ],
    },
    "R*": {
      famille: "RE",
      sens: "danger fort : glissement de terrain ou ravinement de grande ampleur, avec ou sans chutes de blocs ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": `${SB_INTERDITS_ROUGE} ; évacuation des eaux usées, pluviales, de drainage ou de vidange par infiltration dans le sol ; canaux d'irrigation, sauf étanchéité absolue et lien direct avec une exploitation agricole (art. II.3 et I.5)`,
        "Projets admis": `${SB_ADMIS_ROUGE("reconstruction")} (art. II.4)`,
        "Étude géotechnique": `Pour tout projet, nouveau ou sur un bien existant : étude géologique et géotechnique préalable précisant l'aléa éventuel de chutes de blocs et les parades, et les autres aléas au droit du projet : ${SB_CONTENU} (art. II.4)`,
        "Rejets d'eaux": "Eaux usées, pluviales, de drainage et de vidange rejetées dans les réseaux collectifs ; à défaut, exutoire hors zone rouge R* et hors zones bleues G*, capable d'absorber le volume rejeté, défini par une étude hydrogéologique et géologique préalable ; assainissement non collectif existant diagnostiqué, remplacement admis en cas de non-conformité (art. II.4)",
        "Implantation": `${RECUL_3_5} (art. II.4) ; ${SB_COULOIRS}`,
        "Végétation": "Travaux et coupes de bois de gestion durable, conformes aux documents de gestion des forêts du code forestier, admis (art. II.4)",
        "Stockages": "Stockage de produits polluants, dangereux ou vulnérables interdit (art. II.3)",
      },
      obligations: [
        "Aucune construction hors des exceptions de la zone rouge ne sera réalisée, aucun bâtiment de classe 1 ou 2 ne sera créé ou étendu et aucune eau ne sera évacuée par infiltration dans le sol (art. II.3)",
        "Tout projet sera précédé d'une étude géologique et géotechnique des aléas au droit du projet (art. II.4)",
        O_REJETS("II.4"),
        O_RECUL("II.4"),
        "Une extension sera limitée à 15 m² de surface de plancher et un changement de destination ne créera ni établissement recevant du public de type J, R, S ou U, ni bâtiment de classe 1 ou 2 (art. II.4)",
        SB_ATTESTATION, SB_ERP, SB_PROPRIETAIRES,
      ],
    },
    ...Object.fromEntries(Object.entries(SB_ZONES).map(([c, [f, sens]]) => [c, { famille: f, sens, dispositions: {}, obligations: SB_FAMILLES[f].obligations }])),
    // Nom de zone vide : zone non réglementée (NR) du service. Codes absents du règlement : « GR » (le règlement
    // ne connaît que G*R) et « Rl » seul.
    "": NON_EXPOSEE,
    GR: ABSENTE,
    Rl: ABSENTE,
  },
};

/** Fiches des documents mouvements de terrain du lot 4, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [MVT_LA_ROQUETTE, MVT_LA_TRINITE, MVT_SAINT_ANDRE, MVT_SAINT_BLAISE];
