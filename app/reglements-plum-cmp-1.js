// Règlement écrit du PLUm, lot 5 : spécificités locales des communes autres que Cagnes-sur-Mer pour les fiches
// de app/reglements-plum.js UAc, UBe, UCf, UDc, UDf, UDh (tome 1) et UEa, UEc, UEd, UEn, UEp, UEq, UFb2, UFb4,
// UFb7, UFc1, ULd, UMd (tome 2), rédigées comme les entrées `communes` des fiches (modèle : app/reglements.js).
// Cagnes-sur-Mer (06027) a déjà son entrée dans chaque fiche ; les règles des groupes de communes (Littoral,
// Moyen-Pays, Haut-Pays) restent dans la fiche de la sous-zone.

import {
  SOUTENEMENTS_TRANSPORT, EQUIPEMENTS_HORS_2_2,
} from "./reglements-plum-communs.js";

// Communes citées par ces chapitres (codes INSEE de corpus/plum/communes.txt).
const NOMS = {
  "06006": "Aspremont", "06011": "Beaulieu-sur-Mer", "06020": "La Bollène-Vésubie", "06021": "Bonson", "06025": "Le Broc",
  "06032": "Cap-d'Ail", "06033": "Carros", "06034": "Castagniers", "06046": "Colomars", "06059": "Èze", "06060": "Falicon",
  "06064": "Gattières", "06065": "La Gaude", "06066": "Gilette", "06075": "Levens", "06088": "Nice", "06103": "Roquebillière",
  "06109": "La Roquette-sur-Var", "06114": "Saint-André-de-la-Roche", "06117": "Saint-Blaise", "06120": "Saint-Étienne-de-Tinée",
  "06121": "Saint-Jean-Cap-Ferrat", "06122": "Saint-Jeannet", "06123": "Saint-Laurent-du-Var", "06126": "Saint-Martin-du-Var",
  "06127": "Saint-Martin-Vésubie", "06147": "Tourrette-Levens", "06149": "La Trinité", "06157": "Vence", "06159": "Villefranche-sur-Mer",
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

// Spécificités locales récurrentes.
const r151 = (art) => `par exception à l'article R. 151-21 du code de l'urbanisme, règle appliquée aux lots issus de divisions (art. ${art})`;
const frontale = (h) => `en outre, hauteur frontale limitée à ${h} m (art. 2.1.2)`;
const oFrontale = (h) => `La hauteur frontale des constructions ne dépassera pas ${h} m (art. 2.1.2)`;
const ACCOLEES = "annexes accolées à la construction principale, sauf impossibilité technique démontrée (art. 2.2.2)";
const O_ACCOLEES = "Les annexes seront accolées à la construction principale, sauf impossibilité technique démontrée (art. 2.2.2)";
const SOUTENEMENTS_TCSP = `${SOUTENEMENTS_TRANSPORT} et ses aménagements (art. 2.2.8)`;
const EIC_HORS_2_2 = `${EQUIPEMENTS_HORS_2_2} (art. 2.2)`;
const evPleineTerre = (p) => `${p} % au moins du terrain en espaces verts de pleine terre (art. 2.4)`;
const oEvPleineTerre = (p) => `${p} % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)`;
const ev = (p) => `${p} % au moins du terrain en espaces verts (art. 2.4)`;
const oEv = (p) => `${p} % au moins du terrain sera aménagé en espaces verts (art. 2.4)`;

// Nice.
const NICE_ENTREPOTS = "entrepôts non interdits, la liste de la zone les exceptant à Nice (art. 1.1.3)";
const NICE_COMMERCES = "commerces de détail sans limite de surface de plancher (art. 1.2.4)";
const NICE_T1_T2 = "opération de plus de 4 logements : 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const O_NICE_T1_T2 = "Une opération de plus de 4 logements comptera 40 % au plus de T1 et T2, dont 10 % au plus de T1, hors hébergement (art. 1.3.2)";
const NICE_ARBRES_TEXTE = "espaces verts de pleine terre plantés d'un arbre de force 20/25 par tranche de 70 m², toute tranche entamée de 50 m² au moins comptant, sur un espace garantissant leur développement pérenne, sauf impossibilité dûment démontrée";
const NICE_ARBRES = `${NICE_ARBRES_TEXTE} (art. 2.4)`;
const O_NICE_ARBRES = "Les espaces verts de pleine terre seront plantés d'un arbre de force 20/25 par tranche de 70 m² (art. 2.4)";
const ST_NICE_VELOS = "vélos : 1 place par habitation destinée à l'hébergement, 2 places par habitation destinée au logement (art. 2.5)";
const O_ST_NICE_VELOS = "Le projet comptera 2 places de stationnement vélo par logement et 1 par hébergement (art. 2.5)";
const NICE_MURS_BAHUTS = "murs-bahuts de 0,80 m au plus (art. 2.2.9)";
const NICE_MODENATURES = "modénatures et ornements des bâtiments existants reconstitués en l'état, sans atténuation ni suppression, sauf mise en cohérence à caractère historique ou architectural (art. 2.2.3)";
const NICE_PAILLON = "en plus des limites d'implantation graphiques, retrait des volumes destinés à l'habitat de 10 m en bordure de la pénétrante du Paillon et de l'autoroute A8, de 8 m en bordure de leurs bretelles d'accès et de 5 m en bordure de la voie Pierre Mathis et de ses accès, hors annexes des bâtiments d'habitation";
const O_NICE_PAILLON = "Les volumes destinés à l'habitat se tiendront à 10 m au moins de la pénétrante du Paillon et de l'A8, à 8 m de leurs bretelles et à 5 m de la voie Pierre Mathis, en plus des limites d'implantation graphiques (art. 2.1.3.1)";
const NICE_GRAPHIQUE = "implantation au droit ou en retrait des limites d'implantation et des marges de recul graphiques ; constructions repérées par une trame de cercles évidés : marge de recul réglementaire non graphique non appliquée, implantation en bordure de voie admise";
const NICE_CALCUL = "différence d'altitude entre le point le plus bas de la construction (terrain naturel ou excavé apparent après travaux, hors excavation de la rampe d'accès au sous-sol) et l'égout le plus élevé limitée à la hauteur maximale plus 2 m ; murs de soutènement exclus de ce calcul s'ils sont séparés du pied de la façade la plus basse d'une distance au moins égale à leur hauteur apparente, 6 m au moins, cet espace étant traité en espace vert de pleine terre ; murs en bordure des voies extérieures à l'unité foncière exclus";
const niceExistant = (h) => `constructions nouvelles de ${h} m à l'égout au plus ; surélévation de l'existant jusqu'à ${h} m à l'égout du toit projeté ; niveau habitable supplémentaire sur une construction existante admis jusqu'à ${h} m à l'égout du toit projeté, ou sans limite de hauteur s'il est compris dans le volume d'habitation existant`;
const NICE_DEPASSEMENTS = "dépassements admis : œuvres architecturales non habitables (monuments, clochers), équipements publics d'infrastructure, locaux techniques et industriels des administrations publiques, stades (tribunes et couverture), antennes et coupoles en toiture avec leurs armoires techniques, édicules techniques et d'accès jusqu'à 2,50 m au-dessus de l'égout, dispositifs d'énergie renouvelable ou de récupération d'eau jusqu'à 3,50 m au-dessus de l'égout ; travaux conservatoires, de sécurité, ascenseurs et mise en valeur admis sur la partie existante dépassant la hauteur";
// Objets exemptés en tête de liste, propres à chaque chapitre (UDc p. 406 ; UDf p. 443, UDh p. 476 ; UEa p. 26).
const niceDepassements = (objets) => NICE_DEPASSEMENTS.replace("œuvres architecturales non habitables (monuments, clochers), équipements publics d'infrastructure, locaux techniques et industriels des administrations publiques", objets);
const NICE_DEP_UDC = niceDepassements("locaux techniques et industriels des administrations publiques");
const NICE_DEP_UDF = niceDepassements("œuvres architecturales non habitables (monuments, clochers), locaux techniques et industriels des administrations publiques et privées");
const NICE_DEP_UEA = niceDepassements("œuvres architecturales non habitables (monuments, clochers), locaux techniques et industriels des administrations publiques");
const NICE_RECULS_VOIES ="dans les reculs induits : balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,50 m, marquises de 3,50 m, parties enterrées affectées au stationnement, aires et constructions de stationnement à 1 m au plus au-dessus du terrain naturel en contre-haut des voies ou, en contrebas, sans dépasser le niveau de la voie ni excaver de plus de 1 m, accès et dalles limités au strict minimum sans remettre en cause la dominante d'espaces verts, murs de soutènement de moins de 2 m (sans limite pour reconstituer le terrain ou réaliser les accès), bassins pluviaux enterrés, aires de conteneurs à ordures végétalisées, collecte pneumatique des déchets, travaux de mise en valeur des bâtiments protégés (art. L.151-19), escaliers de secours et ascenseurs sur l'existant, locaux techniques des administrations publiques, installations techniques des infrastructures existantes (extraction d'air, issues de secours), isolation thermique extérieure de 30 cm au plus, ouvrages de séparation, dispositifs enterrés de collecte des déchets";
const NICE_MARGES_VERTES = "dans les marges de recul en tireté vert du plan de zonage, dominante d'espace vert en pleine terre respectée";
const niceSurplombs = (infra) => `équipements publics admis en surplomb ou enjambement des voies, emprises et reculs induits, dans leur tréfonds ou sous les viaducs, points d'appui possibles dans les voies ; en surplomb des voies et emprises publiques : balcons et oriels à 5 m du sol au moins et de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,50 m, marquises de 3,50 m, travaux de mise en valeur des bâtiments protégés, ${infra}, éléments ponctuels d'architecture`;
const NICE_TREFONDS = "parcs de stationnement ouverts au public admis dans le tréfonds des voies et emprises publiques";
const niceReculsLimites = (soutenement = "murs de soutènement") => `dans les reculs induits : dispositifs d'énergie renouvelable ou de récupération d'eau hors trame verte et bleue, éléments architecturaux, débords de toiture et modénatures de 1,20 m de saillie au plus, balcons, oriels et saillies, escaliers de secours et ascenseurs ajoutés à l'existant, parties enterrées affectées au stationnement, accès limités au minimum, ${soutenement}, bassins pluviaux enterrés, locaux techniques des administrations publiques, installations techniques des infrastructures existantes, travaux de mise en valeur des bâtiments protégés (art. L.151-19), aires de conteneurs à ordures, collecte pneumatique des déchets, isolation thermique extérieure de 30 cm au plus, ouvrages de séparation, installations de distribution d'énergie`;
const NICE_SERRES = "retrait réduit à 3 m pour les serres agricoles";
const niceAnnexes = (facade) => `l'exception de la zone admettant en limite les annexes de 2,50 m au plus à l'égout sur ${facade} m de façade ne s'applique pas à Nice (art. 2.1.3.2)`;
// Zones UF : reculs induits propres aux zones pavillonnaires.
const NICE_UF_VOIES = "en l'absence de polygone d'implantation, admis dans les reculs induits : restauration de l'existant et surélévation d'un niveau au plus en cohérence avec le volume existant, débords de toiture de 1 m au plus, stationnement en sous-sol, garages couverts et plantés et stationnement en contre-haut des voies, stationnement en contrebas sans dépasser le niveau de la voie ni excaver de plus de 1 m, accès limités au strict minimum, murs de soutènement de moins de 2 m (sans limite pour reconstituer le terrain ou réaliser les accès), bassins pluviaux enterrés, aires de conteneurs à ordures végétalisées, locaux techniques des administrations, infrastructures de voirie, ouvrages de séparation, escaliers non fermés limités au minimum";
const NICE_UF_LIMITES = "en l'absence de polygone d'implantation, admis dans les reculs induits : débords de toiture de 1 m au plus, travaux sans augmentation de volume, escaliers de secours et ascenseurs ajoutés à l'existant, locaux techniques des administrations, stationnement sous le terrain naturel, accès limités au minimum, murs de soutènement de moins de 2 m (sans limite pour reconstituer le terrain ou réaliser les accès), bassins pluviaux enterrés, travaux de mise en valeur des bâtiments protégés (art. L.151-19), aires de conteneurs à ordures, ouvrages de séparation, escaliers non fermés limités au minimum";

// Saint-Laurent-du-Var.
const SLV_EXISTANT = "extension, reconstruction, surélévation ou changement de destination d'une construction existante implantée avec des retraits différents : implantation différente admise sans gêne pour la sécurité publique et avec une bonne intégration dans le paysage urbain";
const SLV_PISCINES = "piscines à 5 m au moins de la limite des emprises publiques des voies";
const O_SLV_PISCINES = "Les piscines se tiendront à 5 m au moins de la limite des emprises publiques des voies (art. 2.1.3.1)";
const SLV_ENTRE_BATIMENTS = "bâtiments d'une même propriété à 10 m au moins les uns des autres, 5 m pour les équipements collectifs et les annexes ; recul non exigé pour une annexe de 30 m² d'emprise et 3 m à l'égout au plus, les constructions enterrées, les rampes de parking, accès, escaliers, murets et clôtures (art. 2.1.3.3)";
const O_SLV_ENTRE_BATIMENTS = "Les bâtiments d'une même propriété seront à 10 m au moins les uns des autres, 5 m pour les équipements collectifs et les annexes (art. 2.1.3.3)";
const SLV_LIMITES_H4 = "tout point de toute construction, balcons compris, à une distance des limites au moins égale à sa hauteur diminuée de 4 m, 4 m au moins ; implantation en limite admise contre une construction voisine sans baies déjà édifiée en limite, sans en dépasser la hauteur, et pour une annexe de 30 m² d'emprise et 3 m à l'égout au plus";
const SLV_FACADES = "modification de l'aspect extérieur et création de surface par fermeture de balcons, loggias ou vérandas interdites, hors architecture d'ensemble respectant la qualité et l'harmonie des constructions (art. 2.2.3)";
const SLV_CLOTURES = "murs-bahuts de 0,60 m au plus ; clôtures pleines admises si elles répondent au caractère des constructions du terrain ou à la nature de l'occupation (art. 2.2.9)";
const SLV_ART_33 = "l'article 33 des dispositions générales (secteurs à proportion de logements d'une taille minimale) s'applique (art. 1.3.2)";
const SLV_LINEAIRE = "le long des linéaires du plan de zonage, locaux en rez-de-chaussée sur rue sur 20 m de profondeur au moins depuis l'alignement ou la marge de recul : changement de destination de l'artisanat, du commerce de détail et de la restauration interdit, celui des activités de service avec accueil d'une clientèle admis seulement vers ces sous-destinations, locaux créés dans ces sous-destinations, hors locaux des administrations publiques, d'accès, de desserte et de stockage des déchets";
const SLV_COMMERCES_OAP = "commerces de détail de 500 m² de surface de plancher au plus, davantage dans une opération d'aménagement d'ensemble couverte par une orientation d'aménagement et de programmation, à la mesure des besoins de l'opération";
const SLV_COMMERCES_EV = "constructions de commerce : espaces verts créés ou réhabilités sur plus de 30 % du terrain, dont 15 % au moins en pleine terre, le complément sur dalle (80 cm de terre) ou en surfaces végétalisées";

// Autres communes.
const CARROS_COURS_D_EAU = "dans les cours d'eau de la trame verte et bleue, recul de 10 m de l'axe et de 5 m des berges";
const BEAULIEU_GARAGES_VOIES = "implantation des garages non réglementée le long des voies publiques et des routes métropolitaines (art. 2.1.3.1)";
const BEAULIEU_GARAGES_LIMITES = "garages admis sur les limites séparatives (art. 2.1.3.2)";
const BEAULIEU_TOITURES = "pergolas et piscines en toiture interdites (art. 2.2.4)";
const BEAULIEU_FRONTALE_NIVEAU = "en outre, hauteur frontale dépassant la hauteur à l'égout d'un niveau et de 3 m au plus";
const SOUTENEMENTS_FRONTALE = "hauteur apparente des murs de soutènement comprise dans la hauteur frontale s'ils sont à moins de 4 m du pied de la façade la plus basse, sauf murs de moins de 2 m ou bordant une voie extérieure au terrain";
const VILLEFRANCHE_BARRES = "bâtiments de type barre évités quand l'insertion du projet dans la composition d'ensemble de la rade le nécessite (art. 2.2.1)";
const SJ_COMMERCE = "commerce de détail admis jusqu'à 250 m² de surface de plancher, en rez-de-chaussée (art. 1.2.4)";
const O_SJ_COMMERCE = "Le commerce de détail ne dépassera pas 250 m² de surface de plancher et sera en rez-de-chaussée (art. 1.2.4)";
const SJ_TOITURES = "toitures-terrasses interdites, sauf exceptions du cahier de prescriptions architecturales (art. 2.2.4)";
const SJ_CLOTURES = "murs-bahuts de 0,70 m au plus ; plages minérales des piscines pouvant être réduites au strict minimum (art. 2.2.9 et 2.2.10)";
const SJCF_ASPECT = "balcons de 1,50 m de profondeur au plus ; menuiseries (volets, persiennes, fenêtres, portes, portillons) de préférence en bois (art. 2.2.3 et 2.2.5)";
const LA_GAUDE_ANNEXE = "emprise au sol de chaque annexe limitée à 40 m² (art. 2.1.1)";
const O_LA_GAUDE_ANNEXE = "L'emprise au sol de chaque annexe ne dépassera pas 40 m² (art. 2.1.1)";
const LA_GAUDE_HAUTEUR_UF = "4 m à l'égout au plus, 7 m admis sur 50 % de l'emprise au sol totale de la construction ; hauteur frontale limitée à 9 m, 4 m pour les annexes (art. 2.1.2)";
const O_LA_GAUDE_HAUTEUR_UF = "La hauteur des constructions ne dépassera pas 4 m à l'égout, ou 7 m sur 50 % au plus de leur emprise au sol (art. 2.1.2)";
const LA_GAUDE_VOIES = "constructions à 5 m (2 m pour les piscines) de la limite d'emprise publique des voies ou de la marge de recul graphique, la règle des piscines de la zone ne s'appliquant pas (art. 2.1.3.1)";
const LA_GAUDE_GARAGES = "garages de 30 m² d'emprise au sol au plus, accolés aux habitations, admis jusqu'en limites séparatives sur 7 m linéaires de façade au plus (art. 2.1.3.2)";
const LEVENS_HAUTEUR = "annexes de 3 m au plus ; murs de soutènement de 3,50 m au plus sans remblais et de 1,50 m au plus avec remblais (art. 2.1.2)";
const LEVENS_LIMITES = "constructions existantes à 4 m au moins des limites séparatives : modification de leur volume admise sans changer leur emprise au sol (art. 2.1.3.2)";
const LEVENS_DEPOTS = "dépôts et déversements de matériaux de toute nature";
const SMV_HAUTEUR_EIC = "hauteur non réglementée pour les équipements d'intérêt collectif et services publics (art. 2.1.2)";
const SMV_ENTRE_BATIMENTS = "sur une même unité foncière, constructions non contiguës distantes d'au moins la hauteur à l'égout du bâtiment le plus haut (art. 2.1.3.3)";
const O_SMV_ENTRE_BATIMENTS = "Sur une même unité foncière, deux constructions non contiguës seront distantes d'au moins la hauteur à l'égout du bâtiment le plus haut (art. 2.1.3.3)";
const SET_CHANGEMENT = "changement de destination des hôtels, autres hébergements touristiques, de l'artisanat et du commerce de détail interdit (art. 1.1.3)";
const EZE_RECULS = "admis dans les reculs induits : aires de stationnement à l'air libre ou en toiture et stationnement en contrebas des voies, sans dépasser le niveau de la voie ni excaver de plus de 1 m, accès et leurs dalles limités au strict minimum sans remettre en cause la dominante d'espaces verts, murs de soutènement, sans limite de hauteur pour reconstituer le terrain existant et, pour les accès ou stationnements créés, de 3 m au plus avec 1,5 m entre deux murs (art. 2.1.3.1)";
const EZE_BALCONS = "balcons de 1,20 m de saillie au plus, sur 2/3 de la longueur de la façade au plus, balcons filants interdits ; pour les architectures contemporaines ou modernes, règle des 2/3 non applicable et balcons filants autorisés (art. 2.2.3)";
const COLOMARS_TOITURES = "toitures-terrasses interdites, hors constructions et installations nécessaires aux services publics ou d'intérêt collectif (art. 2.2.4)";
const O_COLOMARS_TOITURES = "Les toitures ne seront pas en terrasse, hors constructions nécessaires aux services publics ou d'intérêt collectif (art. 2.2.4)";

// Stationnement (art. 2.5).
const G60 = ["06065", "06060", "06066", "06109", "06025", "06114", "06117", "06147", "06006", "06021", "06034", "06122"];
const sans = (...exclus) => G60.filter((c) => !exclus.includes(c));
const ST_GROUPE_60 = "véhicules légers : logements, 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerce et activités de service, 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_GROUPE_60 = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 60 m² de surface de plancher (art. 2.5)";
const ST_SAR_CHANGEMENT = "règle des logements applicable aussi aux changements de destination vers le logement (art. 2.5)";
const ST_SJ_VISITEURS = "opérations de plusieurs lots ou logements : 1 place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)";
const O_ST_SJ_VISITEURS = "Une opération de plusieurs lots ou logements comptera une place visiteur par tranche de 3 lots ou 3 logements, hors logements locatifs sociaux (art. 2.5)";
const ST_LA_GAUDE_VISITEURS = "opérations de plusieurs lots ou logements : 1 place visiteur par lot ou logement ; constructions nouvelles : 1 place par logement couverte, hors stationnement visiteur (art. 2.5)";
const O_ST_LA_GAUDE_VISITEURS = "Une opération de plusieurs lots ou logements comptera une place visiteur par lot ou logement, et une place par logement sera couverte dans les constructions nouvelles (art. 2.5)";
const ST_FALICON_VISITEURS = "opérations de plusieurs lots ou logements : 1 place visiteur par logement (art. 2.5)";
const O_ST_FALICON_VISITEURS = "Une opération de plusieurs lots ou logements comptera une place visiteur par logement (art. 2.5)";
const ST_CARROS = "logements : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_CARROS = "Chaque logement disposera de 2 places de stationnement au moins (art. 2.5)";
const ST_COLOMARS = "logements : 1 place par logement plus 1 place par tranche entamée de 50 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)";
const O_ST_COLOMARS = "Chaque logement disposera d'une place de stationnement, plus une place par tranche entamée de 50 m² de surface de plancher (art. 2.5)";
const ST_COLOMARS_SR1 = "logements : 1 place par tranche entamée de 50 m² de surface de plancher, 1 place par logement au moins ; dans le périmètre SR1 du plan de zonage, habitation : 2 places au moins par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² (art. 2.5)";
const O_ST_COLOMARS_SR1 = "Chaque logement disposera d'une place par tranche entamée de 50 m² de surface de plancher, une au moins, et de 2 places au moins dans le périmètre SR1 (art. 2.5)";
const ST_GATTIERES = "bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher ; logements : 1 place par tranche entamée de 60 m², 2 places de 60 à 120 m², 3 places de 120 à 180 m², au-delà de 180 m² 1 place par logement plus 1 place par tranche entamée de 60 m², 1 place par logement au moins en tout état de cause";
const O_ST_GATTIERES = "Le nombre de places de stationnement ne sera jamais inférieur à une place par logement (art. 2.5)";
const ST_GATTIERES_7 = "opérations de plusieurs lots ou logements : places visiteurs égales à 7 % des places réalisées";
const ST_SLV = "logements : 2 places au moins par logement, plus 1 place visiteur par tranche de 5 lots ou 5 logements, hors logements locatifs sociaux ; vélos : local de 2 m² par logement à l'intérieur du périmètre vélo, de 1 m² à l'extérieur (art. 2.5)";
const O_ST_SLV = "Chaque logement disposera de 2 places de stationnement au moins, plus une place visiteur par tranche de 5 lots ou 5 logements hors logements locatifs sociaux (art. 2.5)";
const ST_VENCE = "logements : 1 place par logement de moins de 60 m² de surface de plancher, 2 places par logement de 60 m² ou plus, 2 places au plus par logement ; bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires (art. 2.5)";
const O_ST_VENCE = "Chaque logement de 60 m² de surface de plancher ou plus disposera de 2 places de stationnement, les autres d'une place (art. 2.5)";
// UFb7 (p. 327) et UFc1 (p. 368) : « inférieur à 60 m² » et « supérieur à 60 m² », le logement de 60 m² exactement n'est pas visé.
const ST_VENCE_UF = "logements : 1 place par logement de moins de 60 m², 2 places par logement de plus de 60 m², 2 places au plus par logement ; bureaux, commerce et activités de service : 1 place pour les 100 premiers m² de surface de plancher et 1 place par tranche de 50 m² supplémentaires (art. 2.5)";
const O_ST_VENCE_UF = "Chaque logement de plus de 60 m² disposera de 2 places de stationnement, ceux de moins de 60 m² d'une place (art. 2.5)";
const ST_VILLEFRANCHE = "1 place pour 80 m² de surface de plancher, 1 place par logement au moins ; démolition et reconstruction, totale ou partielle : normes du présent article ou, à défaut, de l'article 15.1 des dispositions générales (art. 2.5)";
const O_ST_VILLEFRANCHE = "Le projet comptera une place de stationnement pour 80 m² de surface de plancher, et une place par logement au moins (art. 2.5)";
const ST_BEAULIEU = "1 place à partir de 80 m² de surface de plancher créée pour les extensions dans le volume existant des constructions (art. 2.5)";
const ST_LEVENS = "véhicules légers : logements, 1 place par logement plus 1 place par tranche entamée de 60 m² de surface de plancher ; bureaux, commerces et activités de service de 100 à 1 000 m² de surface de plancher, 1 place pour 50 m², et de plus de 1 000 m², 1 place pour 50 m² (art. 2.5)";
const ST_SAINT_BLAISE = "logements : 1 place par tranche entamée de 80 m² de surface de plancher ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_SAINT_BLAISE = "Chaque logement disposera d'une place de stationnement par tranche entamée de 80 m² de surface de plancher (art. 2.5)";
const ST_LE_BROC_2 = "logements : 2 places par logement ; bureaux, commerce et activités de service : 1 place par tranche de 40 m² de surface de plancher (art. 2.5)";
const O_ST_LE_BROC_2 = "Chaque logement disposera de 2 places de stationnement (art. 2.5)";

/**
 * Ajouts de stationnement des communes citées à l'article 2.5 : groupe à 1 place par logement plus 1 par tranche
 * de 60 m², Carros, Colomars, Gattières (dans le groupe ou à part, visiteurs à 7 % ou non), Saint-Laurent-du-Var,
 * Vence, et selon le chapitre Saint-André-de-la-Roche, Saint-Jeannet, La Gaude, Falicon (visiteurs) et Nice (vélos).
 */
const stationnement = ({ groupe = G60, gattieres = "seule", sar = false, sj = false, gaude = false, falicon = false, nice = false, vence = [ST_VENCE, O_ST_VENCE], colomars = [ST_COLOMARS, O_ST_COLOMARS] } = {}) => [
  loc(gattieres === "groupe" ? [...groupe, "06064"] : groupe, { "Stationnement": ST_GROUPE_60 }, [O_ST_GROUPE_60]),
  ...(sar ? [loc(["06114"], { "Stationnement": ST_SAR_CHANGEMENT })] : []),
  ...(sj ? [loc(["06122"], { "Stationnement": ST_SJ_VISITEURS }, [O_ST_SJ_VISITEURS])] : []),
  ...(gaude ? [loc(["06065"], { "Stationnement": ST_LA_GAUDE_VISITEURS }, [O_ST_LA_GAUDE_VISITEURS])] : []),
  ...(falicon ? [loc(["06060"], { "Stationnement": ST_FALICON_VISITEURS }, [O_ST_FALICON_VISITEURS])] : []),
  loc(["06033"], { "Stationnement": ST_CARROS }, [O_ST_CARROS]),
  loc(["06046"], { "Stationnement": colomars[0] }, [colomars[1]]),
  ...(gattieres === "groupe" ? [] : [loc(["06064"], { "Stationnement": `${ST_GATTIERES}${gattieres === "7" ? ` ; ${ST_GATTIERES_7}` : ""} (art. 2.5)` }, [O_ST_GATTIERES])]),
  loc(["06123"], { "Stationnement": ST_SLV }, [O_ST_SLV]),
  loc(["06157"], { "Stationnement": vence[0] }, [vence[1]]),
  ...(nice ? [loc(["06088"], { "Stationnement": ST_NICE_VELOS }, [O_ST_NICE_VELOS])] : []),
];

// Sous-zone UAc, vieilles villes et vieux villages (tome 1, pages PDF 51 à 67).
const UAC = communes(
  loc(["06120"], {
    "Destinations interdites": `dans les parcelles où une construction est identifiée en violet, tout ce que l'article 1.2 n'admet pas ; ${SET_CHANGEMENT}`,
    "Destinations admises sous conditions": "dans les parcelles où une construction est identifiée en violet, seuls l'hôtel et le commerce et les activités de service, hors commerce de gros, en rez-de-chaussée ; commerces de détail de 500 m² de surface de plancher au plus (art. 1.2.4)",
    "Hauteur": "15 m au faîtage au plus ; 18 m au faîtage admis pour la composition architecturale sur 20 % au plus de l'emprise au sol de la construction, sans dépasser le bâtiment limitrophe le plus élevé (art. 2.1.2)",
    "Implantation par rapport aux voies": "implantation non réglementée (art. 2.1.3.1)",
    "Aspect extérieur": "communes du Haut-Pays : longueur des constructions principales de 40 m au plus à partir du R+1 (art. 2.2.1) ; balcons interdits sur les façades donnant sur le domaine public dans le centre village, hors Auron ; à Auron, balcons sur rue admis à partir du deuxième niveau, de 1,20 m de profondeur au plus (art. 2.2.4)",
    "Stationnement": "véhicules légers : habitation, 2 places par logement ; bureau, 1 place pour 30 m² de surface de plancher ; commerce et activité de service, 1 place pour 20 m² ; hôtel et autre hébergement touristique, 1 place par chambre ou appartement et 1 place par tranche de 10 places réservée au personnel ; restauration, 3 places pour 20 m² ; équipements d'intérêt collectif et services publics, selon les besoins du projet ; établissement scolaire, 3 places par classe hors voirie (art. 2.5)",
  }, [
    "La hauteur des constructions ne dépassera pas 15 m au faîtage, 18 m sur 20 % au plus de l'emprise au sol pour la composition architecturale (art. 2.1.2)",
    "La longueur des constructions principales ne dépassera pas 40 m à partir du R+1 (art. 2.2.1)",
    "Chaque logement disposera de 2 places de stationnement (art. 2.5)",
  ]),
  loc(["06088"], {
    "Mixité sociale et fonctionnelle": NICE_T1_T2,
    "Implantation par rapport aux voies": `${NICE_PAILLON} (art. 2.1.3.1)`,
    "Stationnement": ST_NICE_VELOS,
  }, [O_NICE_T1_T2, O_NICE_PAILLON, O_ST_NICE_VELOS]),
  loc(["06126"], {
    "Mixité sociale et fonctionnelle": "hauteur libre du premier plancher haut de 3,50 m au moins, mesurée depuis le niveau fini de l'espace public contigu (art. 1.3.6)",
    "Hauteur": SMV_HAUTEUR_EIC,
    "Stationnement": "véhicules légers : habitation, 1 place pour 80 m² de surface de plancher, 1,5 place par logement au moins ; hôtel et autre hébergement touristique, 1 place pour 5 chambres ; établissements d'enseignement, de santé et d'action sociale, 1 place pour 5 chambres ; restauration, 1 place pour 25 m² ; commerce et activités de service, 30 % de la surface de plancher totale de l'établissement, réserves comprises ; bureau, 60 % de la surface de plancher totale de l'établissement ; autres, 1 place pour 150 m² (art. 2.5)",
  }, [
    "La hauteur libre du premier plancher haut sera de 3,50 m au moins depuis le niveau fini de l'espace public contigu (art. 1.3.6)",
    "Le projet comptera une place de stationnement pour 80 m² de surface de plancher d'habitation, et 1,5 place par logement au moins (art. 2.5)",
  ]),
  loc(["06006"], { "Aspect extérieur": EIC_HORS_2_2 }),
  loc(["06127"], {
    "Aspect extérieur": "communes du Haut-Pays : toiture plate interdite en toiture dominante, sauf toitures-terrasses végétalisées au-dessus de constructions édifiées en excavation dans les terrains en contre-haut des voies (art. 2.2.2)",
  }, ["La toiture dominante ne sera pas plate, sauf toiture-terrasse végétalisée au-dessus d'une construction en excavation dans un terrain en contre-haut des voies (art. 2.2.2)"]),
);

// Sous-zone UBe, extension des centres urbains, quartiers denses continus (tome 1, pages PDF 161 à 173).
const UBE = communes(
  loc(["06011"], {
    "Hauteur": "hauteur frontale fixée à 18 m à l'égout (sic) ; sur une bande de 20 m depuis le boulevard Paul Déroulède, hauteur absolue de 15 m à l'égout (art. 2.1.2)",
    "Implantation par rapport aux voies": BEAULIEU_GARAGES_VOIES,
    "Implantation par rapport aux limites séparatives": BEAULIEU_GARAGES_LIMITES,
    "Aspect extérieur": "pergolas en toiture interdites, sauf pour les équipements d'intérêt collectif et services publics ; piscines en toiture interdites (art. 2.2.4)",
    "Espaces verts et abords": "proportion d'espaces verts non réglementée (art. 2.4)",
    "Stationnement": ST_BEAULIEU,
  }, [
    "La hauteur frontale des constructions ne dépassera pas 18 m (art. 2.1.2)",
    "Sur une bande de 20 m depuis le boulevard Paul Déroulède, la hauteur ne dépassera pas 15 m à l'égout (art. 2.1.2)",
  ]),
  loc(["06033"], {
    "Emprise au sol": r151("2.1.1"),
    "Implantation par rapport aux voies": r151("2.1.3.1"),
    "Implantation par rapport aux limites séparatives": r151("2.1.3.2"),
    "Espaces verts et abords": r151("2.4"),
  }),
  loc(["06159"], {
    "Hauteur": "14 m à l'égout et en hauteur frontale ; 20 m pour les constructions d'hébergement (EHPAD) (art. 2.1.2)",
    "Aspect extérieur": `${VILLEFRANCHE_BARRES} ; capteurs solaires admis sur les seules toitures-terrasses (art. 2.2.7)`,
    "Stationnement": `hébergement (EHPAD) : places selon les besoins du projet ; ${ST_VILLEFRANCHE}`,
  }, [
    "La hauteur des constructions ne dépassera pas 14 m à l'égout et en hauteur frontale, 20 m pour l'hébergement (EHPAD) (art. 2.1.2)",
    O_ST_VILLEFRANCHE,
  ]),
  loc(["06032"], {
    "Implantation par rapport aux limites séparatives": "l'article 2.1.3.2 s'applique dans une bande de 15 m depuis la limite des emprises publiques des voies ; implantation libre au-delà (art. 2.1.3.2)",
  }),
  loc(["06088", "06123"], { "Aspect extérieur": SOUTENEMENTS_TCSP }),
  ...stationnement(),
);

// Sous-zone UCf, quartiers urbains denses discontinus, grands ensembles (tome 1, pages PDF 323 à 342).
const UCF = communes(
  loc(["06088"], {
    "Destinations interdites": NICE_ENTREPOTS,
    "Destinations admises sous conditions": NICE_COMMERCES,
    "Mixité sociale et fonctionnelle": NICE_T1_T2,
    "Hauteur": `${NICE_CALCUL} ; ${NICE_DEPASSEMENTS} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `${NICE_SERRES} ; ${NICE_GRAPHIQUE} ; ${NICE_RECULS_VOIES}, ainsi que la surélévation des constructions dans les hauteurs de l'article 2.1.2, quelle que soit la surface du terrain, hors emplacements réservés ; ${NICE_MARGES_VERTES} ; ${NICE_PAILLON} ; ${niceSurplombs("équipements publics d'infrastructure")} ; ${NICE_TREFONDS} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${NICE_SERRES} ; ${niceReculsLimites()} ; ${niceAnnexes("5")}`,
    "Aspect extérieur": `${NICE_MODENATURES} ; ${SOUTENEMENTS_TCSP} ; murs-bahuts de 0,80 m au plus, sauf raisons de sécurité démontrées (art. 2.2.9)`,
    "Espaces verts et abords": `50 % au moins du terrain en espaces verts, dont 35 % au moins de l'unité foncière en pleine terre ; dispositif de compostage pour tout espace non bâti de 1 000 m² au moins ; ${NICE_ARBRES}`,
    "Stationnement": ST_NICE_VELOS,
  }, [
    O_NICE_T1_T2,
    O_NICE_PAILLON,
    "50 % au moins du terrain sera aménagé en espaces verts, dont 35 % au moins de l'unité foncière en pleine terre (art. 2.4)",
    O_NICE_ARBRES,
    O_ST_NICE_VELOS,
  ]),
  loc(["06123"], {
    "Destinations admises sous conditions": `dans les périmètres SR5 et SR7 du plan de zonage, commerces de détail sans limite de surface de plancher ; ailleurs, ${SLV_COMMERCES_OAP} (art. 1.2.4)`,
    "Mixité sociale et fonctionnelle": `${SLV_ART_33} ; dans le périmètre compris entre l'avenue Cyrnos, la route des Vespins (RM6007), la route du bord de Mer (RM6098) et la limite ouest de la commune, 40 % au moins de la surface de plancher de chaque construction ou unité foncière en artisanat et commerce de détail, activités de service avec accueil d'une clientèle, restauration, autres activités des secteurs secondaire ou tertiaire ou établissements d'enseignement, de santé et d'action sociale (art. 1.3.4), et rez-de-chaussée dédiés à l'artisanat et au commerce de détail, aux activités de service avec accueil d'une clientèle ou à la restauration (art. 1.3.6) ; ${SLV_LINEAIRE} ; le long du linéaire du secteur des Vespins (rue Cyrnos, RM6007, RM6098, limite ouest de la commune), établissements d'enseignement, de santé et d'action sociale interdits en rez-de-chaussée (art. 1.3.7)`,
    "Emprise au sol": "dans le périmètre SR3 du plan de zonage, emprise au sol majorable de 15 % pour les seuls bâtiments à énergie positive (article R.111-21 du code de la construction et de l'habitation) (art. 1.3.8)",
    "Hauteur": "dans le périmètre de l'orientation d'aménagement et de programmation les Vespins, 24 m à l'égout pour les hôtels et autres hébergements touristiques ; le long des voies d'entrée de ville Est identifiées au plan de zonage, hauteur de 18 m, l'acrotère pouvant être porté à 24 m pour les édicules et équipements techniques en toiture, sauf constructions d'habitation ; hauteur non réglementée pour les équipements d'intérêt collectif et services publics liés aux infrastructures de transport collectif (art. 2.1.2)",
    "Implantation par rapport aux voies": `${SLV_PISCINES}, l'exception de la zone (3 m) ne s'y appliquant pas ; constructions en retrait de la limite d'emprise publique des voies ou au recul précisé au plan de zonage ; 15 m au moins de la limite d'emprise de la route des Pugets ; 8 m au moins de celle des routes métropolitaines, 4 m sur la RM 6007 entre la limite communale ouest et l'avenue Cyrnos ; implantation non réglementée pour les équipements d'intérêt collectif et services publics liés aux infrastructures de transport collectif ; ${SLV_EXISTANT} ; règles sans effet dans les polygones d'implantation gabaritaire avec hauteur du plan de zonage (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${SLV_EXISTANT} ; ${SLV_LIMITES_H4} ; règles sans effet dans les polygones d'implantation gabaritaire avec hauteur du plan de zonage (art. 2.1.3.2) ; ${SLV_ENTRE_BATIMENTS}`,
    "Aspect extérieur": `${SLV_FACADES} ; ${SOUTENEMENTS_TCSP} ; ${SLV_CLOTURES}`,
    "Performance énergétique": "bâtiments collectifs de plus de 9 m de hauteur : niveau BBC amélioré, soit 20 % de moins que la RT 2012 (art. 2.3)",
    "Espaces verts et abords": `40 % au moins du terrain en espaces verts, dont 50 % au moins en pleine terre ; dans le périmètre SR6 du plan de zonage, 20 % du terrain en espaces verts paysagers ; ${SLV_COMMERCES_EV} (art. 2.4)`,
  }, [
    O_SLV_PISCINES,
    "Les constructions se tiendront à 15 m au moins de la limite d'emprise de la route des Pugets et à 8 m au moins de celle des routes métropolitaines, 4 m sur la RM 6007 entre la limite communale ouest et l'avenue Cyrnos (art. 2.1.3.1)",
    "Tout point de toute construction se tiendra des limites séparatives à une distance au moins égale à sa hauteur diminuée de 4 m, sans être inférieure à 4 m (art. 2.1.3.2)",
    O_SLV_ENTRE_BATIMENTS,
    "Un bâtiment collectif de plus de 9 m de hauteur atteindra le niveau BBC amélioré, 20 % sous la RT 2012 (art. 2.3)",
    "40 % au moins du terrain sera aménagé en espaces verts, dont la moitié au moins en pleine terre (art. 2.4)",
  ]),
  loc(["06122"], { "Aspect extérieur": SJ_CLOTURES }),
  ...stationnement({ sj: true }),
);

// Sous-zone UDc, quartiers résidentiels, villes parcs (tome 1, pages PDF 403 à 416).
const UDC = communes(
  loc(["06088"], {
    "Destinations interdites": NICE_ENTREPOTS,
    "Destinations admises sous conditions": NICE_COMMERCES,
    "Mixité sociale et fonctionnelle": NICE_T1_T2,
    "Hauteur": `${NICE_CALCUL} ; ${niceExistant("12")} ; ${NICE_DEP_UDC} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `dans le périmètre SR5 du plan de zonage, implantation non réglementée ; ${NICE_SERRES} ; ${NICE_GRAPHIQUE} ; ${NICE_RECULS_VOIES} ; ${NICE_MARGES_VERTES} ; ${NICE_PAILLON} ; ${niceSurplombs("locaux techniques des administrations publiques")} ; ${NICE_TREFONDS} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `installations techniques des infrastructures existantes (extraction d'air, grilles aérauliques, issues de secours) admises jusqu'en limite séparative ; ${NICE_SERRES} ; ${niceReculsLimites()} ; ${niceAnnexes("5")}`,
    "Espaces verts et abords": `50 % au moins du terrain en espaces verts, dont 35 % en pleine terre ; dans le périmètre SR8 du plan de zonage, espaces en surface maintenus en espaces verts sur 1,50 m de terre au moins ; ${NICE_ARBRES}`,
    "Stationnement": `dans le périmètre SR8 du plan de zonage, places exigées réalisées en sous-sol ; ${ST_NICE_VELOS}`,
  }, [
    O_NICE_T1_T2,
    "Les constructions nouvelles ne dépasseront pas 12 m à l'égout (art. 2.1.2)",
    O_NICE_PAILLON,
    "50 % au moins du terrain sera aménagé en espaces verts, dont 35 % en pleine terre (art. 2.4)",
    O_NICE_ARBRES,
    "Dans le périmètre SR8, les places de stationnement exigées seront réalisées en sous-sol (art. 2.5)",
    O_ST_NICE_VELOS,
  ]),
  ...stationnement(),
);

// Sous-zone UDf, quartiers résidentiels, villes parcs (tome 1, pages PDF 439 à 455).
const UDF = communes(
  loc(["06126"], {
    "Destinations admises sous conditions": "constructions et installations de déchetteries, sans nuisances pour le voisinage (art. 1.2.4)",
    "Hauteur": SMV_HAUTEUR_EIC,
    "Implantation par rapport aux voies": "implantation admise jusqu'à 4 m des emprises publiques des voies ; seul le dernier niveau peut être établi au-delà du retrait des niveaux inférieurs, avec un retrait de 2 à 4 m par rapport au plan vertical de la façade (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": SMV_ENTRE_BATIMENTS,
    "Aspect extérieur": "saillies (balcons, terrasses, loggias) admises côté rue à partir du premier étage (deuxième niveau), de 1,20 m de profondeur au plus, outre les murs gouttereaux des toitures ; balcons filants interdits (art. 2.2.3)",
    "Espaces verts et abords": evPleineTerre("20"),
    "Stationnement": "véhicules légers : habitation, 1 place pour 80 m² de surface de plancher, 1,5 place par logement au moins ; hôtel et autre hébergement touristique, 1 place pour 3,5 chambres ; établissements d'enseignement, de santé et d'action sociale, 1 place pour 5 chambres ; restauration, 1 place pour 25 m² ; commerce et activités de service, 30 % de la surface de plancher totale de l'établissement, réserves comprises ; bureau, 60 % de la surface de plancher totale de l'établissement ; autres, 1 place pour 50 m² (art. 2.5)",
  }, [
    O_SMV_ENTRE_BATIMENTS,
    oEvPleineTerre("20"),
    "Le projet comptera une place de stationnement pour 80 m² de surface de plancher d'habitation, et 1,5 place par logement au moins (art. 2.5)",
  ]),
  loc(["06088"], {
    "Destinations interdites": NICE_ENTREPOTS,
    "Destinations admises sous conditions": NICE_COMMERCES,
    "Mixité sociale et fonctionnelle": NICE_T1_T2,
    "Hauteur": `${NICE_CALCUL} ; ${niceExistant("9")} ; ${NICE_DEP_UDF} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `dans le périmètre SR3 du plan de zonage, implantation non réglementée ; ${NICE_GRAPHIQUE} ; en cas de retrait de 5 m, ${NICE_SERRES} ; ${NICE_RECULS_VOIES} ; ${NICE_MARGES_VERTES} ; ${NICE_PAILLON} ; ${niceSurplombs("locaux techniques des administrations publiques")} ; ${NICE_TREFONDS} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `à 5 m au moins des limites séparatives, au lieu de l'implantation en limite ou en retrait H/2 de la zone, ramenés à 3 m pour les serres agricoles ; dans le périmètre SR2 du plan de zonage, implantation non réglementée ; ${niceReculsLimites("murs de soutènement à 2 m au moins des limites séparatives")} (art. 2.1.3.2)`,
    "Aspect extérieur": SOUTENEMENTS_TCSP,
    "Espaces verts et abords": `${NICE_ARBRES_TEXTE} ; pour Nice, Saint-Martin-du-Var et les secteurs mentionnés au plan de zonage, 20 % au moins du terrain en espaces verts de pleine terre (art. 2.4)`,
    "Stationnement": ST_NICE_VELOS,
  }, [
    O_NICE_T1_T2,
    "Les constructions nouvelles ne dépasseront pas 9 m à l'égout (art. 2.1.2)",
    O_NICE_PAILLON,
    "Les constructions s'implanteront à 5 m au moins des limites séparatives, 3 m pour les serres agricoles (art. 2.1.3.2)",
    oEvPleineTerre("20"),
    O_NICE_ARBRES,
    O_ST_NICE_VELOS,
  ]),
  loc(["06033"], {
    "Emprise au sol": `35 % au plus ; ${r151("2.1.1")}`,
    "Hauteur": "7 m à l'égout au plus, soit R+1 (art. 2.1.2)",
    "Implantation par rapport aux voies": `à 3 m au moins de la limite d'emprise publique des voies ; ${CARROS_COURS_D_EAU} ; ${r151("2.1.3.1")}`,
    "Implantation par rapport aux limites séparatives": `à 3 m au moins des limites séparatives ; ${r151("2.1.3.2 et 2.1.3.3")}`,
    "Espaces verts et abords": `40 % au moins du terrain en espaces verts ; ${r151("2.4")}`,
  }, [
    "L'emprise au sol des constructions ne dépassera pas 35 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 7 m à l'égout, soit R+1 (art. 2.1.2)",
    "Les constructions s'implanteront à 3 m au moins de la limite d'emprise publique des voies et des limites séparatives (art. 2.1.3.1 et 2.1.3.2)",
    oEv("40"),
  ]),
  loc(["06021"], {
    "Hauteur": "7 m à l'égout au plus, soit R+1 (art. 2.1.2)",
    "Aspect extérieur": "balcons filants interdits (art. 2.2.3) ; terrasses tropéziennes et toitures-terrasses interdites (art. 2.2.4)",
  }, ["La hauteur des constructions ne dépassera pas 7 m à l'égout, soit R+1 (art. 2.1.2)"]),
  loc(["06121"], {
    "Hauteur": "en outre, hauteur frontale dépassant la hauteur maximale de 3 m au plus (art. 2.1.2)",
    "Aspect extérieur": SJCF_ASPECT,
  }, ["La hauteur frontale ne dépassera pas la hauteur maximale de plus de 3 m (art. 2.1.2)"]),
  loc(["06034"], {
    "Mixité sociale et fonctionnelle": "le long du linéaire du plan de zonage, locaux en rez-de-chaussée sur rue sur 20 m de profondeur au moins depuis l'alignement : changement de destination des commerces et de l'artisanat interdit, locaux créés destinés au commerce et à l'artisanat (art. 1.3.7)",
  }),
  loc(["06123"], { "Aspect extérieur": SOUTENEMENTS_TCSP }),
  ...stationnement(),
);

// Sous-zone UDh, quartiers résidentiels, villes parcs (tome 1, pages PDF 472 à 488).
const UDH = communes(
  loc(["06075"], {
    "Destinations interdites": `villages de vacances, décharges, ${LEVENS_DEPOTS} (art. 1.1.3)`,
    "Emprise au sol": r151("2.1.1"),
    "Hauteur": `en outre, hauteur frontale limitée à 11 m ; ${LEVENS_HAUTEUR}`,
    "Implantation par rapport aux limites séparatives": LEVENS_LIMITES,
    "Espaces verts et abords": `65 % au moins du terrain en espaces verts de pleine terre ; ${r151("2.4")}`,
    "Stationnement": ST_LEVENS,
  }, [oFrontale("11"), oEvPleineTerre("65"), O_ST_GROUPE_60]),
  loc(["06123"], {
    "Destinations admises sous conditions": "commerces de détail de 500 m² de surface de plancher au plus (art. 1.2.4)",
    "Mixité sociale et fonctionnelle": `${SLV_ART_33} ; ${SLV_LINEAIRE} (art. 1.3.7)`,
    "Emprise au sol": "20 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": `${SLV_PISCINES}, l'exception de la zone (3 m) ne s'y appliquant pas ; ${SLV_EXISTANT} ; le long du chemin de la Chapelle, 9 m au moins de l'axe de la voie (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `à 4 m au moins des limites séparatives ; ${SLV_EXISTANT} (art. 2.1.3.2) ; ${SLV_ENTRE_BATIMENTS}`,
    "Aspect extérieur": `${SLV_FACADES} ; ${SLV_CLOTURES}`,
    "Performance énergétique": "bâtiments collectifs de 9 m de hauteur au plus : niveau BBC amélioré, soit 10 % de moins que la RT 2012 (art. 2.3)",
    "Espaces verts et abords": "50 % au moins du terrain en espaces verts paysagers, dont la moitié au moins en pleine terre (25 %) (art. 2.4)",
  }, [
    "L'emprise au sol des constructions ne dépassera pas 20 % (art. 2.1.1)",
    O_SLV_PISCINES,
    "Le long du chemin de la Chapelle, les constructions se tiendront à 9 m au moins de l'axe de la voie (art. 2.1.3.1)",
    "Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)",
    O_SLV_ENTRE_BATIMENTS,
    "50 % au moins du terrain sera aménagé en espaces verts paysagers, dont la moitié au moins en pleine terre (art. 2.4)",
  ]),
  loc(["06088"], {
    "Destinations interdites": NICE_ENTREPOTS,
    "Destinations admises sous conditions": NICE_COMMERCES,
    "Mixité sociale et fonctionnelle": NICE_T1_T2,
    "Hauteur": `établissements d'enseignement : 12 m à l'égout au plus ; ${NICE_CALCUL} ; ${niceExistant("9")} ; ${NICE_DEP_UDF} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `${NICE_SERRES} ; ${NICE_GRAPHIQUE} ; ${NICE_RECULS_VOIES}, ainsi que la restauration des constructions existantes et leur surélévation d'un niveau au plus en cohérence avec le volume existant ; ${NICE_MARGES_VERTES} ; ${NICE_PAILLON} ; ${niceSurplombs("locaux techniques des administrations publiques")} ; ${NICE_TREFONDS} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${NICE_SERRES} ; ${niceReculsLimites()} ; ${niceAnnexes("7")}`,
    "Espaces verts et abords": `50 % au moins du terrain en espaces verts, dont 35 % du terrain en pleine terre ; établissements d'enseignement non réglementés ; ${NICE_ARBRES}`,
    "Stationnement": ST_NICE_VELOS,
  }, [
    O_NICE_T1_T2,
    "Les constructions nouvelles ne dépasseront pas 9 m à l'égout, 12 m pour les établissements d'enseignement (art. 2.1.2)",
    O_NICE_PAILLON,
    "50 % au moins du terrain sera aménagé en espaces verts, dont 35 % du terrain en pleine terre, hors établissements d'enseignement (art. 2.4)",
    O_NICE_ARBRES,
    O_ST_NICE_VELOS,
  ]),
  loc(["06121"], {
    "Emprise au sol": "dans le périmètre de l'ERMS2 du plan de zonage, 25 % au plus (art. 2.1.1)",
    "Aspect extérieur": SJCF_ASPECT,
  }, ["Dans le périmètre de l'ERMS2, l'emprise au sol des constructions ne dépassera pas 25 % (art. 2.1.1)"]),
  ...stationnement(),
);

// Sous-zone UEa, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 23 à 37).
const UEA = communes(
  loc(["06011"], {
    "Destinations admises sous conditions": "constructions destinées à l'habitation (art. 1.2.4)",
    "Implantation par rapport aux voies": BEAULIEU_GARAGES_VOIES,
    "Implantation par rapport aux limites séparatives": BEAULIEU_GARAGES_LIMITES,
    "Aspect extérieur": BEAULIEU_TOITURES,
    "Stationnement": ST_BEAULIEU,
  }),
  loc(["06032"], {
    "Destinations admises sous conditions": "habitation de type maisons de retraite, EHPAD et résidences autonomie (art. 1.2.4)",
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
  }, ["L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)"]),
  loc(["06065"], {
    "Destinations admises sous conditions": "habitation de type foyers de jeunes travailleurs, résidences universitaires et logements étudiants (art. 1.2.4)",
    "Emprise au sol": "15 % au plus ; emprise au sol de chaque annexe limitée à 40 m² (art. 2.1.1)",
    "Hauteur": "17 m à l'égout au plus ; hauteur frontale des annexes de 4 m au plus (art. 2.1.2)",
    "Espaces verts et abords": "proportion d'espaces verts non réglementée (art. 2.4)",
  }, [
    "L'emprise au sol des constructions ne dépassera pas 15 %, et celle de chaque annexe 40 m² (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 17 m à l'égout (art. 2.1.2)",
  ]),
  loc(["06088"], {
    "Destinations admises sous conditions": "dans le périmètre SR12 du plan de zonage, constructions destinées à l'hébergement (art. 1.2.4)",
    "Hauteur": `dans le périmètre SR12 du plan de zonage, 18 m à l'égout au plus ; ${NICE_DEP_UEA} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `${NICE_RECULS_VOIES} ; ${NICE_MARGES_VERTES} ; ${NICE_PAILLON} ; ${niceSurplombs("équipements publics d'infrastructure")} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${niceReculsLimites()} (art. 2.1.3.2)`,
    "Aspect extérieur": `${NICE_MODENATURES} ; ${SOUTENEMENTS_TCSP} ; ${NICE_MURS_BAHUTS}`,
    "Espaces verts et abords": NICE_ARBRES,
    "Stationnement": "dans le périmètre SR12 du plan de zonage, hébergement : places selon les besoins du projet (art. 2.5)",
  }, [
    "Dans le périmètre SR12, la hauteur des constructions ne dépassera pas 18 m à l'égout (art. 2.1.2)",
    O_NICE_PAILLON,
    O_NICE_ARBRES,
  ]),
  loc(["06123"], {
    "Destinations admises sous conditions": "équipements d'intérêt collectif et services publics de la seule sous-destination établissements d'enseignement, de santé et d'action sociale ; activités de service avec accueil d'une clientèle liées à la santé ; habitation et dépendances destinées au logement du personnel des établissements de santé, à leur surveillance ou gardiennage, au logement temporaire des étudiants ou des familles de patients ; équipements collectifs et commerces répondant à la vocation de la zone, nécessaires au développement des établissements de santé (art. 1.2.4)",
    "Implantation par rapport aux voies": `${SLV_PISCINES} ; ${SLV_EXISTANT} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `à 5 m des limites séparatives ; ${SLV_EXISTANT} (art. 2.1.3.2)`,
    "Aspect extérieur": `fermeture des balcons, création de loggias ou de vérandas interdites, sauf projet architectural d'ensemble (art. 2.2.3) ; ${SOUTENEMENTS_TCSP} ; ${SLV_CLOTURES}`,
    "Espaces verts et abords": "proportion d'espaces verts non réglementée (art. 2.4)",
  }, [
    O_SLV_PISCINES,
    "Les constructions s'implanteront à 5 m des limites séparatives (art. 2.1.3.2)",
  ]),
  loc(["06159"], {
    "Destinations admises sous conditions": "toutes constructions et activités liées à la destination équipements d'intérêt collectif et services publics, logements de fonction liés à ces activités, aménagements, installations et affouillements liés à ces activités (art. 1.2.4)",
    "Implantation par rapport aux voies": "implantation non réglementée (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "implantation non réglementée (art. 2.1.3.2)",
    "Aspect extérieur": "préserver l'harmonie architecturale de la Citadelle et assurer l'insertion des futurs aménagements dans les lieux avoisinants (art. 2.2.1) ; clôtures non réglementées (art. 2.2.9)",
    "Espaces verts et abords": "constructions, voies d'accès et installations implantées de manière à préserver au maximum les plantations existantes ; arbres dont l'abattage est indispensable transplantés ou remplacés par des arbres équivalents ; plantations existantes maintenues ou remplacées par des plantations équivalentes dans la mesure du possible (art. 2.4)",
    "Stationnement": `${ST_VILLEFRANCHE.replace(" (art. 2.5)", "")} ; l'article déclare aussi non réglementé le stationnement des véhicules légers, des deux-roues motorisés et des vélos à Villefranche-sur-Mer, contradiction que le texte ne tranche pas (art. 2.5)`,
  }, ["Les arbres dont l'abattage est indispensable seront transplantés ou remplacés par des arbres équivalents (art. 2.4)"]),
  loc(["06114"], {
    "Emprise au sol": "50 % au plus (art. 2.1.1)",
    "Implantation par rapport aux voies": "à 8 m de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Stationnement": ST_SAR_CHANGEMENT,
  }, [
    "L'emprise au sol des constructions ne dépassera pas 50 % (art. 2.1.1)",
    "Les constructions s'implanteront à 8 m de la limite d'emprise publique des voies (art. 2.1.3.1)",
  ]),
  loc(["06033"], {
    "Emprise au sol": r151("2.1.1"),
    "Implantation par rapport aux voies": r151("2.1.3.1"),
    "Implantation par rapport aux limites séparatives": r151("2.1.3.2"),
    "Espaces verts et abords": r151("2.4"),
  }),
  loc(["06046"], {
    "Hauteur": "en outre, hauteur frontale limitée à 12 m, 15 m pour les équipements d'intérêt collectif et services publics (art. 2.1.2)",
    "Implantation par rapport aux voies": "implantation admise à 3 m au moins de la limite d'emprise publique des voies (art. 2.1.3.1)",
    "Espaces verts et abords": "proportion d'espaces verts non réglementée (art. 2.4)",
  }, ["La hauteur frontale des constructions ne dépassera pas 12 m, 15 m pour les équipements d'intérêt collectif et services publics (art. 2.1.2)"]),
  loc(["06103"], {
    "Hauteur": "hauteur maximale des équipements d'intérêt collectif et services publics dépassable quand leurs caractéristiques techniques l'imposent (art. 2.1.2)",
  }),
  loc(["06025"], {
    "Espaces verts et abords": ev("15"),
    "Stationnement": ST_LE_BROC_2,
  }, [oEv("15"), O_ST_LE_BROC_2]),
  loc(["06122"], { "Aspect extérieur": "murs-bahuts de 0,70 m au plus (art. 2.2.9)" }),
  ...stationnement({ groupe: sans("06025"), sj: true, colomars: [ST_COLOMARS_SR1, O_ST_COLOMARS_SR1] }),
);

// Sous-zone UEc, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 46 à 53).
const UEC = communes(
  loc(["06059"], {
    "Emprise au sol": "emprise au sol non réglementée (art. 2.1.1)",
    "Hauteur": "10,50 m à l'égout au plus (art. 2.1.2)",
  }, ["La hauteur des constructions ne dépassera pas 10,50 m à l'égout (art. 2.1.2)"]),
  loc(["06032"], { "Implantation par rapport aux voies": "implantation non réglementée (art. 2.1.3.1)" }),
  ...stationnement(),
);

// Sous-zone UEd, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 54 à 64).
const UED = communes(
  loc(["06088"], {
    "Hauteur": `${NICE_CALCUL.replace("traité en espace vert de pleine terre", "traité en jardin et planté d'arbres")} ; ${NICE_DEPASSEMENTS.replace("travaux conservatoires, de sécurité, ascenseurs et mise en valeur", "travaux conservatoires, d'économie d'énergie, de sécurité et de mise en valeur")} (art. 2.1.2)`,
    "Implantation par rapport aux voies": "équipements d'intérêt collectif et services publics admis en surplomb ou enjambement des voies, emprises et reculs induits, dans leur tréfonds ou sous les viaducs, points d'appui possibles dans les voies ; dans les reculs induits : balcons et oriels de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,50 m, marquises de 3,50 m, parties enterrées affectées au stationnement, garages couverts et plantés et stationnement en contre-haut des voies, stationnement en contrebas sans dépasser le niveau de la voie ni excaver de plus de 1 m, accès et dalles limités au strict minimum, murs de soutènement de moins de 1,5 m en secteur UEd1 et de 2 m ailleurs (sans limite pour reconstituer le terrain ou réaliser les accès), bassins pluviaux enterrés, aires de conteneurs à ordures végétalisées, collecte pneumatique des déchets, locaux techniques des administrations publiques, infrastructures de voirie, auvents légers et ouverts aux entrées des hôtels et équipements publics, isolation thermique extérieure de 30 cm au plus, ouvrages de séparation, dispositifs enterrés de collecte des déchets, escaliers non fermés limités au minimum (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "dans les reculs induits : éléments architecturaux, balcons et oriels de 1,20 m de saillie au plus, débords de toiture de 1 m, corniches de 0,50 m, marquises de 3,50 m, dispositifs d'énergie renouvelable ou de récupération d'eau hors trame verte et bleue, travaux sur l'existant sans augmentation de volume, escaliers de secours et ascenseurs ajoutés à l'existant, équipements publics d'infrastructure, parties enterrées affectées au stationnement, accès limités au minimum, murs de soutènement de moins de 2 m (sans limite pour reconstituer le terrain ou réaliser les accès), bassins pluviaux enterrés, travaux de mise en valeur des bâtiments protégés (art. L.151-19), aires de conteneurs à ordures, collecte pneumatique des déchets, isolation thermique extérieure de 30 cm au plus, ouvrages de séparation, escaliers non fermés limités au minimum (art. 2.1.3.2)",
    "Aspect extérieur": NICE_MURS_BAHUTS,
    "Espaces verts et abords": "espaces verts de pleine terre plantés d'un arbre par tranche de 70 m², toute tranche entamée de 50 m² au moins comptant, sur un espace garantissant leur développement pérenne, sauf impossibilité dûment démontrée (art. 2.4)",
  }, ["Les espaces verts de pleine terre seront plantés d'un arbre par tranche de 70 m² (art. 2.4)"]),
  loc(["06147"], {
    "Hauteur": "10 m à l'égout au plus ; 14 m pour la tour de manœuvre (art. 2.1.2)",
    "Aspect extérieur": "clôture en grillage non doublée d'arbustes, avec 25 cm entre le sol et le bas de la clôture ; murs de clôture percés d'ouvertures, de préférence au sol, carrées et d'environ 8 cm de large (art. 2.2.9)",
  }, [
    "La hauteur des constructions ne dépassera pas 10 m à l'égout, 14 m pour la tour de manœuvre (art. 2.1.2)",
    "Un espace de 25 cm sera laissé entre le sol et le bas des clôtures en grillage (art. 2.2.9)",
  ]),
  ...stationnement({ gattieres: "groupe" }),
);

// Sous-zone UEn, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 143 à 150).
const UEN = communes(
  loc(["06032"], { "Implantation par rapport aux voies": "implantation non réglementée (art. 2.1.3.1)" }),
  ...stationnement(),
);

// Sous-zone UEp, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 151 à 158).
const UEP = communes(
  loc(["06088", "06123"], { "Aspect extérieur": SOUTENEMENTS_TCSP }),
  ...stationnement(),
);

// Sous-zone UEq, zone d'équipements d'intérêt collectif et de services publics (tome 2, pages PDF 159 à 167).
const UEQ = communes(
  loc(["06065"], {
    "Emprise au sol": LA_GAUDE_ANNEXE,
    "Hauteur": "4 m à l'égout au plus (art. 2.1.2)",
    "Espaces verts et abords": "50 % au moins du terrain plantés d'espaces verts (art. 2.4)",
  }, [O_LA_GAUDE_ANNEXE, "La hauteur des constructions ne dépassera pas 4 m à l'égout (art. 2.1.2)", oEv("50")]),
  loc(["06157"], {
    "Aspect extérieur": "annexes avec une seule porte d'entrée et une seule fenêtre (art. 2.2.2) ; capteurs solaires photovoltaïques et thermiques admis, intégrés à la toiture ou surélevés de 10 cm au plus (art. 2.2.7)",
  }, ["Les annexes ne comporteront qu'une porte d'entrée et une seule fenêtre (art. 2.2.2)"]),
  loc(["06088"], {
    "Aspect extérieur": NICE_MURS_BAHUTS,
    "Espaces verts et abords": NICE_ARBRES,
  }, [O_NICE_ARBRES]),
  ...stationnement(),
);

// Secteur UFb2, zones pavillonnaires, zone pavillonnaire (tome 2, pages PDF 244 à 254).
const UFB2 = communes(
  loc(["06149"], {
    "Destinations interdites": "dépôts et déversements de matériaux à l'air libre interdits sans exception, même liés à une opération autorisée (art. 1.2.4)",
    "Hauteur": "en outre, hauteur frontale limitée à 9 m, 10 m pour les équipements d'intérêt collectif et services publics (art. 2.1.2)",
    "Implantation par rapport aux voies": "à 20 m au moins de l'alignement de l'autoroute A8, sauf unités foncières situées en dessous de l'autoroute (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "extension ou surélévation de l'existant : retrait de 2 m au moins admis ; implantation en limite admise en adossement à une construction de même gabarit (art. 2.1.3.2)",
    "Aspect extérieur": `${ACCOLEES.replace(" (art. 2.2.2)", "")} ; murs de soutènement de 1,50 m au plus (art. 2.2.2 et 2.2.8)`,
    "Stationnement": "véhicules légers : logements, 1 place par tranche de 40 m² de surface de plancher, 1 place par logement au moins, plus 1 place visiteur par tranche de 5 lots ou 5 logements ; bureaux et commerce de détail, artisanat et autres activités, 1 place par tranche de 40 m² ; hôtels et autres hébergements touristiques, 1 place pour 2 chambres ; deux-roues motorisés et vélos : logements, 1 place par tranche de 150 m² au-delà de 200 m² de surface de plancher ; bureaux et commerce de détail, 1 place par tranche de 50 m² au-delà de 100 m² ; artisanat et autres activités, 1 place par tranche de 100 m² ; hôtels, 1 place pour 4 chambres (art. 2.5)",
  }, [
    "La hauteur frontale des constructions ne dépassera pas 9 m, 10 m pour les équipements d'intérêt collectif et services publics (art. 2.1.2)",
    "Les constructions se tiendront à 20 m au moins de l'alignement de l'autoroute A8, sauf unités foncières en dessous de l'autoroute (art. 2.1.3.1)",
    O_ACCOLEES,
    "Chaque logement disposera d'une place de stationnement par tranche de 40 m² de surface de plancher, une au moins (art. 2.5)",
  ]),
  loc(["06064"], {
    "Hauteur": "en outre, hauteur frontale limitée à 8,5 m et hauteur au faîtage à 10 m (art. 2.1.2)",
  }, ["La hauteur frontale des constructions ne dépassera pas 8,5 m, ni 10 m au faîtage (art. 2.1.2)"]),
  loc(["06114"], {
    "Implantation par rapport aux voies": "à l'alignement de la limite d'emprise publique des voies ; à 9 m au moins de la limite d'emprise publique des routes métropolitaines (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "retrait au moins égal à H/2, 5 m au moins (art. 2.1.3.2)",
    "Aspect extérieur": ACCOLEES,
  }, [
    "Les constructions s'implanteront à l'alignement des voies, et à 9 m au moins de la limite d'emprise publique des routes métropolitaines (art. 2.1.3.1)",
    "Les constructions se tiendront des limites séparatives à H/2 au moins, sans être à moins de 5 m (art. 2.1.3.2)",
    O_ACCOLEES,
  ]),
  ...stationnement({ gattieres: "7" }),
);

// Secteur UFb4, zones pavillonnaires, zone pavillonnaire (tome 2, pages PDF 271 à 286).
const UFB4 = communes(
  loc(["06120"], {
    "Destinations interdites": SET_CHANGEMENT,
    "Emprise au sol": "25 % au plus (art. 2.1.1)",
    "Hauteur": "en outre, hauteur au faîtage de 10 m et hauteur frontale de 12 m au plus (art. 2.1.2)",
    "Aspect extérieur": "annexes incorporées aux constructions principales (art. 2.2.2)",
  }, [
    "L'emprise au sol des constructions ne dépassera pas 25 % (art. 2.1.1)",
    "La hauteur des constructions ne dépassera pas 10 m au faîtage ni 12 m en hauteur frontale (art. 2.1.2)",
  ]),
  loc(["06157"], {
    "Destinations interdites": "commerces de détail (art. 1.1.3)",
    "Hauteur": "équipements d'intérêt collectif et services publics : 18 m au plus à l'égout et en hauteur frontale ; en outre, constructions en R+1 au plus (art. 2.1.2)",
    "Implantation par rapport aux voies": "le recul de 8 m des routes métropolitaines de la zone ne s'applique pas (art. 2.1.3.1)",
  }, ["Les constructions ne dépasseront pas R+1, et 18 m pour les équipements d'intérêt collectif et services publics (art. 2.1.2)"]),
  loc(["06122"], {
    "Destinations admises sous conditions": SJ_COMMERCE,
    "Hauteur": "en outre, hauteur frontale limitée à 9 m ; équipements d'intérêt collectif et services publics : 12 m à l'égout et 15 m en hauteur frontale (art. 2.1.2)",
    "Implantation par rapport aux voies": "le recul de 8 m des routes métropolitaines de la zone ne s'applique pas (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": "implantation sur les limites séparatives également admise (art. 2.1.3.2)",
    "Aspect extérieur": SJ_CLOTURES,
    "Espaces verts et abords": evPleineTerre("50"),
  }, [O_SJ_COMMERCE, oFrontale("9"), oEvPleineTerre("50")]),
  loc(["06123"], {
    "Destinations admises sous conditions": `${SLV_COMMERCES_OAP} (art. 1.2.4)`,
    "Mixité sociale et fonctionnelle": `${SLV_LINEAIRE} (art. 1.3.7)`,
    "Implantation par rapport aux voies": `${SLV_PISCINES}, l'exception de la zone (3 m) ne s'y appliquant pas ; ${SLV_EXISTANT} ; 4 m au moins de la limite d'emprise de la RM 6007 entre la limite communale ouest et l'avenue Cyrnos, le recul de 8 m des routes métropolitaines de la zone ne s'appliquant pas (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `à 4 m au moins des limites séparatives ; ${SLV_EXISTANT} (art. 2.1.3.2) ; ${SLV_ENTRE_BATIMENTS}`,
    "Aspect extérieur": `${SOUTENEMENTS_TCSP} ; ${SLV_CLOTURES}`,
    "Espaces verts et abords": `50 % au moins du terrain en espaces verts paysagers, dont la moitié au moins en pleine terre (25 %) ; ${SLV_COMMERCES_EV} (art. 2.4)`,
  }, [
    O_SLV_PISCINES,
    "Les constructions s'implanteront à 4 m au moins des limites séparatives (art. 2.1.3.2)",
    O_SLV_ENTRE_BATIMENTS,
    "50 % au moins du terrain sera aménagé en espaces verts paysagers, dont la moitié au moins en pleine terre (art. 2.4)",
  ]),
  loc(["06088"], {
    "Mixité sociale et fonctionnelle": NICE_T1_T2,
    "Hauteur": `${niceExistant("7")} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `implantation au droit ou en retrait des limites d'implantation et des marges de recul graphiques ; ${NICE_UF_VOIES} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${NICE_UF_LIMITES} ; ${niceAnnexes("5")}`,
    "Aspect extérieur": SOUTENEMENTS_TCSP,
    "Espaces verts et abords": NICE_ARBRES,
    "Stationnement": ST_NICE_VELOS,
  }, [O_NICE_T1_T2, "Les constructions nouvelles ne dépasseront pas 7 m à l'égout (art. 2.1.2)", O_NICE_ARBRES, O_ST_NICE_VELOS]),
  loc(["06006"], {
    "Mixité sociale et fonctionnelle": "dans les constructions identifiées au plan de zonage, changement de destination des commerces interdit (art. 1.3.7)",
    "Aspect extérieur": EIC_HORS_2_2,
  }),
  loc(["06011"], {
    "Hauteur": `${BEAULIEU_FRONTALE_NIVEAU} ; hauteur frontale de 7 m au plus ; ${SOUTENEMENTS_FRONTALE} (art. 2.1.2)`,
    "Implantation par rapport aux voies": BEAULIEU_GARAGES_VOIES,
    "Implantation par rapport aux limites séparatives": BEAULIEU_GARAGES_LIMITES,
    "Aspect extérieur": `${ACCOLEES} ; ${BEAULIEU_TOITURES}`,
    "Espaces verts et abords": evPleineTerre("60"),
    "Stationnement": ST_BEAULIEU,
  }, [oFrontale("7"), O_ACCOLEES, oEvPleineTerre("60")]),
  loc(["06032"], {
    "Hauteur": frontale("9"),
    "Aspect extérieur": "sur la moyenne et la basse corniche, dans la bande de 20 m du plan de zonage depuis la limite de la voie ou de l'emprise publique, linéaire de façade des constructions de 12 m au plus (art. 2.2.1)",
    "Espaces verts et abords": evPleineTerre("65"),
  }, [oFrontale("9"), "Dans la bande de 20 m du plan de zonage sur la moyenne et la basse corniche, le linéaire de façade ne dépassera pas 12 m (art. 2.2.1)", oEvPleineTerre("65")]),
  loc(["06059"], {
    "Hauteur": frontale("8,5"),
    "Implantation par rapport aux voies": EZE_RECULS,
    "Aspect extérieur": EZE_BALCONS,
    "Espaces verts et abords": evPleineTerre("70"),
  }, [oFrontale("8,5"), oEvPleineTerre("70")]),
  loc(["06020"], { "Hauteur": frontale("8,5") }, [oFrontale("8,5")]),
  loc(["06066"], {
    "Hauteur": "en outre, hauteur frontale limitée à 9 m sur les terrains de plus de 25 % de pente (art. 2.1.2)",
  }, ["Sur un terrain de plus de 25 % de pente, la hauteur frontale ne dépassera pas 9 m (art. 2.1.2)"]),
  loc(["06065"], {
    "Emprise au sol": LA_GAUDE_ANNEXE,
    "Implantation par rapport aux voies": LA_GAUDE_VOIES,
    "Implantation par rapport aux limites séparatives": LA_GAUDE_GARAGES,
    "Espaces verts et abords": evPleineTerre("55"),
  }, [O_LA_GAUDE_ANNEXE, oEvPleineTerre("55")]),
  loc(["06117"], {
    "Espaces verts et abords": "35 % au moins du terrain en espaces verts, dont 60 % traités en pleine terre (art. 2.4)",
    "Stationnement": ST_SAINT_BLAISE,
  }, ["35 % au moins du terrain sera aménagé en espaces verts, dont 60 % en pleine terre (art. 2.4)", O_ST_SAINT_BLAISE]),
  ...stationnement({ groupe: sans("06117"), sj: true }),
);

// Secteur UFb7, zones pavillonnaires, zone pavillonnaire (tome 2, pages PDF 314 à 329).
const UFB7 = communes(
  loc(["06075"], {
    "Destinations interdites": `camping-cars, villages de vacances, ${LEVENS_DEPOTS} (art. 1.1.3)`,
    "Destinations admises sous conditions": "commerces de détail de 250 m² de surface de plancher au plus (art. 1.2.4)",
    "Emprise au sol": r151("2.1.1"),
    "Hauteur": `en outre, hauteur frontale limitée à 9 m ; autres équipements recevant du public : 8 m à l'égout au plus ; ${LEVENS_HAUTEUR}`,
    "Implantation par rapport aux voies": r151("2.1.3.1"),
    "Implantation par rapport aux limites séparatives": `${LEVENS_LIMITES.replace(" (art. 2.1.3.2)", "")} ; ${r151("2.1.3.2")}`,
    "Espaces verts et abords": `totalité des espaces verts en pleine terre ; 60 % du terrain en espaces verts de pleine terre ; ${r151("2.4")}`,
    "Stationnement": ST_LEVENS,
  }, [oFrontale("9"), oEvPleineTerre("60"), O_ST_GROUPE_60]),
  loc(["06126"], {
    "Destinations interdites": "activités économiques de toute nature (art. 1.1.3)",
    "Implantation par rapport aux voies": "constructions distantes d'au moins 8 m de l'axe et 3 m des limites d'emprise des voies existantes, à modifier ou à créer, ouvertes à la circulation automobile (art. 2.1.3.1)",
    "Implantation par rapport aux limites séparatives": `distance horizontale de tout point des constructions au point le plus proche des limites séparatives au moins égale à la différence d'altitude entre ces deux points (l ≥ da), 1 m au moins (art. 2.1.3.2) ; ${SMV_ENTRE_BATIMENTS}`,
    "Aspect extérieur": "sur un terrain de plus de 20 % de pente, garage admis en frange de propriété, de préférence en retrait de l'emprise publique pour stationner un véhicule devant son entrée (art. 2.2.2) ; toitures-terrasses admises en prolongement de l'habitat accessible en permanence, sur 30 % au plus d'un étage courant, toitures simples, généralement à deux pentes et en tuiles (art. 2.2.4) ; panneaux solaires intégrés à la composition architecturale, climatiseurs et paraboles en façade interdits (art. 2.2.7) ; murs de soutènement de 2 m de haut et 20 m de long au plus, en pierres locales appareillées ou enduits teintés dans la masse ou badigeonnés, blanc interdit en grande surface (art. 2.2.8)",
    "Espaces verts et abords": "espaces libres de toute construction traités et plantés, sur 50 % au moins du terrain constructible (art. 2.4)",
    "Stationnement": "logements : 2 places par logement, dont une couverte ; extensions, réhabilitations et changements d'affectation d'activité en habitat : 1 place par tranche entamée de 80 m² de surface de plancher (art. 2.5)",
  }, [
    "Les constructions se tiendront à 8 m au moins de l'axe et à 3 m au moins des limites d'emprise des voies ouvertes à la circulation automobile (art. 2.1.3.1)",
    "Les constructions se tiendront des limites séparatives à une distance au moins égale à la différence d'altitude, 1 m au moins (art. 2.1.3.2)",
    O_SMV_ENTRE_BATIMENTS,
    "Les murs de soutènement ne dépasseront pas 2 m de hauteur ni 20 m de longueur (art. 2.2.8)",
    "Chaque logement disposera de 2 places de stationnement, dont une couverte (art. 2.5)",
  ]),
  loc(["06046"], {
    "Destinations admises sous conditions": "commerces de détail de 250 m² de surface de plancher au plus ; serres intégrées au paysage (art. 1.2.4)",
    "Hauteur": "en outre, hauteur frontale limitée à 10 m, 12 m pour les équipements d'intérêt collectif et services publics ; annexes de 2,70 m (art. 2.1.2)",
    "Implantation par rapport aux voies": `${r151("2.1.3.1").replace(" (art. 2.1.3.1)", "")} ; implantation des annexes non réglementée dans les reculs induits (art. 2.1.3.1)`,
    "Aspect extérieur": `${COLOMARS_TOITURES} ; bassins de piscine blancs et bleu vif admis (art. 2.2.10)`,
    "Espaces verts et abords": "totalité des espaces verts en pleine terre (art. 2.4)",
  }, ["La hauteur frontale des constructions ne dépassera pas 10 m, 12 m pour les équipements d'intérêt collectif et services publics (art. 2.1.2)", O_COLOMARS_TOITURES, "La totalité des espaces verts sera en pleine terre (art. 2.4)"]),
  loc(["06122"], {
    "Destinations admises sous conditions": SJ_COMMERCE,
    "Hauteur": frontale("9"),
    "Aspect extérieur": `${SJ_TOITURES} ; ${SJ_CLOTURES}`,
  }, [O_SJ_COMMERCE, oFrontale("9")]),
  loc(["06088"], {
    "Mixité sociale et fonctionnelle": NICE_T1_T2,
    "Hauteur": `${niceExistant("7")} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `implantation au droit ou en retrait des limites d'implantation et des marges de recul graphiques ; ${NICE_PAILLON} ; ${NICE_UF_VOIES} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${NICE_UF_LIMITES} ; ${niceAnnexes("7")}`,
    "Espaces verts et abords": NICE_ARBRES,
    "Stationnement": ST_NICE_VELOS,
  }, [O_NICE_T1_T2, "Les constructions nouvelles ne dépasseront pas 7 m à l'égout (art. 2.1.2)", O_NICE_PAILLON, O_NICE_ARBRES, O_ST_NICE_VELOS]),
  loc(["06065"], {
    "Emprise au sol": LA_GAUDE_ANNEXE,
    "Hauteur": LA_GAUDE_HAUTEUR_UF,
    "Implantation par rapport aux voies": `${r151("2.1.3.1").replace(" (art. 2.1.3.1)", "")} ; ${LA_GAUDE_VOIES}`,
    "Implantation par rapport aux limites séparatives": `${r151("2.1.3.2").replace(" (art. 2.1.3.2)", "")} ; ${LA_GAUDE_GARAGES}`,
    "Espaces verts et abords": evPleineTerre("55"),
  }, [O_LA_GAUDE_ANNEXE, O_LA_GAUDE_HAUTEUR_UF, oFrontale("9"), oEvPleineTerre("55")]),
  loc(["06025"], {
    "Emprise au sol": `sur le secteur Saint-Antoine, emprise au sol de l'ensemble des constructions du secteur limitée à 2 000 m² ; ${r151("2.1.1")}`,
    "Hauteur": "en outre, hauteur frontale limitée à 9 m sur les terrains de plus de 25 % de pente (art. 2.1.2)",
    "Implantation par rapport aux voies": r151("2.1.3.1"),
    "Implantation par rapport aux limites séparatives": r151("2.1.3.2"),
    "Espaces verts et abords": `60 % au moins du terrain en espaces verts de pleine terre ; ${r151("2.4")}`,
    "Stationnement": ST_LE_BROC_2,
  }, ["Sur le secteur Saint-Antoine, l'emprise au sol de l'ensemble des constructions ne dépassera pas 2 000 m² (art. 2.1.1)", oEvPleineTerre("60"), O_ST_LE_BROC_2]),
  loc(["06011"], {
    "Hauteur": `${BEAULIEU_FRONTALE_NIVEAU} (art. 2.1.2)`,
    "Implantation par rapport aux voies": BEAULIEU_GARAGES_VOIES,
    "Implantation par rapport aux limites séparatives": BEAULIEU_GARAGES_LIMITES,
    "Aspect extérieur": `${ACCOLEES} ; ${BEAULIEU_TOITURES}`,
    "Stationnement": ST_BEAULIEU,
  }, ["La hauteur frontale ne dépassera la hauteur à l'égout que d'un niveau et de 3 m au plus (art. 2.1.2)", O_ACCOLEES]),
  loc(["06020"], { "Hauteur": frontale("9") }, [oFrontale("9")]),
  loc(["06147"], { "Aspect extérieur": ACCOLEES }, [O_ACCOLEES]),
  loc(["06114"], {
    "Implantation par rapport aux limites séparatives": "sur une même unité foncière, constructions non contiguës à 10 m au moins l'une de l'autre (art. 2.1.3.3)",
  }, ["Sur une même unité foncière, deux constructions non contiguës seront à 10 m au moins l'une de l'autre (art. 2.1.3.3)"]),
  loc(["06123"], {
    "Implantation par rapport aux voies": `${SLV_PISCINES}, l'exception de la zone (3 m) ne s'y appliquant pas ; ${SLV_EXISTANT} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${SLV_EXISTANT} (art. 2.1.3.2) ; ${SLV_ENTRE_BATIMENTS}`,
    "Aspect extérieur": SLV_CLOTURES,
    "Espaces verts et abords": "50 % au moins de la superficie des espaces verts paysagers végétalisée, dont 50 % au moins en pleine terre (art. 2.4)",
  }, [O_SLV_PISCINES, O_SLV_ENTRE_BATIMENTS]),
  ...stationnement({ groupe: sans("06025"), sj: true, gaude: true, vence: [ST_VENCE_UF, O_ST_VENCE_UF], colomars: [ST_COLOMARS_SR1, O_ST_COLOMARS_SR1] }),
);

// Secteur UFc1, zones pavillonnaires, zone pavillonnaire de faible densité (tome 2, pages PDF 354 à 371).
const UFC1 = communes(
  loc(["06157"], {
    "Destinations interdites": "commerce de détail (art. 1.1.3)",
    "Hauteur": "en outre, hauteur frontale limitée à 8,5 m ; équipements publics : 12 m à l'égout au plus ; constructions en R+1 au plus (art. 2.1.2)",
    "Espaces verts et abords": ev("70"),
  }, [oFrontale("8,5"), "Les constructions ne dépasseront pas R+1 (art. 2.1.2)", oEv("70")]),
  loc(["06159"], {
    "Destinations interdites": "commerce de détail (art. 1.1.3)",
    "Emprise au sol": "équipements d'intérêt collectif et services publics : 30 % au plus ; établissements d'enseignement, de santé et d'action sociale : 12 % au plus (art. 2.1.1) ; emprise des pergolas et treilles fixes exclue du calcul (art. 2.2.1)",
    "Hauteur": `en outre, hauteur frontale de 7 m au plus ; ${SOUTENEMENTS_FRONTALE} ; établissements d'enseignement, de santé et d'action sociale : 9 m à l'égout et en hauteur frontale au plus (art. 2.1.2)`,
    "Implantation par rapport aux voies": "dans les reculs induits, aires et constructions de stationnement admises si leur hauteur ne dépasse pas 2,50 m à l'égout et 3 m au faîtage (art. 2.1.3.1)",
    "Aspect extérieur": "équipements, constructions et superstructures en toiture non liés à une nécessité technique ou de sécurité du seul bâtiment interdits ; brise-soleil participant à la composition architecturale admis jusqu'à 1 m au-dessus de l'étanchéité (art. 2.2.4)",
    "Espaces verts et abords": "60 % du terrain en espaces verts de pleine terre ; établissements d'enseignement, de santé et d'action sociale : 40 % au moins du terrain en espaces verts de pleine terre (art. 2.4)",
    "Stationnement": ST_VILLEFRANCHE,
  }, [oFrontale("7"), oEvPleineTerre("60"), O_ST_VILLEFRANCHE]),
  loc(["06060"], {
    "Destinations interdites": "camping-cars, dépôts sauvages et déversements de matériaux de toute nature (art. 1.1.3)",
    "Hauteur": "en outre, hauteur frontale limitée à 9 m, R+1, soit deux niveaux ; annexes de 3 m au faîtage ou 2,50 m à l'égout (art. 2.1.2)",
    "Implantation par rapport aux limites séparatives": "bâtiments d'une même propriété à 10 m au moins les uns des autres, 5 m pour les équipements collectifs et les annexes ; recul non exigé pour une annexe de 30 m² d'emprise et 2,50 m à l'égout au plus, les constructions enterrées, les rampes de parking, accès, escaliers, murets et clôtures (art. 2.1.3.3)",
    "Aspect extérieur": "dispositifs d'énergie renouvelable non positionnés au sol (art. 2.2.7) ; restanques en pierres sèches du pays (art. 2.2.8) ; clôtures en panneaux pleins interdites (art. 2.2.9)",
    "Espaces verts et abords": evPleineTerre("70"),
  }, [oFrontale("9"), "Les bâtiments d'une même propriété seront à 10 m au moins les uns des autres, 5 m pour les équipements collectifs et les annexes (art. 2.1.3.3)", oEvPleineTerre("70")]),
  loc(["06075"], {
    "Destinations interdites": `camping-cars, villages de vacances, commerces de détail, ${LEVENS_DEPOTS} (art. 1.1.3)`,
    "Emprise au sol": r151("2.1.1"),
    "Hauteur": `en outre, hauteur frontale limitée à 9 m ; ${LEVENS_HAUTEUR}`,
    "Implantation par rapport aux voies": `${r151("2.1.3.1").replace(" (art. 2.1.3.1)", "")} ; constructions à 5 m de la limite d'emprise publique des voies ou de la marge de recul graphique (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${LEVENS_LIMITES.replace(" (art. 2.1.3.2)", "")} ; ${r151("2.1.3.2")}`,
    "Espaces verts et abords": `70 % au moins du terrain en espaces verts de pleine terre ; ${r151("2.4")}`,
    "Stationnement": ST_LEVENS,
  }, [oFrontale("9"), oEvPleineTerre("70"), O_ST_GROUPE_60]),
  loc(["06046"], {
    "Destinations admises sous conditions": "commerces de détail de 250 m² (sic, « 250 m ») de surface de plancher au plus ; serres intégrées au paysage ; annexes nécessaires aux habitations existantes de la zone (art. 1.2.4)",
    "Emprise au sol": "12 % au plus (art. 2.1.1)",
    "Hauteur": "en outre, hauteur frontale limitée à 10 m, 12 m pour les équipements d'intérêt collectif et services publics (art. 2.1.2)",
    "Aspect extérieur": COLOMARS_TOITURES,
    "Espaces verts et abords": evPleineTerre("50"),
  }, ["L'emprise au sol des constructions ne dépassera pas 12 % (art. 2.1.1)", O_COLOMARS_TOITURES, oEvPleineTerre("50")]),
  loc(["06122"], {
    "Destinations admises sous conditions": SJ_COMMERCE,
    "Hauteur": "en outre, hauteur frontale limitée à 9 m ; équipements d'intérêt collectif et services publics : 12 m à l'égout et 15 m en hauteur frontale (art. 2.1.2)",
    "Aspect extérieur": `${SJ_TOITURES} ; ${SJ_CLOTURES}`,
  }, [O_SJ_COMMERCE, oFrontale("9")]),
  loc(["06123"], {
    "Destinations admises sous conditions": "dans une opération d'ensemble couverte par une orientation d'aménagement et de programmation, commerces de détail au-delà de 500 m² de surface de plancher, à la mesure des besoins de l'opération (art. 1.2.4)",
    "Emprise au sol": "dans le périmètre de l'orientation d'aménagement et de programmation les Pugets Nord, 12 % au plus (art. 2.1.1)",
    "Hauteur": "dans le périmètre de l'orientation d'aménagement et de programmation les Pugets Nord, hauteur à l'égout majorable à 9 m sur 60 % de l'emprise des constructions (art. 2.1.2)",
    "Implantation par rapport aux voies": `${SLV_PISCINES}, l'exception de la zone (3 m) ne s'y appliquant pas ; ${SLV_EXISTANT} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${SLV_EXISTANT} (art. 2.1.3.2) ; ${SLV_ENTRE_BATIMENTS}`,
    "Aspect extérieur": SLV_CLOTURES,
    "Espaces verts et abords": "70 % au moins du terrain en espaces verts de pleine terre, sauf dans le périmètre de l'orientation d'aménagement et de programmation des Pugets Nord (art. 2.4)",
  }, [O_SLV_PISCINES, O_SLV_ENTRE_BATIMENTS, "Hors du périmètre des Pugets Nord, 70 % au moins du terrain sera aménagé en espaces verts de pleine terre (art. 2.4)"]),
  loc(["06088"], {
    "Mixité sociale et fonctionnelle": NICE_T1_T2,
    "Hauteur": `${niceExistant("7")} (art. 2.1.2)`,
    "Implantation par rapport aux voies": `implantation au droit ou en retrait des limites d'implantation et des marges de recul graphiques ; ${NICE_PAILLON} ; ${NICE_UF_VOIES} (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": `${NICE_UF_LIMITES} ; ${niceAnnexes("7")}`,
    "Espaces verts et abords": `50 % au moins du terrain en espaces verts, dont 35 % en pleine terre ; ${NICE_ARBRES}`,
    "Stationnement": ST_NICE_VELOS,
  }, [O_NICE_T1_T2, "Les constructions nouvelles ne dépasseront pas 7 m à l'égout (art. 2.1.2)", O_NICE_PAILLON, "50 % au moins du terrain sera aménagé en espaces verts, dont 35 % en pleine terre (art. 2.4)", O_NICE_ARBRES, O_ST_NICE_VELOS]),
  loc(["06059"], {
    "Emprise au sol": "15 % au plus (art. 2.1.1)",
    "Hauteur": frontale("8,5"),
    "Implantation par rapport aux voies": EZE_RECULS,
    "Aspect extérieur": EZE_BALCONS,
    "Espaces verts et abords": "80 % au moins du terrain en espaces verts ; allées, terrasses et aires de stationnement en matériaux perméables ou système identique (art. 2.4)",
  }, ["L'emprise au sol des constructions ne dépassera pas 15 % (art. 2.1.1)", oFrontale("8,5"), oEv("80")]),
  loc(["06065"], {
    "Emprise au sol": LA_GAUDE_ANNEXE,
    "Hauteur": LA_GAUDE_HAUTEUR_UF,
    "Implantation par rapport aux voies": r151("2.1.3.1"),
    "Implantation par rapport aux limites séparatives": `${r151("2.1.3.2").replace(" (art. 2.1.3.2)", "")} ; ${LA_GAUDE_GARAGES}`,
    "Espaces verts et abords": evPleineTerre("65"),
  }, [O_LA_GAUDE_ANNEXE, O_LA_GAUDE_HAUTEUR_UF, oFrontale("9"), oEvPleineTerre("65")]),
  loc(["06147"], {
    "Emprise au sol": "dans le périmètre SR1 du plan de zonage, 35 % au plus (art. 2.1.1)",
    "Hauteur": "dans le périmètre SR1 du plan de zonage, 12 m à l'égout au plus (art. 2.1.2)",
    "Aspect extérieur": ACCOLEES,
    "Espaces verts et abords": "dans le périmètre SR1 du plan de zonage, 45 % au moins du terrain en espaces verts (art. 2.4)",
  }, [O_ACCOLEES]),
  loc(["06011"], {
    "Hauteur": `en outre, hauteur frontale de 7 m au plus ; ${SOUTENEMENTS_FRONTALE} (art. 2.1.2)`,
    "Implantation par rapport aux voies": BEAULIEU_GARAGES_VOIES,
    "Implantation par rapport aux limites séparatives": BEAULIEU_GARAGES_LIMITES,
    "Aspect extérieur": BEAULIEU_TOITURES,
    "Espaces verts et abords": evPleineTerre("80"),
    "Stationnement": ST_BEAULIEU,
  }, [oFrontale("7"), oEvPleineTerre("80")]),
  loc(["06033"], {
    "Hauteur": frontale("10"),
    "Implantation par rapport aux voies": `${CARROS_COURS_D_EAU} ; à 5 m au moins de la limite d'emprise publique des voies ; constructions de plus de 4 logements : développé de façade de 15 m linéaires au plus (art. 2.1.3.1)`,
    "Implantation par rapport aux limites séparatives": "à 5 m au moins des limites séparatives ; constructions de plus de 4 logements : développé de façade de 15 m linéaires au plus (art. 2.1.3.2) ; bâtiments d'une même propriété à 10 m au moins les uns des autres (art. 2.1.3.3)",
    "Espaces verts et abords": evPleineTerre("75"),
  }, [oFrontale("10"), "Une construction de plus de 4 logements n'aura pas plus de 15 m linéaires de développé de façade (art. 2.1.3.1)", "Les bâtiments d'une même propriété seront à 10 m au moins les uns des autres (art. 2.1.3.3)", oEvPleineTerre("75")]),
  loc(["06034"], {
    "Hauteur": "hauteur non réglementée pour les équipements d'intérêt collectif et services publics (art. 2.1.2)",
    "Aspect extérieur": `${EQUIPEMENTS_HORS_2_2} (art. 2.2.1) ; ${COLOMARS_TOITURES}`,
  }, [O_COLOMARS_TOITURES]),
  loc(["06066"], {
    "Hauteur": frontale("9"),
    "Aspect extérieur": "annexes incorporées aux constructions principales (art. 2.2.2)",
    "Espaces verts et abords": ev("70"),
  }, [oFrontale("9"), oEv("70")]),
  loc(["06006"], {
    "Aspect extérieur": EIC_HORS_2_2,
    "Espaces verts et abords": ev("85"),
  }, [oEv("85")]),
  loc(["06121"], { "Espaces verts et abords": ev("70") }, [oEv("70")]),
  loc(["06117"], {
    "Espaces verts et abords": "50 % au moins du terrain en espaces verts, dont 35 % en pleine terre (art. 2.4)",
    "Stationnement": ST_SAINT_BLAISE,
  }, ["50 % au moins du terrain sera aménagé en espaces verts, dont 35 % en pleine terre (art. 2.4)", O_ST_SAINT_BLAISE]),
  loc(["06064"], { "Aspect extérieur": "toitures-terrasses interdites (art. 2.2.4)" }),
  ...stationnement({ groupe: sans("06117"), sj: true, gaude: true, falicon: true, gattieres: "7", vence: [ST_VENCE_UF, O_ST_VENCE_UF], colomars: [ST_COLOMARS_SR1, O_ST_COLOMARS_SR1] }),
);

// Sous-zone ULd, équipements sportifs et de loisirs (tome 2, pages PDF 462 à 467).
const ULD = communes(
  loc(["06159"], {
    "Hauteur": "7 m au plus à l'égout et en hauteur frontale (art. 2.1.2)",
    "Stationnement": ST_VILLEFRANCHE,
  }, ["La hauteur des constructions ne dépassera pas 7 m à l'égout ni en hauteur frontale (art. 2.1.2)", O_ST_VILLEFRANCHE]),
  ...stationnement(),
);

// Sous-zone UMd, équipements portuaires et balnéaires (tome 2, pages PDF 501 à 507).
const UMD = communes(...stationnement({ gattieres: "groupe" }));

export const COMMUNES = {
  UAc: UAC, UBe: UBE, UCf: UCF, UDc: UDC, UDf: UDF, UDh: UDH,
  UEa: UEA, UEc: UEC, UEd: UED, UEn: UEN, UEp: UEP, UEq: UEQ,
  UFb2: UFB2, UFb4: UFB4, UFb7: UFB7, UFc1: UFC1, ULd: ULD, UMd: UMD,
};
