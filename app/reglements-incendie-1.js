// Fiches des PPR incendies de forêt d'Aspremont, de Bonson et du Broc, rédigées à partir des règlements en
// vigueur ; modèle et usage : app/reglements.js. Résumés du titre II (projets nouveaux et existants) et des
// mesures du titre III à la charge des propriétaires ou exploitants ; les mesures de prévention, de protection
// et de sauvegarde à la charge des collectivités restent au règlement.
//
// Les trois règlements (DDTM 06, 2022-2023) ont le même plan : titre II, chap. 1 (zone rouge R, art. 5 et 6),
// chap. 2 section 1 (B1 et B1a, art. 7 et 8 ; « toutes les prescriptions s'appliquant en zone B1 s'appliquent
// en zone B1a, sauf mention contraire ») et section 2 (B2, art. 9 et 10). Ils ne diffèrent que par les parcs
// photovoltaïques au sol admis en zone rouge à Bonson, les portails des groupes d'habitations existants
// (Aspremont seulement) et la numérotation du titre III.

// Sujets des tableaux des PPR incendies de forêt.
const SUJETS_IF = ["Nouveaux projets interdits", "Accès et voirie", "Défense en eau", "Débroussaillement",
  "Implantation et matériaux", "Établissements recevant du public", "Stockages"];

const ENVELOPPE = "murs en dur coupe-feu une demi-heure, parois extérieures et structures M0 (A2-s1,d0), ouvertures et fenêtres de toit E30 ou occultées E30, toiture Broof (t3), écran M0 sous une couverture combustible, jonction toiture-murs sans partie combustible, débords de toiture habillés, aérations grillagées (mailles de 5 mm au plus), cheminées à clapet coupe-feu une demi-heure et pare-étincelles, conduites apparentes M0/A1, gouttières, descentes et auvents M1 au moins";
const ENVELOPPE_COURTE = "murs coupe-feu une demi-heure, parois et structures M0, ouvertures E30, toiture Broof (t3), cheminées à clapet et pare-étincelles, gouttières M1";
const HYDROCARBURES = "Cuves et citernes d'hydrocarbures enterrées, conduites enfouies ou sous manchon A2 ; périmètre sans matériau ni végétal combustible de 3 m (réservoir jusqu'à 3,5 t), 5 m (jusqu'à 6 t) ou 10 m (au-delà) ; bouteilles de gaz derrière un muret maçonné de 0,10 m dépassant de 0,50 m ; écran A2 côté lisière si elle est sous les vents dominants ; autres combustibles à 10 m au moins des constructions";
const VEGETATION = "premiers feuillages des arbres à 3 m au moins des constructions, espèces très combustibles et très inflammables proscrites près des bâtiments ; barbecues fixes à pare-étincelles, bac à cendres hors de l'aplomb de la végétation";
const VOIRIE_BLEUE = "voies internes nouvelles : rayons de courbure supérieurs à 9 m, pente inférieure à 15 %, bande de roulement de 3 m (5 m si elles desservent des constructions) ; voie d'accès nouvelle d'une opération individuelle : mêmes rayons et pente, bande de roulement de 3 m ; impasse nouvelle de 60 m au plus ou équipée d'un dispositif de retournement réglementaire ; portail automatique de la voirie interne à déverrouillage agréé";
const ASPERSEURS = "asperseurs (15 m³/h, portée de 20 m, recouvrement de 70 %, autonomie de 30 minutes) ou dispositif validé par la sous-commission départementale, débroussaillement sur 100 m, accès spécifique des secours";
const ERP_BLEU = `ERP nouveau : prescriptions des opérations groupées ; à moins de 100 m d'une zone rouge, sauf ERP de 5e catégorie sans locaux à sommeil : ${ASPERSEURS}`;
const OBLIGATION_ABORDS = (m, art) => `Les abords des constructions seront débroussaillés sur ${m} m et maintenus en état débroussaillé (art. ${art})`;
const OBLIGATION_EAU = (point, voie, art) => `Le projet sera situé à ${point} m au plus d'un point d'eau normalisé ou, pour une habitation de 1re famille, à ${voie} m au plus d'une voie défendable (art. ${art})`;
const OBLIGATION_VOIE = (art) => `La voie d'accès nouvelle aura une bande de roulement d'au moins 3 m (5 m pour une voie interne desservant des constructions), une pente inférieure à 15 % et des rayons de courbure supérieurs à 9 m ; une impasse nouvelle de plus de 60 m sera équipée d'un dispositif de retournement (art. ${art})`;
const OBLIGATION_ICPE = (art) => `Aucune installation classée présentant un danger d'incendie, d'explosion ou d'émanation de produits nocifs ne sera créée ni étendue (art. ${art})`;

