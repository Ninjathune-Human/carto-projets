// Réglages de rendu des couches d'entités des cartes thématiques. Module pur, sans ArcGIS : les
// fonctions travaillent sur des rendus de même forme que ceux du SDK (symbol, defaultSymbol,
// uniqueValueInfos, uniqueValueGroups, classBreakInfos ; symboles simple-line, simple-fill...) et
// app/carte.js les applique à une copie du rendu publié par le service.

/** Symboles d'un rendu, chacun une seule fois (le SDK garde des copies dans uniqueValueGroups). */
export function symbolesDe(rendu) {
  if (!rendu) return [];
  const symboles = [
    rendu.defaultSymbol, rendu.symbol,
    ...(rendu.uniqueValueInfos ?? []).map((i) => i.symbol),
    ...(rendu.uniqueValueGroups ?? []).flatMap((g) => (g.classes ?? []).map((c) => c.symbol)),
    ...(rendu.classBreakInfos ?? []).map((i) => i.symbol),
  ];
  return [...new Set(symboles.filter(Boolean))];
}

/**
 * Multiplie l'épaisseur des traits du rendu par `facteur` et vide les surfaces : le rendu sert à
 * redessiner les seuls traits par-dessus l'image du service. Modifie `rendu` et le rend.
 */
export function epaissirTraits(rendu, facteur) {
  for (const s of symbolesDe(rendu)) {
    if (s.type === "simple-line") s.width *= facteur;
    if (s.outline) s.outline.width *= facteur;
    if (s.type === "simple-fill") s.color = [0, 0, 0, 0];
  }
  return rendu;
}

/**
 * Épaisseur des traits selon l'échelle de la vue : paliers [[échelle, taille en pt], ...], interpolés
 * entre eux et bornés aux extrêmes. `surfacique` : la taille s'applique au contour. Modifie `rendu` et le rend.
 */
export function traitsSelonEchelle(rendu, paliers, surfacique) {
  rendu.visualVariables = [{
    type: "size", valueExpression: "$view.scale",
    stops: paliers.map(([value, size]) => ({ value, size })),
    ...(surfacique ? { target: "outline" } : {}),
  }];
  return rendu;
}

/** Symbole de surface tramée (style de trame du SDK : forward-diagonal, vertical...). */
export function trame({ style, couleur, contour, largeur, styleContour = "solid" }) {
  return {
    type: "simple-fill", style, color: couleur,
    outline: { type: "simple-line", style: styleContour, color: contour, width: largeur },
  };
}
