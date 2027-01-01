// Fiches des PPR inondation d'Isola, de Levens, de La Trinité et de Saint-Dalmas-le-Selvage, rédigées à partir
// des règlements en vigueur ; modèle et usage : app/reglements.js et app/reglements-inondation.js. Résumés des
// titres II et III (projets nouveaux et extensions) et des obligations du titre IV à la charge des propriétaires
// ou ayants droit ; les mesures à la charge des collectivités restent au règlement.
//
// Isola, Levens et Saint-Dalmas-le-Selvage suivent le modèle RTM de la DDE (titre II : cote d'implantation =
// terrain naturel + H, exposition des façades ; titre III, chap. 1 : zone rouge ; chap. 2 et suivants : zones
// bleues par règlement T, I, VEV ; titre IV : existant). La Trinité suit le modèle du Paillon (1999) : cote de
// référence NGF, zone rouge (art. III.1 et III.2), zone bleue existante (III.3 et III.4) et nouvelle (III.5 et III.6).
// À Isola, la seule zone bleue du service (« B ») réunit les règlements I (Tinée) et T (autres cours d'eau),
// nommés en tête de chaque règle quand ils diffèrent.

// Sujets des tableaux, communs aux documents inondation (copie de app/reglements-inondation.js).
const SUJETS = ["Nouveaux projets interdits", "Emprise au sol", "Cote d'implantation", "Parkings souterrains", "Remblais",
  "Voiries de desserte et accès", "Clôtures", "Mobilier urbain", "Zone refuge", "Établissements recevant du public", "Espaces verts"];

const minuscule = (t) => t.charAt(0).toLowerCase() + t.slice(1);

const BLANCHE = { famille: null, sens: "zone non exposée aux crues (zone blanche du PPR)", dispositions: {}, obligations: [] };

// Établissements sensibles interdits en zone bleue par le modèle RTM (création ou extension).
const ERP_SENSIBLES = "hôpitaux, maisons de retraite, établissements d'accueil de personnes à mobilité réduite, colonies de vacances, crèches, jardins d'enfants et haltes-garderies";
const ERP_FIN = "parcs résidentiels de loisirs, maisons d'arrêt, campings et caravanings";

// Formules communes.
const RESEAUX = (ref) => `Les réseaux techniques et leurs équipements seront mis hors d'eau ou étanchéifiés et protégés contre les affouillements ; les réseaux d'assainissement seront étanches, équipés de clapets anti-retour et protégés contre les affouillements (${ref})`;
const PIECES = (ref) => `Les principales pièces habitables seront situées sur les façades les moins exposées (${ref})`;
const REFUGE_EXISTANT = (ref) => `Toute construction existante sera dotée d'une zone refuge de capacité correspondant à l'occupation des locaux, située au moins à la cote d'implantation (${ref})`;
const ERP_EXISTANTS = (ref) => `Un établissement recevant du public existant mettra en œuvre, dans un délai de 2 ans, des prescriptions d'information, d'alerte, d'évacuation et de mise en sécurité des personnes (${ref})`;
const ENLEVEMENT = (ref) => `Les objets non arrimés et les matériaux flottants ou sensibles à l'eau seront enlevés ; les serres, citernes et cuves enterrées ou non et le mobilier urbain seront arrimés (${ref})`;
const FACADES_T = (ref) => `Sous la cote d'implantation, les façades directement exposées résisteront à des surpressions de 20 kPa, sans redans ni angles rentrants ; les fondations seront adaptées aux efforts prévisibles et aux affouillements (${ref})`;
const ENTREES_T = (ref) => `Les entrées seront aménagées sur les façades les moins exposées ou, à défaut, résisteront à des surpressions de 20 kPa ; une issue de secours sera accessible en permanence (${ref})`;
const SPORT_REFUGE = "terrains de sport ou de loisirs sans hébergement ni exhaussement de sol : aire de refuge au-dessus de la cote d'implantation et plan d'alerte et d'évacuation";
const CITERNES_EVENT = "citernes et cuves arrimées, étanchéifiées, débouchés d'évent au-dessus de la cote d'implantation";