/**
 * Fiche d'un PPR incendies de forêt de ce modèle départemental. `p` : { id, commune, approbation, lien,
 * refuge (nom du local de confinement des campings), art: { erp, hydrocarbures, portails? } (articles du
 * titre III), photovoltaique (parcs au sol admis en zone rouge) }.
 */
function fichePPRIF(p) {
  const { erp, hydrocarbures, portails } = p.art;
  const citernes = `citernes aériennes existantes à supprimer ou à remplacer par des citernes enterrées dans les cinq ans suivant l'approbation`;
  const stockages = (art) => `${HYDROCARBURES} ; ${citernes} (art. ${art} et ${hydrocarbures})`;
  const portail = portails ? " ; groupe d'habitations existant (en zone rouge ou à moins de 100 m d'elle) fermé par un portail automatique : déverrouillage agréé dans les cinq ans" : "";
  const refPortail = (art) => (portails ? `${art.replace(" et ", ", ")} et ${portails}` : art);
  const pv = p.photovoltaique;
  const obligationHydro = (art) => `Les réserves d'hydrocarbures seront enterrées ; les citernes aériennes existantes seront supprimées ou remplacées par des citernes enterrées dans les cinq ans suivant l'approbation (art. ${art} et ${hydrocarbures})`;
  const obligationPortail = (lieu) => (portails ? [`${lieu}e portail automatique fermant la voie interne d'un groupe d'habitations existant sera équipé d'un déverrouillage agréé dans les cinq ans suivant l'approbation (art. ${portails})`] : []);
  const obligationsB1 = [
    OBLIGATION_ICPE("7.1 et 8.1"),
    OBLIGATION_EAU(150, 100, "7.1"),
    OBLIGATION_VOIE("7.1"),
    "Le bâtiment nouveau d'une opération individuelle sera à 100 m au plus de deux bâtiments existants, en somme des distances (art. 7.1)",
    `Les constructions respecteront les règles de construction de la zone : ${ENVELOPPE_COURTE} (art. 7.2 et 8.2)`,
    obligationHydro("7.2"),
    ...obligationPortail("À moins de 100 m d'une zone rouge, l"),
  ];
  return {
    id: p.id,
    nom: `Plan de prévention des risques naturels prévisibles d'incendies de forêt ${p.de}`,
    nomCourt: `PPR incendies de forêt ${p.de}`,
    approbation: p.approbation,
    lien: p.lien,
    sujets: SUJETS_IF,
    familles: {
      R: {
        libelle: "zone rouge R",
        dispositions: {
          "Nouveaux projets interdits": `Tout ouvrage, aménagement, installation ou construction, sauf : travaux agricoles et forestiers, ouvrages réduisant les risques, locaux techniques de lutte contre les incendies, réseaux souterrains, plans d'eau et retenues collinaires, piscines privées et bassins ; sous condition de ne pas aggraver les risques : annexes, lignes électriques enterrées ou en conducteurs isolés sous 63 kV, infrastructures et équipements publics compensant les risques induits, aménagements légers et constructions agricoles ou forestières hors habitation${pv ? ", parcs photovoltaïques au sol des zones d'accélération de la loi du 10 mars 2023 (et leurs extensions) minimisant les risques induits, après avis de la sous-commission départementale" : ""} ; pour l'existant : une seule extension de 15 m² de surface de plancher par habitation, extensions limitées des locaux techniques, changements de destination, reconstruction sans dépasser la surface de plancher initiale (art. 5.1 et 6.1)`,
          "Accès et voirie": `Constructions agricoles ou forestières : opération groupée entourée d'une voie périphérique de 3 m (5 m si elle dessert les constructions), de pente inférieure à 15 %, avec points d'eau normalisés tous les 300 m, à double issue ou terminée par un retournement agréé ; voies internes et voie d'accès : rayons de courbure supérieurs à 9 m, pente inférieure à 15 %, bande de roulement de 3 m ; impasse nouvelle de 60 m au plus ou équipée d'une aire ou d'un té de retournement ; portail automatique à déverrouillage agréé ; reconstruction : voirie d'au moins 3 m depuis la voie publique, avec plate-forme ou té de retournement en impasse${pv ? " ; parc photovoltaïque au sol : voie d'accès de 3 m (rayons supérieurs à 9 m, pente inférieure à 15 %), voie engin de 3 m autour de chaque sous-ensemble de panneaux à l'intérieur et à l'extérieur de la clôture, impasse de moins de 60 m ou avec aire ou té de retournement, portails à déverrouillage agréé" : ""}${portail} (art. ${refPortail("5.1 et 6.1")})`,
          "Défense en eau": `Constructions agricoles ou forestières à 150 m au plus d'un point d'eau normalisé ; extension, changement de destination ou reconstruction : point d'eau normalisé à moins de 150 m${pv ? " ; parc photovoltaïque : chaque sous-ensemble de panneaux défendu par un point d'eau incendie" : ""} ; motopompe de 15 m³/h conseillée pour les réserves d'eau annexes d'une habitation (art. 5.1, 5.3 et 6.1)`,
          "Débroussaillement": `Abords des constructions, chantiers et installations sur 100 m, voies privées d'accès sur 10 m au plus de part et d'autre ; opération groupée agricole ou forestière : bande de 100 m côté espace naturel ; ${VEGETATION} (art. 5.1 et 5.3)`,
          "Implantation et matériaux": `Enveloppe : ${ENVELOPPE} ; constructions agricoles ou forestières : ces règles ou un local-refuge les respectant ; reconstruction après un feu de forêt, sur avis favorable de la sous-commission : réseau d'asperseurs autonome une demi-heure (art. 5.2 et 6.2)`,
          "Établissements recevant du public": `Pas de changement de destination en établissement sensible (ERP des 1re à 3e catégories, maisons de retraite, campings, écoles, crèches...) ni en établissement indispensable à la sécurité publique et à la gestion de crise ; ERP existant : ${ASPERSEURS}, dans les cinq ans, à la charge des propriétaires ou exploitants (art. 4, 6.1 et ${erp})`,
          "Stockages": stockages("5.2"),
        },
      },
      B1: {
        libelle: "zones B1 et B1a",
        dispositions: {
          "Nouveaux projets interdits": "Installations classées présentant un danger d'incendie, d'explosion, d'émanation de produits nocifs ou un risque pour l'environnement en cas d'incendie, et leurs extensions (art. 7.1 et 8.1)",
          "Accès et voirie": `Opération groupée au contact de la zone rouge : voie périphérique de 3 m (5 m si elle dessert les constructions) séparant les bâtiments de la zone rouge, de pente inférieure à 15 %, avec points d'eau normalisés tous les 300 m, à double issue ou terminée par un retournement agréé ; ${VOIRIE_BLEUE}${portail} (art. ${refPortail("7.1")})`,
          "Défense en eau": "Constructions (habitation, hébergement hôtelier, bureaux, commerces, artisanat, industrie, entrepôts, équipements d'intérêt général) à 150 m au plus d'un point d'eau normalisé ; habitation de 1re famille : à 100 m au plus d'une voie défendable ou à 150 m d'un point d'eau ; changement de destination et reconstruction : point d'eau normalisé à moins de 150 m ; motopompe de 15 m³/h recommandée pour les réserves d'eau annexes d'une habitation (art. 7.1, 7.3 et 8.1)",
          "Débroussaillement": `Voies privées d'accès sur 10 m au plus de part et d'autre ; ${VEGETATION} (art. 7.3)`,
          "Implantation et matériaux": `Opération individuelle : bâtiment à 100 m au plus de deux bâtiments existants (somme des distances) ; opération groupée : 50 m au plus entre deux bâtiments, ou bâtiment unique d'au moins deux logements ou locaux à 100 m au plus de deux bâtiments existants ; enveloppe : ${ENVELOPPE} ; constructions agricoles ou forestières : ces règles ou un local-refuge (art. 7.1, 7.2 et 8.2)`,
          "Établissements recevant du public": `Aires d'accueil des gens du voyage, campings, caravanings et habitations légères de loisirs : voirie périmétrale de 3 m avec point d'eau normalisé tous les 300 m, débroussaillement jusqu'à 100 m au-delà, ${p.refuge} de 2 personnes par m² pour tous les résidents ; ${ERP_BLEU} (art. 7.1)`,
          "Stockages": stockages("7.2"),
        },
      },
      B2: {
        libelle: "zone bleue B2",
        dispositions: {
          "Nouveaux projets interdits": "Installations classées présentant un danger d'incendie, d'explosion, d'émanation de produits nocifs ou un risque pour l'environnement en cas d'incendie, et leurs extensions (art. 9.1 et 10.1)",
          "Accès et voirie": `${VOIRIE_BLEUE.charAt(0).toUpperCase()}${VOIRIE_BLEUE.slice(1)}${portail} (art. ${refPortail("9.1")})`,
          "Défense en eau": "Constructions (habitation, hébergement hôtelier, bureaux, commerces, artisanat, industrie, entrepôts, équipements d'intérêt général) à 200 m au plus d'un point d'eau normalisé ; habitation de 1re famille : à 150 m au plus d'une voie défendable ou à 200 m d'un point d'eau ; changement de destination et reconstruction : point d'eau normalisé à moins de 200 m (art. 9.1 et 10.1)",
          "Débroussaillement": `Abords des constructions, chantiers et installations sur 50 m, voies privées d'accès sur 10 m au plus de part et d'autre ; ${VEGETATION} (art. 9.3)`,
          "Implantation et matériaux": "Cheminées à clapet coupe-feu une demi-heure, en M0 jusqu'au clapet, avec pare-étincelles ; gouttières et descentes M1 au moins, débarrassées des végétaux (art. 9.2)",
          "Établissements recevant du public": `${ERP_BLEU} (art. 9.1)`,
          "Stockages": stockages("9.2"),
        },
      },
    },
    zones: {
      R: {
        famille: "R",
        sens: "danger fort à très fort : risque d'incendie de forêt fort à très fort ; inconstructible sauf exceptions",
        dispositions: {},
        obligations: [
          "Aucune construction nouvelle ne sera réalisée hors des exceptions de la zone rouge ; une habitation existante ne pourra recevoir qu'une seule extension de 15 m² de surface de plancher (art. 5.1 et 6.1)",
          "Les extensions, changements de destination et reconstructions seront défendus par un point d'eau normalisé à moins de 150 m ; une reconstruction sera desservie par une voirie d'au moins 3 m depuis la voie publique (art. 6.1)",
          `Les constructions respecteront les règles de construction de la zone rouge : ${ENVELOPPE_COURTE} (art. 5.2 et 6.2)`,
          OBLIGATION_ABORDS(100, "5.3"),
          obligationHydro("5.2"),
          `Un établissement recevant du public existant sera équipé d'asperseurs ou d'un dispositif validé, débroussaillé sur 100 m et doté d'un accès spécifique des secours dans les cinq ans suivant l'approbation (art. ${erp})`,
          ...obligationPortail("L"),
        ],
      },
      B1a: {
        famille: "B1",
        sens: "danger limité : risque d'incendie de forêt modéré à fort ; constructible sous prescriptions renforcées",
        dispositions: {
          "Débroussaillement": "Abords des constructions, chantiers et installations sur 100 m ; bande de 100 m côté espace naturel le long de la voie périphérique d'une opération groupée (art. 7.1 et 7.3)",
          "Établissements recevant du public": "Établissements sensibles interdits, y compris par extension ou changement de destination (art. 7.1 et 8.1)",
        },
        obligations: [
          ...obligationsB1,
          OBLIGATION_ABORDS(100, "7.3"),
          "Aucun établissement sensible ne sera créé, étendu ni issu d'un changement de destination (art. 7.1 et 8.1)",
        ],
      },
      B1: {
        famille: "B1",
        sens: "danger limité : risque d'incendie de forêt modéré ; constructible sous prescriptions",
        dispositions: {
          "Débroussaillement": "Abords des constructions, chantiers et installations sur 50 m ; bande de 50 m côté espace naturel le long de la voie périphérique d'une opération groupée (art. 7.1 et 7.3)",
        },
        obligations: [...obligationsB1, OBLIGATION_ABORDS(50, "7.3")],
      },
      B2: {
        famille: "B2",
        sens: "danger limité : risque d'incendie de forêt faible ; constructible sous prescriptions",
        dispositions: {},
        obligations: [
          OBLIGATION_ICPE("9.1 et 10.1"),
          OBLIGATION_EAU(200, 150, "9.1"),
          OBLIGATION_VOIE("9.1"),
          "Les cheminées auront un clapet coupe-feu une demi-heure et un pare-étincelles ; les gouttières et descentes seront en matériau M1 au moins (art. 9.2)",
          OBLIGATION_ABORDS(50, "9.3"),
          obligationHydro("9.2"),
          ...obligationPortail("À moins de 100 m d'une zone rouge, l"),
        ],
      },
      NCR: {
        famille: null,
        sens: "zone blanche, non concernée par le risque d'incendie de forêt",
        dispositions: {},
        obligations: [],
      },
    },
  };
}

