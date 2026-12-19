// Contradictions du règlement du PLUm que la lecture des tomes n'a pas pu trancher (document « PLUm –
// passages ambigus ou fautifs du règlement », 19 décembre 2026). Chacune devient une obligation de la fiche
// de zone : la règle sera confirmée auprès de la Métropole. `commune` (code INSEE) : contradiction propre à
// une commune, signalée seulement quand elle est touchée. Module pur, lu par app/reglements.js.

const confirmer = (objet, articles) => `Règlement contradictoire ${objet} : règle à confirmer auprès de la Métropole avant le dépôt (art. ${articles})`;

/** [{ zones, commune?, texte }] */
export const CONTRADICTIONS_PLUM = [
  { zones: ["UBb"], texte: confirmer("sur l'implantation hors bande continue, parties de 6 m à l'égout admises jusqu'aux limites mais constructions à plus de 4 m des limites au-delà de 350 m² d'unité foncière", "2.1.3.2") },
  { zones: ["UFb9"], texte: confirmer("sur le commerce de détail, interdit par l'article 1.1.3 et admis jusqu'à 500 m² de surface de plancher par l'article 1.2.4", "1.1.3 et 1.2.4") },
  { zones: ["UFc6"], texte: confirmer("sur les murs-bahuts, limités à 0,80 m par l'article 2.1.2 et à 0,50 m par l'article 2.2", "2.1.2 et 2.2") },
  { zones: ["UFa4"], commune: "06046", texte: confirmer("sur le stationnement des logements à Colomars, 1 place par tranche de 60 m² et 1 place par tranche de 50 m² de surface de plancher", "2.5") },
  { zones: ["UEa"], commune: "06159", texte: confirmer("sur le stationnement à Villefranche-sur-Mer, 1 place pour 80 m² de surface de plancher puis non réglementé", "2.5") },
  { zones: ["UPi", "UPk"], commune: "06033", texte: confirmer("à Carros, exploitations agricoles nouvelles admises mais constructions destinées à l'agriculture interdites", "1.1.3") },
  { zones: ["UTe"], texte: confirmer("sur l'habitat, interdit par l'article 1.1 alors que l'article 2.1.2 fixe une hauteur de 7 m pour l'habitation", "1.1 et 2.1.2") },
  { zones: ["UZb1", "UZe"], texte: confirmer("sur les piscines, absentes des occupations admises par l'article 1.2 alors que l'article 2.1.3 en règle le recul", "1.2 et 2.1.3") },
  { zones: ["Nm"], texte: confirmer("sur les occupations admises, l'article 1.1 interdisant tout ce que l'article 1.2 n'admet pas et l'article 1.2 étant non réglementé", "1.1 et 1.2") },
];