// PPR de crues torrentielles d'Isola (village et station d'Isola 2000), volet du PPR multirisque approuvé en
// 2006 (mouvements de terrain, crues torrentielles, avalanches : trois règlements). L'arrêté du corpus n'a pas sa
// date de signature : date lue sur la page de garde du règlement (« 1 2 JAN. 2006 »).
const ISOLA_H = "terrain naturel + 1 m pour la Tinée (règlement I), + 0,5 m pour les autres cours d'eau (règlement T), terrain environnant dans les petits thalwegs et cuvettes";
const ISOLA = {
  id: "IS_IN_2001",
  nom: "Plan de prévention des risques naturels prévisibles de crues torrentielles d'Isola",
  nomCourt: "PPR inondation d'Isola",
  approbation: "approuvé le 12 janvier 2006",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26455/220020/file/Reglement.pdf",
  sujets: SUJETS,
  familles: { R: { libelle: "zone rouge", dispositions: {} }, B: { libelle: "zone bleue", dispositions: {} } },
  zones: {
    R: {
      famille: "R",
      sens: "risque fort : aléa élevé ou moyen de crues torrentielles (hauteur d'eau, vitesse d'écoulement, attaque des berges, transport solide, divagation torrentielle), y compris, pour certains vallons, une marge de recul de 3 m depuis le sommet des crêtes de berges (art. I.2) ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous ouvrages, constructions, travaux, aménagements et installations, déblais et remblais, dépôts de matériaux non ou difficilement déplaçables, stockage de produits polluants, dangereux, flottants ou vulnérables ; reconstruction après destruction par une crue ; sous-sols ; seuls sont admis, sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : travaux réduisant les risques, entretien des bâtiments existants, surélévations limitées à 15 m² de surface hors œuvre nette sans modifier l'écoulement principal, changements de destination, réparation des bâtiments sinistrés avec réduction de la vulnérabilité, reconstruction après un sinistre autre qu'une crue ou un aléa naturel ; sans occupation humaine permanente : annexes d'habitation (garages, bassins, piscines), constructions agricoles, forestières ou piscicoles, carrières dont l'étude d'impact intègre les risques ; terrains de sport ou de loisirs, infrastructures et équipements de services publics, gares de remontées mécaniques, réseaux, aménagements d'accès (art. III.1.1 et III.1.2)",
        "Cote d'implantation": `Cote d'implantation : ${ISOLA_H} ; reconstruction admise avec le premier niveau aménageable à cette cote ; gares de remontées mécaniques : plancher au moins à cette cote, ouvrage en porte-à-faux sur deux piliers au plus, dimensionnés contre les crues avec transport solide et les affouillements (art. II.1 et III.1.2)`,
        "Parkings souterrains": "Sous-sols interdits ; les aires de stationnement sont exclues des infrastructures de services publics admises (art. III.1.1 et III.1.2)",
        "Remblais": "Déblais et remblais de tout volume interdits (art. III.1.1)",
        "Voiries de desserte et accès": "Aménagements d'accès sans aggraver les risques ni faire obstacle à l'écoulement ; infrastructures de services publics au-dessus de la cote d'implantation, en dessous par nécessité technique, économique ou environnementale, à vulnérabilité restreinte et adaptées au phénomène (ouvrages de franchissement, ponts) (art. III.1.2)",
        "Mobilier urbain": "Serres, citernes, cuves et mobilier urbain existants arrimés (art. IV.1)",
        "Zone refuge": `Aménagement de ${SPORT_REFUGE} ; construction existante : zone refuge à la capacité des locaux, au moins à la cote d'implantation (art. III.1.2 et IV.1)`,
        "Établissements recevant du public": "Établissements existants : prescriptions d'information, d'alerte, d'évacuation et de mise en sécurité dans un délai de 2 ans (art. IV.1)",
      },
      obligations: [
        "Aucune construction nouvelle hors des exceptions de la zone rouge ne sera réalisée, ni aucun sous-sol (art. III.1.1)",
        `Une reconstruction admise aura son premier niveau aménageable à la cote d'implantation : ${ISOLA_H} (art. II.1 et III.1.2)`,
        "Un terrain de sport ou de loisirs disposera d'une aire de refuge au-dessus de la cote d'implantation et d'un plan d'alerte et d'évacuation (art. III.1.2)",
        RESEAUX("art. III.1.2"),
        REFUGE_EXISTANT("art. IV.1"),
        ERP_EXISTANTS("art. IV.1"),
        "Tout bâtiment ou installation désaffecté sera démoli et ses matériaux évacués (art. IV.1)",
        ENLEVEMENT("art. IV.1"),
      ],
    },
    B: {
      famille: "B",
      sens: "risque modéré : aléa faible de crues torrentielles, de la Tinée (règlement I) ou des autres cours d'eau (règlement T) ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": `Création ou extension d'activités stockant ou produisant des matières polluantes ou dangereuses, sauf services publics étanches jusqu'à 1,5 m au-dessus de la cote d'implantation, avec une emprise de 30 % (règlement I) ou des façades exposées renforcées sur 1 m contre 20 kPa et des fondations non affouillables (règlement T) ; stockage de corps flottants sans dispositif empêchant leur transport, sous la cote d'implantation (règlement I) ou de référence (règlement T) ; sous-sols ; création ou extension d'${ERP_SENSIBLES}, écoles maternelles et primaires, ${ERP_FIN} (art. III.2.1.1 et III.2.1.2)`,
        "Emprise au sol": "Règlement I : construction et exhaussements de sol (accès, parkings) faisant obstacle à l'écoulement limités à 30 % de la partie inondable de l'unité foncière (art. III.2.2.1)",
        "Cote d'implantation": `Premier niveau aménageable et plates-formes des installations (aires de stationnement) au moins à la cote d'implantation : ${ISOLA_H} ; admis en dessous : infrastructures de services publics hors aires de stationnement par nécessité, terrains de sport ou de loisirs, serres agricoles orientées dans le sens de l'écoulement, arrimées et à extrémités amovibles, élargissement des voies, extensions d'équipements techniques de services publics sans occupation permanente, équipements sensibles hors d'eau (règlement T : façades résistant à 20 kPa jusqu'à la cote), citernes, mobilier urbain (art. II.1, III.2.2.1 et III.2.2.2)`,
        "Parkings souterrains": "Sous-sols interdits ; aires de stationnement au moins à la cote d'implantation (art. III.2.1.1, III.2.1.2 et III.2.2)",
        "Voiries de desserte et accès": "Élargissement des voies et accès existants admis sous la cote d'implantation ; infrastructures de services publics, hors aires de stationnement, admises en dessous par nécessité technique, économique ou environnementale, à vulnérabilité restreinte et adaptées au phénomène (art. III.2.2.1 et III.2.2.2)",
        "Clôtures": "Sans mur-bahut (art. III.2.2.1 et III.2.2.2)",
        "Mobilier urbain": `Arrimé ou scellé ; ${CITERNES_EVENT} (art. III.2.2.1 et III.2.2.2)`,
        "Zone refuge": `Aménagement de ${SPORT_REFUGE} ; règlement T : issue de secours accessible en permanence ; construction existante : zone refuge au moins à la cote d'implantation (art. III.2.2.1, III.2.2.2 et IV.1)`,
        "Établissements recevant du public": "Création ou extension des établissements sensibles listés interdite ; établissements existants : information, alerte, évacuation et mise en sécurité dans un délai de 2 ans (art. III.2.1.1, III.2.1.2 et IV.1)",
      },
      obligations: [
        `Le premier niveau aménageable et les plates-formes des installations seront calés au moins à la cote d'implantation : ${ISOLA_H} (art. II.1, III.2.2.1 et III.2.2.2)`,
        "Règlement I : la construction et les exhaussements de sol faisant obstacle à l'écoulement seront limités à 30 % de la partie inondable de l'unité foncière (art. III.2.2.1)",
        `Règlement T : ${minuscule(FACADES_T("art. III.2.2.2"))}`,
        `Règlement T : ${minuscule(ENTREES_T("art. III.2.2.2"))}`,
        PIECES("art. II.2"),
        "Les clôtures seront édifiées sans mur-bahut (art. III.2.2.1 et III.2.2.2)",
        RESEAUX("art. III.2.2.1 et III.2.2.2"),
        REFUGE_EXISTANT("art. IV.1"),
        ERP_EXISTANTS("art. IV.1"),
        ENLEVEMENT("art. IV.1"),
      ],
    },
    NR: BLANCHE,
  },
};

