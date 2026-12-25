// OAP du PLUm (modification simplifiée n° 3), partie 5 : OAP sectorielle Plaine du Var (Nice), OAP thématique
// Collines, orientations générales communes à chaque OAP et OAP thématiques Climat Air Énergie Eau, Mobilité
// générale et Commerce. Résumé par sujet des orientations qui s'imposent aux projets dans un rapport de
// compatibilité. Module pur, sans import.

export const OAP = {
  "Plaine du Var (Nice)": {
    nom: "OAP Plaine du Var",
    commune: "06088",
    pages: "p. 439 à 525",
    orientations: {
      "Vocation et programme":
        "Ensemble de l'OAP : ville mixte avec 30 % de logements locatifs sociaux, sauf le quartier du Grand Stade (25 %). Le plan guide n'est pas opposable. " +
        "Les Combes (séquence 1) : constructions en majorité dédiées au BTP, confortement du commerce existant, quelques habitations pour actifs ou saisonniers. Zone Ouest le long du boulevard du Mercantour : commerces. Zone Est en pied de colline : artisanat et quelques services. Zone centrale mixte : quelques logements, BTP, bureaux, petits commerces et une placette. Surfaces de plancher maximales : le long du boulevard du Mercantour 8 000 m² (1 000 m² activités et services, 1 000 m² bureaux, 6 000 m² commerces) ; îlots au Nord et au Sud du secteur central 32 000 m² (22 000 m² activités et services, 10 000 m² bureaux) ; secteur central 5 000 m² (1 000 m² activités et services, 1 000 m² bureaux, 1 000 m² petits commerces, 2 000 m² habitat) ; le long du canal des Arrosants 15 000 m² (12 000 m² activités et services, commerce admis seulement s'il relève du retrait de commandes télénumériques, 3 000 m² bureaux). " +
        "Lingostière (séquence 1) : quartier mixte appuyé sur le PEM, commerces existants requalifiés au Nord et activités économiques. À terme, la zone Sud, aujourd'hui inconstructible, accueille surtout des activités économiques ; le pied de coteau Est pourrait recevoir des programmes plus résidentiels. " +
        "Saint-Isidore (séquence 2) : activités liées à l'agriculture (production, distribution, formation, espaces pédagogiques) ; le traitement de la lisière agricole dans son épaisseur permet d'y accueillir des lieux pédagogiques, de formation et de vente. " +
        "Grand Stade (séquence 3) : sont autorisés habitation, hébergement hôtelier, bureaux, commerce, artisanat, industrie, entrepôt et équipements d'intérêt collectif compatibles avec l'OAP. Toute opération d'au moins 1 500 m² de surface de plancher de logement comporte au moins 25 % de logements sociaux. " +
        "Les Arboras (séquence 4) : stricte préservation et valorisation de la zone agricole Nord ; à terme, quartier mixte au Sud avec socles animés sur les voies structurantes, large typologie de logements et équipements de quartier. Un espace test agricole est accueilli aux Baraques. Le schéma de principe porte un secteur à vocation hospitalière (Pôle Santé). " +
        "Méridia (séquence 5) : ZAC d'environ 24 ha, programme prévisionnel d'environ 350 000 m² de surface de plancher hors parcs de stationnement enterrés ou en silo : 175 000 m² de logements (35 % locatif social, intermédiaire et accession sociale ; 65 % libre), 60 000 m² de bureaux, 40 000 m² de R&D, 17 000 m² d'hôtellerie, commerces et services de proximité, 21 000 m² d'activités (show-rooms), 36 000 m² d'équipements. Les immeubles conservés et le programme Sky Valley en sont exclus. Les 2 500 logements comptent 30 % de locatifs sociaux (PLUS, PLAI, PLS), 5 % d'accession sociale et 60 % d'accession et locatif libre et maîtrisé ; les 30 % s'apprécient sur toute la ZAC, non parcelle par parcelle. " +
        "Méridia secteur n° 1 (nord, terrains Renault) : ateliers et showrooms Renault en vitrine sur le boulevard du Mercantour, bureaux ou R&D le long du boulevard, logements à privilégier au nord et à l'est de la traverse Sainte-Marguerite ; au moins 30 % de la surface de plancher de logement en locatif social et 20 % à prix maîtrisés ; programmation prévisionnelle de 93 750 m² (48 700 m² logements, 10 300 m² bureaux, 16 250 m² activités, 6 000 m² R&D, 12 500 m² équipements). " +
        "Méridia secteur n° 2 (sud, Nice Matin) : programme mixte à privilégier, avec bureaux ou R&D à privilégier sur le boulevard du Mercantour, pouvant se superposer à un showroom de 1 ou 2 niveaux, logements en second rang, logements sur l'emprise libérée par Lidl ; mêmes 30 % et 20 % ; programmation prévisionnelle de 42 950 m² (14 400 m² logement, 18 800 m² bureaux, 1 750 m² activités, 6 800 m² R&D, 1 200 m² commerces et services). " +
        "Méridia secteur n° 3 (cœur de quartier) : tertiaire en périphérie (avenue Simone Veil, boulevard du Mercantour), résidentiel au cœur ; services et commerces en pied d'immeuble autour de la place et du cours Méridia ; pôle intergénérationnel avec groupe scolaire de 10 classes, crèche publique de 40 places et CMAPA ; mêmes 30 % et 20 % ; programmation prévisionnelle de 131 900 m² (92 750 m² logement y compris CMAPA, 11 100 m² bureaux, 3 600 m² activités, 6 250 m² R&D, 14 700 m² commerces et services, 3 500 m² Pôle Enfance). " +
        "Saint-Augustin Nord (séquence 6) : diversification de l'habitat pour réduire encore le taux de logements locatifs sociaux, logements adaptés aux besoins locaux ; îlots mixtes logements et activités pouvant être dessinés le long du boulevard du Mercantour ; offre commerciale favorisée sur ce boulevard, par exemple par des commerces en pied d'immeuble. " +
        "Îlot Cassin-Bessi (séquence 6) : activités économiques et de service ; programme de l'ordre de 25 000 m² de surface de plancher, dont environ 3 000 m² de commerces et 22 000 m² de services (bureaux, hôtellerie) ; aucun logement, le site étant soumis au Plan d'Exposition au Bruit. " +
        "(p. 443, 453, 456, 462, 466, 468, 470, 472, 477, 480, 486, 490, 492, 494, 503, 504, 509, 512, 513, 515, 521, 522 et 523)",
      "Organisation et formes urbaines":
        "Ensemble de l'OAP : ville dense, aux constructibilités proches de la ville constituée ; porosités d'îlots par venelles piétonnes et voies de desserte en zone 20 ; espaces ouverts accessibles au public avec mise en sécurité nocturne ; schéma de principe p. 457 et 458. " +
        "Les Combes : limite d'implantation des constructions au-dessus du sol à 12 m à l'Ouest de la voie Nord-Sud de 16 m ; marge de recul de 8 m à l'Est de cette voie (noue de 4 m et retrait de 4 m de la berge) ; marge de recul de 5 m à l'Ouest du canal des Arrosants ; ces reculs figurent au plan de zonage. Partie centrale sans construction ; zones à bâtir sur les points hauts de part et d'autre ; trame bâtie aérée ; perspectives visuelles par des emprises, hauteurs et coefficients de végétalisation différenciés. " +
        "Lingostière : desserte interne structurante comme élément régulateur du plan de composition ; schémas de principe p. 472 à 475. " +
        "Saint-Isidore : centralité sur le noyau villageois ; habitat intermédiaire de type ville-jardin privilégié, plus dense que la maison individuelle et moins que le collectif ; chemins et espaces piétons ; schéma de principe p. 481 et 482. " +
        "Grand Stade : constructions de l'espace de jonction renforçant l'interface entre le stade et l'écoquartier ; schéma de principe p. 487 et 488. " +
        "Les Arboras : urbanisation accompagnant les axes Nord-Sud avec façades animées ; îlots ouverts sur le parc linéaire de l'Ouest ; centralités autour d'espaces publics et d'équipements ; schéma de principe p. 493 et 494. " +
        "Bande urbaine (séquence 5) : îlots ouverts, traversants et poreux ; traversées piétonnes Est-Ouest d'usage public sur les limites parcellaires, couvrant au global une emprise de 10 m de large ; socles occupant toute l'emprise dévolue au bâti et aux jardins privés sur dalle ; angles d'îlot tenus entre les perméabilités depuis le boulevard du Mercantour ; façades de plus de 19 m de large interdites sur les voies et venelles transversales Est-Ouest et sur le parc ; percées d'au moins 10 m entre blocs bâtis ; schéma de principe p. 501 et 502. " +
        "Méridia secteur n° 1 : socle d'activités permettant la création de la traverse Sainte-Marguerite ; tissu discontinu préservant des porosités visuelles entre le lycée et les jardins Sainte-Marguerite ; îlot Robini terminé par une façade ouest sur le parc ; schéma p. 511. Secteur n° 2 : hypothèse d'une petite voie Est-Ouest nouvelle entre l'avenue du Mercantour et la rue Emmanuel Grout ; desserte des logements par cour et sente Est-Ouest privilégiée, plots ménageant vues lointaines et ensoleillement ; venelles Nord-Sud ; schéma p. 513 et 514. Secteur n° 3 : schéma p. 516. " +
        "Saint-Augustin Nord : volumes bâtis différenciés ; nouveau front bâti économique et mixte pouvant être constitué sur le boulevard du Mercantour. " +
        "Îlot Cassin-Bessi : implantation en bordure des voies pour renforcer le front urbain ; façades traitées avec le même soin du point le plus haut jusqu'au sol, sans effet de socle sur les rues Cassin et Bessi ; traversée piétonne privée d'au moins 3 m reliant l'avenue Saint-Augustin au boulevard René Cassin, non forcément rectiligne, position indicative, pouvant être surplombée ; emplacement réservé de voirie et espaces publics à l'angle de l'avenue Saint-Augustin et de la rue Bessi. " +
        "(p. 456, 464 à 466, 472, 477, 480, 486, 492, 498 à 500, 509, 512, 522, 523 et 524)",
      "Hauteurs et densité":
        "Ensemble de l'OAP : rez-de-chaussée actifs ; pour les bâtiments de 3 niveaux et plus, hauteur libre sous plafond équivalente à 2 niveaux, en particulier aux abords des arrêts de transports en commun. " +
        "Les Combes : hauteurs adaptées pour préserver les vues sur le grand paysage et compatibles avec le PPRI ; emprise au sol de 50 % en zones 85 et 86 du PPRI et de 30 % en zone 83. " +
        "Les Arboras : possibles points de sur-hauteur en signal, densité verticale plutôt qu'étalement. " +
        "Bande urbaine : épannelage de R+3 à R+9 avec rez-de-chaussée double hauteur ; R+9 maximum sur le boulevard du Mercantour (écran phonique), R+5 maximum le long du parc. Chaque volume à épannelage constant ne dépasse pas 30 m de long ; au-delà, pour les bâtiments de plus de 4 niveaux, le volume en continuité est minoré de 3 niveaux ; pour les bâtiments moins hauts, le volume adjoint au-delà de 30 m ne dépasse pas un rez-de-chaussée double hauteur. " +
        "Méridia : socle d'activités sur 2 niveaux au minimum en secteur n° 1. Pour les seules constructions de logement, la surface de plancher de logement se répartit par tranche de hauteur, chaque volume d'un bâtiment comptant à part. Secteur n° 1 : moins de 22 m entre 25 et 40 %, 22 à 35 m entre 40 et 65 %, 35 à 55 m entre 10 et 20 %. Secteur n° 2 : moins de 22 m entre 30 et 40 %, 22 à 35 m entre 40 et 60 %, 35 à 55 m entre 10 et 20 %. Secteur n° 3 : moins de 22 m entre 10 et 15 %, 22 à 35 m entre 50 et 60 %, 35 à 55 m entre 30 et 35 %. " +
        "Îlot Cassin-Bessi : dans la zone d'implantation de 20 m de profondeur, cote maximale à l'égout du toit de 36 m NGF ; au-dessus, seuls des édicules techniques de 2 m au plus, masqués par des dispositifs en prolongement de la façade ; en cœur d'îlot, 13 m NGF maximum à l'égout du toit. " +
        "(p. 456, 463, 464, 466, 492, 498 à 500, 509, 510, 513, 516 et 523)",
      "Desserte et stationnement":
        "Ensemble de l'OAP : respect de l'OAP Mobilité. Trottoirs de 4,00 m de large minimum (p. 443), d'au moins 4 unités de passage (p. 456) ; venelles et voies de desserte en zone 20, sans aménagement nécessaire de trottoirs ; voies secondaires à créer ou requalifier (traverses des Baraques, des Arboras, Pontremoli, rue E. Grout) entre les axes Nord-Sud requalifiés en voiries urbaines apaisées ; tramway T3, PEM et P+R Charles Ehrman ; espaces d'auto-partage y compris dans les projets privés ; parcs de stationnement mutualisés avec places pour véhicules électriques. " +
        "Les Combes : trois entrées au plus depuis le boulevard du Mercantour et aucune sortie hors celle existante au rond-point au Nord des tennis ; contre-allée de 4 m le long du boulevard pour desservir les îlots ; voie centrale Nord-Sud restructurée en voie de délestage de 16 m (trottoirs, chaussée, stationnement), reliée aux deux entrées et au rond-point des tennis ; mini bouclages à l'intérieur des îlots ; accès en modes doux sécurisé à l'arrêt du train des Pignes et liaisons vers les tennis au Sud et le golf au Nord. " +
        "Lingostière : PEM, cadencement des Chemins de fer de Provence et connexion T3 ; à terme, carrefour giratoire en remplacement des autoponts sur le boulevard du Mercantour ; desserte interne avec porosités piétonnes sécurisées. " +
        "Saint-Isidore : stationnement visiteur intégré aux opérations pour éviter son report sur l'espace public ; accès lisible à la gare des CFP. " +
        "Grand Stade et Méridia : trame d'espaces publics et de liaisons douces en continuité des voiries ; prééminence des modes doux exigée dans les déplacements internes. " +
        "Les Arboras : voies traversantes Est-Ouest plantées reliant le boulevard du Mercantour et l'avenue Simone Veil. " +
        "Bande urbaine : boulevard du Mercantour transformé en voie apaisée (profil d'environ 45 m) ; perméabilités Est-Ouest vers les berges du Var. " +
        "Méridia : TCSP desservant la ZAC depuis l'avenue Simone Veil ; stationnement sous les programmes limité autant que possible à un niveau de sous-sol, deux pour les programmes à dominante tertiaire ; parkings mutualisés enterrés et en silo d'environ 1 700 places au total répartis dans les trois macro-îlots, à 300 m au plus de chaque opération ; secteur n° 1 : parking silo d'environ 500 places mutualisées à l'angle du boulevard du Mercantour et de l'avenue du docteur Robini, logements desservis par une petite voie en espace partagé ; secteur n° 2 : dans l'hypothèse de la nouvelle voie, stationnement des salariés de Nice Matin regroupé en silo et sous une partie du bâtiment ; bâtiment Space desservi depuis la rue Emmanuel Grout, seuil traité pour une meilleure accessibilité (par exemple réorganisation du stationnement des deux-roues et vélos) ; secteur n° 3 : voies nouvelles desservant les copropriétés Icardo et Skyros. " +
        "Saint-Augustin Nord : tramway ligne 2 sur le boulevard Paul Montel, perméabilité vers le Grand Arénas et Méridia. " +
        "Îlot Cassin-Bessi : accès aux parcs de stationnement uniquement par l'avenue Saint-Augustin, par deux entrées-sorties au plus. " +
        "(p. 443, 456, 459, 464, 465, 472, 477, 480, 486, 490, 492, 496, 504, 509, 512, 515, 521 et 523)",
      "Paysage et espaces verts":
        "Ensemble de l'OAP : grand parc linéaire de l'Ouest sur 20 ha, lisières sur les interfaces urbaines à travailler finement ; traitement paysager des franges des opérations ; dispositifs paysagers soignés y compris privés, en évitant murs de soutènement et dispositifs techniques opaques. " +
        "Les Combes : trame verte et bleue support des cheminements ; percées visuelles transversales ; vallon Saint-Sauveur et tennis valorisés ; espace central paysager avec bassins de rétention en partie en zone humide, cheminements doux et oliveraie existante ; localisation des espaces verts de pleine terre : schéma de principe p. 467. " +
        "Saint-Isidore : continuum d'espaces publics paysagers et ludiques ; lisière entre zone agricole et secteur urbain traitée dans son épaisseur pour garantir l'exploitabilité des terres et l'insertion des constructions. " +
        "Grand Stade et Méridia : végétal (et eau au Grand Stade), traitement des interfaces visuelles et physiques avec l'environnement proche et lointain. " +
        "Les Arboras : franges de la zone agricole traitées dans leur épaisseur ; entrée de ville qualitative. " +
        "Bande urbaine : parc urbain linéaire de 85 à 100 m de large, aux usages diversifiés (parc de loisirs, jardins familiaux), lisible et accessible depuis le boulevard du Mercantour, franges soignées ; espaces de pleine terre représentant 20 % de l'emprise du projet. " +
        "Méridia : espaces verts d'au moins 25 % de la surface de l'ensemble des îlots, dont au moins 15 % en pleine terre, à l'échelle de la ZAC et non lot par lot ; la pleine terre des parcs linéaires publics est comptée. " +
        "(p. 443, 456, 463 à 465, 467, 480, 486, 490, 492, 498, 499, 505 et 506)",
      "Environnement et risques":
        "Ensemble de l'OAP : respect de l'OAP Climat Air Énergie Eau ; recherche systématique d'énergies alternatives et renouvelables et de mix énergétique conformes au Plan Climat Énergie Territorial. Corridors écologiques du plan de l'OAP à préserver et restaurer, espaces libres végétalisés, essences adaptées, traitement éco-performant des eaux pluviales. Étude conclusive biodiversité par un spécialiste démontrant la préservation des continuités ; tracé des corridors et bandes tampon de 100 m (50 m de part et d'autre) adaptables seulement si la continuité est préservée. Synthèse SILENE Flore préalable obligatoire à tout projet, inventaires naturalistes et préconisations selon les espèces protégées présentes : nichoirs, zones enherbées et corridors boisés maintenus ; murets en pierres sèches et maintien des éléments rocheux possibles pour les reptiles et amphibiens ; dossier de dérogation si espèces protégées ; évaluation des incidences Natura 2000 (ZPS Basse vallée du Var) si le projet figure sur les listes, systématique s'il est soumis à étude d'impact. SUP I1 des ouvrages GRT Gaz : projets cohérents avec la servitude, zones non impactées privilégiées si possible, consultation de GRT Gaz dès l'émergence du projet. " +
        "Les Combes : zone R3 du PPRI à l'Ouest inconstructible, avec contre-allée plantée et fossé hydraulique ; couloir central non construit pour l'écoulement ; canal des Arrosants en rétention des ruissellements du versant ; parc paysager conçu comme ouvrage de rétention ; réduction de l'imperméabilisation. Bâtiments sur pilotis lorsqu'ils sont perpendiculaires à l'axe d'écoulement Nord-Sud, libre écoulement jusqu'à la cote de référence du plancher du PPRi ; secteur de transparence hydraulique du bord du secteur paysager jusqu'à l'axe Nord-Sud, limitant les embâcles. " +
        "Lingostière : contraintes du PPRI à décliner à terme dans un plan de secteur. " +
        "Grand Stade : prescriptions du Grenelle de l'environnement et de l'Éco-Vallée, haute qualité environnementale. " +
        "Bande urbaine : architecture bioclimatique favorisant l'ensoleillement des cœurs d'îlot. " +
        "Méridia : référentiel Éco-Vallée qualité ; secteurs n° 1 et 2 : performance énergétique RT 2012-20 % et intégration obligatoire au smart grid énergétique ; secteur n° 3 : référentiel Éco-Vallée qualité et smart grid ; logements du secteur n° 2 protégés du bruit par l'écran des bureaux ; stationnement limité en sous-sol en raison de la nappe alluviale. " +
        "Saint-Augustin Nord : adhésion au cadre de référence pour la qualité environnementale de l'OIN. " +
        "Îlot Cassin-Bessi : Plan d'Exposition au Bruit de l'aéroport. " +
        "(p. 449, 450, 456, 459, 462 à 465, 472, 484, 499, 504, 505, 509, 512, 515, 522 et 523)",
      "Phasage et conditions d'ouverture":
        "Les Arboras : le périmètre comprend des espaces non encore ouverts à l'urbanisation, pour encadrer les réflexions en amont ; la requalification du secteur Sud se fait à terme. " +
        "Lingostière : aménagement de la zone Sud et plan de secteur PPRI à terme ; schémas de développement à long terme. " +
        "Méridia : les 30 % de logements locatifs sociaux sont atteints à chaque tranche de 20 000 m² de surface de plancher de logement ; le pourcentage total s'impose dès que 90 % de l'opération est réalisée. " +
        "(p. 443, 470, 472, 490 et 504)",
    },
  },

  "Collines et paysages (Nice)": {
    nom: "OAP thématique Collines",
    commune: "06088",
    pages: "p. 43 à 52",
    orientations: {
      "Organisation et formes urbaines":
        "S'applique aux collines ouest de Nice comprises dans la zone tampon UNESCO, sauf l'espace logistique existant du Parc d'Activités Logistiques, quel qu'en soit le zonage ; périmètre schématisé p. 52, précisé à la planche graphique du règlement. " +
        "Compacité poreuse : un seul module R+1 par terrain d'assiette suit les règles de proportion et peut être accolé à un module en R. Le module en R n'a pas de règle de proportion mais ne dépasse pas environ 50 ml ; au-delà, une porosité de 10 ml minimum est ménagée. Au-delà de R+1, ou si une construction dépasse R+1, la percée paysagère dépasse toujours environ 15 ml de large. " +
        "Plusieurs modules par terrain d'assiette : les modules R+1 ne sont pas accolés et restent distants d'au moins 10 m environ ; un module en R peut être accolé à un module R+1 ; la longueur globale du bâti ne dépasse pas 50 ml, au-delà une percée non construite de 10 ml est demandée ; les porosités sont paysagées. Simulation indicative p. 49. " +
        "(p. 44, 45, 47 à 49 et 52)",
      "Hauteurs et densité":
        "Proportion juste, quelles que soient les hauteurs du PLUm : volumes en position frontale et perpendiculaire aux courbes de niveau ; plots de proportions 1/1 ou 1/2 privilégiés. Par exemple, pour un volume R+1 (7,5 m), largeur et profondeur de 7,5 m ou 15 m ; pour une hauteur limitée à 9 m, gabarits de 9 m ou 18 m. (p. 47)",
      "Desserte et stationnement":
        "En cas de parking en sous-sol, un seul niveau est préconisé. (p. 49)",
      "Paysage et espaces verts":
        "Ancrage opportun : l'implantation suit la pente et s'ajuste aux restanques ; déblais et remblais limités au strict nécessaire ; gestion économe des déblais avec redéploiement sur site des terres excavées préconisée. Pour chaque construction, la hauteur totale des murs de soutènement ou pilotis ne dépasse pas 1/3 de la hauteur totale autorisée du bâti (hauteur frontale). " +
        "Végétal domestique : projet paysagé de qualité avec des sujets de haute futaie à terme, d'essences locales ; interfaces entre espace public et espace privé soignées et végétalisées ; clôtures ajourées doublées d'une haie. La végétation existante est préservée au maximum ; en cas d'abattage ou d'atteinte à la qualité végétale, le pétitionnaire fournit un argumentaire précis et étayé et replante 1 sujet de haute futaie par 25 m² d'espace vert en pleine terre. " +
        "(p. 49 et 50)",
    },
  },
};

