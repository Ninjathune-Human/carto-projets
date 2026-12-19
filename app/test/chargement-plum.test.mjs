import test from "node:test";
import assert from "node:assert/strict";
import { REGLEMENT_PLUM, chargerZonesPlum } from "../reglements-plum.js";

// Les fiches par tome ne sont pas chargées au démarrage : chargerZonesPlum(codes) importe les seuls modules
// utiles, une fois, et les ajoute au corpus ; les fiches de base (Cagnes-sur-Mer) restent toujours là.
test("chargement_zones_plum_a_la_demande", async () => {
  assert.ok("UAc" in REGLEMENT_PLUM.zones, "fiche de base");
  assert.ok(!("UAa" in REGLEMENT_PLUM.zones) && !("UCa" in REGLEMENT_PLUM.zones), "tome 1 non chargé au démarrage");
  await chargerZonesPlum(["UAa", "UEb"]);
  assert.ok("UAb" in REGLEMENT_PLUM.zones, "module de la famille UA chargé");
  assert.ok(!("UCa" in REGLEMENT_PLUM.zones), "les autres modules restent à charger");
  const ua = REGLEMENT_PLUM.zones.UAa;
  await chargerZonesPlum(["UAa", "UCa", "UBl3", "UBc"]);
  assert.equal(REGLEMENT_PLUM.zones.UAa, ua, "pas de rechargement");
  for (const c of ["UCa", "UDg", "UBl3", "UBb9", "UBc"]) assert.ok(c in REGLEMENT_PLUM.zones, c);
  await chargerZonesPlum([]);
});