// PPR relatif aux crues torrentielles et aux inondations de Levens : zone rouge (chap. 1), zones bleues T (chap. 2,
// torrents), I (chap. 3, ruissellement pluvial péri-urbain) et VEV (chap. 4, venues d'eaux de versant ; 1.1 bâti
// existant, 1.2 bâti nouveau), zone PA de production ou d'aggravation de l'aléa (chap. 5). H = 0,5 m partout.
// L'arrêté du corpus n'a pas sa date de signature : date lue sur la page de garde (« 1 9 JUIN 2012 »).
const LEVENS_COTE = "terrain naturel + 0,5 m (terrain environnant dans les petits thalwegs et cuvettes)";
const LEVENS_ERP = `${ERP_SENSIBLES}, établissements scolaires, ${ERP_FIN}, aires d'accueil des gens du voyage`;
const PLUIE = (ref) => `Toute construction nouvelle, tout parking et toute voirie seront dotés de moyens de collecte, d'infiltration ou de rétention des eaux pluviales dimensionnés pour la pluie de référence (Pj50 = 158 mm) ; les voiries nouvelles seront accompagnées de moyens de réduction de l'impact de l'imperméabilisation (${ref})`;
const PLAN_3D = "La demande d'autorisation comportera un plan en 3 dimensions coté en NGF montrant les cotes d'implantation sur les coupes et les façades (art. II.1)";
const LEVENS_EXISTANT = [
  REFUGE_EXISTANT("art. IV.1"),
  ERP_EXISTANTS("art. IV.1"),
  ENLEVEMENT("art. IV.1"),
  "La transparence hydraulique des clôtures existantes sera améliorée et tout obstacle à l'écoulement supprimé (art. IV.1)",
];