export const GENERALES = {
  "Portée et mode de lecture":
    "Tout projet respecte, dans un rapport de compatibilité, les principes du parti d'aménagement de chaque OAP. Le PLUm compte 33 OAP sectorielles, dont une valant UTN, et 4 OAP thématiques. Pour le périmètre de l'OAP, les emplacements réservés de voirie et de mixité sociale et les marges de recul, se référer au plan de zonage. (p. 5)",
  "Développement durable et mobilité":
    "Toute opération d'aménagement ou de construction dans une OAP sectorielle respecte les orientations de l'OAP Climat Air Énergie Eau et de l'OAP Mobilité. (p. 6)",
  "Biodiversité":
    "Toute opération respecte les orientations de la trame verte et bleue métropolitaine : aménagements, espaces perméables ou non et voiries respectent et favorisent la biodiversité et la nature en ville, et concourent à la lutte contre les îlots de chaleur, à la gestion des eaux pluviales et du risque inondation. Pour tout projet dans une OAP ou soumis à évaluation environnementale : étude conclusive approfondie par un spécialiste, décrivant les continuités écologiques à l'échelle des parcelles et démontrant leur préservation. Le tracé des corridors et leurs bandes tampon de 100 m (50 m de part et d'autre) ne peuvent être adaptés que si la continuité reste préservée et fonctionnelle. (p. 6 et 7)",
  "Analyse initiale du site":
    "Repérer les éléments naturels (végétation, canaux, fossés), les grands traits du paysage et de la biodiversité (arbres remarquables, alignements, haies, eau, vues, espèces protégées), évaluer l'état écologique du site et ses liens avec la trame verte et bleue ; vigilance sur les ruines et bâtiments anciens pouvant abriter des chauves-souris. (p. 7)",
  "Éclairage extérieur":
    "Éclairage orienté vers le sol, jamais vers les zones naturelles et boisées sauf patrimoine bâti ; flux lumineux à au moins 20° sous l'horizontale ; lampes à faible proportion d'UV, température de couleur inférieure à 2 300 K. Durée et intensité réduites (variation de puissance, extinction entre 23 h et 5 h ou détecteurs), sauf ouvrages d'art. Le long des voies d'accès privées : LED dirigées vers le bas sur poteaux de 50 cm de haut au plus. (p. 7)",
  "Atlas de la faune et de la flore":
    "Les cartes de répartition des espèces issues de l'Atlas Silène, présentes dans chaque OAP, sont à prendre en compte pour tout projet ; légendes p. 8 à 13. (p. 7 à 13)",
};

