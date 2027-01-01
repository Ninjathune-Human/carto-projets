// Dispositions de la note d'enjeux : pour chaque type de contrainte (app/patrimoine.js, app/servitudes.js,
// app/risques.js, app/nature.js, app/pollutions.js), l'obligation qui en découle, écrite au futur et sans point final (la note
// ponctue ses listes). La fiche du point touché garde le texte court `contrainte` de ces modules. Citations
// sous une seule forme : « C. urb., art. L. 112-12 », « C. env., art. L. 414-4 », « CSP, art. R. 1333-33 », « loi ELAN, art. 68 ».

const LIGNE = "Le projet respectera les servitudes d'appui, de passage et d'élagage au profit de l'exploitant (RTE ou Enedis) ; une DT-DICT sera déposée avant travaux et les distances de sécurité aux conducteurs seront tenues";
const CAPTAGE = "Les travaux, activités, dépôts et constructions respecteront les interdictions et les prescriptions de l'arrêté de DUP du captage, selon le périmètre de protection concerné";
const PPR = "Le projet respectera le règlement du plan applicable à sa zone ; le zonage détaillé figure dans le document du PPR";
const ELAN = "Une étude géotechnique préalable sera fournie pour la vente d'un terrain constructible ; une maison individuelle fera l'objet d'une étude géotechnique de conception ou de dispositions constructives (loi ELAN, art. 68)";
const PARASISMIQUE_II = "Les bâtiments neufs de catégorie d'importance II à IV, maisons individuelles comprises, respecteront les règles parasismiques (arrêté du 22 octobre 2010)";
const PARASISMIQUE_III = "Les bâtiments neufs de catégorie d'importance III et IV respecteront les règles parasismiques (arrêté du 22 octobre 2010)";
const PEB_FORT = "Aucun logement nouveau ne sera créé, hors exceptions prévues par le texte, dont les logements nécessaires à l'activité aéronautique ou liés à elle (zone de bruit fort ; C. urb., art. L. 112-10)";
const INCIDENCES = "Une évaluation des incidences Natura 2000 sera produite si le projet figure sur les listes nationale ou locales (C. env., art. L. 414-4)";
const INVENTAIRE = "L'inventaire, sans portée réglementaire directe, sera pris en compte, le cas échéant, dans l'étude d'impact du projet";
const TRAME = "Le projet prendra en compte la trame verte et bleue de la Métropole";
const TVB = "Les murs et clôtures laisseront passer la petite faune, murs-bahuts de 0,50 m au plus, et les plantations excluront les espèces envahissantes (PLUm, dispositions générales)";
const TVB_CORRIDOR = "Le projet démontrera par une analyse conclusive qu'il préserve la fonctionnalité du corridor écologique, faute de quoi le corridor et sa bande de 50 m de part et d'autre resteront inconstructibles";
const ABF = "l'accord de l'ABF sera requis dans la plupart des cas";
const SEVESO = "Les zones d'effets de l'établissement Seveso seront vérifiées auprès de la DREAL (plan de prévention des risques technologiques ou porter à connaissance)";
const ICPE = "Les dangers et les nuisances des installations classées relevées (bruit, trafic, rejets) seront pris en compte dans la conception du projet";
// Carte de bruit non opposable : seul le classement sonore des voies fixe un isolement.
const BRUIT_VOIES = "Le bruit des voies sera pris en compte dans l'implantation des bâtiments et l'isolement des façades ; le classement sonore des voies (arrêté préfectoral ; C. env., art. L. 571-10) sera consulté pour l'isolement acoustique minimal des logements, des établissements d'enseignement et de santé et des hôtels";
const BRUIT_INDUSTRIE = "Le bruit des activités industrielles sera pris en compte dans l'implantation des bâtiments et l'isolement des façades";
const ETUDE_ACOUSTIQUE = " ; une étude acoustique est conseillée";
const RADON = "des dispositions constructives limitant l'entrée du radon sont recommandées (étanchéité du plancher bas, ventilation)";

