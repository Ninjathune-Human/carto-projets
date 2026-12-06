import test from "node:test";
import assert from "node:assert/strict";
import { capturerAffichee } from "../capture-affichee.js";

// Page factice : `masquee` dit si elle est masquée, `masquages` compte les passages en arrière-plan.
function page({ masquee = false } = {}) {
  const p = { masquee, masquages: 0, attentes: 0 };
  p.estMasquee = () => p.masquee;
  p.compteMasquages = () => p.masquages;
  p.quandAffichee = async () => { p.attentes++; p.masquee = false; };
  return p;
}

test("capture_page_affichee", async () => {
  const p = page();
  let appels = 0;
  const image = await capturerAffichee({ ...p, capturer: async () => { appels++; return "img"; } });
  assert.equal(image, "img");
  assert.equal(appels, 1);
  assert.equal(p.attentes, 0);
});

test("capture_attend_l_affichage", async () => {
  const p = page({ masquee: true });
  const image = await capturerAffichee({ ...p, capturer: async () => (p.masquee ? null : "img") });
  assert.equal(image, "img");
  assert.equal(p.attentes, 1, "capture faite page affichée");
});

test("capture_recommencee_apres_masquage", async () => {
  const p = page();
  let appels = 0;
  // La page passe en arrière-plan pendant la première capture, qui échoue.
  const capturer = async () => { appels++; if (appels === 1) { p.masquee = true; p.masquages++; return null; } return "img"; };
  assert.equal(await capturerAffichee({ ...p, capturer }), "img");
  assert.equal(appels, 2);
  assert.equal(p.attentes, 1);
});

test("capture_echec_sans_masquage", async () => {
  const p = page();
  let appels = 0;
  assert.equal(await capturerAffichee({ ...p, capturer: async () => { appels++; return null; } }), null);
  assert.equal(appels, 1, "un échec page affichée n'est pas recommencé");
});

// Chaque reprise attend l'affichage : la page masquée de nouveau pendant la reprise, la vue est reprise encore.
test("capture_reprise_tant_que_masquee", async () => {
  const p = page();
  let appels = 0;
  const capturer = async () => { appels++; if (appels < 3) { p.masquee = true; p.masquages++; return null; } return "img"; };
  assert.equal(await capturerAffichee({ ...p, capturer }), "img");
  assert.equal(appels, 3);
  assert.equal(p.attentes, 2);
});