// PPR incendies de forêt d'Aspremont, règlement approuvé le 18 mai 2022 ; titre III : ERP existants en zone
// rouge (art. 12.5), portails des groupes d'habitations (art. 12.6), réserves d'hydrocarbures (art. 12.7).
const IF_ASPREMONT = fichePPRIF({
  id: "AS_IF_1996",
  de: "d'Aspremont",
  approbation: "approuvé le 18 mai 2022",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/56608/434610/file/R%C3%A8glement.pdf",
  refuge: "local de confinement",
  art: { erp: "12.5", hydrocarbures: "12.7", portails: "12.6" },
  photovoltaique: false,
});

// PPR incendies de forêt de Bonson, règlement approuvé le 26 juin 2023 ; parcs photovoltaïques au sol admis en
// zone rouge (art. 5.1 et 6.1) ; titre III : ERP existants (art. 12.5), réserves d'hydrocarbures (art. 12.6).
const IF_BONSON = fichePPRIF({
  id: "PPRN-IF_2023_0012",
  de: "de Bonson",
  approbation: "approuvé le 26 juin 2023",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/47741/374470/file/Reglement.pdf",
  refuge: "local-refuge",
  art: { erp: "12.5", hydrocarbures: "12.6" },
  photovoltaique: true,
});

// PPR incendies de forêt du Broc, règlement approuvé le 2 mai 2023 ; titre III : ERP existants (art. 12.4),
// réserves d'hydrocarbures (art. 12.5).
const IF_LE_BROC = fichePPRIF({
  id: "06DREAL20210003",
  de: "du Broc",
  approbation: "approuvé le 2 mai 2023",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/47296/371218/file/Reglement%20sign%C3%A9.pdf",
  refuge: "local-refuge",
  art: { erp: "12.4", hydrocarbures: "12.5" },
  photovoltaique: false,
});

/** Fiches des documents incendies de forêt, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [IF_ASPREMONT, IF_BONSON, IF_LE_BROC];
