import test from "node:test";
import assert from "node:assert/strict";
import { capturerAffichee } from "../capture-affichee.js";

// Page factice : `masquee` dit si elle est masquée, `masquages` compte les passages en arrière-plan.
function page({ masquee = false } = {}) {
  const p = { masquee, masquages: 0, attentes: [] };
  p.estMasquee = () => p.masquee;
  p.compteMasquages = () => p.masquages;
  p.quandAffichee = async () => { p.masquee = false; };
  p.attente = (oui) => p.attentes.push(oui);
  return p;
}

test("capture_page_affichee", async () => {
  const p = page();
  let appels = 0;
  const image = await capturerAffichee({ ...p, capturer: async () => { appels++; return "img"; } });
  assert.equal(image, "img");
  assert.equal(appels, 1);
  assert.deepEqual(p.attentes, []);
});

test("capture_attend_l_affichage", async () => {
  const p = page({ masquee: true });
  const image = await capturerAffichee({ ...p, capturer: async () => (p.masquee ? null : "img") });
  assert.equal(image, "img");
  assert.deepEqual(p.attentes, [true, false], "attente annoncée puis levée");
});

test("capture_recommencee_apres_masquage", async () => {
  const p = page();
  let appels = 0;
  // La page passe en arrière-plan pendant la première capture, qui échoue.
  const capturer = async () => { appels++; if (appels === 1) { p.masquee = true; p.masquages++; return null; } return "img"; };
  assert.equal(await capturerAffichee({ ...p, capturer }), "img");
  assert.equal(appels, 2);
  assert.deepEqual(p.attentes, [true, false]);
});

test("capture_echec_sans_masquage", async () => {
  const p = page();
  let appels = 0;
  assert.equal(await capturerAffichee({ ...p, capturer: async () => { appels++; return null; } }), null);
  assert.equal(appels, 1, "un échec page affichée n'est pas recommencé");
});

test("capture_une_seule_reprise", async () => {
  const p = page();
  let appels = 0;
  const capturer = async () => { appels++; p.masquee = true; p.masquages++; return null; };
  assert.equal(await capturerAffichee({ ...p, capturer }), null);
  assert.equal(appels, 2);
});