const LEVENS = {
  id: "LE_IN_2005",
  nom: "Plan de prévention des risques naturels prévisibles relatifs aux crues torrentielles et aux inondations de Levens",
  nomCourt: "PPR inondation de Levens",
  approbation: "approuvé le 19 juin 2012",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/26514/220363/file/Reglement.pdf",
  sujets: SUJETS,
  familles: {
    R: { libelle: "zone rouge", dispositions: {} },
    B: { libelle: "zones bleues T, I et VEV", dispositions: {} },
    PA: { libelle: "zone de production ou d'aggravation de l'aléa", dispositions: {} },
  },
  zones: {
    R: {
      famille: "R",
      sens: "risque fort : aléa élevé à modéré de crues torrentielles et d'inondation (hauteur d'eau, vitesse d'écoulement, attaque des berges, transport solide, divagation torrentielle), y compris les lits mineurs des vallons et canaux tracés en trait discontinu, avec 5 m de recul depuis les crêtes de berges (6 m de l'axe sans crête marquée) (art. I.2) ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous ouvrages, constructions, occupations, travaux, aires de stationnement, aménagements et installations, déblais et remblais, dépôts de matériaux, stockage de produits polluants, dangereux, flottants ou vulnérables ; seuls sont admis, sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : travaux réduisant les risques, entretien des bâtiments existants, surélévations, une extension de plain-pied de 15 m² de surface de plancher sans modifier l'écoulement principal, changements de destination hors ERP de types J, R, S et U et hors bâtiments de sécurité civile, de défense, de maintien de l'ordre ou de gestion de crise, réparations de façades sinistrées, reconstruction après un sinistre autre que l'inondation, accès, clôtures, terrains de sport ou de loisirs, infrastructures publiques de transport, équipements techniques de services publics, réseaux, citernes, mobilier urbain, plantations ; sans occupation humaine permanente : annexes d'habitation sans surface de plancher, constructions agricoles, forestières ou piscicoles, carrières (art. III.1.1 et III.1.2)",
        "Cote d'implantation": `Cote d'implantation : ${LEVENS_COTE} ; changement de destination de locaux situés en dessous : surélévation du plancher jusqu'à cette cote ; reconstruction avec le premier niveau aménageable à cette cote (art. II.1 et III.1.2)`,
        "Parkings souterrains": "Sous-sols, parkings souterrains et aires de stationnement interdits (art. III.1.1)",
        "Remblais": "Déblais et remblais de tout volume interdits ; remblaiement limité d'une ravine ou d'un vallon admis seulement s'il est nécessaire à un service public, avec les eaux maintenues en surface et un aménagement réduisant la vitesse et l'affouillement, ou avec une galerie de libre écoulement accessible à l'entretien (art. II.4 et III.1.1)",
        "Voiries de desserte et accès": "Aménagements d'accès sans aggraver les risques ni faire obstacle à l'écoulement ; infrastructures publiques de transport au-dessus de la cote d'implantation, en dessous par nécessité technique, économique ou environnementale, à vulnérabilité restreinte ; busage d'une ravine ou d'un vallon pour une voirie ou un accès limité à 10 m, la longueur cumulée des buses restant inférieure à 10 % de celle du vallon (art. II.4 et III.1.2)",
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues ; clôtures existantes : amélioration de leur transparence hydraulique (art. III.1.2 et IV.1)",
        "Mobilier urbain": "Arrimé ou scellé ; citernes et cuves arrimées et étanchéifiées (art. III.1.2)",
        "Zone refuge": "Locaux sanitaires ou techniques des terrains de sport ou de loisirs : aire de refuge au-dessus de la cote d'implantation et plan d'alerte et d'évacuation ; construction existante : zone refuge au moins à la cote d'implantation (art. III.1.2 et IV.1)",
        "Établissements recevant du public": "Changement de destination vers un ERP de type J, R, S ou U interdit, quelle que soit la catégorie ; établissements existants : information, alerte, évacuation et mise en sécurité dans un délai de 2 ans (art. III.1.2 et IV.1)",
        "Espaces verts": "Plantations d'arbres avec des intervalles d'au moins 5 m perpendiculairement au courant ; terrains de sport ou de loisirs sans exhaussement de sol (art. III.1.2)",
      },
      obligations: [
        "Aucune construction nouvelle hors des exceptions de la zone rouge ne sera réalisée, ni aucun sous-sol, parking souterrain ou aire de stationnement (art. III.1.1)",
        "Un changement de destination de locaux situés sous la cote d'implantation s'accompagnera de la surélévation du plancher jusqu'à cette cote (art. III.1.2)",
        "Une reconstruction admise aura son premier niveau aménageable à la cote d'implantation, terrain naturel + 0,5 m (art. II.1 et III.1.2)",
        "Les piscines et bassins seront équipés d'une signalétique permettant leur localisation en cas de crue (art. III.1.2)",
        RESEAUX("art. III.1.2"),
        PLAN_3D,
        "Tout bâtiment ou installation abandonné situé en zone rouge sera démoli et ses matériaux évacués (art. IV.1)",
        ...LEVENS_EXISTANT,
      ],
    },
    T: {
      famille: "B",
      sens: "risque modéré à caractère torrentiel (crue des torrents, règlement T) ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": `Création ou extension d'activités stockant ou produisant des matières polluantes ou dangereuses, sauf services publics (étanchéité jusqu'à 1,5 m au-dessus de la cote d'implantation, emprise de 30 %, façades exposées renforcées sur 1 m contre 20 kPa, fondations non affouillables) ; stockage de corps flottants sous la cote de référence sans dispositif empêchant leur transport ; sous-sols et parkings ; création ou extension d'${LEVENS_ERP} (art. III.2.1)`,
        "Emprise au sol": "Construction et exhaussements de sol (accès, parkings) faisant obstacle à l'écoulement limités à 30 % de la partie inondable de l'unité foncière ; serres agricoles 60 % (art. III.2.2)",
        "Cote d'implantation": `Premier niveau aménageable et plates-formes des installations (aires de stationnement) au moins à ${LEVENS_COTE} ; admis en dessous : aménagement des sous-sols ou locaux existants rendus étanches avec façades résistant à 20 kPa, infrastructures de services publics et aires de stationnement par nécessité, extensions d'équipements techniques de services publics sans occupation permanente, équipements sensibles hors d'eau et façades résistant à 20 kPa jusqu'à la cote, terrains de sport ou de loisirs, serres, élargissement des voies, citernes, mobilier urbain (art. II.1 et III.2.2)`,
        "Parkings souterrains": "Construction de sous-sols et de parkings interdite ; infrastructures de services publics et aires de stationnement admises sous la cote d'implantation par nécessité technique, économique ou environnementale, à vulnérabilité restreinte (art. III.2.1 et III.2.2)",
        "Voiries de desserte et accès": "Élargissement des voies et accès existants admis sous la cote d'implantation ; voiries nouvelles avec moyens de réduction de l'impact de l'imperméabilisation (art. III.2.2)",
        "Clôtures": "Sans mur-bahut (art. III.2.2)",
        "Mobilier urbain": `Arrimé ou scellé ; ${CITERNES_EVENT} (art. III.2.2)`,
        "Zone refuge": `Aménagement de ${SPORT_REFUGE} ; issue de secours accessible en permanence ; construction existante : zone refuge au moins à la cote d'implantation (art. III.2.2 et IV.1)`,
        "Établissements recevant du public": "Création ou extension des établissements sensibles listés interdite ; établissements existants : information, alerte, évacuation et mise en sécurité dans un délai de 2 ans (art. III.2.1 et IV.1)",
      },
      obligations: [
        "Le premier niveau aménageable et les plates-formes des installations seront calés au moins à la cote d'implantation, terrain naturel + 0,5 m (art. II.1 et III.2.2)",
        "La construction et les exhaussements de sol faisant obstacle à l'écoulement seront limités à 30 % de la partie inondable de l'unité foncière (art. III.2.2)",
        "La façade exposée au sens d'écoulement de l'eau sera rendue aveugle et renforcée sur sa totalité (art. III.2.2)",
        FACADES_T("art. III.2.2"),
        ENTREES_T("art. III.2.2"),
        PIECES("art. II.2"),
        "Les clôtures seront édifiées sans mur-bahut (art. III.2.2)",
        RESEAUX("art. III.2.2"),
        PLUIE("art. II.3 et III.2.2"),
        PLAN_3D,
        ...LEVENS_EXISTANT,
      ],
    },
    I: {
      famille: "B",
      sens: "risque modéré d'inondation par ruissellement pluvial péri-urbain (règlement I) ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": `Création ou extension d'activités stockant ou produisant des matières polluantes ou dangereuses, sauf services publics (étanchéité jusqu'à 0,5 m au-dessus de la cote d'implantation, emprise de 30 %, fondations non affouillables) ; stockage de corps flottants sous la cote de référence sans dispositif empêchant leur transport ; sous-sols ; création ou extension d'${LEVENS_ERP} (art. III.3.1)`,
        "Emprise au sol": "Construction et exhaussements de sol (accès, parkings) faisant obstacle à l'écoulement limités à 30 % de la partie inondable de l'unité foncière ; serres agricoles 60 % (art. III.3.2)",
        "Cote d'implantation": `Premier niveau aménageable et plates-formes des installations (aires de stationnement) au moins à ${LEVENS_COTE} ; admis en dessous : aménagement des sous-sols ou locaux existants rendus étanches avec façades résistant à 20 kPa, infrastructures de services publics et aires de stationnement par nécessité, extensions d'équipements techniques de services publics sans occupation permanente, équipements sensibles hors d'eau et façades résistant à 20 kPa jusqu'à la cote, serres, citernes, mobilier urbain (art. II.1 et III.3.2)`,
        "Parkings souterrains": "Construction de sous-sols interdite ; infrastructures de services publics et aires de stationnement admises sous la cote d'implantation par nécessité technique, économique ou environnementale, à vulnérabilité restreinte (art. III.3.1 et III.3.2)",
        "Voiries de desserte et accès": "Voies d'accès publiques ou privées admises si leurs sections submersibles résistent à la crue de référence et sont protégées contre l'érosion, ou jouent un rôle de digue de ralentissement dynamique ; voiries nouvelles avec moyens de réduction de l'impact de l'imperméabilisation (art. III.3.2)",
        "Clôtures": "Sans mur-bahut (art. III.3.2)",
        "Mobilier urbain": `Arrimé ou scellé ; ${CITERNES_EVENT} (art. III.3.2)`,
        "Zone refuge": "Issue de secours accessible en permanence ; construction existante : zone refuge au moins à la cote d'implantation (art. III.3.2 et IV.1)",
        "Établissements recevant du public": "Création ou extension des établissements sensibles listés interdite ; établissements existants : information, alerte, évacuation et mise en sécurité dans un délai de 2 ans (art. III.3.1 et IV.1)",
      },
      obligations: [
        "Le premier niveau aménageable et les plates-formes des installations seront calés au moins à la cote d'implantation, terrain naturel + 0,5 m (art. II.1 et III.3.2)",
        "La construction et les exhaussements de sol faisant obstacle à l'écoulement seront limités à 30 % de la partie inondable de l'unité foncière (art. III.3.2)",
        "Les fondations seront adaptées aux efforts prévisibles et aux affouillements (art. III.3.2)",
        "Les entrées seront aménagées sur les façades les moins exposées et une issue de secours sera accessible en permanence (art. III.3.2)",
        PIECES("art. II.2"),
        "Les clôtures seront édifiées sans mur-bahut (art. III.3.2)",
        RESEAUX("art. III.3.2"),
        PLUIE("art. II.3 et III.3.2"),
        PLAN_3D,
        ...LEVENS_EXISTANT,
      ],
    },
    VEV: {
      famille: "B",
      sens: "risque modéré d'inondation par venues d'eaux de versant ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": `Création ou extension d'activités stockant ou produisant des matières polluantes ou dangereuses, sauf services publics (étanchéité jusqu'à 0,50 m au-dessus de la cote de référence, fondations non affouillables, emprise de 50 %) ; sous-sols et parkings souterrains ; stockage de corps flottants sous la cote de référence sans dispositif empêchant leur transport ; constructions nouvelles ne tenant pas compte du risque d'inondation par ruissellement pluvial ; création ou extension d'${LEVENS_ERP} (art. III.4.1 et III.4.3)`,
        "Emprise au sol": "Constructions, installations et exhaussements de sol (accès, parkings) faisant obstacle à l'écoulement limités à 50 % de la partie inondable de l'unité foncière, pour les projets nouveaux comme pour les extensions ; serres agricoles 60 % (art. III.4.2 et III.4.4)",
        "Cote d'implantation": `Projets nouveaux : premier niveau aménageable et plates-formes des installations (aires de stationnement) au moins à ${LEVENS_COTE}, infrastructures et ouvrages techniques de services publics admis en dessous par nécessité impérative sans occupation permanente, plages de piscines et bassins admises en dessous avec une signalétique ; extensions : cote d'implantation respectée, sauf aires de sport, de plein air et de loisirs, équipements techniques de services publics et serres ; changement de destination : premier niveau au-dessus de la cote, en dessous par nécessité technique ou environnementale avec ouvertures étanches (art. II.1, III.4.2 et III.4.4)`,
        "Parkings souterrains": "Sous-sols et parkings souterrains interdits ; aménagement des sous-sols ou locaux existants sous la cote d'implantation admis s'ils sont étanches jusqu'à cette cote, avec façades résistant à 20 kPa (art. III.4.1, III.4.2 et III.4.3)",
        "Remblais": "Strictement limités aux constructions et installations autorisées, à 4 m au moins des limites de l'unité foncière ; comblements de nivellement jusqu'à la cote des terrains limitrophes ; levé topographique en 3 dimensions avant et après travaux (art. III.4.4)",
        "Voiries de desserte et accès": "Au-dessus de la cote d'implantation, sans obstacle à l'écoulement, en dessous par nécessité technique ou environnementale ; voiries nouvelles avec moyens de réduction de l'impact de l'imperméabilisation (art. III.4.2 et III.4.4)",
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues ; murets de ceinture des habitations existantes jusqu'à la cote de référence + 20 cm, sur 50 % au plus de la partie inondable de l'unité foncière (art. III.4.2 et III.4.4)",
        "Mobilier urbain": "Arrimé ou scellé ; citernes et cuves enterrées ou non arrimées et étanchéifiées (art. III.4.2 et III.4.4)",
        "Zone refuge": "Issue de secours accessible en permanence ; construction existante : zone refuge au moins à la cote d'implantation (art. III.4.4 et IV.1)",
        "Établissements recevant du public": "Création ou extension des établissements sensibles listés interdite ; établissements existants : information, alerte, évacuation et mise en sécurité dans un délai de 2 ans (art. III.4.1, III.4.3 et IV.1)",
        "Espaces verts": "Plantations d'arbres avec des intervalles d'au moins 5 m perpendiculairement au courant (art. III.4.2 et III.4.4)",
      },
      obligations: [
        "Tout projet sera précédé d'une étude géologique, hydrogéologique et géotechnique précisant les ouvrages de drainage et de rétention des venues d'eaux du versant et le dimensionnement des ouvrages hydrauliques (art. III.4.2 et III.4.4)",
        "Le premier niveau aménageable et les plates-formes des installations nouvelles seront calés au moins à la cote d'implantation, terrain naturel + 0,5 m (art. II.1 et III.4.4)",
        "Les constructions, installations et exhaussements de sol faisant obstacle à l'écoulement seront limités à 50 % de la partie inondable de l'unité foncière (art. III.4.2 et III.4.4)",
        "Les extensions seront orientées dans le sens du plus grand écoulement (art. III.4.2)",
        "Les fondations seront adaptées aux efforts prévisibles et aux affouillements (art. III.4.4)",
        "Les entrées seront aménagées sur les façades les moins exposées et une issue de secours sera accessible en permanence (art. III.4.4)",
        "Les remblais seront limités aux constructions et installations autorisées, à 4 m au moins des limites de l'unité foncière, et la demande comportera un levé topographique en 3 dimensions avant et après travaux (art. III.4.4)",
        RESEAUX("art. III.4.4"),
        PLUIE("art. II.3 et III.4.4"),
        PLAN_3D,
        ...LEVENS_EXISTANT,
      ],
    },
    PA: {
      famille: "PA",
      sens: "zone de production ou d'aggravation de l'aléa, où se produisent des ruissellements importants et où l'aménagement peut accroître le risque ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": "Constructions nouvelles ne tenant pas compte du risque d'inondation par ruissellement pluvial ; stockage de produits polluants et flottants à réaliser à l'intérieur des bâtiments (art. III.5.1)",
        "Voiries de desserte et accès": "Constructions, parkings et voiries admis s'ils sont dotés de moyens de collecte, d'infiltration ou de rétention des eaux pluviales dimensionnés pour la pluie de référence ; voiries nouvelles avec moyens de réduction de l'impact de l'imperméabilisation (art. II.3 et III.5.2)",
      },
      obligations: [
        PLUIE("art. II.3 et III.5.2"),
        "Les produits polluants et flottants seront stockés à l'intérieur des bâtiments (art. III.5.1)",
      ],
    },
  },
};

