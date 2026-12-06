import test from "node:test";
import assert from "node:assert/strict";
import { simplifierAnneaux, versWkt, centreAnneaux, pointsEchantillon, rayonEmprise } from "../lecture-emprise.js";

const CARRE = [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]; // sens horaire : contour selon ArcGIS
const TROU = [[2, 2], [8, 2], [8, 8], [2, 8], [2, 2]];

test("simplification", () => {
  assert.deepEqual(simplifierAnneaux([[[0, 0], [5, 0], [10, 0], [10, 10], [0, 10], [0, 0]]], 0.5), [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]]);
  assert.deepEqual(simplifierAnneaux([[[0, 0], [5, 0.4], [10, 0], [10, 10], [0, 10], [0, 0]]], 0.5), [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]]);
  assert.deepEqual(simplifierAnneaux([[[0, 0], [5, 0.6], [10, 0], [10, 10], [0, 10], [0, 0]]], 0.5), [[[0, 0], [5, 0.6], [10, 0], [10, 10], [0, 10], [0, 0]]]);
  assert.deepEqual(simplifierAnneaux([[[0, 0], [10, 0], [5, 5], [0, 0]]], 0.5), [[[0, 0], [10, 0], [5, 5], [0, 0]]]);
});

test("wkt", () => {
  assert.equal(versWkt([CARRE]), "POLYGON((0 0,0 10,10 10,10 0,0 0))");
  assert.equal(versWkt([CARRE, TROU]), "POLYGON((0 0,0 10,10 10,10 0,0 0),(2 2,8 2,8 8,2 8,2 2))");
  const autre = CARRE.map(([x, y]) => [x + 20.04, y + 0.06]);
  assert.equal(versWkt([CARRE, autre]), "MULTIPOLYGON(((0 0,0 10,10 10,10 0,0 0)),((20 0.1,20 10.1,30 10.1,30 0.1,20 0.1)))");
});

test("echantillon", () => {
  assert.deepEqual(centreAnneaux([CARRE]), [5, 5]);
  assert.deepEqual(pointsEchantillon([CARRE]), [[5, 5], [0, 0], [0, 10], [10, 10], [10, 0]]);
  const cercle = Array.from({ length: 40 }, (_, i) => [Math.cos(-i * Math.PI / 20) * 100, Math.sin(-i * Math.PI / 20) * 100]);
  assert.equal(pointsEchantillon([[...cercle, cercle[0]]]).length, 9);
  assert.equal(rayonEmprise([CARRE], [5, 5]), Math.sqrt(50));
});
