// Fiche du PPR sismique de Nice, rédigée à partir du règlement approuvé le 28 janvier 2019 ; modèle et usage :
// app/reglements.js. Les cinq zones (B0 à B4) sont constructibles : elles ne diffèrent que par le spectre de
// calcul, les règles simplifiées des maisons individuelles et l'étude de liquéfaction (titre II).

const SUJETS_SISMIQUE = ["Projets admis", "Spectre de calcul", "Maisons individuelles", "Liquéfaction", "Études et attestations",
  "Réseaux", "Ponts et soutènements", "Bâtiments existants"];

// Spectre de chaque zone : paramètre de sol S et périodes TB, TC, TD (art. II.2.2.1, tableaux).
const spectre = (s, tb, tc, td) => `Spectre propre à la zone : S = ${s} ; TB = ${tb} s, TC = ${tc} s, TD = ${td} s (art. II.2.2.1)`;
const PSMI_ADMISES = "Règles simplifiées PS-MI 89 révisées 92 (NF P 06-014) admises pour les maisons individuelles et assimilées entrant dans leur domaine d'application (hors sols de sables fins gorgés d'eau, notamment) : elles dispensent du calcul avec le spectre (art. II.2.2.1)";
const PSMI_PROSCRITES = "Règles simplifiées des maisons individuelles (PS-MI) proscrites (art. II.2.2.1)";
const LIQUEFACTION = "Projets nouveaux : avis géotechnique préalable avec étude de liquéfaction des sables fins, mission G2 AVP au moins, suivie d'une G2 PRO si des sols liquéfiables sont avérés ; mesures compensatoires (traitement de sol, fondations) mises en œuvre (art. II.2.2.3)";
const CONSTRUCTIBLE = "constructible sous prescriptions parasismiques";

const OBLIGATIONS_COMMUNES = [
  "Le projet sera dimensionné selon l'Eurocode 8 avec le spectre de réponse élastique du PPR propre à la zone, qui remplace le spectre national, sauf maison individuelle conçue avec les règles simplifiées là où elles sont admises (art. II.2.2 et II.2.2.1)",
  "Un projet à cheval sur deux zones appliquera les règles de la zone la plus contraignante, sauf étude concluant sur le niveau d'aléa de la parcelle (art. II.1)",
  "Un bâtiment neuf non soumis au contrôle technique fera l'objet d'un examen préalable de conformité aux règles parasismiques, remis au plus tard au dépôt de la demande d'autorisation (art. II.2.2.3)",
  "Hors contrôle technique, le certificat annexé au règlement sera joint à la demande d'autorisation d'urbanisme puis à la déclaration attestant l'achèvement et la conformité des travaux ; sous contrôle technique, l'attestation du contrôleur le remplace (art. II.2.2.3 ; annexe, art. 3)",
  "Le raccordement des réseaux de gaz sera conçu pour éviter les ruptures et les fuites (art. II.2.2.3)",
];
const OBLIGATION_LIQUEFACTION = "Un projet nouveau fera l'objet d'un avis géotechnique préalable comprenant une étude de liquéfaction (mission G2 AVP au moins, G2 PRO si des sols liquéfiables sont avérés) (art. II.2.2.3)";
const OBLIGATION_PSMI = "Une maison individuelle ne pourra pas être conçue avec les règles simplifiées PS-MI (art. II.2.2.1)";

// Zone : sens, spectre, règles simplifiées admises ou non, étude de liquéfaction ou non.
function zone(sens, spectreZone, psmi, liquefaction) {
  return {
    famille: "B",
    sens: `aléa sismique : ${sens} ; ${CONSTRUCTIBLE}`,
    dispositions: {
      "Spectre de calcul": spectreZone,
      "Maisons individuelles": psmi ? PSMI_ADMISES : PSMI_PROSCRITES,
      ...(liquefaction ? { "Liquéfaction": LIQUEFACTION } : {}),
    },
    obligations: [...OBLIGATIONS_COMMUNES, ...(liquefaction ? [OBLIGATION_LIQUEFACTION] : []), ...(psmi ? [] : [OBLIGATION_PSMI])],
  };
}