/** Disposition par type de contrainte. */
export const DISPOSITIONS = {
  // Patrimoine
  "mh-classe": "Les travaux seront soumis à l'autorisation du préfet de région",
  "mh-inscrit": "Toute modification sera déclarée au préfet de région quatre mois avant les travaux",
  "mh": "Les travaux seront soumis à autorisation ou à déclaration auprès du préfet de région",
  "abords": "Les travaux seront soumis à l'accord de l'ABF en cas de covisibilité avec le monument (rayon de 500 m)",
  "abords-pda": "Les travaux seront soumis à l'accord de l'ABF, sans condition de covisibilité",
  "site-classe": "Les travaux feront l'objet d'une autorisation spéciale, jamais tacite",
  "site-inscrit": "Les travaux seront déclarés quatre mois à l'avance, avec avis simple de l'ABF (accord pour une démolition)",
  "site": "Les travaux seront soumis à déclaration ou à autorisation, avec avis de l'ABF",
  "psmv": `Le projet respectera le règlement du PSMV ; ${ABF}`,
  "pss": `Le projet respectera le règlement du secteur sauvegardé ; ${ABF}`,
  "secteur-avap": `Le projet respectera le règlement de l'AVAP ; ${ABF}`,
  "spr": `Le projet respectera le règlement du site patrimonial remarquable ; ${ABF}`,
  // Servitudes
  "ligne-aerienne": LIGNE, "ligne-souterraine": LIGNE, "ligne": LIGNE, "zone-ligne": LIGNE,
  "pt1": "Le projet ne produira ni ne propagera de perturbations électromagnétiques gênant le centre ; en zone de garde, le matériel électrique sera soumis à autorisation",
  "pt2": "La hauteur des constructions et des obstacles respectera la limite fixée dans la zone ; les ouvrages métalliques et les plans d'eau suivront la réglementation de la servitude",
  "canalisation-gaz": "Aucune construction ni plantation ne sera implantée dans la bande non aedificandi et non sylvandi de la canalisation ; l'exploitant sera consulté avant tout projet et une DT-DICT déposée avant travaux",
  "zone-gaz": "Le projet fera l'objet d'une demande de renseignements auprès de l'exploitant ; les zones d'effets (I1) peuvent interdire certains ERP et IGH",
  "t5": "La hauteur des constructions, des plantations et des obstacles respectera le plan de servitudes aéronautiques ; l'avis de l'aviation civile sera recueilli",
  "t4": "Les obstacles désignés par l'aviation civile seront balisés",
  "t1": "Les constructions respecteront les distances minimales à la voie ferrée (2 m de son emprise, 3 m d'un ouvrage d'art souterrain, 6 m d'un ouvrage d'art aérien ; C. transp., art. L. 2231-4 et R. 2231-4), les terrassements, excavations et fondations celles des articles L. 2231-5 et R. 2231-5 ; SNCF Réseau sera informé du projet dans les cas prévus par l'article L. 2231-7",
  "captage-rapproche": CAPTAGE, "captage-eloigne": CAPTAGE, "captage": CAPTAGE,
  "ppri-rouge": PPR, "ppri-bleue": PPR, "ppri": PPR, "vallon": PPR,
  "pac-digues-var": "Le projet respectera les prescriptions du cahier de recommandations joint au porter-à-connaissance de l'État, à confirmer auprès de la DDTM",
  "pprmvt-rouge": PPR, "pprmvt-bleue": PPR, "pprmvt": PPR,
  "ppra-rouge": PPR, "ppra-bleue": PPR, "ppra": PPR,
  "pprif-rouge": PPR, "pprif-bleue": PPR, "pprif": PPR,
  "pprt-rouge": PPR, "pprt-bleue": PPR, "pprt": PPR,
  "pprsismique": "Le projet respectera les règles de construction parasismique du plan applicables à sa zone (B0 à B4)",
  // Risques et bruit
  "argiles-forte": ELAN, "argiles-moyenne": ELAN,
  "argiles-faible": "Des dispositions constructives adaptées au retrait-gonflement des argiles sont recommandées, sans obligation au titre de la loi ELAN",
  "argiles": "L'exposition au retrait-gonflement des argiles sera vérifiée sur Géorisques",
  "cavite": "L'étude de sol du projet prendra en compte la possibilité d'un vide souterrain",
  "mvt": "L'étude de sol du projet prendra en compte l'instabilité possible du terrain",
  "sismicite-5": PARASISMIQUE_II, "sismicite-4": PARASISMIQUE_II, "sismicite-3": PARASISMIQUE_II, "sismicite-2": PARASISMIQUE_III,
  "sismicite-1": "Aucune règle parasismique ne s'impose aux bâtiments à risque normal",
  "peb-a": PEB_FORT, "peb-b": PEB_FORT,
  "peb-c": "Les constructions individuelles non groupées ne seront admises que dans les secteurs déjà urbanisés et desservis, sans forte hausse de la capacité d'accueil (C. urb., art. L. 112-10)",
  "peb-d": "Les constructions recevront une isolation acoustique renforcée (C. urb., art. L. 112-12)",
  "peb": "Le projet respectera les règles du plan d'exposition au bruit propres à sa zone (C. urb., art. L. 112-10)",
  "submersion": "Le projet tiendra compte du porter-à-connaissance de l'État : il pourra être refusé ou soumis à prescriptions selon le niveau marin (C. urb., art. R. 111-2)",
  // Pollutions et risques industriels
  "icpe-seveso-haut": SEVESO, "icpe-seveso-bas": SEVESO, "icpe-autorisation": ICPE, "icpe-enregistrement": ICPE,
  "sis": "Sur un terrain compris dans le secteur d'information sur les sols, une étude de sols sera réalisée et l'attestation d'un bureau d'études certifié sera jointe à la demande de permis (C. env., art. L. 556-2)",
  "sup-sols": "Les restrictions d'usage de la servitude d'utilité publique seront respectées sur les terrains qu'elle grève",
  "site-pollue": "L'état des sols sera vérifié sur la fiche du site suivi par l'administration ; un diagnostic de pollution sera réalisé si le projet le touche",
  "casias": "Un diagnostic de pollution des sols est conseillé si le projet touche l'ancien site industriel ou de service, ou en change l'usage",
  "radon-3": `Le radon sera mesuré dans les établissements recevant du public concernés (CSP, art. D. 1333-32 et R. 1333-33) ; ${RADON}`,
  "radon-2": `${RADON[0].toUpperCase()}${RADON.slice(1)}`,
  "bruit-route-limite": BRUIT_VOIES + ETUDE_ACOUSTIQUE, "bruit-route": BRUIT_VOIES,
  "bruit-fer-limite": BRUIT_VOIES + ETUDE_ACOUSTIQUE, "bruit-fer": BRUIT_VOIES,
  "bruit-industrie-limite": BRUIT_INDUSTRIE + ETUDE_ACOUSTIQUE, "bruit-industrie": BRUIT_INDUSTRIE,
  // Milieux naturels
  "zsc": INCIDENCES, "zps": INCIDENCES,
  "znieff1": INVENTAIRE, "znieff2": INVENTAIRE,
  "reservoir-coeur": TRAME, "reservoir-elargi": TRAME, "corridor-conserver": TRAME, "corridor-restaurer": TRAME,
  "tvb-zone1": TVB, "tvb-zone2": TVB, "tvb-zone3": TVB, "tvb-zone4": TVB,
  "tvb-corridor": TVB_CORRIDOR, "tvb-bande-corridor": TVB_CORRIDOR,
  "tvb-zones-humides": "Aucune construction ni installation ne sera réalisée dans la zone humide, hors ouvrages admis par les dispositions générales du PLUm",
  "tvb-cours-eau": "Aucune construction, sous-sol, saillie ni clôture ne sera réalisé dans la marge de recul du cours d'eau, hors ouvrages admis par les dispositions générales du PLUm",
  "tvb-canaux": "Le canal ou le fossé restera à ciel ouvert, bordé d'une bande végétalisée en pleine terre de 2,5 m de chaque côté ou de 4 m d'un seul",
  "tvb-relais-paysager": "Les espaces boisés classés et éléments de paysage du relais paysager seront préservés selon leurs règles propres",
  "tvb-marin": "Le projet prendra en compte le réservoir de biodiversité marine",
  "tvb-autre": "La prescription de la carte de la trame verte et bleue du PLUm sera vérifiée",
};

/** Disposition d'un type de contrainte ; null pour un type inconnu. */
export function dispositionType(type) {
  return DISPOSITIONS[type] ?? null;
}