export const THEMATIQUES = {
  "OAP Climat Air Énergie Eau": {
    pages: "p. 25 à 42",
    orientations: {
      "Forme urbaine":
        "Conception bioclimatique tenant compte des masques solaires ; formes à faible emprise au sol pour garder un maximum d'espace perméable ; volumes compacts et simples, logements traversants, circulation d'air ; limiter les canyons urbains, protéger des surchauffes ; forme et orientation de toit adaptées ; protéger les espaces extérieurs des vents dominants les plus forts et froids. (p. 28)",
      "Végétalisation":
        "Préserver les continuités écologiques et la végétation protectrice contre le rayonnement ; renforcer la trame végétale et arborée ; bandes végétales non minéralisées en pied de façade ; associer plantations privées et paysage public ; espèces non invasives, non allergènes et adaptées au sol et au climat. (p. 28)",
      "Albedo et émission de chaleur":
        "Limiter la surface de voirie dédiée à la circulation ; mutualiser le stationnement (équipements publics et commerces) ; limiter les espaces bitumés à faible albedo ; façades de couleur claire, toitures non végétalisées en matériaux réfléchissants ; matériaux à forte inertie. (p. 28)",
      "Eau et fraîcheur":
        "Favoriser l'eau en ville, préserver les points d'eau et zones humides, créer des îlots de fraîcheur (ombrières, brumisateurs), traiter l'eau de façon transversale : pluie, confort hygrothermique, paysage. (p. 29)",
      "Air":
        "Densifier en priorité les zones bien desservies en transports en commun ; réduire les obligations de stationnement automobile près des transports en commun et augmenter l'accueil des vélos ; bornes de recharge ; essences végétales peu ou pas allergisantes (potentiel « faible » à « moyen » selon le RNSA) ; espaces de compostage réservés dans les projets de construction. (p. 31)",
      "Déchets":
        "Infrastructures de collecte, de traitement et de tri sélectif des déchets ménagers et d'activités ; charte chantier vert pour les déchets de chantier ; réutilisation ou valorisation des déchets d'activités ; équipements de valorisation des déchets organiques. (p. 32)",
      "Énergie : bioclimatisme et sobriété":
        "Minimiser le Bbio par usage ; tampons thermiques (patios, atriums) ; lumière naturelle optimisée. Hors habitat individuel : potentiel thermique qualifié par usage pour les bâtiments neufs multi-usages ; RT 2012 avec exigence Cepmax-15 %. Confort d'été : protections solaires fixes ou mobiles, ventilation naturelle et rafraîchissement nocturne. Bois, bétons bas carbone et éco-matériaux. Photovoltaïque en autoconsommation, éclairage des parties communes économe et variable. (p. 33 et 34)",
      "Énergie : mix énergétique":
        "Pour tout projet d'aménagement et toute opération de plus de 5 000 m² de surface de plancher : étude technique du meilleur mix énergétique (taux d'énergie renouvelable, émissions de gaz à effet de serre sur le cycle de vie, performance électrique), menée en accord avec les services énergie de la Métropole ; ses conclusions fixent la conception énergétique et sont reprises dans les dossiers d'urbanisme. (p. 34 et 35)",
      "Énergie renouvelable":
        "Réhabilitations : part des besoins couverte par des énergies renouvelables et audit énergétique. Bâtiment public neuf : part des besoins en énergie finale couverte par des énergies renouvelables (achat vert admis). Favoriser les énergies renouvelables en intégrant au moins une énergie parmi géothermie de surface, sur nappe ou sur pieux, thalassothermie, récupération de chaleur sur eaux usées, solaire thermique, bois énergie, photovoltaïque, hydroélectricité, cogénération ; raccordement au réseau de chaleur ou de froid lorsqu'il existe à proximité ; toitures végétalisées ; référentiel Smart Grids Ready comme outil d'aide. (p. 35)",
      "Normes de performance":
        "Rappel de l'article 24 des dispositions générales du règlement : RT 2012 (Bbiomax, Cep inférieur de 15 % au Cepmax, confort d'été). Tout bâtiment collectif respecte un référentiel environnemental au choix (BREEAM, LEED, HQE, BDM) ; si BDM, niveau Bronze avec au moins 40 points sur 90. Dans l'OIN Éco-Vallée, tout bâtiment collectif respecte le référentiel Écovallée qualité (8 thèmes, 3 niveaux) ou une certification reconnue avec objectifs minimaux. (p. 36 et 37)",
      "Eaux pluviales":
        "Limiter l'imperméabilisation et infiltrer à la parcelle. Projet de surface imperméabilisée créée ou augmentée d'au moins 300 m² : débit de rejet limité à 0,003 l/s/m² imperméabilisé vers l'exutoire (règlement d'assainissement métropolitain). Systèmes alternatifs (fossés, noues, rétention en toiture végétalisée) ; ouvrages de dépollution pour les routes ; eaux des parkings en sous-sol traitées par fosse à hydrocarbures, et eaux de drainage des voiries et parkings traitées au-delà de 100 m² imperméabilisés. (p. 40 et 41)",
      "Eau potable":
        "Réduire la consommation, sous-comptages par usage (arrosage compris), réutilisation des eaux pluviales et grises traitées étudiée dans chaque projet, protection anticalcaire, sondes d'humidité pour l'arrosage des espaces publics. (p. 41 et 42)",
    },
  },
  "OAP Mobilité générale": {
    pages: "p. 53 à 89",
    orientations: {
      "Cheminements piétons":
        "Règle pour les aménagements neufs et requalifiés. En milieu urbain, largeur supérieure à 2,50 m dans la mesure du possible ; main courante aux escaliers et rampes ; éclairage suffisant ; un banc souhaitable environ tous les 100 m ; haies doublées d'une clôture ; dispositifs anti-trafic laissant passer poussettes et déambulateurs ; traversées dans la continuité des parcours ; lorsque les flux sont importants, feux limitant autant que possible l'attente (30 s recherchées), sauf sur les grands axes de transit. Dans les quartiers en développement, réseau de cheminements créé en reportant les droits à bâtir sur le reste des parcelles. (p. 59 et 60)",
      "Cyclables":
        "Piétons et cyclistes sur des parcours distincts, pistes en site propre ; piste bidirectionnelle de 3,00 m (si possible 3,50 m), monodirectionnelle de 1,50 m minimum ; séparation possible par un dénivelé d'environ 5 cm. (p. 60)",
      "Voiries et transports en commun":
        "Voirie en maillage continu, impasses perméables aux modes doux et solution pour bus, livraisons et services. Voies bus d'au moins 3,00 m (si possible 3,50 m), 5 m si possible si partagées avec les vélos (4,20 m minimum). Priorités et sites propres surtout dès 15 passages par heure. Arrêts sur chaussée, avec banc, information voyageurs, abri et quai ; traversée piétonne à proximité, si possible à l'arrière du bus ; cheminements convergeant vers les arrêts. Commerces et services regroupés aux arrêts principaux ; pôles d'échanges en bord de trottoir ou de place plutôt qu'en peigne. (p. 60 et 61)",
      "Accessibilité PMR":
        "Voirie accessible dans un rayon d'environ 300 m autour des principaux ERP ; dans les projets d'espace public : bordures abaissées à 2 cm aux passages piétons, bandes de guidage et d'éveil, trottoirs de 1,40 m minimum, dévers de 2 %, places PMR ; quais de bus selon la charte de l'annexe accessibilité du POA. (p. 63 et 64)",
      "Livraisons et chantiers":
        "Cases de livraison selon la géométrie de l'annexe. En zone d'activités, livraisons sur fonds privés. En milieu urbain, commerce de plus de 500 m² de surface de vente ou recevant 3 livraisons par jour ou plus : espace de livraison hors chaussée sur fonds privé. Coordination avec les services de circulation imposée pour tout chantier lié à plus de 1 000 m² de surface de plancher. (p. 64 et 89)",
      "Véhicules électriques":
        "Parkings publics et d'ERP, centres commerciaux compris : alimentation électrique pour 20 % des places, bien placées. Places privées et d'emplois : 20 % de l'offre pouvant être alimentée. (p. 64)",
      "Urbanisme et transport":
        "Développement sur les corridors de transports en commun existants ou avec une offre nouvelle simultanée ; besoins quotidiens accessibles à pied (10 min, 1 km), à vélo (3 km) ou en 15 min de transport en commun. Mixité des affectations, commerces de proximité aux lieux de passage, équipements liés aux transports publics ; aires de livraison et livraisons sur fonds privés dans les nouveaux quartiers. Centre commercial neuf ou étendu dès 5 000 m² de surface de vente : seulement en périmètre urbain ou de développement majeur, conditionné à une desserte structurante (gare, tram, BHNS) bien reliée à l'entrée ; pour les centres existants non conformes, participation aux espaces publics et infrastructures demandée au permis. Écoles accessibles à pied et en transports publics. (p. 65)",
      "Abords de gares":
        "Dans un rayon de 500 à 1 000 m : droits à bâtir renforcés, pôles générateurs de déplacements favorisés, perméabilité piétonne vers la gare, standards PMR, parvis et espaces publics qualitatifs, services en gare et à proximité. (p. 69)",
      "Ville historique, bourgs et villages perchés":
        "Aucun minimum de places imposé sur les parcelles, même en rénovation ; parkings regroupés en entrée de bourg ; véhicules extraits, dans la mesure du possible, des espaces libres historiques. Matériaux soignés (enrobé limité), périmètre piéton lisible, PMR sans dénaturer le domaine public, espaces de livraison maintenus, zones piétonnes ou de rencontre. (p. 70 et 71)",
      "Ville constituée":
        "Stationnement uniquement sur fonds privés ou en parkings mutualisés ; sur chaussée réservé aux visiteurs, clients, livraisons, PMR, vélos. Trottoirs élargis (2,50 m souhaitable), rues plantées, éclairage des parcours, aménagements cyclables, zone 30 sauf grands axes. (p. 73)",
      "Grands ensembles":
        "Offre ajustée aux besoins, parkings ouverts arborés et sécurisés, regroupement pour libérer de l'espace public. Échelle piétonne, suppression des clôtures, cheminements vers les quartiers voisins, éclairage des parcours. (p. 75)",
      "Ville durable émergente":
        "Parkings regroupés et mutualisés, si possible souterrains ; stationnement sur fonds privés, rues pour visiteurs, clients et livraisons ; emplacements d'auto-partage et places équipées pour véhicules électriques imposés ; stationnement vélo sécurisé. Mixité imposée et socle actif ; aux abords des arrêts, rez-de-chaussée de 3,5 m de hauteur libre sous plafond par exemple ; trottoirs de 2,50 m minimum sur dessertes et 3,50 m sur avenues et boulevards ; venelles et dessertes en principe en voies partagées zone 30 ; venelles piétonnes ; espaces ouverts au public. (p. 76 et 77)",
      "Ville parc":
        "Stationnement en souterrain privilégié, par immeuble ou regroupé ; en surface, paysager avec continuités piétonnes et plantations ; stationnement vélo sécurisé. Raccourcis piétons vers les arrêts et pôles, signalétique des temps de parcours, trottoirs plantables sur les voies principales, servitudes de passage piétons et cycles. (p. 78 et 79)",
      "Ville collinaire pavillonnaire":
        "Stationnement sur fonds privés ; sur l'espace public, d'abord pour les visiteurs ; regroupement ou covoiturage près des arrêts principaux ; abords d'école adaptés. Cheminements piétons aux normes, parcours courts par servitudes de passage, voies vertes sur anciens tracés ferroviaires, accès directs de parcelles limités sur les voies à fort trafic. (p. 81)",
      "Vivre en montagne":
        "Stationnement regroupé en entrée de localité ou en parkings centraux, accueil des flux saisonniers, aires de covoiturage. Traversées de localité aménagées, arrêts de bus avec abri, commerces autour des arrêts quand le contexte s'y prête, chemins historiques maintenus. (p. 83)",
      "Zones d'activités et centres commerciaux":
        "À terme, stationnement payant après franchise dans les grands centres commerciaux ; stationnement sur plusieurs niveaux ; parkings à l'air libre paysagers avec cheminements ; usages mutualisés (P+R, pendulaires). Arrêts de transport en commun et itinéraire cyclable à proximité immédiate de l'entrée, stationnement vélo sécurisé suffisant, affichage en temps réel des horaires, passages piétons vers les quartiers voisins, quais de bus accessibles. (p. 84 et 85)",
    },
  },
  "OAP Commerce": {
    pages: "p. 3 à 24",
    orientations: {
      "Centralités majeures et d'équilibre":
        "Grand centre de Nice ; Vence, Cagnes-sur-Mer, Carros, Saint-Laurent-du-Var. Volumes commerciaux intégrés au tissu urbain ; offre commerciale maintenue ou développée lors des réhabilitations d'immeubles ou d'îlots, pouvant être significativement augmentée près des principales stations de transports en commun ; implantation dans des immeubles ou îlots mixtes, dans le prolongement des linéaires existants ; diversité de l'offre. (p. 8, 9 et 15)",
      "Proximité, centres-bourgs et pôles relais":
        "Commerces et artisanat non nuisant maintenus dans les centres-bourgs et villages ; pôles relais confortés ; nouvelles polarités relais dans les secteurs les moins équipés, incluses dans un projet d'aménagement global ; accès en modes doux et transports en commun lorsque c'est pertinent. Pôles relais : Saint-Étienne-de-Tinée, Auron, Saint-Martin-Vésubie, Saint-Sauveur-sur-Tinée, Pont de Clans, Roquebillière, Isola 2000, Plan du Var, Saint-Martin-du-Var, Colomars, Saint-Jeannet, Villefranche-sur-Mer, Saint-Jean-Cap-Ferrat, Beaulieu-sur-Mer, Cap d'Ail, Eze. (p. 9 et 15)",
      "Pôles structurants":
        "Nice Lingostière, Nice Saint-Isidore, La Trinité. Réinvestissement et densification des fonciers commerciaux existants ou en friche, optimisation du stationnement ; extension seulement avec réinvestissement de l'existant ou projet urbain plus global ; maîtrise des flux motorisés par le renforcement des transports collectifs. Guide stratégique d'évolution des pôles périphériques : schéma de principe p. 17 à 19. (p. 8, 16 et 17 à 19)",
      "Qualité paysagère et environnementale":
        "Traitement thermique de l'enveloppe, énergies renouvelables autant que possible, qualité architecturale, espaces non construits traités en espaces verts, gestion des eaux pluviales à la parcelle, stationnement mutualisé avec d'autres fonctions urbaines. (p. 16)",
      "Localisations préférentielles":
        "Centralité majeure de Nice, étendue aux linéaires continus et aux quartiers desservis par le tramway : toutes formes commerciales. Pôles majeurs (Cap 3000, Polygone Riviera) : restructuration de l'existant. Pôles structurants : développement maîtrisé dans un projet de réhabilitation, en réinvestissant les sites existants. Centralités d'équilibre, pôles relais et centres-bourgs : développement prioritaire dans le tissu constitué ; commerces d'achats quotidiens dans les centralités ou en continuité ; polarité relais de Saint-Martin-du-Var renforcée avec le quartier de la Digue. Basse vallée du Var (Grand Arénas, Méridia, écoquartier Saint-Isidore) : projets dimensionnés pour les futurs habitants et actifs, potentiel indicatif d'environ 18 600 m² de surface de vente ; équipements spécifiques non concurrentiels admis (activités liées à la Plaine des Sports, halle gourmande, transferts d'enseignes inscrits au projet urbain, showrooms) ; pas de centre commercial généraliste, hypermarché ou galerie marchande. Cartes p. 22 à 24. (p. 20 et 22 à 24)",
      "Limitation hors secteurs prioritaires":
        "Hors des pôles existants, aucune création de plus de 1 000 m² de surface de vente, sauf dérogation dans les secteurs de projet urbain dimensionnés pour les besoins futurs. Dans les zones industrielles et artisanales, nouvelles surfaces de vente interdites ou limitées par le règlement. Le long de la M6202 au nord de Lingostière, aucun commerce de plus de 300 m² de surface de vente. (p. 20 et 21)",
    },
  },
};
