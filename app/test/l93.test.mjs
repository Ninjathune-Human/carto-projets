import { test } from "node:test";
import assert from "node:assert/strict";
import { versL93, versWgs84, contourL93, TUILAGE_L93, echelleDeResolution } from "../l93.js";

const refs = [
  [3.0, 46.5, 700000.000, 6600000.000],
  [7.262, 43.7031, 1043452.727, 6298612.153],
  [6.8, 44.4, 1002528.086, 6374054.148],
  [7.5, 43.6, 1063264.346, 6288236.664],
];

test("versL93_points_de_reference", () => {
  for (const [lon, lat, x, y] of refs) {
    const [px, py] = versL93(lon, lat);
    assert.ok(Math.abs(px - x) < 0.001, `x(${lon},${lat}) = ${px}, attendu ${x}`);
    assert.ok(Math.abs(py - y) < 0.001, `y(${lon},${lat}) = ${py}, attendu ${y}`);
  }
});

test("versWgs84_aller_retour", () => {
  const proche = ([lon, lat], [elon, elat], quoi) => {
    assert.ok(Math.abs(lon - elon) < 1e-9 && Math.abs(lat - elat) < 1e-9, `${quoi} : ${lon},${lat}, attendu ${elon},${elat}`);
  };
  // points de référence : à 1 mm près en Lambert 93, soit moins de 1e-8 degré
  for (const [lon, lat, x, y] of refs) {
    const [plon, plat] = versWgs84(x, y);
    assert.ok(Math.abs(plon - lon) < 1e-7 && Math.abs(plat - lat) < 1e-7, `versWgs84(${x},${y}) = ${plon},${plat}`);
  }
  for (const p of [[3, 46.5], [7.27, 43.66], [6.9, 44.2], [7.262, 43.7031]]) proche(versWgs84(...versL93(...p)), p, `aller-retour ${p}`);
});

const anneau = [[7.2, 43.7], [7.3, 43.7], [7.3, 43.8], [7.2, 43.8], [7.2, 43.7]];
const trou = [[7.22, 43.72], [7.22, 43.78], [7.28, 43.78], [7.28, 43.72], [7.22, 43.72]];
const autre = [[7.4, 43.6], [7.5, 43.6], [7.5, 43.7], [7.4, 43.7], [7.4, 43.6]];

test("contourL93_polygone_et_multipolygone", () => {
  const poly = contourL93({ type: "Polygon", coordinates: [anneau, trou] });
  assert.equal(poly.polygones.length, 1);
  assert.equal(poly.polygones[0].length, 2);
  assert.equal(poly.polygones[0][0].length, 5);
  assert.equal(poly.polygones[0][1].length, 5);

  const multi = contourL93({ type: "MultiPolygon", coordinates: [[anneau, trou], [autre]] });
  assert.equal(multi.polygones.length, 2);
  assert.equal(multi.polygones[0].length, 2);
  assert.equal(multi.polygones[1].length, 1);
  assert.equal(multi.polygones[1][0].length, 5);

  const tous = multi.polygones.flatMap(p => p.flat());
  const { xmin, ymin, xmax, ymax } = multi.etendue;
  for (const [x, y] of tous) {
    assert.ok(x >= xmin && x <= xmax && y >= ymin && y <= ymax);
  }
  const [x0, y0] = versL93(7.2, 43.7);
  const [x1, y1] = versL93(7.5, 43.7);
  assert.ok(xmin <= x0 && xmax >= x1 && ymin <= y0);

  const coll = contourL93({
    type: "FeatureCollection",
    features: [{ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [anneau] } }],
  });
  assert.equal(coll.polygones.length, 1);

  assert.throws(() => contourL93({ type: "Point", coordinates: [7.2, 43.7] }), /Polygon/);
});

test("tuilage_l93", () => {
  const { taille, origine, resolutions } = TUILAGE_L93;
  assert.equal(taille, 512);
  assert.deepEqual(origine, [0, 8000000]);
  assert.equal(resolutions.length, 21);
  assert.equal(resolutions[0], 1024);
  for (let i = 1; i < resolutions.length; i++) assert.equal(resolutions[i], resolutions[i - 1] / 2);
  assert.ok(Math.abs(echelleDeResolution(1) - 3779.5275590551178) < 1e-9);
});
