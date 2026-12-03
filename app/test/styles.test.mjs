import { test } from "node:test";
import assert from "node:assert/strict";
import { symbolesDe, epaissirTraits, traitsSelonEchelle, trame } from "../styles.js";

const ligne = (width) => ({ type: "simple-line", style: "solid", color: [0, 0, 0, 1], width });
const surface = (width, color = [10, 20, 30, 1]) => ({ type: "simple-fill", style: "solid", color, outline: ligne(width) });

test("symboles_de", () => {
  const commun = ligne(1);
  const rendu = {
    type: "unique-value", defaultSymbol: ligne(2),
    uniqueValueInfos: [{ value: "A", symbol: commun }, { value: "B", symbol: ligne(3) }],
    uniqueValueGroups: [{ classes: [{ symbol: commun }, { symbol: ligne(4) }] }],
  };
  // chaque symbole une seule fois, même partagé entre les valeurs et les groupes
  assert.deepEqual(symbolesDe(rendu).map((s) => s.width), [2, 1, 3, 4]);
  assert.deepEqual(symbolesDe({ type: "simple", symbol: ligne(5) }).map((s) => s.width), [5]);
  assert.deepEqual(symbolesDe({ type: "class-breaks", classBreakInfos: [{ symbol: ligne(6) }] }).map((s) => s.width), [6]);
  assert.deepEqual(symbolesDe(null), []);
});

test("epaissir_traits", () => {
  const rendu = {
    type: "unique-value", uniqueValueInfos: [{ symbol: ligne(1.5) }, { symbol: surface(0.4) }],
    uniqueValueGroups: [{ classes: [{ symbol: surface(3) }] }],
  };
  assert.equal(epaissirTraits(rendu, 2), rendu);
  assert.equal(rendu.uniqueValueInfos[0].symbol.width, 3);
  assert.equal(rendu.uniqueValueInfos[1].symbol.outline.width, 0.8);
  assert.equal(rendu.uniqueValueGroups[0].classes[0].symbol.outline.width, 6);
  // surfaces vidées : seuls les traits sont redessinés par-dessus l'image du service
  assert.deepEqual(rendu.uniqueValueInfos[1].symbol.color, [0, 0, 0, 0]);
  const sansContour = { type: "simple", symbol: { type: "simple-fill", color: [1, 2, 3, 1], outline: null } };
  epaissirTraits(sansContour, 2);
  assert.deepEqual(sansContour.symbol.color, [0, 0, 0, 0]);
});

test("traits_selon_echelle", () => {
  const paliers = [[2000, 5], [10000, 3], [250000, 0.75]];
  const lignes = traitsSelonEchelle({ type: "simple", symbol: ligne(13) }, paliers, false);
  assert.deepEqual(lignes.visualVariables, [{
    type: "size", valueExpression: "$view.scale",
    stops: [{ value: 2000, size: 5 }, { value: 10000, size: 3 }, { value: 250000, size: 0.75 }],
  }]);
  const zones = traitsSelonEchelle({ type: "simple", symbol: surface(2) }, paliers, true);
  assert.equal(zones.visualVariables[0].target, "outline");
});

test("trame", () => {
  assert.deepEqual(trame({ style: "vertical", couleur: [38, 115, 0, 0.85], contour: [38, 115, 0, 0.7], largeur: 4 }), {
    type: "simple-fill", style: "vertical", color: [38, 115, 0, 0.85],
    outline: { type: "simple-line", style: "solid", color: [38, 115, 0, 0.7], width: 4 },
  });
  assert.equal(trame({ style: "forward-diagonal", couleur: [1, 1, 1, 1], contour: [1, 1, 1, 1], largeur: 2, styleContour: "dash" }).outline.style, "dash");
});
