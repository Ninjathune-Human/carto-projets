// Règlement écrit du PLUm, lot 5 : spécificités locales des communes autres que Cagnes-sur-Mer pour les fiches
// UPh, UPm1, UZa6, UZc, UZd1, 2AU (tome 3) et Aa, Ac, Na, Nb, Nc, Nd, Ne, Nf, Nlr, Nn, Np (tome 4) de
// app/reglements-plum.js, dont l'entrée `communes` ne porte que Cagnes-sur-Mer (06027). Même forme que ces
// entrées ; les entrées de Na et Nc reprennent celles des bases NA et NC de app/reglements-plum-t4-1.js,
// confrontées au texte. Les règles des groupes de communes (Haut-Pays…) et du périmètre de l'OIN restent hors
// des entrées par commune.

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06011": "Beaulieu-sur-Mer", "06013": "Belvédère", "06021": "Bonson", "06025": "Le Broc",
  "06032": "Cap-d'Ail", "06033": "Carros", "06034": "Castagniers", "06042": "Clans", "06046": "Colomars", "06059": "Èze",
  "06060": "Falicon", "06064": "Gattières", "06065": "La Gaude", "06066": "Gilette", "06073": "Isola", "06075": "Levens",
  "06088": "Nice", "06102": "Rimplas", "06103": "Roquebillière", "06109": "La Roquette-sur-Var",
  "06114": "Saint-André-de-la-Roche", "06117": "Saint-Blaise", "06120": "Saint-Étienne-de-Tinée",
  "06121": "Saint-Jean-Cap-Ferrat", "06122": "Saint-Jeannet", "06123": "Saint-Laurent-du-Var",
  "06126": "Saint-Martin-du-Var", "06127": "Saint-Martin-Vésubie", "06129": "Saint-Sauveur-sur-Tinée", "06144": "La Tour",
  "06146": "Tournefort", "06147": "Tourrette-Levens", "06149": "La Trinité", "06153": "Valdeblore",
  "06157": "Vence", "06159": "Villefranche-sur-Mer",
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

// Sujets (liste de app/reglements-plum.js). La desserte en eau potable (art. 3.2.1) et la gestion des eaux
// pluviales (art. 3.2.2) ne relèvent d'aucun sujet : elles sont rangées sous les équipements et services publics.
const INTERDITES = "Destinations interdites";
const ADMISES = "Destinations admises sous conditions";
const MIXITE = "Mixité sociale et fonctionnelle";
const EMPRISE = "Emprise au sol";
const HAUTEUR = "Hauteur";
const VOIES = "Implantation par rapport aux voies";
const LIMITES = "Implantation par rapport aux limites séparatives";
const ASPECT = "Aspect extérieur";
const EV = "Espaces verts et abords";
const STATIONNEMENT = "Stationnement";
const PERFORMANCE = "Performance énergétique";
const EAU = "Équipements d'intérêt collectif et services publics";

// Codes INSEE.
const ASPREMONT = "06006", BEAULIEU = "06011", BELVEDERE = "06013", BONSON = "06021", LE_BROC = "06025",
  CAP_D_AIL = "06032", CARROS = "06033", CASTAGNIERS = "06034", CLANS = "06042", COLOMARS = "06046", EZE = "06059",
  FALICON = "06060", GATTIERES = "06064", LA_GAUDE = "06065", GILETTE = "06066", ISOLA = "06073", LEVENS = "06075",
  NICE = "06088", RIMPLAS = "06102", ROQUEBILLIERE = "06103", LA_ROQUETTE = "06109", SAINT_ANDRE = "06114",
  SAINT_BLAISE = "06117", SAINT_ETIENNE = "06120", SAINT_JEAN = "06121", SAINT_JEANNET = "06122", SLV = "06123",
  SAINT_MARTIN_DU_VAR = "06126", SAINT_MARTIN_VESUBIE = "06127", SAINT_SAUVEUR = "06129", LA_TOUR = "06144",
  TOURNEFORT = "06146", TOURRETTE = "06147", LA_TRINITE = "06149", VALDEBLORE = "06153",
  VENCE = "06157", VILLEFRANCHE = "06159";

// Eau potable (art. 3.2.1).
const EAU_RACCORDEMENT = "tout bâtiment nécessitant une desserte en eau potable sera raccordé au réseau public d'eau potable (art. 3.2.1)";
const O_EAU_RACCORDEMENT = "Tout bâtiment nécessitant une desserte en eau potable sera raccordé au réseau public d'eau potable (art. 3.2.1)";
const EAU_NON_REGLEMENTEE = "desserte en eau potable non réglementée (art. 3.2.1)";
const EAU_AUTONOME = "raccordement obligatoire au réseau public d'eau potable ; à défaut, alimentation autonome (captage, puits, forage) admise pour les besoins agricoles ou l'alimentation humaine, dans le respect de la réglementation (art. 3.2.1)";
const EAU_ABRIS = "hors abris de jardin, constructions nouvelles raccordées au réseau public de distribution d'eau potable (art. 3.2.1)";
const O_EAU_ABRIS = "Hors abris de jardin, les constructions nouvelles seront raccordées au réseau public de distribution d'eau potable (art. 3.2.1)";
const eauRaccordement = (...codes) => [codes, { dispositions: { [EAU]: EAU_RACCORDEMENT }, obligations: [O_EAU_RACCORDEMENT] }];
const eauNonReglementee = (...codes) => [codes, { dispositions: { [EAU]: EAU_NON_REGLEMENTEE } }];
const eauAutonome = (...codes) => [codes, { dispositions: { [EAU]: EAU_AUTONOME } }];
const eauAbris = (...codes) => [codes, { dispositions: { [EAU]: EAU_ABRIS }, obligations: [O_EAU_ABRIS] }];

// Hauteur frontale (art. 2.1.2).
const frontale = (h, ...codes) => [codes, {
  dispositions: { [HAUTEUR]: `hauteur frontale limitée à ${h} (art. 2.1.2)` },
  obligations: [`La hauteur frontale des constructions ne dépassera pas ${h} (art. 2.1.2)`],
}];
const HAUTEUR_7_9 = "7 m à l'égout et hauteur frontale de 9 m au plus (art. 2.1.2)";
const O_HAUTEUR_7_9 = "La hauteur des constructions ne dépassera pas 7 m à l'égout et 9 m de hauteur frontale (art. 2.1.2)";

// Murs de soutènement et clôtures (art. 2.2).
const soutenements = (h, article, ...codes) => [codes, {
  dispositions: { [ASPECT]: `murs de soutènement limités à ${h} de hauteur (art. ${article})` },
  obligations: [`Les murs de soutènement ne dépasseront pas ${h} de hauteur (art. ${article})`],
}];
const TCSP = (article) => `règles de hauteur non applicables aux murs de soutènement créés ou modifiés pour l'insertion d'un transport urbain en site propre et de ses aménagements (art. ${article})`;
const SLV_CLOTURES_PLEINES = "exceptionnellement, selon la topographie (vue sur terrain voisin…), clôtures pleines admises en limite séparative, fortement intégrées au paysage, arborées et de 2 m au plus (art. 2.2.11)";
const O_SLV_CLOTURES_PLEINES = "Les clôtures pleines admises exceptionnellement en limite séparative seront arborées et ne dépasseront pas 2 m (art. 2.2.11)";
const slvCloturesPleines = () => [[SLV], { dispositions: { [ASPECT]: SLV_CLOTURES_PLEINES }, obligations: [O_SLV_CLOTURES_PLEINES] }];
const LEVENS_REMBLAIS = "murs de soutènement de remblais en recul du double de leur hauteur au moins";
const LEVENS_SOUTENEMENTS = "murs de soutènement de 3,50 m au plus sans remblais et de 1,50 m au plus avec remblais (art. 2.2.10)";
const O_LEVENS_SOUTENEMENTS = "Les murs de soutènement ne dépasseront pas 3,50 m sans remblais et 1,50 m avec remblais (art. 2.2.10)";
const O_LEVENS_REMBLAIS = "Les murs de soutènement de remblais se tiendront en recul du double de leur hauteur au moins (art. 2.1.3.1 et 2.1.3.2)";
const TRINITE_CABANONS = "cabanons en bois interdits (art. 2.2.4) ; bâtiments agricoles en bardage métallique interdits (art. 2.2.5)";
const O_TRINITE_CABANONS = "Aucun cabanon en bois ni bâtiment agricole en bardage métallique ne sera construit (art. 2.2.4 et 2.2.5)";
const BEAULIEU_PERGOLAS = "pergolas et piscines en toiture interdites";
const BEAULIEU_MOBILIER = "objets mobiliers autorisés implantés discrètement, posés ou ancrés superficiellement au sol et réversibles (art. 2.2.2)";
const O_BEAULIEU_MOBILIER = "Les objets mobiliers seront posés ou ancrés superficiellement au sol et réversibles (art. 2.2.2)";
const SAINT_MARTIN_DU_VAR_ASPECT = "constructions aussi peu visibles que possible et noyées dans la végétation ; remblais interdits (art. 2.2.2)";
const O_SAINT_MARTIN_DU_VAR_ASPECT = "Aucun remblai ne sera réalisé (art. 2.2.2)";
const SAINT_ETIENNE_SUPERSTRUCTURES = "superstructures au-delà du plan de toiture interdites, sauf souches de cheminées ; superstructures et édicules limités à 0,50 m au-dessus de l'égout (art. 2.2.9)";
const O_SAINT_ETIENNE_SUPERSTRUCTURES = "Les superstructures et édicules ne dépasseront pas 0,50 m au-dessus de l'égout du toit (art. 2.2.9)";
const CAP_D_AIL_BANDE = "dans la bande de 20 m représentée au plan de zonage depuis la limite de la voie ou de l'emprise publique, sur la moyenne et la basse corniche, linéaire de façade des constructions de 12 m au plus (règle d'ordonnancement urbain) (art. 2.2.2)";
const O_CAP_D_AIL_BANDE = "Dans la bande de 20 m du plan de zonage, sur la moyenne et la basse corniche, le linéaire de façade des constructions ne dépassera pas 12 m (art. 2.2.2)";
const ASPREMONT_TOITURES = "fenêtres de toit admises si intégrées à la toiture ; terrasses tropéziennes interdites (art. 2.2.6)";
const O_ASPREMONT_TOITURES = "Les fenêtres de toit seront intégrées à la toiture et aucune terrasse tropézienne ne sera réalisée (art. 2.2.6)";
const TRINITE_A8 = "implantation à 20 m au moins de l'alignement de l'autoroute A8, sauf pour les unités foncières situées en dessous de l'autoroute (art. 2.1.3.1)";
const O_TRINITE_A8 = "Hors unités foncières situées en dessous de l'autoroute, les constructions se tiendront à 20 m au moins de l'alignement de l'autoroute A8 (art. 2.1.3.1)";
const CAMPING = "constructions et installations destinées à l'hébergement touristique de type camping de plein air, compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)";