// PPR d'inondation de La Trinité (règlement d'août 1999, volet inondations d'un PPR multiphénomènes, prescrit
// comme PER le 31 décembre 1985) : pas d'arrêté dans le corpus, date lue sur la page de garde.
const LT_COTE = "cote de référence NGF de la crue, interpolée entre les cotes voisines (vallons non rattachés au NGF : terrain naturel + 1 m), augmentée de 0,20 m pour les Paillons et de 0,50 m pour les autres cours d'eau";
const LT_EXISTANT = [
  "Dans un délai de 5 ans, toute construction existante sera dotée d'une zone refuge de capacité correspondant à l'occupation des locaux, au moins à la cote d'implantation ; en zone urbaine dense, en cas d'impossibilité technique, les ouvertures situées sous cette cote seront équipées de dispositifs étanches (art. IV.1)",
  "Dans un délai de 5 ans, les parkings collectifs existants en sous-sol seront mis en sécurité (portes étanches, systèmes d'alerte) (art. IV.1)",
  "Dans un délai de 5 ans, tout bâtiment ou installation désaffecté sera démoli et ses matériaux évacués, les objets non arrimés et matériaux flottants enlevés, les serres, citernes, cuves et le mobilier urbain arrimés (art. IV.1)",
  "Dans un délai de 2 ans, les dépôts existants d'objets ou de produits dangereux ou polluants seront protégés (art. IV.1)",
  "Les riverains assureront un entretien semestriel des lits des cours d'eau et vallons, notamment après chaque crue (art. IV.1)",
];
const LA_TRINITE = {
  id: "LT_IN_1985",
  nom: "Plan de prévention des risques naturels prévisibles d'inondation de La Trinité",
  nomCourt: "PPR inondation de La Trinité",
  approbation: "approuvé le 17 novembre 1999",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/28097/229870/file/Reglement.pdf",
  sujets: SUJETS,
  familles: { R: { libelle: "zone rouge", dispositions: {} }, B: { libelle: "zone bleue", dispositions: {} } },
  zones: {
    R: {
      famille: "R",
      sens: "risque fort d'inondation (hauteurs d'eau, vitesses d'écoulement, conditions hydrodynamiques, enclavement), y compris les lits mineurs des vallons et canaux non délimités au plan, avec 3 m de recul depuis les crêtes de berges (art. I.2) ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous travaux, ouvrages, exhaussements de sol, aires de stationnement, aménagements et constructions, et la reconstruction après une crue ; seuls sont admis l'entretien, les ouvrages réduisant le risque, les réparations de façades sinistrées à 10 % au plus par une crue, la reconstruction après un sinistre autre qu'une crue, les changements de destination et surélévations sans hausse significative des personnes exposées, les extensions agricoles, les serres, clôtures, carrières hors du lit mineur sans installations fixes ni stockage ou traitement de matériaux, murets de ceinture, aires de plein air, piscines et bassins, infrastructures publiques de transport, réseaux, citernes, mobilier urbain, comblements agricoles, plantations (art. III.1 et III.2)",
        "Emprise au sol": "Extensions de bâtiments agricoles limitées à 30 % de la superficie du bâtiment existant à l'approbation, sans modifier l'écoulement principal ; serres agricoles sans exhaussement limitées à 60 % de la partie inondable de l'unité foncière (art. III.2)",
        "Cote d'implantation": `Cote d'implantation : ${LT_COTE} (art. II.1 et II.2)`,
        "Parkings souterrains": "Aires de stationnement interdites (art. III.1)",
        "Remblais": "Exhaussements de sol interdits ; comblements liés aux activités agricoles admis jusqu'à la cote des terrains naturels limitrophes ; équipements de type golf : exhaussements compensés par des affouillements, hors des axes d'écoulement préférentiels (art. III.1 et III.2)",
        "Voiries de desserte et accès": "Infrastructures publiques de transport au-dessus de la cote de référence, en dessous par nécessité technique, économique ou environnementale, avec des transparences suffisantes (art. III.2)",
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues ; murets de ceinture des habitations existantes jusqu'à la cote de référence + 20 cm, sur 30 % au plus de la partie inondable de l'unité foncière (art. III.2)",
        "Mobilier urbain": "Arrimé ou scellé ; citernes et cuves arrimées et étanchéifiées (art. III.2)",
        "Zone refuge": "Locaux sanitaires ou techniques des aires de plein air, de sport ou de loisirs : aire de refuge au-dessus de la cote de référence ; construction existante : zone refuge au moins à la cote d'implantation dans les 5 ans (art. III.2 et IV.1)",
        "Espaces verts": "Aires de plein air, de sport, de loisirs ou d'espace vert sans exhaussement de sol ; arbres plantés avec des intervalles d'au moins 5 m perpendiculairement au courant (art. III.2)",
      },
      obligations: [
        "Aucune construction nouvelle hors des exceptions de la zone rouge ne sera réalisée (art. III.1)",
        "Une aire de plein air ne comportera que ses locaux sanitaires ou techniques, dotés d'une aire de refuge au-dessus de la cote de référence (art. III.2)",
        "Les serres seront arrimées, orientées dans le sens du plus grand écoulement et équipées d'extrémités amovibles (art. III.2)",
        "Les piscines et bassins seront réalisés sans exhaussement de sol et équipés d'une signalétique permettant leur localisation en cas de crue (art. III.2)",
        "Les réseaux techniques seront mis hors d'eau ou étanchéifiés et protégés contre les affouillements ; les réseaux d'assainissement seront étanches, équipés de clapets anti-retour et protégés contre les affouillements (art. III.2)",
        ...LT_EXISTANT,
      ],
    },
    B: {
      famille: "B",
      sens: "risque modéré d'inondation ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": "Création ou extension d'activités stockant ou produisant des matières polluantes ou dangereuses, sauf services publics (étanchéité jusqu'à 1,50 m au-dessus de la cote de référence, emprise de 30 %) ; établissements recevant du public de 1re à 4e catégorie, sauf plein air ; crèches, jardins d'enfants, haltes-garderies, écoles maternelles et primaires ; parcs résidentiels de loisirs ; campings et caravanings, y compris l'extension des terrains existants (art. III.3 et III.5)",
        "Emprise au sol": "Constructions, installations et exhaussements de sol (accès, parkings) faisant obstacle à l'écoulement limités à 30 % de la partie inondable de l'unité foncière, répartis par zone du PAZ en ZAC ; serres sous la cote d'implantation 60 % ; en zone urbaine dense à front continu, sans autre implantation possible ou pour l'accessibilité des personnes à mobilité réduite, constructions et extensions admises sans limitation d'emprise (art. III.4 et III.6)",
        "Cote d'implantation": `Premier niveau aménageable et plates-formes des installations (aires de stationnement) au moins à la cote d'implantation : ${LT_COTE}, sauf aires de sport, de plein air, de loisirs et serres ; équipements techniques de services publics admis en dessous sans occupation permanente ; en zone urbaine dense, constructions et extensions admises sous la cote avec ouvertures étanches et aires de refuge (art. II.2, III.4 et III.6)`,
        "Parkings souterrains": "Aménagement des sous-sols ou locaux existants sous la cote d'implantation admis s'ils sont étanches jusqu'à cette cote ; en zone urbaine dense, constructions à usage de stationnement sous la cote avec portes étanches ou seuil d'accès hors d'eau et système d'alarme (art. III.4 et III.6)",
        "Remblais": "Strictement limités aux constructions et installations autorisées, à 4 m au moins des limites de l'unité foncière ; comblements de nivellement jusqu'à la cote des terrains naturels limitrophes (art. III.6)",
        "Voiries de desserte et accès": "Voiries de desserte et accès à créer au-dessus de la cote de référence, avec ouvrages de transparence hydraulique ; infrastructures publiques de transport au-dessus de la cote de référence, en dessous par nécessité technique, économique ou environnementale, avec des transparences suffisantes, et leurs aires de stationnement au-dessus de la cote d'implantation ; élargissement des voies et accès existants admis sous la cote (art. III.4 et III.6)",
        "Clôtures": "Sans mur-bahut, assurant le libre écoulement des crues ; murets de ceinture des habitations existantes jusqu'à la cote de référence + 20 cm, sur 30 % au plus de la partie inondable de l'unité foncière (art. III.4 et III.6)",
        "Mobilier urbain": "Arrimé ou scellé ; citernes et cuves enterrées ou non arrimées et étanchéifiées (art. III.6)",
        "Zone refuge": "En zone urbaine dense, aires de refuge de capacité correspondant à l'occupation des locaux, au moins à la cote d'implantation (pour les extensions, lorsque c'est techniquement possible) (art. III.4 et III.6)",
        "Établissements recevant du public": "De 1re à 4e catégorie interdits, sauf établissements essentiellement de plein air, avec prescriptions d'information, d'alerte et d'évacuation ; crèches, jardins d'enfants, haltes-garderies, écoles maternelles et primaires interdits (art. III.5)",
        "Espaces verts": "Arbres plantés avec des intervalles d'au moins 5 m perpendiculairement au courant (art. III.6)",
      },
      obligations: [
        "Le premier niveau aménageable et les plates-formes des installations seront calés au moins à la cote d'implantation : cote de référence + 0,20 m pour les Paillons, + 0,50 m pour les autres cours d'eau (art. II.2 et III.6)",
        "La demande d'autorisation comportera un plan en 3 dimensions coté en NGF montrant les cotes d'implantation sur les coupes et les façades (art. II.3)",
        "Les constructions, installations et exhaussements de sol faisant obstacle à l'écoulement seront limités à 30 % de la partie inondable de l'unité foncière (art. III.4 et III.6)",
        "Les remblais seront limités aux constructions et installations autorisées, à 4 m au moins des limites de l'unité foncière (art. III.6)",
        "En zone urbaine dense, une construction admise sous la cote d'implantation aura des ouvertures étanches et des aires de refuge au moins à cette cote ; un parc de stationnement sera équipé de portes étanches ou d'un seuil hors d'eau et d'un système d'alarme (art. III.4 et III.6)",
        "Un établissement de plein air admis sera accompagné de prescriptions d'information, d'alerte et d'évacuation des personnes (art. III.5)",
        "Les plages des piscines et bassins établies sous la cote d'implantation seront équipées d'une signalétique permettant leur localisation en cas de crue (art. III.6)",
        "Les réseaux techniques seront mis hors d'eau ou étanchéifiés et protégés contre les affouillements ; les réseaux d'assainissement seront étanches, équipés de clapets anti-retour et protégés contre les affouillements ; les citernes et cuves seront arrimées et le mobilier urbain scellé (art. III.6)",
        ...LT_EXISTANT,
      ],
    },
  },
};