const SISMIQUE_NICE = {
  id: "NI_SISM_2019",
  nom: "Plan de prévention des risques naturels prévisibles de séismes de Nice",
  nomCourt: "PPR sismique de Nice",
  approbation: "approuvé le 28 janvier 2019",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/29446/237572/file/Reglement.pdf",
  sujets: SUJETS_SISMIQUE,
  familles: {
    B: {
      libelle: "zones B0 à B4",
      dispositions: {
        "Projets admis": "Tous travaux, ouvrages et constructions, sous les prescriptions parasismiques du plan, applicables aux bâtiments à risque normal des catégories d'importance II à IV et aux ponts (art. I.1 et II.2.1)",
        "Spectre de calcul": "Spectres de réponse élastique du PPR substitués à ceux de l'arrêté du 22 octobre 2010, Eurocode 8 (NF EN 1998-1, 1998-3, 1998-5) pour le reste ; agr = 1,6 m/s² ; coefficient d'importance 1,2 en catégorie III et 1,4 en catégorie IV ; projet à cheval sur deux zones : règles de la zone la plus contraignante, sauf étude (art. II.1 et II.2.2 à II.2.2.2)",
        "Études et attestations": "Bâtiment neuf non soumis au contrôle technique : examen préalable de conformité aux règles parasismiques, remis au plus tard au dépôt de la demande ; certificat annexé au règlement joint à la demande puis à la déclaration d'achèvement ; contrôle technique et attestations parasismiques, notamment pour les ERP des 1re à 4e catégories, les immeubles dont le plancher bas du dernier niveau dépasse 8 m et les bâtiments des catégories III et IV (art. I.3 et II.2.2.3)",
        "Réseaux": "Raccordement des réseaux de gaz conçu pour éviter ruptures et fuites ; canalisations et conduites conçues pour réduire leur sensibilité aux déplacements différentiels et assurer l'alimentation en cas de séisme (art. II.2.2.3 et II.2.4)",
        "Ponts et soutènements": "Ponts neufs selon l'arrêté du 26 octobre 2011 et murs de soutènement selon la NF EN 1998-5, avec les spectres du PPR (art. II.2.3)",
        "Bâtiments existants": "Travaux sans aggravation de la vulnérabilité ; extension désolidarisée par un joint : règles du neuf ; travaux lourds (surface augmentée de plus de 30 % en catégorie II, de 20 % en catégories III et IV, notamment) : Eurocode 8 avec les spectres du PPR et agr = 0,96 m/s², ou PS-MI de la zone de sismicité 3 pour une maison individuelle ; réfections notamment de toitures (chaînage, charpente triangulée), planchers (chaînage), baies (encadrement rigide), vitrages sur rue (verre trempé ou feuilleté), cheminées et garde-corps renforcés ; examen préalable si la structure est modifiée et que l'opération est non soumise au contrôle technique (art. II.3.2 et II.3.3)",
      },
    },
  },
  zones: {
    B0: zone("sol rocheux (classe A de l'Eurocode 8)", spectre("1", "0,03", "0,20", "2,5"), true, false),
    B1: zone("sol sédimentaire peu épais", spectre("1,71", "0,05", "0,23", "1,79"), true, true),
    B2: zone("sol sédimentaire moyennement épais", spectre("2,25", "0,08", "0,33", "0,8"), false, true),
    B3: zone("sol sédimentaire très épais", spectre("2,06", "0,08", "0,39", "1,44"), false, true),
    B4: zone("rocher avec amplification topographique", spectre("1,4", "0,03", "0,20", "2,5"), true, false),
  },
};

/** Fiche du document sismique, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const REGLEMENTS_SISMIQUE = [SISMIQUE_NICE];