// Spécificités de Nice, zones A et N (art. 2.1.2, 2.1.3 et 2.2).
const NICE_HAUTEUR_DEPASSEMENTS = "superstructures de 3,50 m au plus au-dessus de l'égout pour les dispositifs solaires, de production d'énergie renouvelable ou de récupération d'eau (conditions de l'article 2.2) et pour les armoires techniques des antennes de téléphonie mobile ; dépassement admis pour les cheminées, ouvrages de rive, paratonnerres, balises aéronautiques et antennes de télévision ; ouvrages techniques et installations liés aux infrastructures ou aux services publics et locaux techniques et industriels des administrations publiques non soumis à la règle de hauteur";
const NICE_HAUTEUR_A = `hauteur mesurée du terrain naturel ou excavé jusqu'à l'égout ; bâtiments d'habitation limités à 7 m ; 9 m pour les moulins, autres constructions agricoles et leurs annexes et pour les constructions du service public de collecte des déchets ; ${NICE_HAUTEUR_DEPASSEMENTS} (art. 2.1.2)`;
const O_NICE_HAUTEUR_A = "La hauteur des bâtiments d'habitation ne dépassera pas 7 m à l'égout, mesurée depuis le terrain naturel ou excavé ; celle des moulins, autres constructions agricoles et leurs annexes et des constructions de collecte des déchets, 9 m (art. 2.1.2)";
const NICE_RECULS_VOIES_A = "dans les reculs, accès, murs de soutènement de moins de 2 m, bassins d'arrosage, bassins d'eaux pluviales enterrés, aire de conteneurs d'ordures ménagères au niveau de la voie et végétalisée, isolation thermique extérieure empiétant de 20 cm au plus ; en surplomb des voies, travaux sur les bâtiments protégés au titre de l'article L.151-19 du Code de l'urbanisme et locaux techniques et industriels des administrations publiques";
const NICE_VOIES_A = `sans marge de recul graphique, recul de 5 m au moins de la limite de l'emprise publique, de la voie existante ou future (emplacement réservé de voirie) ou de la limite d'implantation graphique (trait continu rouge du plan de zonage) ; recul ramené à 2 m en bordure des plates-formes de retournement ; volumes habitables des habitations en retrait de 10 m au moins de l'autoroute A8, en plus des limites d'implantation graphiques ; ${NICE_RECULS_VOIES_A} (art. 2.1.3.1)`;
const NICE_LIMITES_A = "serres à 3 m au moins des limites séparatives ; dans les reculs, accès, murs de soutènement de moins de 3,50 m, bassins d'arrosage, bassins d'eaux pluviales enterrés, équipements d'infrastructure, travaux sur les bâtiments protégés au titre de l'article L.151-19 du Code de l'urbanisme, aires de conteneurs (art. 2.1.3.2)";
const O_NICE_A8 = "Les volumes habitables des constructions d'habitation se tiendront à 10 m au moins de l'autoroute A8 (art. 2.1.3.1)";
const NICE_A = [[NICE], {
  dispositions: { [HAUTEUR]: NICE_HAUTEUR_A, [VOIES]: NICE_VOIES_A, [LIMITES]: NICE_LIMITES_A },
  obligations: [O_NICE_HAUTEUR_A, O_NICE_A8],
}];

const NICE_N_LIMITE_VOIE = "implantation admise jusqu'à la limite de l'emprise publique, de la voie existante ou de la limite d'implantation graphique (emplacement réservé de voirie, trait continu rouge ou marge de recul en tireté vert du plan de zonage)";
const NICE_N_CERCLES = "sur les constructions repérées au plan de zonage par une trame de cercles évidés, marge de recul réglementaire non graphique non appliquée, implantation admise en bordure de voie";
const NICE_N_RECULS = "dans les reculs, accès réduits au strict minimum et leurs dalles de couverture plantées, murs de soutènement de moins de 2 m (sans limite en cas de reconstitution du terrain existant), bassins d'eaux pluviales enterrés, aire de conteneurs d'ordures ménagères au niveau de la voie et végétalisée";
const NICE_N_RETRAIT = "volumes habitables des habitations en retrait supplémentaire de 10 m de la pénétrante du Paillon et de l'autoroute A8 et de 8 m de leurs bretelles d'accès, hors annexes";
const NICE_N_SOUS_SOL = "constructions de stationnement admises en sous-sol, sous les voies et emprises publiques et dans leur tréfonds";
const NICE_N_SURPLOMB = "en surplomb des voies, travaux sur les bâtiments protégés au titre de l'article L.151-19 du Code de l'urbanisme et locaux techniques et industriels des administrations publiques";
const NICE_N_RECULS_LIMITES = "dans les reculs, accès réduits au strict minimum, murs de soutènement, bassins d'eaux pluviales enterrés, escaliers de secours sur un bâtiment existant, locaux techniques et industriels des administrations publiques, travaux sur les bâtiments protégés au titre de l'article L.151-19 du Code de l'urbanisme, aires de conteneurs au niveau de la voie et végétalisées, isolation thermique extérieure empiétant de 20 cm au plus";
const NICE_N_ANTENNES = "antennes de téléphonie mobile et leurs armoires, édicules techniques, ensembles d'émission ou de réception radioélectrique, relais téléphoniques et paraboles non visibles des voies admis si leur impact visuel est limité, interdits sur les bâtiments protégés ou d'intérêt architectural ; aires de stationnement sur terrasse ou sur dalle couvertes de pergolas (art. 2.2.9)";
const NICE_N_CLOTURES = "clôtures de 2,50 m au plus, hors équipements publics (art. 2.2.11)";
const O_NICE_N_RETRAIT = "Les volumes habitables des habitations se tiendront à 10 m au moins de la pénétrante du Paillon et de l'autoroute A8 et à 8 m au moins de leurs bretelles d'accès (art. 2.1.3.1)";
const O_NICE_N_PERGOLAS = "Les aires de stationnement aménagées sur terrasse ou sur dalle seront couvertes de pergolas (art. 2.2.9)";
const O_NICE_N_CLOTURES = "Les clôtures ne dépasseront pas 2,50 m, hors équipements publics (art. 2.2.11)";
const O_NICE_N_LIMITES_5 = "Tout bâtiment s'implantera à 5 m au moins des limites séparatives (art. 2.1.3.2)";

// Stationnement (art. 2.5) : listes communes des zones U.
const GROUPE_60 = [LA_GAUDE, FALICON, GILETTE, LA_ROQUETTE, LE_BROC, SAINT_ANDRE, SAINT_BLAISE, TOURRETTE, ASPREMONT, BONSON, CASTAGNIERS, SAINT_JEANNET];
const ST_GROUPE_60 = "véhicules légers : logements, 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerce et activités de service, 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_GROUPE_60 = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
const ST_SAINT_ANDRE = "la règle des logements s'applique aussi aux changements de destination vers le logement (art. 2.5)";
const ST_VENCE = "logements : 1 place par logement de moins de 60 m² de surface de plancher, 2 places par logement de 60 m² ou plus, 2 places au plus par logement ; bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires (art. 2.5)";
const O_ST_VENCE = "Chaque logement de 60 m² de surface de plancher ou plus disposera de 2 places de stationnement, les autres d'une place (art. 2.5)";
const ST_GATTIERES = "bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher ; logements : 1 place par tranche entamée de 60 m², 2 places de 60 à 120 m², 3 places de 120 à 180 m², au-delà de 180 m² 1 place par logement plus 1 place par tranche entamée de 60 m², 1 place par logement au moins en tout état de cause (art. 2.5)";
const O_ST_GATTIERES = "Le nombre de places de stationnement ne sera jamais inférieur à une place par logement (art. 2.5)";
const ST_CARROS = "logements : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_CARROS = "Chaque logement disposera de 2 places de stationnement au moins (art. 2.5)";
const ST_COLOMARS = "logements : 1 place par logement plus 1 place par tranche entamée de 50 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)";
const O_ST_COLOMARS = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 50 m² de surface de plancher (art. 2.5)";
const ST_SLV = "logements : 2 places au moins par logement, plus 1 place visiteur par tranche de 5 lots ou 5 logements, hors logements locatifs sociaux ; vélos : local de 2 m² par logement à l'intérieur du périmètre vélo, de 1 m² à l'extérieur (art. 2.5)";
const O_ST_SLV = "Chaque logement disposera de 2 places de stationnement au moins, plus une place visiteur par tranche de 5 lots ou 5 logements hors logements locatifs sociaux (art. 2.5)";
const ST_LEVENS = "logements non réglementés ; bureaux, commerces et activités de service de 100 à 1000 m² de surface de plancher : 1 place pour 30 m² ; au-delà de 1000 m² : 1 place pour 40 m² de surface de plancher (art. 2.5)";
const ST_LE_BROC = "logements : 2 places par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_LE_BROC = "Chaque logement disposera de 2 places de stationnement (art. 2.5)";
const NICE_VELOS = "vélos : 1 place par habitation destinée à l'hébergement, 2 places par habitation destinée au logement (art. 2.5)";
const O_NICE_VELOS = "Toute habitation destinée au logement disposera de 2 places de stationnement vélo, et toute habitation destinée à l'hébergement d'une place (art. 2.5)";

/** Liste de stationnement des zones U citée à l'article 2.5 : Vence, groupe à 60 m², Gattières, Carros, Colomars, Saint-Laurent-du-Var (et Levens si `levens`). */
function stationnement({ saintAndre = false, levens = false } = {}) {
  return [
    [[VENCE], { dispositions: { [STATIONNEMENT]: ST_VENCE }, obligations: [O_ST_VENCE] }],
    [GROUPE_60, { dispositions: { [STATIONNEMENT]: ST_GROUPE_60 }, obligations: [O_ST_GROUPE_60] }],
    ...(saintAndre ? [[[SAINT_ANDRE], { dispositions: { [STATIONNEMENT]: ST_SAINT_ANDRE } }]] : []),
    [[GATTIERES], { dispositions: { [STATIONNEMENT]: ST_GATTIERES }, obligations: [O_ST_GATTIERES] }],
    [[CARROS], { dispositions: { [STATIONNEMENT]: ST_CARROS }, obligations: [O_ST_CARROS] }],
    ...(levens ? [[[LEVENS], { dispositions: { [STATIONNEMENT]: ST_LEVENS } }]] : []),
    [[COLOMARS], { dispositions: { [STATIONNEMENT]: ST_COLOMARS }, obligations: [O_ST_COLOMARS] }],
    [[SLV], { dispositions: { [STATIONNEMENT]: ST_SLV }, obligations: [O_ST_SLV] }],
  ];
}

// Sous-zone UPh, zone de projets (tome 3, pages PDF 111 à 121).
const UPH = communes(
  [[SAINT_ANDRE], {
    dispositions: {
      [INTERDITES]: "dans le périmètre de l'OAP La Pointe, entrepôts, industries et garages collectifs non interdits (art. 1.1.3)",
      [ADMISES]: "sur le périmètre de l'OAP La Pointe, habitations relevant de la sous-destination hébergement (art. 1.2.3)",
      [HAUTEUR]: "hauteur conforme à l'orientation d'aménagement et de programmation du secteur de La Pointe, sauf hauteur précisée au plan de zonage (art. 2.1.2)",
      [VOIES]: "implantation conforme à l'orientation d'aménagement et de programmation du secteur de La Pointe (art. 2.1.3.1)",
      [LIMITES]: "implantation conforme à l'orientation d'aménagement et de programmation du secteur de La Pointe (art. 2.1.3.2)",
      [ASPECT]: "dans le périmètre de l'OAP La Pointe, constructions en cohérence avec l'orientation et la situation paysagère par leur forme, leurs proportions, leur rapport plein/vide, l'intégration des occultations et du solaire, leurs couleurs et leurs matériaux, avec une qualité architecturale contemporaine et homogène d'entrée de ville et des objectifs de durabilité (isolation, confort, éclairage naturel) (art. 2.2.6) ; dans l'OAP La Pointe, murs de soutènement traités avec le même soin que les bâtiments, en harmonie avec leur environnement, de 4 m au plus (art. 2.2.10)",
      [EV]: "plantations conformes à l'orientation d'aménagement et de programmation du secteur de La Pointe (art. 2.4)",
      [EAU]: "dans l'OAP La Pointe, bâtiments réhabilités soumis aux dispositions générales du règlement pour la collecte, le stockage et le rejet des eaux pluviales (art. 3.2.2)",
    },
    obligations: [
      "Dans le secteur de La Pointe, la hauteur, l'implantation et les plantations seront conformes à l'orientation d'aménagement et de programmation (art. 2.1.2, 2.1.3 et 2.4)",
      "Dans l'OAP La Pointe, les murs de soutènement ne dépasseront pas 4 m de hauteur (art. 2.2.10)",
    ],
  }],
  [[NICE, SLV], { dispositions: { [ASPECT]: TCSP("2.2.6 et 2.2.10") } }],
  ...stationnement({ saintAndre: true }),
);