// PPR relatif aux crues torrentielles et aux inondations de Saint-Dalmas-le-Selvage (village, hameaux du Pra et
// de Bousiéyas), volet du PPR approuvé en 2006 avec les avalanches. Zone de danger (rouge, chap. 1) et zone de
// précaution (bleue, règlement T, chap. 2). Une partie du texte n'existe que dans une couche de police décalée
// (surélévations et constructions agricoles en zone rouge, une partie des établissements interdits en zone
// bleue) : lue après décodage. L'arrêté du corpus n'a pas sa date de signature : date de la page de garde.
const SD_COTE = "terrain naturel + 0,5 m (terrain environnant dans les petits thalwegs et cuvettes)";
const SAINT_DALMAS = {
  id: "SD_IN_2002",
  nom: "Plan de prévention des risques naturels prévisibles relatif aux crues torrentielles et aux inondations de Saint-Dalmas-le-Selvage",
  nomCourt: "PPR inondation de Saint-Dalmas-le-Selvage",
  approbation: "approuvé le 16 janvier 2006",
  lien: "https://www.alpes-maritimes.gouv.fr/contenu/telechargement/27519/226291/file/Reglement.pdf",
  sujets: SUJETS,
  familles: { R: { libelle: "zone de danger (zone rouge)", dispositions: {} }, B: { libelle: "zone de précaution (zone bleue)", dispositions: {} } },
  zones: {
    R: {
      famille: "R",
      sens: "risque fort : zone de danger, aléa élevé ou moyen de crues torrentielles (hauteur d'eau, vitesse d'écoulement, attaque des berges, transport solide, divagation torrentielle), y compris, pour certains vallons, une marge de recul de 3 m depuis le sommet des crêtes de berges (art. I.2) ; inconstructible sauf exceptions",
      dispositions: {
        "Nouveaux projets interdits": "Tous ouvrages, constructions, travaux, aménagements et installations, déblais et remblais, dépôts de matériaux non ou difficilement déplaçables, stockage de produits polluants, dangereux, flottants ou vulnérables ; reconstruction après destruction par une crue ; sous-sols ; seuls sont admis, sans aggraver les risques ni augmenter significativement le nombre de personnes exposées : travaux réduisant les risques, entretien des bâtiments existants, extensions du premier niveau aménageable limitées à 15 m² de surface hors œuvre nette, surélévations, changements de destination hors ERP de types J, R, S et U, réparations de façades sinistrées par une crue, reconstruction après un sinistre autre qu'une crue ; sans occupation humaine permanente : annexes d'habitation (garages, bassins, piscines), constructions agricoles, forestières ou piscicoles, carrières dont l'étude d'impact intègre les risques ; accès aux bâtiments existants, terrains de sport ou de loisirs, infrastructures de services publics et aires de stationnement, réseaux (art. III.1.1 et III.1.2)",
        "Emprise au sol": "Extensions du premier niveau aménageable limitées à 15 m² de surface hors œuvre nette, sans modifier l'écoulement principal des crues (art. III.1.2)",
        "Cote d'implantation": `Cote d'implantation : ${SD_COTE} ; extensions du premier niveau et reconstructions à cette cote ; changement de destination : surélévation du plancher recommandée (art. II.1 et III.1.2)`,
        "Parkings souterrains": "Sous-sols interdits ; infrastructures de services publics et aires de stationnement au-dessus de la cote d'implantation, en dessous par nécessité technique, économique ou environnementale, à vulnérabilité restreinte (art. III.1.1 et III.1.2)",
        "Remblais": "Déblais et remblais de tout volume interdits (art. III.1.1)",
        "Voiries de desserte et accès": "Accès aux bâtiments existants sans aggraver les risques ni faire obstacle à l'écoulement ; infrastructures de services publics au-dessus de la cote d'implantation, en dessous par nécessité, à vulnérabilité restreinte et adaptées au phénomène (ouvrages de franchissement, ponts) (art. III.1.2)",
        "Mobilier urbain": "Serres, citernes, cuves et mobilier urbain existants arrimés (art. IV.1)",
        "Zone refuge": `Aménagement de ${SPORT_REFUGE} ; construction existante : zone refuge à la capacité des locaux, au moins à la cote d'implantation (art. III.1.2 et IV.1)`,
        "Établissements recevant du public": "Changement de destination vers un ERP de type J, R, S ou U interdit, quelle que soit la catégorie (art. III.1.2)",
      },
      obligations: [
        "Aucune construction nouvelle hors des exceptions de la zone de danger ne sera réalisée, ni aucun sous-sol (art. III.1.1)",
        "Une extension du premier niveau aménageable respectera la cote d'implantation, terrain naturel + 0,5 m, et ses façades exposées résisteront à des surpressions de 20 kPa (art. II.1 et III.1.2)",
        "Une reconstruction admise aura son premier niveau aménageable à la cote d'implantation (art. II.1 et III.1.2)",
        "Un terrain de sport ou de loisirs disposera d'une aire de refuge au-dessus de la cote d'implantation et d'un plan d'alerte et d'évacuation (art. III.1.2)",
        RESEAUX("art. III.1.2"),
        REFUGE_EXISTANT("art. IV.1"),
        ENLEVEMENT("art. IV.1"),
      ],
    },
    B: {
      famille: "B",
      sens: "risque modéré : zone de précaution, aléa faible de crue des torrents (règlement T) ; constructible sous prescriptions",
      dispositions: {
        "Nouveaux projets interdits": `Création ou extension d'activités stockant ou produisant des matières polluantes ou dangereuses, sauf services publics (étanchéité jusqu'à 1,5 m au-dessus de la cote d'implantation, emprise de 30 %, façades exposées renforcées sur 1 m contre 20 kPa, fondations non affouillables) ; stockage de corps flottants sous la cote d'implantation sans dispositif empêchant leur transport ; sous-sols ; création ou extension d'${ERP_SENSIBLES}, établissements scolaires, ${ERP_FIN} (art. III.2.1)`,
        "Emprise au sol": "Construction et exhaussements de sol (accès, parkings) faisant obstacle à l'écoulement limités à 30 % de la partie inondable de l'unité foncière (art. III.2.2)",
        "Cote d'implantation": `Premier niveau aménageable et plates-formes des installations (aires de stationnement) au moins à ${SD_COTE} ; admis en dessous : infrastructures de services publics et aires de stationnement par nécessité, terrains de sport ou de loisirs, serres agricoles orientées dans le sens de l'écoulement, arrimées et à extrémités amovibles, élargissement des voies, extensions d'équipements techniques de services publics sans occupation permanente, équipements sensibles hors d'eau et façades résistant à 20 kPa jusqu'à la cote, citernes, mobilier urbain (art. II.1 et III.2.2)`,
        "Parkings souterrains": "Sous-sols interdits ; infrastructures de services publics et aires de stationnement admises sous la cote d'implantation par nécessité technique, économique ou environnementale, à vulnérabilité restreinte (art. III.2.1 et III.2.2)",
        "Voiries de desserte et accès": "Élargissement des voies et accès existants admis sous la cote d'implantation ; infrastructures de services publics admises en dessous par nécessité, adaptées au phénomène (art. III.2.2)",
        "Clôtures": "Sans mur-bahut (art. III.2.2)",
        "Mobilier urbain": `Arrimé ou scellé ; ${CITERNES_EVENT} (art. III.2.2)`,
        "Zone refuge": `Aménagement de ${SPORT_REFUGE} ; issue de secours accessible en permanence ; construction existante : zone refuge au moins à la cote d'implantation (art. III.2.2 et IV.1)`,
        "Établissements recevant du public": "Création ou extension des établissements sensibles listés interdite (art. III.2.1)",
      },
      obligations: [
        "Le premier niveau aménageable et les plates-formes des installations seront calés au moins à la cote d'implantation, terrain naturel + 0,5 m (art. II.1 et III.2.2)",
        "La construction et les exhaussements de sol faisant obstacle à l'écoulement seront limités à 30 % de la partie inondable de l'unité foncière (art. III.2.2)",
        "La façade exposée au sens d'écoulement de l'eau sera rendue aveugle et renforcée sur sa totalité (art. III.2.2)",
        FACADES_T("art. III.2.2"),
        ENTREES_T("art. III.2.2"),
        PIECES("art. II.2"),
        "Les clôtures seront édifiées sans mur-bahut (art. III.2.2)",
        RESEAUX("art. III.2.2"),
        REFUGE_EXISTANT("art. IV.1"),
        ENLEVEMENT("art. IV.1"),
      ],
    },
    NR: BLANCHE,
  },
};

/** Fiches de ce lot, par identifiant ID_GASPAR du service PPR de la Métropole. */
export const FICHES = [ISOLA, LEVENS, LA_TRINITE, SAINT_DALMAS];
