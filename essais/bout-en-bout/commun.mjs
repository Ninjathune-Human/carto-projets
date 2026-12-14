// Gestes communs aux essais : ouvrir la page avec ses simulations et attendre la carte, toucher la carte.

import { simuler } from "./simulations.mjs";

const DELAI_CARTE_MS = 90_000;

/** Ouvre la page, services simulés, et attend que la carte réponde au toucher. Rend le journal des appels simulés. */
export async function ouvrir(page, options) {
  const appels = await simuler(page, options);
  await page.goto("./");
  await attendreCarte(page);
  return appels;
}

/** Attend le signal de l'appli (data-carte="prete" sur <html>) ; à défaut, l'échec cite les messages affichés. */
export async function attendreCarte(page) {
  try {
    await page.waitForFunction(() => document.documentElement.dataset.carte === "prete", null, { timeout: DELAI_CARTE_MS });
  } catch {
    const messages = await page.locator("#messages").innerText().catch(() => "");
    throw new Error(`La carte n'est pas prête après ${DELAI_CARTE_MS / 1000} s. Messages de l'appli : ${messages || "aucun"}`);
  }
}

/** Touche la carte au pixel (x, y) de la fenêtre : entre le panneau (à gauche) et la fiche (à droite) par défaut. */
export async function toucherCarte(page, x = 620, y = 560) {
  await page.mouse.click(x, y);
  await page.waitForTimeout(500); // le SDK attend la fin d'un éventuel double toucher
}