// Sous-zone UPm1, zone de projets (tome 3, pages PDF 151 à 166).
const UPM1 = communes(
  [[NICE], {
    dispositions: {
      [INTERDITES]: "affouillements de plus de 3 m en bordure des voies repérées par une bande de couleur aux documents graphiques, sur 20 m à partir de la largeur actuelle ou future de la voie (art. 1.1.3)",
      [MIXITE]: "opération de plus de 4 logements : 40 % au plus du nombre de logements en T1 et T2, dont 10 % au plus de T1, hors programmes d'hébergement (art. 1.3.2)",
      [EMPRISE]: "dans le secteur Gambetta-Buffa, mezzanines du rez-de-chaussée limitées à 20 % de l'emprise au sol des bâtiments définis au plan de masse (art. 2.1.1)",
      [HAUTEUR]: "constructions repérées au plan de zonage par une trame de points noirs en bordure de la Promenade des Anglais à Carras : hauteur d'un seul rez-de-chaussée sur voie au plus, sans dépasser le plancher bas du premier étage des bâtiments existants ; dans le secteur Ariane, locaux d'activités (commerces, services) en rez-de-chaussée de 3 m au moins de plancher à plancher (art. 2.1.2)",
      [VOIES]: "dans les reculs, équipements publics d'infrastructure, marquises de 3,50 m de saillie au plus, modénatures, balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus (sans limite dans les secteurs soumis à des règles graphiques), auvents légers et ouverts, accès et infrastructures techniques de voirie réduits au strict minimum sans remettre en cause la dominante de jardin, murs de soutènement de moins de 2 m (sans limite en cas de reconstitution du terrain existant), isolation thermique extérieure de 30 cm au plus, dispositifs ou locaux de collecte des déchets ménagers et leur levage, sans tenir compte des limites d'emprise graphique des plans-masses ; en surplomb des voies, modénatures, balcons et oriels à 5 m du sol au moins, sans limitation de largeur ; dans le secteur de l'Ariane, retrait de façade admis sur 2 m de profondeur par rapport à l'emprise maximale des bâtiments, sans limite au rez-de-chaussée et au dernier étage ; dans les marges de recul en tireté vert, dominante d'espace vert en pleine terre de l'article 2.4 respectée (art. 2.1.3.1)",
      [LIMITES]: "dans les reculs, dispositifs solaires, d'énergie renouvelable ou de récupération d'eau, escaliers de secours et ascenseurs ajoutés à un bâtiment existant, modénatures, balcons et oriels à 5 m du sol au moins sans limitation de largeur, parkings et constructions en sous-sol, grilles de transparence aérauliques, issues de secours, infrastructures publiques, accès, isolation thermique extérieure de 30 cm au plus, dispositifs ou locaux de collecte des déchets ménagers et leur levage, sans tenir compte des limites d'emprise graphique des plans-masses (art. 2.1.3.2)",
      [ASPECT]: `dans le secteur de l'Ariane, liaisons entre bâtiments non fermées (claustras, vérandas…), transparentes entre la voie nouvelle et la place (art. 2.2.2) ; dans le secteur de l'Ariane, enduits interdits sur la hauteur des rez-de-chaussée des façades sur le domaine public, revêtues de matériaux résistant aux pollutions urbaines ; dans le secteur Gambetta-Buffa, balcons, loggias, marquises, oriels et modénatures admis sans limitation de largeur (art. 2.2.4, façades) ; places de stationnement sur terrasse et sur dalle couvertes de pergolas ; dans le secteur Ariane Saint-Pierre, toitures-terrasses seules admises ; dans le secteur Gambetta-Buffa, éléments non habitables ponctuels admis en terminaison haute des bâtiments (art. 2.2.4, toitures) ; relais téléphoniques, antennes de téléphonie mobile et leurs armoires admis au-dessus de l'égout, bien intégrés et d'impact visuel limité (art. 2.2.8) ; ${TCSP("2.2.9")}`,
      [EV]: "espaces verts de pleine terre plantés d'un arbre de force 20/25 par tranche de 70 m², toute tranche entamée de 50 m² au moins comptant, sauf impossibilité dûment démontrée (art. 2.4)",
      [STATIONNEMENT]: NICE_VELOS,
    },
    obligations: [
      "Une opération de plus de 4 logements comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)",
      "Les places de stationnement aménagées sur terrasse et sur dalle seront couvertes de pergolas (art. 2.2.4)",
      "Les espaces verts de pleine terre seront plantés d'un arbre de force 20/25 par tranche de 70 m² (art. 2.4)",
      O_NICE_VELOS,
    ],
  }],
  [[BEAULIEU], {
    dispositions: {
      [INTERDITES]: "constructions d'habitation non directement et accessoirement liées à l'activité hôtelière de la zone (art. 1.1.3)",
      [VOIES]: "implantation des garages non réglementée le long des voies publiques et des routes métropolitaines (art. 2.1.3.1)",
      [LIMITES]: "garages admis sur les limites séparatives (art. 2.1.3.2)",
      [ASPECT]: `${BEAULIEU_PERGOLAS} (art. 2.2.4)`,
      [STATIONNEMENT]: "extensions dans le volume existant des constructions : 1 place à partir de 80 m² de surface de plancher créée (art. 2.5)",
    },
    obligations: ["Les constructions d'habitation seront directement et accessoirement liées à l'activité hôtelière de la zone (art. 1.1.3)"],
  }],
  [[SLV], {
    dispositions: {
      [MIXITE]: "le long du linéaire figuré au plan de zonage, locaux en rez-de-chaussée sur rue sur 20 m de profondeur depuis l'alignement ou la marge de recul : changement de destination de l'artisanat et commerce de détail ou de la restauration interdit, celui des activités de service avec accueil d'une clientèle admis seulement vers l'artisanat et commerce de détail ou la restauration, locaux créés dans ces deux sous-destinations ; règle non applicable aux locaux des administrations publiques, d'accès, de desserte et de stockage des déchets ménagers (art. 1.3.7)",
      [EMPRISE]: "dans le secteur Atoll Beach, en façade sud, terrasses couvertes ou non des locaux commerciaux en rez-de-chaussée liés au tourisme, à l'art ou aux loisirs admises au-delà des implantations des documents graphiques, sur un seul niveau, en harmonie avec le bâti existant et selon un cahier des charges des matériaux ; dans le secteur du Môle Ouest, terrasse de 5 m de largeur au plus en continuité des bâtiments des polygones d'implantation gabaritaires, ni close ni couverte ; dans le secteur du Triangle des Paluds Sud (entre la RM 6098, l'avenue Frédéric Mistral et le chemin des Paluds), 55 % au plus (art. 2.1.1)",
      [HAUTEUR]: "dans le secteur des Paluds, 36 m admis sur 20 % de l'emprise au sol ; hauteur NGF maximale précisée au plan de zonage (art. 2.1.2)",
      [VOIES]: "pour le môle Ouest du port, installations et ouvrages techniques des services publics (activités portuaires et nautiques, salubrité), locaux poubelles, escaliers extérieurs et éléments d'accessibilité (ascenseurs, rampes) admis à l'alignement ou en retrait (art. 2.1.3.1)",
      [LIMITES]: "pour le môle Ouest du port, installations et ouvrages techniques des services publics (activités portuaires et nautiques, salubrité), locaux poubelles, escaliers extérieurs et éléments d'accessibilité (ascenseurs, rampes) admis en limite séparative ou en retrait (art. 2.1.3.2)",
      [ASPECT]: `fermeture des balcons, création de loggias ou de vérandas interdites hors projet architectural d'ensemble (art. 2.2.4, façades) ; toitures-terrasses accessibles admises pour les hôtels et autres hébergements touristiques, ni closes ni couvertes, pouvant recevoir des piscines (art. 2.2.4, toitures) ; ${TCSP("2.2.9")} ; murs-bahuts de 0,60 m au plus, clôtures pleines admises si elles répondent au caractère des constructions du terrain ou à une utilité tenant à la nature de l'occupation (art. 2.2.10)`,
      [PERFORMANCE]: "bâtiments collectifs de plus de 9 m de hauteur : efficience énergétique de niveau BBC amélioré, soit RT 2012 moins 20 % (art. 2.3)",
      [EV]: "dans le secteur du Triangle des Paluds Sud, 25 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    },
    obligations: [
      "Dans le secteur du Triangle des Paluds Sud, l'emprise au sol ne dépassera pas 55 % et 25 % au moins du terrain sera en espaces verts de pleine terre (art. 2.1.1 et 2.4)",
      "La hauteur NGF maximale précisée au plan de zonage ne sera pas dépassée (art. 2.1.2)",
      "Les bâtiments collectifs de plus de 9 m de hauteur atteindront le niveau BBC amélioré, soit RT 2012 moins 20 % (art. 2.3)",
    ],
  }],
  [[LA_TRINITE], {
    dispositions: {
      [HAUTEUR]: "hauteur frontale de 9 m au plus, de 10 m pour les équipements d'intérêt collectif et services publics et de 18 m pour les constructions, installations et équipements nécessaires à l'insertion d'un transport urbain en site propre (art. 2.1.2)",
      [VOIES]: "bâtiments dans les polygones d'implantation des documents graphiques, à défaut à 5 m de l'alignement ; le long des boulevards Général de Gaulle et Suarez et dans l'îlot Blanqui, recul de 2 m de l'alignement pour dégager un espace semi-public, avancées de terrasses admises à partir du R+1 en limite séparative ou à 1 m au moins ; parkings souterrains et rampes d'accès admis en limite des voies et emprises publiques (art. 2.1.3.1)",
      [LIMITES]: "bâtiments dans les polygones d'implantation des documents graphiques, à défaut à 5 m des limites séparatives ; le long des boulevards Général de Gaulle et Suarez, parkings souterrains et rampes d'accès admis en limite ; le long des voies à dispositions architecturales particulières, ordre continu d'une limite latérale à l'autre exigé, porches et passages traversiers admis ; le long des limites de fond repérées par la règle de recul des derniers niveaux, niveaux au-delà de 12 m en recul du 4e niveau, avec un angle d'éclairement des terrasses de 45° au moins (art. 2.1.3.2)",
      [ASPECT]: "constructions en bois admises pour les seuls bâtiments basse consommation, façades enduites ; balcons filants interdits (art. 2.2.4, façades) ; toitures-terrasses végétalisées admises si elles résultent d'une nécessité technique de gestion des eaux pluviales (art. 2.2.4, toitures) ; baies obturées par des volets à persiennes, volets pleins et volets à écharpe interdits, volets roulants admis pour les équipements publics (art. 2.2.5) ; le long des boulevards Général de Gaulle et Suarez, devantures sobres, dans les baies existantes, en recul de 15 cm au moins de l'aplomb de la façade, sans vitre fixe ni panneau sur les pieds-droits, trumeaux, tableaux ou têtes de mur hors lettres d'enseigne (art. 2.2.6)",
      [EV]: "hors secteur de la DUP La Gare, 30 % au moins du terrain en espaces verts ; dans le secteur de la DUP La Gare, surfaces libres traitées en espaces verts et 10 % au moins d'espaces verts sur l'unité foncière (art. 2.4)",
      [STATIONNEMENT]: "hors site de la DUP de la Gare, véhicules légers : logements, 1 place par tranche de 80 m² de surface de plancher et 1 place par logement au moins, plus 1 place visiteur par tranche de 10 lots ou 10 logements ; bureaux et commerce de détail, 1 place par tranche de 80 m² au-delà de 100 m² ; artisanat et activités ne relevant pas des autres destinations, 1 place par tranche de 150 m² ; hôtels et autres hébergements touristiques, 1 place pour 2 chambres ; deux-roues motorisés : logements, 1 place par tranche de 150 m² ; bureaux et commerce de détail, 1 place par tranche de 50 m² au-delà de 100 m² ; artisanat et activités ne relevant pas des autres destinations, 1 place par tranche de 100 m² ; hôtels, 1 place pour 4 chambres ; secteur de la DUP La Gare : logements, 1 place par logement social et 1 place pour 60 m² de surface de plancher de logements, local vélo couvert sécurisé de 1,5 m² par logement de moins de 50 m² et de 2,5 m² au-delà, 1 place de deux-roues motorisés pour 6 logements ; commerces de moins de 1000 m² de surface de plancher sans norme (art. 2.5)",
    },
    obligations: [
      "Les bâtiments s'implanteront dans les polygones d'implantation des documents graphiques, à défaut à 5 m de l'alignement et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)",
      "Le long des boulevards Général de Gaulle et Suarez et dans l'îlot Blanqui, les constructions se tiendront à 2 m de l'alignement (art. 2.1.3.1)",
      "Les baies seront obturées par des volets à persiennes, les volets roulants n'étant admis que pour les équipements publics (art. 2.2.5)",
      "Hors secteur de la DUP La Gare, 30 % au moins du terrain sera aménagé en espaces verts (art. 2.4)",
    ],
  }],
  [[VILLEFRANCHE], {
    dispositions: {
      [HAUTEUR]: "hauteur frontale de 9 m au plus ; cotes NGF du plan de zonage applicables aux seules toitures (non aux débords tels que les balcons des sous-secteurs limitrophes), la hauteur à l'égout ou au niveau de l'étanchéité des toitures-terrasses ne les dépassant pas ; en amont de l'avenue du Général de Gaulle, conduits de fumée admis au-dessus de la cote et constructions en tréfonds non soumises à la règle de hauteur ; dans les autres secteurs, édicules techniques et accès sécuritaires de 1,5 m au plus au-dessus des cotes NGF (prescriptions de l'article 2.2) et, sur les toitures-terrasses inférieures de cote NGF 26 ou 28 m, aménagements des jardins ou plages de piscine de 2,5 m au plus (art. 2.1.2)",
      [ASPECT]: "édicules techniques et accès sécuritaires intégrés à la conception des couvertures, sans obstacle à la vue de la rade depuis l'esplanade (belvédère du Stade) au-dessus de l'avenue Général de Gaulle ; toitures-terrasses accessibles pouvant recevoir des jardins aménagés, des piscines et leurs plages ; toitures en tuile pour l'habitation et en terrasse pour le stationnement (art. 2.2.4, toitures)",
      [EV]: "part d'espaces verts non réglementée (art. 2.4)",
      [STATIONNEMENT]: "1 place pour 80 m² de surface de plancher, 1 place par logement au moins ; en cas de démolition et reconstruction, même partielles, normes du présent article ou, à défaut, de l'article 15.1 des dispositions générales (art. 2.5)",
    },
    obligations: [
      "La hauteur frontale des constructions ne dépassera pas 9 m, et la hauteur à l'égout ou à l'étanchéité la cote NGF du plan de zonage (art. 2.1.2)",
      "Les toitures seront en tuile pour l'habitation et en terrasse pour le stationnement (art. 2.2.4)",
      "Le stationnement comptera 1 place pour 80 m² de surface de plancher et 1 place par logement au moins (art. 2.5)",
    ],
  }],
  [[CAP_D_AIL], {
    dispositions: { [ASPECT]: "façades avec avancées et retraits créant des jeux d'ombre et de lumière, contre l'uniformité d'un aspect général en ligne (art. 2.2.4, façades)" },
    obligations: ["Les façades présenteront des avancées et des retraits rompant la monotonie d'ensemble (art. 2.2.4)"],
  }],
  ...stationnement(),
);

// Secteur UZa6, zones d'activités économiques, zone d'activités mixte (tome 3, pages PDF 398 à 407).
const UZA6 = communes(
  [[SAINT_ETIENNE], {
    dispositions: {
      [INTERDITES]: "activités de commerce alimentaire ; changement de destination des hôtels, autres hébergements touristiques, artisanat et commerce de détail (art. 1.1.3)",
      [EMPRISE]: "50 % au plus (art. 2.1.1)",
    },
    obligations: ["L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)"],
  }],
  [[LEVENS], {
    dispositions: {
      [ADMISES]: "dépôts de véhicules, de ferraille et d'épaves liés à une activité autorisée (art. 1.2.4)",
      [EMPRISE]: "non réglementée (art. 2.1.1)",
      [ASPECT]: "article 2.2 non applicable à Levens (art. 2.2 et 2.2.1)",
      [EV]: "20 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    },
    obligations: ["20 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"],
  }],
  [[NICE], {
    dispositions: { [PERFORMANCE]: "exigences de performances énergétiques E1 C2 des dispositions générales, à la date de dépôt du permis de construire ; dans les secteurs de Nice inclus dans l'opération d'intérêt national, E4 C2 (art. 2.3)" },
    obligations: ["Les projets respecteront les exigences E1 C2, et E4 C2 dans les secteurs inclus dans l'opération d'intérêt national (art. 2.3)"],
  }],
  ...stationnement({ levens: true }),
);

// Sous-zone UZc, zones d'activités économiques, zone d'activités tertiaires (tome 3, pages PDF 504 à 513).
const UZC = communes(...stationnement());

// Secteur UZd1, zones d'activités économiques, zone d'activités tertiaires (tome 3, pages PDF 514 à 524).
const UZD1 = communes(
  [[NICE], {
    dispositions: {
      [HAUTEUR]: "dépassement de 2 m au plus des hauteurs autorisées pour des motifs d'architecture et d'harmonie avec les bâtiments existants en bordure de voie ; dispositifs solaires, d'énergie renouvelable ou de récupération d'eau admis en superstructure jusqu'à 3,50 m au-dessus de l'égout, dans les conditions de l'article 2.2 ; œuvres architecturales non habitables, équipements publics, superstructures techniques (édicules d'ascenseur, caissons, gaines), antennes et coupoles, antennes de téléphonie mobile et leurs armoires techniques, ouvrages techniques des services publics non soumis aux règles de hauteur ; travaux conservatoires, de sécurité, de protection et de mise en valeur admis sur la partie existante qui dépasse la hauteur, de même que cheminées, acrotères, garde-corps et adaptations architecturales mineures (art. 2.1.2)",
      [VOIES]: "dans les reculs : infrastructures techniques de voirie, locaux techniques et industriels des administrations publiques, accès et dalles de couverture réduits au strict minimum sans remettre en cause la dominante paysagère, modénatures, balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,5 m, aires de conteneurs d'ordures ménagères, isolation thermique extérieure de 30 cm au plus, dispositifs enterrés de collecte des déchets et leur levage ; retrait supplémentaire des volumes d'habitat, hors annexes, de 10 m le long de la pénétrante du Paillon et de l'autoroute A8, de 8 m le long de leurs bretelles d'accès et de 5 m le long de la voie Pierre Mathis et de ses accès ; les équipements publics peuvent surplomber ou enjamber les voies, emprises publiques et reculs, occuper leur tréfonds ou être réalisés sous les viaducs, leurs points d'appui pouvant être réalisés dans les voies sous réserve de sécurité et de circulation ; en surplomb des voies et emprises publiques : balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,5 m, marquises de 3,50 m, travaux de mise en valeur des bâtiments protégés (art. L.151-19), locaux techniques et industriels des administrations publiques (art. 2.1.3.1)",
      [LIMITES]: "bâtiments et installations de 6 m de hauteur au plus admis jusqu'aux limites ; parties de plus de 6 m à l'égout en limite si la façade latérale ne dépasse pas 22 m de longueur, sinon à 6 m au moins ; dans les reculs induits : dispositifs solaires, d'énergie renouvelable ou de récupération d'eau, débords de toiture et modénatures à 5 m du sol au moins, balcons, oriels et saillies de 1,60 m au plus, parkings en sous-sol, accès réduits au strict minimum, murs de soutènement, locaux techniques et industriels des administrations publiques, aires de conteneurs d'ordures ménagères au niveau de la voie et végétalisées, isolation thermique extérieure de 30 cm au plus (art. 2.1.3.2)",
      [STATIONNEMENT]: NICE_VELOS,
    },
    obligations: [
      "Les volumes destinés à l'habitat se tiendront en retrait supplémentaire de 10 m de la pénétrante du Paillon et de l'autoroute A8, de 8 m de leurs bretelles d'accès et de 5 m de la voie Pierre Mathis, hors annexes (art. 2.1.3.1)",
      "Les parties de bâtiment de plus de 6 m à l'égout s'implanteront en limite séparative si la façade latérale ne dépasse pas 22 m, sinon à 6 m au moins des limites (art. 2.1.3.2)",
      O_NICE_VELOS,
    ],
  }],
  ...stationnement(),
);

// Sous-zone 2AU, zones à urbaniser strictes (tome 3, pages PDF 608 à 612).
const LTI_ALIGNEMENT = "locaux techniques et industriels des administrations publiques admis à l'alignement des voies et emprises publiques (art. 2.1.3.1)";
const LTI_LIMITE = "locaux techniques et industriels des administrations publiques admis en limite séparative (art. 2.1.3.2)";
const ENTRETIEN = "tous travaux de nature seulement à entretenir les constructions existantes et à conforter les terrains";
const PARCS = "constructions ou installations liées ou nécessaires à la création ou à la mise en valeur d'espaces, d'aménagements paysagers, de parcs et jardins, de 100 m² de surface de plancher au plus";
const O_PARCS = "Les constructions liées aux espaces, aménagements paysagers, parcs et jardins ne dépasseront pas 100 m² de surface de plancher (art. 1.2.4)";
const Z2AU = communes(
  [[EZE], {
    dispositions: {
      [ADMISES]: "extensions mesurées des constructions : 30 % au plus de la surface de plancher existante à la date d'approbation du PLUm pour l'habitation, surface de plancher totale de 200 m² au plus ; 25 % au plus pour les autres destinations (art. 1.2.4)",
      [VOIES]: LTI_ALIGNEMENT,
      [LIMITES]: LTI_LIMITE,
    },
    obligations: ["Les extensions ne dépasseront pas 30 % de la surface de plancher existante pour l'habitation, dans la limite de 200 m² au total, et 25 % pour les autres destinations (art. 1.2.4)"],
  }],
  [[LA_GAUDE], {
    dispositions: { [ADMISES]: `${ENTRETIEN} ; ${PARCS} (art. 1.2.4)` },
    obligations: [O_PARCS],
  }],
  [[SAINT_MARTIN_VESUBIE], {
    dispositions: { [ADMISES]: "changement de destination des constructions existantes ; constructions légères dans le secteur du Boréon (art. 1.2.4)" },
  }],
  [[NICE], {
    dispositions: {
      [ADMISES]: `${ENTRETIEN} ; installations classées pour la protection de l'environnement, sans limitation de surface, nécessaires aux équipements d'intérêt collectif et services publics de tri et de collecte des déchets ; ${PARCS} ; dans le périmètre SR7 du plan de zonage, locaux et bureaux accueillant du public des administrations publiques de 300 m² de surface de plancher au plus par unité foncière, et serres (art. 1.2.4)`,
      [LIMITES]: "6 m au moins des limites séparatives (art. 2.1.3.2)",
    },
    obligations: [
      O_PARCS,
      "Dans le périmètre SR7, les locaux et bureaux accueillant du public ne dépasseront pas 300 m² de surface de plancher par unité foncière (art. 1.2.4)",
      "Les constructions s'implanteront à 6 m au moins des limites séparatives (art. 2.1.3.2)",
    ],
  }],
  [[SLV], { dispositions: { [VOIES]: LTI_ALIGNEMENT, [LIMITES]: LTI_LIMITE } }],
  [[LE_BROC], { dispositions: { [STATIONNEMENT]: ST_LE_BROC }, obligations: [O_ST_LE_BROC] }],
);

// Sous-zone Aa, activités agricoles (tome 4, pages PDF 12 à 20).
const CARROS_COURS_D_EAU = [[CARROS], {
  dispositions: { [VOIES]: "dans les zones cours d'eau de la trame verte et bleue, recul de 10 m de l'axe et de 5 m des berges des cours d'eau à ciel ouvert (art. 2.1.3.1)" },
  obligations: ["Dans les zones cours d'eau de la trame verte et bleue, toute construction se tiendra à 10 m de l'axe et à 5 m des berges des cours d'eau à ciel ouvert (art. 2.1.3.1)"],
}];
const AA = communes(
  [[CARROS], {
    dispositions: { [EMPRISE]: "200 m² au plus (art. 2.1.1)", [HAUTEUR]: "serres de 5,5 m au plus (art. 2.1.2)" },
    obligations: ["L'emprise au sol des constructions ne dépassera pas 200 m² (art. 2.1.1)", "La hauteur des serres ne dépassera pas 5,5 m (art. 2.1.2)"],
  }],
  CARROS_COURS_D_EAU,
  NICE_A,
  frontale("8 m", VENCE),
  soutenements("2,50 m", "2.2.10", VENCE),
  [[LE_BROC], {
    dispositions: { [ASPECT]: "murs de soutènement limités à 1,20 m de hauteur ; enrochements cyclopéens interdits (art. 2.2.10)" },
    obligations: ["Les murs de soutènement ne dépasseront pas 1,20 m de hauteur et aucun enrochement cyclopéen ne sera réalisé (art. 2.2.10)"],
  }],
  slvCloturesPleines(),
  eauAbris(SAINT_MARTIN_DU_VAR),
);

// Sous-zone Ac, activités agricoles (tome 4, pages PDF 29 à 40).
const LOTS_R151_21 = "par exception à l'article R. 151-21 du Code de l'urbanisme, règle appliquée aux lots issus de division";
const AC = communes(
  [[CARROS, COLOMARS], {
    dispositions: { [ADMISES]: "logements nécessaires à l'activité agricole, de 200 m² de surface de plancher au plus (art. 1.2.4)" },
    obligations: ["Les logements seront nécessaires à l'activité agricole et ne dépasseront pas 200 m² de surface de plancher (art. 1.2.4)"],
  }],
  [[GILETTE, VILLEFRANCHE], {
    dispositions: { [ADMISES]: "seules admises : constructions et installations nécessaires à l'exploitation agricole et forestière ; équipements d'intérêt collectif et services publics relevant des locaux techniques et industriels des administrations publiques, compatibles avec les activités agricoles du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)" },
  }],
  [[LA_GAUDE], {
    dispositions: {
      [ADMISES]: "seules admises en outre : constructions et installations nécessaires à l'exploitation agricole et forestière ; extension unique, depuis l'approbation du PLUm, des locaux et bureaux du CREAM dans la limite de 200 m² de surface de plancher, compatible avec les activités agricoles du terrain et sans atteinte aux espaces naturels et aux paysages ; extension mesurée des habitations légalement édifiées à la date d'approbation du PLUm, de 50 m² de surface de plancher supplémentaire au plus (art. 1.2.4)",
      [HAUTEUR]: "hauteur frontale des annexes de 4 m au plus (art. 2.1.2)",
    },
    obligations: [
      "L'extension mesurée d'une habitation existante ne dépassera pas 50 m² de surface de plancher supplémentaire (art. 1.2.4)",
      "La hauteur frontale des annexes ne dépassera pas 4 m (art. 2.1.2)",
    ],
  }],
  [[LA_ROQUETTE], {
    dispositions: {
      [ADMISES]: "extensions mesurées et annexes des établissements d'enseignement, sans atteinte aux espaces naturels et aux paysages (art. 1.2.4)",
      [EMPRISE]: "8 % au plus (art. 2.1.1)",
      [EAU]: EAU_NON_REGLEMENTEE,
    },
    obligations: ["L'emprise au sol des constructions ne dépassera pas 8 % (art. 2.1.1)"],
  }],
  [[LEVENS], {
    dispositions: {
      [ADMISES]: "constructions d'exploitation agricole ou forestière dans la limite de 1000 m² d'emprise au sol totale des bâtiments (art. 1.2.4)",
      [HAUTEUR]: "serres de 5,5 m au plus ; bâtiments agricoles de 13 m à l'égout au plus (art. 2.1.2)",
      [VOIES]: `10 m au moins de la limite d'emprise publique des voies ; ${LEVENS_REMBLAIS} (art. 2.1.3.1)`,
      [LIMITES]: `10 m au moins des limites séparatives, serres à 5 m au moins ; ${LEVENS_REMBLAIS} (art. 2.1.3.2)`,
      [ASPECT]: `murs d'encuvement des plans d'eau et bassins de 2 m au plus ; ${LEVENS_SOUTENEMENTS}`,
    },
    obligations: [
      "L'emprise au sol totale des bâtiments agricoles ou forestiers ne dépassera pas 1000 m² (art. 1.2.4)",
      "La hauteur des serres ne dépassera pas 5,5 m, et celle des bâtiments agricoles 13 m à l'égout (art. 2.1.2)",
      "Les constructions s'implanteront à 10 m au moins de la limite d'emprise publique des voies et des limites séparatives, les serres à 5 m au moins des limites (art. 2.1.3.1 et 2.1.3.2)",
      O_LEVENS_REMBLAIS,
      O_LEVENS_SOUTENEMENTS,
    ],
  }],
  [[LEVENS, VALDEBLORE], {
    dispositions: { [ADMISES]: "constructions et installations destinées au camping, liées et complémentaires à l'activité agricole et forestière, sans atteinte aux espaces naturels et aux paysages (art. 1.2.4)" },
  }],
  [[SAINT_MARTIN_VESUBIE], {
    dispositions: {
      [ADMISES]: "changement de destination en habitation des bâtiments existants à la date d'approbation du PLUm repérés au plan de zonage, compatible avec le caractère ou l'intérêt des lieux avoisinants, dans le respect de leur volume et de leur aspect extérieur d'origine (art. 1.2.4)",
      [ASPECT]: "mur-bahut de 0,80 m au plus depuis le sol existant (art. 2.2.11)",
    },
    obligations: ["Le mur-bahut ne dépassera pas 0,80 m de hauteur depuis le sol existant (art. 2.2.11)"],
  }],
  [[VENCE], {
    dispositions: {
      [ADMISES]: "constructions repérées par un triangle vert au plan de zonage : changement de destination en habitation, extensions mesurées des habitations de 30 % de la surface de plancher existante à la date d'approbation du PLUm et de 30 m² supplémentaires au plus (art. 1.2.4)",
      [EMPRISE]: "constructions repérées par un triangle vert : 10 % de l'unité foncière au plus (art. 2.1.1)",
      [HAUTEUR]: "hauteur frontale de 8 m au plus ; constructions repérées par un triangle vert : surélévation admise dans l'emprise de la construction actuelle, 7 m à l'égout et 8 m de hauteur frontale au plus (art. 2.1.2)",
    },
    obligations: [
      "Les extensions des habitations repérées par un triangle vert ne dépasseront pas 30 % de la surface de plancher existante ni 30 m² supplémentaires (art. 1.2.4)",
      "L'emprise au sol des constructions repérées par un triangle vert ne dépassera pas 10 % de l'unité foncière (art. 2.1.1)",
      "La hauteur frontale des constructions ne dépassera pas 8 m (art. 2.1.2)",
    ],
  }],
  [[SAINT_ANDRE], {
    dispositions: {
      [EMPRISE]: `5 % au plus ; ${LOTS_R151_21} (art. 2.1.1)`,
      [VOIES]: `${LOTS_R151_21} (art. 2.1.3.1)`,
      [LIMITES]: `${LOTS_R151_21} (art. 2.1.3.2) ; sur une même unité foncière, constructions distantes de 10 m au moins les unes des autres, ${LOTS_R151_21} (art. 2.1.3.3)`,
      [EV]: `${LOTS_R151_21} (art. 2.4)`,
    },
    obligations: [
      "L'emprise au sol des constructions ne dépassera pas 5 % (art. 2.1.1)",
      "Sur une même unité foncière, les constructions se tiendront à 10 m au moins les unes des autres (art. 2.1.3.3)",
    ],
  }],
  soutenements("2,50 m", "2.2.10", SAINT_ANDRE, VENCE),
  [[SAINT_JEANNET], {
    dispositions: {
      [EMPRISE]: "200 m² au plus (art. 2.1.1)",
      [LIMITES]: "constructions agricoles et annexes à un bâtiment principal, hors serres agricoles, admises au droit des limites séparatives si leur hauteur à l'égout ne dépasse pas 3 m, dans la limite d'un développé de façade de 10 m (art. 2.1.3.2)",
    },
    obligations: [
      "L'emprise au sol des constructions ne dépassera pas 200 m² (art. 2.1.1)",
      "Les constructions agricoles et annexes implantées en limite séparative, hors serres agricoles, ne dépasseront pas 3 m à l'égout ni 10 m de développé de façade (art. 2.1.3.2)",
    ],
  }],
  frontale("9 m", SAINT_JEANNET),
  [[SLV], {
    dispositions: {
      [EMPRISE]: "dans le périmètre SR8 du plan de zonage, 12 % au plus (art. 2.1.1)",
      [HAUTEUR]: "dans le périmètre SR8, 8,4 m à l'égout (art. 2.1.2)",
      [STATIONNEMENT]: "dans le périmètre SR8, surface de stationnement des véhicules légers individuels motorisés à quatre roues limitée à 25 % de l'emprise au sol des bâtiments agricoles, serres non comptées et n'ouvrant pas de surface supplémentaire, places PMR non décomptées (art. 2.5)",
    },
    obligations: [
      "Dans le périmètre SR8, l'emprise au sol ne dépassera pas 12 % et la hauteur 8,4 m à l'égout (art. 2.1.1 et 2.1.2)",
      "Dans le périmètre SR8, le stationnement des véhicules légers ne dépassera pas 25 % de l'emprise au sol des bâtiments agricoles (art. 2.5)",
    ],
  }],
  slvCloturesPleines(),
  [[BONSON], {
    dispositions: { [HAUTEUR]: "4 m à l'égout au plus (art. 2.1.2)", [ASPECT]: "toitures-terrasses interdites (art. 2.2.6)" },
    obligations: ["La hauteur des constructions ne dépassera pas 4 m à l'égout (art. 2.1.2)", "Aucune toiture-terrasse ne sera réalisée (art. 2.2.6)"],
  }],
  [[CASTAGNIERS], {
    dispositions: {
      [HAUTEUR]: "hauteur frontale limitée à 9 m pour l'habitation et à 12 m pour les constructions à destination d'entrepôts (art. 2.1.2)",
      [ASPECT]: "couvertures d'aspect brillant (tôle d'acier, fer galvanisé) interdites (art. 2.2.6)",
    },
    obligations: ["La hauteur frontale ne dépassera pas 9 m pour l'habitation et 12 m pour les entrepôts (art. 2.1.2)"],
  }],
  [[COLOMARS], {
    dispositions: { [HAUTEUR]: "hauteur frontale limitée à 10 m, sauf bâtiments agricoles dont la spécificité technique exige une hauteur supplémentaire (art. 2.1.2)" },
    obligations: ["La hauteur frontale des constructions ne dépassera pas 10 m, sauf bâtiments agricoles à spécificité technique (art. 2.1.2)"],
  }],
  NICE_A,
  frontale("7 m", VILLEFRANCHE),
  CARROS_COURS_D_EAU,
  [[CLANS], {
    dispositions: {
      [VOIES]: "3 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
      [LIMITES]: "3 m au moins des limites séparatives (art. 2.1.3.2)",
    },
    obligations: ["Les constructions s'implanteront à 3 m au moins de la limite d'emprise publique des voies et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)"],
  }],
  [[ASPREMONT], {
    dispositions: { [ASPECT]: "fenêtres de toit admises si intégrées à la toiture (art. 2.2.6)" },
    obligations: ["Les fenêtres de toit seront intégrées à la toiture (art. 2.2.6)"],
  }],
  soutenements("1,50 m", "2.2.10", LA_TRINITE),
  eauNonReglementee(EZE, FALICON),
  eauRaccordement(LA_TRINITE, NICE, SAINT_ANDRE),
  eauAbris(SAINT_MARTIN_DU_VAR),
);

// Sous-zone Na, espaces naturels (tome 4, pages PDF 50 à 58) : entrées de la base NA de
// app/reglements-plum-t4-1.js, Cagnes-sur-Mer exceptée.
const NA = communes(
  [[GATTIERES], {
    dispositions: {
      [ADMISES]: "dans le secteur des Breguières, aménagements et équipements d'intérêt public et de services collectifs liés aux infrastructures permettant une opération d'aménagement d'ensemble (art. 1.2.4)",
      [HAUTEUR]: HAUTEUR_7_9,
    },
    obligations: [O_HAUTEUR_7_9],
  }],
  [[SAINT_JEANNET], {
    dispositions: {
      [ADMISES]: "dans le secteur dit Coteaux du Var, aménagements et équipements d'intérêt public et de services collectifs liés aux infrastructures permettant une opération d'aménagement d'ensemble (art. 1.2.4)",
      [HAUTEUR]: "3,5 m à l'égout et hauteur frontale de 5 m au plus (art. 2.1.2)",
    },
    obligations: ["La hauteur des constructions ne dépassera pas 3,5 m à l'égout et 5 m de hauteur frontale (art. 2.1.2)"],
  }],
  [[BEAULIEU], {
    dispositions: {
      [HAUTEUR]: "la hauteur apparente d'un mur de soutènement, entre ce mur et le pied de la façade la plus basse, est comptée dans la hauteur frontale lorsqu'elle dépasse 2 m (art. 2.1.2)",
      [ASPECT]: `${BEAULIEU_MOBILIER} ; ${BEAULIEU_PERGOLAS} (art. 2.2.6)`,
      [EAU]: EAU_RACCORDEMENT,
    },
    obligations: [O_BEAULIEU_MOBILIER, O_EAU_RACCORDEMENT],
  }],
  [[LA_ROQUETTE, SAINT_ANDRE, VENCE], { dispositions: { [HAUTEUR]: HAUTEUR_7_9 }, obligations: [O_HAUTEUR_7_9] }],
  eauNonReglementee(LA_ROQUETTE),
  [[NICE], {
    dispositions: {
      [HAUTEUR]: "7 m à l'égout, mesurés depuis le terrain naturel ou excavé (art. 2.1.2)",
      [VOIES]: `${NICE_N_LIMITE_VOIE} ; ${NICE_N_RECULS} ; ${NICE_N_RETRAIT} ; ${NICE_N_SURPLOMB} (art. 2.1.3.1)`,
      [LIMITES]: `${NICE_N_RECULS_LIMITES} (art. 2.1.3.2)`,
      [ASPECT]: `${NICE_N_ANTENNES} ; ${NICE_N_CLOTURES}`,
      [EAU]: EAU_RACCORDEMENT,
    },
    obligations: [
      "La hauteur des constructions ne dépassera pas 7 m à l'égout, mesurée depuis le terrain naturel ou excavé (art. 2.1.2)",
      O_NICE_N_RETRAIT,
      O_NICE_N_PERGOLAS,
      O_NICE_N_CLOTURES,
      O_EAU_RACCORDEMENT,
    ],
  }],
  [[SAINT_MARTIN_DU_VAR], {
    dispositions: { [ASPECT]: SAINT_MARTIN_DU_VAR_ASPECT, [EAU]: EAU_RACCORDEMENT },
    obligations: [O_SAINT_MARTIN_DU_VAR_ASPECT, O_EAU_RACCORDEMENT],
  }],
  [[LA_TRINITE], {
    dispositions: { [ASPECT]: TRINITE_CABANONS, [EAU]: EAU_RACCORDEMENT },
    obligations: [O_TRINITE_CABANONS, O_EAU_RACCORDEMENT],
  }],
  [[ASPREMONT], { dispositions: { [ASPECT]: ASPREMONT_TOITURES }, obligations: [O_ASPREMONT_TOITURES] }],
  [[SAINT_ETIENNE], { dispositions: { [ASPECT]: SAINT_ETIENNE_SUPERSTRUCTURES }, obligations: [O_SAINT_ETIENNE_SUPERSTRUCTURES] }],
  soutenements("1,20 m", "2.2.10", LE_BROC),
  [[LEVENS], {
    dispositions: { [ASPECT]: `${LEVENS_REMBLAIS} (art. 2.2.10) ; murs-bahuts proscrits (art. 2.2.11)` },
    obligations: ["Les clôtures ne comporteront pas de mur-bahut (art. 2.2.11)"],
  }],
  eauRaccordement(COLOMARS, SAINT_ANDRE, SAINT_JEAN, SAINT_BLAISE),
  eauAutonome(VALDEBLORE),
);

// Sous-zone Nb, espaces naturels (tome 4, pages PDF 59 à 70).
const PISCINES_NB = "piscines liées à la construction principale, sans atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)";
const NB = communes(
  [[SAINT_JEANNET], {
    dispositions: {
      [INTERDITES]: "tout changement de destination, notamment de l'habitation vers le commerce et les activités de service ou d'autres activités secondaires ou tertiaires (art. 1.1.3)",
      [HAUTEUR]: "3,5 m à l'égout et hauteur frontale de 5 m au plus (art. 2.1.2)",
    },
    obligations: [
      "Aucun changement de destination ne sera admis (art. 1.1.3)",
      "La hauteur des constructions ne dépassera pas 3,5 m à l'égout et 5 m de hauteur frontale (art. 2.1.2)",
    ],
  }],
  [[ASPREMONT, COLOMARS, SAINT_BLAISE], {
    dispositions: { [ADMISES]: "extensions mesurées des habitations de 30 % au plus de la surface de plancher existante à la date d'approbation du PLUm, surface de plancher finale, extension comprise, de 200 m² au plus (art. 1.2.4)" },
    obligations: ["Les extensions des habitations ne dépasseront pas 30 % de la surface de plancher existante, la surface finale ne dépassant pas 200 m² (art. 1.2.4)"],
  }],
  [[BEAULIEU, FALICON], {
    dispositions: { [ADMISES]: "serres et extensions des cimetières, sans atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)" },
  }],
  [[COLOMARS, SAINT_JEANNET, SAINT_JEAN, SLV], { dispositions: { [ADMISES]: PISCINES_NB } }],
  [[LA_GAUDE], {
    dispositions: { [ADMISES]: "extensions mesurées des habitations de 60 m² de surface de plancher créée au plus (art. 1.2.4)" },
    obligations: ["Les extensions des habitations ne créeront pas plus de 60 m² de surface de plancher (art. 1.2.4)"],
  }],
  [[LEVENS], {
    dispositions: {
      [ADMISES]: "affouillements et exhaussements liés à une opération autorisée sur la même unité foncière et destinée aux équipements d'intérêt collectif et services publics (art. 1.2.4)",
      [VOIES]: `${LEVENS_REMBLAIS} (art. 2.1.3.1)`,
      [LIMITES]: `${LEVENS_REMBLAIS} (art. 2.1.3.2)`,
      [ASPECT]: `${LEVENS_SOUTENEMENTS} ; murs-bahuts proscrits, clôtures occultantes admises pour les équipements publics (art. 2.2.11)`,
    },
    obligations: [O_LEVENS_REMBLAIS, O_LEVENS_SOUTENEMENTS, "Les clôtures ne comporteront pas de mur-bahut (art. 2.2.11)"],
  }],
  [[SAINT_ETIENNE, SAINT_MARTIN_VESUBIE], {
    dispositions: { [ADMISES]: "extensions mesurées des constructions existantes, sauf disposition contraire liée aux risques d'inondation, compatibles avec l'activité agricole, pastorale ou forestière du terrain, sans atteinte aux espaces naturels et aux paysages, de 30 % au plus de la surface de plancher existante à la date d'approbation du PLUm et de 50 m² supplémentaires au plus (art. 1.2.4)" },
    obligations: ["Les extensions des constructions existantes ne dépasseront pas 30 % de la surface de plancher existante ni 50 m² supplémentaires (art. 1.2.4)"],
  }],
  [[SAINT_JEANNET, SLV], {
    dispositions: { [ADMISES]: "extensions mesurées des habitations de 15 % au plus de la surface de plancher existante à la date d'approbation du PLUm, surface de plancher finale, extension comprise, de 200 m² au plus (art. 1.2.4)" },
    obligations: ["Les extensions des habitations ne dépasseront pas 15 % de la surface de plancher existante, la surface finale ne dépassant pas 200 m² (art. 1.2.4)"],
  }],
  [[SAINT_SAUVEUR], {
    dispositions: { [ADMISES]: "constructions de la sous-destination équipements sportifs, de 30 m² de surface de plancher au plus (art. 1.2.4)" },
    obligations: ["Les équipements sportifs ne dépasseront pas 30 m² de surface de plancher (art. 1.2.4)"],
  }],
  [[TOURRETTE], {
    dispositions: { [ADMISES]: "dans le secteur protégé en raison de la richesse du sol et du sous-sol, activités d'accueil, de tri, de traitement, de recyclage, de transformation et de valorisation des ressources minérales primaires et secondaires et installations de stockage de déchets inertes, compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte aux espaces naturels et aux paysages (art. 1.2.4)" },
  }],
  [[VALDEBLORE], {
    dispositions: { [ADMISES]: "dans l'emplacement réservé E08 du plan de zonage, aires de stationnement sans atteinte aux espaces naturels et aux paysages ; constructions connexes aux locaux techniques et industriels des administrations publiques, sans création de surface de plancher et dans la limite de 90 m² d'emprise au sol (art. 1.2.4)" },
    obligations: ["Les constructions connexes aux locaux techniques ne créeront pas de surface de plancher et ne dépasseront pas 90 m² d'emprise au sol (art. 1.2.4)"],
  }],
  [[VENCE], {
    dispositions: { [ADMISES]: "équipements d'intérêt collectif et services publics liés et nécessaires aux équipements et activités de protection animale de type refuge ou fourrière ; habitations de 100 m² de surface de plancher au plus nécessaires au gardiennage des constructions autorisées dans la zone (art. 1.2.4)" },
    obligations: ["Les habitations seront nécessaires au gardiennage des constructions autorisées et ne dépasseront pas 100 m² de surface de plancher (art. 1.2.4)"],
  }],
  [[BEAULIEU, CAP_D_AIL], {
    dispositions: { [EMPRISE]: "10 % au plus (art. 2.1.1)" },
    obligations: ["L'emprise au sol des constructions ne dépassera pas 10 % (art. 2.1.1)"],
  }],
  [[BEAULIEU], {
    dispositions: {
      [HAUTEUR]: "hauteur frontale de 7 m au plus ; hauteur apparente des murs de soutènement, entre ce mur et le pied de la façade la plus basse, comptée dans la hauteur frontale si leur distance est inférieure à 4 m, sauf murs de moins de 2 m ou bordant une voie extérieure au terrain (art. 2.1.2)",
      [VOIES]: "implantation des garages non réglementée le long des voies publiques et des routes métropolitaines (art. 2.1.3.1)",
      [LIMITES]: "garages admis sur les limites séparatives (art. 2.1.3.2)",
      [ASPECT]: `${BEAULIEU_MOBILIER} ; ${BEAULIEU_PERGOLAS} (art. 2.2.6) ; constructions de style contemporain : ouvertures pouvant ne pas revêtir l'aspect du bâti traditionnel et être plus larges que hautes (art. 2.2.7)`,
      [EV]: "80 % du terrain d'assiette en espaces verts de pleine terre (art. 2.4)",
    },
    obligations: [
      "La hauteur frontale des constructions ne dépassera pas 7 m (art. 2.1.2)",
      O_BEAULIEU_MOBILIER,
      "Les espaces verts de pleine terre représenteront 80 % du terrain d'assiette (art. 2.4)",
    ],
  }],
  frontale("9 m", CASTAGNIERS, EZE, LA_ROQUETTE, VENCE),
  [[COLOMARS], {
    dispositions: { [HAUTEUR]: "hauteur frontale limitée à 10 m, et à 12 m pour les équipements d'intérêt collectif et services publics (art. 2.1.2)" },
    obligations: ["La hauteur frontale ne dépassera pas 10 m, et 12 m pour les équipements d'intérêt collectif et services publics (art. 2.1.2)"],
  }],
  [[RIMPLAS], {
    dispositions: { [HAUTEUR]: "hauteur frontale limitée à 9,50 m à l'égout et à 11 m au faîtage (art. 2.1.2)" },
    obligations: ["La hauteur frontale ne dépassera pas 9,50 m à l'égout et 11 m au faîtage (art. 2.1.2)"],
  }],
  [[SAINT_MARTIN_DU_VAR], {
    dispositions: { [HAUTEUR]: "9 m à l'égout au plus (art. 2.1.2)", [ASPECT]: SAINT_MARTIN_DU_VAR_ASPECT },
    obligations: ["La hauteur des constructions ne dépassera pas 9 m à l'égout (art. 2.1.2)", O_SAINT_MARTIN_DU_VAR_ASPECT],
  }],
  frontale("7 m", VILLEFRANCHE),
  [[LA_TRINITE], {
    dispositions: {
      [VOIES]: `${TRINITE_A8.replace(" (art. 2.1.3.1)", "")} ; recul de 10 m de l'autoroute A8 et de ses bretelles prévu en exception de la zone non applicable à La Trinité (art. 2.1.3.1)`,
      [ASPECT]: `${TRINITE_CABANONS} ; murs de soutènement limités à 1,50 m (art. 2.2.10) ; murs-bahuts proscrits (art. 2.2.11)`,
    },
    obligations: [O_TRINITE_A8, O_TRINITE_CABANONS, "Les murs de soutènement ne dépasseront pas 1,50 m de hauteur (art. 2.2.10)"],
  }],
  [[NICE], {
    dispositions: {
      [VOIES]: `${NICE_N_CERCLES} ; ${NICE_N_RECULS} ; ${NICE_N_RETRAIT} ; ${NICE_N_SURPLOMB} (art. 2.1.3.1)`,
      [LIMITES]: `5 m au moins des limites séparatives ; ${NICE_N_RECULS_LIMITES} (art. 2.1.3.2)`,
      [ASPECT]: `${NICE_N_ANTENNES} ; ${NICE_N_CLOTURES}`,
    },
    obligations: [O_NICE_N_RETRAIT, O_NICE_N_LIMITES_5, O_NICE_N_PERGOLAS, O_NICE_N_CLOTURES],
  }],
  [[CAP_D_AIL], { dispositions: { [ASPECT]: CAP_D_AIL_BANDE }, obligations: [O_CAP_D_AIL_BANDE] }],
  [[ASPREMONT], { dispositions: { [ASPECT]: ASPREMONT_TOITURES }, obligations: [O_ASPREMONT_TOITURES] }],
  [[SAINT_ETIENNE], { dispositions: { [ASPECT]: SAINT_ETIENNE_SUPERSTRUCTURES }, obligations: [O_SAINT_ETIENNE_SUPERSTRUCTURES] }],
  [[GATTIERES], {
    dispositions: { [ASPECT]: "murs de soutènement de 4 m au plus pour les travaux de mise en sécurité, de réfection ou de réaménagement des voies de circulation publique (art. 2.2.10)" },
    obligations: ["Les murs de soutènement des travaux sur les voies publiques ne dépasseront pas 4 m de hauteur (art. 2.2.10)"],
  }],
  slvCloturesPleines(),
  eauRaccordement(BEAULIEU, BONSON, CAP_D_AIL, COLOMARS, EZE, FALICON, LA_TRINITE, NICE, SAINT_ANDRE, SAINT_JEAN, SAINT_BLAISE, SAINT_MARTIN_DU_VAR, SAINT_JEANNET),
  eauNonReglementee(LA_ROQUETTE, RIMPLAS, ROQUEBILLIERE),
  eauAutonome(VILLEFRANCHE, VALDEBLORE),
);

// Sous-zone Nc, espaces naturels (tome 4, pages PDF 71 à 78) : entrées de la base NC de
// app/reglements-plum-t4-1.js (le chapitre ne cite pas Cagnes-sur-Mer).
const NC = communes(
  [[BELVEDERE], {
    dispositions: { [ADMISES]: "le long du chemin de Saint-Blaise, artisanat et commerce de détail en lien avec les productions locales, dans le volume des constructions existantes et sans nuisances pour le voisinage (art. 1.2.4)" },
    obligations: ["L'artisanat et le commerce de détail le long du chemin de Saint-Blaise s'inscriront dans le volume des constructions existantes (art. 1.2.4)"],
  }],
  [[SLV], {
    dispositions: { [ADMISES]: "aménagements, constructions, installations et ouvrages liés ou nécessaires à l'exploitation et à la mise en sécurité de l'autoroute, et affouillements et exhaussements qui lui sont liés (art. 1.2.4)" },
  }],
  [[SAINT_JEANNET], {
    dispositions: { [HAUTEUR]: "5,5 m à l'égout et hauteur frontale de 7 m au plus (art. 2.1.2)", [EAU]: EAU_NON_REGLEMENTEE },
    obligations: ["La hauteur des constructions ne dépassera pas 5,5 m à l'égout et 7 m de hauteur frontale (art. 2.1.2)"],
  }],
  [[LA_TOUR], {
    dispositions: {
      [ASPECT]: "règles propres aux abris de jardin et réserves à outils dans le cahier de prescriptions architecturales (art. 2.2.4)",
      [EAU]: EAU_NON_REGLEMENTEE,
    },
    obligations: ["Les abris de jardin et réserves à outils respecteront les règles du cahier de prescriptions architecturales (art. 2.2.4)"],
  }],
  [[SAINT_MARTIN_VESUBIE], {
    dispositions: { [ASPECT]: "clôtures autour des installations du parc Alpha non soumises aux règles de hauteur, pour des impératifs de sécurité (art. 2.2.11)" },
  }],
  eauNonReglementee(RIMPLAS),
  eauAutonome(VALDEBLORE),
);

// Sous-zone Nd, espaces naturels (tome 4, pages PDF 79 à 88).
const ND = communes(
  [[LEVENS], {
    dispositions: {
      [ADMISES]: "constructions et installations nécessaires au traitement et à la gestion des déchets inertes, compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte aux espaces naturels et aux paysages (art. 1.2.4)",
      [VOIES]: `${LEVENS_REMBLAIS} (art. 2.1.3.1)`,
      [LIMITES]: `${LEVENS_REMBLAIS} (art. 2.1.3.2)`,
      [ASPECT]: `articles 2.2.1 (dispositions générales), 2.2.2 (implantation), 2.2.3 (volumétrie), 2.2.5 (façades), 2.2.6 (toitures), 2.2.7 (menuiseries et ouvertures), 2.2.8 (colorimétrie) et 2.2.9 (superstructures) non réglementés (art. 2.2) ; ${LEVENS_SOUTENEMENTS} ; murs-bahuts proscrits (art. 2.2.11)`,
    },
    obligations: [O_LEVENS_REMBLAIS, O_LEVENS_SOUTENEMENTS, "Les clôtures ne comporteront pas de mur-bahut (art. 2.2.11)"],
  }],
  [[CARROS, LEVENS], {
    dispositions: {
      [VOIES]: "5 m au moins de la limite de l'emprise publique des voies (art. 2.1.3.1)",
      [LIMITES]: "5 m au moins des limites séparatives (art. 2.1.3.2)",
    },
    obligations: ["Les constructions s'implanteront à 5 m au moins de la limite de l'emprise publique des voies et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)"],
  }],
  [[SAINT_JEANNET], {
    dispositions: {
      [ADMISES]: "aires de stationnement public à caractère naturel dominant, conservant le caractère paysager de ces espaces (art. 1.2.4)",
      [EAU]: EAU_NON_REGLEMENTEE,
    },
    obligations: ["Les aires de stationnement public conserveront un caractère naturel dominant et le caractère paysager des espaces (art. 1.2.4)"],
  }],
  [[NICE], {
    dispositions: {
      [VOIES]: `${NICE_N_LIMITE_VOIE} ; ${NICE_N_RECULS} ; ${NICE_N_RETRAIT} ; ${NICE_N_SOUS_SOL} ; ${NICE_N_SURPLOMB} (art. 2.1.3.1)`,
      [LIMITES]: `${NICE_N_RECULS_LIMITES} (art. 2.1.3.2)`,
      [ASPECT]: `${NICE_N_ANTENNES} ; ${NICE_N_CLOTURES}`,
      [EAU]: EAU_RACCORDEMENT,
    },
    obligations: [O_NICE_N_RETRAIT, O_NICE_N_PERGOLAS, O_NICE_N_CLOTURES, O_EAU_RACCORDEMENT],
  }],
  [[LA_TRINITE], {
    dispositions: { [ASPECT]: TRINITE_CABANONS, [EAU]: EAU_RACCORDEMENT },
    obligations: [O_TRINITE_CABANONS, O_EAU_RACCORDEMENT],
  }],
  slvCloturesPleines(),
  eauRaccordement(BEAULIEU, CAP_D_AIL, SAINT_ANDRE, SAINT_MARTIN_DU_VAR),
  eauNonReglementee(LA_ROQUETTE, RIMPLAS, VALDEBLORE),
);

// Sous-zone Ne, espaces naturels (tome 4, pages PDF 89 à 96).
const NE = communes(
  [[ROQUEBILLIERE], {
    dispositions: {
      [ADMISES]: "bassins de rétention et équipements d'intérêt collectif ; extensions des habitations limitées à 30 % de la surface de plancher existante, 200 m² de surface de plancher au plus ; affouillements et exhaussements nécessaires aux activités de la zone (art. 1.2.4)",
      [EAU]: EAU_NON_REGLEMENTEE,
    },
    obligations: ["Les extensions des habitations ne dépasseront pas 30 % de la surface de plancher existante ni 200 m² de surface de plancher (art. 1.2.4)"],
  }],
  frontale("9 m", SAINT_ANDRE),
  [[NICE], {
    dispositions: {
      [VOIES]: `${NICE_N_RECULS} ; ${NICE_N_RETRAIT} ; ${NICE_N_SOUS_SOL} ; ${NICE_N_SURPLOMB} (art. 2.1.3.1)`,
      [LIMITES]: `${NICE_N_RECULS_LIMITES} (art. 2.1.3.2)`,
    },
    obligations: [O_NICE_N_RETRAIT],
  }],
  [[SAINT_MARTIN_DU_VAR], { dispositions: { [ASPECT]: SAINT_MARTIN_DU_VAR_ASPECT }, obligations: [O_SAINT_MARTIN_DU_VAR_ASPECT] }],
  eauRaccordement(BEAULIEU, BONSON, COLOMARS, EZE, LA_TRINITE, NICE, SAINT_ANDRE, SAINT_MARTIN_DU_VAR),
  eauNonReglementee(LA_ROQUETTE, RIMPLAS, SAINT_JEANNET),
);

// Sous-zone Nf, espaces naturels (tome 4, pages PDF 97 à 105).
const LOISIRS = "aménagements et constructions légères liés au loisir";
const NF = communes(
  [[GILETTE, ISOLA, LA_ROQUETTE, SLV, TOURNEFORT, VALDEBLORE, VENCE], { dispositions: { [ADMISES]: CAMPING } }],
  [[GILETTE], {
    dispositions: { [ADMISES]: "dans le périmètre SR1 du plan de zonage, équipements et installations nécessaires au fonctionnement d'une aire naturelle de camping de 20 emplacements au plus, sans construction nouvelle ni aménagement artificialisant le site, et adaptation, changement de destination, réfection ou extension limitée des constructions existantes désignées au plan de zonage, sans compromettre la qualité du site (art. 1.2.4)" },
    obligations: ["Dans le périmètre SR1, l'aire naturelle de camping ne dépassera pas 20 emplacements, sans construction nouvelle ni artificialisation du site (art. 1.2.4)"],
  }],
  [[ISOLA, LA_TOUR], { dispositions: { [ADMISES]: `${LOISIRS} (art. 1.2.4)` } }],
  [[NICE], {
    dispositions: {
      [ADMISES]: "piscines et club-houses associés, compatibles avec l'activité agricole, pastorale ou forestière du terrain et sans atteinte à la sauvegarde des espaces naturels et des paysages (art. 1.2.4)",
      [VOIES]: `${NICE_N_RETRAIT} ; ${NICE_N_SOUS_SOL} ; ${NICE_N_SURPLOMB} ; règles placées à l'article des limites séparatives (art. 2.1.3.2)`,
      [LIMITES]: `${NICE_N_RECULS_LIMITES} (art. 2.1.3.2)`,
      [EAU]: EAU_RACCORDEMENT,
    },
    obligations: [
      "Les volumes habitables des habitations se tiendront à 10 m au moins de la pénétrante du Paillon et de l'autoroute A8 et à 8 m au moins de leurs bretelles d'accès (art. 2.1.3.2)",
      O_EAU_RACCORDEMENT,
    ],
  }],
  [[SAINT_ETIENNE], {
    dispositions: { [ADMISES]: `extensions mesurées des constructions existantes, compatibles avec l'activité agricole, pastorale ou forestière du terrain, sans atteinte aux espaces naturels et aux paysages, de 30 % au plus de la surface de plancher existante à la date d'approbation du PLUm et de 50 m² supplémentaires au plus ; ${CAMPING.replace(" (art. 1.2.4)", "")} ; ${LOISIRS} (art. 1.2.4)` },
    obligations: ["Les extensions des constructions existantes ne dépasseront pas 30 % de la surface de plancher existante ni 50 m² supplémentaires (art. 1.2.4)"],
  }],
  [[VALDEBLORE], {
    dispositions: {
      [ADMISES]: "constructions et installations nécessaires aux services publics ou d'intérêt collectif, de 5 m² de surface de plancher créée au plus, sans atteinte à la qualité du site (art. 1.2.4)",
      [EAU]: EAU_AUTONOME,
    },
    obligations: ["Les constructions des services publics ou d'intérêt collectif ne créeront pas plus de 5 m² de surface de plancher (art. 1.2.4)"],
  }],
  [[VENCE], {
    dispositions: {
      [ADMISES]: "réhabilitation des constructions existantes licites (art. 1.2.4)",
      [HAUTEUR]: "équipements publics : 9 m à l'égout et hauteur frontale de 11 m au plus (art. 2.1.2)",
    },
    obligations: ["La hauteur des équipements publics ne dépassera pas 9 m à l'égout et 11 m de hauteur frontale (art. 2.1.2)"],
  }],
  [[LA_TRINITE], {
    dispositions: { [VOIES]: TRINITE_A8, [ASPECT]: "murs de soutènement limités à 1,50 m de hauteur (art. 2.2.10)", [EAU]: EAU_RACCORDEMENT },
    obligations: [O_TRINITE_A8, "Les murs de soutènement ne dépasseront pas 1,50 m de hauteur (art. 2.2.10)", O_EAU_RACCORDEMENT],
  }],
  [[SLV], {
    dispositions: {
      [VOIES]: "5 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
      [LIMITES]: "5 m au moins des limites séparatives (art. 2.1.3.2)",
    },
    obligations: ["Les constructions s'implanteront à 5 m au moins de la limite d'emprise publique des voies et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)"],
  }],
  slvCloturesPleines(),
  eauRaccordement(SAINT_JEAN),
  eauNonReglementee(LA_ROQUETTE, LA_TOUR, RIMPLAS),
);

// Sous-zone Nlr, espaces naturels (tome 4, pages PDF 141 à 148).
const NLR = communes(
  [[SAINT_JEAN], {
    dispositions: {
      [ADMISES]: "sous réserve des orientations de la loi Littoral, sur la plage de la Scaletta, installations et constructions démontables et saisonnières strictement nécessaires à la gestion de la fréquentation du site et à sa valorisation balnéaire (art. 1.2.4)",
      [HAUTEUR]: "sous réserve d'en démontrer l'intérêt général, serres de 10 m à l'égout et de 14 m au faîtage au plus, sur un seul niveau au-dessus du terrain naturel (art. 2.1.2)",
      [EAU]: EAU_RACCORDEMENT,
    },
    obligations: [
      "Sur la plage de la Scaletta, les installations et constructions seront démontables et saisonnières (art. 1.2.4)",
      "Les serres ne dépasseront pas 10 m à l'égout et 14 m au faîtage et ne compteront qu'un niveau au-dessus du terrain naturel (art. 2.1.2)",
      O_EAU_RACCORDEMENT,
    ],
  }],
  [[NICE, SLV], {
    dispositions: { [HAUTEUR]: "7 m à l'égout au plus (art. 2.1.2)" },
    obligations: ["La hauteur des constructions ne dépassera pas 7 m à l'égout (art. 2.1.2)"],
  }],
  [[NICE], {
    dispositions: {
      [VOIES]: `bâtiments au droit ou en recul des marges de recul graphiques en tireté vert ; à défaut, 5 m au moins de la limite de l'emprise publique, de la voie ou de la limite d'implantation graphique (emplacement réservé de voirie, trait continu rouge du plan de zonage) ; ${NICE_N_CERCLES} ; ${NICE_N_RECULS} ; ${NICE_N_RETRAIT} ; ${NICE_N_SURPLOMB} (art. 2.1.3.1)`,
      [LIMITES]: `5 m au moins des limites séparatives ; ${NICE_N_RECULS_LIMITES} (art. 2.1.3.2)`,
      [ASPECT]: NICE_N_ANTENNES,
      [EAU]: EAU_RACCORDEMENT,
    },
    obligations: [
      "À défaut de marge de recul graphique, les bâtiments s'implanteront à 5 m au moins de la limite de l'emprise publique ou de la voie (art. 2.1.3.1)",
      O_NICE_N_RETRAIT,
      O_NICE_N_LIMITES_5,
      O_NICE_N_PERGOLAS,
      O_EAU_RACCORDEMENT,
    ],
  }],
  frontale("3,5 m", VILLEFRANCHE),
  eauAutonome(VILLEFRANCHE),
  [[CAP_D_AIL], {
    dispositions: { [ASPECT]: "enrochements cyclopéens et murs en béton brut apparent interdits (art. 2.2.10)" },
    obligations: ["Aucun enrochement cyclopéen ni mur en béton brut apparent ne sera réalisé (art. 2.2.10)"],
  }],
  eauRaccordement(CAP_D_AIL, EZE),
);

// Sous-zone Nn, espaces naturels (tome 4, pages PDF 157 à 164).
const NN = communes(
  [[SAINT_MARTIN_VESUBIE], {
    dispositions: {
      [ADMISES]: "aménagements et extensions mesurées de l'existant, constructions et installations liées au fonctionnement du parc Alpha, compatibles avec la charte du Parc national du Mercantour (art. 1.2.4)",
      [VOIES]: "à l'alignement des bâtiments contigus ou à 5 m des voies ou de la limite d'emprise publique des voies (art. 2.1.3.1)",
      [LIMITES]: "à l'alignement des bâtiments contigus ou à 5 m des limites séparatives (art. 2.1.3.2)",
      [ASPECT]: "clôtures autour des installations du parc Alpha non soumises aux règles de hauteur, pour des impératifs de sécurité (art. 2.2.11)",
    },
    obligations: [
      "Les constructions liées au parc Alpha seront compatibles avec la charte du Parc national du Mercantour (art. 1.2.4)",
      "Les constructions s'implanteront à l'alignement des bâtiments contigus ou à 5 m des voies et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)",
    ],
  }],
  [[VENCE], {
    dispositions: { [ADMISES]: "constructions et installations des activités culturelles, pédagogiques, sportives et de loisirs ou balnéaires relevant de la destination équipements d'intérêt collectif et services publics (art. 1.2.4)" },
  }],
  [[NICE], {
    dispositions: {
      [VOIES]: `${NICE_N_RETRAIT} ; ${NICE_N_SOUS_SOL} ; ${NICE_N_SURPLOMB} (art. 2.1.3.1)`,
      [ASPECT]: `${NICE_N_ANTENNES} ; ${NICE_N_CLOTURES}`,
    },
    obligations: [O_NICE_N_RETRAIT, O_NICE_N_PERGOLAS, O_NICE_N_CLOTURES],
  }],
  [[CAP_D_AIL], { dispositions: { [ASPECT]: CAP_D_AIL_BANDE }, obligations: [O_CAP_D_AIL_BANDE] }],
  soutenements("1,50 m", "2.2.10", LA_TRINITE),
  eauRaccordement(CAP_D_AIL, LA_TRINITE, NICE, SAINT_ANDRE),
);

// Sous-zone Np, espaces naturels (tome 4, pages PDF 165 à 169).
const NP = communes(
  [[SLV], {
    dispositions: { [ADMISES]: "dans le secteur du port, ombrières photovoltaïques sans discontinuité, harmonieusement insérées dans le paysage et respectant le caractère architectural des constructions avoisinantes (art. 1.2.4)" },
  }],
  [[VILLEFRANCHE], {
    dispositions: {
      [ADMISES]: "constructions destinées aux services publics ou aux activités économiques exigeant la proximité immédiate de l'eau (art. 1.2.4)",
      [HAUTEUR]: "3,5 m à l'égout et hauteur frontale de 3,5 m au plus (art. 2.1.2)",
    },
    obligations: ["La hauteur des constructions ne dépassera pas 3,5 m à l'égout et 3,5 m de hauteur frontale (art. 2.1.2)"],
  }],
  frontale("8,5 m", EZE),
  [[NICE], {
    dispositions: {
      [HAUTEUR]: "hauteur de toute construction limitée par celle du mur perré, pour préserver la vue en tout point, hors éléments de signalisation, mâts et câbles divers (art. 2.1.2)",
      [VOIES]: `${NICE_N_RETRAIT} ; ${NICE_N_SOUS_SOL} ; constructions et installations nécessaires aux concessions des plages et aux services publics ou d'intérêt collectif admises sous les voies et emprises publiques et dans leur tréfonds ; ${NICE_N_SURPLOMB} (art. 2.1.3.1)`,
    },
    obligations: ["Aucune construction ne dépassera la hauteur du mur perré, hors éléments de signalisation, mâts et câbles (art. 2.1.2)", O_NICE_N_RETRAIT],
  }],
  eauRaccordement(BEAULIEU, CAP_D_AIL, EZE, NICE, SAINT_JEAN),
);

export const COMMUNES = {
  UPh: UPH, UPm1: UPM1, UZa6: UZA6, UZc: UZC, UZd1: UZD1, "2AU": Z2AU,
  Aa: AA, Ac: AC, Na: NA, Nb: NB, Nc: NC, Nd: ND, Ne: NE, Nf: NF, Nlr: NLR, Nn: NN, Np: NP,
};
